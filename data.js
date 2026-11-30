// Content data for the interactive networking field guide.
window.NETWORK_DATA = (() => {
  const devices = [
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
  ];

  const topologies = {
    bus: {
      name: "匯流排 Bus",
      context: "共享單一骨幹媒介",
      summary: "所有節點掛接在同一條共享骨幹線上，傳送時訊號沿媒介傳播。",
      adv: "線材與中央設備需求較少；概念簡單。",
      trade: "共享媒介易競用，故障定位與擴充不便。",
      failure: "骨幹或終端故障可能影響整段網路；單一支線故障通常只影響該端點。",
      nodes: [
        [100, 78],
        [200, 78],
        [300, 78],
        [400, 78],
        [500, 78],
        [100, 182],
        [200, 182],
        [300, 182],
        [400, 182],
        [500, 182],
      ],
      links: "bus",
    },
    star: {
      name: "星狀 Star",
      context: "常見於交換式 LAN",
      summary: "每個端點各自連到中央節點，例如交換器或無線基地台。",
      adv: "新增端點容易；單一終端線路故障通常只影響該端點。",
      trade: "需要中央設備與較多獨立線路；中心設備會是關鍵點。",
      failure: "端點支線壞掉影響範圍小；中央交換器故障則可能中斷整個星狀區域。",
      nodes: [
        [300, 130],
        [120, 55],
        [130, 205],
        [300, 44],
        [475, 55],
        [470, 205],
      ],
      links: "star",
    },
    tree: {
      name: "樹狀 Tree",
      context: "分層 / 階層式 LAN",
      summary: "以根節點向下連接多層匯聚與接取設備，形成分支結構。",
      adv: "適合分層管理與逐層擴充，常見於校園或企業 LAN。",
      trade: "上層匯聚鏈路承載較多流量；分層設計需規劃冗餘。",
      failure: "某個接取分支故障通常局部受影響；根部或上聯故障會波及較大範圍。",
      nodes: [
        [300, 40],
        [180, 112],
        [420, 112],
        [105, 197],
        [250, 197],
        [350, 197],
        [495, 197],
      ],
      links: "tree",
    },
    ring: {
      name: "環狀 Ring",
      context: "封閉鏈路 / 環網設計",
      summary: "每個節點通常與左右相鄰節點相連，連線形成一個環。",
      adv: "路徑規則、易於描述；有些環網可藉雙環或保護切換提高韌性。",
      trade: "需管理環路與轉送機制；簡單單環易受斷線影響。",
      failure: "未具備保護路徑時，單一斷點可能破壞環；雙環等方案可提供備援。",
      nodes: [
        [300, 38],
        [482, 105],
        [435, 211],
        [165, 211],
        [118, 105],
      ],
      links: "ring",
    },
    mesh: {
      name: "網狀 Mesh",
      context: "多路徑 / 韌性設計",
      summary: "節點之間有多條互連路徑，可採全網狀或部分網狀。",
      adv: "多條路徑能提供冗餘；部分鏈路失效時仍可能繞路。",
      trade: "全網狀線路與管理成本高；路由與環路控制更重要。",
      failure: "單一鏈路失效通常不會斷網，但多處失效可能切斷某些路徑。",
      nodes: [
        [300, 36],
        [470, 105],
        [405, 209],
        [195, 209],
        [130, 105],
      ],
      links: "mesh",
    },
  };

  const routes = [
    {
      network: "192.168.20.0/24",
      next: "G0/1 · 直連",
      type: "connected",
      id: "192.168.20.14",
    },
    {
      network: "10.4.0.0/16",
      next: "10.0.0.2 · G0/2",
      type: "static",
      id: "10.4.0.8",
    },
    {
      network: "0.0.0.0/0",
      next: "203.0.113.1 · WAN",
      type: "default",
      id: "any",
    },
  ];

  const switchModes = {
    circuit: {
      title: "電路交換 Circuit Switching",
      summary: "先建立一條端到端路徑並預留資源，再沿著該電路傳送。",
      steps: 5,
      labels: [
        "開始建立電路",
        "沿路節點配置電路資源",
        "電路建立完成，開始傳送",
        "資料沿固定路徑連續傳輸",
        "結束通訊，釋放電路資源",
      ],
    },
    message: {
      title: "訊息交換 Message Switching",
      summary: "整則訊息逐節點儲存再轉送；每站收完整則訊息才開始下一段。",
      steps: 4,
      labels: [
        "來源送出整則訊息",
        "S1 必須先收完整則訊息，再轉送到 S2",
        "S2 收到完整訊息後，再轉送到目的端",
        "整則訊息抵達目的端",
      ],
    },
    packet: {
      title: "封包交換 Packet Switching",
      summary:
        "把訊息切成小封包；節點收到一包就能繼續轉送，鏈路可由多個流量按需共用。",
      steps: 6,
      labels: [
        "訊息切成封包 P1、P2、P3",
        "P1 到達 S1；P2 可在來源到 S1 傳送",
        "P1 到達 S2；P2、P3 也各自前進",
        "各鏈路可同時承載不同封包",
        "目的端收齊封包，交給上層處理",
        "封包流程完成",
      ],
    },
  };

  const mqttEvents = [
    "1 / 6 · 感測器應用程式建立 PUBLISH：topic 為 plant/line-2/temperature，payload 為 26.4 °C。",
    "2 / 6 · 感測器送出未標記 Ethernet Frame；SW 的 access 埠依設定把它歸入 VLAN 30。",
    "3 / 6 · SW 到 Router 的 802.1Q Trunk 帶上 VID 30；Frame 仍只在這個 L2 網段內使用。",
    "4 / 6 · Router 查目的 IP 203.0.113.20 的路由，移除舊 L2 標頭，對下一跳建立新 Frame；TTL 會遞減。",
    "5 / 6 · Broker 終止 TCP/TLS 並解密，再依 MQTT Topic 與訂閱狀態處理 PUBLISH。",
    "6 / 6 · Broker 對每個匹配訂閱者建立獨立下行交付；每一段連線可使用自己的 QoS 與確認流程。",
  ];

  const evidenceExamples = {
    switch: {
      console:
        "Switch · Gi1/0/24 · 5-minute window\nNegotiated: 1 Gbps / full-duplex\nInput rate: 84 Mbps   Output rate: 940 Mbps\nCRC / input errors: 0 / 0\nOutput drops: 482  (counter increasing)",
      interpretation:
        "出口負載接近 1 Gbps 且 output drops 持續增加，可能是 egress queue 壅塞／oversubscription；先看計數器是否在同一時間窗增加，再核對 QoS 與上游 offered load。Full-duplex 且無 collision 時，不應把它當 CSMA/CD 碰撞問題。",
    },
    ap: {
      console:
        "Access Point · 5 GHz radio · sample window\nChannel utilization: 82%\nClient RSSI: -71 dBm\nTx retries: 18%\nAssociated clients: 31",
      interpretation:
        "Channel utilization 高代表 airtime 忙碌；弱 RSSI、干擾、競爭節點與重試都會拉低實際 throughput。即使顯示很高的連線速率，Wi-Fi 的共享 airtime 仍可能是瓶頸。",
    },
    modem: {
      console:
        "Modem / WAN · illustrative telemetry\nAccess link: 100 Mbps down / 20 Mbps up\nGateway RTT: 2 ms · loss: 0%\nRemote RTT: 86 ms · loss: 3%\nUncorrectable codewords: +802 / 10 min",
      interpretation:
        "對閘道器穩定、遠端才出現 RTT／loss，問題可能在更遠的路徑；若 modem 的 uncorrectable errors 持續上升，則需一併檢查接入媒介、訊號品質與業者線路。不要只憑單一快照判定故障。",
    },
    frameRelay: {
      console:
        "Serial0/0 · Frame Relay · illustrative counters\nDLCI 102  PVC STATUS: ACTIVE\nCIR: 128 kbps · in/out: 7,412 / 6,988 frames\nFECN in: 14 · BECN in: 9 · DE in: 2\nLMI enquiry/status: 10 / 10 · interface up",
      interpretation:
        "先確認介面與 LMI/PVC 狀態，再看 FECN/BECN、DE 與 dropped-frame counter 在同一時間窗是否增加。FECN/BECN 表示路徑壅塞線索，不代表端到端封包遺失；DE 是可優先丟棄的標記。這是教學資料，非實機輸出。",
    },
  };

  const reviewQuestions = [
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
  ];

  const mqttPacketRows = [
    {
      time: "0.000000",
      source: "10.30.0.22",
      destination: "10.30.0.1",
      protocol: "ARP",
      info: "Who has 10.30.0.1? Tell 10.30.0.22",
      length: 42,
      step: 1,
    },
    {
      time: "0.004182",
      source: "10.30.0.22:51734",
      destination: "203.0.113.20:8883",
      protocol: "TCP",
      info: "[SYN] Seq=0 Win=64240 · open TLS session",
      length: 74,
      step: 1,
    },
    {
      time: "0.018921",
      source: "203.0.113.20:8883",
      destination: "10.30.0.22:51734",
      protocol: "TCP",
      info: "[SYN, ACK] Ack=1 · return path via gateway",
      length: 74,
      step: 2,
    },
    {
      time: "0.019224",
      source: "10.30.0.22:51734",
      destination: "203.0.113.20:8883",
      protocol: "TLSv1.3",
      info: "Client Hello · SNI broker.example",
      length: 517,
      step: 2,
    },
    {
      time: "0.056814",
      source: "203.0.113.20:8883",
      destination: "10.30.0.22:51734",
      protocol: "TLSv1.3",
      info: "Server Hello · encrypted handshake data",
      length: 980,
      step: 3,
    },
    {
      time: "0.101215",
      source: "10.30.0.22:51734",
      destination: "203.0.113.20:8883",
      protocol: "TLSv1.3",
      info: "Application Data · encrypted MQTT payload",
      length: 115,
      step: 4,
    },
    {
      time: "0.134922",
      source: "203.0.113.20:8883",
      destination: "10.30.0.22:51734",
      protocol: "TLSv1.3",
      info: "Application Data · encrypted response",
      length: 89,
      step: 4,
    },
    {
      time: "0.198103",
      source: "203.0.113.20:8883",
      destination: "10.30.0.35:8883",
      protocol: "TLSv1.3",
      info: "Application Data · separate subscriber session",
      length: 124,
      step: 5,
    },
  ];

  const frameRelayCircuits = [
    {
      id: "branch-b",
      name: "HQ ↔ Branch B",
      service: "PVC 01",
      localDlci: "102",
      remoteDlci: "305",
      localInterface: "HQ Serial0/0",
      remoteInterface: "Branch B Serial0/0",
      cir: "128 kbps",
      endpoint: "10.20.0.0/24",
      status: "ACTIVE",
      note: "本端介面用 DLCI 102 指向 Branch B；遠端介面可用不同 DLCI 305 識別同一 PVC。",
    },
    {
      id: "branch-c",
      name: "HQ ↔ Branch C",
      service: "PVC 02",
      localDlci: "201",
      remoteDlci: "620",
      localInterface: "HQ Serial0/0",
      remoteInterface: "Branch C Serial0/0",
      cir: "64 kbps",
      endpoint: "10.30.0.0/24",
      status: "ACTIVE",
      note: "同一個 HQ 介面可用另一個 DLCI 201 識別另一條邏輯電路；DLCI 只在該介面／UNI 的上下文中有意義。",
    },
  ];

  return {
    devices,
    topologies,
    routes,
    switchModes,
    mqttEvents,
    evidenceExamples,
    reviewQuestions,
    mqttPacketRows,
    frameRelayCircuits,
  };
})();
