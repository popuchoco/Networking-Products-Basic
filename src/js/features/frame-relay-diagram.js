import { setSvgMarkup } from "../core.js";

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

export function renderFrameRelayDiagram({
  svg,
  circuit,
  progress,
  congestion,
  discardEligible,
  isMobile = window.matchMedia("(max-width: 640px)").matches,
}) {
  const isBranchB = circuit.id === "branch-b";
  const remoteName = isBranchB ? "Branch B" : "Branch C";

  if (isMobile) {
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
      progress < 0
        ? ""
        : `<circle class="relay-packet" cx="${packetPoints[Math.min(progress, packetPoints.length - 1)][0]}" cy="${packetPoints[Math.min(progress, packetPoints.length - 1)][1]}" r="6"/>`;
    svg.setAttribute("viewBox", "0 0 360 410");
    setSvgMarkup(
      svg,
      `
        <path class="relay-wire physical" d="M180 105V150"/>
        <path class="relay-wire virtual secondary" d="${alternatePath}"/>
        <path class="relay-wire virtual ${progress >= 0 ? "in-flight" : ""}" d="${activePath}"/>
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
        ${congestion ? `<rect class="relay-fecn-chip" x="${selectedX - 31}" y="229" width="62" height="19" rx="5"/><text class="relay-fecn-text" x="${selectedX}" y="242" text-anchor="middle">FECN=1</text>` : ""}
        ${discardEligible ? '<rect class="relay-de-chip" x="155" y="274" width="50" height="18" rx="5"/><text class="relay-fecn-text" x="180" y="287" text-anchor="middle">DE=1</text>' : ""}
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
      progress < 0
        ? ""
        : `<circle class="relay-packet" cx="${packetPoints[Math.min(progress, packetPoints.length - 1)][0]}" cy="${packetPoints[Math.min(progress, packetPoints.length - 1)][1]}" r="7"/>`;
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
        <path class="relay-wire virtual ${progress >= 0 ? "in-flight" : ""}" d="${circuitPath}"/>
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
        ${congestion ? `<rect class="relay-fecn-chip" x="389" y="${isBranchB ? 98 : 117}" width="62" height="19" rx="5"/><text class="relay-fecn-text" x="420" y="${isBranchB ? 111 : 130}" text-anchor="middle">FECN=1</text>` : ""}
        ${discardEligible ? '<rect class="relay-de-chip" x="388" y="78" width="48" height="18" rx="5"/><text class="relay-fecn-text" x="412" y="91" text-anchor="middle">DE=1</text>' : ""}
        ${packet}
      `,
    );
  }
}
