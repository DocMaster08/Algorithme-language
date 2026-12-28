import listExample from "../../../../../examples/assistant/doubly-linked-lists.json?raw";
import { user, client } from "../../account/client.js";
import { checkpoint, recoveryPrefix, type Recovery } from "./recovery.js";
import { inferredItems, saveCollection, collectionFor } from "./collections.js";
import { libraryStorage, forget, persistent } from "./storage.js";
import {
  MAX_QUESTIONS,
  MAX_REPLY,
  MAX_TEXT,
  manualPrompt,
  requestSchema,
  splitSheet,
  questionSchema,
  type RequestData,
} from "../../../assistant/contract.js";
import {
  newSheet,
  proposals,
  retryData,
  toDefinition,
  assertRepair,
} from "../../../assistant/generate.js";
import {
  api,
  generate,
  providerRequest,
  type Provider,
} from "../../../assistant/provider.js";
import {
  PER_QUESTION,
  PER_SHEET,
  supportsRepair,
  repairFailures,
  type RepairItem,
} from "../../../assistant/repair.js";
import { t, local } from "../learn/journal.js";
import { storeLocal, validate } from "./local.js";
import { catalog } from "./catalog.js";
import {
  matchIndex,
  readDefinitions,
  type Match,
  previousSheet,
  sheetKey,
  rememberSheet,
} from "./library.js";
import { matchLink } from "./library-view.js";
import type { Challenge } from "./model.js";

function message(e: unknown) {
  const errors: Record<string, string> = {
    large: t(
      "Split the sheet into shorter exercises and try again.",
      "Découpe l’énoncé en exercices plus courts et réessaie.",
    ),
    signin: t(
      "Sign in to use the hosted assistant, or choose manual mode or Ollama.",
      "Connecte-toi pour utiliser l’assistant hébergé ou choisis le mode manuel ou Ollama.",
    ),
    privacy: t(
      "Remove contact details and private identifiers from the exercise or retry.",
      "Retire les coordonnées et identifiants privés de l’énoncé ou de la correction.",
    ),
    busy: t(
      "Another request is running. Resume this exercise in a moment.",
      "Une demande est en cours. Reprends cet exercice dans quelques instants.",
    ),
    quota: t(
      "Quota reached. Try again later or use manual mode.",
      "Quota atteint. Réessaie plus tard ou choisis le mode manuel.",
    ),
    timeout: t(
      "Generation timed out. Try fewer questions.",
      "Délai dépassé. Essaie avec moins de questions.",
    ),
    provider: t(
      "The assistant could not generate the exercise. Try again or switch assistants.",
      "L’assistant n’a pas pu générer l’exercice. Réessaie ou change d’assistant.",
    ),
    network: t(
      "Could not reach the assistant. Check your connection.",
      "Assistant inaccessible. Vérifie ta connexion.",
    ),
    disabled: t(
      "This assistant is unavailable. Choose another assistant.",
      "Cet assistant est indisponible. Choisis un autre assistant.",
    ),
    local: t(
      "Start Ollama with qwen2.5-coder:7b and allow this site, or use the copy option.",
      "Démarre Ollama avec qwen2.5-coder:7b et autorise ce site, ou utilise la copie.",
    ),
    format: t(
      "The reply is incomplete. Request the full JSON using the supplied prompt.",
      "Réponse incomplète. Demande le JSON complet avec la consigne fournie.",
    ),
    missing: t(
      "The assistant skipped this question.",
      "L’assistant a oublié cette question.",
    ),
    changed: t(
      "The retry changed the interface or removed a required method. Review the exercise.",
      "Le nouvel essai a changé la signature ou retiré une méthode demandée. Vérifie l’énoncé.",
    ),
    cases: t(
      "Fewer than three worked examples.",
      "Moins de trois exemples résolus.",
    ),
    programCases: t(
      "Program tests must contain only values read by Lire and the printed answer. Do not include loop steps or local variables. Set changes to [] in each case.",
      "Pour un programme, indique seulement les entrées de Lire et le résultat affiché. Omets les étapes et variables locales. Utilise changes = [] dans chaque cas.",
    ),
    changes: t(
      "The proposed mutations are ambiguous.",
      "Les modifications proposées sont ambiguës.",
    ),
    signature: t(
      "The routine name is missing or inconsistent.",
      "Le nom du module manque ou ne correspond pas.",
    ),
    storage: t(
      "Browser storage is full or unavailable. Free some space before importing.",
      "Stockage indisponible ou plein. Libère de l’espace avant l’importation.",
    ),
  };
  if (e instanceof Error) {
    if (e.name === "ZodError")
      return t(
        "The proposed challenge has invalid fields.",
        "Des champs du défi proposé sont invalides.",
      );
    return Object.hasOwn(errors, e.message)
      ? errors[e.message]!
      : e.message.slice(0, 350);
  }
  return errors.format!;
}

