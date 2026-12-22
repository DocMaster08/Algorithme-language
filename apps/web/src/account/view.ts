import { rememberPage } from "./links.js";
import { t } from "../features/learn/journal.js";
import { listValues } from "../features/challenges/storage.js";
import { client, configured, user, sync, status } from "./client.js";
import { guestWork } from "./sync.js";
import "./style.css";

let button: HTMLButtonElement;
function description() {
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
    offline: t(
      "Sync unavailable. Your work stays on this device. Check your connection and try again.",
      "Synchronisation indisponible. Ton travail reste sur cet appareil. Vérifie ta connexion et réessaie.",
    ),
  }[status];
}
export function labelAccount() {
  if (!button) return;
  const label =
    status === "changed"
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
    const expired = url.searchParams.get("account") === "expired";
    url.searchParams.delete("account");
    history.replaceState(null, "", url);
    open(expired);
  }
}
function open(expired = false) {
  const modal = document.createElement("dialog");
  modal.className = "profile";
  modal.setAttribute("aria-labelledby", "profile-title");
  modal.innerHTML = `<header><h2 id="profile-title">${user ? t("Your account", "Ton compte") : t("Keep learning on any device", "Continue sur un autre appareil")}</h2><button aria-label="${t("Close", "Fermer")}">×</button></header>
 <p id="account-status" role="status"></p><section></section><p role="alert"></p>`;
  document.body.append(modal);
  modal.onclose = () => modal.remove();
  modal.querySelector("button")!.onclick = () => modal.close();
  const main = modal.querySelector("section")!;
  const feedback = modal.querySelector("[role=alert]")!;
  labelAccount();
  modal.showModal();
  if (expired)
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
    main.innerHTML = `<p>${t("Enter your email to sign in or create a free account. You choose whether to copy your guest work after signing in.", "Saisis ton e-mail pour te connecter ou créer un compte gratuit. Tu pourras ensuite choisir de copier ton travail d’invité.")}</p>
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
    useCode.onclick = () => {
      useCode.hidden = true;
      code.disabled = code.parentElement!.hidden = submit.hidden = false;
      code.required = true;
      submit.textContent = t("Verify and sign in", "Valider et se connecter");
      code.focus();
    };
    email.focus();
    reset.onclick = () => {
      modal.close();
      open();
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (submit.hidden || submit.disabled) return;
      submit.disabled = reset.disabled = true;
      feedback.textContent = "";
      const address = email.value.trim();
      try {
        if (code.disabled) {
          const { error } = await api.auth.signInWithOtp({
            email: address,
            options: { emailRedirectTo: new URL("./", location.href).href },
          });
          if (error) throw error;
          rememberPage();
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
        submit.disabled = reset.disabled = false;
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
 <p class="notice">${t("This device keeps a local account cache for offline use. Sign out on shared computers.", "Cet appareil conserve une copie locale pour le mode hors connexion. Déconnecte-toi sur un ordinateur partagé.")}</p>
 <button class="out">${t("Sign out", "Se déconnecter")}</button>`;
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
      "Two versions changed at once. Your device’s version stays active. The download contains the other edits.",
      "Deux versions ont changé en même temps. La version de cet appareil reste active. Le fichier contient les autres modifications.",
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
      const controls = main.querySelectorAll("button");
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
  action(".out", async () => {
    await sync(false).catch(() => {});
    const { error } = await api.auth.signOut({ scope: "local" });
    if (error) throw error;
  });
}
