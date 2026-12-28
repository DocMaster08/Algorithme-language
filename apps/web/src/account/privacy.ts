import { t } from "../features/learn/journal.js";
import { mountNavigation } from "../features/learn/navigation.js";
import { localArchive } from "../features/challenges/storage.js";
import { client, leaveDevice, user } from "./client.js";
import { download } from "./download.js";
import "./privacy.css";

function render() {
  const main = document.querySelector("main")!;
  const heading = t(
    "Privacy and your work",
    "Confidentialité et travail personnel",
  );
  document.title = heading + " · Algorithme";
  main.innerHTML = `<h1>${heading}</h1>
 <p>${t("On a shared computer, use a separate browser profile and close all tabs before handing it back. Site storage is accessible to anyone who controls this browser.", "Sur un ordinateur partagé, utilise un profil de navigateur distinct et ferme tous les onglets avant de rendre l’appareil. Toute personne qui contrôle ce navigateur peut accéder aux données locales.")}</p>
 <section><h2>${user ? t("Your account on this device", "Ton compte sur cet appareil") : t("Guest work on this device", "Travail d’invité sur cet appareil")}</h2>
 <p>${user ? t("Sync from Account first to get changes from other devices. Signing out keeps your local copy. Removing it signs you out and leaves the cloud account and guest originals intact.", "Synchronise depuis Compte pour récupérer les changements des autres appareils. La déconnexion conserve ta copie locale. Sa suppression te déconnecte et conserve ton compte en ligne et les originaux de l’invité.") : t("All guests in this browser share the same work until site data is cleared. Copying it to an account leaves the original here. Only remove your own work.", "Les invités de ce navigateur partagent leur travail jusqu’à l’effacement des données du site. La copie vers un compte laisse l’original ici. Ne supprime que ton propre travail.")}</p>
 <p>${t("Close other tabs first. Download a private JSON copy of local records, including attempts, code and unfinished AI drafts. Check that the file opens and move it somewhere safe. This is a readable archive without automatic import.", "Ferme les autres onglets. Télécharge une copie JSON privée des données locales, dont les essais, le code et les brouillons IA. Vérifie que le fichier s’ouvre et mets-le en lieu sûr. Cette archive est lisible sans fonction d’import automatique.")}</p>
 <button class="primary" id="export">${t("Download local work", "Télécharger le travail local")}</button>
 <div id="confirmation" hidden><label><input type="checkbox"> ${t("I opened the archive and can recover the work I need.", "J’ai ouvert l’archive et je peux récupérer le travail nécessaire.")}</label>
 <button id="erase" disabled>${user ? t("Remove local copy and sign out", "Effacer la copie locale et se déconnecter") : t("Remove guest work", "Effacer le travail d’invité")}</button></div>
 <div role="alert"></div></section>
 <h2>${t("What sync stores", "Données synchronisées")}</h2>
 <p>${t("Supabase handles sign-in, including your email. Account progress, exercises, submissions, attempts and alternate versions are private to your profile and accessible to authorized service administrators. Playground drafts, X-Ray revision history and unfinished AI requests stay in this browser.", "Supabase gère la connexion et ton adresse e-mail. Progression, exercices, réponses, essais et autres versions sont privés et accessibles aux administrateurs autorisés. Les brouillons du bac à sable, les révisions X-Ray et les demandes IA en cours restent dans ce navigateur.")}</p>
 <h2>${t("Community and retention", "Communauté et conservation")}</h2>
 <p>${t("Reviewers see proposals and reports. Published exercises include the solution and tests and can be copied by anyone. Withdraw pending proposals from My requests. Report published items to request removal. Private records and moderation history can remain until account deletion. Backup retention depends on the operator. Deletion cannot recall downloaded copies.", "Les modérateurs voient les propositions et les signalements. Tout le monde peut copier les exercices publiés, solution et tests compris. Retire tes propositions en attente depuis Mes demandes. Signale les publications à retirer. Les données privées et l’historique de modération peuvent rester jusqu’à la suppression du compte. La durée des sauvegardes dépend du gestionnaire. Les copies téléchargées subsistent.")}</p>
 <h2>${t("Class rules for AI", "Règles de classe pour l’IA")}</h2>
 <p>${t("Use an external service only with your teacher’s permission. Remove names, contacts, identifiers and confidential material. Hosted generation sends the exercise to Groq. Repairs also send a failed draft and feedback. The provider’s retention rules apply. Quota records contain call metadata and are cleaned up on later use after 30 days.", "Utilise un service externe uniquement avec l’accord de ton enseignant. Retire noms, coordonnées, identifiants et informations confidentielles. L’IA hébergée transmet l’énoncé à Groq. Les corrections ajoutent le brouillon refusé et le diagnostic. Les règles de conservation du fournisseur s’appliquent. Les métadonnées de quota sont nettoyées après 30 jours lors d’une utilisation ultérieure.")}</p>
 <p>${t("Manual mode sends nothing automatically. Pasting elsewhere shares the text with that service. Ollama runs locally. Generated answers and tests can share a mistake. Keep them provisional until a teacher verifies them independently.", "Le mode manuel n’envoie rien automatiquement. Coller ailleurs partage le texte avec ce service. Ollama fonctionne localement. Réponses et tests générés peuvent partager la même erreur. Ils restent provisoires jusqu’à vérification indépendante par un enseignant.")}</p>
 <h2>${t("Delete an account", "Supprimer un compte")}</h2>
 <p>${t("Sign in to request deletion of your account, synced work, reports and publications. An administrator must verify and process your request. If access fails, contact the site administrator through your school. Never send a password or sign-in link. Clear local copies separately on each device.", "Connecte-toi pour demander la suppression de ton compte, du travail synchronisé, des signalements et publications. Un administrateur doit vérifier et traiter la demande. En cas de problème, contacte le gestionnaire du site via ton établissement. Ne transmets jamais de mot de passe ni de lien de connexion. Efface les copies locales sur chaque appareil.")}</p>
 <div id="request"><p role="status"></p><button hidden></button></div>`;
  const control = (id: string) => main.querySelector<HTMLButtonElement>(id)!;
  const downloadButton = control("#export"),
    erase = control("#erase"),
    check = main.querySelector("input")!,
    confirmation = main.querySelector<HTMLElement>("#confirmation")!,
    error = main.querySelector("[role=alert]")!;
  let archive = "";
  function reset() {
    check.checked = false;
    erase.disabled = confirmation.hidden = true;
    archive = "";
  }
  downloadButton.onclick = async () => {
    reset();
    error.textContent = "";
    try {
      archive = await localArchive(user?.id);
      download("algorithme-" + (user ? "account" : "guest") + ".json", archive);
      confirmation.hidden = false;
      check.focus();
    } catch {
      error.textContent = t(
        "Export unavailable. Check storage and wait for pending saves.",
        "Export indisponible. Vérifie le stockage et attends la fin des enregistrements.",
      );
    }
  };
  check.onchange = () => {
    erase.disabled = !check.checked;
  };
  erase.onclick = async () => {
    if (
      !archive ||
      !check.checked ||
      !confirm(
        t(
          "Permanently remove this local copy?",
          "Effacer définitivement cette copie locale ?",
        ),
      )
    )
      return;
    erase.disabled = downloadButton.disabled = true;
    try {
      if (user) await leaveDevice(archive);
      else {
        await localArchive(undefined, archive);
        location.replace("./");
      }
    } catch {
      reset();
      downloadButton.disabled = false;
      error.textContent = t(
        "Could not complete removal. Check your session, retry failed saves and export again.",
        "Suppression incomplète. Vérifie ta session, relance les enregistrements et exporte à nouveau.",
      );
    }
  };
  const request = control("#request button"),
    note = main.querySelector("#request p")!;
  async function erasure(action: string) {
    if (!user || !client) return;
    request.disabled = true;
    try {
      const { data, error } = await client
        .rpc("algo_erasure", { profile_id: user.id, action })
        .abortSignal(AbortSignal.timeout(9000));
      if (error || typeof data !== "boolean") throw Error();
      note.textContent = data
        ? t(
            "Deletion requested. Awaiting administrator review.",
            "Suppression demandée. En attente de vérification.",
          )
        : t("No pending request.", "Aucune demande en attente.");
      request.textContent = data
        ? t("Cancel request", "Annuler la demande")
        : t("Request account deletion", "Demander la suppression du compte");
      request.onclick = () => {
        if (
          data ||
          confirm(
            t(
              "Ask an administrator to delete the account and all its work?",
              "Demander la suppression du compte et de tout son travail ?",
            ),
          )
        )
          void erasure(data ? "cancel" : "request");
      };
    } catch {
      note.textContent = t(
        "Request status unavailable. Retry or contact your administrator.",
        "État indisponible. Réessaie ou contacte ton administrateur.",
      );
      request.textContent = t("Check again", "Vérifier à nouveau");
      request.onclick = () => void erasure("status");
    }
    request.hidden = request.disabled = false;
  }
  void erasure("status");
}
mountNavigation("privacy", render);
render();
