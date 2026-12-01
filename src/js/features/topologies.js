import { topologies } from "../../data/topologies.js";
import { routes } from "../../data/routes.js";
import { createTimeline, setSvgMarkup } from "../core.js";
import { hasRequiredElements } from "../required-elements.js";

export function initTopologies() {
  if (!hasRequiredElements(document, "網路拓樸與 Routing", [
    "topology-tabs",
    "topology-diagram",
    "topology-title",
    "topology-summary",
    "topology-context",
    "topology-advantage",
    "topology-tradeoff",
    "topology-failure",
    "topology-play",
    "route-destination",
    "route-rows",
    "route-diagram",
  ])) return;

  const topoTabs = document.getElementById("topology-tabs");
  let activeTopology = "star";
  const topologyTimeline = createTimeline();
  Object.entries(topologies).forEach(([key, t], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "topology-tab";
    b.role = "tab";
    b.id = `topo-${key}`;
    b.setAttribute("aria-selected", String(key === "star"));
    const label = document.createElement("span");
    const index = document.createElement("span");
    label.textContent = t.name;
    index.textContent = String(i + 1).padStart(2, "0");
    b.append(label, index);
    b.addEventListener("click", () => selectTopology(key));
    topoTabs.appendChild(b);
  });
  function topologyLinks(key, nodes) {
    const pairs = [];
    if (key === "star") for (let i = 1; i < nodes.length; i++) pairs.push([0, i]);
    if (key === "tree")
      [
        [0, 1],
        [0, 2],
        [1, 3],
        [1, 4],
        [2, 5],
        [2, 6],
      ].forEach((x) => pairs.push(x));
    if (key === "ring")
      for (let i = 0; i < nodes.length; i++)
        pairs.push([i, (i + 1) % nodes.length]);
    if (key === "mesh")
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++) pairs.push([i, j]);
    if (key === "bus") {
      pairs.push(
        ["bar", 0],
        ["bar", 1],
        ["bar", 2],
        ["bar", 3],
        ["bar", 4],
        ["bar", 5],
        ["bar", 6],
        ["bar", 7],
        ["bar", 8],
        ["bar", 9],
      );
    }
    return pairs;
  }
  function renderTopology(key, animate = false) {
    const t = topologies[key],
      svg = document.getElementById("topology-diagram");
    let s = "";
    if (key === "bus") {
      s +=
        '<path class="topology-link busbar" d="M65 130H535"/><path d="M65 119v22m470-22v22" stroke="#bf6c16" stroke-width="4"/><text class="topology-label" x="300" y="154" text-anchor="middle">共享骨幹線 / Bus</text>';
      t.nodes.forEach((p, i) => {
        const x = p[0];
        const y = i < 5 ? 74 : 186;
        const end = i < 5 ? 130 : 130;
        s += `<path class="topology-link ${animate && i === 0 ? "highlight" : ""}" d="M${x} ${y < 130 ? y + 18 : y - 18}V${end}"/><circle class="topology-node host" cx="${x}" cy="${y}" r="17"/><text class="topology-label" x="${x}" y="${y + 4}" text-anchor="middle">${i + 1}</text>`;
      });
    } else {
      const pairs = topologyLinks(key, t.nodes);
      pairs.forEach(([a, b], i) => {
        const p = t.nodes[a],
          q = t.nodes[b];
        const active = animate && (i === 0 || i === 1);
        s += `<path class="topology-link ${active ? "highlight" : ""}" d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}"/>`;
      });
      t.nodes.forEach((p, i) => {
        const center = (key === "star" && i === 0) || (key === "tree" && i === 0);
        s += `<circle class="topology-node ${center ? "center" : "host"}" cx="${p[0]}" cy="${p[1]}" r="${center ? 22 : 17}"/><text x="${p[0]}" y="${p[1] + 4}" text-anchor="middle" fill="${center ? "#c6e7ea" : "#3c5869"}" font-size="${center ? 9 : 10}" font-weight="800">${center ? (key === "star" ? "SW" : "CORE") : `${i}`}</text>`;
      });
    }
    setSvgMarkup(svg, s);
  }
  function selectTopology(key) {
    topologyTimeline.cancel();
    activeTopology = key;
    const t = topologies[key];
    document
      .querySelectorAll(".topology-tab")
      .forEach((b) =>
        b.setAttribute("aria-selected", String(b.id === `topo-${key}`)),
      );
    document.getElementById("topology-title").textContent = t.name;
    document.getElementById("topology-summary").textContent = t.summary;
    document.getElementById("topology-context").textContent = t.context;
    document.getElementById("topology-advantage").textContent = t.adv;
    document.getElementById("topology-tradeoff").textContent = t.trade;
    document.getElementById("topology-failure").textContent = t.failure;
    renderTopology(key);
  }
  selectTopology("star");
  document.getElementById("topology-play").addEventListener("click", () =>
    topologyTimeline.start([
      { delay: 0, run: () => renderTopology(activeTopology, true) },
      { delay: 2200, run: () => renderTopology(activeTopology) },
    ]),
  );

  function updateRoute() {
    const destination = document.getElementById("route-destination").value;
    const chosenNetwork =
      destination === "192.168.20.14" ? "192.168.20.0/24" : "10.4.0.0/16";
    const rows = document.getElementById("route-rows");
    rows.replaceChildren(
      ...routes.map((route) => {
        const row = document.createElement("tr");
        if (route.network === chosenNetwork) row.className = "chosen";
        [
          route.network,
          route.next,
          route.network === chosenNetwork ? "最長前綴相符" : "候選路由",
        ].forEach((value) => {
          const cell = document.createElement("td");
          cell.textContent = value;
          row.appendChild(cell);
        });
        return row;
      }),
    );

    const isLocalSubnet = destination === "192.168.20.14";
    const nextHop = isLocalSubnet ? "G0/1" : "10.0.0.2 / G0/2";
    const svg = document.getElementById("route-diagram");
    setSvgMarkup(
      svg,
      `
          <rect class="route-lan" x="10" y="38" width="145" height="152" rx="16"/>
          <rect class="route-lan" x="496" y="38" width="153" height="152" rx="16"/>
          <path class="route-line active" d="M115 114H250M410 96H532"/>
          <path class="route-line ${isLocalSubnet ? "" : "active"}" d="M410 136H532"/>
          <rect class="route-node" x="35" y="86" width="82" height="48" rx="9"/>
          <rect class="route-router" x="250" y="73" width="160" height="87" rx="15"/>
          <rect class="route-node" x="531" y="67" width="96" height="52" rx="9"/>
          <rect class="route-node" x="531" y="134" width="96" height="43" rx="9"/>
          <text class="route-label" x="76" y="106" text-anchor="middle">PC-A</text>
          <text class="route-small" x="76" y="121" text-anchor="middle">192.168.10.20</text>
          <text x="330" y="109" text-anchor="middle" fill="#d2ecee" font-size="13" font-weight="800">Router</text>
          <text x="330" y="129" text-anchor="middle" fill="#a6c5cc" font-size="10">Routing Table</text>
          <text class="route-label" x="579" y="88" text-anchor="middle">LAN B</text>
          <text class="route-small" x="579" y="103" text-anchor="middle">192.168.20.14</text>
          <text class="route-label" x="579" y="153" text-anchor="middle">Remote</text>
          <text class="route-small" x="579" y="168" text-anchor="middle">10.4.0.8</text>
          <text class="route-small" x="180" y="98" text-anchor="middle">Default GW</text>
          <text class="route-small" x="463" y="85" text-anchor="middle">${chosenNetwork}</text>
          <text class="route-small" x="330" y="204" text-anchor="middle">目的 IP ${destination} → ${chosenNetwork} → ${nextHop}</text>
        `,
    );
    svg.setAttribute(
      "aria-label",
      `路由器依目的 IP ${destination} 選擇 ${chosenNetwork} 路由`,
    );
  }
  document
    .getElementById("route-destination")
    .addEventListener("change", updateRoute);
  updateRoute();

  // Frame Relay PVC, DLCI, frame-header, and congestion demonstrations.
}
