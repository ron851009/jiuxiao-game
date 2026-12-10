《九霄修仙錄》手機 PWA 上線包（基於終極版 v4）
================================================

內含檔案：
- index.html      主遊戲網頁（含手機直向最佳化與 PWA 掛載）
- manifest.json   PWA 應用程式設定檔（支援「加入主畫面」全螢幕開啟）
- sw.js           離線快取 Service Worker（連線優先更新、離線自動讀取快取）
- icon-192.png    桌面與瀏覽器圖示（192x192）
- icon-512.png    啟動畫面與高解析圖示（512x512）

部署方式：
1. 解壓縮後，將全部檔案原封不動上傳至 GitHub Pages、Netlify、Cloudflare Pages 或 Vercel。
2. 透過 HTTPS 網址開啟後，iOS Safari 可點「分享 → 加入主畫面」、Android Chrome 可點「安裝應用程式」全螢幕遊玩。
3. 遊戲存檔儲存在瀏覽器 localStorage，請保持正式網址固定，避免玩家存檔遺失。
4. 未來若更新遊戲，替換 index.html 並將 sw.js 第一行的 CACHE_NAME 版本號遞增（例如改為 jiuxiao-pwa-v5）即可讓玩家自動更新。
