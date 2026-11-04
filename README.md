![](https://i.imgur.com/spGbSYn.png)

# 六角學院 2025 體驗營最終任務 - 個人品牌網站

此專案為六角學院 2025 軟體工程師體驗營的最終任務之成品

- [線上部署連結](https://hex2025.worksbyaaron.com/)
- [設計稿](https://www.figma.com/design/bBHUp0TeM0yjAlkjtyxQJI/2025ver.-%E9%AB%94%E9%A9%97%E7%87%9F%E5%AD%B8%E7%94%9F%E8%A8%AD%E8%A8%88%E7%A8%BF?node-id=236-1107&p=f&t=Q7X8IgCc48uQGNU9-0)

## 使用技術

- [Nuxt 4.6.4](https://nuxt.com/)（Vue 加強版，對應 Vue 3.5.44）
- [Tailwind CSS 4.3.4](https://tailwindcss.com/)，透過官方 Vite 插件整合

## 快速開始

請使用 Node.js 22.22.2 以上的 22.x、24.15.0 以上的 24.x，或 26.x 以上版本；npm 至少需要 11.21.0，建議使用 npm 12.2.1。

```sh
npm install
npm run dev
```

開啟 `http://localhost:3000/`。

## 建置與驗證

```sh
npm run build
npm run preview
```

更新套件後執行：

```sh
npm ci
npm run check:format
npm run typecheck
npm run build
npm run test:e2e
npm outdated
npm audit
```

瀏覽器測試需要 Google Chrome；未安裝時先執行 `npx playwright install --with-deps chrome`。

## 維護注意事項

- 文章位於 `content/blog`。新增文章或頁面文字後請重新建置，讓字元納入本機字型子集；字型由網站自行提供。
- `allowScripts` 僅允許指定 esbuild 版本的安裝腳本，並停用 better-sqlite3 的安裝腳本。型別檢查透過 npm alias 使用 `@typescript/typescript6`。
- 2026/11/04 的套件稽核剩餘 7 項 low，均來自建置依賴的 [deepmerge 漏洞](https://github.com/advisories/GHSA-gcqx-w48m-w2h4)，當時尚無修補版。保留安全性 `overrides`，後續更新再稽核。
