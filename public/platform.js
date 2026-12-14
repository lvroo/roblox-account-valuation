'use strict';
/* v3.0 platform features. Loaded after app.js (classic script): reuses the
   globals $, $$, esc, fmt, nt, api, fetchAll, compute, nameAnalysis,
   plainUsername, snapshots, watchlist, authUser, current, myHistory,
   params, DISCORD_INVITE_URL.
   i18n scope (honest): tabs, hero, feature cards, guide title, dashboard,
   market / marketplace / profile tabs, the four new tools and main footer
   text are bilingual. The valuation result detail sections, batch /
   snapshots / params tabs and the full inventory guide steps remain
   Traditional Chinese for now. */
const I18N={
zh:{
 logo:'帳號一鍵估價',tab_single:'單一估價',tab_batch:'批次估價',tab_snapshots:'快照紀錄',tab_params:'估價參數',tab_tools:'更多工具',
 tab_market:'市場行情',tab_marketplace:'市集',tab_profile:'個人頁',
 hero_title:'輸入 username，一鍵完整估價',
 hero_sub:'只用公開資料：Roblox 官方 API ＋ Rolimons 第三方價格。檢測收藏品、飾品、角色禮包、Game Pass、庫存、社群與名字，逐項列出明細，抓不到的項目會明示原因，不會編數字。',
 search_ph:'Roblox username，或貼上 profile 連結',search_btn:'開始估價',hero_note:'只查公開資料，不需要密碼，也不會儲存密碼。',
 guide_tag:'估價前必看',guide_title:'估價不準？先把道具欄公開',
 feat1_t:'收藏品・飾品',feat1_p:'逐件查價、不抽樣<br>RAP / Rolimons value / 官方 vs UGC',
 feat2_t:'角色・通行證',feat2_p:'266 個禮包・全部持有 Game Pass<br>即時發現並查市場價',
 feat3_t:'帳號・社群',feat3_p:'帳齡 / 名字 / 群組 / 自製遊戲<br>54 分類庫存＋檢測清單',
 footer_changelog:'更新紀錄',footer_discord:'Discord 伺服器',
 footer_main:'估價僅供參考，實際成交價依市場與買賣雙方而定。本站與 Roblox Corporation 無關聯，Roblox 為其商標。資料來源：Roblox 官方公開 API、Rolimons（第三方）。',
 i18n_scope:'英文模式涵蓋介面與新功能；估價結果明細維持繁體中文。',
 dash_title:'市場儀表板',dash_robux:'Robux 行情',dash_coll:'收藏品中位 value',dash_gp:'熱門 Game Pass',dash_age:'老帳號價',
 dash_latest:'最新刊登',dash_no_listing:'市集尚無刊登，去市集看看或發布第一筆。',dash_view_market:'看全部刊登',
 src_date:'來源 {src}・查核 {date}',listing_not_sale:'刊登價非成交價，實際成交依市場而定。',
 market_title:'市場行情',market_sub:'第三方市場刊登價彙整，逐項標來源與查核日期。刊登價普遍高於成交價，僅供參考。',
 market_age_chart:'老帳號價值曲線（依建立年份，R$ 等值）',market_activity:'站內估價活躍走勢（每日平均估價）',
 market_activity_src:'本站估價紀錄',market_activity_none:'站內估價紀錄累積中，尚無足夠資料繪製走勢，不編造數字。',
 market_gp:'熱門 Game Pass 價格',market_toy:'toy code／禮品卡高價飾品',market_coll:'收藏品 Top RAP',
 col_game:'遊戲',col_name:'名稱',col_price_usd:'刊登價 US$',col_source:'來源',col_rap:'RAP',col_value:'Rolimons value',
 market_coll_meta:'收藏品指數：追蹤 {count} 件、{priced} 件有定價，中位 value {median} R$。',
 loading:'載入中…',load_fail:'資料載入失敗，請稍後再試。',no_data:'尚無資料',
 mp_title:'市集',mp_disclaimer_t:'重要提醒：',
 mp_disclaimer:'帳號買賣違反 Roblox 服務條款，帳號可能被找回或封禁。本站僅提供資訊媒合，不經手任何金流、不保證交易安全，也無法驗證賣家身分與帳號所有權。請自行評估風險，交易前務必確認信箱可換綁、道具欄公開核對資產。',
 mp_soon:'市集即將開放，站長設定中。',mp_listings:'帳號刊登',mp_wants:'買家需求牆',
 mp_search_ph:'搜尋標題或帳號',mp_max_ph:'最高價 NT$',mp_sort_new:'最新優先',mp_sort_asc:'價格低到高',mp_sort_desc:'價格高到低',
 mp_filter:'篩選',mp_seller:'賣家',mp_account:'帳號',mp_estimate:'實時估價',mp_est_loading:'實時估價計算中…',mp_est_fail:'無法估價',mp_est_auto:'系統自動計算，賣家不能改',mp_est_updated:'{time} 更新',mp_above:'高於估價 +{pct}%',mp_below:'低於估價 {pct}%',mp_fair:'接近估價 {pct}%',mp_inv_private:'道具欄未公開，可能低估',mp_est_notfound:'查無此帳號',mp_est_hint:'輸入帳號後自動實時估價',mp_est_partial:'部分資料逾時，估價可能偏低',mp_contact:'聯絡方式',mp_posted:'發布於',
 mp_no_listings:'目前沒有符合的刊登。',mp_no_wants:'目前沒有買家需求。',mp_budget:'預算',mp_buyer:'買家',
 mp_post_listing:'發布刊登',mp_post_want:'發布需求',mp_trade:'成交回報＋給賣家評分',
 f_account:'帳號 username',f_title:'標題',f_price:'售價 NT$',f_desc:'說明',f_contact:'聯絡方式（僅顯示文字）',
 f_budget:'預算 NT$',f_counterparty:'賣家 username',f_trade_price:'成交價 NT$',f_rating:'評分（1–5 星）',f_comment:'評語（選填）',
 mp_fill_current:'帶入目前估價帳號',mp_submit_listing:'發布刊登',mp_submit_want:'發布需求',mp_submit_trade:'送出成交回報',
 mp_need_login:'發布與回報需要先驗證你的 Roblox 帳號（不用密碼）。',mp_verify:'驗證我的帳號',
 mp_posted_ok:'已發布。',mp_trade_ok:'成交回報已送出，謝謝。',mp_fill_none:'先在「單一估價」估一個帳號，再帶入。',
 mp_required:'請填必填欄位，價格需大於 0。',mp_rep:'賣家信譽',mp_rep_none:'這位賣家尚無成交評分。',
 mp_rep_summary:'{count} 筆成交回報，平均 {avg} 星',mp_close:'關閉',
 prof_title:'個人頁',prof_need_login:'驗證你的 Roblox 帳號後，這裡會顯示你的刊登、需求、成交回報、追蹤清單與估價歷史（不用密碼）。',
 prof_my_listings:'我的刊登',prof_my_wants:'我的需求',prof_my_trades:'我的成交回報',prof_watch:'追蹤清單',prof_history:'估價歷史',
 prof_snapshots:'快照',prof_verified:'已驗證',prof_delete:'刪除',prof_del_confirm:'確定刪除這一筆？',
 prof_mine_soon:'市集資料庫設定中，刊登／需求／成交暫時無法讀取；追蹤、歷史與快照仍可看。',
 prof_no_history:'尚無估價歷史。',prof_last_price:'上次估價',col_time:'時間',col_account:'帳號',col_price:'合理市場價',
 cmp_t:'帳號比較',cmp_p:'輸入兩個 username，平行完整估價並排比較。',cmp_a:'帳號 A username',cmp_b:'帳號 B username',cmp_go:'開始比較',
 cmp_item:'項目',cmp_diff:'差異（A−B）',cmp_total:'合理市場價',cmp_coll:'收藏品',cmp_acc:'飾品（官方＋UGC）',cmp_bundle:'角色禮包',
 cmp_gp:'Game Pass',cmp_age:'帳齡',cmp_name:'名字價值',cmp_followers:'追蹤者',cmp_years:'{y} 年',cmp_note:'兩邊用同一組估價參數與補填設定計算。',
 wfl_t:'限量交易 W/F/L',wfl_p:'兩邊各一行一件：填 asset ID（查 Rolimons value/RAP）或「名稱:價值R$」。差異在 ±5% 內為 Fair。',
 wfl_mine:'我給出',wfl_theirs:'對方給出',wfl_go:'計算 W/F/L',wfl_total:'總值',wfl_diff:'差異',
 wfl_win:'Win（你賺）',wfl_fair:'Fair（公平）',wfl_lose:'Lose（你虧）',wfl_unknown:'查無價格，以 0 計',
 nv_t:'名字價值估價',nv_p:'一行一個名字，批次查可用性並估名字價值。',nv_go:'查詢名字',
 nv_name:'名字',nv_avail:'可用性',nv_yes:'可用',nv_no:'不可用',nv_cls:'分類',nv_value:'名字價值',nv_note:'可用性以 Roblox 公開介面即時查詢；價值依本站名字模型推估（未計改名次數）。',
 acq_t:'收購評估器',acq_p:'貼上賣家刊登文字，自動解析帳號、售價與關鍵資產，給合理價與建議出價。',acq_ph:'貼上刊登文字…',acq_go:'評估收購',
 acq_parsed:'解析結果',acq_reasonable:'合理價',acq_offer:'建議出價',acq_asking:'賣家售價',acq_unknown:'未解析到',
 acq_offer_logic:'建議出價＝合理價 ×0.8–0.9（取 ×0.85），且不超過賣家售價；售價已低於區間時直接以售價為準並提高警覺。',
 acq_risks:'風險提醒',acq_script:'議價話術（一鍵複製）',acq_copy:'複製話術',acq_copied:'已複製',
 acq_no_user:'解析不到 username，改依刊登關鍵字粗估；建議跟賣家要 username 完整估價再出價。',
 discord_copied:'Discord 分享文已複製',copy_fail:'自動複製失敗，請手動複製：',
 ld_detail:'查看詳情',ld_full:'完整估價',ld_copy:'複製刊登文',ld_share:'分享',ld_copied:'刊登文已複製',ld_age:'帳齡',ld_created:'建立於',ld_years:'{y} 年',ld_followers:'追蹤者',ld_friends:'好友',ld_verified:'已驗證徽章',ld_breakdown:'實時估價組成',ld_highlights:'主要資產亮點',ld_top_coll:'Top 收藏品',ld_total_rap:'收藏品總 RAP',ld_coll_count:'收藏品 {types} 種・{qty} 件',ld_notable_gp:'知名 Game Pass',ld_gp_count:'共 {n} 個計價 Game Pass',ld_bundles:'角色禮包',ld_bundle_count:'共 {n} 個禮包',ld_inv_public:'道具欄公開',ld_inv_private2:'道具欄未公開',ld_suggest:'建議售價區間',ld_quick:'快速成交',ld_fair2:'合理刊登',ld_opt:'樂觀',ld_rep_none2:'賣家尚無評價',ld_rep2:'賣家評價 {count} 筆・平均 {avg} 星',ld_prev_names:'曾用名 {n} 個',ld_risk:'風險調整 {pct}%',ld_loading_detail:'帳號資料載入中…',ld_ago_min:'{n} 分鐘前',ld_ago_hr:'{n} 小時前',ld_ago_day:'{n} 天前',ld_just:'剛剛',ld_official_count:'官方飾品 {n} 件',ld_ugc_count:'UGC 飾品 {n} 件',
 mp_count:'共 {n} 筆刊登',mp_wants_count:'共 {n} 筆需求',mp_clear:'清除篩選',mp_retry:'重試',
 mp_empty_t:'目前沒有符合的刊登',mp_empty_p:'換個關鍵字或放寬最高價試試；也可以發布第一筆刊登，讓買家找到你。',
 mp_want_empty_t:'目前沒有買家需求',mp_want_empty_p:'發布你的需求，寫清楚想要的帳號條件與預算，賣家會主動聯繫。',
 mp_post_first:'發布刊登',mp_optional:'選填（可不填）',mp_more_actions:'發布需求／成交回報',mp_suggest:'建議售價區間',mp_suggest_p:'依本站估價：快速成交約 {lo}、合理刊登約 {mid}、樂觀約 {hi}。點金額直接帶入售價。',
 mp_preview:'刊登預覽',mp_preview_p:'買家在市集會看到的樣子，發布前先確認。',mp_draft:'草稿已自動儲存',
 f_required:'必填',copy_result:'複製結果',hist_recent:'最近查詢',hist_clear:'清除',
 prof_empty_listings:'你還沒有刊登。去市集發布第一筆，買家就能搜尋到你。',prof_empty_wants:'你還沒有發布需求。',
 prof_empty_watch:'追蹤清單是空的。到更多工具加入帳號，就能比對價格漲跌。',prof_goto_market:'去市集',prof_goto_tools:'去更多工具',
 market_guide_t:'價格怎麼看？來源說明',market_guide:'本頁價格來自第三方交易平台公開刊登（Eldorado、G2G、PlayerAuctions、U7BUY、ZeusX 等），逐項標來源與查核日期。刊登價普遍高於成交價，異常灌水與盜號低價已用中位數過濾；老帳號曲線依建立年份的空帳號市場行情，2014 年後為推估。站內活躍走勢只用本站真實估價紀錄，資料不足時不繪製、不編造。',
 mp_guide_t:'市集怎麼用？交易前必讀',mp_guide:'步驟：驗證帳號 → 發布刊登（可一鍵帶入目前估價與建議售價）→ 買家用你留的聯絡方式找你 → 成交後回報並給賣家評分。買家可先查賣家信譽、再用交易安全檢查核對帳號。注意：本站不經手金流、無法驗證所有權；不要先匯款給陌生人，確認信箱可換綁、道具欄公開核對資產再交易。',
 prof_guide_t:'個人頁說明',prof_guide:'這裡集中你的刊登、需求、成交回報、追蹤清單、估價歷史與快照。刊登與需求可隨時刪除；追蹤與快照驗證後同步雲端，換裝置也看得到。',
 working:'處理中…',error_prefix:'錯誤：',
},
en:{
 logo:'Account Valuation',tab_single:'Single',tab_batch:'Batch',tab_snapshots:'Snapshots',tab_params:'Parameters',tab_tools:'More Tools',
 tab_market:'Market',tab_marketplace:'Marketplace',tab_profile:'Profile',
 hero_title:'Enter a username, get a full valuation',
 hero_sub:'Public data only: Roblox official API + Rolimons third-party prices. Collectibles, accessories, bundles, Game Passes, inventory, social and name are itemized; anything unavailable is stated, never invented.',
 search_ph:'Roblox username, or paste a profile link',search_btn:'Value account',hero_note:'Public data only. No password needed, none stored.',
 guide_tag:'Read first',guide_title:'Valuation too low? Make your inventory public',
 feat1_t:'Collectibles & accessories',feat1_p:'Every item priced, no sampling<br>RAP / Rolimons value / official vs UGC',
 feat2_t:'Bundles & passes',feat2_p:'266 bundles, all owned Game Passes<br>checked with market prices',
 feat3_t:'Account & social',feat3_p:'Age / name / groups / created games<br>54 inventory categories + checklist',
 footer_changelog:'Changelog',footer_discord:'Discord server',
 footer_main:'Valuations are estimates; actual prices depend on the market. Not affiliated with Roblox Corporation; Roblox is its trademark. Sources: Roblox public API, Rolimons (third party).',
 i18n_scope:'English covers the interface and new features; valuation result details remain in Traditional Chinese.',
 dash_title:'Market dashboard',dash_robux:'Robux rate',dash_coll:'Collectible median value',dash_gp:'Popular Game Pass',dash_age:'Old account price',
 dash_latest:'Latest listings',dash_no_listing:'No marketplace listings yet.',dash_view_market:'View all listings',
 src_date:'Source {src} · checked {date}',listing_not_sale:'Listing prices, not sold prices.',
 market_title:'Market',market_sub:'Third-party listing prices with sources and check dates. Listing prices are usually above sold prices.',
 market_age_chart:'Old-account value by creation year (R$ equivalent)',market_activity:'Site valuation activity (daily average estimate)',
 market_activity_src:'this site\'s valuation records',market_activity_none:'Not enough site valuation history yet to draw a trend; no numbers are invented.',
 market_gp:'Popular Game Pass prices',market_toy:'Top toy code / gift-card items',market_coll:'Collectibles by RAP',
 col_game:'Game',col_name:'Name',col_price_usd:'Listing US$',col_source:'Source',col_rap:'RAP',col_value:'Rolimons value',
 market_coll_meta:'Collectible index: {count} tracked, {priced} priced, median value {median} R$.',
 loading:'Loading…',load_fail:'Failed to load. Please retry later.',no_data:'No data yet',
 mp_title:'Marketplace',mp_disclaimer_t:'Important: ',
 mp_disclaimer:'Buying or selling accounts violates the Roblox Terms of Service; accounts may be recovered or banned. This site only lists information: it never handles payments, does not guarantee transaction safety, and cannot verify seller identity or ownership. Assess the risk yourself; before trading, confirm the email can be changed and the inventory is public so assets can be checked.',
 mp_soon:'Marketplace opening soon — the owner is still setting it up.',mp_listings:'Account listings',mp_wants:'Buyer requests',
 mp_search_ph:'Search title or account',mp_max_ph:'Max price NT$',mp_sort_new:'Newest first',mp_sort_asc:'Price low to high',mp_sort_desc:'Price high to low',
 mp_filter:'Filter',mp_seller:'Seller',mp_account:'Account',mp_estimate:'Live estimate',mp_est_loading:'Calculating live estimate…',mp_est_fail:'Cannot value',mp_est_auto:'Calculated by the system; sellers cannot edit it',mp_est_updated:'updated {time}',mp_above:'{pct}% above estimate',mp_below:'{pct}% vs estimate',mp_fair:'Near estimate {pct}%',mp_inv_private:'Inventory private; may be undervalued',mp_est_notfound:'Account not found',mp_est_hint:'Live estimate appears after entering the account',mp_est_partial:'Some data timed out; estimate may be low',mp_contact:'Contact',mp_posted:'Posted',
 mp_no_listings:'No matching listings.',mp_no_wants:'No buyer requests yet.',mp_budget:'Budget',mp_buyer:'Buyer',
 mp_post_listing:'Post a listing',mp_post_want:'Post a request',mp_trade:'Report a trade + rate seller',
 f_account:'Account username',f_title:'Title',f_price:'Price NT$',f_desc:'Description',f_contact:'Contact (shown as plain text)',
 f_budget:'Budget NT$',f_counterparty:'Seller username',f_trade_price:'Sold price NT$',f_rating:'Rating (1–5 stars)',f_comment:'Comment (optional)',
 mp_fill_current:'Use current valuation',mp_submit_listing:'Post listing',mp_submit_want:'Post request',mp_submit_trade:'Submit trade report',
 mp_need_login:'Posting and reporting require verifying your Roblox account (no password).',mp_verify:'Verify my account',
 mp_posted_ok:'Posted.',mp_trade_ok:'Trade report submitted. Thank you.',mp_fill_none:'Value an account in Single first, then fill it in.',
 mp_required:'Fill required fields; price must be above 0.',mp_rep:'Seller reputation',mp_rep_none:'No trade ratings for this seller yet.',
 mp_rep_summary:'{count} trade reports, average {avg} stars',mp_close:'Close',
 prof_title:'Profile',prof_need_login:'Verify your Roblox account to see your listings, requests, trade reports, watchlist and valuation history here (no password).',
 prof_my_listings:'My listings',prof_my_wants:'My requests',prof_my_trades:'My trade reports',prof_watch:'Watchlist',prof_history:'Valuation history',
 prof_snapshots:'Snapshots',prof_verified:'Verified',prof_delete:'Delete',prof_del_confirm:'Delete this entry?',
 prof_mine_soon:'Marketplace database is being set up; listings/requests/trades are unavailable for now. Watchlist, history and snapshots still work.',
 prof_no_history:'No valuation history yet.',prof_last_price:'Last estimate',col_time:'Time',col_account:'Account',col_price:'Fair market price',
 cmp_t:'Account comparison',cmp_p:'Enter two usernames for parallel full valuations side by side.',cmp_a:'Account A username',cmp_b:'Account B username',cmp_go:'Compare',
 cmp_item:'Item',cmp_diff:'Difference (A−B)',cmp_total:'Fair market price',cmp_coll:'Collectibles',cmp_acc:'Accessories (official + UGC)',cmp_bundle:'Bundles',
 cmp_gp:'Game Passes',cmp_age:'Account age',cmp_name:'Name value',cmp_followers:'Followers',cmp_years:'{y} years',cmp_note:'Both sides use the same parameters and supplement settings.',
 wfl_t:'Limited trade W/F/L',wfl_p:'One item per line on each side: an asset ID (Rolimons value/RAP lookup) or "Name:valueR$". Within ±5% is Fair.',
 wfl_mine:'You give',wfl_theirs:'They give',wfl_go:'Calculate W/F/L',wfl_total:'Total',wfl_diff:'Difference',
 wfl_win:'Win',wfl_fair:'Fair',wfl_lose:'Lose',wfl_unknown:'No price found, counted as 0',
 nv_t:'Name value estimator',nv_p:'One name per line: batch availability check plus name value estimate.',nv_go:'Check names',
 nv_name:'Name',nv_avail:'Availability',nv_yes:'Available',nv_no:'Taken',nv_cls:'Class',nv_value:'Name value',nv_note:'Availability via the Roblox public interface; value from the site name model (rename count not included).',
 acq_t:'Acquisition evaluator',acq_p:'Paste a seller listing to parse the account, asking price and key assets, with a fair price and suggested offer.',acq_ph:'Paste listing text…',acq_go:'Evaluate',
 acq_parsed:'Parsed',acq_reasonable:'Fair price',acq_offer:'Suggested offer',acq_asking:'Asking price',acq_unknown:'not parsed',
 acq_offer_logic:'Suggested offer = fair price ×0.8–0.9 (×0.85 used), capped at the asking price; if asking is already below the range, use asking and be extra careful.',
 acq_risks:'Risk reminders',acq_script:'Negotiation script (one-click copy)',acq_copy:'Copy script',acq_copied:'Copied',
 acq_no_user:'No username parsed; rough estimate from listing keywords. Ask the seller for the username and run a full valuation before offering.',
 discord_copied:'Discord share text copied',copy_fail:'Auto-copy failed; copy manually:',
 ld_detail:'Details',ld_full:'Full valuation',ld_copy:'Copy listing',ld_share:'Share',ld_copied:'Listing copied',ld_age:'Account age',ld_created:'Created',ld_years:'{y} years',ld_followers:'Followers',ld_friends:'Friends',ld_verified:'Verified badge',ld_breakdown:'Live estimate breakdown',ld_highlights:'Key assets',ld_top_coll:'Top collectibles',ld_total_rap:'Total collectible RAP',ld_coll_count:'{types} collectible types · {qty} items',ld_notable_gp:'Notable Game Passes',ld_gp_count:'{n} priced Game Passes',ld_bundles:'Bundles',ld_bundle_count:'{n} bundles',ld_inv_public:'Inventory public',ld_inv_private2:'Inventory private',ld_suggest:'Suggested price range',ld_quick:'Quick sale',ld_fair2:'Fair listing',ld_opt:'Optimistic',ld_rep_none2:'No seller ratings yet',ld_rep2:'Seller: {count} ratings · avg {avg} stars',ld_prev_names:'{n} previous names',ld_risk:'Risk adjustment {pct}%',ld_loading_detail:'Loading account data…',ld_ago_min:'{n} min ago',ld_ago_hr:'{n} hr ago',ld_ago_day:'{n} days ago',ld_just:'Just now',ld_official_count:'{n} official accessories',ld_ugc_count:'{n} UGC accessories',
 mp_count:'{n} listings',mp_wants_count:'{n} requests',mp_clear:'Clear filters',mp_retry:'Retry',
 mp_empty_t:'No matching listings',mp_empty_p:'Try another keyword or raise the max price — or post the first listing.',
 mp_want_empty_t:'No buyer requests yet',mp_want_empty_p:'Post what you want and your budget so sellers can contact you.',
 mp_post_first:'Post a listing',mp_optional:'Optional',mp_more_actions:'Post a request / report a trade',mp_suggest:'Suggested price range',mp_suggest_p:'From the site estimate: quick sale ~{lo}, fair listing ~{mid}, optimistic ~{hi}. Tap an amount to use it.',
 mp_preview:'Listing preview',mp_preview_p:'How buyers will see it. Check before posting.',mp_draft:'Draft auto-saved',
 f_required:'required',copy_result:'Copy result',hist_recent:'Recent',hist_clear:'Clear',
 prof_empty_listings:'No listings yet. Post your first one in the Marketplace.',prof_empty_wants:'No requests yet.',
 prof_empty_watch:'Watchlist is empty. Add accounts in More Tools to track price changes.',prof_goto_market:'Marketplace',prof_goto_tools:'More Tools',
 market_guide_t:'How to read these prices',market_guide:'Prices come from public third-party marketplace listings (Eldorado, G2G, PlayerAuctions, U7BUY, ZeusX) with source and check date per item. Listing prices are usually above sold prices; outliers are filtered by medians. The old-account curve is empty-account market pricing by creation year (estimated after 2014). Site activity uses only real valuation records; nothing is invented.',
 mp_guide_t:'How the marketplace works',mp_guide:'Verify your account, post a listing (one-click fill from your valuation with a suggested price), buyers contact you directly, then report the trade and rate the seller. Buyers: check seller reputation and run the safety check first. This site never handles payments and cannot verify ownership; never pay strangers upfront, and confirm email changeability and public inventory before trading.',
 prof_guide_t:'About this page',prof_guide:'Your listings, requests, trade reports, watchlist, valuation history and snapshots in one place. Listings and requests can be deleted anytime; watchlist and snapshots sync to the cloud after verification.',
 working:'Working…',error_prefix:'Error: ',
}};
let rvLang=localStorage.getItem('rv_lang')==='en'?'en':'zh';
const t=k=>(I18N[rvLang]&&I18N[rvLang][k])||I18N.zh[k]||k;
const tf=(k,vars)=>{let s=t(k);for(const [a,b] of Object.entries(vars||{}))s=s.split('{'+a+'}').join(String(b));return s;};
function applyI18n(){
  document.documentElement.lang=rvLang==='en'?'en':'zh-Hant';
  $$('[data-i18n]').forEach(el=>{const v=t(el.dataset.i18n);if(v.includes('<'))el.innerHTML=v;else el.textContent=v;});
  $$('[data-i18n-ph]').forEach(el=>{el.placeholder=t(el.dataset.i18nPh);});
  const sel=$('#langSel');if(sel)sel.value=rvLang;
  const scope=$('#i18nScope');if(scope)scope.hidden=rvLang!=='en';
}
/* ---- fetch helpers: 5-minute cache for market/listings ---- */
const rvCache=new Map();
async function fetchJson(url,opts){
  const r=await fetch(url,{signal:AbortSignal.timeout(45000),...opts});const j=await r.json().catch(()=>({}));
  return{status:r.status,ok:r.ok,json:j};
}
async function cachedGet(url,ttlMs){
  const hit=rvCache.get(url);
  if(hit&&Date.now()-hit.at<(ttlMs||300000))return hit.res;
  const res=await fetchJson(url);
  if(res.ok||res.json?.configured===false)rvCache.set(url,{at:Date.now(),res});
  return res;
}
function clearCache(prefix){for(const k of[...rvCache.keys()])if(!prefix||k.includes(prefix))rvCache.delete(k);}
const usd=n=>n==null||isNaN(n)?'—':'US$'+Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const dateOnly=s=>s?String(s).slice(0,10):'—';
function robuxText(robux){
  if(robux==null)return'—';
  if(typeof robux==='number')return'NT$'+robux;
  if(typeof robux==='string')return robux;
  const o=robux;
  if(o.ntPerRobux!=null)return'NT$'+o.ntPerRobux+' / R$';
  if(o.rateNT!=null)return'NT$'+o.rateNT+' / R$';
  if(o.perRobuxNT!=null)return'NT$'+o.perRobuxNT+' / R$';
  if(o.eldoradoMedian!=null)return'US$'+o.eldoradoMedian+' / 1,000 R$';
  if(o.usdPer1000!=null)return'US$'+o.usdPer1000+' / 1,000 R$';
  if(o.usd!=null)return usd(o.usd);
  if(o.price!=null)return String(o.price);
  if(o.label)return String(o.label);
  return'—';
}
function sourceText(market){
  const s=market?.sources;
  if(Array.isArray(s))return s.join('、');
  if(typeof s==='string')return s;
  if(s&&typeof s==='object')return Object.values(s).join('、');
  return market?.robux?.source||'—';
}
function indexCards(market){
  const gp=(market.gamepasses||[])[0];
  const ages=[...(market.ageSeries||[])].sort((a,b)=>a.year-b.year);
  const old=ages[0];
  const ci=market.collectibleIndex;
  const src=sourceText(market),date=dateOnly(market.checkedAt);
  const card=(label,value,sub)=>`<div class="idxcard"><div class="ilabel">${esc(label)}</div><div class="ivalue">${esc(value)}</div><div class="isub">${sub}</div></div>`;
  return`<div class="dashgrid">
   ${card(t('dash_robux'),robuxText(market.robux),esc(tf('src_date',{src:market.robux?.source||src,date})))}
   ${card(t('dash_coll'),ci?fmt(ci.medianValue)+' R$':'—',ci?esc(tf('market_coll_meta',{count:fmt(ci.count),priced:fmt(ci.pricedCount),median:fmt(ci.medianValue)}))+'<br>'+esc(tf('src_date',{src,date})):esc(t('no_data')))}
   ${card(t('dash_gp'),gp?usd(gp.usd):'—',gp?esc(gp.game+'・'+gp.name)+'<br>'+esc(tf('src_date',{src:gp.source||src,date})):esc(t('no_data')))}
   ${card(t('dash_age'),old?fmt(old.valueR)+' R$':'—',old?esc(old.year+'')+'<br>'+esc(tf('src_date',{src,date})):esc(t('no_data')))}
  </div><p class="srcnote">${esc(t('listing_not_sale'))}${market.note?' '+esc(market.note):''}</p>`;
}
/* ---- home dashboard ---- */
let dashMarket=null,dashListings=null;
function renderDashboard(){
  const el=$('#dashboard'),le=$('#dashListings');if(!el)return;
  if(dashMarket)el.innerHTML=`<div class="dashwrap"><h3>${esc(t('dash_title'))}</h3>${indexCards(dashMarket)}</div>`;
  else el.innerHTML='';
  if(!le)return;
  if(!dashListings||dashListings.configured===false){le.innerHTML='';return;}
  const items=(dashListings.listings||[]).slice(0,5);
  le.innerHTML=`<div class="card" style="max-width:920px;margin:18px auto 8px"><h3 style="margin-top:0">${esc(t('dash_latest'))}</h3>${
    items.length?`<div class="listinggrid">${items.map(l=>listingCard(l)).join('')}</div>`
    :`<p class="small muted">${esc(t('dash_no_listing'))}</p>`}
    <div class="controls"><button class="btn ghost small" data-goto-tab="marketplace" type="button">${esc(t('dash_view_market'))}</button></div></div>`;
  fillEstimates(le);
}
async function loadDashboard(){
  const [m,l]=await Promise.allSettled([
    cachedGet('/api/admin-records?action=market'),
    cachedGet('/api/admin-records?action=listings&sort=new')]);
  if(m.status==='fulfilled'&&m.value.ok)dashMarket=m.value.json;
  if(l.status==='fulfilled'&&l.value.ok)dashListings=l.value.json;
  renderDashboard();
}
/* ---- market tab ---- */
let marketData=null,marketLoaded=false;
function drawChart(cv,points,fmtY){
  if(!cv||!points.length)return;
  const dpr=window.devicePixelRatio||1,W=cv.clientWidth||640,H=cv.clientHeight||230;
  cv.width=W*dpr;cv.height=H*dpr;
  const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  const dark=document.documentElement.dataset.theme==='dark';
  const vals=points.map(p=>p.y),min=Math.min(...vals),max=Math.max(...vals),pad=(max-min)*0.15||max*0.05||1;
  const X=i=>points.length===1?W/2:56+i*(W-96)/(points.length-1);
  const Y=v=>H-34-(v-(min-pad))/((max+pad)-(min-pad))*(H-64);
  ctx.strokeStyle=dark?'#2c405a':'#ccd7e3';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(56,14);ctx.lineTo(56,H-34);ctx.lineTo(W-24,H-34);ctx.stroke();
  ctx.strokeStyle=dark?'#8fc0e8':'#1d5c99';ctx.lineWidth=2.5;ctx.beginPath();
  points.forEach((p,i)=>i?ctx.lineTo(X(i),Y(p.y)):ctx.moveTo(X(i),Y(p.y)));ctx.stroke();
  ctx.fillStyle=dark?'#9fb0c3':'#647386';ctx.font='12px system-ui';
  ctx.fillText(fmtY(max),4,Y(max)+4);ctx.fillText(fmtY(min),4,Y(min)+4);
  ctx.fillText(String(points[0].x),48,H-12);
  const last=String(points[points.length-1].x);
  ctx.fillText(last,Math.max(56,W-24-ctx.measureText(last).width),H-12);
  ctx.fillStyle=dark?'#e9eff6':'#17222e';
  points.forEach((p,i)=>{ctx.beginPath();ctx.arc(X(i),Y(p.y),3.5,0,7);ctx.fill();});
}
function renderMarket(){
  const el=$('#marketRoot');if(!el)return;
  if(!marketData){el.innerHTML=`<div class="card"><h2>${esc(t('market_title'))}</h2>${skeletonHtml(4)}</div>`;return;}
  const m=marketData,src=sourceText(m),date=dateOnly(m.checkedAt);
  const gpRows=(m.gamepasses||[]).map(g=>`<tr><td>${esc(g.game)}</td><td>${esc(g.name)}</td><td class="num">${usd(g.usd)}</td><td class="small">${esc(g.source||src)}</td></tr>`);
  const toyRows=(m.topToycode||[]).map(g=>`<tr><td>${esc(g.name)}</td><td class="num">${usd(g.usd)}</td><td class="small">${esc(g.source||src)}</td></tr>`);
  const collRows=(m.collectibleIndex?.topRap||[]).map(g=>`<tr><td>${esc(g.name)}</td><td class="num">${fmt(g.rap)}</td><td class="num">${g.value?fmt(g.value):'—'}</td></tr>`);
  el.innerHTML=`<div class="card"><h2>${esc(t('market_title'))}</h2><p class="muted">${esc(t('market_sub'))}</p>
   <p class="small muted">${esc(tf('src_date',{src,date}))}</p>${indexCards(m)}<details class="guide"><summary>${esc(t('market_guide_t'))}</summary><div class="small"><p>${esc(t('market_guide'))}</p></div></details></div>
  <div class="grid g2">
   <div class="card"><h3>${esc(t('market_age_chart'))}</h3>${(m.ageSeries||[]).length?'<div class="chartwrap"><canvas class="pchart" id="ageChart"></canvas></div>':`<p class="muted">${esc(t('no_data'))}</p>`}
    <p class="srcnote">${esc(tf('src_date',{src,date}))}・${esc(t('listing_not_sale'))}</p></div>
   <div class="card"><h3>${esc(t('market_activity'))}</h3>${(m.activitySeries||[]).length?'<div class="chartwrap"><canvas class="pchart" id="actChart"></canvas></div>':`<p class="muted">${esc(t('market_activity_none'))}</p>`}
    <p class="srcnote">${esc(tf('src_date',{src:t('market_activity_src'),date}))}</p></div>
  </div>
  <div class="grid g2">
   <div class="card"><h3>${esc(t('market_gp'))}</h3>${gpRows.length?table([t('col_game'),t('col_name'),t('col_price_usd'),t('col_source')],gpRows):`<p class="muted">${esc(t('no_data'))}</p>`}
    <p class="srcnote">${esc(date)}・${esc(t('listing_not_sale'))}</p></div>
   <div class="card"><h3>${esc(t('market_toy'))}</h3>${toyRows.length?table([t('col_name'),t('col_price_usd'),t('col_source')],toyRows):`<p class="muted">${esc(t('no_data'))}</p>`}
    <p class="srcnote">${esc(date)}・${esc(t('listing_not_sale'))}</p></div>
  </div>
  <div class="card"><h3>${esc(t('market_coll'))}</h3>${collRows.length?table([t('col_name'),t('col_rap'),t('col_value')],collRows):`<p class="muted">${esc(t('no_data'))}</p>`}
   <p class="srcnote">${esc(tf('src_date',{src,date}))}</p></div>`;
  requestAnimationFrame(()=>{
    drawChart($('#ageChart'),[...(m.ageSeries||[])].sort((a,b)=>a.year-b.year).map(p=>({x:p.year,y:p.valueR})),v=>fmt(v));
    drawChart($('#actChart'),(m.activitySeries||[]).map(p=>({x:String(p.date).slice(5),y:p.avgEstimate})),v=>nt(v));
  });
}
async function loadMarket(){
  renderMarket();
  try{
    const res=await cachedGet('/api/admin-records?action=market');
    if(!res.ok)throw new Error(res.json?.error||('HTTP '+res.status));
    marketData=res.json;marketLoaded=true;renderMarket();
  }catch(e){const el=$('#marketRoot');if(el){el.innerHTML=`<div class="card"><h2>${esc(t('market_title'))}</h2>${errorHtml(t('load_fail'))}</div>`;const r=el.querySelector('[data-retry]');if(r)r.onclick=()=>{marketLoaded=false;loadMarket();};}}
}
/* ---- marketplace ---- */
const mp={loaded:false,listings:null,wants:null,configured:true,q:'',maxPrice:'',sort:'new',sellerPanel:null,msg:''};
function captureForm(rootId){
  const vals={};const root=$(rootId);if(!root)return vals;
  root.querySelectorAll('input,textarea,select').forEach(el=>{if(el.id)vals[el.id]=el.value;});
  return vals;
}
function restoreForm(rootId,vals){
  const root=$(rootId);if(!root)return;
  for(const[id,v]of Object.entries(vals||{})){const el=root.querySelector('#'+CSS.escape(id));if(el)el.value=v;}
}
function loginHintHtml(){
  if(authUser)return'';
  return`<div class="loginnotice" style="margin:14px 0">${esc(t('mp_need_login'))} <button class="btn small" type="button" data-verify>${esc(t('mp_verify'))}</button></div>`;
}
/* v3.2 實時估價：本站估價一律即時重算（伺服器 8 分鐘短快取），
   不顯示刊登存的舊值、賣家不能手填。列表先骨架，算好再填入。 */
