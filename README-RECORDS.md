# 搜尋紀錄＋後台查看：設定教學

更新後，網站會記錄每一次估價搜尋，你可以在後台頁面查看紀錄與統計。

- 後台網址：<https://roblox-account-value-tw.vercel.app/admin.html>
- 記錄內容：被查 username、估價金額（合理市場價 NT$）、單一/批次、成功或失敗、時間、訪客國家、裝置與瀏覽器、來源網站。IP 只存雜湊值，**不存完整 IP**。
- 資料庫用 Supabase 免費方案，後端用 REST API 寫入，不需要改程式。
- **沒設定完成也沒關係**：估價網站照常運作，只是不會記錄；後台會顯示「尚未設定」。

設定總共五步，約 10 分鐘：① 建 Supabase 專案 → ② 執行建表 SQL → ③ 複製 URL 與 key → ④ 在 Vercel 填環境變數 → ⑤ 上傳更新檔並重新部署。

---

## 第一步：註冊 Supabase 並建立專案

1. 開 <https://supabase.com>，按 **Start your project**，用 GitHub 帳號登入（跟你上傳網站同一個 GitHub 就可以）。
2. 按 **New project**：
   - **Name**：隨意，例如 `roblox-valuation`
   - **Database Password**：自己設一組並記下來（之後很少用到，但不要弄丟）
   - **Region**：選離台灣近的，例如 `Northeast Asia (Tokyo)` 或 `Southeast Asia (Singapore)`
   - 方案選 **Free**
3. 按 **Create new project**，等它初始化完成（約 1–2 分鐘）。

## 第二步：執行建表 SQL

1. 左側選單點 **SQL Editor**，再按 **New query**。
2. 把下面整段 SQL 貼上，按右下角 **Run**：

```sql
create table if not exists public.search_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  username text not null,
  estimate_twd bigint,
  mode text not null default 'single',
  success boolean not null default true,
  country text,
  ip_hash text,
  device text,
  browser text,
  referer_host text
);

alter table public.search_logs enable row level security;

create index if not exists search_logs_created_at_idx
  on public.search_logs (created_at desc);
create index if not exists search_logs_username_idx
  on public.search_logs (username);
```

3. 看到 **Success. No rows returned** 就是建好了。

> 關於安全：上面開啟了 Row Level Security（RLS），而且**故意不建任何公開 policy**。這樣一般訪客完全讀不到、寫不進這張表；只有伺服器端用的 `service_role` key 能存取，而那把 key 只放在 Vercel 環境變數裡，不會出現在前端。

## 第三步：複製 Project URL 與 service_role key

1. 左側選單點 **Project Settings**（齒輪圖示）→ **API**。
2. 複製 **Project URL**，長得像 `https://xxxxxxxx.supabase.co`。
3. 在 **Project API keys** 區找到 **`service_role`** 那把 key，按顯示後複製。

> ⚠️ `service_role` key 權限很大，等同資料庫鑰匙。**不要**貼到 GitHub、不要傳給別人、不要放進前端程式。它只會填在下一步的 Vercel 環境變數裡。
> 另外有一把 `anon` key，這次用不到，不用複製。

## 第四步：在 Vercel 設定環境變數

1. 開你的 Vercel 專案：<https://vercel.com/lvroo/roblox-account-value-tw>
2. 上方點 **Settings** → 左側 **Environment Variables**。
3. 依序新增三個變數（Name 和 Value 分別填，Environment 選 **Production**，也可以同時勾 Preview）：

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | 第三步複製的 Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | 第三步複製的 `service_role` key |
| `ADMIN_PASSWORD` | 你自己想的後台密碼（建議至少 12 字，英數字混合） |

4. （可選）再加 `IP_HASH_SALT`，隨意一串亂碼，用來加強 IP 雜湊；不加也可以，程式會自動用其他伺服器密鑰當鹽。
5. 每個變數填完按 **Save**。

## 第五步：上傳更新檔並重新部署

1. 把更新 zip 解壓，裡面有 `api`、`public` 兩個資料夾和這份 `README-RECORDS.md`。
2. 到 GitHub repo <https://github.com/lvroo/roblox-account-valuation>，按 **Add file → Upload files**。
3. 把 `api`、`public` 資料夾和 `README-RECORDS.md` 一起拖進上傳區（拖資料夾本身，不要打開拖裡面的檔案），同名檔案會自動覆蓋。
4. 按 **Commit changes**。Vercel 會自動重新部署，約一分鐘。
   - 如果你先上傳了更新檔、之後才填環境變數：到 Vercel 專案 **Deployments** 頁，點最新一筆右邊的「…」→ **Redeploy**，讓新環境變數生效。

## 完成後怎麼用

1. 開你的網站隨便估價一個 username。
2. 開後台：<https://roblox-account-value-tw.vercel.app/admin.html>
3. 輸入你設定的 `ADMIN_PASSWORD` 登入，就能看到：
   - 今日搜尋數、總搜尋數、不重複被查 username、熱門被查 Top 10
   - 紀錄列表（時間、username、估價、模式、國家、裝置、瀏覽器、來源）
   - 關鍵字搜尋、日期篩選、分頁、匯出 CSV

---

## 隱私與資料保留

- 網站頁尾已加上隱私說明，告知訪客會記錄搜尋的 username、時間、國家與裝置，IP 只存雜湊值。
- 建議定期清理舊紀錄。在 Supabase **SQL Editor** 執行（例如只保留最近 180 天）：

```sql
delete from public.search_logs
where created_at < now() - interval '180 days';
```

- 想全部清空：

```sql
truncate table public.search_logs;
```

- 想單筆查看或刪除：Supabase 左側 **Table Editor** → `search_logs` 表。

## 常見問題

| 症狀 | 檢查 |
| --- | --- |
| 後台顯示「尚未設定」 | 環境變數名稱有沒有打錯（全大寫加底線）；填完後有沒有 Redeploy |
| 登入顯示密碼錯誤 | `ADMIN_PASSWORD` 的值是否就是你輸入的密碼；改密碼後要 Redeploy |
| 登入成功但沒有紀錄 | 先去網站估價一次再回後台重新整理；確認第二步 SQL 有執行成功、`SUPABASE_URL` 是 Project URL（不是資料庫連線字串） |
| 讀取紀錄失敗 | `service_role` key 有沒有複製完整（不要複製到 `anon` key）；Supabase 專案是否還在（免費專案長時間沒用可能被暫停，到 Supabase 後台按 Restore） |
| 估價網站壞掉 | 這次更新不改估價邏輯；未設定環境變數時記錄會自動跳過。先確認 `api`、`public` 資料夾有正確覆蓋上傳 |
