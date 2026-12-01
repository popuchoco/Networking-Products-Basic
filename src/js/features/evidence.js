import { evidenceExamples } from "../../data/evidence.js";
import { hasRequiredElements } from "../required-elements.js";

export function initEvidence() {
  if (!hasRequiredElements(document, "設備觀測案例", [
    "evidence-console",
    "evidence-interpretation",
  ])) return;

  function drawEvidence(key) {
    const item = evidenceExamples[key];
    document.getElementById("evidence-console").textContent = item.console;
    document.getElementById("evidence-interpretation").textContent =
      item.interpretation;
    document
      .querySelectorAll("[data-evidence]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.evidence === key)),
      );
  }
  document
    .querySelectorAll("[data-evidence]")
    .forEach((b) =>
      b.addEventListener("click", () => drawEvidence(b.dataset.evidence)),
    );
  drawEvidence("switch");
}
