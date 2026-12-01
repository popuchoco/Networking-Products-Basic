const {
  devices,
  topologies,
  routes,
  switchModes,
  mqttEvents,
  evidenceExamples,
  reviewQuestions,
  mqttPacketRows,
  frameRelayCircuits,
} = window.NETWORK_DATA;

const SVG_NS = "http://www.w3.org/2000/svg";
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);

function setSvgMarkup(svg, markup) {
  const parsed = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${markup}</svg>`,
    "image/svg+xml",
  );
  if (parsed.querySelector("parsererror")) {
    console.error("Unable to render generated SVG markup.");
    return;
  }
  svg.replaceChildren(...Array.from(parsed.documentElement.childNodes));
}

function appendIcon(parent, markup) {
  const parsed = new DOMParser().parseFromString(markup, "image/svg+xml");
  parent.append(document.importNode(parsed.documentElement, true));
}

function setHtmlMarkup(container, markup) {
  const parsed = new DOMParser().parseFromString(markup, "text/html");
  container.replaceChildren(...Array.from(parsed.body.childNodes));
}

function createTimeline() {
  let timer = null;
  let generation = 0;

  return {
    cancel() {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      generation += 1;
    },
    start(steps, onComplete = () => {}) {
      this.cancel();
      const activeGeneration = generation;
      let index = 0;

      const runNext = () => {
        if (activeGeneration !== generation) return;
        if (index >= steps.length) {
          timer = null;
          onComplete();
          return;
        }

        const step = steps[index++];
        timer = window.setTimeout(
          () => {
            if (activeGeneration !== generation) return;
            step.run();
            runNext();
          },
          prefersReducedMotion.matches ? 0 : step.delay,
        );
      };

      runNext();
    },
  };
}

function applyTheme(theme) {
  const dark = theme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? "#0d1b29" : "#12283a");
  const toggle = document.getElementById("theme-toggle");
  toggle?.setAttribute("aria-pressed", String(dark));
  if (toggle) toggle.textContent = dark ? "淺色模式" : "深色模式";
}

function initializeTheme() {
  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem("network-field-guide-theme");
  } catch {
    // Storage may be unavailable in private browsing; follow the system preference.
  }
  applyTheme(
    savedTheme ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"),
  );

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try {
      window.localStorage.setItem("network-field-guide-theme", theme);
    } catch {
      // The selected theme still applies for this page view.
    }
  });
}

function initializeNavigation() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "關閉章節導覽" : "開啟章節導覽");
    nav.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav
    .querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1100) setOpen(false);
  });

  if ("IntersectionObserver" in window) {
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          )[0];
        if (!visible) return;
        links.forEach((link) => {
          if (link.getAttribute("href") === `#${visible.target.id}`) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      },
      { rootMargin: "-15% 0px -72% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
  }
}

initializeTheme();
initializeNavigation();

