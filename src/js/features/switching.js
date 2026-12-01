import { switchModes } from "../../data/switching.js";
import { createTimeline, setSvgMarkup } from "../core.js";
import { hasRequiredElements } from "../required-elements.js";

export function initSwitching() {
  if (!hasRequiredElements(document, "交換方式", [
    "switching-diagram",
    "switching-title",
    "switching-summary",
    "switching-status",
    "switching-next",
    "switching-play",
  ])) return;

  let netSwitchMode = "packet",
    netSwitchStep = 0;
  const switchingTimeline = createTimeline();
  function drawSwitching() {
    const data = switchModes[netSwitchMode],
      xs = [92, 292, 488, 668],
      names = ["來源", "Switch S1", "Switch S2", "目的端"];
    let svg = "";
    for (let i = 0; i < 3; i++)
      svg += `<path class="switch-link ${netSwitchStep > i ? "active" : ""}" d="M${xs[i] + (i === 0 ? 37 : 41)} 105H${xs[i + 1] - (i === 2 ? 38 : 41)}"/>`;
    xs.forEach((x, i) => {
      const core = i === 1 || i === 2;
      svg += `<rect class="switch-node ${core ? "core" : ""}" x="${x - (core ? 45 : 38)}" y="77" width="${core ? 90 : 76}" height="56" rx="11"/><text x="${x}" y="101" text-anchor="middle" fill="${core ? "#d0e9eb" : "#38576a"}" font-size="12" font-weight="800">${names[i]}</text><text x="${x}" y="118" text-anchor="middle" fill="${core ? "#a8cbd1" : "#7a8e9a"}" font-size="9">${i === 0 ? "192.168.30.22" : i === 3 ? "203.0.113.20" : i === 1 ? "收訊框 / 緩衝" : "查路徑 / 緩衝"}</text>`;
    });
    if (netSwitchMode === "circuit") {
      if (netSwitchStep >= 1)
        svg += `<path d="M${xs[0] + 40} 105H${xs[3] - 42}" stroke="#168a84" stroke-width="5" stroke-dasharray="4 5" opacity=".65"/>`;
      const shown = Math.max(0, netSwitchStep - 1);
      if (shown > 0)
        for (let n = 0; n < Math.min(3, shown); n++)
          svg += `<circle class="switch-packet" cx="${135 + n * 14}" cy="97" r="5"/>`;
      svg += `<text class="switch-label" x="380" y="169" text-anchor="middle">${netSwitchStep === 0 ? "Control: request circuit" : "Dedicated path / resources reserved"}</text>`;
    } else if (netSwitchMode === "message") {
      const pos = [0, 1, 2, 3][Math.min(3, netSwitchStep)];
      const x = xs[pos];
      svg += `<rect class="switch-packet" x="${x - 28}" y="88" width="56" height="26" rx="6"/><text x="${x}" y="105" text-anchor="middle" fill="#563d16" font-size="10" font-weight="800">WHOLE MSG</text>`;
      if (netSwitchStep === 1)
        svg += `<text class="switch-small" x="292" y="160" text-anchor="middle">store entire message first</text>`;
      if (netSwitchStep === 2)
        svg += `<text class="switch-small" x="488" y="160" text-anchor="middle">store entire message first</text>`;
    } else {
      const positions = [92, 292, 488, 668];
      for (let n = 0; n < 3; n++) {
        const pos = Math.max(0, Math.min(3, netSwitchStep - n));
        const x = positions[pos] + (pos === 0 ? 31 : pos === 3 ? -30 : 0);
        svg += `<rect class="switch-packet" x="${x - 13}" y="${n === 1 ? 112 : 87}" width="26" height="20" rx="5"/><text x="${x}" y="${n === 1 ? 126 : 101}" text-anchor="middle" fill="#563d16" font-size="9" font-weight="800">P${n + 1}</text>`;
      }
      svg += `<text class="switch-label" x="380" y="169" text-anchor="middle">Store-and-forward by packet; links pipeline</text>`;
    }
    setSvgMarkup(document.getElementById("switching-diagram"), svg);
    document
      .getElementById("switching-diagram")
      .setAttribute(
        "aria-label",
        `${data.title}，${data.labels[Math.min(netSwitchStep, data.steps - 1)]}`,
      );
    document.getElementById("switching-title").textContent = data.title;
    document.getElementById("switching-summary").textContent = data.summary;
    document.getElementById("switching-status").textContent =
      `步驟 ${Math.min(netSwitchStep + 1, data.steps)} / ${data.steps}：${data.labels[Math.min(netSwitchStep, data.steps - 1)]}`;
  }
  document.querySelectorAll("[data-switching]").forEach((b) =>
    b.addEventListener("click", () => {
      switchingTimeline.cancel();
      netSwitchMode = b.dataset.switching;
      netSwitchStep = 0;
      document
        .querySelectorAll("[data-switching]")
        .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      drawSwitching();
    }),
  );
  document.getElementById("switching-next").addEventListener("click", () => {
    switchingTimeline.cancel();
    const d = switchModes[netSwitchMode];
    netSwitchStep = (netSwitchStep + 1) % d.steps;
    drawSwitching();
  });
  document.getElementById("switching-play").addEventListener("click", () => {
    switchingTimeline.cancel();
    netSwitchStep = 0;
    drawSwitching();
    const data = switchModes[netSwitchMode];
    switchingTimeline.start(
      Array.from({ length: data.steps - 1 }, (_, index) => ({
        delay: 850,
        run: () => {
          netSwitchStep = index + 1;
          drawSwitching();
        },
      })),
    );
  });
  drawSwitching();

  // Shared-medium CSMA/CD teaching animation.
}
