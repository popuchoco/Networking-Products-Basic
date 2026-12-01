import { frameRelayCircuits } from "../../data/frame-relay.js";
import { createTimeline } from "../core.js";
import { renderFrameRelayDiagram } from "./frame-relay-diagram.js";
import { hasRequiredElements } from "../required-elements.js";

export function initFrameRelay() {
  if (!hasRequiredElements(document, "Frame Relay", [
    "relay-circuit-tabs",
    "relay-bit-detail",
    "relay-status",
    "relay-frame-fields",
    "relay-frame-note",
    "relay-diagram",
    "relay-circuit-title",
    "relay-service",
    "relay-circuit-note",
    "relay-local-interface",
    "relay-local-dlci",
    "relay-remote-dlci",
    "relay-endpoint",
    "relay-cir",
    "relay-lmi",
    "relay-pvc-state",
    "relay-congestion",
    "relay-de-toggle",
    "relay-address-inspector",
    "relay-send",
  ])) return;

  const relayTabs = document.getElementById("relay-circuit-tabs");
  const relayTimeline = createTimeline();
  let activeRelayId = frameRelayCircuits[0].id;
  let relayProgress = -1;
  let relayCongestion = false;
  let relayDiscardEligible = false;
  let selectedRelayField = "dlci";

  const relayFieldDetails = {
    dlci: "DLCI：Octet 1 的 bit 8–3 與 Octet 2 的 bit 8–5，共 10 bits。",
    fecn: "FECN：Octet 2 的 bit 4，通知目的方向路徑曾遇到壅塞。",
    becn: "BECN：Octet 2 的 bit 3，在反向 Frame 上通知來源方向壅塞。",
    de: "DE：Octet 2 的 bit 2，標記可在壅塞時優先丟棄的 Frame。",
  };

  function selectRelayField(field) {
    if (!relayFieldDetails[field]) return;
    selectedRelayField = field;
    document.querySelectorAll("[data-relay-bit]").forEach((button) => {
      const selected = button.dataset.relayBit === field;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-active", selected);
    });
    document.querySelectorAll("[data-relay-field]").forEach((button) => {
      const selected = button.dataset.relayField === field;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-active", selected);
    });
    document.getElementById("relay-bit-detail").textContent =
      relayFieldDetails[field];
  }

  frameRelayCircuits.forEach((circuit, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = `relay-tab-${circuit.id}`;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(index === 0));
    button.setAttribute("aria-pressed", String(index === 0));
    const title = document.createElement("strong");
    const subtitle = document.createElement("small");
    title.textContent = circuit.name;
    subtitle.textContent = `${circuit.service} / DLCI ${circuit.localDlci}`;
    button.append(title, subtitle);
    button.addEventListener("click", () => selectRelayCircuit(circuit.id));
    relayTabs.appendChild(button);
  });

  function selectRelayCircuit(id) {
    relayTimeline.cancel();
    activeRelayId = id;
    relayProgress = -1;
    document.getElementById("relay-status").textContent =
      "PVC 已切換。請注意兩端 DLCI 可不同；兩個數值都是端點介面上的本地識別。";
    drawFrameRelay();
  }

  function drawRelayFrame() {
    const circuit = frameRelayCircuits.find((item) => item.id === activeRelayId);
    const fields = [
      ["Flag", "0x7E", false],
      ["Address", "", relayCongestion || relayDiscardEligible],
      ["Information", `IP packet to ${circuit.endpoint}`, false],
      ["FCS", "CRC check", false],
      ["Flag", "0x7E", false],
    ];
    const container = document.getElementById("relay-frame-fields");
    container.replaceChildren(
      ...fields.map(([label, value, highlight]) => {
        const field = document.createElement("div");
        field.className = `relay-frame-field${highlight ? " is-highlight" : ""}`;
        const fieldLabel = document.createElement("small");
        fieldLabel.textContent = label;
        if (label === "Address") {
          const group = document.createElement("div");
          group.className = "relay-address-values";
          group.setAttribute("role", "group");
          group.setAttribute("aria-label", "Frame Relay Address 欄位");
          [
            ["dlci", "DLCI", circuit.localDlci],
            ["fecn", "FECN", relayCongestion ? 1 : 0],
            ["becn", "BECN", 0],
            ["de", "DE", relayDiscardEligible ? 1 : 0],
          ].forEach(([id, name, currentValue]) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "relay-address-value";
            button.dataset.relayField = id;
            button.setAttribute(
              "aria-pressed",
              String(id === selectedRelayField),
            );
            button.setAttribute(
              "aria-label",
              `查看 ${name} ${currentValue} 在 Address 的位元位置`,
            );
            button.textContent = `${name} ${currentValue}`;
            group.appendChild(button);
          });
          field.append(fieldLabel, group);
        } else {
          const fieldValue = document.createElement("span");
          fieldValue.textContent = value;
          field.append(fieldLabel, fieldValue);
        }
        return field;
      }),
    );
    document.getElementById("relay-frame-note").textContent = relayCongestion
      ? "目前 Frame 在前進方向被標記 FECN=1；BECN 會標在反方向的 Frame 上通知來源端，並非同一個位元在原 Frame 中往返。DE 是另一個獨立的丟棄優先權標記。"
      : relayDiscardEligible
        ? "目前 DE=1 表示此 Frame 可在網路壅塞時優先丟棄；它不代表 Frame 已經丟棄，也不表示低於 CIR 的流量一定不會被丟。"
        : "Frame Relay 將 Layer 2 Frame 封裝在虛擬電路上；IP 封包仍保留端到端來源與目的 IP。Address 欄位承載 DLCI、FECN、BECN 與 DE 等控制位元。";
    selectRelayField(selectedRelayField);
  }

  function drawFrameRelay() {
    const circuit = frameRelayCircuits.find((item) => item.id === activeRelayId);
    const svg = document.getElementById("relay-diagram");
    renderFrameRelayDiagram({
      svg,
      circuit,
      progress: relayProgress,
      congestion: relayCongestion,
      discardEligible: relayDiscardEligible,
    });
    document.getElementById("relay-circuit-title").textContent = circuit.name;
    document.getElementById("relay-service").textContent = circuit.service;
    document.getElementById("relay-circuit-note").textContent = circuit.note;
    document.getElementById("relay-local-interface").textContent =
      circuit.localInterface;
    document.getElementById("relay-local-dlci").textContent = circuit.localDlci;
    document.getElementById("relay-remote-dlci").textContent = circuit.remoteDlci;
    document.getElementById("relay-endpoint").textContent = circuit.endpoint;
    document.getElementById("relay-cir").textContent = circuit.cir;
    document.getElementById("relay-lmi").textContent = circuit.status;
    document.getElementById("relay-pvc-state").textContent =
      `PVC ${circuit.status}`;
    document.querySelectorAll("#relay-circuit-tabs button").forEach((button) => {
      const selected = button.id === `relay-tab-${activeRelayId}`;
      button.setAttribute("aria-selected", String(selected));
      button.setAttribute("aria-pressed", String(selected));
    });
    document
      .getElementById("relay-congestion")
      .setAttribute("aria-pressed", String(relayCongestion));
    document.getElementById("relay-congestion").textContent = relayCongestion
      ? "清除壅塞標記"
      : "模擬網路壅塞";
    document
      .getElementById("relay-de-toggle")
      .setAttribute("aria-pressed", String(relayDiscardEligible));
    document.getElementById("relay-de-toggle").textContent = relayDiscardEligible
      ? "DE：可優先丟棄"
      : "DE：一般優先";
    svg.setAttribute(
      "aria-label",
      `${circuit.name} 的 Frame Relay ${circuit.service}，本端 DLCI ${circuit.localDlci}，遠端 DLCI ${circuit.remoteDlci}${relayCongestion ? "，前進方向標記 FECN" : ""}`,
    );
    drawRelayFrame();
  }

  document
    .getElementById("relay-frame-fields")
    .addEventListener("click", (event) => {
      const button = event.target.closest("[data-relay-field]");
      if (button) selectRelayField(button.dataset.relayField);
    });
  document
    .getElementById("relay-address-inspector")
    .addEventListener("click", (event) => {
      const button = event.target.closest("[data-relay-bit]");
      if (button) selectRelayField(button.dataset.relayBit);
    });
  window
    .matchMedia("(max-width: 640px)")
    .addEventListener("change", drawFrameRelay);

  document.getElementById("relay-send").addEventListener("click", () => {
    const status = document.getElementById("relay-status");
    const positions = [0, 1, 2, 3];
    status.textContent = `Frame 從 HQ 送出，Frame Relay 網路依本端 DLCI ${frameRelayCircuits.find((item) => item.id === activeRelayId).localDlci} 查找 PVC。`;
    relayTimeline.start(
      positions.map((position) => ({
        delay: position === 0 ? 0 : 650,
        run: () => {
          relayProgress = position;
          drawFrameRelay();
          if (position === 3) {
            const circuit = frameRelayCircuits.find(
              (item) => item.id === activeRelayId,
            );
            status.textContent = `Frame 已送達 ${circuit.name} 的遠端路由器；IP 目的網段仍是 ${circuit.endpoint}。`;
          }
        },
      })),
    );
  });
  document.getElementById("relay-congestion").addEventListener("click", () => {
    relayCongestion = !relayCongestion;
    drawFrameRelay();
    document.getElementById("relay-status").textContent = relayCongestion
      ? "前進方向的 Frame Relay 節點標記 FECN=1；目的端可把壅塞資訊交給上層協定。來源方向通常由反向 Frame 上的 BECN 標記通知。"
      : "已清除壅塞示意。FECN/BECN 是網路壅塞通知，不會自行重送 Frame。";
  });
  document.getElementById("relay-de-toggle").addEventListener("click", () => {
    relayDiscardEligible = !relayDiscardEligible;
    drawFrameRelay();
    document.getElementById("relay-status").textContent = relayDiscardEligible
      ? "DE=1：此 Frame 可在壅塞時優先丟棄。實際 marking 與承諾速率需依服務商合約與設備政策設定。"
      : "DE 已清除。DE 與 FECN/BECN 的壅塞通知用途不同，DE 是丟棄優先權標記。";
  });
  drawFrameRelay();
}
