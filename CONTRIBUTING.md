# 貢獻指南

本專案是以原生 HTML、CSS 與 ES Modules 製作的靜態教材，執行時不載入第三方套件，也不需要打包。請先閱讀 [`ARCHITECTURE.md`](ARCHITECTURE.md)、[`DESIGN.md`](DESIGN.md) 和 [`terminology.md`](terminology.md)，再依下列流程修改。

## 本機工作流程

需求環境：Node.js 22 以上。

```sh
npm run dev
npm run check
npm test
npx playwright install chromium
npm run test:e2e
```

提交前確認 `git diff --check` 通過。互動邏輯要補 Playwright 測試；`npm run test:e2e` 會啟動本機伺服器並驗證章節操作、Frame Relay 欄位與 PVC 切換、動畫取消、MQTT 步進及專業名詞表搜尋與索引。互動或樣式有改動時，仍檢查桌機、375 px 行動版、淺色／深色模式、鍵盤操作與 reduced-motion 狀態。

## 模組責任

- `index.html`：章節語意結構、頁面 metadata 與導覽順序；不放互動邏輯。
- `glossary.html`：名詞查詢與頁面索引的語意結構，不放互動邏輯。
- `src/js/main.js`：應用程式組裝與啟動順序。
- `src/js/core.js`：跨章節共用原語；新章節專用邏輯不要回填到這裡。
- `src/js/required-elements.js`：feature 啟動前檢查必要 DOM contract，缺少時顯示明確診斷。
- `src/js/features/<chapter>.js`：該章節的狀態、事件與呈現；只匯入所需資料及共用函式。
- `src/js/pages/glossary.js`：獨立名詞表頁面互動；搜尋與頁面索引呈現使用純 DOM API。
- `src/data/<domain>.js`：純教材資料，不讀取 DOM、不存放互動狀態。
- `src/css/`：樣式依基礎系統、工作台、封包流程、Frame Relay、主題覆寫分層；更新連結時保留既有 cascade 次序。
- `tests/`：資料形狀、DOM guard、跨章節連結及資產引用的自動檢查。
- `e2e/`：Chromium 瀏覽器互動與動畫行為測試。

## 教材與資料約定

1. 清楚區分 Frame、Packet、Segment、Application Data 與協定層次，說明設備每一跳能觀察及修改哪些欄位；用語遵守 [`terminology.md`](terminology.md)。
2. 教學 trace、IP、時間、計數器和效能數值要標為合成示例，不暗示真實 pcap、特定設備輸出或業者 SLA。
3. Frame Relay 內容保留 DLCI 的本地識別語義，以及 PVC／LMI、FECN／BECN、DE 的方向和用途差異。
4. 新的內容資料放在對應 `src/data/` 網域模組，維持穩定欄位名稱；新增資料後補上 `tests/data.test.js` 覆蓋。
5. DOM 文字以 `textContent` 建立；SVG 產生集中在 feature 的 render 函式，避免將使用者可控字串插入 markup。
6. 動畫使用 `createTimeline()` 可取消時間軸；切換案例或手動控制後，不得讓舊動畫覆寫目前狀態。
7. 新增章節時同步更新導覽、README 學習路徑、架構文件和 anchor 測試。
8. 外部來源補入 README 或頁面參考區；第三方素材須確認授權與署名條件。

## 授權

本專案原創教材內容以 CC BY-SA 4.0 分享。貢獻者須確認有權分享所提交的內容，並同意依相同授權分享；細節見 [`LICENSE`](LICENSE)。
