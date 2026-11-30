# 貢獻指南

這是免建置的靜態教材，不需要 npm、framework 或第三方套件。修改請維持繁體中文、鍵盤可操作與桌機／手機版面完整。

## 檔案分工

- `index.html`：章節與語意化內容；互動元件須有可辨識標籤與適當 ARIA 狀態。
- `styles.css`：共用 token、元件樣式、淺色／深色主題與響應式規則。
- `data.js`：可被 UI 消費的設備、拓樸、封包、案例與題庫資料。
- `app.js`：互動狀態、SVG 產生、DOM 更新與動畫時間軸。

## 修改教材時

1. 把協定的「封裝格式、尋址欄位、轉送決策、觀測點」分清楚；不要把 Frame、Packet、Segment 或 Application Data 混為一談。
2. 註明示意數值、合成封包、版本差異及不能由單一 counters 推斷的事項。
3. Frame Relay 教材示意中，請保留 DLCI 的本地識別意義、PVC 狀態與 LMI、FECN／BECN 的方向差別，以及 DE 與重傳的差異。
4. 新的 DOM 內容以 `createElement`／`textContent` 建立；SVG 請集中在獨立 render function，資料來源限於專案固定資料。
5. 動畫使用可取消時間軸；切換案例或手動操作後，不應讓舊動畫覆寫新狀態。
6. 外部來源請補入 README 或頁面參考區。第三方素材若非本專案授權範圍，請明確標示其來源與授權。

## 修改後檢查

```powershell
node --check app.js
node --check data.js
git diff --check
```

以本機伺服器預覽後，至少檢查 375 px、768 px、1024 px 與寬螢幕：

- 桌機設備操作台呈現設備清單、插圖畫布與說明面板三區。
- Frame Relay PVC 選擇、Frame 傳送、FECN 壅塞狀態與 DE 標記互動一致。
- MQTT Packet Flow 表格更新目前階段，且清楚標示為合成教學 trace。
- 行動版導覽可展開／關閉；選單、主題切換與互動控制可用鍵盤操作。
- 淺色、深色與 `prefers-reduced-motion` 均可閱讀；不出現非預期水平頁面溢位。

## 授權

本專案自編教材內容以 CC BY-SA 4.0 分享；貢獻者提交前請確認其有權分享貢獻內容，並接受相同授權。署名與授權細節見 [`LICENSE`](LICENSE) 與 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。
