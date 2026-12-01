import { deepFreeze } from "./freeze.js";
// Domain data: switching.
export const switchModes = deepFreeze({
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
});
