# 網路現場手冊｜網路設備互動圖鑑

**[開啟網路設備互動圖鑑](index.html)｜[查詢專業名詞表](glossary.html)**

> 從一個訊號如何進入網路開始，沿著 Frame、Packet 與應用資料的逐跳旅程，學會看懂網路設備、協定封裝、路由決策與效能線索。

以繁體中文呈現的免建置互動教材，適合網路初學者、計算機概論／網路概論課程，以及 CCNA 入門複習。教材不只列設備名詞，而是反覆追問三件事：**這一層看什麼欄位？設備依什麼做決策？資料經過這一跳後哪些內容改變？**

## 從入門到熟練：建議學習路徑

建議依序學習。每一階段都先建立概念，再用互動圖確認資料實際怎麼走；若已具備基礎，也可直接跳到對應章節查閱。

需要查字詞時，開啟[專業名詞表](glossary.html)：可依主題篩選、搜尋中英文名稱或解釋，並從頁面索引直接回到相應章節。

| 階段 | 網站章節 | 學習目標與通關問題 |
|---|---|---|
| **1．建立網路地圖** | [設備](index.html#devices) → [拓樸](index.html#topologies) | 區分 Hub、Switch、Router、Gateway 等角色；能指出匯流排、星狀、樹狀、環狀與網狀的連線及故障影響。**通關：**某個設備收到資料時，它會讀哪些資訊、轉送到哪裡？ |
| **2．理解資料如何共用媒介** | [交換方式](index.html#switching) → [CSMA/CD](index.html#csma) | 比較電路、訊息與封包交換；理解共享半雙工媒介上的碰撞偵測與退避，並知道它和現代全雙工 Ethernet、Wi‑Fi CSMA/CA 的差別。**通關：**碰撞在哪種媒介條件下才有意義？ |
| **3．掌握 Layer 2 邊界** | [VLAN／Trunk](index.html#vlan) → [二層風險](index.html#l2-health) | 追蹤 Access 連接埠、802.1Q 標籤、Native VLAN、廣播網域與跨 VLAN 路由；辨識 VLAN hopping 與 Broadcast Storm 的成因和防護邊界。**通關：**終端送出的 Frame 何時帶標籤？不同 VLAN 為何需要 Layer 3 才能互通？ |
| **4．從 LAN 延伸到 WAN 與路由** | [Frame Relay](index.html#frame-relay) → [Routing](index.html#routing) | 先看歷史 Layer 2 WAN 的 PVC、DLCI、FECN／BECN／DE，再學 IP 子網判斷、Default Gateway、ARP、路由表與 Longest Prefix Match。**通關：**Router 每一跳會重建哪些欄位？DLCI 為什麼不是全球唯一位址？ |
| **5．追蹤端到端協定封裝** | [MQTT 封包旅程](index.html#mqtt) | 從感測器追蹤 MQTT PUBLISH 經過 TLS、TCP、IP、Ethernet／802.1Q 到 Broker；對照時序與封包表，區分逐跳轉送和端到端交付語義。**通關：**QoS 1 代表什麼？TLS 加密後，途中設備還看得到哪些內容？ |
| **6．用效能與設備線索診斷** | [效能實驗室](index.html#performance) | 比較 Bandwidth、Throughput、Goodput、Delay、RTT、BDP 與 Loss，並把佇列丟棄、介面錯誤、無線 airtime 或 WAN counters 連回實際體感。**通關：**看到吞吐變慢時，哪些觀測能支持「瓶頸在這裡」？ |
| **7．整合與自我檢核** | [情境測驗](index.html#quiz) | 把設備、媒介、封裝、VLAN、Routing、協定與效能觀測放在同一個問題裡。錯題可回到對應章節重走封包旅程，而不是只記答案。 |

### 建議的練習方式

1. 先讀章節導言，自己預測資料會走哪條路、設備會查看哪個欄位。
2. 操作圖上的步進、切換與欄位檢視，逐一比較預測和畫面。
3. 每跨一層，問「這是新封裝、轉送決策，還是端點交付？」避免把 Frame、Packet、Segment、MQTT 訊息混成同一件事。
4. 最後用效能章節練習從 counters 和量測結果提出假設，再用小測驗確認是否能解釋原因。

完成後，學習者應能沿著一筆資料由端點走到目的地，說出各跳的 Layer 2 封裝、Layer 3 路由決策、協定可觀測範圍與可能的效能瓶頸。這是**能分析與解釋的熟練度**，不是取代實機操作、封包擷取或完整 CCNA 課程的認證。

## 本機預覽

網站執行時不需要框架、建置步驟或第三方套件。開發檢查與瀏覽器測試工具使用 Node.js 22 以上版本；於專案根目錄執行：

```sh
npm run dev
```

再用瀏覽器開啟 <http://127.0.0.1:8080/>。提交前執行：

```sh
npm run check
npm test
npx playwright install chromium
npm run test:e2e
```

Playwright 是開發期互動測試工具；正式網站仍不載入任何第三方 runtime dependency。首次執行瀏覽器測試時，需先安裝 Chromium。

不想使用 npm 時，也可直接以任何支援原生 ES Modules 的靜態伺服器提供專案目錄。

## 專案內容與檔案

- `index.html`：靜態頁面結構、SEO metadata、章節導覽及語意化互動元件。
- `glossary.html`：專業名詞查詢、主題篩選和主教材頁面索引。
- `src/js/main.js`：網站啟動入口；按學習路徑順序掛載功能模組。
- `src/js/glossary-page.js`：名詞表頁面的獨立啟動入口，共用主題與導覽狀態。
- `src/js/pages/glossary.js`、`src/data/glossary.js`：名詞查詢／頁面索引互動與正規化詞條資料。
- `src/js/core.js`：跨章節共用的 DOM、SVG、主題、導覽與動畫原語。
- `src/js/required-elements.js`：功能啟動時檢查必要 DOM 元素，並指出缺少的 selector。
- `src/js/features/`：設備、拓樸、交換、CSMA/CD、VLAN、Layer 2 風險、Frame Relay、MQTT、效能及測驗等獨立功能。
- `src/data/`：按網路領域拆分的唯讀教材資料；每個互動模組只載入自己所需的資料。
- `src/css/`：基礎視覺系統與設備工作台、封包流程、Frame Relay、主題覆寫等樣式模組；依 HTML 載入順序維持 cascade。
- `src/css/glossary.css`：沿用 field-console 色彩與字體的名詞表版面、篩選、詞條及深色／行動版樣式。
- `scripts/`：免第三方依賴的本機預覽伺服器與全模組語法檢查。
- `tests/`：教材資料完整性、DOM contract、跨模組參照與頁面資產路徑檢查。
- `e2e/`：Chromium 實際互動測試，涵蓋設備切換、Frame Relay 狀態與動畫取消、MQTT 步進，以及名詞表搜尋、篩選和頁面索引。
- `ARCHITECTURE.md`：模組邊界、資料約定與擴充方式。
- `DESIGN.md`：跨頁面視覺契約、名詞表資訊架構與介面檢查清單。
- `terminology.md`：台灣繁體中文慣用語、網路術語及教材編輯檢查清單。
- `CONTRIBUTING.md`：教材校訂、實作與本機檢查流程。
- `LICENSE`：CC BY-SA 4.0 授權條文。

## 教材範圍與資料說明

內容以計算機概論、網路概論、Cisco CCNA 入門主題及公開協定文件為學習脈絡，涵蓋設備、網路拓樸、交換模型、CSMA/CD、VLAN／802.1Q、Layer 2 風險、Frame Relay、Routing、MQTT 與網路效能。

互動圖中的 IP、封包時間、counters、吞吐與 WAN 數值為**合成的教學示例**，不是實際擷取的 pcap、特定設備輸出或業者 SLA。示意用來解釋機制；真實設備的功能、指令、計數器定義與版本行為可能不同，請依實機文件與量測驗證。

## 參考資料

- Cisco Networking Academy：[CCNA: Introduction to Networks](https://www.netacad.com/courses/ccna-introduction-networks)；[CCNA Exam Topics](https://learningnetwork.cisco.com/s/ccna-exam-topics)
- Cisco：[Ethernet Switch](https://www.cisco.com/site/us/en/learn/topics/networking/what-is-an-ethernet-switch.html)、[How Does a Router Work?](https://www.cisco.com/site/us/en/learn/topics/small-business/how-does-a-router-work.html)、[Inter-VLAN Routing](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html)
- Cisco：[Frame Relay Troubleshooting Guide](https://www.cisco.com/en/US/docs/internetworking/troubleshooting/guide/tr1918.html)、[Broadcast Storms and Spanning Tree](https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/10543-chapter20.html)
- OASIS：[MQTT Version 5.0](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html)
- IETF：[RFC 6349 — TCP Throughput Testing](https://www.rfc-editor.org/rfc/rfc6349.html)、[RFC 9065 — Network Operations Vocabulary](https://www.rfc-editor.org/rfc/rfc9065.html)
- Kurose & Ross：[The Network Core](https://netlab.ulusofona.pt/rc/book/1-introduction/1_04/index.htm)

## 授權與署名

本專案原創教材內容（除個別標示的第三方素材外）採 **Creative Commons Attribution-ShareAlike 4.0 International（CC BY-SA 4.0）**。署名：**P.Choco / popuchoco**。分享或改作時請保留署名與授權連結、標示是否修改，並依相同授權分享改作。完整條文見 [`LICENSE`](LICENSE)；[CC BY-SA 4.0 官方頁面](https://creativecommons.org/licenses/by-sa/4.0/)。
