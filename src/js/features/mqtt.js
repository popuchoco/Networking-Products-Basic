import { mqttEvents } from "../../data/mqtt-events.js";
import { mqttPacketRows } from "../../data/mqtt-packets.js";
import { createTimeline, setSvgMarkup } from "../core.js";
import { hasRequiredElements } from "../required-elements.js";

export function initMqtt() {
  if (!hasRequiredElements(document, "MQTT 封包旅程", [
    "mqtt-diagram",
    "mqtt-step-label",
    "mqtt-status",
    "mqtt-prev",
    "mqtt-next",
    "qos-trace",
    "mqtt-packet-rows",
    "stack-detail",
    "mqtt-auto",
  ])) return;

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
    s += `<text x="315" y="67" text-anchor="middle" fill="#a86a16" font-size="9" font-weight="800">802.1Q tag, VID 30</text><text x="471" y="67" text-anchor="middle" fill="#617b8b" font-size="9">TCP/TLS encrypted on path</text>`;
    const pos = xs[Math.min(4, Math.max(0, mqttStep - 1))];
    if (mqttStep > 0 && mqttStep < 6)
      s += `<circle cx="${pos}" cy="151" r="7" fill="#e3a247" stroke="#fff" stroke-width="2"/><text x="${pos}" y="175" text-anchor="middle" fill="#6f8290" font-size="9">PUBLISH</text>`;
    if (mqttStep === 5)
      s += `<path d="M603 149H650" stroke="#17887c" stroke-width="3" stroke-dasharray="7 5"/><text x="626" y="170" text-anchor="middle" fill="#17796f" font-size="9">QoS ${mqttQos}: broker to subscriber</text>`;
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
        ["Client → Broker", "PUBLISH (QoS 0)"],
        ["Broker → Client", "No MQTT acknowledgement / no retry"],
        ["Delivery meaning", "At most once; may arrive once or not at all"],
      ];
    else if (mqttQos === 1)
      rows = [
        ["Client → Broker", "PUBLISH (QoS 1)"],
        ["Broker → Client", "PUBACK"],
        ["Delivery meaning", "At least once; receiver may see a duplicate"],
      ];
    else
      rows = [
        ["Client → Broker", "PUBLISH (QoS 2)"],
        ["Broker → Client", "PUBREC"],
        ["Client → Broker", "PUBREL"],
        ["Broker → Client", "PUBCOMP"],
        [
          "Delivery meaning",
          "Exactly once for this MQTT delivery exchange; extra round trips",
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
        ? `802.1Q trunk frame\nSource MAC: SW1 → destination: Router LAN\nTPID 0x8100; VID 30\nThis tag preserves the VLAN across the switch uplink`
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
}