const icon = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${paths}</svg>`;
const icons = {
  hub: icon(
    '<rect x="4" y="8" width="16" height="8" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M7 12h.1M10 12h.1M13 12h.1M16 12h.1M8 8V5m8 3V5m-8 11v3m8-3v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  ),
  modem: icon(
    '<rect x="3.5" y="7" width="17" height="11" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M7 13c1.2-2 2.4-2 3.6 0s2.4 2 3.6 0 2.4-2 3.6 0M7 18v2m10-2v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  ),
  repeater: icon(
    '<path d="M4 18h16M6.5 15.5a8 8 0 0 1 11 0M9.5 12.5a4 4 0 0 1 5 0M12 9V5m-2 0h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  ),
  bridge: icon(
    '<path d="M4 7h16M4 17h16M7 7v10m10-10v10M8 12h8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="2" stroke="currentColor" stroke-width="1.7"/>',
  ),
  switch: icon(
    '<rect x="3" y="7" width="18" height="10" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M7 10v4m3-4v4m4-4v4m3-4v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  ),
  ap: icon(
    '<path d="M12 17v3m-4 0h8M5.6 13.4a9 9 0 0 1 12.8 0M8.5 10.5a5 5 0 0 1 7 0M11 8a1.5 1.5 0 0 1 2 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  ),
  router: icon(
    '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M8 12h8m-3-3 3 3-3 3m-2-6-3 3 3 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
  gateway: icon(
    '<path d="M3.5 12h5m7 0h5M8.5 7H15a5 5 0 0 1 0 10H8.5a5 5 0 0 1 0-10Z" stroke="currentColor" stroke-width="1.7"/><path d="M11 9.5 9 12l2 2.5m2-5 2 2.5-2 2.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
};

const deviceTabs = document.getElementById("device-tabs");
let currentDevice = "hub";
const deviceTimeline = createTimeline();
devices.forEach((d, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "device-tab";
  b.role = "tab";
  b.id = `tab-${d.id}`;
  b.setAttribute("aria-selected", String(i === 0));
  b.setAttribute("aria-controls", "device-title");
  b.tabIndex = i === 0 ? 0 : -1;
  const iconWrap = document.createElement("span");
  iconWrap.className = "device-icon";
  appendIcon(iconWrap, icons[d.id]);
  const label = document.createElement("span");
  const name = document.createElement("strong");
  const description = document.createElement("small");
  name.textContent = d.name;
  description.textContent = d.short;
  label.append(name, description);
  b.append(iconWrap, label);
  b.addEventListener("click", () => selectDevice(d.id));
  b.addEventListener("keydown", (e) => {
    if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      const all = [...deviceTabs.querySelectorAll("button")];
      const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
      const next = (all.indexOf(b) + delta + all.length) % all.length;
      all[next].focus();
      all[next].click();
    }
  });
  deviceTabs.appendChild(b);
});
function deviceSvg(device, activeStep = -1) {
  const isRouter = device.id === "router" || device.id === "gateway";
  const isAccessPoint = device.id === "ap";
  const isModem = device.id === "modem";
  const isRepeater = device.id === "repeater";
  const deviceX = isRepeater ? 310 : 314;
  const deviceWidth = isRepeater ? 140 : 132;
  const deviceCenter = deviceX + deviceWidth / 2;
  const leftText = isRouter
    ? "來源子網 192.168.10.0/24"
    : isAccessPoint
      ? "無線用戶端"
      : "同一區網";
  const rightText = isRouter
    ? "目的子網 192.168.20.0/24"
    : isModem
      ? "業者接入線路"
      : "交換媒介";
  const leftPath = `M136 109H${deviceX}`;
  const rightPath = isModem
    ? `M${deviceX + deviceWidth} 109H544`
    : `M${deviceX + deviceWidth} 101H574Q600 101 617 73`;
  const secondaryPath = isModem
    ? ""
    : `<path class="diagram-wire ${activeStep >= 1 && (device.id === "hub" || activeStep === 2) ? "active" : "dim"}" d="M${deviceX + deviceWidth} 120H578Q600 120 617 165"/>`;
  const leftActive = activeStep >= 0 && activeStep < 2;
  const rightActive = activeStep >= 1;
  const deviceOffset = deviceCenter - 52;
  const laptopSource = `
        <g class="iso-laptop" transform="translate(24 0)">
          <ellipse class="iso-shadow" cx="55" cy="137" rx="48" ry="7"/>
          <polygon class="laptop-screen-side" points="21,96 49,78 89,98 61,116"/>
          <polygon class="laptop-screen" points="25,92 50,76 85,94 60,110"/>
          <polygon class="laptop-screen-glass" points="31,92 50,81 78,95 59,106"/>
          <path class="laptop-screen-light" d="M39 92 51 86 68 95"/>
          <polygon class="laptop-base" points="18,118 60,110 94,126 51,139"/>
          <path class="laptop-keys" d="m34 119 26-5m-20 9 26-5m-20 9 26-5m-7-9 21 11"/>
          <path class="laptop-edge" d="m18 118 33 21 43-13"/>
        </g>
        <text class="diagram-label" x="80" y="164" text-anchor="middle">${isAccessPoint ? "Wi-Fi 用戶端" : "來源主機"}</text>
        <text class="diagram-sub mono-svg" x="80" y="178" text-anchor="middle">${isRouter ? "192.168.10.20" : isAccessPoint ? "802.11 client" : "MAC A"}</text>`;
  const serverA = `
        <g class="iso-server" transform="translate(617 43)">
          <ellipse class="iso-shadow" cx="28" cy="72" rx="34" ry="6"/>
          <polygon class="server-top" points="0,17 28,3 56,17 28,31"/>
          <polygon class="server-side" points="0,17 28,31 28,68 0,54"/>
          <polygon class="server-front" points="28,31 56,17 56,54 28,68"/>
          <path class="server-bay" d="m34 38 14-7m-14 15 14-7m-14 15 14-7"/>
          <circle class="server-led" cx="33" cy="42" r="1.8"/><circle class="server-led" cx="33" cy="54" r="1.8"/>
        </g>
        <text class="diagram-label" x="645" y="124" text-anchor="middle">目的主機 A</text>
        <text class="diagram-sub mono-svg" x="645" y="138" text-anchor="middle">${isRouter ? "192.168.20.14" : "MAC B"}</text>`;
  const serverB = `
        <g class="iso-server quiet" transform="translate(617 139)">
          <ellipse class="iso-shadow" cx="28" cy="72" rx="34" ry="6"/>
          <polygon class="server-top" points="0,17 28,3 56,17 28,31"/>
          <polygon class="server-side" points="0,17 28,31 28,68 0,54"/>
          <polygon class="server-front" points="28,31 56,17 56,54 28,68"/>
          <path class="server-bay" d="m34 38 14-7m-14 15 14-7m-14 15 14-7"/>
          <circle class="server-led" cx="33" cy="42" r="1.8"/>
        </g>
        <text class="diagram-label" x="645" y="219" text-anchor="middle">旁聽端點</text>
        <text class="diagram-sub mono-svg" x="645" y="231" text-anchor="middle">${isRouter ? "另一個子網" : "MAC C"}</text>`;
  const modemCloud = `
        <path class="diagram-cloud" d="M537 111c-14 0-20-7-20-17 0-9 6-16 16-18 4-12 13-18 24-18 12 0 21 7 24 18 12 1 20 8 20 18 0 11-8 18-21 18z"/>
        <text class="diagram-label" x="568" y="91" text-anchor="middle">ISP 接入網</text>
        <text class="diagram-sub mono-svg" x="568" y="105" text-anchor="middle">DOCSIS / DSL</text>`;
  const emblem = isAccessPoint
    ? '<path class="device-emblem" d="M38 80a18 18 0 0 1 24 0M44 85a9 9 0 0 1 12 0M50 90v8m-8 0h16"/>'
    : isModem
      ? '<path class="device-emblem" d="M38 80c5-11 10 11 15 0s10 11 15 0m-30 13h30"/>'
      : isRepeater
        ? '<path class="device-emblem" d="M37 92h30m-26-6a19 19 0 0 1 22 0m-17-6a11 11 0 0 1 12 0"/>'
        : isRouter
          ? '<circle class="device-emblem" cx="52" cy="84" r="14"/><path class="device-emblem" d="M43 84h18m-6-6 6 6-6 6m-6-12-6 6 6 6"/>'
          : '<path class="device-emblem" d="M37 80h30m-25 9h20m-20-14v19m20-19v19"/>';
  const antennaMarkup =
    isAccessPoint || isRepeater
      ? '<path class="device-antenna" d="M43 65V48m28 17V48"/><path class="wireless-wave" d="M48 44a13 13 0 0 1 18 0m-14-5a8 8 0 0 1 10 0"/>'
      : "";
  const destinationMarkup = isModem ? modemCloud : `${serverA}${serverB}`;
  const note = `<text class="diagram-note" x="380" y="213" text-anchor="middle">${device.output}</text><text class="diagram-sub mono-svg" x="80" y="35" text-anchor="middle">${leftText}</text><text class="diagram-sub mono-svg" x="568" y="35" text-anchor="middle">${rightText}</text>`;
  const packetX =
    activeStep < 0
      ? 188
      : activeStep === 0
        ? 188
        : activeStep === 1
          ? 476
          : 590;
  const packetMarkup = `<circle class="packet-dot ${activeStep >= 0 ? "show" : ""}" cx="${packetX}" cy="${activeStep === 2 && device.id === "hub" ? 165 : 109}" r="6"/>${device.id === "hub" && activeStep >= 2 ? '<circle class="packet-dot show" cx="590" cy="73" r="6"/>' : ""}`;

  return `
        <defs>
          <linearGradient id="device-top-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7bd2da"/><stop offset="1" stop-color="#287b94"/></linearGradient>
          <linearGradient id="device-left-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#24657c"/><stop offset="1" stop-color="#15394e"/></linearGradient>
          <linearGradient id="device-right-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17465e"/><stop offset="1" stop-color="#0d2739"/></linearGradient>
        </defs>
        <path class="diagram-wire ${leftActive ? "active" : ""}" d="${leftPath}"/>
        <path class="diagram-wire ${rightActive ? "active" : "dim"}" d="${rightPath}"/>
        ${secondaryPath}
        ${isAccessPoint ? '<path class="wireless-wave muted" d="M364 57c18-15 39-15 57 0m-50 8c13-10 29-10 42 0"/>' : ""}
        ${laptopSource}
        ${destinationMarkup}
        <g class="iso-device ${isRepeater ? "tall" : ""}">
          <ellipse class="iso-shadow" cx="${deviceCenter}" cy="145" rx="74" ry="9"/>
          <g transform="translate(${deviceOffset} 0)">${antennaMarkup}</g>
          <polygon class="device-top" points="${deviceX},78 ${deviceCenter},48 ${deviceX + deviceWidth},78 ${deviceCenter},108"/>
          <polygon class="device-left-face" points="${deviceX},78 ${deviceCenter},108 ${deviceCenter},139 ${deviceX},109"/>
          <polygon class="device-right-face" points="${deviceCenter},108 ${deviceX + deviceWidth},78 ${deviceX + deviceWidth},109 ${deviceCenter},139"/>
          <path class="device-top-seam" d="M${deviceX} 78 ${deviceCenter} 108 ${deviceX + deviceWidth} 78"/>
          <g class="device-ports">
            <path d="m${deviceX + 10} 91 12 6v7l-12-6zm19 10 12 6v7l-12-6zm19 10 12 6v7l-12-6z"/>
          </g>
          <g class="device-vents"><path d="m${deviceCenter + 16} 116 10-5m-10 11 10-5m-10 11 10-5"/></g>
          <g class="device-lights"><circle cx="${deviceCenter + 11}" cy="111" r="2.2"/><circle cx="${deviceCenter + 19}" cy="107" r="2.2"/><circle cx="${deviceCenter + 27}" cy="103" r="2.2"/></g>
          <g transform="translate(${deviceOffset} 0)">${emblem}</g>
        </g>
        <text class="device-name" x="${deviceCenter}" y="161" text-anchor="middle">${device.device}</text>
        <text class="diagram-sub mono-svg" x="${deviceCenter}" y="176" text-anchor="middle">${device.layer.split("・")[0]}</text>
        ${note}
        ${packetMarkup}`;
}
function selectDevice(id) {
  deviceTimeline.cancel();
  currentDevice = id;
  const d = devices.find((x) => x.id === id);
  document.querySelectorAll(".device-tab").forEach((b) => {
    const on = b.id === `tab-${id}`;
    b.setAttribute("aria-selected", String(on));
    b.tabIndex = on ? 0 : -1;
  });
  document.getElementById("device-kicker").textContent = d.type;
  document.getElementById("device-title").textContent = d.name;
  document.getElementById("device-subtitle").textContent = d.subtitle;
  document.getElementById("device-layer").textContent = d.layer;
  document.getElementById("device-description").textContent = d.description;
  document.getElementById("device-aside-title").textContent = d.asideTitle;
  document.getElementById("device-aside").textContent = d.aside;
  const tagList = document.getElementById("device-tags");
  tagList.replaceChildren(
    ...d.tags.map((label, index) => {
      const tag = document.createElement("span");
      tag.className = `tag ${index === 1 ? "teal" : index === 2 ? "amber" : ""}`;
      tag.textContent = label;
      return tag;
    }),
  );
  const svg = document.getElementById("device-diagram");
  setSvgMarkup(svg, deviceSvg(d));
  svg.style.setProperty("--device-color", d.color);
  svg.setAttribute("aria-label", `${d.name}：${d.output}`);
  document.getElementById("device-flow-status").textContent =
    "觀察它如何處理剛收到的訊框。";
  document.getElementById("device-play").disabled = false;
}
document.getElementById("device-play").addEventListener("click", () => {
  const device = devices.find((item) => item.id === currentDevice);
  const status = document.getElementById("device-flow-status");
  const button = document.getElementById("device-play");
  const diagram = document.getElementById("device-diagram");
  button.disabled = true;
  const steps = device.flow.map((description, index) => ({
    delay: index === 0 ? 0 : 1150,
    run: () => {
      setSvgMarkup(diagram, deviceSvg(device, index));
      status.textContent = `步驟 ${index + 1} / ${device.flow.length}：${description}`;
    },
  }));
  steps.push({
    delay: 1150,
    run: () => {
      status.textContent = `結果：${device.output}。`;
      button.disabled = false;
      setSvgMarkup(diagram, deviceSvg(device));
    },
  });
  deviceTimeline.start(steps);
});
selectDevice("hub");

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
  subtitle.textContent = `${circuit.service} · DLCI ${circuit.localDlci}`;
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
    ["Information", `IP packet · ${circuit.endpoint}`, false],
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
        <text class="relay-node-sub" x="180" y="104" text-anchor="middle">DTE · Serial0/0</text>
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
        <text class="relay-node-sub" x="72" y="368" text-anchor="middle">DTE · 10.20.0.0/24</text>
        <text class="relay-node-label" x="288" y="355" text-anchor="middle">Branch C</text>
        <text class="relay-node-sub" x="288" y="368" text-anchor="middle">DTE · 10.30.0.0/24</text>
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
        <text class="relay-node-sub" x="74" y="182" text-anchor="middle">DTE · Serial0/0</text>
        ${relayRouterSvg("remote", `translate(578 ${remoteY - 27}) scale(.78)`)}
        <text class="relay-node-label" x="609" y="${remoteY + 36}" text-anchor="middle">${remoteName}</text>
        <text class="relay-node-sub" x="609" y="${remoteY + 49}" text-anchor="middle">DTE · Serial0/0</text>
        <text class="relay-dlci-label" x="160" y="${selectedLabelY}" text-anchor="middle">HQ local DLCI ${circuit.localDlci}</text>
        <text class="relay-dlci-label remote-label" x="530" y="${isBranchB ? 40 : 125}" text-anchor="middle">Remote local DLCI ${circuit.remoteDlci}</text>
        <text class="relay-node-sub" x="177" y="${otherLabelY}" text-anchor="middle">alternate PVC · standby path</text>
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
    svg += `<text class="switch-label" x="380" y="169" text-anchor="middle">Store-and-forward by packet · links pipeline</text>`;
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
const csmaSvg = document.getElementById("csma-diagram");
function drawCsma(mode = "idle") {
  const coll = mode === "collision",
    send = mode === "send" || mode === "success";
  setSvgMarkup(
    csmaSvg,
    `<path class="csma-wire" d="M140 94H560"/><rect x="270" y="77" width="160" height="34" rx="10" fill="#e5edf1" stroke="#a9bdc7"/><text x="350" y="98" text-anchor="middle" fill="#476374" font-size="12" font-weight="750">shared half-duplex medium</text><rect class="csma-host ${send ? "sending" : ""}" x="32" y="62" width="108" height="64" rx="12"/><rect class="csma-host ${send ? "sending" : ""}" x="560" y="62" width="108" height="64" rx="12"/><text x="86" y="89" text-anchor="middle" fill="#38576a" font-size="12" font-weight="800">Station A</text><text x="86" y="108" text-anchor="middle" fill="#718696" font-size="10">listen / send</text><text x="614" y="89" text-anchor="middle" fill="#38576a" font-size="12" font-weight="800">Station B</text><text x="614" y="108" text-anchor="middle" fill="#718696" font-size="10">listen / send</text><circle class="csma-packet ${coll || send ? "visible" : ""}" cx="${coll ? 326 : 220}" cy="94" r="8"/><circle class="csma-packet ${coll || mode === "success" ? "visible" : ""}" cx="${coll ? 374 : 490}" cy="94" r="8"/><circle class="csma-collision ${coll ? "visible" : ""}" cx="350" cy="94" r="26"/><text x="350" y="99" text-anchor="middle" fill="#a04b3c" font-size="13" font-weight="900">${coll ? "COLLISION" : ""}</text><text x="350" y="166" text-anchor="middle" fill="#69808e" font-size="11">${coll ? "兩個訊框互相干擾" : mode === "success" ? "依序成功傳送" : "載波閒置，等待節點傳送"}</text>`,
  );
}
function markCsmaStep(index) {
  document
    .querySelectorAll("#csma-steps li")
    .forEach((li, i) => li.classList.toggle("current", i === index));
}
drawCsma();
markCsmaStep(0);
const csmaTimeline = createTimeline();
document.getElementById("csma-collide").addEventListener("click", () => {
  csmaTimeline.cancel();
  drawCsma("collision");
  markCsmaStep(2);
  document.getElementById("csma-status").textContent =
    "兩端都偵測到閒置並幾乎同時傳送，訊號碰撞；發送站辨認碰撞後中止本次訊框。";
  csmaTimeline.start([
    {
      delay: 850,
      run: () => {
        markCsmaStep(3);
        document.getElementById("csma-status").textContent =
          "退避示意：首次碰撞隨機選 0 或 1 個 slot time；本次示意 A 抽 0、B 抽 1，若再次碰撞，退避範圍會擴大。";
      },
    },
    {
      delay: 1050,
      run: () => {
        drawCsma("success");
        document.getElementById("csma-status").textContent =
          "A 先取得媒介完成傳送；B 等待後重試。隨機退避降低連續碰撞機率，但不保證每次都抽到不同時間。";
      },
    },
  ]);
});
document.getElementById("csma-stagger").addEventListener("click", () => {
  csmaTimeline.cancel();
  drawCsma("send");
  markCsmaStep(0);
  document.getElementById("csma-status").textContent =
    "A 偵測到媒介空閒後開始傳送；B 聽到載波忙碌，先等待，不與 A 同時使用媒介。";
  csmaTimeline.start([
    {
      delay: 1200,
      run: () => {
        drawCsma("success");
        markCsmaStep(1);
        document.getElementById("csma-status").textContent =
          "A 完成後，B 再次偵測媒介並送出。這是 listen-before-send 的基本概念。";
      },
    },
  ]);
});

// VLAN lab: diagram the two switches, edge/access ports, and their tagged trunk.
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
let securityTopic = "hopping",
  securityProtected = false;
function drawSecurity() {
  const svg = document.getElementById("security-diagram"),
    title = document.getElementById("security-title"),
    summary = document.getElementById("security-summary"),
    copy = document.getElementById("security-copy");
  if (securityTopic === "hopping") {
    title.textContent = "VLAN Hopping：標籤跨越原本的分段邊界";
    summary.textContent =
      "理解雙重 802.1Q 標籤與 Native VLAN 條件，不把存取埠意外變成 Trunk。";
    setSvgMarkup(
      svg,
      `<path class="security-wire ${securityProtected ? "safe" : "active"}" d="M126 112H222M321 112H418M517 112H617"/><rect class="security-node" x="27" y="80" width="99" height="64" rx="11"/><text class="diagram-label" x="76" y="106" text-anchor="middle">終端裝置</text><text class="diagram-sub" x="76" y="122" text-anchor="middle">Access port</text><rect class="security-node core" x="222" y="76" width="99" height="72" rx="12"/><text x="271" y="105" text-anchor="middle" fill="#d4ecee" font-size="12" font-weight="800">SW1</text><text x="271" y="124" text-anchor="middle" fill="#a5c5cb" font-size="10">Native VLAN</text><rect class="security-node core" x="418" y="76" width="99" height="72" rx="12"/><text x="467" y="105" text-anchor="middle" fill="#d4ecee" font-size="12" font-weight="800">SW2</text><text x="467" y="124" text-anchor="middle" fill="#a5c5cb" font-size="10">802.1Q</text><rect class="security-node" x="617" y="80" width="116" height="64" rx="11"/><text class="diagram-label" x="675" y="106" text-anchor="middle">另一個 VLAN</text><text class="diagram-sub" x="675" y="122" text-anchor="middle">Target host</text><text x="370" y="74" text-anchor="middle" fill="${securityProtected ? "#14756c" : "#a95c42"}" font-size="10" font-weight="800">${securityProtected ? "非信任埠維持 Access / trunk 明確設定" : "內層 VID 被下游 switch 處理（需特定條件）"}</text><rect x="344" y="163" width="56" height="22" rx="5" fill="#fff0d7" stroke="#ddb46f"/><text x="372" y="178" text-anchor="middle" fill="#79541a" font-size="9" font-weight="800">${securityProtected ? "blocked" : "VID 30 → VID 40"}</text><text x="272" y="205" text-anchor="middle" class="diagram-sub">outer tag: native VLAN</text><text x="469" y="205" text-anchor="middle" class="diagram-sub">inner tag: next switch VID</text>`,
    );
    setHtmlMarkup(
      copy,
      securityProtected
        ? "<strong>防護重點：</strong><ul><li>用戶端連接埠明確設為 access，不讓非信任端點協商成 trunk。</li><li>只允許需要的 VLAN 通過 trunk；Native VLAN 用未使用 VLAN，避免承載一般用戶流量。</li><li>管理 DTP 與兩端 native VLAN 一致性；依設備支援啟用適當的 L2 控制。</li></ul><p>雙標籤情境受 native VLAN 與拓樸條件限制；重點是安全地配置邊界，不是每個 trunk 都存在可用跳躍路徑。</p>"
        : "<strong>概念示意：</strong>在某些特定的 Native VLAN / trunk 條件下，外層 native VLAN 標籤可能在第一段被移除，留下的內層 VID 會被下游交換器讀取。<ul><li>這不是一般 access port 的預設行為，也不會讓任意網路都可跨 VLAN。</li><li>雙重標籤案例通常描述單向流量；回程和其他交換條件不一定成立。</li><li>防護核心是明確的 access/trunk 邊界、unused native VLAN 與受限 allowed VLAN。</li></ul>",
    );
  } else {
    title.textContent = "Broadcast Storm：Layer 2 迴圈讓泛洪訊框打轉";
    summary.textContent =
      "廣播與未知目的訊框遇到二層迴圈會被重複泛洪；Ethernet Frame 沒有像 IP TTL 那樣自然逐跳遞減的欄位。";
    setSvgMarkup(
      svg,
      `<path class="security-wire ${securityProtected ? "safe" : "active"}" d="M199 67L360 169M520 67L360 169M199 67H520"/><rect class="security-node core" x="151" y="39" width="96" height="56" rx="12"/><rect class="security-node core" x="472" y="39" width="96" height="56" rx="12"/><rect class="security-node core" x="312" y="143" width="96" height="56" rx="12"/><text x="199" y="65" text-anchor="middle" fill="#d4ecee" font-size="12" font-weight="800">SW-A</text><text x="520" y="65" text-anchor="middle" fill="#d4ecee" font-size="12" font-weight="800">SW-B</text><text x="360" y="169" text-anchor="middle" fill="#d4ecee" font-size="12" font-weight="800">SW-C</text>${securityProtected ? '<path d="M332 152l24 30m0-30-24 30" stroke="#be6f53" stroke-width="4"/><rect x="331" y="164" width="58" height="24" rx="6" fill="#fff0e8" stroke="#d49a82"/><text x="360" y="180" text-anchor="middle" fill="#a45742" font-size="10" font-weight="800">STP BLOCK</text>' : '<circle cx="270" cy="74" r="6" fill="#d17a50"/><circle cx="430" cy="74" r="6" fill="#d17a50"/><circle cx="360" cy="126" r="6" fill="#d17a50"/>'}<text x="360" y="218" text-anchor="middle" fill="${securityProtected ? "#14756c" : "#a95c42"}" font-size="10" font-weight="800">${securityProtected ? "STP/RSTP 讓冗餘埠待命，維持無迴圈轉送樹" : "迴圈中廣播 / unknown unicast 可能不斷複製"}</text>`,
    );
    setHtmlMarkup(
      copy,
      securityProtected
        ? "<strong>STP / RSTP 的角色：</strong>偵測冗餘 Layer 2 路徑，選出無迴圈的轉送拓樸，讓一部分備援埠待命；有效鏈路失效時，生成樹可重新計算。<ul><li>Storm Control 可限制特定埠上的風暴流量，但不能替代修正迴圈根因。</li><li>檢查 STP 狀態、拓樸變更、MAC flapping 與介面 counters。</li></ul>"
        : "<strong>發生什麼事：</strong>SW 間形成實體迴圈後，廣播、未知單播與部分多播訊框會沿迴圈反覆泛洪，消耗鏈路頻寬與設備 CPU，VLAN 內端點也可能被大量重複訊框淹沒。<ul><li>STP / RSTP 會把冗餘資料路徑置於待命／阻擋狀態，以避免轉送迴圈。</li><li>沒有 L2 TTL 讓這些 Frame 自然消失；快速定位迴圈比單純提高頻寬更重要。</li></ul>",
    );
  }
  document.getElementById("security-toggle-label").textContent =
    securityProtected ? "目前顯示防護後狀態" : "切換到加固後的設定";
  document.getElementById("security-toggle").textContent = securityProtected
    ? "重播未防護示意"
    : "啟用防護示意";
  svg.setAttribute(
    "aria-label",
    `${title.textContent}，${securityProtected ? "防護後" : "示意中"}`,
  );
}
document.querySelectorAll("[data-security]").forEach((b) =>
  b.addEventListener("click", () => {
    securityTopic = b.dataset.security;
    securityProtected = false;
    document
      .querySelectorAll("[data-security]")
      .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    drawSecurity();
  }),
);
document.getElementById("security-toggle").addEventListener("click", () => {
  securityProtected = !securityProtected;
  drawSecurity();
});
drawSecurity();

