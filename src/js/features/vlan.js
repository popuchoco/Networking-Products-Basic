import { setSvgMarkup } from "../core.js";
import { hasRequiredElements } from "../required-elements.js";

export function initVlan() {
  if (!hasRequiredElements(document, "VLAN / Trunk", [
    "vlan-diagram",
    "vlan-copy",
    "trunk-frame",
    "trunk-frame-note",
  ])) return;

  let netVlanMode = "access";
  function drawVlanLab(mode = netVlanMode) {
    netVlanMode = mode;
    const access = mode === "access";
    const svg = document.getElementById("vlan-diagram");
    setSvgMarkup(
      svg,
      `<path class="vlan-line ${access ? "sel" : ""}" d="M104 83H205M104 212H205M315 147H386M496 83H545M496 212H545"/><rect x="205" y="78" width="110" height="140" rx="13" class="vlan-switch"/><rect x="386" y="78" width="110" height="140" rx="13" class="vlan-switch"/><text x="260" y="131" text-anchor="middle" fill="#d5eff0" font-size="12" font-weight="800">SW1</text><text x="260" y="151" text-anchor="middle" fill="#a4c5cb" font-size="10">Access switch</text><text x="441" y="131" text-anchor="middle" fill="#d5eff0" font-size="12" font-weight="800">SW2</text><text x="441" y="151" text-anchor="middle" fill="#a4c5cb" font-size="10">Access switch</text><rect class="vlan-host" x="16" y="58" width="88" height="50" rx="9"/><rect class="vlan-host alt" x="16" y="187" width="88" height="50" rx="9"/><rect class="vlan-host" x="545" y="58" width="88" height="50" rx="9"/><rect class="vlan-host alt" x="545" y="187" width="88" height="50" rx="9"/><text x="60" y="80" text-anchor="middle" class="vlan-tag" fill="#176c81">PC-A</text><text x="60" y="97" text-anchor="middle" font-size="10" fill="#487283">VLAN 10</text><text x="60" y="209" text-anchor="middle" class="vlan-tag" fill="#96621e">PC-B</text><text x="60" y="226" text-anchor="middle" font-size="10" fill="#8b744d">VLAN 20</text><text x="589" y="80" text-anchor="middle" class="vlan-tag" fill="#176c81">Server A</text><text x="589" y="97" text-anchor="middle" font-size="10" fill="#487283">VLAN 10</text><text x="589" y="209" text-anchor="middle" class="vlan-tag" fill="#96621e">Printer B</text><text x="589" y="226" text-anchor="middle" font-size="10" fill="#8b744d">VLAN 20</text><path d="M315 147H386" stroke="${access ? "#a9bec9" : "#138a93"}" stroke-width="${access ? "3" : "5"}" stroke-dasharray="${access ? "" : "8 5"}"/><text x="350" y="126" text-anchor="middle" font-size="10" font-weight="800" fill="${access ? "#647f8e" : "#0b7482"}">802.1Q trunk</text><text x="350" y="177" text-anchor="middle" font-size="10" fill="#5e7481">${access ? "切換到 Trunk 看標籤" : "VID 10 / VID 20 tags"}</text>`,
    );
    svg.setAttribute(
      "aria-label",
      `兩台交換器由 802.1Q Trunk 連接；目前聚焦 ${access ? "Access 埠" : "Trunk 標籤"}`,
    );
    const copy = document.getElementById("vlan-copy");
    const lead = document.createElement("strong");
    lead.textContent = access ? "Access 埠：" : "Trunk 埠：";
    const explanation = access
      ? "一般連接終端設備；入口未標記資料依埠設定歸到一個 access VLAN。"
      : "交換器上聯可承載多個 VLAN；IEEE 802.1Q 標籤保留 Frame 的 VLAN 身分。Native VLAN 例外需兩端一致。";
    copy.replaceChildren(lead, document.createTextNode(explanation));
  }
  document.querySelectorAll(".mode-switch button").forEach((b) =>
    b.addEventListener("click", () => {
      document
        .querySelectorAll(".mode-switch button")
        .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      drawTrunkFrame(b.dataset.mode === "trunk" ? 1 : 0);
    }),
  );
  function drawTrunkFrame(step) {
    document
      .querySelectorAll("[data-trunk-step]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(Number(b.dataset.trunkStep) === step),
        ),
      );
    document
      .querySelectorAll(".mode-switch button")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.mode === (step === 1 ? "trunk" : "access")),
        ),
      );
    const fields =
      step === 1
        ? [
            ["Destination MAC", "router / SW2"],
            ["Source MAC", "SW1 egress"],
            ["TPID", "0x8100"],
            ["TCI / VID", "30"],
            ["EtherType", "0x0800"],
            ["Payload", "IP packet"],
            ["FCS", "CRC"],
          ]
        : [
            ["Destination MAC", "next hop"],
            ["Source MAC", step === 0 ? "sensor" : "switch / server"],
            ["EtherType", "0x0800"],
            ["Payload", "IP packet"],
            ["FCS", "CRC"],
          ];
    const frame = document.getElementById("trunk-frame");
    frame.replaceChildren(
      ...fields.map(([label, value]) => {
        const field = document.createElement("span");
        field.className = `frame-field ${label.includes("VID") || label.includes("tag") ? "tagged" : ""} ${step === 1 && label.includes("VID") ? "active" : ""}`;
        const fieldLabel = document.createElement("small");
        fieldLabel.textContent = label;
        field.append(fieldLabel, document.createTextNode(value));
        return field;
      }),
    );
    const notes = [
      "Access 入口：終端通常送未標記 Frame。交換器依實際入口埠的 access VLAN 將它分類，不是靠 PC 把 VLAN ID 寫進普通資料 Frame。",
      "Trunk 上聯：交換器在 Frame 的 Source MAC 後、原 EtherType 前插入 4-byte 802.1Q tag；VLAN 30 的識別資訊隨 Frame 跨交換器傳遞。",
      "Access 出口：對端 switch 讀 VID 後放入正確的 VLAN；若出口是 access 埠，送到一般終端的資料 Frame 通常不帶 VLAN tag。",
    ];
    document.getElementById("trunk-frame-note").textContent = notes[step];
    drawVlanLab(step === 1 ? "trunk" : "access");
  }
  document
    .querySelectorAll("[data-trunk-step]")
    .forEach((b) =>
      b.addEventListener("click", () =>
        drawTrunkFrame(Number(b.dataset.trunkStep)),
      ),
    );
  drawTrunkFrame(0);

  // Layer-2 security and loop-safety demonstrations.
}
