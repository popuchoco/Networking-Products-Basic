import { createTimeline, setSvgMarkup } from "../core.js";
import { hasRequiredElements } from "../required-elements.js";

export function initCsma() {
  if (!hasRequiredElements(document, "CSMA/CD", [
    "csma-diagram",
    "csma-collide",
    "csma-status",
    "csma-stagger",
  ])) return;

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
}