// MQTT path walk, QoS exchange, and per-layer packet inspector.
let mqttStep = 0,
  mqttQos = 1,
  mqttPlaying = false,
  mqttLayer = "mqtt";
const mqttTimeline = createTimeline();

function drawMqtt() {
  const xs = [75, 235, 395, 555, 690],
    labels = ["Sensor", "Switch", "Router", "MQTT Broker", "Dashboard"],
    subs = [
      "192.168.30.22",
      "Access / VLAN 30",
      "Next-hop / WAN",
      "203.0.113.20:8883",
      "Subscriber",
    ];
  let s = "";
  for (let i = 0; i < 4; i++)
    s += `<path class="mqtt-wire ${mqttStep >= i + 1 ? "active" : ""}" d="M${xs[i] + 38} 101H${xs[i + 1] - 38}"/>`;
  xs.forEach((x, i) => {
    const core = i === 1 || i === 2 || i === 3;
    s += `<rect class="mqtt-node ${core ? "core" : ""}" x="${x - 47}" y="73" width="94" height="56" rx="11"/><text class="mqtt-label" x="${x}" y="96" text-anchor="middle" fill="${core ? "#d4ecee" : ""}">${labels[i]}</text><text class="mqtt-small" x="${x}" y="113" text-anchor="middle" fill="${core ? "#a8c6cc" : ""}">${subs[i]}</text>`;
  });
  s += `<text x="315" y="67" text-anchor="middle" fill="#a86a16" font-size="9" font-weight="800">802.1Q · VID 30</text><text x="471" y="67" text-anchor="middle" fill="#617b8b" font-size="9">TCP/TLS · encrypted on path</text>`;
  const pos = xs[Math.min(4, Math.max(0, mqttStep - 1))];
  if (mqttStep > 0 && mqttStep < 6)
    s += `<circle cx="${pos}" cy="151" r="7" fill="#e3a247" stroke="#fff" stroke-width="2"/><text x="${pos}" y="175" text-anchor="middle" fill="#6f8290" font-size="9">PUBLISH</text>`;
  if (mqttStep === 5)
    s += `<path d="M603 149H650" stroke="#17887c" stroke-width="3" stroke-dasharray="7 5"/><text x="626" y="170" text-anchor="middle" fill="#17796f" font-size="9">Broker → subscriber · QoS ${mqttQos}</text>`;
  setSvgMarkup(document.getElementById("mqtt-diagram"), s);
  document
    .getElementById("mqtt-diagram")
    .setAttribute("aria-label", mqttEvents[mqttStep]);
  document.getElementById("mqtt-step-label").textContent =
    `步驟 ${mqttStep + 1} / ${mqttEvents.length}`;
  document.getElementById("mqtt-status").textContent = mqttEvents[mqttStep];
  document.getElementById("mqtt-prev").disabled = mqttStep === 0;
  document.getElementById("mqtt-next").disabled =
    mqttStep === mqttEvents.length - 1;
  drawQos();
  drawStack();
  drawPacketFlow();
}
function drawQos() {
  const trace = document.getElementById("qos-trace");
  let rows;
  if (mqttQos === 0)
    rows = [
      ["Client → Broker", "PUBLISH · QoS 0"],
      ["Broker → Client", "No MQTT acknowledgement / no retry"],
      ["Delivery meaning", "At most once · may arrive once or not at all"],
    ];
  else if (mqttQos === 1)
    rows = [
      ["Client → Broker", "PUBLISH · QoS 1"],
      ["Broker → Client", "PUBACK"],
      ["Delivery meaning", "At least once · receiver may see a duplicate"],
    ];
  else
    rows = [
      ["Client → Broker", "PUBLISH · QoS 2"],
      ["Broker → Client", "PUBREC"],
      ["Client → Broker", "PUBREL"],
      ["Broker → Client", "PUBCOMP"],
      [
        "Delivery meaning",
        "Exactly once for this MQTT delivery exchange · extra round trips",
      ],
    ];
  trace.replaceChildren(
    ...rows.map((row, index) => {
      const item = document.createElement("div");
      const direction = document.createElement("span");
      const description = document.createElement("span");
      item.className = `qos-row ${mqttStep >= 4 && index < 2 ? "active" : ""}`;
      direction.textContent = row[0];
      description.textContent = row[1];
      item.append(direction, description);
      return item;
    }),
  );
}
function drawPacketFlow() {
  const body = document.getElementById("mqtt-packet-rows");
  body.replaceChildren(
    ...mqttPacketRows.map((packet) => {
      const row = document.createElement("tr");
      if (mqttStep === packet.step) row.classList.add("is-current");
      const values = [packet.time, packet.source, packet.destination];
      values.forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      const protocolCell = document.createElement("td");
      const protocol = document.createElement("span");
      protocol.className = "packet-protocol";
      protocol.dataset.protocol = packet.protocol;
      protocol.textContent = packet.protocol;
      protocolCell.appendChild(protocol);
      row.appendChild(protocolCell);
      const info = document.createElement("td");
      info.textContent = packet.info;
      row.appendChild(info);
      const length = document.createElement("td");
      length.textContent = `${packet.length} B`;
      row.appendChild(length);
      return row;
    }),
  );
}
const stackDetails = {
  mqtt: () =>
    `MQTT PUBLISH\nTopic: plant/line-2/temperature\nQoS: ${mqttQos}${mqttQos ? "\nPacket Identifier: 0x0042" : ""}\nPayload: 26.4 °C`,
  tls: () =>
    `TLS Application Data\nMQTT bytes are encrypted in transit\nSwitches and routers forward by outer headers; they do not read the Topic`,
  tcp: () =>
    `TCP segment\nSource port: 51734 → destination port: 8883\nSequence / ACK numbers provide ordered reliable byte stream\nTCP retransmission is separate from MQTT QoS`,
  ip: () =>
    `IPv4 packet\nSource: 192.168.30.22 → destination: 203.0.113.20\nRouter consults its routing table; TTL decreases at each router`,
  l2: () =>
    mqttStep === 2
      ? `802.1Q trunk frame\nSource MAC: SW1 → destination: Router LAN\nTPID 0x8100 · VID 30\nThis tag preserves the VLAN across the switch uplink`
      : `Ethernet frame on current link\nSource MAC → local next-hop MAC\nAccess link is untagged; after routing, the next link gets a new L2 header`,
  phy: () =>
    `Physical signal\nCopper Ethernet voltage transitions / fiber light pulses\nThe modem or transceiver maps bits to the link's signaling method\nEach medium has its own capacity and error conditions`,
};
function drawStack() {
  document
    .querySelectorAll("[data-layer]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.layer === mqttLayer)),
    );
  document.getElementById("stack-detail").textContent =
    stackDetails[mqttLayer]();
}
document.querySelectorAll("[data-layer]").forEach((b) =>
  b.addEventListener("click", () => {
    mqttLayer = b.dataset.layer;
    drawStack();
  }),
);
function stopMqttPlayback() {
  mqttTimeline.cancel();
  mqttPlaying = false;
  document.getElementById("mqtt-auto").textContent = "自動播放";
}
document.querySelectorAll("[data-qos]").forEach((b) =>
  b.addEventListener("click", () => {
    mqttQos = Number(b.dataset.qos);
    document
      .querySelectorAll("[data-qos]")
      .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    drawMqtt();
  }),
);
document.getElementById("mqtt-prev").addEventListener("click", () => {
  stopMqttPlayback();
  mqttStep = Math.max(0, mqttStep - 1);
  drawMqtt();
});
document.getElementById("mqtt-next").addEventListener("click", () => {
  stopMqttPlayback();
  mqttStep = Math.min(mqttEvents.length - 1, mqttStep + 1);
  drawMqtt();
});
document.getElementById("mqtt-auto").addEventListener("click", () => {
  const button = document.getElementById("mqtt-auto");
  if (mqttPlaying) {
    stopMqttPlayback();
    return;
  }
  mqttPlaying = true;
  mqttStep = 0;
  button.textContent = "暫停播放";
  drawMqtt();
  mqttTimeline.start(
    Array.from({ length: mqttEvents.length - 1 }, (_, index) => ({
      delay: 1100,
      run: () => {
        mqttStep = index + 1;
        drawMqtt();
      },
    })),
    stopMqttPlayback,
  );
});
drawMqtt();

