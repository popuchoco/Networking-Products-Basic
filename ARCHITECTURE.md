# 架構與擴充方式

## 設計目標

- **可直接部署：** 原生瀏覽器 ES Modules，不需要打包器、執行時套件或建置產物；GitHub Pages 等靜態主機可直接提供根目錄。
- **按領域切分：** 每章節的資料、狀態、繪圖和互動集中在自己的 feature module，彼此透過 DOM contract 與共用 primitives 協作。
- **明確資料來源：** 教材資料依領域拆開並深度凍結，UI 不在執行期間改寫來源資料。
- **輕量執行：** 網站無第三方 runtime dependency；Playwright 僅作開發期互動測試工具。

## 執行組成

```text
index.html
├── src/css/tokens-shell.css
├── src/css/devices-topologies.css
├── src/css/vlan-routing.css
├── src/css/learning-checks.css
├── src/css/protocol-labs.css
├── src/css/performance.css
├── src/css/responsive.css
├── src/css/field-console.css
├── src/css/device-workbench.css
├── src/css/packet-flow.css
├── src/css/frame-relay.css
├── src/css/theme-colors.css
├── src/css/responsive-tablet.css
├── src/css/responsive-mobile.css
├── src/css/diagram-theme.css
└── src/js/main.js
    ├── src/js/core.js
    ├── src/js/required-elements.js
    ├── src/js/features/*.js
    └── src/data/*.js

glossary.html
├── src/css/glossary.css
├── src/js/glossary-page.js
├── src/js/core.js
└── src/js/pages/glossary.js
    └── src/data/glossary.js
```

CSS `<link>` 順序是既有 cascade 的一部分，新增模組時不可任意重排。基礎教材樣式依全域／章節／元件／響應式切分；field-console 的設備、packet-flow、Frame Relay、主題、斷點和示意圖樣式則依序載入。主教材由 `main.js` 組裝；名詞表使用獨立的 `glossary-page.js` 入口共用主題和導覽，不載入主教材互動模組。

## 功能模組

| 模組 | 範圍 |
|---|---|
| `core.js` | DOM/SVG 更新、主題、導覽、可取消動畫時間軸 |
| `required-elements.js` | feature 啟動的 DOM contract guard；缺少元素時輸出 feature 名稱與 selector |
| `features/devices.js`、`topologies.js` | Layer 1–3 設備與實體／邏輯拓樸、路由決策視覺化 |
| `features/switching.js`、`csma.js` | 電路／訊息／封包交換與 Ethernet 媒介存取 |
| `features/vlan.js`、`security.js` | VLAN／Trunk、VLAN Hopping、Broadcast Storm、STP 概念 |
| `features/frame-relay.js`、`frame-relay-diagram.js` | PVC、DLCI、Frame 欄位與互動狀態；SVG 產生邏輯獨立 |
| `features/mqtt.js` | MQTT 事件、封裝層次及教學 packet flow |
| `features/performance.js`、`evidence.js` | 效能實驗與設備觀測案例 |
| `features/review.js` | 跨章節情境測驗 |
| `pages/glossary.js` | 名詞搜尋、主題篩選、詞條呈現及學習路徑頁面索引 |

## 資料正規化

每個資料模組只負責一個相對穩定的教材領域：`devices`、`topologies`、`routes`、`switching`、`frame-relay`、`mqtt-events`、`mqtt-packets`、`evidence`、`review` 和 `glossary`。資料只存描述、欄位、情境和案例，不存 DOM 節點、動畫進度或選擇狀態。名詞表資料集中定義詞條和主教材索引，透過穩定 ID 及章節錨點連結，不在 HTML 重複維護定義。

`src/data/index.js` 提供集中匯出以供測試和跨領域工具使用；生產 feature 應直接匯入單一網域模組，避免載入不相關資料。共用或跨章節記錄請以穩定 `id` 連結，不複製同一筆事實到多處。合成 packet trace 與設備 counters 的示例性質須保持明確。

## 自動化測試

- `npm test`：使用 Node 內建 runner 驗證資料約束、DOM guard 與靜態資產連結。
- `npm run test:e2e`：使用 Playwright Chromium 驗證設備切換、Frame Relay 欄位與 PVC、動畫取消、MQTT packet walk，以及名詞表搜尋／分類／章節導覽。首次執行前安裝瀏覽器：`npx playwright install chromium`。
- `npm run check`：對應用、測試與設定檔執行 JavaScript 語法檢查。

Playwright 為開發期測試依賴；正式靜態網站仍只載入原生 HTML、CSS 與 ES Modules。

## 新增章節流程

1. 在 `src/data/` 建立獨立資料模組，使用 `deepFreeze()` 並定義穩定欄位。
2. 在 `src/js/features/` 建立 `init<Chapter>()`；只匯入必要資料及共用 primitive。
3. 在 `src/js/main.js` 以正確學習順序註冊初始化函式。
4. 在 `index.html` 加入章節內容和主要導覽連結，提供語意化標籤、鍵盤互動及適當 ARIA。
5. 於 `src/css/` 添加該功能樣式；按 cascade 次序在 `index.html` 明確載入。
6. 更新 README 學習路徑、資料完整性測試與本文件。
7. 執行 `npm run check`、`npm test`、`git diff --check`，並在桌機與行動版瀏覽器走一次互動流程。
