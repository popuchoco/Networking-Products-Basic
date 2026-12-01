import { setHtmlMarkup, setSvgMarkup } from "../core.js";
import { hasRequiredElements } from "../required-elements.js";

export function initSecurity() {
  if (!hasRequiredElements(document, "Layer 2 風險", [
    "security-diagram",
    "security-title",
    "security-summary",
    "security-copy",
    "security-toggle-label",
    "security-toggle",
  ])) return;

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
}
