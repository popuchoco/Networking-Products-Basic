import { deepFreeze } from "./freeze.js";
// Domain data: evidence.
export const evidenceExamples = deepFreeze({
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
});
