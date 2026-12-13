# Roblox 帳號一鍵估價網站

只輸入 Roblox username（或貼 profile 連結），完整檢測公開資料並估計帳號市場價值的網站。
零依賴：Vercel Serverless Functions（`api/`）＋靜態前端（`public/`），不需要資料庫、不需要 API key。

## 功能

- 一鍵估價：基本資料/精確帳齡、曾用名、頭像穿戴、好友/追蹤者、全部群組與擁有群組、自製遊戲、Outfits、線上狀態
- 收藏品全量逐件計價，Rolimons 第三方 value/demand/trend 逐件對應（標來源與時間），RAP 並列
- 公開庫存全分類（54 類）全量翻頁、飾品逐件查價；官方飾品售價 ×0.9、下架加 35% 溢價；UGC 0.1 低折算、遞減、封頂 4,000 R$
- 角色禮包 266 個官方禮包逐一檢查持有；Headless/Korblox 用第三方市場價，其餘原價 ×0.3 推估並標示；禮包部件不重複計價
- Game Pass：10 個熱門遊戲動態取得清單與官方價、逐一檢查持有（實測共檢查 71 個在售通行證），Blox Fruits 保值係數，其餘官方價 ×0.3 推估並標示
- 名字分析、帳齡/社群估值、風險調整、五種價格、六種模型、信心分數、32 項完整檢測清單
- 官方圖片全覆蓋（飾品/收藏品/禮包/Game Pass/群組/遊戲），缺圖備援 Rolimons 並標來源，飾品清單/圖格切換、點圖放大
- 批次估價＋CSV 匯出、快照儲存與差異比較、複製報告、列印/PDF、估價參數可調
- 補填欄位：Robux 餘額、信箱綁定、Premium、遊戲內物品/角色，即時重算
- 淺色/深色/跟隨系統切換，手機與桌機響應式

## 本機執行

需要 Node.js 18 以上，不用安裝任何套件：

```bash
node scripts/dev-server.mjs
# 開啟 http://localhost:3000
```

或 `npm run dev`。dev server 會同時服務靜態檔與 `api/` handlers，行為與 Vercel 相同。

## 部署到 Vercel（免費方案）

### 方法一：GitHub 匯入（推薦，之後更新自動部署）

1. 把這個專案推到你的 GitHub repo。
2. 到 [vercel.com](https://vercel.com) 登入（可用 GitHub 帳號），點 **Add New → Project**。
3. 選擇該 repo，Framework Preset 選 **Other**，Root Directory 保持 `./`，直接點 **Deploy**。
4. 部署完成會得到 `https://你的專案.vercel.app` 網址，任何人都能開。

### 方法二：Vercel CLI

```bash
npm i -g vercel
cd roblox-account-valuation-website
vercel        # 依提示登入與建立專案（預覽部署）
vercel --prod # 正式部署
```

### 免費方案注意事項

- Hobby 免費方案的 Serverless Function 執行時間與用量有上限；本專案已把抓取拆成 5 個 API 並行、加了快取與限流，一般查詢數秒完成。
- 庫存/禮包極多的帳號查詢較久（禮包檢查 266 個、飾品逐件查價），若遇到逾時，重新查詢通常會因快取變快。
- 流量很大時可能觸及免費額度，屆時再升級方案或加 CDN 快取即可。

## 自訂網域

1. Vercel 專案 → **Settings → Domains** → 輸入你的網域（例如 `valuation.example.com`）。
2. 依 Vercel 顯示的指示，到你的網域註冊商新增 DNS 紀錄（通常是 CNAME 指向 `cname.vercel-dns.com`，根網域用 A 紀錄）。
3. 等 DNS 生效後，Vercel 會自動簽發 HTTPS 憑證。

## 環境變數

不需要任何環境變數，也不需要 Roblox 帳號或 API key。所有資料來自公開 API：

- Roblox 官方公開 API（users / friends / groups / avatar / inventory / catalog / economy / games / thumbnails / presence / apis.roblox.com game-passes）
- Rolimons 公開物品價格 API（第三方）

## 與 Muse 版的差異

- 快照、估價參數、補填資料存在**使用者自己的瀏覽器**（localStorage），換裝置/瀏覽器不會同步，清瀏覽器資料會消失。
- 沒有伺服器端資料庫；API 快取是短時間記憶體快取（serverless 實例回收後失效），不影響正確性。

## 已知限制（工具內也會誠實標示）

- 徽章清單、好友名單：公開端點需授權，無法檢測。
- Robux 餘額、信箱綁定、Premium、遊戲內物品/角色/寵物：公開資料查不到，提供補填欄位。
- 私人伺服器、訂閱：無公開端點。
- 庫存未公開的帳號：收藏品/庫存/Game Pass 檢查會標示無法檢測，不會誤判。
- 角色禮包只有 Headless Horseman 與 Korblox Deathspeaker 有查證的第三方市場價，其餘為原價推估並逐件標示。
- 簡介：Roblox 公開端點目前無法取得。
- 估價僅供參考，實際成交價依市場與買賣雙方而定。本站與 Roblox Corporation 無關聯。

## 專案結構

```
api/        Serverless Functions（profile / collectibles / inventory / bundles / gamepasses）
lib/        共用抓取/快取/縮圖邏輯與查證過的官方禮包清單
public/     前端（index.html + app.js，零框架）
scripts/    本機 dev server
vercel.json Vercel 設定（函數逾時、安全標頭）
```
