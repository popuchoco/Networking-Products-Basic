import { deepFreeze } from "./freeze.js";
// Domain data: review.
export const reviewQuestions = deepFreeze([
  {
    q: "在早期共享媒介、半雙工乙太網路中，兩站同時傳送時由什麼機制偵測碰撞並退避？",
    opts: ["CSMA/CD", "802.1Q Trunk", "MQTT QoS 1"],
    answer: 0,
    why: "CSMA/CD 用於傳統半雙工共享 Ethernet；正常全雙工交換式鏈路不使用它。",
  },
  {
    q: "一條 Switch-to-Switch Trunk 要同時運送 VLAN 10 和 VLAN 20，通常靠什麼保留 VLAN 身分？",
    opts: ["每個封包都改成不同 IP", "802.1Q VLAN Tag", "Hub 自動辨認 VLAN"],
    answer: 1,
    why: "802.1Q 標籤把 VLAN ID 加入 Trunk 上的 Frame；終端 Access 埠通常承載單一 VLAN。",
  },
  {
    q: "整則訊息必須先完整抵達中間節點，該節點才開始轉送，這是哪一種交換？",
    opts: ["電路交換", "訊息交換", "封包交換"],
    answer: 1,
    why: "訊息交換以整則訊息為單位逐節點儲存再轉送；封包交換則能逐包轉送。",
  },
  {
    q: "MQTT QoS 1 的 PUBLISH，接收端通常以哪個控制封包回覆？",
    opts: ["PUBACK", "PUBCOMP", "沒有回覆"],
    answer: 0,
    why: "QoS 1 是至少一次交付，以 PUBACK 確認；可能出現重複交付。",
  },
  {
    q: "已知鏈路容量 100 Mbps、RTT 80 ms，BDP 約代表什麼？",
    opts: [
      "理論上需要在途的資料量，約 1 MB",
      "路由器可連接的 VLAN 數",
      "每秒遺失的封包數",
    ],
    answer: 0,
    why: "BDP = Bandwidth × RTT；100 Mbps × 0.08 秒 = 8 Mbit ≈ 1 MB。",
  },
  {
    q: "同一 VLAN 中出現交換迴圈，廣播訊框反覆泛洪。哪個機制會建立無迴圈轉送拓樸？",
    opts: ["STP / RSTP", "CSMA/CD", "MQTT Broker"],
    answer: 0,
    why: "STP/RSTP 將冗餘路徑置於待命，避免 Layer 2 轉送迴圈與 Broadcast Storm。",
  },
  {
    q: "Frame Relay 的同一條 PVC 在兩端可用不同 DLCI，主要原因是什麼？",
    opts: [
      "DLCI 通常在本地介面／UNI 的上下文中有意義",
      "每個 DLCI 都是全球唯一 IP 位址",
      "Router 每個封包都會隨機產生 DLCI",
    ],
    answer: 0,
    why: "DLCI 是 Frame Relay 虛擬電路端點的本地識別；網路依設定在交換節點間對應連線，兩端數字不必相同。",
  },
  {
    q: "Frame Relay 網路遇到壅塞時，FECN、BECN 與 DE 的角色哪個敘述正確？",
    opts: [
      "它們會自動重傳丟失的 Frame",
      "FECN/BECN 回報壅塞方向，DE 標示可優先丟棄的 Frame",
      "三者都是路由器的 IP 位址欄位",
    ],
    answer: 1,
    why: "FECN/BECN 是壅塞通知位元；DE 是 discard eligibility 標記。它們都不提供端到端可靠重傳。",
  },
  {
    q: "要查看路由器到 Frame Relay 交換器之間的 PVC 狀態回報，應觀察哪個介面管理機制？",
    opts: ["802.1Q Trunk", "LMI", "CSMA/CD"],
    answer: 1,
    why: "LMI 在 DTE 與 Frame Relay 網路端之間回報 PVC 狀態與存活資訊，不承載一般使用者資料。",
  },
]);