function estTimeText(iso){
  if(!iso)return'';
  const d=new Date(iso);if(isNaN(d))return'';
  return tf('mp_est_updated',{time:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')});
}
function estimateHtml(est,price){
  if(!est||!est.ok||est.estimateTwd==null){
    const why=est&&est.reason==='not_found'?'（'+esc(t('mp_est_notfound'))+'）':'';
    return`<span class="badge warn">${esc(t('mp_est_fail'))}${why}</span>`;
  }
  let diff='';
  if(price>0&&est.estimateTwd>0){
    const pct=Math.round((price/est.estimateTwd-1)*100);
    const signed=(pct>0?'+':'')+pct;
    if(pct>10)diff=` <span class="badge bad">${esc(tf('mp_above',{pct}))}</span>`;
    else if(pct<-10)diff=` <span class="badge good">${esc(tf('mp_below',{pct:Math.abs(pct)}))}</span>`;
    else diff=` <span class="badge warn">${esc(tf('mp_fair',{pct:signed}))}</span>`;
  }
  const priv=est.inventoryPublic===false?` <span class="badge warn">${esc(t('mp_inv_private'))}</span>`:'';
  const part=est.partial?` <span class="badge warn">${esc(t('mp_est_partial'))}</span>`:'';
  return`${esc(t('mp_estimate'))} <b>${nt(est.estimateTwd)}</b> <span class="muted">・${esc(estTimeText(est.estimatedAt))}</span>${diff}${priv}${part}`;
}
const estStore=new Map(); // lower username -> estimate detail (v3.3)
function estSlotHtml(l){
  const stored=l._est||(l.account_username?estStore.get(l.account_username.toLowerCase()):null);
  if(stored)return`<span class="estslot">${estimateHtml(stored,Number(l.price_twd)||0)}</span>`;
  if(!l.account_username)return'';
  return`<span class="estslot" data-est-for="${esc(l.account_username)}" data-est-price="${Number(l.price_twd)||0}"><span class="estskel">${esc(t('mp_est_loading'))}</span></span>`;
}
function relTime(iso){
  const d=new Date(iso);if(isNaN(d))return dateOnly(iso);
  const mins=Math.floor((Date.now()-d)/60000);
  if(mins<1)return t('ld_just');
  if(mins<60)return tf('ld_ago_min',{n:mins});
  if(mins<1440)return tf('ld_ago_hr',{n:Math.floor(mins/60)});
  if(mins<43200)return tf('ld_ago_day',{n:Math.floor(mins/1440)});
  return dateOnly(iso);
}
function ageYearsText(created){
  const d=new Date(created);if(isNaN(d))return'—';
  return tf('ld_years',{y:((Date.now()-d)/31557600000).toFixed(1)});
}
function highlightTagsHtml(est){
  if(!est||!est.ok)return'';
  const h=est.highlights||{},tags=[];
  if(h.headless)tags.push('Headless Horseman');
  if(h.korblox)tags.push('Korblox Deathspeaker');
  if(h.totalRap>0)tags.push('RAP '+fmt(h.totalRap));
  for(const g of(h.notableGamepasses||[]).slice(0,2))tags.push(g.name);
  if(est.account?.created)tags.push(ageYearsText(est.account.created));
  return tags.slice(0,5).map(x=>`<span class="htag">${esc(x)}</span>`).join('');
}
function listingDetailHtml(est,price){
  if(!est||!est.ok)return`<p class="small muted">${esc(t('mp_est_fail'))}</p>`;
  const a=est.account||{},h=est.highlights||{};
  const total=(est.breakdown||[]).reduce((sum,x)=>sum+x.nt,0)||est.estimateTwd||1;
  const bd=(est.breakdown||[]).map(x=>{const v=Math.max(0,Number(x.nt)||0);return `<div class="bdrow"><span>${esc(x.label)}</span><span class="bdbar"><i style="width:${Math.max(2,Math.round(v/total*100))}%"></i></span><b>${nt(v)}</b><span class="muted">${Math.round(v/total*100)}%</span></div>`;}).join('');
  const topColl=(h.topCollectibles||[]).map(x=>`<li>${esc(x.name)}${x.qty>1?' ×'+x.qty:''} <span class="muted">RAP ${fmt(x.rap)}${x.value?'・value '+fmt(x.value):''}</span></li>`).join('');
  const gps=(h.notableGamepasses||[]).map(x=>`<span class="htag">${esc(x.game?x.game+'・':'')}${esc(x.name)}${x.price?' ('+fmt(x.price)+' R$)':''}</span>`).join('');
  const bundles=(h.bundles||[]).map(x=>`<span class="htag">${esc(x)}</span>`).join('');
  const lo=Math.round(est.estimateTwd*0.68),hi=Math.round(est.estimateTwd*1.12);
  return`<div class="lddetail">
   <div class="ldgrid">
    <div><span class="muted">${esc(t('ld_created'))}</span><b>${esc(dateOnly(a.created))}（${esc(ageYearsText(a.created))}）</b></div>
    <div><span class="muted">${esc(t('ld_followers'))}</span><b>${a.followers==null?'—':fmt(a.followers)}</b></div>
    <div><span class="muted">${esc(t('ld_friends'))}</span><b>${a.friends==null?'—':fmt(a.friends)}</b></div>
    <div><span class="muted">${esc(t('mp_account'))}</span><b>${esc(a.displayName||est.username)}${a.hasVerifiedBadge?' ✓ '+esc(t('ld_verified')):''}</b></div>
   </div>
   <p class="small muted" style="margin:8px 0 0">${est.inventoryPublic?esc(t('ld_inv_public')):esc(t('ld_inv_private2'))}${a.previousNameCount?'・'+esc(tf('ld_prev_names',{n:a.previousNameCount})):''}${est.riskPct?'・'+esc(tf('ld_risk',{pct:est.riskPct})):''}</p>
   <h5>${esc(t('ld_breakdown'))}</h5>${bd||`<p class="small muted">${esc(t('no_data'))}</p>`}
   <h5>${esc(t('ld_highlights'))}</h5>
   <p class="small" style="margin:4px 0">${esc(t('ld_total_rap'))} <b>${fmt(h.totalRap||0)}</b>・${esc(tf('ld_coll_count',{types:h.collectibleTypes||0,qty:h.collectibleQty||0}))}・${esc(tf('ld_official_count',{n:h.officialCount||0}))}・${esc(tf('ld_ugc_count',{n:h.ugcCount||0}))}</p>
   ${topColl?`<p class="small muted" style="margin:8px 0 2px">${esc(t('ld_top_coll'))}</p><ul class="ldlist">${topColl}</ul>`:''}
   ${gps?`<p class="small muted" style="margin:8px 0 4px">${esc(t('ld_notable_gp'))}（${esc(tf('ld_gp_count',{n:h.gamepassCount||0}))}）</p><div class="htagrow">${gps}</div>`:''}
   ${bundles?`<p class="small muted" style="margin:8px 0 4px">${esc(t('ld_bundles'))}（${esc(tf('ld_bundle_count',{n:h.bundleCount||0}))}）</p><div class="htagrow">${bundles}</div>`:''}
   <p class="small" style="margin:10px 0 0">${esc(t('ld_suggest'))}：${esc(t('ld_quick'))} ${nt(lo)}・${esc(t('ld_fair2'))} ${nt(est.estimateTwd)}・${esc(t('ld_opt'))} ${nt(hi)}</p>
  </div>`;
}
/* v3.2.1：估價失敗/partial 自動重試一次（失敗結果後端不快取，
   重試會真的重算）；等待期間維持「估價計算中」骨架。 */
async function fetchEstimates(names){
  const once=async list=>{
    try{
      const res=await fetchJson('/api/admin-records?action=estimates&usernames='+encodeURIComponent(list.join(',')));
      return res.json?.estimates||{};
    }catch{return{};}
  };
  let estimates=await once(names);
  const retry=names.filter(n=>{
    const e=estimates[n.toLowerCase()];
    return !e||e.partial||(!e.ok&&e.reason!=='not_found'&&e.reason!=='bad_username');
  });
  if(retry.length){
    await new Promise(r=>setTimeout(r,2000));
    const again=await once(retry);
    for(const n of retry){
      const k=n.toLowerCase(),e2=again[k];
      if(e2&&(e2.ok||!estimates[k]?.ok))estimates[k]=e2;
    }
  }
  for(const[k,v]of Object.entries(estimates))if(v)estStore.set(k,v);
  return estimates;
}
async function fillSellerReps(scope){
  const slots=[...scope.querySelectorAll('[data-rep-for]')];
  const sellers=[...new Set(slots.map(x=>x.dataset.repFor).filter(Boolean))];
  for(const seller of sellers){
    try{
      const res=await cachedGet('/api/admin-records?action=ratings&username='+encodeURIComponent(seller));
      const sum=res.json?.summary||{count:0,avg:null};
      const txt=res.json?.configured===false?'':(sum.count?tf('ld_rep2',{count:sum.count,avg:sum.avg!=null?Number(sum.avg).toFixed(1):'—'}):t('ld_rep_none2'));
      slots.filter(x=>x.dataset.repFor===seller&&document.contains(x)).forEach(x=>{x.textContent=txt;x.removeAttribute('data-rep-for');});
    }catch{slots.filter(x=>x.dataset.repFor===seller).forEach(x=>x.removeAttribute('data-rep-for'));}
  }
}
async function fillEstimates(root){
  const scope=root||document;
  fillSellerReps(scope);
  const slots=[...scope.querySelectorAll('[data-est-for],[data-est-detail-for],[data-est-tags-for],[data-est-avatar-for]')];
  if(!slots.length)return;
  const names=[...new Set(slots.map(x=>x.dataset.estFor||x.dataset.estDetailFor||x.dataset.estTagsFor||x.dataset.estAvatarFor).filter(Boolean))];
  for(let i=0;i<names.length;i+=8){
    const chunk=names.slice(i,i+8);
    const estimates=await fetchEstimates(chunk);
    for(const slot of slots){
      if(!document.contains(slot))continue;
      const name=slot.dataset.estFor||slot.dataset.estDetailFor||slot.dataset.estTagsFor||slot.dataset.estAvatarFor;
      if(!name||!chunk.includes(name))continue;
      const est=estimates[name.toLowerCase()]||null;
      if(slot.dataset.estFor){slot.innerHTML=estimateHtml(est,Number(slot.dataset.estPrice)||0);slot.removeAttribute('data-est-for');}
      else if(slot.dataset.estDetailFor){slot.innerHTML=listingDetailHtml(est,Number(slot.dataset.estPrice)||0);slot.removeAttribute('data-est-detail-for');}
      else if(slot.dataset.estTagsFor){slot.innerHTML=highlightTagsHtml(est);slot.removeAttribute('data-est-tags-for');}
      else if(slot.dataset.estAvatarFor){
        if(est?.account?.avatar)slot.innerHTML=`<img src="${esc(est.account.avatar)}" alt="" loading="lazy">`;
        slot.removeAttribute('data-est-avatar-for');
      }
    }
  }
}
function listingCard(l){
  const acc=l.account_username||'';
  const est=l._est||(acc?estStore.get(acc.toLowerCase()):null);
  const avatar=est?.account?.avatar?`<img src="${esc(est.account.avatar)}" alt="" loading="lazy">`:'';
  return`<div class="listing">
   <div class="lhead"><span class="lavatar" ${acc&&!avatar?`data-est-avatar-for="${esc(acc)}"`:''}>${avatar}</span>
    <div class="lheadmain"><h4>${esc(l.title||acc||'')}</h4>
    <div class="lmeta">${esc(t('mp_account'))}：${esc(acc||'—')}${est?.account?.displayName&&est.account.displayName!==acc?'（'+esc(est.account.displayName)+'）':''}</div></div>
    <div class="lprice">${nt(l.price_twd)}</div></div>
   <div class="lmeta">${estSlotHtml(l)}</div>
   <div class="htagrow" ${acc&&!est?`data-est-tags-for="${esc(acc)}"`:''}>${est?highlightTagsHtml(est):''}</div>
   <div class="lmeta">${esc(t('mp_seller'))}：<button class="sellerbtn" type="button" data-seller="${esc(l.seller_username||'')}">${esc(l.seller_username||'—')}</button>
    <span class="muted" ${l.seller_username?`data-rep-for="${esc(l.seller_username)}"`:''}></span>・${esc(relTime(l.created_at))}<br>
   ${esc(t('mp_contact'))}：${esc(l.contact||'—')}</div>
   ${l.description?`<p class="ldesc">${esc(l.description)}</p>`:''}
   <details class="lddetails"><summary>${esc(t('ld_detail'))}</summary>
    <div ${acc&&!est?`data-est-detail-for="${esc(acc)}" data-est-price="${Number(l.price_twd)||0}"`:''}>${est?listingDetailHtml(est,Number(l.price_twd)||0):`<p class="small muted"><span class="estskel">${esc(t('ld_loading_detail'))}</span></p>`}</div>
   </details>
   <div class="controls lactions">
    ${acc?`<button class="btn small" type="button" data-listing-full="${esc(acc)}">${esc(t('ld_full'))}</button>`:''}
    <button class="btn ghost small" type="button" data-listing-copy data-title="${esc(l.title||'')}" data-acc="${esc(acc)}" data-price="${Number(l.price_twd)||0}" data-seller="${esc(l.seller_username||'')}" data-contact="${esc(l.contact||'')}" data-desc="${esc(l.description||'')}">${esc(t('ld_copy'))}</button>
    <button class="btn ghost small" type="button" data-listing-share data-title="${esc(l.title||'')}" data-acc="${esc(acc)}" data-price="${Number(l.price_twd)||0}" data-seller="${esc(l.seller_username||'')}" data-contact="${esc(l.contact||'')}" data-desc="${esc(l.description||'')}">${esc(t('ld_share'))}</button>
   </div></div>`;
}
function wantCard(w){
  return`<div class="listing"><h4>${esc(w.title||'')}</h4>
   <div class="lprice">${esc(t('mp_budget'))} ${nt(w.budget_twd)}</div>
   <div class="lmeta">${esc(t('mp_buyer'))}：${esc(w.buyer_username||'—')}・${esc(t('mp_posted'))} ${esc(dateOnly(w.created_at))}<br>
   ${esc(t('mp_contact'))}：${esc(w.contact||'—')}</div>
   ${w.description?`<p class="ldesc">${esc(w.description)}</p>`:''}</div>`;
}
const FIELD_LIMITS={lfAccount:20,lfTitle:80,lfContact:120,wfTitle:80,wfContact:120,tfCounterparty:20,tfComment:500};
const FIELD_REQUIRED=new Set(['lfAccount','lfTitle','lfPrice','lfContact','wfTitle','wfBudget','wfContact','tfCounterparty','tfPrice']);
function field(id,label,type,full){
  const lim=FIELD_LIMITS[id],req=FIELD_REQUIRED.has(id);
  return`<div class="${full?'full':''}"><label class="f" for="${id}">${esc(label)}${req?' <span class="req" title="'+esc(t('f_required'))+'">*</span>':''}${lim?` <span class="charcount" data-count-for="${id}">0/${lim}</span>`:''}</label><input type="${type||'text'}" id="${id}"${lim?` maxlength="${lim}"`:''}${type==='number'?' min="1" inputmode="numeric"':''} aria-required="${req}"></div>`;
}
function textareaField(id,label,lim){
  return`<div class="full"><label class="f" for="${id}">${esc(label)} <span class="charcount" data-count-for="${id}">0/${lim}</span></label><textarea id="${id}" maxlength="${lim}"></textarea></div>`;
}
function renderMarketplace(keepForm){
  const el=$('#marketplaceRoot');if(!el)return;
  const vals=keepForm?captureForm('#marketplaceRoot'):{};
  const disclaimer=`<div class="disclaimer"><b>${esc(t('mp_disclaimer_t'))}</b>${esc(t('mp_disclaimer'))}</div>`;
  if(!mp.loaded){el.innerHTML=`<div class="card"><h2>${esc(t('mp_title'))}</h2>${disclaimer}${skeletonHtml(4)}</div>`;return;}
  if(!mp.configured){
    el.innerHTML=`<div class="card"><h2>${esc(t('mp_title'))}</h2>${disclaimer}<p class="muted" style="text-align:center;padding:28px 0">${esc(t('mp_soon'))}</p></div>`;return;
  }
  const listings=mp.listings||[],wants=mp.wants||[];
  el.innerHTML=`<div class="card"><h2>${esc(t('mp_title'))}</h2>${disclaimer}<details class="guide"><summary>${esc(t('mp_guide_t'))}</summary><div class="small"><p>${esc(t('mp_guide'))}</p></div></details>
   ${mp.msg?`<p class="ok">${esc(mp.msg)}</p>`:''}
   <h3>${esc(t('mp_listings'))}</h3>
   <div class="controls"><input type="text" id="mpQ" placeholder="${esc(t('mp_search_ph'))}" value="${esc(mp.q)}">
    <input type="number" id="mpMax" placeholder="${esc(t('mp_max_ph'))}" value="${esc(mp.maxPrice)}">
    <select id="mpSort"><option value="new" ${mp.sort==='new'?'selected':''}>${esc(t('mp_sort_new'))}</option>
     <option value="priceAsc" ${mp.sort==='priceAsc'?'selected':''}>${esc(t('mp_sort_asc'))}</option>
     <option value="priceDesc" ${mp.sort==='priceDesc'?'selected':''}>${esc(t('mp_sort_desc'))}</option></select>
    <button class="btn" id="mpFilter" type="button">${esc(t('mp_filter'))}</button>${(mp.q||mp.maxPrice)?`<button class="btn ghost" id="mpClear" type="button">${esc(t('mp_clear'))}</button>`:''}</div><p class="small muted" style="margin:2px 0 10px">${esc(tf('mp_count',{n:listings.length}))}${mp.q||mp.maxPrice?'（已套用篩選）':''}</p>
   <div id="sellerPanel">${mp.sellerPanel||''}</div>
   ${listings.length?`<div class="listinggrid">${listings.map(listingCard).join('')}</div>`:`<div class="emptybox"><b>${esc(t('mp_empty_t'))}</b><p>${esc(t('mp_empty_p'))}</p><div class="controls" style="justify-content:center">${(mp.q||mp.maxPrice)?`<button class="btn ghost small" type="button" id="mpClear2">${esc(t('mp_clear'))}</button>`:''}<button class="btn small" type="button" id="mpGoPost">${esc(t('mp_post_first'))}</button></div></div>`}
  </div>
  <div class="card"><h3>${esc(t('mp_wants'))}</h3><p class="small muted">${esc(tf('mp_wants_count',{n:wants.length}))}</p>
   ${wants.length?`<div class="listinggrid">${wants.map(wantCard).join('')}</div>`:`<div class="emptybox"><b>${esc(t('mp_want_empty_t'))}</b><p>${esc(t('mp_want_empty_p'))}</p></div>`}</div>
  <div class="grid g2">
   <div class="card"><h3>${esc(t('mp_post_listing'))}</h3>${loginHintHtml()}
    <div class="formgrid">
     ${field('lfAccount',t('f_account'))}${field('lfTitle',t('f_title'))}
     ${field('lfPrice',t('f_price'),'number')}${field('lfContact',t('f_contact'),'text')}
     <div class="full"><label class="f">${esc(t('mp_estimate'))} <span class="muted">（${esc(t('mp_est_auto'))}）</span></label>
      <div class="estbox" id="lfEstimateBox"><span class="muted">${esc(t('mp_est_hint'))}</span></div></div>
    </div>
    <details class="guide"><summary>${esc(t('mp_optional'))}</summary><div class="formgrid">
     ${textareaField('lfDesc',t('f_desc'),1000)}
    </div></details>
    <div id="lfSuggest"></div><div id="lfPreview"></div><p class="small muted" id="lfDraftNote"></p>
    <div class="controls"><button class="btn ghost" id="lfFill" type="button">${esc(t('mp_fill_current'))}</button>
     <button class="btn" id="lfSubmit" type="button">${esc(t('mp_submit_listing'))}</button></div></div>
   <div class="card"><details class="plainfold"><summary>${esc(t('mp_more_actions'))}</summary>
    <h3>${esc(t('mp_post_want'))}</h3>${loginHintHtml()}
    <div class="formgrid">
     ${field('wfTitle',t('f_title'))}${field('wfBudget',t('f_budget'),'number')}
     ${field('wfContact',t('f_contact'),'text',true)}
    </div>
    <details class="guide"><summary>${esc(t('mp_optional'))}</summary><div class="formgrid">${textareaField('wfDesc',t('f_desc'),1000)}</div></details>
    <div class="controls"><button class="btn" id="wfSubmit" type="button">${esc(t('mp_submit_want'))}</button></div>
    <h3>${esc(t('mp_trade'))}</h3>
    <div class="formgrid">
     ${field('tfCounterparty',t('f_counterparty'))}${field('tfPrice',t('f_trade_price'),'number')}
     <div><label class="f" for="tfRating">${esc(t('f_rating'))}</label>
      <select id="tfRating">${[5,4,3,2,1].map(n=>`<option value="${n}">${'★'.repeat(n)} ${n}</option>`).join('')}</select></div>
     ${field('tfComment',t('f_comment'))}
    </div>
    <div class="controls"><button class="btn" id="tfSubmit" type="button">${esc(t('mp_submit_trade'))}</button></div></details></div>
  </div>`;
  restoreForm('#marketplaceRoot',vals);
  bindMarketplace();
}
async function loadListings(){
  const qs=new URLSearchParams({action:'listings',sort:mp.sort});
  if(mp.q)qs.set('q',mp.q);
  if(mp.maxPrice)qs.set('maxPrice',mp.maxPrice);
  const res=await cachedGet('/api/admin-records?'+qs.toString());
  if(!res.ok)throw new Error(res.json?.error||('HTTP '+res.status));
  if(res.json?.configured===false){mp.configured=false;mp.listings=[];return;}
  mp.listings=res.json?.listings||[];
}
async function loadMarketplace(force){
  if(mp.loaded&&!force){renderMarketplace(true);return;}
  renderMarketplace(false);
  try{
    const[,w]=await Promise.all([loadListings(),cachedGet('/api/admin-records?action=wants')]);
    if(w.json?.configured===false)mp.configured=false;
    else mp.wants=w.json?.wants||[];
  }catch(e){
    mp.loaded=true;
    const el=$('#marketplaceRoot');
    if(el){el.innerHTML=`<div class="card"><h2>${esc(t('mp_title'))}</h2>${errorHtml(e.message||t('load_fail'))}</div>`;
      const r=el.querySelector('[data-retry]');if(r)r.onclick=()=>{mp.loaded=false;clearCache('listings');clearCache('wants');loadMarketplace(true);};}
    return;
  }
  mp.loaded=true;renderMarketplace(true);
}
async function postUserData(action,body,method){
  const res=await fetchJson('/api/user-data?action='+encodeURIComponent(action),{
    method:method||'POST',headers:{'content-type':'application/json'},
    body:body?JSON.stringify(body):undefined});
  if(res.status===401)throw new Error(t('mp_need_login'));
  if(res.status===503||res.json?.configured===false){mp.configured=false;throw new Error(t('mp_soon'));}
  if(!res.ok)throw new Error(res.json?.error||('HTTP '+res.status));
  return res.json;
}
function markInvalid(ids){
  let first=null;
  for(const id of ids){const e=$('#'+id);if(e){e.classList.add('invalid');e.addEventListener('input',()=>e.classList.remove('invalid'),{once:true});if(!first)first=e;}}
  if(first)first.focus();
  toast(t('mp_required'),'err');
}
let lfEst=null,lfEstTimer=null,lfEstSeq=0;
function currentLfEst(){
  const acc=$('#lfAccount')?.value.trim()||'';
  return (lfEst&&acc&&lfEst.username.toLowerCase()===acc.toLowerCase()&&lfEst.ok)?lfEst.estimateTwd:0;
}
function scheduleLfEstimate(){
  const acc=$('#lfAccount')?.value.trim()||'',box=$('#lfEstimateBox');
  clearTimeout(lfEstTimer);
  if(!box)return;
  if(!/^[A-Za-z0-9_]{3,20}$/.test(acc)){
    lfEst=null;box.innerHTML=`<span class="muted">${esc(t('mp_est_hint'))}</span>`;updateListingAssist();return;
  }
  if(lfEst&&lfEst.username.toLowerCase()===acc.toLowerCase()){box.innerHTML=estimateHtml(lfEst,Number($('#lfPrice')?.value)||0);return;}
  box.innerHTML=`<span class="estskel">${esc(t('mp_est_loading'))}</span>`;
  const seq=++lfEstSeq;
  lfEstTimer=setTimeout(async()=>{
    const estimates=await fetchEstimates([acc]);
    const est=estimates[acc.toLowerCase()]||null;
    if(seq!==lfEstSeq||!document.contains(box))return;
    lfEst=est?{...est,username:est.username||acc}:null;
    box.innerHTML=estimateHtml(lfEst,Number($('#lfPrice')?.value)||0);
    updateListingAssist();
  },600);
}
function updateListingAssist(){
  const est=currentLfEst(),sug=$('#lfSuggest'),prev=$('#lfPreview');
  const box=$('#lfEstimateBox');
  if(box&&lfEst&&currentLfEst())box.innerHTML=estimateHtml(lfEst,Number($('#lfPrice')?.value)||0);
  if(sug){
    if(est>0){const lo=Math.round(est*0.68),mid=Math.round(est*1.0),hi=Math.round(est*1.12);
      sug.innerHTML=`<div class="suggestbox"><b>${esc(t('mp_suggest'))}</b><p class="small muted">${esc(tf('mp_suggest_p',{lo:nt(lo),mid:nt(mid),hi:nt(hi)}))}</p><div class="controls">${[lo,mid,hi].map(v=>`<button class="btn ghost small" type="button" data-suggest="${v}">${nt(v)}</button>`).join('')}</div></div>`;
      sug.querySelectorAll('[data-suggest]').forEach(b=>b.onclick=()=>{$('#lfPrice').value=b.dataset.suggest;updateListingAssist();saveMpDraft();});
    }else sug.innerHTML='';
  }
  if(prev){
    const title=$('#lfTitle')?.value.trim(),acc=$('#lfAccount')?.value.trim(),price=Number($('#lfPrice')?.value)||0;
    prev.innerHTML=(title||acc||price)?`<p class="small muted" style="margin:14px 0 6px"><b>${esc(t('mp_preview'))}</b>・${esc(t('mp_preview_p'))}</p>`+listingCard({title:title||acc,account_username:acc,price_twd:price,_est:(lfEst&&acc&&lfEst.username.toLowerCase()===acc.toLowerCase())?lfEst:null,seller_username:authUser?authUser.username:'—',contact:$('#lfContact')?.value.trim(),description:$('#lfDesc')?.value.trim(),created_at:new Date().toISOString()}):'';
  }
}
const MP_DRAFT_IDS=['lfAccount','lfTitle','lfPrice','lfDesc','lfContact','wfTitle','wfBudget','wfDesc','wfContact'];
function saveMpDraft(){
  const vals={};for(const id of MP_DRAFT_IDS){const e=$('#'+id);if(e)vals[id]=e.value;}
  try{localStorage.setItem('rv_mp_draft',JSON.stringify(vals));}catch{}
  const note=$('#lfDraftNote');if(note&&Object.values(vals).some(v=>String(v).trim()))note.textContent=t('mp_draft');
}
function restoreMpDraft(){
  let vals={};try{vals=JSON.parse(localStorage.getItem('rv_mp_draft')||'{}');}catch{}
  for(const id of MP_DRAFT_IDS){const e=$('#'+id);if(e&&vals[id]!=null&&!e.value)e.value=vals[id];}
}
function bindMarketplace(){
  const on=(id,fn)=>{const e=$(id);if(e)e.onclick=fn;};
  const doFilter=async()=>{
    mp.q=$('#mpQ').value.trim();mp.maxPrice=$('#mpMax').value.trim();mp.sort=$('#mpSort').value;
    const btn=$('#mpFilter');if(btn){btn.disabled=true;btn.textContent=t('working');}
    try{await loadListings();}catch{toast(t('load_fail'),'err');}
    renderMarketplace(true);
  };
  on('#mpFilter',doFilter);
  const doClear=async()=>{mp.q='';mp.maxPrice='';mp.sort='new';try{await loadListings();}catch{}renderMarketplace(true);};
  on('#mpClear',doClear);on('#mpClear2',doClear);
  on('#mpGoPost',()=>{$('#lfAccount')?.scrollIntoView({behavior:'smooth',block:'center'});$('#lfAccount')?.focus();});
  for(const id of['#mpQ','#mpMax'])$(id)?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doFilter();}});
  $('#mpSort')?.addEventListener('change',doFilter);
  restoreMpDraft();
  $$('#marketplaceRoot input,#marketplaceRoot textarea').forEach(el=>{
    el.addEventListener('input',()=>{
      const c=document.querySelector(`[data-count-for="${el.id}"]`);
      if(c&&el.maxLength>0)c.textContent=el.value.length+'/'+el.maxLength;
      if(MP_DRAFT_IDS.includes(el.id))saveMpDraft();
      if(el.id==='lfAccount')scheduleLfEstimate();
      if(['lfAccount','lfTitle','lfPrice','lfDesc','lfContact'].includes(el.id))updateListingAssist();
    });
    const c=document.querySelector(`[data-count-for="${el.id}"]`);
    if(c&&el.maxLength>0)c.textContent=el.value.length+'/'+el.maxLength;
  });
  updateListingAssist();
  scheduleLfEstimate();
  fillEstimates($('#marketplaceRoot'));
  on('#lfFill',()=>{
    if(!current){toast(t('mp_fill_none'));return;}
    $('#lfAccount').value=current.profile.user.name;
    if(!$('#lfTitle').value)$('#lfTitle').value=current.profile.user.name;
    if(!$('#lfPrice').value)$('#lfPrice').value=Math.round(compute(current).prices['合理市場價']);
    scheduleLfEstimate();updateListingAssist();saveMpDraft();toast(t('mp_fill_current')+' ✓');
  });
  on('#lfSubmit',async()=>{const _btn=$('#lfSubmit');const _bt=_btn?_btn.textContent:'';if(_btn){_btn.disabled=true;_btn.textContent=t('working');}try{
    const body={account_username:$('#lfAccount').value.trim(),title:$('#lfTitle').value.trim(),
      price_twd:Number($('#lfPrice').value),
      description:$('#lfDesc').value.trim(),contact:$('#lfContact').value.trim()};
    const badL=[!body.account_username&&'lfAccount',!body.title&&'lfTitle',!(body.price_twd>0)&&'lfPrice',!body.contact&&'lfContact'].filter(Boolean);if(badL.length)return markInvalid(badL);
    try{await postUserData('listing',body);mp.msg=t('mp_posted_ok');toast(t('mp_posted_ok'));try{localStorage.removeItem('rv_mp_draft');}catch{}clearCache('listings');await loadListings();renderMarketplace(false);}
    catch(e){toast(e.message,'err');if(!mp.configured)renderMarketplace(true);}
  }finally{if(_btn&&document.contains(_btn)){_btn.disabled=false;_btn.textContent=_bt;}}});
  on('#wfSubmit',async()=>{const _btn=$('#wfSubmit');const _bt=_btn?_btn.textContent:'';if(_btn){_btn.disabled=true;_btn.textContent=t('working');}try{
    const body={title:$('#wfTitle').value.trim(),budget_twd:Number($('#wfBudget').value),
      description:$('#wfDesc').value.trim(),contact:$('#wfContact').value.trim()};
    const badW=[!body.title&&'wfTitle',!(body.budget_twd>0)&&'wfBudget',!body.contact&&'wfContact'].filter(Boolean);if(badW.length)return markInvalid(badW);
    try{await postUserData('want',body);mp.msg=t('mp_posted_ok');toast(t('mp_posted_ok'));clearCache('wants');
      const w=await cachedGet('/api/admin-records?action=wants');mp.wants=w.json?.wants||[];renderMarketplace(false);}
    catch(e){toast(e.message,'err');if(!mp.configured)renderMarketplace(true);}
  }finally{if(_btn&&document.contains(_btn)){_btn.disabled=false;_btn.textContent=_bt;}}});
  on('#tfSubmit',async()=>{const _btn=$('#tfSubmit');const _bt=_btn?_btn.textContent:'';if(_btn){_btn.disabled=true;_btn.textContent=t('working');}try{
    const body={counterparty_username:$('#tfCounterparty').value.trim(),price_twd:Number($('#tfPrice').value),
      rating:Number($('#tfRating').value),comment:$('#tfComment').value.trim()};
    const badT=[!body.counterparty_username&&'tfCounterparty',!(body.price_twd>0)&&'tfPrice'].filter(Boolean);if(badT.length)return markInvalid(badT);
    try{await postUserData('trade',body);mp.msg=t('mp_trade_ok');toast(t('mp_trade_ok'));clearCache('ratings');renderMarketplace(false);}
    catch(e){toast(e.message,'err');if(!mp.configured)renderMarketplace(true);}
  }finally{if(_btn&&document.contains(_btn)){_btn.disabled=false;_btn.textContent=_bt;}}});
}
async function showSeller(username){
  if(!username)return;
  mp.sellerPanel=`<div class="listing" style="margin:12px 0"><h4>${esc(t('mp_rep'))}：${esc(username)}</h4>${skeletonHtml(2)}</div>`;
  renderMarketplace(true);
  try{
    const res=await cachedGet('/api/admin-records?action=ratings&username='+encodeURIComponent(username));
    const j=res.json||{},sum=j.summary||{count:0,avg:null};
    mp.sellerPanel=`<div class="listing" style="margin:12px 0"><h4>${esc(t('mp_rep'))}：${esc(username)}</h4>
     ${j.configured===false?`<p class="muted">${esc(t('mp_soon'))}</p>`
       :sum.count?`<p><span class="stars">${'★'.repeat(Math.max(0,Math.min(5,Math.round(sum.avg||0))))}${'☆'.repeat(5-Math.max(0,Math.min(5,Math.round(sum.avg||0))))}</span>
         ${esc(tf('mp_rep_summary',{count:sum.count,avg:sum.avg!=null?Number(sum.avg).toFixed(1):'—'}))}</p>
         ${(j.recent||[]).map(r=>`<p class="small"><span class="stars">${'★'.repeat(Math.max(0,Math.min(5,Math.round(r.rating||0))))}</span> ${esc(r.comment||'')} <span class="muted">${esc(dateOnly(r.created_at))}</span></p>`).join('')}`
       :`<p class="muted">${esc(t('mp_rep_none'))}</p>`}
     <div class="controls"><button class="btn ghost small" type="button" id="sellerClose">${esc(t('mp_close'))}</button></div></div>`;
  }catch{mp.sellerPanel=`<div class="listing" style="margin:12px 0">${errorHtml(t('load_fail'))}</div>`;}
  renderMarketplace(true);
  const c=$('#sellerClose');if(c)c.onclick=()=>{mp.sellerPanel=null;renderMarketplace(true);};
}
/* ---- profile ---- */
let mineData=null,mineConfigured=true;
async function loadMine(){
  mineData=null;mineConfigured=true;
  if(!authUser)return;
  try{
    const res=await fetchJson('/api/user-data?action=mine');
    if(res.status===503||res.json?.configured===false){mineConfigured=false;return;}
    if(res.ok)mineData=res.json;
  }catch{mineConfigured=false;}
}
function renderProfile(){
  const el=$('#profileRoot');if(!el)return;
  if(!authUser){
    el.innerHTML=`<div class="card"><h2>${esc(t('prof_title'))}</h2><p class="muted">${esc(t('prof_need_login'))}</p>
     <div class="controls"><button class="btn" type="button" data-verify>${esc(t('mp_verify'))}</button></div></div>`;return;
  }
  const watch=watchlist(),snaps=snapshots();
  const hist=(typeof myHistory!=='undefined'&&Array.isArray(myHistory)&&myHistory.length)?myHistory:null;
  const mine=mineData||{listings:[],wants:[],trades:[]};
  el.innerHTML=`<div class="card"><div class="profilehead">
    ${authUser.avatar?`<img src="${esc(authUser.avatar)}" alt="">`:''}
    <div><h2 style="margin:0">${esc(authUser.username)} <span class="badge good">${esc(t('prof_verified'))}</span></h2>
    <p class="muted" style="margin:4px 0 0">${esc(t('prof_title'))}</p></div></div>
   <div class="statgrid">
    <div class="idxcard"><div class="ilabel">${esc(t('prof_my_listings'))}</div><div class="ivalue">${mineConfigured?(mine.listings||[]).length:'—'}</div></div>
    <div class="idxcard"><div class="ilabel">${esc(t('prof_watch'))}</div><div class="ivalue">${watch.length}</div></div>
    <div class="idxcard"><div class="ilabel">${esc(t('prof_history'))}</div><div class="ivalue">${hist?hist.length:snaps.length}</div></div>
    <div class="idxcard"><div class="ilabel">${esc(t('prof_snapshots'))}</div><div class="ivalue">${snaps.length}</div></div>
   </div>
   ${mineConfigured?'':`<p class="small muted" style="margin-top:14px">${esc(t('prof_mine_soon'))}</p>`}<details class="guide"><summary>${esc(t('prof_guide_t'))}</summary><div class="small"><p>${esc(t('prof_guide'))}</p></div></details></div>
  <div class="grid g2">
   <div class="card"><h3>${esc(t('prof_my_listings'))}</h3>
    ${(mine.listings||[]).length?`<div class="listinggrid" style="grid-template-columns:1fr">${mine.listings.map(l=>listingCard(l)+`<div class="controls"><button class="btn ghost small" type="button" data-del-listing="${esc(l.id)}">${esc(t('prof_delete'))}</button></div>`).join('')}</div>`:`<div class="emptybox"><p>${esc(t('prof_empty_listings'))}</p><button class="btn ghost small" type="button" data-goto-tab="marketplace">${esc(t('prof_goto_market'))}</button></div>`}
    <h3>${esc(t('prof_my_wants'))}</h3>
    ${(mine.wants||[]).length?(mine.wants).map(w=>wantCard(w)+`<div class="controls"><button class="btn ghost small" type="button" data-del-want="${esc(w.id)}">${esc(t('prof_delete'))}</button></div>`).join(''):`<div class="emptybox"><p>${esc(t('prof_empty_wants'))}</p><button class="btn ghost small" type="button" data-goto-tab="marketplace">${esc(t('prof_goto_market'))}</button></div>`}
    <h3>${esc(t('prof_my_trades'))}</h3>
    ${(mine.trades||[]).length?table([t('col_time'),t('f_counterparty'),t('f_trade_price'),t('f_rating')],
      mine.trades.map(tr=>`<tr><td>${esc(dateOnly(tr.created_at))}</td><td>${esc(tr.counterparty_username||'')}</td><td class="num">${nt(tr.price_twd)}</td><td><span class="stars">${'★'.repeat(Math.max(0,Math.min(5,Math.round(tr.rating||0))))}</span> ${esc(tr.comment||'')}</td></tr>`))
      :`<p class="muted">${esc(t('no_data'))}</p>`}</div>
   <div class="card"><h3>${esc(t('prof_watch'))}</h3>
    ${watch.length?table([t('col_account'),t('prof_last_price'),t('col_time')],
      watch.map(w=>`<tr><td>${esc(w.username)}</td><td class="num">${w.lastNT?nt(w.lastNT):'—'}</td><td>${esc(dateOnly(w.at))}</td></tr>`))
      :`<div class="emptybox"><p>${esc(t('prof_empty_watch'))}</p><button class="btn ghost small" type="button" data-goto-tab="tools">${esc(t('prof_goto_tools'))}</button></div>`}
    <h3>${esc(t('prof_history'))}</h3>
    ${hist?table([t('col_time'),t('col_account'),t('col_price')],
        hist.slice(0,30).map(h=>`<tr><td>${esc(String(h.created_at||'').slice(0,16).replace('T',' '))}</td><td>${esc(h.username)}</td><td class="num">${h.success===false?'—':nt(h.estimate_twd)}</td></tr>`))
      :snaps.length?table([t('col_time'),t('col_account'),t('col_price')],
        snaps.slice(0,30).map(s=>`<tr><td>${esc(String(s.at||'').slice(0,16).replace('T',' '))}</td><td>${esc(s.username)}</td><td class="num">${nt(s.marketNT)}</td></tr>`))
      :`<p class="muted">${esc(t('prof_no_history'))}</p>`}
    <p class="small muted">${esc(t('prof_snapshots'))}：${snaps.length}</p></div>
  </div>`;
  const del=async(action,id)=>{
    if(!confirm(t('prof_del_confirm')))return;
    try{
      const res=await fetchJson(`/api/user-data?action=${action}&id=${encodeURIComponent(id)}`,{method:'DELETE'});
      if(!res.ok)throw new Error(res.json?.error||('HTTP '+res.status));
      clearCache(action==='listing'?'listings':'wants');mp.loaded=false;
      await loadMine();renderProfile();
    }catch(e){toast(e.message,'err');}
  };
  $$('#profileRoot [data-del-listing]').forEach(b=>b.onclick=()=>del('listing',b.dataset.delListing));
  $$('#profileRoot [data-del-want]').forEach(b=>b.onclick=()=>del('want',b.dataset.delWant));
  fillEstimates(el);
}
async function loadProfile(){
  renderProfile();
  if(authUser){await loadMine();renderProfile();}
}
/* ---- more tools: compare / W-F-L / name value / acquisition ---- */
async function compareAccounts(){
  const a=normalizeUsername($('#cmpA').value),b=normalizeUsername($('#cmpB').value),el=$('#cmpResult');
  if(!a||!b){toast('請輸入兩個 username');return;}
  if(a.toLowerCase()===b.toLowerCase()){toast('兩個帳號相同，請換一個比較');return;}
  el.innerHTML=skeletonHtml(3);
  const run=async name=>{try{const d=await fetchAll(name);return{data:d,v:compute(d)};}catch(e){return{error:e.message,name};}};
  const [ra,rb]=await Promise.all([run(a),run(b)]); /* parallel */
  if(ra.error||rb.error){
    el.innerHTML=errorHtml([ra,rb].filter(r=>r.error).map(r=>r.name+': '+r.error).join('；'));
    const r=el.querySelector('[data-retry]');if(r)r.onclick=compareAccounts;return;
  }
  pushToolHist('cmp',a+' vs '+b,{cmpA:a,cmpB:b});
  const A=ra.data.profile.user,B=rb.data.profile.user,va=ra.v,vb=rb.v;
  const ntR=r=>nt(r*params.rate);
  const rows=[
    [t('cmp_total'),va.prices['合理市場價'],vb.prices['合理市場價'],x=>nt(x)],
    [t('cmp_coll'),va.collR,vb.collR,ntR],
    [t('cmp_acc'),va.officialR+va.ugcR,vb.officialR+vb.ugcR,ntR],
    [t('cmp_bundle'),va.bundleR,vb.bundleR,ntR],
    [t('cmp_gp'),va.gpR,vb.gpR,ntR],
    [t('cmp_age'),va.ageR,vb.ageR,(x,v)=>tf('cmp_years',{y:v.ageYears.toFixed(1)})+'・'+ntR(x)],
    [t('cmp_name'),va.name.valueR,vb.name.valueR,(x,v)=>v.name.cls+'・'+ntR(x)],
    [t('cmp_followers'),ra.data.profile.counts.followers||0,rb.data.profile.counts.followers||0,x=>fmt(x)],
  ];
  const mark=(x,y)=>x>y?' <span class="winmark">▲</span>':'';
  el.innerHTML=table([t('cmp_item'),esc(A.name),esc(B.name),t('cmp_diff')],
    rows.map(([label,x,y,f])=>`<tr><td>${esc(label)}</td><td class="num">${f(x,va)}${mark(x,y)}</td><td class="num">${f(y,vb)}${mark(y,x)}</td><td class="num">${x-y>=0?'+':''}${label===t('cmp_followers')?fmt(x-y):nt((label===t('cmp_total')?x-y:(x-y)*params.rate))}</td></tr>`))
    +`<div class="controls"><button class="btn ghost small" type="button" id="cmpCopy">${esc(t('copy_result'))}</button></div><p class="small muted">${esc(t('cmp_note'))}</p>`;
  const cc=el.querySelector('#cmpCopy');if(cc)cc.onclick=()=>copyText('帳號比較 '+A.name+' vs '+B.name+'\n合理市場價：'+nt(va.prices['合理市場價'])+' vs '+nt(vb.prices['合理市場價'])+'\n收藏品：'+ntR(va.collR)+' vs '+ntR(vb.collR)+'\nGame Pass：'+ntR(va.gpR)+' vs '+ntR(vb.gpR));
}
async function parseTradeSide(text){
  const lines=text.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,50);
  return Promise.all(lines.map(async line=>{
    if(/^\d+$/.test(line)){
      try{
        const res=await cachedGet('/api/admin-records?action=item&id='+encodeURIComponent(line));
        const j=res.json||{};
        if(j.found)return{name:j.name||('#'+line),value:j.value||j.rap||0,note:(j.value?'value ':'RAP ')+fmt(j.value||j.rap||0)+(j.source?'・'+j.source:'')};
      }catch{}
      return{name:'#'+line,value:0,note:t('wfl_unknown')};
    }
    const m=line.match(/^(.+?)\s*[:：]\s*([\d,]+)\s*(?:R\$|robux)?$/i);
    if(m)return{name:m[1].trim(),value:Number(m[2].replace(/,/g,''))||0,note:fmt(Number(m[2].replace(/,/g,''))||0)+' R$'};
    return{name:line,value:0,note:t('wfl_unknown')};
  }));
}
async function calcWfl(){
  const el=$('#wflResult');
  el.innerHTML=skeletonHtml(3);
  const [mine,theirs]=await Promise.all([parseTradeSide($('#wflMine').value),parseTradeSide($('#wflTheirs').value)]);
  const sum=arr=>arr.reduce((s,x)=>s+x.value,0);
  const myTotal=sum(mine),theirTotal=sum(theirs),diff=theirTotal-myTotal;
  const pct=myTotal?diff/myTotal*100:(theirTotal?100:0);
  const verdict=pct>5?t('wfl_win'):pct<-5?t('wfl_lose'):t('wfl_fair');
  const side=(title,items,total)=>`<h4>${esc(title)}・${esc(t('wfl_total'))} ${fmt(total)} R$</h4>`
    +table([t('col_name'),t('col_value')],items.map(x=>`<tr><td>${esc(x.name)}<div class="small muted">${esc(x.note)}</div></td><td class="num">${fmt(x.value)}</td></tr>`));
  el.innerHTML=`<p class="verdict">${esc(verdict)}</p>
   <p>${esc(t('wfl_diff'))}：<b class="${diff>=0?'ok':'err'}">${diff>=0?'+':''}${fmt(diff)} R$（${pct>=0?'+':''}${pct.toFixed(1)}%）</b></p>
   ${side(t('wfl_mine'),mine,myTotal)}${side(t('wfl_theirs'),theirs,theirTotal)}
   <div class="controls"><button class="btn ghost small" type="button" id="wflCopy">${esc(t('copy_result'))}</button></div>`;
  pushToolHist('wfl',verdict+' '+fmt(myTotal)+' vs '+fmt(theirTotal)+' R$',{wflMine:$('#wflMine').value,wflTheirs:$('#wflTheirs').value});
  const wc=el.querySelector('#wflCopy');if(wc)wc.onclick=()=>copyText('W/F/L：'+verdict+'\n我給出 '+fmt(myTotal)+' R$，對方給出 '+fmt(theirTotal)+' R$，差異 '+(diff>=0?'+':'')+fmt(diff)+' R$（'+pct.toFixed(1)+'%）');
}
async function checkNames(){
  const el=$('#nvResult');
  const allNames=$('#nvInput').value.split('\n').map(s=>s.trim().replace(/^@/,'')).filter(Boolean);const names=allNames.slice(0,25);if(allNames.length>25)toast('一次最多查 25 個名字，已截取前 25 個');
  if(!names.length)return;
  el.innerHTML=skeletonHtml(3);
  try{
    const chunks=[];
    for(let i=0;i<names.length;i+=25)chunks.push(names.slice(i,i+25));
    const results=(await Promise.all(chunks.map(async c=>{
      const res=await fetchJson('/api/admin-records?action=namecheck&names='+c.map(encodeURIComponent).join(','));
      if(!res.ok)throw new Error(res.json?.error||('HTTP '+res.status));
      return res.json.results||[];
    }))).flat();
    const byName=new Map(results.map(r=>[String(r.name).toLowerCase(),r]));
    const rows=names.map(name=>{
      const r=byName.get(name.toLowerCase())||{available:false,message:''};
      const a=nameAnalysis(name,0);
      return{name,available:!!r.available,message:r.message||'',cls:a.cls,valueR:a.valueR};
    }).sort((x,y)=>y.valueR-x.valueR);
    el.innerHTML=table([t('nv_name'),t('nv_avail'),t('nv_cls'),t('nv_value')],
      rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.available?`<span class="badge good">${esc(t('nv_yes'))}</span>`:`<span class="badge bad">${esc(t('nv_no'))}</span>`}${r.message?`<div class="small muted">${esc(r.message)}</div>`:''}</td><td>${esc(r.cls)}</td><td class="num">${fmt(r.valueR)} R$・${nt(r.valueR*params.rate)}</td></tr>`))
      +`<div class="controls"><button class="btn ghost small" type="button" id="nvCopy">${esc(t('copy_result'))}</button></div><p class="small muted">${esc(t('nv_note'))}</p>`;
    pushToolHist('nv',names.slice(0,3).join(', ')+(names.length>3?'…':''),{nvInput:$('#nvInput').value});
    const nc=el.querySelector('#nvCopy');if(nc)nc.onclick=()=>copyText(rows.map(r=>r.name+'：'+(r.available?t('nv_yes'):t('nv_no'))+'・'+r.cls+'・'+fmt(r.valueR)+' R$').join('\n'));
  }catch(e){el.innerHTML=errorHtml(e.message);const r=el.querySelector('[data-retry]');if(r)r.onclick=checkNames;}
}
function parseListing(text){
  const out={username:null,askingNT:null,headless:/headless/i.test(text),korblox:/korblox/i.test(text),robux:null,year:null};
  const um=text.match(/(?:username|user\s*name|帳號|用戶名|使用者名稱|id)\s*[:：]?\s*@?([A-Za-z0-9_]{3,20})/i)
    ||text.match(/@([A-Za-z0-9_]{3,20})/);
  if(um)out.username=plainUsername(um[1]);
  if(!out.username){
    const first=text.split('\n').map(s=>s.trim()).find(Boolean)||'';
    if(plainUsername(first))out.username=first;
  }
  const ntM=text.match(/(?:NT\$|NTD|TWD|台幣)\s*([\d,]+)/i)||text.match(/([\d,]+)\s*(?:NT\$|台幣|元)/i);
  const usM=text.match(/(?:US\$|USD)\s*([\d,]+(?:\.\d+)?)/i)||text.match(/\$\s*([\d,]+(?:\.\d+)?)/);
  if(ntM)out.askingNT=Number(ntM[1].replace(/,/g,''));
  else if(usM)out.askingNT=Math.round(Number(usM[1].replace(/,/g,''))*(typeof CURRENCIES!=='undefined'?CURRENCIES.USD.per:32));
  const rb=text.match(/([\d,]+)\s*(?:robux|R\$)/i)||text.match(/robux\s*[:：]?\s*([\d,]+)/i);
  if(rb)out.robux=Number(rb[1].replace(/,/g,''));
  const ym=text.match(/(20[0-2]\d|200[6-9])\s*年/)||text.match(/(?:created|建立|創建)[^\d]{0,12}(20[0-2]\d|200[6-9])/i);
  if(ym){const y=Number(ym[1]);if(y>=2006&&y<=new Date().getFullYear())out.year=y;}
  return out;
}
async function acquireEval(){
  const el=$('#acqResult'),text=$('#acqInput').value;
  if(!text.trim())return;
  const p=parseListing(text);
  el.innerHTML=skeletonHtml(3);pushToolHist('acq',(p.username||'刊登文字')+(p.askingNT?'・'+nt(p.askingNT):''),{acqInput:text});
  let reasonable=null,basis='',data=null,v=null;const risks=[];
  if(p.username){
    try{
      data=await fetchAll(p.username);v=compute(data);
      reasonable=v.prices['合理市場價'];
      basis=p.username+' 完整估價';
      const owned=(data.bundles?.owned||[]).map(b=>String(b.name).toLowerCase()).join(' ');
      if(p.headless&&!owned.includes('headless'))risks.push('刊登宣稱 Headless，但公開資料查不到持有，請賣家公開道具欄核對。');
      if(p.korblox&&!owned.includes('korblox'))risks.push('刊登宣稱 Korblox，但公開資料查不到持有，請賣家公開道具欄核對。');
      if(data.profile.canViewInventory===false)risks.push('道具欄未公開，估價可能低估，要求賣家公開後再出價。');
      if(data.profile.user.isBanned)risks.push('帳號已被封禁，不要收購。');
      if(data.profile.previousNames.length>5)risks.push('曾用名較多（'+data.profile.previousNames.length+' 個），留意轉手與找回風險。');
    }catch(e){risks.push('username 完整估價失敗（'+e.message+'），改依關鍵字粗估。');}
  }
  if(reasonable==null){
    let r=0;const parts=[];
    if(p.headless){r+=25000*params.bundleMarketRate;parts.push('Headless 市場價');}
    if(p.korblox){r+=8500*params.bundleMarketRate;parts.push('Korblox 市場價');}
    if(p.year&&typeof ageValue==='function'){const av=ageValue(new Date(p.year,0,1));r+=av.valueR;parts.push(p.year+' 年帳齡');}
    reasonable=r*params.rate+(p.robux?p.robux*params.rate*0.8:0);
    if(p.robux)parts.push(fmt(p.robux)+' Robux');
    basis=parts.length?parts.join('＋')+' 粗估':'無可估資產';
    risks.push(t('acq_no_user'));
  }
  let offer=reasonable*0.85;
  if(p.askingNT!=null){
    if(p.askingNT<reasonable*0.5&&reasonable>0)risks.push('售價不到合理價一半，異常便宜，留意盜號或詐騙。');
    if(p.askingNT<offer)offer=p.askingNT;
  }
  risks.push('帳號買賣違反 Roblox 條款，有被找回或封禁風險；確認信箱可換綁、要求賣家公開道具欄核對資產，不要先匯款給陌生人。');
  const script=reasonable>0?`你好，我對 ${p.username||'這個帳號'} 有興趣。依公開資料估價，合理價約 ${nt(reasonable)}，我可以出 ${nt(offer)} 收購。交易前想確認：信箱是否可換綁？道具欄可以公開讓我核對收藏品與禮包嗎？確認沒問題我們再談付款方式，謝謝。`:'解析不到可估資產，請跟賣家要 username 完整估價後再出價，不要直接出價。';
  const parsedRows=[
    [t('f_account'),p.username||t('acq_unknown')],[t('acq_asking'),p.askingNT!=null?nt(p.askingNT):t('acq_unknown')],
    ['Headless',p.headless?'✓':'—'],['Korblox',p.korblox?'✓':'—'],
    ['Robux',p.robux!=null?fmt(p.robux):t('acq_unknown')],[t('cmp_age'),p.year?p.year+'':t('acq_unknown')],
  ];
  el.innerHTML=`<h4>${esc(t('acq_parsed'))}</h4>${table([t('cmp_item'),t('col_name')],parsedRows.map(([k,val])=>`<tr><td>${esc(k)}</td><td>${esc(val)}</td></tr>`))}
   <div class="pricecards">
    <div class="pricecard"><div class="plabel">${esc(t('acq_reasonable'))}</div><b>${nt(reasonable)}</b><div class="small muted">${esc(basis)}</div></div>
    <div class="pricecard"><div class="plabel">${esc(t('acq_offer'))}</div><b>${nt(offer)}</b><div class="small muted">${esc(t('acq_offer_logic'))}</div></div>
   </div>
   <h4>${esc(t('acq_risks'))}</h4><ul class="cl-list">${risks.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
   <h4>${esc(t('acq_script'))}</h4><textarea class="copybox" id="acqScript" readonly>${esc(script)}</textarea>
   <div class="controls"><button class="btn small" id="acqCopy" type="button">${esc(t('acq_copy'))}</button></div>`;
  $('#acqCopy').onclick=async()=>{
    try{await navigator.clipboard.writeText(script);$('#acqCopy').textContent=t('acq_copied');}
    catch{prompt(t('copy_fail'),script);}
  };
}
/* ---- Discord share text ---- */
async function discordShare(btn){
  if(!current)return;
  const v=compute(current),u=current.profile.user;
  const top=Object.entries(v.groups).filter(([,x])=>x>0).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const site=location.protocol.startsWith('http')?location.origin+'/':'https://roblox-account-value-tw.vercel.app/';
  const text=[
    `## Roblox 帳號估價：${u.name}`,
    `**合理市場價：${nt(v.prices['合理市場價'])}**`,
    ...top.map(([k,x])=>`- ${k}：${nt(x*params.rate)}`),
    `> 帳齡 ${v.ageYears.toFixed(1)} 年・追蹤者 ${fmt(current.profile.counts.followers)}・估價僅供參考`,
    `估價網站：${site}`,
    DISCORD_INVITE_URL?`Discord：${DISCORD_INVITE_URL}`:'',
  ].filter(Boolean).join('\n');
  try{
    await navigator.clipboard.writeText(text);
    toast(t('discord_copied'));if(btn){const old=btn.textContent;btn.textContent=t('discord_copied');setTimeout(()=>{btn.textContent=old;},2000);}
  }catch{prompt(t('copy_fail'),text);}
}
/* ---- wiring ---- */
function gotoTab(tab){
  const b=$$('#mainTabs button').find(x=>x.dataset.tab===tab);
  if(b)b.click();
}
document.addEventListener('click',e=>{
  const ds=e.target.closest('#discordShare');
  if(ds){discordShare(ds);return;}
  const sb=e.target.closest('[data-seller]');
  if(sb){if($('#tab-marketplace').hidden)gotoTab('marketplace');showSeller(sb.dataset.seller);return;}
  const gt=e.target.closest('[data-goto-tab]');
  if(gt){gotoTab(gt.dataset.gotoTab);return;}
  const lf=e.target.closest('[data-listing-full]');
  if(lf){gotoTab('single');const u=$('#username');if(u){u.value=lf.dataset.listingFull;$('#searchForm')?.requestSubmit();window.scrollTo({top:0,behavior:'smooth'});}return;}
  const lc=e.target.closest('[data-listing-copy],[data-listing-share]');
  if(lc){
    const d=lc.dataset,est=d.acc?estStore.get(d.acc.toLowerCase()):null;
    const site=location.protocol.startsWith('http')?location.origin+'/':'https://roblox-account-value-tw.vercel.app/';
    const lines=[d.title||d.acc,'帳號：'+d.acc,'售價：'+nt(Number(d.price)||0)];
    if(est?.ok)lines.push('本站實時估價：'+nt(est.estimateTwd));
    if(est?.highlights?.headless)lines.push('含 Headless Horseman');
    if(est?.highlights?.korblox)lines.push('含 Korblox Deathspeaker');
    if(est?.highlights?.totalRap)lines.push('收藏品總 RAP：'+fmt(est.highlights.totalRap));
    if(d.seller)lines.push('賣家：'+d.seller);
    if(d.contact)lines.push('聯絡方式：'+d.contact);
    if(d.desc)lines.push(d.desc);
    lines.push(site);
    const text=lines.join('\n');
    if(lc.hasAttribute('data-listing-share')&&navigator.share){navigator.share({title:d.title||d.acc,text}).catch(()=>{});}
    else copyText(text,true).then(()=>toast(t('ld_copied')));
    return;
  }
  const vf=e.target.closest('[data-verify]');
  if(vf){
    if(typeof openVerify==='function')openVerify();
    else $('#loginBtn')?.click();
  }
});
const langSel=$('#langSel');
if(langSel)langSel.onchange=()=>{
  rvLang=langSel.value==='en'?'en':'zh';
  localStorage.setItem('rv_lang',rvLang);
  applyI18n();renderDashboard();
  if(marketLoaded)renderMarket();
  if(mp.loaded)renderMarketplace(true);
  if(!$('#tab-profile').hidden)renderProfile();
};
/* ---- tool UX: remember inputs, examples, Enter, history ---- */
const TOOL_INPUT_IDS=['safetyInput','watchInput','cmpA','cmpB','wflMine','wflTheirs','nvInput','acqInput','batchInput','username'];
function saveToolInputs(){
  const vals={};for(const id of TOOL_INPUT_IDS){const e=document.getElementById(id);if(e)vals[id]=e.value;}
  try{localStorage.setItem('rv_tool_inputs',JSON.stringify(vals));}catch{}
}
function restoreToolInputs(){
  let vals={};try{vals=JSON.parse(localStorage.getItem('rv_tool_inputs')||'{}');}catch{}
  for(const id of TOOL_INPUT_IDS){const e=document.getElementById(id);if(e&&vals[id]&&!e.value)e.value=vals[id];}
}
function toolHist(){try{return JSON.parse(localStorage.getItem('rv_tool_hist')||'{}');}catch{return{};}}
function pushToolHist(tool,label,vals){
  const h=toolHist();h[tool]=[{label,vals,at:Date.now()},...(h[tool]||[])].slice(0,5);
  try{localStorage.setItem('rv_tool_hist',JSON.stringify(h));}catch{}
  renderToolHist();
}
function renderToolHist(){
  const h=toolHist();
  $$('[data-hist]').forEach(box=>{
    const items=h[box.dataset.hist]||[];
    box.innerHTML=items.length?`<span class="small muted">${esc(t('hist_recent'))}：</span>`+items.map((x,i)=>`<button class="btn ghost small" type="button" data-hist-i="${i}">${esc(x.label)}</button>`).join('')+`<button class="btn ghost small" type="button" data-hist-clear>${esc(t('hist_clear'))}</button>`:'';
    box.querySelectorAll('[data-hist-i]').forEach(b=>b.onclick=()=>{
      const vals=items[+b.dataset.histI].vals||{};
      for(const[id,v]of Object.entries(vals)){const e=document.getElementById(id);if(e)e.value=v;}
      saveToolInputs();toast(t('hist_recent')+' ✓');
    });
    const c=box.querySelector('[data-hist-clear]');if(c)c.onclick=()=>{const hh=toolHist();delete hh[box.dataset.hist];try{localStorage.setItem('rv_tool_hist',JSON.stringify(hh));}catch{}renderToolHist();};
  });
}
const TOOL_EXAMPLES={
  safety:{safetyInput:'builderman'},
  cmp:{cmpA:'builderman',cmpB:'Roblox'},
  wfl:{wflMine:'Dominus Empyreus:900000',wflTheirs:'7654321\nCoolItem:50000'},
  nv:{nvInput:'builderman\nabcd\nCoolName123'},
  acq:{acqInput:'賣帳號 username: builderman，售價 NT$5000，有 Headless、Korblox，5000 Robux，2015 年帳號，信箱可換綁'},
};
function initToolUx(){
  restoreToolInputs();renderToolHist();
  for(const id of TOOL_INPUT_IDS){const e=document.getElementById(id);if(e)e.addEventListener('input',saveToolInputs);}
  $$('[data-example]').forEach(b=>b.onclick=()=>{
    const ex=TOOL_EXAMPLES[b.dataset.example]||{};
    for(const[id,v]of Object.entries(ex)){const e=document.getElementById(id);if(e)e.value=v;}
    saveToolInputs();toast('範例已帶入，按按鈕開始');
  });
  const enter=(id,fn,ctrl)=>{const e=document.getElementById(id);if(e)e.addEventListener('keydown',ev=>{
    if(ev.key==='Enter'&&(!ctrl||ev.ctrlKey||ev.metaKey)){ev.preventDefault();fn();}
  });};
  enter('safetyInput',()=>$('#safetyGo')?.click());
  enter('watchInput',()=>$('#watchAdd')?.click());
  enter('cmpA',()=>$('#cmpGo')?.click());enter('cmpB',()=>$('#cmpGo')?.click());
  enter('wflMine',()=>$('#wflGo')?.click(),true);enter('wflTheirs',()=>$('#wflGo')?.click(),true);
  enter('nvInput',()=>$('#nvGo')?.click(),true);
  enter('acqInput',()=>$('#acqGo')?.click(),true);
}
const bindTool=(id,fn)=>{const e=$(id);if(e)e.onclick=fn;};
bindTool('#cmpGo',compareAccounts);
bindTool('#wflGo',calcWfl);
bindTool('#nvGo',checkNames);
bindTool('#acqGo',acquireEval);
/* auth state changes (verify / logout) refresh visible platform tabs */
const authArea=$('#authArea');
if(authArea&&window.MutationObserver){
  new MutationObserver(()=>{
    if(!$('#tab-profile').hidden)loadProfile();
    if(mp.loaded&&!$('#tab-marketplace').hidden)renderMarketplace(true);
  }).observe(authArea,{childList:true,subtree:true});
}
window.Platform={
  rerenderAll(){renderDashboard();if(marketLoaded)renderMarket();if(mp.loaded)renderMarketplace(true);if(!$('#tab-profile').hidden)renderProfile();},
  onTab(tab){
    if(tab==='market'&&!marketLoaded)loadMarket();
    else if(tab==='market')renderMarket();
    if(tab==='marketplace')loadMarketplace(false);
    if(tab==='profile')loadProfile();
  },
  t,applyI18n,
};
applyI18n();
initToolUx();
loadDashboard();
