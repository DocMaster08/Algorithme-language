import { mountAccount, labelAccount } from "../../account/view.js";
import "./styles.css";
import "./course.css";
import { t, journal, restoreLanguage, setLanguage } from "./journal.js";
import { openGuide } from "./guide.js";

const get = (id: string) => document.getElementById(id)!;
function labels() {
  labelAccount();
  document.documentElement.lang = journal.language;
  get("nav").ariaLabel = t("Main navigation", "Navigation principale");
  get("learn").textContent = t("Learn", "Apprendre");
  get("challenges").textContent = t("Challenges", "Défis");
  get("practice").textContent = t("Practice", "S’entraîner");
  get("play").textContent = t("Playground", "Bac à sable");
  get("reference").textContent = t("Syntax guide", "Guide de syntaxe");
  document.querySelector(".language")!.ariaLabel = t(
    "Lesson language",
    "Langue de la leçon",
  );
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-lang]"))
    btn.setAttribute(
      "aria-pressed",
      String(btn.dataset.lang === journal.language),
    );
}

export function mountNavigation(
  page: "learn" | "practice" | "challenges",
  translate: () => void,
  courseEdition?: () => "university" | "school",
) {
  mountAccount();
  labels();
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    const previous = journal.language;
    restoreLanguage();
    if (journal.language !== previous) {
      labels();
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
      translate();
    };
  }
}
