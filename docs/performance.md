# 效能驗證紀錄

2026/11/04，以正式建置的本機 Node server 比較套件更新後、效能修改前後的結果。專案使用 Nuxt 4.6.4、Vue 3.5.44、Tailwind CSS 4.3.4 與 Vite。

## 手機 Lighthouse

同一台 Windows 電腦、Chrome 與 Lighthouse 預設手機模擬節流。每頁各一次冷載入；這是本機實驗室數據，未代表正式站或真實訪客的 Core Web Vitals。原始數值與工具版本保存在 [performance-metrics.json](performance-metrics.json)。

| 頁面        | Performance 前→後 | LCP 前→後    | CLS 前→後 | TBT 前→後   |
| ----------- | ----------------- | ------------ | --------- | ----------- |
| `/`         | 43→97             | 6.65→2.41 秒 | 0.483→0   | 58.5→6.5 ms |
| `/blog`     | 40→98             | 6.09→2.19 秒 | 0.890→0   | 57.5→5.5 ms |
| `/blog/seo` | 38→97             | 6.32→2.19 秒 | 0.679→0   | 163→17.5 ms |

修改後三頁的 Accessibility、Best Practices、SEO 均為 100。此處的 LCP、CLS 與 TBT 均落在良好範圍；INP 需另收集真實互動數據，不能以 TBT 代替。

這台電腦已有 Noto Sans TC，修改前後都會重用本機字型，未產生字型下載。沒有安裝此字型的裝置，首次造訪會下載網站提供的子集，表現應另外量測。測試已逐一透過 `FontFace.load()` 解碼全部輸出字型檔，確保本機字型不會掩蓋檔案錯誤。

## 已完成的修改

- 首屏人物照與文章封面使用 eager loading、正確尺寸與載入優先級；手機主圖可選用現有高解析度來源。其他圖片保留 lazy loading，並補上尺寸與非同步解碼。
- Noto Sans TC 從鎖定版本的 Fontsource 套件取得，依全部文章、Vue 元件與頁面文字在本機產生 400、500、700、900 四種字重的子集。字元集合不會送到字型 API，字型授權一併保留。新增文字後重新建置即可納入新字元。
- 字型宣告保留在可快取的 CSS，採 `font-display: optional`；慢速連線若未及載入字型，本次瀏覽會沿用系統字型，避免晚到的字型改動版面。此策略的取捨見 [web.dev 字型指南](https://web.dev/learn/performance/optimize-web-fonts)。
- 首頁、部落格與 12 篇文章預渲染；靜態產物提供 Brotli／gzip。首頁 HTML 傳輸量從約 499 KB 降至約 8 KB，包含壓縮與移除內嵌字型宣告的效益。
- 帶雜湊的 Nuxt 資源採一年 immutable 快取；固定路徑圖片採一天快取與背景重新驗證，Nitro 與 Vercel 設定一致。
- 輪播改用 CSS 預留卡片寬度，避免 hydration 前為零寬；以 ResizeObserver 更新尺寸、限制鍵盤事件作用範圍，並使用真正的停用按鈕。
- 補上單一 main landmark、跳至主要內容連結、搜尋名稱、焦點樣式與減少動畫偏好；停用 JavaScript 時內容仍可讀。
- 文章頁直接使用當前文章資料顯示封面與 h1，省去重複查詢最新文章；不存在的文章回傳 404。文章 Markdown、YAML metadata、連結與圖片來源未修改。

首屏圖片的處理依循 [LCP 優化指引](https://web.dev/articles/optimize-lcp)。

## 驗證與剩餘限制

已執行乾淨安裝、正式建置、型別及格式檢查。Playwright 的 16 項測試涵蓋桌機／手機、全部頁面、搜尋與客戶端導覽、輪播、無 JavaScript、減少動畫、404、字型逐檔解碼及 360、640、768、1024、1280、1920px 版面。另以完整捲動截圖及 axe 檢查三種頁型。

Lighthouse 的 bfcache 項目回報 `Internal error / IgnoreEventAndEvict`，並標記為 `Not actionable`，目前沒有可據以修改的專案原因。共享 CSS 與第三方追蹤仍有少量建議；Google Tag Manager 的快取由 Google 管理，既有追蹤功能保留。

`npm outdated` 已無待更新項目。`npm audit` 剩下 7 項 low，根源均為尚無修補版的 [deepmerge 原型污染漏洞](https://github.com/advisories/GHSA-gcqx-w48m-w2h4)，位於 Nitro 建置依賴鏈；產出的 `.output/server/node_modules` 未包含 deepmerge。建置設定仍應只來自可信任來源，待上游修補後重新更新與稽核。
