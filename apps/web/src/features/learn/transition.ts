import { t } from "./journal.js";

// Keep the navigation available during a lazy import. Older loads may finish
// after a language change or a second navigation and must not paint the page.
export async function openSection<T>(
  root: HTMLElement,
  signal: AbortSignal,
  load: () => Promise<T>,
  label: string,
  back: string,
) {
  const panel = document.createElement("section");
  panel.className = "route-progress";
  const message = document.createElement("p");
  message.role = "status";
  message.textContent = label;
  const actions = document.createElement("div");
  const retry = document.createElement("button");
  retry.className = "plain";
  retry.textContent = t("Retry", "Réessayer");
  retry.onclick = () => {
    if (navigator.onLine) location.reload();
    else
      message.textContent = t(
        "Reconnect and retry.",
        "Reconnecte-toi puis réessaie.",
      );
  };
  const link = document.createElement("a");
  link.href = back;
  link.textContent = t("Back to overview", "Retour au sommaire");
  actions.append(retry, link);
  actions.hidden = true;
  panel.append(message, actions);
  root.replaceChildren(panel);
  root.setAttribute("aria-busy", "true");
  const timer = window.setTimeout(() => {
    message.textContent = t(
      "Still loading. Check your connection.",
      "Chargement en cours. Vérifie ta connexion.",
    );
    actions.hidden = false;
  }, 4000);
  function cleanup() {
    clearTimeout(timer);
    if (panel.isConnected) root.removeAttribute("aria-busy");
  }
  signal.addEventListener("abort", cleanup, { once: true });
  try {
    const result = await load();
    if (!signal.aborted && panel.isConnected) return result;
  } catch {
    if (signal.aborted) return;
    panel.classList.add("failed");
    actions.hidden = false;
    message.textContent = t(
      "This activity could not load. Retry to get the latest version.",
      "Impossible de charger cette activité. Réessaie pour obtenir la dernière version.",
    );
  } finally {
    cleanup();
    signal.removeEventListener("abort", cleanup);
  }
}

export function finishNavigation(root: HTMLElement) {
  const heading = root.querySelector<HTMLElement>("h1") ?? root;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  window.scrollTo(0, history.state?.algoScroll ?? 0);
}