// Performance sandbox: the numbers are labeled as an idealized first-pass model, not a TCP throughput formula.
let perfTransport = "udp";
const sample = document.getElementById("perf-packets");
sample.replaceChildren(
  ...Array.from({ length: 100 }, (_, index) => {
    const packet = document.createElement("span");
    packet.dataset.packet = String(index);
    packet.setAttribute("aria-hidden", "true");
    return packet;
  }),
);
function updatePerformance() {
  const cap = Number(document.getElementById("perf-capacity").value),
    load = Number(document.getElementById("perf-load").value),
    rtt = Number(document.getElementById("perf-rtt").value),
    loss = Number(document.getElementById("perf-loss").value);
  document.getElementById("perf-capacity-out").textContent = `${cap} Mbps`;
  document.getElementById("perf-load-out").textContent = `${load} Mbps`;
  document.getElementById("perf-rtt-out").textContent = `${rtt} ms`;
  document.getElementById("perf-loss-out").textContent = `${loss}%`;
  const upper = Math.min(cap, load),
    firstPass = upper * (1 - loss / 100),
    bdp = (cap * rtt) / 8000;
  document.getElementById("metric-capacity").textContent = `${cap} Mbps`;
  document.getElementById("metric-ceiling").textContent =
    `${upper.toFixed(1)} Mbps`;
  document.getElementById("metric-rtt").textContent = `${rtt} ms`;
  document.getElementById("metric-bdp").textContent = `${bdp.toFixed(2)} MB`;
  const scale = Math.max(cap, load);
  document.getElementById("capacity-bar").style.width =
    `${Math.max(1, (cap / scale) * 100)}%`;
  document.getElementById("capacity-value").textContent = `${cap} Mbps`;
  document.getElementById("goodput-bar").style.width =
    `${Math.max(0, (firstPass / scale) * 100)}%`;
  document.getElementById("goodput-value").textContent =
    `${firstPass.toFixed(1)} Mbps`;
  const lossCount = Math.round(loss);
  const gap = lossCount ? Math.floor(100 / lossCount) : 101;
  sample.querySelectorAll("span").forEach((span, i) => {
    const lost = lossCount > 0 && (i + 1) % gap === 0;
    span.classList.toggle("lost", lost);
  });
  if (perfTransport === "udp")
    document.getElementById("perf-note").textContent =
      "UDP-like first-pass 估算：遺失的 datagram 不由 UDP 重傳；應用程式可能自行補救。忽略標頭、排隊與 burst 細節。";
  else
    document.getElementById("perf-note").textContent =
      "TCP 模式：掉包會觸發可靠傳輸的重傳與 congestion-control 反應；這個簡化模型只顯示第一輪，不能預測真實 TCP throughput。";
  document.getElementById("perf-explanation").textContent =
    load > cap
      ? `發送負載 ${load} Mbps 高於瓶頸 ${cap} Mbps：佇列可能持續成長，帶來 queueing delay，緩衝耗盡時也可能丟包。第一輪有效資料粗估 ${firstPass.toFixed(1)} Mbps。`
      : `Throughput 是接收端在時間區間內收到的資料率；Goodput 是其中對應用程式有用的資料率。第一輪簡化估算 ${firstPass.toFixed(1)} Mbps（扣除 ${loss}% 樣本遺失，不含標頭）。`;
}
["perf-capacity", "perf-load", "perf-rtt", "perf-loss"].forEach((id) =>
  document.getElementById(id).addEventListener("input", updatePerformance),
);
document.querySelectorAll("[data-transport]").forEach((b) =>
  b.addEventListener("click", () => {
    perfTransport = b.dataset.transport;
    document
      .querySelectorAll("[data-transport]")
      .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    updatePerformance();
  }),
);
document.getElementById("perf-send").addEventListener("click", () => {
  sample.querySelectorAll("span").forEach((x, i) => {
    x.classList.remove("sent");
    void x.offsetWidth;
    x.classList.add("sent");
  });
  const loss = Number(document.getElementById("perf-loss").value);
  document.getElementById("perf-note").textContent =
    `測試樣本：100 個封包中約 ${Math.round(loss)} 個在第一輪遺失。${perfTransport === "tcp" ? "TCP 將嘗試重傳；實際完成時間還會受 RTT 與 congestion window 影響。" : "UDP 不保證這些遺失 datagram 會補回。"}`;
});
updatePerformance();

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

