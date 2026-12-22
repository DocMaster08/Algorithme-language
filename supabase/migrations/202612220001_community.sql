-- Apply after Phase 5. Access is only through the functions granted below.
begin;
create table algo_private.moderators (
  account uuid primary key references auth.users(id) on delete cascade
);
create table algo_private.catalog_keys (
  track text, target text, en text not null, fr text not null, code text not null,
  primary key(track,target)
);
create table algo_private.publications (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references auth.users(id) on delete cascade,
  submitted timestamptz not null default now(),
  definition jsonb not null,
  track text not null check(track in ('course','bac','fac')),
  en text not null, fr text not null, code text not null,
  status text not null default 'pending' check(status in ('pending','published','returned','rejected','withdrawn','hidden')),
  reviewer uuid references auth.users(id) on delete set null,
  note text, decided timestamptz
);
create index publication_status on algo_private.publications(status,submitted desc);
create index publication_owner on algo_private.publications(author,submitted desc);
-- A concurrent request cannot bypass duplicate detection.
create unique index publication_en on algo_private.publications(track,en) where status in ('pending','published');
create unique index publication_fr on algo_private.publications(track,fr) where status in ('pending','published');
create unique index publication_code on algo_private.publications(track,code) where status in ('pending','published');
create table algo_private.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null references auth.users(id) on delete cascade,
  track text not null, target text not null, reason text not null,
  submitted timestamptz not null default now(),
  resolved timestamptz, reviewer uuid references auth.users(id) on delete set null
);
create unique index one_open_report on algo_private.reports(reporter,track,target) where resolved is null;
create index report_queue on algo_private.reports(submitted) where resolved is null;
alter table algo_private.moderators enable row level security;
alter table algo_private.catalog_keys enable row level security;
alter table algo_private.publications enable row level security;
alter table algo_private.reports enable row level security;
revoke all on algo_private.moderators, algo_private.catalog_keys, algo_private.publications, algo_private.reports from public, anon, authenticated;

create function algo_private.can_review()
returns boolean language sql stable set search_path = '' as $$
  select exists(select from algo_private.moderators where account=auth.uid())
$$;
create function algo_private.content_key(value text, code boolean default false)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(case when code then
    btrim(replace(replace(value,E'\r\n',E'\n'),E'\r',E'\n'),E' \t\n')
    else btrim(regexp_replace(lower(translate(normalize(value,NFD),
      U&'\0300\0301\0302\0303\0308\0327','')), '[[:space:]]+', ' ', 'g')) end,'UTF8')),'hex')
$$;

