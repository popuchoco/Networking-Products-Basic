
import { hasRequiredElements } from "../required-elements.js";

export function initPerformance() {
  if (!hasRequiredElements(document, "網路效能實驗室", [
    "perf-packets",
    "perf-capacity",
    "perf-load",
    "perf-rtt",
    "perf-loss",
    "perf-capacity-out",
    "perf-load-out",
    "perf-rtt-out",
    "perf-loss-out",
    "metric-capacity",
    "metric-ceiling",
    "metric-rtt",
    "metric-bdp",
    "capacity-bar",
    "capacity-value",
    "goodput-bar",
    "goodput-value",
    "perf-note",
    "perf-explanation",
    "perf-send",
  ])) return;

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
}