interface Item extends RepairItem {
  id: string;
  challenge?: Challenge;
  match?: Match;
  failure?: string;
  clarify?: boolean;
}
export function openAssistant(
  root: HTMLElement,
  track: RequestData["track"],
  recovery?: Recovery,
  initialText = "",
) {
  const dialog = document.createElement("dialog");
  dialog.className = "local-import assistant";
  dialog.setAttribute("aria-labelledby", "assistant-title");
  dialog.innerHTML = `<header><h2 id="assistant-title">${t("Paste an exercise", "Coller un exercice")}</h2><button aria-label="${t("Close", "Fermer")}" class="close">×</button></header>
 <fieldset>
 <p>${t("Paste the full exercise, including shared definitions. Start each numbered question on a new line.", "Colle l’énoncé complet, définitions comprises. Mets chaque question numérotée sur une nouvelle ligne.")}</p>
 <div class="ai-options">
 <label>${t("Study level", "Cursus")}<select id="ai-track"><option value="course">V1 · 3ème SI</option><option value="bac">V1 · Bac SI</option><option value="fac">V2 · Faculté</option></select></label>
 <label>Assistant<select id="ai-provider"><option value="groq">Groq · GPT-OSS 120B</option><option value="ollama">Ollama · ${t("on this device", "sur cet appareil")}</option><option value="manual">${t("Copy to another AI", "Copier vers une autre IA")}</option></select></label>
 </div>
 <div class="ai-caption"><label for="ai-text">${t("Exercise", "Énoncé")}</label><button class="ai-sample">${t("Try an example", "Essayer un exemple")}</button></div>
 <textarea id="ai-text" rows="7" maxlength="${MAX_TEXT}" placeholder="${t("Paste your exercise here…", "Colle ton énoncé ici…")}"></textarea>
 <div class="ai-caption"><span id="ai-count"></span><span id="ai-length"></span></div>
 <div class="ai-previous" hidden><span></span><a></a></div>
 <p class="ai-privacy"></p>
 <p class="ai-note">${t("Generated exercises are drafts. Ask a teacher to check the statement, solution and tests before class use.", "Les exercices générés sont des brouillons. Fais vérifier l’énoncé, la solution et les tests par un enseignant avant utilisation en classe.")}</p>
 <label class="ai-consent" hidden><input type="checkbox"> ${t("My class allows external AI. I removed names and private details and agree to send this exercise.", "Ma classe autorise l’IA externe. J’ai retiré les noms et données privées et j’accepte d’envoyer cet énoncé.")}</label>
 <label class="ai-auto" hidden><input type="checkbox"> ${t("Automatically send failed AI drafts and validation feedback to this assistant for repair", "Renvoyer automatiquement les brouillons IA refusés et le diagnostic à cet assistant pour correction")} (${PER_QUESTION} ${t("tries per question", "essais par question")}, ${PER_SHEET} ${t("per sheet", "par feuille")}).</label>
 ${persistent() ? `<p class="ai-note">${t("You can resume unfinished work in My exercises on this device.", "Retrouve tes brouillons dans Mes exercices sur cet appareil.")}</p>` : ""}
 <section class="ai-manual" hidden>
 <button class="plain copy">${t("Copy prompt", "Copier la consigne")}</button>
 <details><summary>${t("Read the prompt", "Lire la consigne")}</summary><textarea readonly rows="4" aria-label="Prompt"></textarea></details>
 <label for="ai-reply">${t("Paste the assistant’s JSON reply", "Colle la réponse JSON de l’assistant")}</label><textarea id="ai-reply" maxlength="${MAX_REPLY}" rows="3"></textarea></section>
 </fieldset>
 <details class="ai-inspect" hidden>
 <summary>${t("Inspect AI request and reply", "Examiner la requête et la réponse IA")}</summary>
 <div class="ai-caption">
 <select aria-label="${t("Inspect", "Examiner")}">
 <option value="system">${t("System prompt", "Consigne système")}</option>
 <option value="user">${t("Exercise message", "Message de l’énoncé")}</option>
 <option value="body">${t("Full request JSON", "Requête JSON complète")}</option>
 <option value="response" disabled>${t("Reply · includes solutions", "Réponse · contient les solutions")}</option>
 </select>
 <button class="plain copy-inspect">${t("Copy", "Copier")}</button>
 </div>
 <select hidden class="ai-history" aria-label="${t("Request history", "Historique des requêtes")}"></select>
 <textarea readonly rows="8" aria-label="${t("AI exchange", "Échange IA")}"></textarea>
 </details>
 <p class="ai-note">${t("Saved in My exercises after checks. Compare AI results with your original.", "Défis enregistrés dans Mes exercices après vérification. Compare les résultats avec l’énoncé.")}</p>
 <footer><button hidden class="plain edit">${t("Edit exercise", "Modifier l’énoncé")}</button><span role="status"></span><span class="elapsed" aria-hidden="true"></span><button class="primary submit"></button><button class="plain stop" hidden>${t("Stop", "Arrêter")}</button></footer>
 <div class="ai-results"></div>`;
  root.append(dialog);
  const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    dialog.querySelector<T>(selector)!;
  const btn = (name: string) => find<HTMLButtonElement>("." + name);
  const source = find<HTMLTextAreaElement>("#ai-text");
  const oversized = initialText.length > MAX_TEXT;
  if (!oversized) source.value = initialText;
  const level = find<HTMLSelectElement>("#ai-track");
  const provider = find<HTMLSelectElement>("#ai-provider");
  const reply = find<HTMLTextAreaElement>("#ai-reply");
  const fieldset = find<HTMLFieldSetElement>("fieldset");
  const results = find(".ai-results");
  const original = document.createElement("details");
  original.className = "ai-original";
  original.hidden = true;
  const caption = document.createElement("summary");
  caption.textContent = t(
    "Review original exercise",
    "Revoir l’énoncé original",
  );
  const pasted = document.createElement("p");
  original.append(caption, pasted);
  fieldset.after(original);
  const status = find("[role=status]");
  const submit = btn("submit");
  level.value = track;
  let pending = recovery;
  if (recovery) {
    source.value = recovery.text;
    reply.value = recovery.reply;
  }
  const lifetime = new AbortController();
  let active: AbortController | undefined;
  let items: Item[] = [];
  let ready = false;
  let hosted = false;
  let needsLogin = false;
  let clipped = oversized;
  function request(): RequestData {
    return requestSchema.parse({ track: level.value, text: source.value });
  }
  const consent = find<HTMLInputElement>(".ai-consent input");
  consent.onchange = update;
  const auto = find<HTMLInputElement>(".ai-auto input");
  const history = find<HTMLSelectElement>(".ai-history");
  const inspector = find<HTMLDetailsElement>(".ai-inspect");
  const view = find<HTMLSelectElement>(".ai-inspect .ai-caption select");
  const content = find<HTMLTextAreaElement>(".ai-inspect textarea");
  let exchange: Record<string, string> = {};
  function renderExchange() {
    content.value = exchange[view.value] ?? "";
    btn("copy-inspect").textContent = t("Copy", "Copier");
  }
  view.onchange = renderExchange;
  function inspect(method: Provider, data?: RequestData, response?: string) {
    inspector.hidden = method === "manual" || !data;
    if (method === "manual" || !data) {
      inspector.open = false;
      exchange = {};
    } else {
      const body = providerRequest(method, data);
      exchange = {
        system: body.messages[0]!.content,
        user: body.messages[1]!.content,
        body: JSON.stringify(body, null, 2),
      };
      if (response !== undefined) {
        try {
          exchange.response = JSON.stringify(JSON.parse(response), null, 2);
        } catch {
          exchange.response = response;
        }
      }
    }
    view.options[3]!.disabled = response === undefined;
    if (response === undefined && view.value === "response")
      view.value = "system";
    renderExchange();
  }
  btn("copy-inspect").onclick = async () => {
    try {
      await navigator.clipboard.writeText(content.value);
      btn("copy-inspect").textContent = t("Copied", "Copié");
    } catch {
      content.select();
    }
  };
  const exchanges: { data: RequestData; response?: string }[] = [];
  function selectExchange() {
    const entry = exchanges[history.selectedIndex]!;
    inspect(provider.value as Provider, entry.data, entry.response);
  }
  history.onchange = selectExchange;
  function trackExchange(data: RequestData, label: string, response?: string) {
    if (response === undefined) {
      exchanges.push({ data });
      history.add(new Option(label));
      history.hidden = exchanges.length < 2;
    } else {
      exchanges.at(-1)!.response = response;
    }
    history.selectedIndex = exchanges.length - 1;
    selectExchange();
  }
  function clearExchanges() {
    exchanges.length = 0;
    history.replaceChildren();
    history.hidden = true;
  }
  const previous = find(".ai-previous");
  const reopen = find<HTMLAnchorElement>(".ai-previous a");
  reopen.onclick = () => dialog.close();
  let lookup = 0;
  async function findPrevious(data?: RequestData) {
    previous.hidden = true;
    const ticket = ++lookup;
    if (!data) return;
    const key = await sheetKey(data);
    if (ticket !== lookup || active || !dialog.open) return;
    const match = previousSheet(key);
    if (!match) return;
    const { target, count, passed } = match;
    find(".ai-previous span").textContent =
      t("Already saved", "Déjà enregistré") +
      " · " +
      passed +
      " / " +
      count +
      t(" passed", " réussis");
    reopen.href = "#" + target.definition.track + "/" + target.id;
    reopen.textContent = local(target.definition.title) + " →";
    previous.hidden = false;
  }
  function update() {
    clearExchanges();
    find(".ai-auto").hidden = !supportsRepair(provider.value as Provider);
    status.className = "";
    consent.parentElement!.hidden =
      !ready || !["groq", "gemini"].includes(provider.value);
    const isManual = provider.value === "manual";
    const n = source.value.trim() ? splitSheet(source.value).blocks.length : 0;
    find("#ai-count").textContent =
      n > 1
        ? n + t(" numbered sections", " sections numérotées")
        : t("Up to 8 questions", "Jusqu’à 8 questions");
    find("#ai-length").textContent = source.value.length + " / " + MAX_TEXT;
    find(".ai-manual").hidden = !isManual;
    find(".ai-privacy").textContent = !ready
      ? t("Checking availability…", "Vérification de la disponibilité…")
      : provider.value === "groq"
        ? t(
            "Generate sends the exercise to Groq. Retry also sends the failed draft and feedback. Remove names and personal data first.",
            "La génération envoie l’énoncé à Groq. Réessayer envoie aussi le brouillon refusé et le diagnostic. Retire les noms et données personnelles.",
          )
        : provider.value === "gemini"
          ? t(
              "For adult development tests only. Generate sends the exercise to Google Gemini. Retry includes the failed draft and feedback. Free-tier data may be used to improve Google products. Remove personal data.",
              "Tests de développement pour adultes uniquement. La génération envoie l’énoncé à Google Gemini. Réessayer ajoute le brouillon et le diagnostic. Les données de l’offre gratuite peuvent servir à améliorer les produits Google. Retire les données personnelles.",
            )
          : provider.value === "ollama"
            ? t(
                "Runs on localhost:11434. Install Ollama and run ollama pull qwen2.5-coder:7b first. No cloud fallback.",
                "Utilise localhost:11434. Installe Ollama puis exécute ollama pull qwen2.5-coder:7b. Aucun envoi vers le cloud.",
              )
            : (needsLogin
                ? t(
                    "Sign in for hosted AI. ",
                    "Connecte-toi pour utiliser l’IA hébergée. ",
                  )
                : hosted
                  ? ""
                  : t(
                      "Groq is not configured here. ",
                      "Groq n’est pas configuré ici. ",
                    )) +
              t(
                "Copy the prompt into a free AI chat of your choice, then paste its reply below. Remove personal data before sharing.",
                "Copie la consigne dans l’assistant gratuit de ton choix puis colle sa réponse ci-dessous. Enlève les données personnelles avant le partage.",
              );
    const valid = n > 0 && n <= MAX_QUESTIONS && !clipped;
    const data = ready && valid ? request() : undefined;
    void findPrevious(data);
    inspect(provider.value as Provider, data);
    btn("copy").disabled = !valid;
    find<HTMLTextAreaElement>(".ai-manual [readonly]").value =
      isManual && valid ? manualPrompt(request()) : "";
    submit.textContent = isManual
      ? t("Check reply", "Vérifier la réponse")
      : t("Generate challenges", "Générer les défis");
    submit.disabled =
      (!consent.parentElement!.hidden && !consent.checked) ||
      !ready ||
      !valid ||
      (isManual && !reply.value.trim());
    status.textContent =
      clipped || n > MAX_QUESTIONS ? message(Error("large")) : "";
  }
  function resetReply() {
    consent.checked = false;
    auto.checked = false;
    reply.value = "";
    btn("copy").textContent = t("Copy prompt", "Copier la consigne");
    update();
  }
  source.onpaste = (event) => {
    const next =
      source.value.length -
      source.selectionEnd +
      source.selectionStart +
      (event.clipboardData?.getData("text")?.length ?? 0);
    if (next > MAX_TEXT) {
      event.preventDefault();
      clipped = true;
      update();
    }
  };
  source.oninput = () => {
    clipped = false;
    resetReply();
  };
  reply.oninput = update;
  level.onchange = provider.onchange = resetReply;
  btn("ai-sample").onclick = () => {
    const lists = level.value === "fac";
    source.value = lists
      ? t(
          "1. Write a procedure to remove the first occurrence of x from a sorted doubly linked list L.\n2. Write a procedure to remove each original predecessor of x from a doubly linked list L.\nFor L = {6 2 4 8 6 7 0 4 5 2} and x = 4, the result is {6 4 8 6 7 4 5 2}.",
          "1. Écrire une procédure qui supprime la première occurrence de x dans une liste doublement chaînée L triée par ordre croissant.\n2. Écrire une procédure qui supprime chaque prédécesseur initial de x dans une liste doublement chaînée L.\nPour L = {6 2 4 8 6 7 0 4 5 2} et x = 4, on obtient {6 4 8 6 7 4 5 2}.",
        )
      : t(
          "Given an integer n between 0 and 30.\n1. Write a function Double(n) that returns twice n.\n2. Write an algorithm that reads n and prints the sum from 1 to n using a loop.",
          "Soit un entier n compris entre 0 et 30.\n1. Écrire une fonction Double(n) qui retourne le double de n.\n2. Écrire un algorithme qui lit n et affiche la somme de 1 à n avec une boucle.",
        );
    clipped = false;
    resetReply();
    if (lists && provider.value === "manual") {
      reply.value = listExample;
      update();
    }
    source.focus();
  };
  btn("copy").onclick = async () => {
    const prompt = find<HTMLTextAreaElement>(".ai-manual [readonly]");
    try {
      await navigator.clipboard.writeText(prompt.value);
      btn("copy").textContent = t("Copied", "Copié");
    } catch {
      find<HTMLDetailsElement>("details").open = true;
      prompt.select();
    }
  };
  function refresh() {
    const reviewing = items.length > 0;
    fieldset.hidden = reviewing;
    original.hidden = !reviewing;
    pasted.textContent = source.value;
    find("#assistant-title").textContent = reviewing
      ? t("Your challenges", "Tes défis")
      : t("Paste an exercise", "Coller un exercice");
    fieldset.disabled = !!active;
    submit.hidden = !!active || reviewing;
    btn("edit").hidden = !!active || !reviewing;
    btn("stop").hidden = !active;
    results.replaceChildren();
    items.forEach((item, i) => {
      const row = document.createElement("article");
      const title = document.createElement("strong");
      const detail = document.createElement("p");
      const badge = document.createElement("small");
      const ch = item.challenge;
      title.textContent =
        "Q" +
        (i + 1) +
        " · " +
        (ch ? local(ch.title) : item.question.slice(0, 150));
      row.append(title, detail, badge);
      if (ch) {
        detail.textContent = local(ch.prompt);
        badge.textContent =
          (ch.track === "fac" ? "V2" : "V1") +
          " · " +
          (ch.localExercise?.contract
            ? ch.localExercise.contract.name + "(…)"
            : t("Program", "Programme")) +
          " · " +
          ch.cases.length +
          t(" reference checks passed", " tests de référence réussis");
        // Opening a question ends this dialog and would interrupt remaining checks.
        if (!active) {
          const link = document.createElement("a");
          link.className = "primary";
          link.href = "#" + ch.track + "/" + ch.id;
          link.textContent = t("Solve", "Résoudre") + " →";
          link.onclick = () => dialog.close();
          row.append(link);
          if (item.match) {
            const similar = matchLink(item.match);
            similar.onclick = () => dialog.close();
            row.append(similar);
          }
        }
      } else if (active && item.feedback && !item.repairError) {
        badge.textContent = t("Waiting for repair…", "Correction en attente…");
      } else if (item.failure) {
        row.className = "ai-failed";
        detail.textContent = [
          item.failure,
          item.repairError ? message(item.repairError) : "",
        ]
          .filter(Boolean)
          .join("\n");
        badge.textContent = item.clarify
          ? t(
              "More detail needed · edit the exercise",
              "Précisions nécessaires · modifie l’énoncé",
            )
          : t("Needs review", "À revoir");
        if (item.raw && !item.clarify) {
          const parsed = questionSchema.safeParse(item.raw);
          if (parsed.success && parsed.data.solution) {
            const code = document.createElement("details");
            const summary = document.createElement("summary");
            summary.textContent = t(
              "View proposed solution",
              "Voir la solution proposée",
            );
            const lines = document.createElement("pre");
            lines.textContent = parsed.data.solution
              .split(/\r\n?|\n/)
              .map((line, i) => i + 1 + "  " + line)
              .join("\n");
            code.append(summary, lines);
            row.append(code);
          }
        }
        if (!item.clarify && provider.value !== "manual") {
          const retry = document.createElement("button");
          retry.className = "plain";
          retry.textContent = t("Retry question", "Réessayer");
          retry.disabled = !!active;
          retry.onclick = () => run(item);
          row.append(retry);
        }
      } else badge.textContent = t("Waiting for checks…", "En attente…");
      if (item.attempts)
        badge.textContent +=
          " · " +
          t("Auto-repair attempts", "Essais automatiques") +
          " " +
          item.attempts;
      results.append(row);
    });
  }
  async function run(repair?: Item) {
    if (!consent.parentElement!.hidden && !consent.checked) {
      consent.focus();
      return;
    }
    if (active) return;
    const controller = (active = new AbortController());
    const { signal } = controller;
    const method = provider.value as Provider;
    const data = repair
      ? retryData(request(), repair, repair.failure!)
      : request();
    previous.hidden = true;
    const fingerprint = sheetKey(data);
    const original = request();
    const sheet =
      pending &&
      pending.text === original.text &&
      pending.track === original.track
        ? pending.id
        : newSheet();
    let response =
      method === "manual"
        ? reply.value
        : pending?.id === sheet
          ? pending.reply
          : "";
    function remember() {
      if (items.length && items.every((item) => item.raw !== null))
        response = JSON.stringify({ questions: items.map((item) => item.raw) });
      pending = {
        id: sheet,
        track: original.track,
        text: original.text,
        time: Date.now(),
        reply: response,
      };
      checkpoint(pending);
    }
    remember();
    const automatic = !repair && auto.checked && supportsRepair(method);
    const label = repair
      ? t("Manual retry", "Nouvel essai manuel")
      : t("Initial request", "Requête initiale");
    clearExchanges();
    trackExchange(data, label);
    refresh();
    status.className = "total";
    status.textContent =
      method === "ollama"
        ? t(
            "Generating on your device. This may take several minutes…",
            "Génération sur ton appareil. Cela peut prendre plusieurs minutes…",
          )
        : t("Reading the exercise…", "Lecture de l’énoncé…");
    const elapsed = find(".elapsed");
    const start = Date.now();
    const timer = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - start) / 1000);
      elapsed.textContent =
        Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    }, 1000);
    try {
      const text =
        method === "manual"
          ? reply.value
          : await generate(method, data, signal);
      if (signal.aborted) return;
      if (!repair) {
        response = text;
        remember();
      }
      trackExchange(data, label, text);
      const proposed = proposals(text, data, repair);
      if (repair) {
        assertRepair(repair, proposed[0]!);
        const replacement = { ...proposed[0]!, id: repair.id };
        items[items.indexOf(repair)] = replacement;
      } else {
        items = proposed.map((p, i) => ({ ...p, id: sheet + "-q" + (i + 1) }));
      }
      remember();
      async function check(item: Item) {
        remember();
        const i = items.indexOf(item);
        delete item.failure;
        refresh();
        status.textContent =
          t("Checking question ", "Vérification de la question ") +
          (i + 1) +
          " / " +
          items.length;
        try {
          if (item.raw === null) throw Error("missing");
          const candidate = questionSchema.parse(item.raw);
          if (candidate.mode === "clarify") {
            item.clarify = true;
            item.failure =
              t(candidate.prompt.en, candidate.prompt.fr) ||
              t("Add more detail to this question.", "Précise cette question.");
            return;
          }
          const definition = toDefinition(candidate, data.track, item.id);
          const ch = await validate(definition, signal);
          if (!ch || signal.aborted || !dialog.open) return;
          if (
            (candidate.mode === "function") !==
            (ch.localExercise?.contract?.returns !== undefined)
          )
            throw Error("signature");
          try {
            await storeLocal(ch);
          } catch {
            item.failure = message(Error("storage"));
            return;
          }
          item.challenge = ch;
          rememberSheet(await fingerprint, ch.id);
        } catch (e) {
          item.failure = message(e);
          if (
            automatic &&
            item.raw &&
            e instanceof Error &&
            e.name !== "ZodError" &&
            e.message !== "The playground could not run this program."
          ) {
            item.feedback = [
              "cases",
              "programCases",
              "changes",
              "signature",
            ].includes(e.message)
              ? item.failure
              : e.message;
          }
        }
      }
      for (const item of items) {
        if (signal.aborted || !dialog.open) return;
        if (!item.challenge && !item.failure) await check(item);
      }
      if (automatic && dialog.open) {
        await repairFailures(
          items,
          method,
          data,
          signal,
          check,
          (item, req, reply) => {
            const step =
              "Q" +
              (items.indexOf(item) + 1) +
              t(" · Repair ", " · Correction ") +
              item.attempts +
              " / " +
              PER_QUESTION;
            trackExchange(req, step, reply);
            if (reply === undefined) {
              refresh();
              status.textContent = step;
            }
          },
        );
      }
      status.className = "total";
      status.textContent =
        t("Saved ", "Enregistrés ") +
        items.filter((item) => item.challenge).length +
        " / " +
        items.length;
    } catch (e) {
      if (!signal.aborted) {
        status.className = "";
        status.textContent = message(e);
      }
    } finally {
      window.clearInterval(timer);
      elapsed.textContent = "";
      if (signal.aborted) {
        for (const item of items)
          if (!item.challenge && !item.failure)
            item.failure = t("Check stopped.", "Vérification arrêtée.");
        status.textContent = t(
          "Stopped. Checked questions are saved.",
          "Arrêté. Les questions vérifiées sont enregistrées.",
        );
      }
      for (const item of items) delete item.feedback;
      if (dialog.open && items.some((item) => item.challenge)) {
        try {
          const findMatch = matchIndex(
            catalog,
            readDefinitions(libraryStorage()),
          );
          for (const item of items) {
            if (!item.challenge?.localExercise) continue;
            const match = findMatch(item.challenge.localExercise.definition);
            if (match) item.match = match;
          }
        } catch {
          /* Finding related exercises is optional. */
        }
      }
      if (items.length && items.every((item) => item.challenge)) {
        const questions = items.map((item) => item.challenge!.localExercise!);
        const members = inferredItems(questions);
        try {
          if (
            persistent() &&
            members.some((m) => m.needs.length) &&
            !members.some((m) => collectionFor(m.id))
          ) {
            await saveCollection(
              {
                id: sheet,
                name: local(questions[0]!.definition.title).slice(0, 100),
                created: Date.now(),
                items: members,
              },
              questions.map((q) => q.definition),
            );
          }
        } catch {
          status.textContent = t(
            "Exercises saved. Organize the links in My exercises.",
            "Exercices enregistrés. Organise les liens dans Mes exercices.",
          );
        }
        await forget(recoveryPrefix + sheet).catch(() =>
          window.dispatchEvent(new Event("library-write-error")),
        );
        pending = undefined;
      } else remember();
      active = undefined;
      refresh();
      if (items.length && !repair) dialog.scrollTop = 0;
    }
  }
  btn("edit").onclick = () => {
    items = [];
    refresh();
    update();
    source.focus();
  };
  btn("stop").onclick = () => active?.abort();
  submit.onclick = () => run();
  btn("close").onclick = () => dialog.close();
  dialog.onclose = () => {
    lifetime.abort();
    active?.abort();
    dialog.remove();
  };
  update();
  dialog.showModal();
  source.focus();
  provider.disabled = true;
  fetch(api, {
    signal: AbortSignal.any([lifetime.signal, AbortSignal.timeout(5000)]),
  })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    .then(async (info) => {
      if (user && info?.requiresAccount) {
        const usage = await client
          ?.rpc("algo_usage")
          .abortSignal(AbortSignal.timeout(4000))
          .then(
            ({ data }) => data?.sharedQuota,
            () => null,
          );
        if (!usage) info = null;
      }
      hosted = info?.available === true;
      needsLogin =
        !!info?.requiresAccount && !user && (hosted || !!info?.gemini);
      provider.options[0]!.disabled = !hosted || needsLogin;
      if (info?.gemini === true && !needsLogin) {
        provider.add(new Option("Gemini 3.8 Flash · Dev", "gemini"), 1);
      }
      provider.value = hosted
        ? "groq"
        : info?.gemini === true
          ? "gemini"
          : "manual";
      if (recovery?.reply || needsLogin) provider.value = "manual";
      provider.disabled = false;
      ready = true;
      update();
    });
  return dialog;
}
