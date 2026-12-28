import {
  rememberPage,
  startGoogleSignIn,
  signInRedirect,
  clearGoogleReturn,
} from "./links.js";
import { t } from "../features/learn/journal.js";
import { listValues, saveStatus } from "../features/challenges/storage.js";
import {
  client,
  configured,
  user,
  sync,
  status,
  leaveDevice,
} from "./client.js";
import { guestWork } from "./sync.js";
import { download } from "./download.js";
import { localArchive } from "../features/challenges/storage.js";
import "./style.css";

let button: HTMLButtonElement;
function description() {
  const { failed, pending, unavailable } = saveStatus();
  if (failed.length || unavailable)
    return t(
      "Storage unavailable or unsaved work",
      "Stockage indisponible ou travail non enregistré",
    );
  if (pending) return t("Saving…", "Enregistrement…");
  return {
    guest: t(
      "Guest · Saved on this device",
      "Invité · Enregistré sur cet appareil",
    ),
    unavailable: t(
      "Check the Supabase configuration.",
      "Vérifie la configuration de Supabase.",
    ),
    pending: t(
      "Saved locally · Waiting to sync",
      "Enregistré en local · En attente",
    ),
    saving: t("Syncing…", "Synchronisation…"),
    saved: t("Synced with your account", "Compte synchronisé"),
    changed: t(
      "Another device has updates. Sync now to merge.",
      "Un autre appareil a des modifications. Synchronise pour les fusionner.",
    ),
    capacity: t(
      "Storage limit reached. Export your work, free space or shorten large drafts, then sync again.",
      "Limite de stockage atteinte. Exporte ton travail, libère de l’espace ou raccourcis les grands brouillons puis synchronise à nouveau.",
    ),
    offline: t(
      "Sync unavailable. Your work stays on this device. Check your connection and try again.",
      "Synchronisation indisponible. Ton travail reste sur cet appareil. Vérifie ta connexion et réessaie.",
    ),
  }[status];
}
export function labelAccount() {
  if (!button) return;
  const label =
    status === "capacity"
      ? t("Storage full", "Stockage plein")
      : status === "changed"
        ? t("Sync needed", "À synchroniser")
        : status === "offline"
          ? t("Offline", "Hors ligne")
          : user
            ? t("Account", "Compte")
            : t("Sign in", "Connexion");
  button.querySelector("span")!.textContent = label;
  button.title = description();
  button.ariaLabel = label + " · " + description();
  button.dataset.state = status;
  const info = document.querySelector("#account-status");
  if (info) info.textContent = description();
}

