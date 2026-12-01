# 網路設備互動圖鑑｜網路現場手冊

以繁體中文呈現的網路基礎互動教材。用設備操作台、封包流程表與逐步動畫，從實體訊號一路看見 Frame、Packet、路由與應用層協定的交接。

## 本機預覽

此專案是免建置的靜態網站，無需安裝套件。於專案根目錄執行：

```powershell
py -3 -m http.server 8080
```

再用瀏覽器開啟 <http://127.0.0.1:8080/>。若只需快速查看，也可直接開啟 `index.html`。

## 教材大綱

1. **設備操作台**：Hub、Modem、Repeater、Bridge、Switch、Access Point、Router、Gateway；以三欄式設備清單、設備示意與即時說明呈現逐跳行為。
2. **網路拓樸**：匯流排、星狀、樹狀、環狀、網狀；比較路徑、故障範圍與實體／邏輯拓樸。
3. **交換方式**：電路交換、訊息交換、封包交換，以及 Store-and-Forward 與鏈路共享。
4. **Frame Relay WAN**：PVC／SVC、DLCI 本地意義、LMI、CIR、FECN／BECN、DE 與 Frame 欄位互動示意。
5. **Ethernet 媒介存取**：共享半雙工媒介的 CSMA/CD、碰撞偵測與 Binary Exponential Backoff；對照全雙工乙太網路與 Wi-Fi CSMA/CA。
6. **VLAN 與安全**：Access 埠、IEEE 802.1Q Trunk、Native VLAN、Inter-VLAN Routing、VLAN Hopping、Broadcast Storm、STP／RSTP。
7. **Routing**：Routing Table、Longest Prefix Match、Default Gateway、下一跳與 Inter-VLAN Routing。
8. **MQTT 封裝案例**：MQTT Publish/Subscribe、QoS 0/1/2、TLS／TCP／IP／Ethernet 層次與 Wireshark 風格的示意封包流程表。
9. **效能實驗室**：Bandwidth、Throughput、Goodput、RTT、BDP、Delay、Loss、排隊延遲與設備端 counters。
10. **情境練習**：以 CSMA/CD、802.1Q、Frame Relay、MQTT、效能和 L2 風險題目檢查理解。

## 專案結構

- `index.html`：教材內容與語意結構。
- `styles.css`：共用基礎視覺系統、響應式版面與深色模式。
- `field-console.css`：設備操作台、Packet Capture、Frame Relay 欄位檢視等專用元件樣式。
- `data.js`：設備、拓樸、協定案例、封包列、教材文字與題庫資料。
- `app.js`：繪圖、狀態更新、互動控制與可取消的動畫時間軸。
- `CONTRIBUTING.md`：修改、測試與教材校訂流程。
- `LICENSE`：Creative Commons Attribution-ShareAlike 4.0 International。

## 教材來源與範圍

內容以計算機概論、網路概論、CCNA 基礎教材與公開協定文件為學習脈絡，並以自編文字與圖解說明。延伸參考包含 Cisco Networking Academy／CCNA、[Cisco Frame Relay troubleshooting guide](https://www.cisco.com/en/US/docs/internetworking/troubleshooting/guide/tr1918.html)、OASIS MQTT 5.0、IETF RFC 6349／RFC 9065、Kurose & Ross 等。外部商標與第三方資料仍由其權利人持有；本專案的模擬 IP、計數器與封包時間是合成教學資料，不代表特定實機或業者 SLA。

## 授權與署名

本專案原創教材內容（除個別標示的第三方素材外）採 **CC BY-SA 4.0**。署名：**P.Choco / popuchoco**。分享或改作時請保留署名與授權連結、標示是否修改，並依相同授權分享改作。完整條文見 [`LICENSE`](LICENSE)；授權摘要與官方頁面：[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。
