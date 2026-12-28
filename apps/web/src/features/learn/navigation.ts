import { mountSaves } from "../../account/saves.js";
import { mountAccount, labelAccount } from "../../account/view.js";
import "./styles.css";
import "./course.css";
import "./navigation.css";
import { t, journal, restoreLanguage, setLanguage } from "./journal.js";
import { openGuide } from "./guide.js";

const get = (id: string) => document.getElementById(id)!;
function labels() {
  labelAccount();
  get("skip-main").textContent = t("Skip to content", "Aller au contenu");
  document.documentElement.lang = journal.language;
  get("nav").ariaLabel = t("Main navigation", "Navigation principale");
  get("learn").textContent = t("Learn", "Apprendre");
  get("challenges").textContent = t("Challenges", "Défis");
  get("practice").textContent = t("Practice", "S’entraîner");
  get("play").textContent = t("Playground", "Bac à sable");
  get("profile").textContent = t("Profile", "Profil");
  get("reference").textContent = t("Syntax guide", "Guide de syntaxe");
  document.querySelector(".language")!.ariaLabel = t("Language", "Langue");
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-lang]"))
    btn.setAttribute(
      "aria-pressed",
      String(btn.dataset.lang === journal.language),
    );
}

export function mountNavigation(
  page: "learn" | "practice" | "challenges" | "play" | "profile",
  translate: () => void,
  courseEdition?: () => "university" | "school",
) {
  document.querySelector(".top")!.innerHTML =
    `<a id="skip-main" href="#app"></a><div class="top-inner">
    <a class="brand" href="./"><b aria-hidden="true">&gt;_</b>Algorithme</a>
    <nav id="nav">
      <a id="play" href="./"></a>
      <a id="learn" href="./learn.html"></a>
      <a id="practice" href="./practice.html"></a>
      <a id="challenges" href="./challenges.html"></a>
      <a id="profile" href="./profile.html"></a>
    </nav>
    <button id="reference" class="plain"></button>
    <div class="language" role="group">
      <button data-lang="en" lang="en" aria-label="English">EN</button>
      <button data-lang="fr" lang="fr" aria-label="Français">FR</button>
    </div>
  </div>`;
  // Section hashes belong to the router. Move focus without changing the route.
  const main = document.querySelector("main")!;
  main.tabIndex = -1;
  get("skip-main").onclick = (event) => {
    event.preventDefault();
    const target = main.querySelector<HTMLElement>("h1") ?? main;
    target.tabIndex = -1;
    target.focus();
    target.scrollIntoView({ block: "start" });
  };
  get(page).setAttribute("aria-current", "page");
  if (page === "practice") get(page).setAttribute("href", "#map");

  if (page === "play")
    get("play").onclick = (event) => {
      event.preventDefault();
      window.scrollTo(0, 0);
      document
        .querySelector<HTMLTextAreaElement>("#source")
        ?.focus({ preventScroll: true });
    };
  mountAccount();
  const saves = mountSaves();
  labels();
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    const previous = journal.language;
    restoreLanguage();
    if (journal.language !== previous) {
      labels();
      saves();
      translate();
    }
  });
  get("reference").onclick = () => openGuide(courseEdition?.());
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    "[data-lang]",
  )) {
    button.onclick = () => {
      setLanguage(button.dataset.lang === "fr" ? "fr" : "en");
      labels();
      saves();
      translate();
    };
  }
}
