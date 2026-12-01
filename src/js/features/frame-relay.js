import { frameRelayCircuits } from "../../data/frame-relay.js";
import { createTimeline, setSvgMarkup } from "../core.js";

export function initFrameRelay() {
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

  function relayRouterSvg(className, transform) {
    return `
      <g class="relay-router ${className}" transform="${transform}">
        <ellipse class="relay-router-shadow" cx="39" cy="68" rx="43" ry="7"/>
        <polygon class="relay-router-top" points="0,17 39,0 78,17 39,34"/>
        <polygon class="relay-router-left" points="0,17 39,34 39,65 0,48"/>
        <polygon class="relay-router-right" points="39,34 78,17 78,48 39,65"/>
        <path class="relay-router-detail" d="m12 24 10 5v6l-10-5m18 9 10 5v6l-10-5"/>
        <circle class="relay-led" cx="53" cy="43" r="2"/>
      </g>`;
  }

  function relayPopCubeSvg(transform) {
    return `
      <g class="relay-pop-cube" transform="${transform}">
        <ellipse class="relay-pop-shadow" cx="28" cy="37" rx="31" ry="5"/>
        <polygon class="relay-pop-top" points="0,10 28,0 56,10 28,21"/>
        <polygon class="relay-pop-left" points="0,10 28,21 28,37 0,26"/>
        <polygon class="relay-pop-right" points="28,21 56,10 56,26 28,37"/>
        <path class="relay-pop-ports" d="m7 16 7 3v5l-7-3m13 3 5 2v5l-5-2"/>
        <circle class="relay-pop-led" cx="43" cy="25" r="1.8"/>
      </g>`;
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
    const isBranchB = circuit.id === "branch-b";
    const remoteName = isBranchB ? "Branch B" : "Branch C";
    const svg = document.getElementById("relay-diagram");
    const mobileLayout = window.matchMedia("(max-width: 640px)").matches;

    if (mobileLayout) {
      const branchBX = 72;
      const branchCX = 288;
      const selectedX = isBranchB ? branchBX : branchCX;
      const activePath = isBranchB
        ? "M180 111 C139 150 105 220 72 306"
        : "M180 111 C221 150 255 220 288 306";
      const alternatePath = isBranchB
        ? "M180 111 C221 150 255 220 288 306"
        : "M180 111 C139 150 105 220 72 306";
      const packetPoints = [
        [180, 111],
        [155, 177],
        [selectedX, 238],
        [selectedX, 304],
      ];
      const packet =
        relayProgress < 0
          ? ""
          : `<circle class="relay-packet" cx="${packetPoints[Math.min(relayProgress, packetPoints.length - 1)][0]}" cy="${packetPoints[Math.min(relayProgress, packetPoints.length - 1)][1]}" r="6"/>`;
      svg.setAttribute("viewBox", "0 0 360 410");
      setSvgMarkup(
        svg,
        `
          <path class="relay-wire physical" d="M180 105V150"/>
          <path class="relay-wire virtual secondary" d="${alternatePath}"/>
          <path class="relay-wire virtual ${relayProgress >= 0 ? "in-flight" : ""}" d="${activePath}"/>
          ${relayRouterSvg("", "translate(150 30) scale(.78)")}
          <text class="relay-node-label" x="180" y="91" text-anchor="middle">HQ Router</text>
          <text class="relay-node-sub" x="180" y="104" text-anchor="middle">DTE / Serial0/0</text>
          <text class="relay-dlci-label" x="180" y="128" text-anchor="middle">HQ local DLCI ${circuit.localDlci}</text>
          <text class="relay-node-sub" x="180" y="145" text-anchor="middle">共享實體 WAN / LMI</text>
          <ellipse class="relay-cloud-shadow" cx="180" cy="258" rx="116" ry="12"/>
          <polygon class="relay-platform-left" points="64,190 180,241 180,275 64,224"/>
          <polygon class="relay-platform-right" points="180,241 296,190 296,224 180,275"/>
          <polygon class="relay-platform-top" points="64,190 180,137 296,190 180,241"/>
          <text class="relay-cloud-label" x="180" y="168" text-anchor="middle">FRAME RELAY WAN</text>
          ${relayPopCubeSvg("107 194 scale(.55)")}
          ${relayPopCubeSvg("152 177 scale(.55)")}
          ${relayPopCubeSvg("197 194 scale(.55)")}
          <text class="relay-node-sub" x="180" y="266" text-anchor="middle">DCE switches / PVC cross-connect</text>
          ${relayRouterSvg(`remote ${isBranchB ? "is-active" : ""}`, "translate(49 307) scale(.58)")}
          ${relayRouterSvg(`remote ${!isBranchB ? "is-active" : ""}`, "translate(266 307) scale(.58)")}
          <text class="relay-dlci-label remote-label" x="${selectedX}" y="291" text-anchor="middle">Remote local DLCI ${circuit.remoteDlci}</text>
          <text class="relay-node-label" x="72" y="355" text-anchor="middle">Branch B</text>
          <text class="relay-node-sub" x="72" y="368" text-anchor="middle">DTE / 10.20.0.0/24</text>
          <text class="relay-node-label" x="288" y="355" text-anchor="middle">Branch C</text>
          <text class="relay-node-sub" x="288" y="368" text-anchor="middle">DTE / 10.30.0.0/24</text>
          ${relayCongestion ? `<rect class="relay-fecn-chip" x="${selectedX - 31}" y="229" width="62" height="19" rx="5"/><text class="relay-fecn-text" x="${selectedX}" y="242" text-anchor="middle">FECN=1</text>` : ""}
          ${relayDiscardEligible ? '<rect class="relay-de-chip" x="155" y="274" width="50" height="18" rx="5"/><text class="relay-fecn-text" x="180" y="287" text-anchor="middle">DE=1</text>' : ""}
          ${packet}
        `,
      );
    } else {
      const remoteY = isBranchB ? 66 : 158;
      const packetPoints = isBranchB
        ? [
            [141, 108],
            [260, 82],
            [390, 69],
            [537, 67],
          ]
        : [
            [141, 112],
            [260, 137],
            [390, 151],
            [537, 156],
          ];
      const packet =
        relayProgress < 0
          ? ""
          : `<circle class="relay-packet" cx="${packetPoints[Math.min(relayProgress, packetPoints.length - 1)][0]}" cy="${packetPoints[Math.min(relayProgress, packetPoints.length - 1)][1]}" r="7"/>`;
      const circuitPath = isBranchB
        ? "M128 106 C203 55 247 47 303 92 S452 72 574 67"
        : "M128 114 C203 162 248 171 303 127 S452 151 574 156";
      const selectedLabelY = isBranchB ? 46 : 189;
      const otherLabelY = isBranchB ? 189 : 46;
      svg.setAttribute("viewBox", "0 0 650 210");
      setSvgMarkup(
        svg,
        `
          <path class="relay-wire physical" d="M118 110H594"/>
          <path class="relay-wire virtual secondary" d="${isBranchB ? "M128 114 C203 162 248 171 303 127 S452 151 574 156" : "M128 106 C203 55 247 47 303 92 S452 72 574 67"}"/>
          <path class="relay-wire virtual ${relayProgress >= 0 ? "in-flight" : ""}" d="${circuitPath}"/>
          <text class="relay-node-sub" x="348" y="23" text-anchor="middle">共享實體 WAN / 帶外傳送 LMI 狀態</text>
          <ellipse class="relay-cloud-shadow" cx="294" cy="129" rx="99" ry="10"/>
          <defs>
            <linearGradient id="relay-cloud-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="var(--relay-cloud-top)"/>
              <stop offset="1" stop-color="var(--relay-cloud-bottom)"/>
            </linearGradient>
          </defs>
          <path class="relay-cloud" d="M245 132c-24 0-38-14-38-33 0-18 13-31 32-34 8-24 28-37 53-37 26 0 45 15 52 37 24 0 41 14 41 34 0 20-16 33-42 33z"/>
          <text class="relay-cloud-label" x="294" y="74" text-anchor="middle">Frame Relay</text>
          <text class="relay-cloud-label" x="294" y="88" text-anchor="middle">switch cloud</text>
          ${relayPopCubeSvg("250 92 scale(.5)")}
          ${relayPopCubeSvg("279 92 scale(.5)")}
          ${relayPopCubeSvg("308 92 scale(.5)")}
          <path class="relay-switch-link" d="M278 103H279M307 103H308"/>
          <text class="relay-node-sub" x="294" y="129" text-anchor="middle">DCE / PVC cross-connect</text>
          ${relayRouterSvg("", "translate(35 79)")}
          <text class="relay-node-label" x="74" y="169" text-anchor="middle">HQ Router</text>
          <text class="relay-node-sub" x="74" y="182" text-anchor="middle">DTE / Serial0/0</text>
          ${relayRouterSvg("remote", `translate(578 ${remoteY - 27}) scale(.78)`)}
          <text class="relay-node-label" x="609" y="${remoteY + 36}" text-anchor="middle">${remoteName}</text>
          <text class="relay-node-sub" x="609" y="${remoteY + 49}" text-anchor="middle">DTE / Serial0/0</text>
          <text class="relay-dlci-label" x="160" y="${selectedLabelY}" text-anchor="middle">HQ local DLCI ${circuit.localDlci}</text>
          <text class="relay-dlci-label remote-label" x="530" y="${isBranchB ? 40 : 125}" text-anchor="middle">Remote local DLCI ${circuit.remoteDlci}</text>
          <text class="relay-node-sub" x="177" y="${otherLabelY}" text-anchor="middle">Standby alternate PVC</text>
          ${relayCongestion ? `<rect class="relay-fecn-chip" x="389" y="${isBranchB ? 98 : 117}" width="62" height="19" rx="5"/><text class="relay-fecn-text" x="420" y="${isBranchB ? 111 : 130}" text-anchor="middle">FECN=1</text>` : ""}
          ${relayDiscardEligible ? '<rect class="relay-de-chip" x="388" y="78" width="48" height="18" rx="5"/><text class="relay-fecn-text" x="412" y="91" text-anchor="middle">DE=1</text>' : ""}
          ${packet}
        `,
      );
    }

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

  // Switching-method animation: a separate data unit is forwarded at each stage.
}
