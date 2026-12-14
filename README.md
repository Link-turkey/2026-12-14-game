# 麵包島廚房 · Kitchen Island

一個單檔 Three.js 0.160.0 ES Module 的互動式黏土廚房場景。食譜概念取自 [Carol 自在生活](https://caroleasylife.blogspot.com/) 最近公開文章；食譜描述以短摘要呈現並連回原文。畫面角色、場景和 SVG 圖示皆為程式自製，未複製原站圖片或完整食譜步驟。

## 本機預覽

直接以瀏覽器開啟 index.html（Three.js 從 jsDelivr 載入）。統計 API 需要部署在 Vercel。

## 參訪紀錄設定

在 Vercel 專案加入兩個加密環境變數（Production、Preview、Development）：

- UPSTASH_REDIS_REST_URL
- UPSTASH_REDIS_REST_TOKEN

建立 Upstash Redis 資料庫後，從其 REST API 頁面複製 URL 與 Token。重新部署後，參訪紀錄會提供累計造訪、HyperLogLog 不重複訪客估算、平均停留秒數與近七日造訪量。匿名訪客識別碼為瀏覽器端隨機 UUID，僅以 Redis HyperLogLog 儲存；停留時間於頁面離開時以匿名累計值記錄。

## 操作

桌機拖曳旋轉、滾輪縮放；手機一指平移視角、雙指旋轉與縮放。點食物角色或食譜卡片可打開介紹及來源文章。