-- Guests see public metadata. Only a moderator can enumerate the queues.
create function public.algo_community_list(section text, skip_count integer default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid:=auth.uid(); admin boolean:=algo_private.can_review(); rows_json jsonb;
begin
  if section is null or section not in ('public','mine','queue','reports') or skip_count<0
    or (section='mine' and u is null) or (section in ('queue','reports') and not admin)
    then raise exception 'forbidden'; end if;
  if section='reports' then
    select jsonb_agg(x) into rows_json from (
      select id,track,target,reason,submitted from algo_private.reports
      where resolved is null order by submitted,id limit 50 offset skip_count
    ) x;
  else
    select jsonb_agg(x) into rows_json from (
      select id,track,submitted,status,definition->'title' as title,definition->'prompt' as prompt,
        definition->'part' as part,definition->'difficulty' as difficulty,definition->>'mode' as mode,
        case when section='mine' then note end as note
      from algo_private.publications
      where (section='public' and status='published') or (section='mine' and author=u)
        or (section='queue' and status='pending')
      order by submitted desc,id limit 50 offset skip_count
    ) x;
  end if;
  return jsonb_build_object('moderator',admin,'items',coalesce(rows_json,'[]'::jsonb));
end $$;

create function public.algo_community_get(item_id uuid, review boolean default false)
returns jsonb language sql stable security definer set search_path = '' as $$
  select definition from algo_private.publications where id=item_id and
    (status='published' or (review and (author=auth.uid() or algo_private.can_review())))
$$;

create function public.algo_community_submit(candidate jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid:=auth.uid(); k text; level text:=candidate->>'track';
  new_id uuid:=gen_random_uuid(); english text; french text; solution text;
begin
  if u is null then raise exception 'forbidden'; end if;
  if jsonb_typeof(candidate) is distinct from 'object' or octet_length(candidate::text)>140000
    or candidate - array['schemaVersion','id','revision','title','prompt','explanation','track','part','difficulty','mode','routine','solution','cases','methods','generation'] <> '{}'::jsonb
    or not (candidate ?& array['schemaVersion','title','prompt','explanation','track','part','difficulty','mode','solution','methods','cases'])
    or (candidate->'schemaVersion') is distinct from '1'::jsonb
    or level is null or level not in ('course','bac','fac')
    or not coalesce((candidate->'part')::text ~ '^([1-9]|10)$',false)
    or (candidate->>'part')::int > (case when level='course' then 10 else 7 end)
    or not coalesce((candidate->'difficulty')::text ~ '^[123]$',false)
    or not coalesce(candidate->>'mode' in ('routine','program'),false)
    or (candidate->>'mode'='routine') is distinct from (candidate ? 'routine')
    or jsonb_typeof(candidate->'solution')<>'string' or length(btrim(candidate->>'solution')) not between 10 and 40000
    or jsonb_typeof(candidate->'methods')<>'array' or jsonb_typeof(candidate->'cases')<>'array'
    then raise exception 'invalid_definition'; end if;
  foreach k in array array['title','prompt','explanation'] loop
    if jsonb_typeof(candidate->k)<>'array' or jsonb_array_length(candidate->k)<>2
      or exists(select from jsonb_array_elements(candidate->k) where jsonb_typeof(value)<>'string'
        or length(btrim(value#>>'{}')) not between (case when k='title' then 3 else 12 end) and (case when k='title' then 120 else 12000 end))
      then raise exception 'invalid_definition'; end if;
  end loop;
  if jsonb_array_length(candidate->'cases') not between 2 and 32
     or (select count(distinct value->>'input') from jsonb_array_elements(candidate->'cases'))<2
     or (jsonb_array_length(candidate->'cases')+coalesce((candidate#>>'{generation,count}')::int,0)) not between 3 and 32
     or exists(select from jsonb_array_elements(candidate->'cases') where jsonb_typeof(value->'input') is distinct from 'string'
        or jsonb_typeof(value->'expect') is distinct from 'object' or value->'expect'='{}'::jsonb)
     then raise exception 'invalid_definition'; end if;
  english:=algo_private.content_key(candidate#>>'{prompt,0}');
  french:=algo_private.content_key(candidate#>>'{prompt,1}');
  solution:=algo_private.content_key(candidate->>'solution',true);
  perform pg_advisory_xact_lock(hashtextextended(u::text,61));
  if exists(select from algo_private.catalog_keys where track=level and (en=english or fr=french or code=solution))
     then raise exception 'duplicate_catalog'; end if;
  if (select count(*) from algo_private.publications where author=u and submitted>now()-interval '24 hours')>=10 then raise exception 'daily_limit'; end if;
  insert into algo_private.publications(id,author,definition,track,en,fr,code)
    values(new_id,u,candidate||jsonb_build_object('id','shared-'||new_id,'revision',1),level,english,french,solution);
  return new_id;
exception when unique_violation then raise exception 'duplicate_request';
end $$;

create function public.algo_community_decide(item_id uuid, decision text, feedback text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare u uuid:=auth.uid(); message text:=btrim(coalesce(feedback,''));
begin
  if u is null then raise exception 'forbidden'; end if;
  if decision='withdrawn' then
    update algo_private.publications set status='withdrawn',decided=now()
      where id=item_id and author=u and status in ('pending','published');
  else
    if not algo_private.can_review() then raise exception 'forbidden'; end if;
    if decision is null or decision not in ('published','returned','rejected','hidden') or length(message)>1000
      or (decision<>'published' and length(message)<5) then raise exception 'invalid_decision'; end if;
    if decision='published' and exists(
      select 1 from algo_private.publications p join algo_private.catalog_keys c on c.track=p.track
        and (c.en=p.en or c.fr=p.fr or c.code=p.code) where p.id=item_id
    ) then raise exception 'duplicate_catalog'; end if;
    update algo_private.publications set status=decision,decided=now(),reviewer=u,note=nullif(message,'')
      where id=item_id and status=(case when decision='hidden' then 'published' else 'pending' end);
  end if;
  if not found then raise exception 'outdated'; end if;
  if decision in ('withdrawn','hidden') then
    update algo_private.reports set resolved=now(),reviewer=u where target='community.'||item_id and resolved is null;
  end if;
end $$;

create function public.algo_community_report(level text, challenge_id text, explanation text)
returns void language plpgsql security definer set search_path = '' as $$
declare u uuid:=auth.uid();
begin
  if u is null then raise exception 'forbidden'; end if;
  if explanation is null or length(btrim(explanation)) not between 5 and 1000 then raise exception 'invalid_report'; end if;
  if challenge_id like 'community.%' then
    perform 1 from algo_private.publications where id=substr(challenge_id,11)::uuid and track=level and status='published' for share;
    if not found then raise exception 'outdated'; end if;
  elsif not exists(select from algo_private.catalog_keys where target=challenge_id and track=level) then raise exception 'outdated'; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,62));
  if (select count(*) from algo_private.reports where reporter=u and submitted>now()-interval '24 hours')>=20 then raise exception 'daily_limit'; end if;
  insert into algo_private.reports(reporter,track,target,reason) values(u,level,challenge_id,btrim(explanation));
exception when unique_violation then raise exception 'already_reported';
end $$;

create function public.algo_community_resolve(report_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not algo_private.can_review() then raise exception 'forbidden'; end if;
  update algo_private.reports set resolved=now(),reviewer=auth.uid() where id=report_id and resolved is null;
  if not found then raise exception 'outdated'; end if;
end $$;

revoke all on function algo_private.can_review(),algo_private.content_key(text,boolean),
  public.algo_community_list(text,integer),public.algo_community_get(uuid,boolean),
  public.algo_community_submit(jsonb),public.algo_community_decide(uuid,text,text),
  public.algo_community_report(text,text,text),public.algo_community_resolve(uuid)
  from public,anon,authenticated;
grant execute on function public.algo_community_list(text,integer),public.algo_community_get(uuid,boolean)
  to anon,authenticated;
grant execute on function public.algo_community_submit(jsonb),public.algo_community_decide(uuid,text,text),
  public.algo_community_report(text,text,text),public.algo_community_resolve(uuid)
  to authenticated;

insert into algo_private.catalog_keys(track,target,en,fr,code) values
  ('fac','rotate','f03b6edbc3009f249a3cd3efb40dc625ebeb75ea9dd0ba169869b587c93edb79','d9b094fe13fc59b6e30282d11d8264d340aa64824c39e3c80988d8e32631044e','e4081f66cb4682ded3c4938e7af01861475049b13ccb106a924619c46ee5c208'),
  ('fac','rental','0acb0c9ca4cc8cf42355dfeabc4e7f975b8dab0d8dedcf8690c7b93d23c9133a','602937cd2374fd0aa56eb5efafc114bfa0e43fe39bdfb00d3bdf82df0b70a6a1','35343e3b98e00820852524d7d55af9a5c160642a18c0ea322a461d2c6ad4ae8f'),
  ('fac','longest','38b84d9e884437ba5a5a78209d3ece5d6b67d2e49c96ffa92b3a8d8aa5b6819b','b62337471835ba6c793eddf8bc14eec5040030b8db49ad5dc7e739b948438766','3a944267016cea139ce7aaecdd41de8672d34f0376acead43bb502b565cbf4ac'),
  ('fac','sentence','7701137b81903f512c0c8be3d26cc2b388d8d6064c4c4a21baf7c54c1f611e44','8d0ee7425a60b3178237b7ed4912aeb334ecb8b6964586eba8bf7e732b5cb123','68d840bc251d8c17577b6e283ca3d72f65ec386e23010bb8024bd1a3007c61a5'),
  ('fac','hilbert','d49f21e2520735667fad3c44b456cf1120949e63bb1080b6416b5ad9ab3dcb3c','3ae31ad0b838b51cd069af6c7b0dbe1ea9256cc43d850b00bf74af6e94938f9c','5ef5a28fb3362d990a84358d3e20943d48ede612b0f371e60e7252877649080f'),
  ('fac','subsequence','1a3d8dbf8b2fab54b56684b1fcdd928e6ce8159c3414791099fe2611e3484e19','cc179f937db4c2ce171cfbf77e5abdbccb078c92ad35b71bfb38fe79178cf009','f0ad37bbd5eb7b5bfc9f5a153f42abd1c01fd13a10d4ca334a7b8296da613f33'),
  ('fac','consecutive','0d1ea0d5b049e476734c1c0cddbee27c7bcfb994c4975987043dd50422e88f5a','398d4e6c2c2166e9aa7e5db87d31986fa74108112e733fa755faccf0a1b38791','3af75941c1014622b365a9b52bccdd14961fe6ce17de6e2cbc96c38c65ebe9b3'),
  ('fac','mergeRuns','714f5f4184cba2c8a0cf6a26f4c08c069452a4f383f9d653248ca2a11ec045d1','bc03a495847f13b2dd6391bf7d440516c0442f0865e88316f886a7b911768b2c','9a8600c8b2f98fa6037fae898d6b0b0f9ae5a084a55e21315da1b35b6b3e0e1a'),
  ('fac','survey','9e1357e1a390bb8e1eeecfca1b7eaac28abdf1e74473559c7207fe20005c58d8','94ab23174dc4c962254303690d3c94b74c2cfef6474cc67caa34b2697ddda623','3b39f1f5bf4fa84fe6b19314e057f2103a88249c8c226d1827c657df2002646f'),
  ('fac','flocks','9bd9f2050fad29bbfab616b965f58601eb69da9a77b7f244ade2c0a8b826a13e','fd2be564dd0996f16814dc486a4b395718480cd40eaa5387e1760e2f0bac6615','cd0d796bfa1e32a6b4edede79fada128553db8deb0b7f534675c7aabeaee59ac'),
  ('fac','classify','dd4135716b1e428f43de7e07c44ce50d8ba7c6e2a8b78268f130b8c6b26864d2','08cef4a69b4575b9a2c78ded66ff28519bab9226e62c07c01f3c820b04ee602c','772fcb4ba6eb84e81a2b39ea505e6990bbcd307aa1f0900aac47af5b42f6c1c7'),
  ('fac','positions','8378e44385b22fc7f5b835f558dc05e669ef4b2e8afc07db41a92c9e5d4f7e3d','af7fb21a9fad4b40e5c71029d8bac22cf1038c46f650f35cf4fa599e63478a26','f79f90a82b78c4413ce6e64ff1d58cb8dae2180f35f2b2c75b6194c31858a69f'),
  ('fac','halves','899af3774926a8cc9260b59f40ac8b7d2371c700677cceefc0eb2a5699933991','cfe2a810a1a20e3fcf68d4c63c726a7e546129ff5d468738632c9bfb538b4f4f','0bb555cd4ce7ca126e40290f074f61336f635cd69f44d8aec8ef3f3f67dcda0c'),
  ('fac','locate','51dd8bd923c73741cad7d15ef9acaabc4477870a5c0a6787a9c1139568fb6451','97082b66ba482ca6ddbee99f4ccff2f17090af18a43d87a944847538da0decb7','ebf9d34ed4a3c60b466b48ebea7e4392108e0ecd341d8bd4ed1bb2d9a0d9108b'),
  ('fac','removeFirst','760a2911dcc4a89a795e55212e078e1ea05aa5efb2bc0bd1e1a99535662e39da','55bcf75f63b115faa9c306e3d8616c55ebee07772cc60d4af19116992bbbe48d','e8077d9fc120f55dc9c949004f431b53ae44746c49bf970836154fc5edbe68c6'),
  ('fac','removeAll','494b4ac302d9350642bdc0331c2aecedce7c39e473331e3738633860f8b369c5','ded2376a6463f0920a157b17af8efeb6d13130c904fca450cae14fb16d273f66','f7c40f2358ea97bf4b8ec2688ecd5098cb923a1b06574413a1df769fe18b1dc9'),
  ('fac','joinArrays','7e56b2b34dac1ab4d795c9a7a69a11263c7ac07f617342240fc8c98e0c483ec0','3bdbb255ecaa09d373f5f30e3fb253d16cb26b2a40dc625e94bbfc2e231f1f58','ad150898525e2f42b2a72639a948e3cf2b97eee3a47c946d80b4752e03cf93f7'),
  ('fac','occur','f6c6dce0961384fffc350772d1a7e2e29a06aa981af892fe451151760df097a2','19c94b3103b3be7a641db46a53ea37be661345b0144a127af2ab031cf36552d7','ce598d1db37c90f80ba3ee8c9a2bac048af6534c602a76018cc8f7579968e8cc'),
  ('fac','anagram','e4b7f5254f4e5dcda98ba4193b4a199bb18bd2df24a0e3d103ccdfc643b985c5','a8f33dddbb8bfddc7a7820ee3754dd6c5e2d639a107f2b5a5e70ead2e1328cb4','450ec5e735d9d1fd7db9361648513c5561a8907e2ac66dde2f643b3e5d2e57f7'),
  ('fac','hotel','8c007b59f8178313aa79e53a61c7708eb585a8bbd0986d888642e6a8d0054aa4','9d7f40779d0ecfb3fa11d2008a6c41f000fbaead153cd1edccd7e4770dfc8541','61e3d6c19c7cbf93a5e2bfe22439e3cf70e1616ba63911e549f436b40f025f1b'),
  ('fac','ackermann','2426fdb3121444729c36694aa74899bdb42ad2d3b2e76d0daac544d1c6466512','811c3b5b76b19f45560e04bb6cd880a6fef5762df00ee83324c04143e2512b72','37491909a8d1860b9acca6e9cb23f4d43458e78c1397dfe2b177d00558fcceff'),
  ('fac','powerPair','ed56f99935794e46da380b487b0fd6d94a43903e3376071e51aa3fa551d80656','ee7130d340621c320b4ea58f0432791f93b2db14e093896bce3aefbea08466f7','b04e6dc03bdcde9bafafc0c864e0b0dcae85e9b3eba04d4ee2e32fd374cac403'),
  ('fac','fibZero','12ff79d8f7ba53317e8490f310b71c1c3aff6725d8f81b930de3b99e15751f4b','11db2b63eb2c6491c24e8ec1d59dc0eca8b738ab1805abddd748b922341ab443','1e041ef313aef39daa0573abd82234528eb1748ef202b6c89ecf34c60a26b7c7'),
  ('fac','mirrors','d0ce2df1595c38ae142c1a00b930a27068aa050cf05000dc5f85dd6f346d7c9c','bd9b509f3ba5083dc92ad94da860422143b73708997f1381123c650e05fdef1d','3f9f744f79f6976d59dac2e5f4b5cc54785fac81e8da15261ffe776cd32c761d'),
  ('fac','reverse','0955dd0a86b3ec3a706e9f21024acf35e67b65886925caac742c850497687cfc','5b0a9159da1d7893487059958f8974948d6ab5b3f19390bf3378da7607c08399','ebf46549f01866f35dce56bd48237bc444ee23c44947a839ee7a1f2025a4236c'),
  ('fac','sumReal','729c389ca3bba4b59ceb6a30a23cf7e4b84d43d660f3c122c99ad38af28cef18','4666a00befc0c11a67bf09e456167f5115a1dfe1b3c434a1b393ceb2043883e6','d37a05c04e0bddc788b9aa5c09b3f5eb110473acfd226f736439fc78c7192cbb'),
  ('fac','recursiveCount','4adc5e08048f739a0b23c7a2384132e5364b97d0ccddb34ab7c7f4dc8c7f25f2','3351d0fda8d270587e44678d5711d2fa1182b704b20e345b658c7e2c6571e932','09ffb0ec1546ee73696b5e5750183721a234a279233e676468ec894778f40eb0'),
  ('fac','sequences','254318be685c068aeb7ad530b4357f12e52a558b6a1afdf1e0f6a56141326677','c4462e1e296df23cfa0c31541664307d768007a17c7427f9afcf6facf64e893f','56827e2fd38bde2c042ef8bbefdfbdec09503eaba5c2bfddf61324ab9c03ed86'),
  ('fac','displayList','940a89f49382f2e51f3ef73b2113812190f09e11fc9c047a662bbff3e5d7bb93','228ffb5e2b58c3a827bcbe1dd897610ca713d8b044d6958f39d0b8fc935d918c','eeb1dc21769592119e43260260401c3a6f495f7020a119243b3376cd884e907a'),
  ('fac','totalList','f17bcd2b89dfaaaf2ef3e9efb7a8075b1dd72dae9b266161d54c47d98b2df216','32ce17fac6b4b845bf0066025ef7732e1557d2bd36ee971a8131431fcd133ab6','aa1587b153b9672f1049156eb770dce6076e12ddc877b5264f4228f8678bc286'),
  ('fac','memberList','99fa522dabc36b04cc62ef7667f6de06da6fba446c06788676b2ae345165153a','bef3fefcff619caec7b6d74e409ce9a884a395297786b426d1965a3abf083b04','1b92abde86bbf49acbd53420ea79b9b145118e51879c02a54b726c94f7d8fbd5'),
  ('fac','lengthList','008b739fc1290c7eff10e20e0ff47034c492997307acf323a8e01aa22c454519','2863af81a317209f7c78094f5e03830e7c4747e8957025f8ccf09ab2201f0550','248a950e82c18345662bda962224d6b8d76a602cfbdc0648402a33cd628789c8'),
  ('fac','admitted','0ab8962dda293a8588a44e01b29ccbacd4fdc9466044cbe429c07e05e5c21edc','10beb78149d3166dc2ffd54a94eaf6113c0cf6a509b7315f5da9af8fc5572452','06cd8f27dbe3122c9daa04eb293751f935ffe758498a9838ce608e2d31f9bfd0'),
  ('fac','buildList','390b4bce8358eed49d55a9c3c1eaf400da1202606ffd77193431caab24e00349','f553277250ec67b62a6472e630e2e2f6a98f32031bb79d68ee75d86009062800','8a6b3576c577f539302b825684ec1dc42cd68bb61726be7029b78db60d469a14'),
  ('fac','listUnion','5e86a150899a485337c06f6c4ff9c8d56862ba785b03c39329751e140928f765','bd508dc20b68d8537b331b4f09fdc9ce66014eb0a27a23e86d594e9bc9b39219','85bf97907ae741883f1d36b0024278ef091d79cfc53cda174e1b2ca7a1519349'),
  ('fac','twoOrders','e33b0f54b6f1d89f3959f5aa8f6cf2cae7c2f53ee1668e03eb4e810d2b0edc9e','782332a5072ac7ef5cd33e7349ffe2cfc84b3d5c8d49d2534967e2dbdefd3e90','4a8793cde41fa29ec80d4fbec85a945f0531c339212151e76a9792c550ae93b3'),
  ('fac','unlink','e1dba8616dad6fc95f9ff3cf94c48c0561ac7722c57e71b8afa485b5e8ba9320','4a15ed69239510dbe4bc3068c22b56da4de90c9a8753b35913c0d862b531b5d4','d25fe2f091a848218d7b485cd10120ea02f0eaf0d3cb41af10d971fdca36cc8c'),
  ('fac','detach','ab2a25811c59e599a993fafe458856b525b307bf621f4d15994be566325c71f5','cc0c254653a48555a2cb9449cf82b14e1b0247cc17821ef095e8db2ae9116b1f','50c9d307b6f3890ed7a6e4a58ed208b6776e8126c44e0f0c0911e87e081b943d'),
  ('fac','predecessors','9618ac9615e4652a959f9deffc048d2a68e7c76250f0f4fc34fcfed106f0205d','bb8c1f374e69c15e01e783d921c1331700b159b47e1e9297d27fb9d08d71f835','bf6daa3a66c16f5610b369de77b44c1800bc3652e5b3afbc6c9286903bbb1da7'),
  ('fac','inventory','02eb5f07d9f7e62841c79e45b67078c79473431eb4e4ca37b642d5c2367945b9','638802a4baa4f0059345b0eeef5e7801ee98731945aaff322a1e73773b9c9d1a','16cab9f29806b8d125bd411d41d0edb8341a455931e5b77ac2a827eac7b1cd09'),
  ('fac','promotion','891be393fb04d910dd9c70911cc2cddd4802fb808829b6cdcc1bab3b045c95c8','d354c0f6b61dfec8b92549eb214345361d0fbd311716f906e28c85983b23f475','1ac5503299cdb902fb9dd82099f4443c94804c116af96cac706969bec0fcfcef'),
  ('fac','star','2b8409bc2ecf11632dbcf49482252d6fb2e436c1ab30e602dae69de63c32db8b','50619f42de4f319ae329c1fa8a1d25c92dd4aab995e940ea1c08ac12087006b6','3a6a18c3b89ce40d1f32a542c5d349b00b7d884d4e9ca9712f004654438853d5'),
  ('fac','stackWord','7d9b232998aadf909cd08bf737b0c5801e5f268fbdde276442947d4ff8ae19f5','498df797f9a3fc04ac61e798fd08978dca48ac72a97d478e9035aa7e91b55340','b0745a2a50bc067da10497abc537b8be6002cf52388a6be0b5947ff236193d36'),
  ('fac','cursor','dd320cebbd9749d79d3dd214605aa26520271180684082298289ab8608e642af','ff6753d65cfe38a65280b1f23ec630a6f582f729d6284186701788b75811a911','e77300c67ff3e29b48156d082086a780b9f409f892852519f464abe736dc73fa'),
  ('fac','eraseKeys','e08ef977189cc6a70605f2c5519f2d21c3d6f8e824f6c68b3b9993bd674495ed','0362ea67cf5415bfe4ebb45a8fdb10f76a5c7c6014218a73d9a09423ab5578fb','1091899dbe7ff6be2730b6b9dcaa2d47db16b0390f12d23dd5af14f3828636a0'),
  ('fac','postfix','b095151fe32c25658d4df8333385ad62cd4d292db6cc79fd3ee775239f09ba71','c26520480e9422facb47e31a6a87ef505c89d4e992d4142d8d190ee230ffcbd0','93037533769a09d9d0339e75c88b941a516063afad37264007d12c50e3cb0d9c'),
  ('fac','evalPost','b38b4435b3c2619c1cbffdae608acf39a578ae8c2ac93ffccf42ed18ca389be6','91c2b41be40e2bfea5cfcee927d6baf680a81965eefd2d15568156eccc9f6da9','f4e1cc1cd13c7f6bfd093c060c98d3c0f2e1d50daef2508aadea116f2db1468a'),
  ('fac','evalPre','c2b96b93491b425025905f3f75e98e1d39fd696b19eec7ff82232dfbbfb8345c','27cdf0009a34cba5dcd54894ceca4feae30b25ed9239e3cf86ab182be50a95b9','db102bd6209e5a6a26fe9cc0a45113dd457fcc3cc76bd0e461b5c00cb947f8dc'),
  ('fac','ticketQueue','8fbebd7db111b214ab8d408d45083e77cd12d06e6c7305cdabe5ae0eb280743d','6e31e1161c4f79ec9fe450f2ccd93e66ce4ab6f6719167a9a586d5698a4ff1f0','1fd090ef2f70f18acd42fc70b7f9782243bdb6245709b9d153c5b0f77c86e8b5'),
  ('course','stopwatch','dde962c6a80fac8f26d7a92b0df3c8dc81eb04e9e85d8d6572707a9f1b198d68','7596148a130b6ebc999602396093e3036b414f8a2afb4028e0b0747e75ba423d','a15ad5e480543850cddf6174fff02122ba6e5ba3f8159548299db8042f4c6e26'),
  ('course','postage','240c00f2f9f8de3ba6f8509d61bc619a8b921a8599b2841b4753290068459d20','3be85f7f3b7255cdf1f603189d4769c8db5792cab1a53fbd43864ea9706f8e05','a66484cc2266633e554f4faf8fe7acf33238136cf2893741c40a644128920b6f'),
  ('course','warm','7c83298ca85396d30b15dcedf3b3aa14d32bb4c6442f88f120c5a8901e618bfe','6a20dd8c141ce59ba088cf665e42e61b25bdf3314426cbb22393a84a34287fb7','82aadaf66583d44fb882c20124ad275b553a1747e48427af4979fa7b9fd16dae'),
  ('course','peaks','8ff7d154fa728a60794e9cdfebcc9b5b03beeacc1a75fb125b439109bd757ad4','ea9d9aab4871d42f101c9f1685542f1db46ae876c7beb7aa48f40c2ee2d6ace5','c6d5e9f6b4a6b7b2cedb4213c0fd5ce714322ffd12d48f7c6f5fe37f59820a38'),
  ('course','ticket','c72e6849958e0bb517bc470de58f178b55e27189d1bdfb41a06154de7b3e9cfe','cfa6d2d698523d1a9c8659495937e82c512543505b30f842556e22d20a149161','06d93b68935c84c5017c89aada84a8d246040f4fcd5f8c4bc920411584e701ad'),
  ('course','median','c40e556bda7bbe7f63c4a972c1ab7bcd3852f0908ef2a11861ea914dca3f1604','a74b8b226f9f1b26e31d610b743cc7b83b6337589bd1e6c032833f70dd548cc1','0ee3e676b11a948fc466d5b35444b64bce1d141d0972bb42ce51d0b89ae4d1f3'),
  ('course','threshold','148a146197a551f7da110fe789525199fd215b4947bb772a1c8a3c6e892e0f7b','529ec8aa3311f59f69736ffa09b4e41fd62811dd7a2cbc89b85153968aadd97b','28cbef94dba4d8eed7e1959b9a75b787cb14890ee6c499c39038938f40b3ef17'),
  ('course','bells','77fee2530826d7d910175ca20b5b3b1e0cea26500fb24d7a1feea20178c680fb','c2819eab5408d1868e571d3ea36caf9cbaf5d529e5061e8e58fa05dd0a76bdb4','6fb391b8b11d72bf3e9a8f9719d5747bd875cac17640929ea9a06e75b8421f35'),
  ('course','relay','a78cbbb4ea17e7610e7fc2b511b63706abb1769a4fa3ddb9954c36f2445d6128','3cac56c769165345fe22f168dbb3d243fa430738d3c9c4a0c48f820069c03e92','7283608f158fa144298224ecb919c73e6dd35881ef31233a6300d38afb3bafb4'),
  ('course','ledger','071a69fa2217f47ff333380e5a87666ea35afc41f4bdd8e91bea451ada45adf5','5dd6641a3db0475f0d389a3aa19897e201bbc87a108d4d0c4ab44f4676ba6862','836751778cb2669c15e4b6204fafe73d43e6c45a7c1608e8a9da9fe853f5d50f'),
  ('bac','transpose','5c06cd27d6ceb52c775e2915ead7253d0926a8a622530d90acb081dc6449d91c','8b1172690db48370cca5a772b4482dac2e6d56aebfc33d2491650bc9f6a0ed79','f26d6439721a4ace12ad7b4aff602e3682453058e76c5f3fec7f50ff3ab76bab'),
  ('bac','product','7084b1a85c17d76cb313d532a27e3a7032ed79a1ce623ebe42e179ba57bb68c6','5f31db582dfab95e517e9e855052cab7a8b610158487250483adb4ec63d59d9b','12595d6ab8a4ac164b3d4424020f88ff2f850c4ae9cf1260e3340ee8ddb22ccd'),
  ('bac','duel','1d6a45009487cc2712cfeabd49b49d93557ce257975637ef387fa6d8c8ec9104','7cb5957ff3f3f9bd7098c2f9eb3679c384f4566d7912d71b30313628e6de9461','4e6c9eb4d76689dc475df13ab8fd1091575cb75f04f6ed7c207d01ddc19a31e9'),
  ('bac','calendar','a36e09de9bd62f5fdf88fc63ff6ebefb0fe4f96cafd3f746a15d4424c23b2cb0','be3702c86a5681785d3e0a02c09ef5f52a56b5538a4674b9dfc5404c4c06be62','4ec1026f366fd58170572dba3a749c2cd768ea55738bf5e6e743340fbb618105'),
  ('bac','swapmax','f84f7935f6edc49565f6c61bf92b08a03870bf3490636139b63d575dd1e8d4e7','3b671ff22af468fe80cff4e3c779324c4a58d2ae74ea137aeaef5bb8f48ce08d','c8227807c791ac413ee9b76be0a0269ff9abde4393a2ef246ee1c88d25c3d23e'),
  ('bac','hanoi','989323b274fba088a7ec5ac441f787181d23e6f10fb4678026ca4e78697cfedc','3bbe6593bd765decf69c169c853ba1601a8b70c46bf33a23b56db572e60a4bcf','6bbca02b1ee25bc5c4bfabdbf05f2e6b927b496ddbd6837d48fa6164e66723de'),
  ('bac','alternating','b77fccde0168ef141e43ba7721ac237ea6de7b9d49f01f20958455c7747a4b9c','9ad203b929b7f5095e483ba4ffa8cd620ce9fe9192d2f596e11888a3f215a392','9ac2dcc87b8133cdfc94e2cf38b075642fc637a7d3e6c46d9eafc1b3934270f8'),
  ('bac','octal','3f1f3bdc0ac8b2718cd4c64c7628f4eaa87718b8c9a283a068bf789e4c701772','f89cb7451a1e176a9e07f70af932a2256fc800287cd38ad128422694c70261db','64c0be4bfa2971a3a6b417949de52d2e4e764e3382e1fbc9c8c35c368644870f'),
  ('bac','squares','5b7a69d420df7018781fb848cc7d17f33cc0d1796d0f88c5aca648eee8010759','0199f515f695757da2843b984a625c117043becbae44018c110069dc79c5c61f','5b902539d8b470faf3c5dd783103db1db59bb9f41e4fb14a195a0a22a5a854fa'),
  ('bac','surface','6f574eac20b314b6ba64bfc8b4f6ec749b6a54e1d6d2b84d21b0be01827bb874','4be708451751eb6e087d3b17c21022b8bb7fa5b637a9a16ecd81230be1bf8458','7d66e2df61492591904aad3418ae8a6e372e397e78dbe9e2e27234962c686a4b'),
  ('bac','fractions','f549d50dce9cddef80502d91ddf0bb1f9b95715839797aab10ae8a4d0324d9d4','5e3bd18af2f7da10331735fc013145e1dc4d0495c9f619bc458cc4cd5f02c50c','3a8b5ac088f56d61086f43e0099027d288945d7a8be1dbc569a0474e489245af'),
  ('bac','tidy','c0d2a2873701cde011444284aa656cae8de17a5be87fdd65a32bf9aa26a12603','cf27631cd7bfb2396b21c4580297e711e8e181a0f2c69c6d88498256bb3b3a8b','43d83c6c78d21fa9d7a86817c5626949cdf1866daf0039dd65fbd9c762d2cf1c'),
  ('bac','saddles','65832801e10c07411958a32f4d990d456fe31a1fe5d1797c61403521851e44c6','90c26bebe5b9a194074fde83f6d3dea4da1bbb25aeb0976c8e3e482f0d844ee2','7403500a2aa6c24be905ef8baae0ca04109d1b777b60a69f471884391123510f'),
  ('bac','halve','9b5b907ed6efba1fe6d12b0950c32b232534aa4e07ca15c67af47c9b16ec78c4','28a366ef08cab2dd50d937713c544a20ce99119a9031db73f7f3d39eda355b0f','feb072d8940d95e83b28b4ed35e39320e197fb7fc81422885d47b38e4ac65fa6'),
  ('bac','thue','99429e0e48686eb54683621701eace205b676fdaf0949152bed21d0d4a3d5ea8','a6c9f80686c646fafa6c52ffe75bc1a7a1241e2ff53ebe80a6a1e656c67cf869','9cecaf4c29da3c8e538e769a9bb1d8ec756e6209d5a2df24cc9e257e7cacdb32'),
  ('bac','triangle','23d1bc42d638c6715ec9b2356666c82cb57da6ba5d541a040a7c4eab5235b5db','4845f9bfdbe92df8d0992d41fc9aea57f59b0b11eda94cbc54c44fe1ad155b01','b6dad22ea9886f09f175163862a1cde20417d159320596030126a12cbbae5af5')
on conflict(track,target) do update set en=excluded.en,fr=excluded.fr,code=excluded.code;
commit;
