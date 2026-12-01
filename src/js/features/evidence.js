import { evidenceExamples } from "../../data/evidence.js";

export function initEvidence() {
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