// Five-question review spanning switching, Ethernet, VLANs, MQTT, and performance.

let quizIndex = 0,
  quizScore = 0,
  quizAnswered = false,
  quizDone = false;
function renderQuiz() {
  const box = document.getElementById("quiz-options"),
    feedback = document.getElementById("quiz-feedback"),
    next = document.getElementById("quiz-next");
  box.replaceChildren();
  quizAnswered = false;
  next.hidden = true;
  if (quizDone) {
    document.getElementById("quiz-count").textContent = "練習完成";
    document.getElementById("quiz-score").textContent =
      `得分 ${quizScore} / ${reviewQuestions.length}`;
    document.getElementById("quiz-step").textContent = "重點回顧";
    document.getElementById("quiz-question").textContent =
      `你答對 ${quizScore} / ${reviewQuestions.length} 題。可以重新練習，或回到對應章節再看一次動畫。`;
    feedback.textContent = "每題解析都已顯示在作答後。";
    feedback.className = "quiz-feedback";
    next.textContent = "重新練習";
    next.hidden = false;
    return;
  }
  const item = reviewQuestions[quizIndex];
  document.getElementById("quiz-count").textContent =
    `第 ${quizIndex + 1} / ${reviewQuestions.length} 題`;
  document.getElementById("quiz-score").textContent = `得分 ${quizScore}`;
  document.getElementById("quiz-step").textContent = "情境題・選一個答案";
  document.getElementById("quiz-question").textContent = item.q;
  feedback.textContent = "選一個答案後會顯示解析。";
  feedback.className = "quiz-feedback";
  item.opts.forEach((label, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "quiz-option";
    const key = document.createElement("span");
    key.className = "option-key";
    key.textContent = String.fromCharCode(65 + i);
    const answer = document.createElement("span");
    answer.textContent = label;
    b.append(key, answer);
    b.addEventListener("click", () => {
      if (quizAnswered) return;
      quizAnswered = true;
      const good = i === item.answer;
      if (good) quizScore++;
      b.classList.add(good ? "correct" : "wrong");
      if (!good) box.children[item.answer].classList.add("correct");
      [...box.children].forEach((x) => (x.disabled = true));
      feedback.textContent = `${good ? "答對了。" : "再看一次："}${item.why}`;
      feedback.className = `quiz-feedback ${good ? "good" : "bad"}`;
      document.getElementById("quiz-score").textContent = `得分 ${quizScore}`;
      next.textContent =
        quizIndex === reviewQuestions.length - 1 ? "看結果" : "下一題";
      next.hidden = false;
    });
    box.appendChild(b);
  });
}
document.getElementById("quiz-next").addEventListener("click", () => {
  if (quizDone) {
    quizIndex = 0;
    quizScore = 0;
    quizDone = false;
  } else if (quizIndex < reviewQuestions.length - 1) {
    quizIndex++;
  } else {
    quizDone = true;
  }
  renderQuiz();
});
renderQuiz();
