import { t } from "../../journal.js";

// Rebind after an answer or retry replaces the question. Resizing never remounts the editor.
export function readerLayout(root: HTMLElement) {
  let wide = false;
  return () => {
    const heading = root.querySelector<HTMLElement>("#your-turn");
    if (!heading) return;
    const layout = root.querySelector<HTMLElement>(".book-layout")!;
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "skip-task";
    skip.textContent = t("Skip to exercise", "Aller à l’exercice");
    heading.tabIndex = -1;
    skip.onclick = () => {
      heading.focus();
      heading.scrollIntoView({ block: "start" });
    };
    root.querySelector("h1")!.after(skip);
    if (!root.querySelector("form.book-question textarea")) return;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "wide-toggle";
    toggle.textContent = t("Full width", "Pleine largeur");
    function resize() {
      layout.classList.toggle("wide", wide);
      toggle.setAttribute("aria-pressed", String(wide));
    }
    toggle.onclick = () => {
      wide = !wide;
      resize();
      toggle.scrollIntoView({ block: "nearest" });
    };
    heading.before(toggle);
    resize();
  };
}