export function mountAccount() {
  if (!configured) return;
  button = document.createElement("button");
  button.className = "account-button";
  button.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><span></span>';
  button.onclick = () => open();
  document.querySelector(".top-inner")!.append(button);
  window.addEventListener("algo-account", labelAccount);
  const url = new URL(location.href);
  if (
    url.searchParams.has("account") ||
    (user && sessionStorage.getItem("algo.welcome"))
  ) {
    sessionStorage.removeItem("algo.welcome");
    const result = url.searchParams.get("account");
    url.searchParams.delete("account");
    history.replaceState(null, "", url);
    open(result);
  }
}
function open(result: string | null = null) {
  const modal = document.createElement("dialog");
  modal.className = "profile";
  modal.setAttribute("aria-labelledby", "profile-title");
  modal.innerHTML = `<header><h2 id="profile-title">${user ? t("Your account", "Ton compte") : t("Keep learning on any device", "Continue sur un autre appareil")}</h2><button aria-label="${t("Close", "Fermer")}">×</button></header>
 <p id="account-status" role="status"></p><section></section><p><a href="./privacy.html">${t("Privacy and data controls", "Confidentialité et données")}</a></p><p role="alert"></p>`;
  document.body.append(modal);
  modal.onclose = () => modal.remove();
  modal.querySelector("button")!.onclick = () => modal.close();
  const main = modal.querySelector("section")!;
  const feedback = modal.querySelector("[role=alert]")!;
  labelAccount();
  modal.showModal();
  const googleFailure = () =>
    t(
      "Google sign-in didn’t finish. Try again or use your email.",
      "La connexion avec Google n’a pas abouti. Réessaie ou utilise ton e-mail.",
    );
  if (result === "google-failed") feedback.textContent = googleFailure();
  if (result === "expired")
    feedback.textContent = t(
      "This link is invalid, expired or opened in a different browser. Request a new email and open the latest link in the browser where you requested it.",
      "Ce lien est invalide, expiré ou ouvert dans un autre navigateur. Demande un nouvel e-mail et ouvre le dernier lien dans le navigateur utilisé pour la demande.",
    );
  const api = client;
  if (!api) return;
  const fail = () => {
    feedback.textContent = t(
      "Could not finish. Check your connection and try again.",
      "Opération impossible. Vérifie ta connexion et réessaie.",
    );
  };
  if (!user) {
    main.innerHTML = `<p>${t("Sign in or create a free account. You can choose whether to copy your guest work afterwards.", "Connecte-toi ou crée un compte gratuit. Tu pourras ensuite choisir de copier ton travail d’invité.")}</p>
   <div class="google-option">
   <button type="button" class="google-sign-in"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
   <path fill="#4285F4" d="M17.64 9.2c0-.64-.057-1.253-.164-1.841H9v3.482h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.909c1.702-1.566 2.683-3.875 2.683-6.615Z"/>
   <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.957-2.185l-2.909-2.258c-.806.54-1.837.859-3.048.859-2.344 0-4.328-1.583-5.036-3.711H.957v2.333A9 9 0 0 0 9 18Z"/>
   <path fill="#FBBC05" d="M3.964 10.705A5.41 5.41 0 0 1 3.682 9c0-.592.102-1.169.282-1.705V4.962H.957a9.01 9.01 0 0 0 0 8.076l3.007-2.333Z"/>
   <path fill="#EA4335" d="M9 3.584c1.321 0 2.508.454 3.44 1.346l2.582-2.581C13.463.896 11.426 0 9 0A9 9 0 0 0 .957 4.962l3.007 2.333C4.672 5.167 6.656 3.584 9 3.584Z"/>
   </svg>${t("Continue with Google", "Continuer avec Google")}</button>
   <div class="sign-in-divider">${t("or", "ou")}</div></div>
   <form><label>E-mail<input type="email" autocomplete="email" required placeholder="name@example.com"></label>
   <button type="button" class="use-code" hidden>${t("I received a code instead", "J’ai reçu un code")}</button>
   <label hidden>${t("Email code", "Code reçu par e-mail")}<input type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" disabled></label>
   <button class="primary">${t("Send sign-in email", "Envoyer l’e-mail")}</button><button type="button" class="resend" hidden>${t("Change email or resend", "Modifier l’e-mail ou renvoyer")}</button></form>`;
    const form = main.querySelector("form")!,
      email = form.querySelector("input")!,
      code = form.querySelectorAll("input")[1]!;
    const submit = form.querySelector<HTMLButtonElement>(".primary")!,
      reset = form.querySelector<HTMLButtonElement>(".resend")!,
      useCode = form.querySelector<HTMLButtonElement>(".use-code")!;
    const google = main.querySelector<HTMLButtonElement>(".google-sign-in")!;
    google.onclick = async () => {
      google.disabled = submit.disabled = true;
      feedback.textContent = "";
      try {
        await startGoogleSignIn(api.auth);
      } catch {
        clearGoogleReturn();
        feedback.textContent = googleFailure();
      } finally {
        google.disabled = submit.disabled = false;
      }
    };
    useCode.onclick = () => {
      useCode.hidden = true;
      code.disabled = code.parentElement!.hidden = submit.hidden = false;
      code.required = true;
      submit.textContent = t("Verify and sign in", "Valider et se connecter");
      code.focus();
    };
    google.focus();
    reset.onclick = () => {
      modal.close();
      open();
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (submit.hidden || submit.disabled) return;
      google.disabled = submit.disabled = reset.disabled = true;
      feedback.textContent = "";
      const address = email.value.trim();
      try {
        if (code.disabled) {
          const { error } = await api.auth.signInWithOtp({
            email: address,
            options: { emailRedirectTo: signInRedirect() },
          });
          if (error) throw error;
          clearGoogleReturn();
          rememberPage();
          main.querySelector<HTMLElement>(".google-option")!.hidden = true;
          email.readOnly = true;
          reset.hidden = useCode.hidden = false;
          submit.hidden = true;
          main.querySelector("p")!.textContent = t(
            "Open the latest email and click the confirmation or sign-in link in this browser on this device. Check spam if it hasn’t arrived.",
            "Ouvre le dernier e-mail et clique sur le lien de confirmation ou de connexion dans ce navigateur, sur cet appareil. Vérifie les spams si besoin.",
          );
        } else {
          const { error } = await api.auth.verifyOtp({
            email: address,
            token: code.value.trim(),
            type: "email",
          });
          if (error) throw error;
        }
      } catch {
        feedback.textContent = code.disabled
          ? t(
              "Couldn’t send the email. Check your email or invitation and wait a minute before retrying.",
              "Envoi impossible. Vérifie ton adresse ou ton invitation et attends une minute avant de réessayer.",
            )
          : t(
              "Invalid or expired code. Request another one.",
              "Code incorrect ou expiré. Demande un nouveau code.",
            );
      } finally {
        google.disabled = submit.disabled = reset.disabled = false;
      }
    };
    return;
  }
  main.innerHTML = `<strong></strong><p>${t("Learn, Practice, Challenges and your exercise library sync automatically. Reopen a page or sync now for updates from another device. Unfinished AI requests stay on this device.", "Apprendre, S’entraîner, Défis et tes exercices se synchronisent automatiquement. Rouvre la page ou synchronise pour recevoir les modifications. Les demandes IA inachevées restent sur cet appareil.")}</p>
 <p class="usage"></p>
 <button class="primary refresh">${t("Sync now", "Synchroniser")}</button>
 <section class="copy" hidden><h3>${t("Guest work on this device", "Travail d’invité sur cet appareil")}</h3>
 <p>${t("Copy guest progress, exercises, code and attempts into this account. The guest originals stay here. Only copy your own work.", "Copie la progression, les exercices, le code et les essais de l’invité dans ce compte. Les originaux restent ici. Copie uniquement ton travail.")}</p>
 <button class="plain">${t("Copy guest work", "Copier le travail d’invité")}</button></section>
 <p class="notice">${t("Signing out keeps your account copy and any guest originals on this device. On shared computers, export and remove your copy in Privacy before leaving.", "La déconnexion conserve ta copie locale et les originaux de l’invité. Sur un appareil partagé, exporte et supprime ta copie dans Confidentialité avant de partir.")}</p>
 <button class="export plain">${t("Export local work", "Exporter le travail local")}</button> <button class="out">${t("Sign out", "Se déconnecter")}</button>`;
  main.querySelector("strong")!.textContent = user.email ?? "";
  void guestWork()
    .then((data) => {
      main.querySelector<HTMLElement>(".copy")!.hidden = !data.size;
    })
    .catch(fail);
  void api.rpc("algo_usage").then(({ data, error }) => {
    if (!error && data)
      main.querySelector(".usage")!.textContent =
        t("Hosted AI calls today", "Appels IA hébergés aujourd’hui") +
        " · " +
        data.used +
        " / " +
        data.limit +
        " (UTC)";
  });
  const conflicts = listValues("conflict.");
  if (conflicts.length) {
    const backups = document.createElement("button");
    const note = document.createElement("p");
    note.textContent = t(
      "Two versions changed at once. Download the alternate versions to recover any edits missing from your current work.",
      "Deux versions ont changé en même temps. Télécharge les autres versions pour récupérer les modifications qui manquent à ton travail actuel.",
    );
    main.querySelector(".notice")!.before(note);
    backups.className = "plain";
    backups.textContent =
      t("Download alternate versions", "Télécharger les autres versions") +
      " (" +
      conflicts.length +
      ")";
    backups.onclick = () => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify(
              conflicts,
              (key, value) => {
                if (key === "other" && typeof value === "string") {
                  try {
                    return JSON.parse(value);
                  } catch {
                    return value;
                  }
                }
                return value;
              },
              2,
            ),
          ],
          { type: "application/json" },
        ),
      );
      link.download = "algo-conflicts.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
    main.querySelector(".notice")!.before(backups);
  }
  function action(selector: string, run: () => Promise<void>) {
    main.querySelector<HTMLButtonElement>(selector)!.onclick = async () => {
      const controls = main.querySelectorAll<HTMLButtonElement>(
        "button.refresh,.copy button",
      );
      controls.forEach((b) => (b.disabled = true));
      feedback.textContent = "";
      try {
        await run();
        location.reload();
      } catch {
        fail();
        controls.forEach((b) => (b.disabled = false));
      }
    };
  }
  action(".refresh", () => sync(true));
  action(".copy button", () => sync(true, true));
  main.querySelector<HTMLButtonElement>(".export")!.onclick = async () => {
    try {
      download("algorithme-account.json", await localArchive(user?.id));
    } catch {
      fail();
    }
  };
  const out = main.querySelector<HTMLButtonElement>(".out")!;
  out.onclick = async () => {
    out.disabled = true;
    const panel = document.createElement("div");
    const leave = document.createElement("button");
    const note = document.createElement("p");
    note.role = "alert";
    note.textContent = t(
      "Checking your last changes…",
      "Vérification des dernières modifications…",
    );
    leave.textContent = t(
      "Sign out without waiting",
      "Se déconnecter sans attendre",
    );
    leave.onclick = () => {
      leave.disabled = true;
      void leaveDevice().catch(() => {
        leave.disabled = false;
        fail();
      });
    };
    panel.append(note, leave);
    out.after(panel);
    leave.focus();
    try {
      const incomplete = () =>
        saveStatus().pending || saveStatus().failed.length;
      if (incomplete()) throw Error("pending");
      await sync(true);
      if (incomplete() || !modal.open || leave.disabled || status !== "saved")
        throw Error("pending");
      await leaveDevice();
    } catch {
      note.textContent = t(
        "Final sync incomplete. Retry with Sync now or export first. Unsynced work stays in this browser. Unsaved edits may be lost.",
        "Synchronisation incomplète. Réessaie avec Synchroniser ou exporte ton travail. Les données non synchronisées restent ici. Les modifications non enregistrées risquent d’être perdues.",
      );
      leave.textContent = t("Sign out anyway", "Se déconnecter quand même");
    }
  };
}
