import { devices } from "../../data/devices.js";
import { appendIcon, createTimeline, setSvgMarkup } from "../core.js";
import { hasRequiredElements } from "../required-elements.js";

export function initDevices() {
  if (!hasRequiredElements(document, "設備操作台", [
    "device-tabs",
    "device-kicker",
    "device-title",
    "device-subtitle",
    "device-layer",
    "device-description",
    "device-aside-title",
    "device-aside",
    "device-tags",
    "device-diagram",
    "device-flow-status",
    "device-play",
  ])) return;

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
}
