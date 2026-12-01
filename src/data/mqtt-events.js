import { deepFreeze } from "./freeze.js";
// Domain data: mqtt events.
export const mqttEvents = deepFreeze([
  "1 / 6 · 感測器應用程式建立 PUBLISH：topic 為 plant/line-2/temperature，payload 為 26.4 °C。",
  "2 / 6 · 感測器送出未標記 Ethernet Frame；SW 的 access 埠依設定把它歸入 VLAN 30。",
  "3 / 6 · SW 到 Router 的 802.1Q Trunk 帶上 VID 30；Frame 仍只在這個 L2 網段內使用。",
  "4 / 6 · Router 查目的 IP 203.0.113.20 的路由，移除舊 L2 標頭，對下一跳建立新 Frame；TTL 會遞減。",
  "5 / 6 · Broker 終止 TCP/TLS 並解密，再依 MQTT Topic 與訂閱狀態處理 PUBLISH。",
  "6 / 6 · Broker 對每個匹配訂閱者建立獨立下行交付；每一段連線可使用自己的 QoS 與確認流程。",
]);
