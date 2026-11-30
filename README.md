# 網路設備互動圖鑑

以繁體中文呈現的網路基礎互動教材，透過逐步封包路徑、設備圖解與小型實驗，介紹資料如何在區域網路與不同 IP 網路間交換。

## 本機預覽

此專案為免建置的靜態網站，無需安裝套件。於專案根目錄執行：

```powershell
py -3 -m http.server 8765
```

再用瀏覽器開啟 <http://127.0.0.1:8765/>。

## 內容

- Hub、Modem、Repeater、Bridge、Switch、Access Point、Router、Gateway 的功能與逐步示意
- 匯流排、星狀、樹狀、環狀、網狀拓樸
- 電路交換、訊息交換、封包交換的互動比較
- 半雙工共享媒介的 CSMA/CD、Binary Exponential Backoff，以及與全雙工 Ethernet / Wi-Fi CSMA/CA 的差異
- VLAN、Access / 802.1Q Trunk、802.1Q 欄位檢視與 Cisco IOS 設定範例
- VLAN Hopping、Broadcast Storm、STP / RSTP 的防護概念
- Routing Table、Longest Prefix Match、Default Gateway、Inter-VLAN Routing
- MQTT Publish/Subscribe、QoS 0/1/2 與 MQTT/TLS/TCP/IP/Ethernet 封裝檢視
- Bandwidth、Throughput、Goodput、RTT、BDP、Loss、排隊延遲與仿真的設備 counters

## 教材與規格來源

頁面底部列有 Cisco Networking Academy / CCNA、Cisco 官方文件、OASIS MQTT 5.0、IETF RFC 6349 / RFC 9065、Kurose & Ross 等延伸資料。實驗中的 IP 與設備計數器為教學示意，不代表特定實機的固定門檻。
