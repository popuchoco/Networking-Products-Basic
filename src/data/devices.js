import { deepFreeze } from "./freeze.js";
// Domain data: devices.
export const devices = deepFreeze([
  {
    id: "hub",
    name: "集線器 Hub",
    short: "訊號複製・不看位址",
    type: "訊號匯集",
    layer: "OSI 第 1 層・實體層",
    subtitle: "把收到的訊號送往其他連接埠",
    description:
      "Hub 是多埠的實體層裝置。某個埠收到訊號時，它不解析 MAC，也不會記住裝置位置，而是把訊號複製到其他連接埠；同一時間所有端點共享媒介。",
    tags: ["Bits / 電氣訊號", "所有連接埠都看得到", "半雙工・碰撞共享域"],
    asideTitle: "和 Switch 最大的差異",
    aside:
      "Hub 不會按 MAC 只送給目標埠；Switch 會學習來源 MAC，已知目的地時只轉送到對應埠。Hub 已很少用於現代乙太網路。",
    flow: [
      "訊號進入 Hub",
      "Hub 不查 MAC；複製至其他埠",
      "所有連接端點都收到訊號",
    ],
    output: "複製到所有其他埠",
    device: "Hub",
    color: "#bf6c16",
  },
  {
    id: "modem",
    name: "數據機 Modem",
    short: "調變 / 解調・接入 ISP",
    type: "接入線路",
    layer: "實體層功能・依媒介而異",
    subtitle: "讓資料能透過電信業者的接入線路傳送",
    description:
      "Modem 是 modulator-demodulator（調變解調器）：送端把資料轉成適合特定通道傳送的訊號，收端再還原。不同接入型態會使用不同訊號與媒介，例如 DSL 或 Cable；光纖終端通常稱 ONT/ONU，功能不應一概等同傳統類比數據機。",
    tags: ["Modulator ↔ Demodulator", "連接 ISP 接入網", "常與路由器整合"],
    asideTitle: "它不是 Router",
    aside:
      "數據機負責接入特定 ISP 線路；路由器負責在 IP 網路之間轉送封包。家用「數據機」常是 Modem + Router + Switch + AP 的整合設備。",
    flow: [
      "LAN 資料抵達 Modem",
      "調變 / 封裝為接入線路訊號",
      "訊號送往 ISP 接入網",
    ],
    output: "轉換訊號型態，送上 ISP 線路",
    device: "Modem",
    color: "#bb6a1c",
  },
  {
    id: "repeater",
    name: "中繼器 Repeater",
    short: "重整訊號・延伸媒介",
    type: "訊號延伸",
    layer: "OSI 第 1 層・實體層",
    subtitle: "接收並重新產生訊號，延長傳輸範圍",
    description:
      "Repeater 在實體媒介上接收較弱或已衰減的訊號，再以可辨識的形式重新產生並送出，延伸傳輸距離。它不讀 MAC 或 IP，也不會選擇目的裝置。Wi-Fi 延伸器是常見的消費級近似例子，但可能同時含有其他功能。",
    tags: ["訊號再生・不是選路", "不解析 Frame / Packet", "常見於長距離鏈路"],
    asideTitle: "它不會讓頻寬憑空加倍",
    aside:
      "中繼器讓訊號能走得更遠，但仍受媒介、干擾與設備能力限制；無線延伸器若共用無線回程，實際效能也會受回程設計影響。",
    flow: [
      "較弱訊號抵達 Repeater",
      "重新定時、整形或再生訊號",
      "以可辨識訊號往下一段延伸",
    ],
    output: "沿同一媒介繼續傳送",
    device: "Repeater",
    color: "#12827b",
  },
  {
    id: "bridge",
    name: "橋接器 Bridge",
    short: "學 MAC・連接 L2 區段",
    type: "區網橋接",
    layer: "OSI 第 2 層・資料連結層",
    subtitle: "連接區網區段，依 MAC 選擇是否轉送",
    description:
      "透明橋接器會從進入訊框的來源 MAC 學習該裝置位於哪個埠，並用目的 MAC 與橋接表決定轉送或過濾。它可連接兩個 LAN 區段；現代交換器可以視為多埠橋接的延伸。",
    tags: ["讀取 MAC 位址", "學習 / 轉送 / 過濾 Frame", "分隔碰撞域"],
    asideTitle: "Bridge 和 Switch 的關係",
    aside:
      "Bridge 是概念與傳統少埠設備；Switch 通常有很多埠，並以硬體快速執行相似的 Layer 2 轉送工作。",
    flow: [
      "讀取來源 MAC，更新橋接表",
      "比對目的 MAC 所在的區段",
      "已知在另一側才轉送；在本側則過濾",
    ],
    output: "只跨需要的區段轉送",
    device: "Bridge",
    color: "#117da2",
  },
  {
    id: "switch",
    name: "交換器 Switch",
    short: "學 MAC・轉送 Frame",
    type: "區網交換",
    layer: "OSI 第 2 層・資料連結層",
    subtitle: "用 MAC 位址把 Frame 送到正確的連接埠",
    description:
      "Switch 讀取進入乙太網路 Frame 的來源 MAC 來學習裝置位置，並查目的 MAC 位址表。已知的單點傳送通常只從對應埠送出；廣播與未知目的單點傳送會在同一 VLAN 內泛洪。",
    tags: ["MAC Address Table", "每埠獨立碰撞域", "VLAN 劃分廣播域"],
    asideTitle: "它不是「一定只送一個埠」",
    aside:
      "已知目的 MAC 時會精確轉送；廣播、未知目的單點傳送仍可能向同 VLAN 的多個埠泛洪。VLAN 與 STP 等功能會進一步影響轉送範圍。",
    flow: [
      "Switch 學習來源 MAC 與進入埠",
      "查表：目的 MAC 在右側埠",
      "Frame 只轉送到已知目的埠",
    ],
    output: "依 MAC 位址表定向轉送",
    device: "Switch",
    color: "#127e79",
  },
  {
    id: "ap",
    name: "無線基地台 Access Point",
    short: "Wi-Fi 接入・連到有線 LAN",
    type: "無線接入",
    layer: "實體層 + 資料連結層功能",
    subtitle: "讓無線用戶端加入區域網路",
    description:
      "Access Point 提供 802.11 無線用戶端接入，並把無線側與有線區域網路橋接起來。用戶端需先關聯（association），安全網路還需通過驗證與加密程序；獨立 AP 本身不一定負責 NAT 或路由。",
    tags: [
      "802.11 無線接入",
      "常以 L2 bridge 連到 LAN",
      "需區分 AP 與無線路由器",
    ],
    asideTitle: "AP 不等於 Wi-Fi Router",
    aside:
      "獨立 AP 主要提供無線接入；常見無線路由器則可能同時整合 AP、交換器、路由器與防火牆。先看實際功能，再判斷設備角色。",
    flow: [
      "筆電透過 Wi-Fi 關聯 AP",
      "AP 將資料橋接至有線 LAN",
      "有線交換器繼續轉送 Frame",
    ],
    output: "橋接無線端與有線 LAN",
    device: "Access Point",
    color: "#147da3",
  },
  {
    id: "router",
    name: "路由器 Router",
    short: "看目的 IP・跨網路選路",
    type: "網路互連",
    layer: "OSI 第 3 層・網路層",
    subtitle: "根據目的 IP 與路由表決定下一跳",
    description:
      "Router 連接不同 IP 網路。它查看 Packet 的目的 IP，依路由表選出最合適路由與下一跳，再透過對應介面轉送。路由到新鏈路時，原本的 L2 Frame 會被拆掉並重新封裝；通常端到端目的 IP 不變。",
    tags: ["Destination IP", "Routing Table / Next Hop", "每跳重建 L2 Frame"],
    asideTitle: "MAC 和 IP 要分層看",
    aside:
      "主機把 Frame 交給預設閘道器時，Frame 目的 MAC 是同網段路由器介面；內層 IP 目的位址仍是遠端主機。Router 對下一段重新建立 Frame。",
    flow: [
      "比對目的 IP 與路由表",
      "選出口與下一跳",
      "移除舊 Frame，建立下一段 Frame",
    ],
    output: "把 Packet 送往下一個 IP 網路",
    device: "Router",
    color: "#147da3",
  },
  {
    id: "gateway",
    name: "閘道器 Gateway",
    short: "出口 / 系統互通的轉換點",
    type: "網路邊界",
    layer: "依用途而定・不是固定 OSI 層",
    subtitle: "把流量送出本地網路，或在不同系統間轉換",
    description:
      "Gateway 是廣義的互連或轉換節點。在 IP 網路設定中，default gateway 通常指主機離開本地子網時交付 Frame 的下一跳路由器介面；在其他情境，gateway 也可能轉譯不同協定、應用或網路系統。",
    tags: [
      "Default Gateway = 常見下一跳",
      "Gateway 是廣義角色名稱",
      "可整合 Proxy / Firewall 等功能",
    ],
    asideTitle: "Gateway 不一定是另一種盒子",
    aside:
      "在一般 IPv4 LAN 中，預設閘道器常是 Router 的 LAN 介面。這裡的「Gateway」描述的是流量跨出本地範圍的角色；Router 也常兼任此角色。",
    flow: [
      "主機判斷目的地不在本地子網",
      "把 Frame 交給 Default Gateway",
      "Gateway / Router 依路由表轉送",
    ],
    output: "離開本地網路的第一個下一跳",
    device: "Gateway",
    color: "#b86138",
  },
]);
