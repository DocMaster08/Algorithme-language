import { t } from "../../journal.js";
import type { Block } from "./model.js";
export function picture(name: Extract<Block, { kind: "picture" }>["name"]) {
  let title: string, drawing: string;
  switch (name) {
    case "plate":
      title = t(
        "Two equilateral ends share sides of length x with the rectangle.",
        "Deux triangles équilatéraux partagent avec le rectangle des côtés de longueur x.",
      );
      drawing =
        '<path d="M20 82L107 32H293L380 82L293 132H107Z" fill="#d5ede5"/><path d="M107 32H293V132H107Z" fill="#f9e6b4"/><text x="55" y="45">x</text><text x="122" y="87">x</text><text x="200" y="151">y</text><path d="M107 140h186" stroke-dasharray="4 3"/>';
      break;
    case "board":
      title = t(
        "The bishop starts on (4,3). Gold marks its square. Green marks the two diagonals.",
        "Le fou part de (4,3). Sa case est dorée. Les deux diagonales sont en vert.",
      );
      drawing =
        Array.from({ length: 64 }, (_, k) => {
          const i = Math.floor(k / 8) + 1,
            j = (k % 8) + 1;
          const color =
            i === 4 && j === 3
              ? "#f1b742"
              : Math.abs(i - 4) === Math.abs(j - 3)
                ? "#096966"
                : (i + j) % 2
                  ? "#d5ede5"
                  : "#fffefa";
          return `<rect x="${110 + 18 * j}" y="${18 * i - 7}" width="18" height="18" stroke="white" fill="${color}"/>`;
        }).join("") +
        '<text x="85" y="80">i = 4</text><text x="306" y="80">j = 3</text>';
      break;
    case "alias":
      title = t(
        "p and q share A. Copying the integer to B creates a separate cell.",
        "p et q partagent A. Copier l’entier dans B crée une cellule indépendante.",
      );
      drawing =
        '<text x="28" y="46">p</text><text x="28" y="120">q</text><path d="M45 41L131 71M118 60L131 71L115 72M45 115L131 90M115 89L131 90L118 101" fill="none"/><rect x="135" y="54" width="82" height="52" rx="6" fill="#d5ede5"/><text x="176" y="86">A = 7</text><text x="307" y="32">r</text><path d="M307 36v16l-6 -7m6 7l6 -7"/><rect x="266" y="54" width="82" height="52" rx="6" fill="#f9e6b4"/><text x="307" y="86">B = 5</text><text x="176" y="135">p^ = q^</text><text x="307" y="135">r^</text>';
      break;
    case "stack":
      title = t(
        "Push 8 onto 3, then pop. The older value remains.",
        "Empile 8 sur 3, puis dépile. La valeur la plus ancienne reste.",
      );
      drawing =
        [70, 200, 330]
          .map(
            (x, i) =>
              `<path d="M${x - 40} 25v103h80V25" fill="none"/><rect x="${x - 37}" y="84" width="74" height="41" fill="#d5ede5"/><text x="${x}" y="111">3</text><text x="${x}" y="152">${i === 0 ? "①" : i === 1 ? "②" : "③"}</text>`,
          )
          .join("") +
        '<rect x="163" y="40" width="74" height="41" fill="#f9e6b4"/><text x="200" y="67">8</text><text x="135" y="72">→</text><text x="265" y="72">→</text>';
      break;
    case "queue":
      title = t(
        "Jobs 3, 8 and 5 arrive in that order. Serve 3 first and append after 5.",
        "Les tâches 3, 8 et 5 arrivent dans cet ordre. Sers 3 en premier et ajoute après 5.",
      );
      drawing =
        '<text x="80" y="39">Tête</text><text x="320" y="39">Queue</text>' +
        [3, 8, 5]
          .map(
            (n, i) =>
              `<rect x="${40 + 120 * i}" y="55" width="80" height="50" rx="5" fill="${i === 0 ? "#f9e6b4" : "#d5ede5"}"/><text x="${80 + 120 * i}" y="86">${n}</text>`,
          )
          .join("") +
        '<text x="140" y="86">→</text><text x="260" y="86">→</text><text x="320" y="135">Suiv = Nil</text>';
  }
  return `<figure class="book-picture"><svg aria-hidden="true" viewBox="0 0 400 164">${drawing}</svg><figcaption>${title}</figcaption></figure>`;
}
