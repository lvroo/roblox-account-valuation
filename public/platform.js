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
 market_title:'市場行情',market_sub:'第三方市場刊登價彙整，只作參考，不要直接當成交價。',
 market_age_chart:'老帳號價值曲線（依建立年份，R$ 等值）',market_activity:'站內估價活躍走勢（每日平均估價）',
 market_activity_src:'本站估價紀錄',market_activity_none:'站內估價紀錄累積中，尚無足夠資料繪製走勢，不編造數字。',
 market_gp:'熱門 Game Pass 價格',market_toy:'toy code／禮品卡高價飾品',market_coll:'收藏品 Top RAP',
 col_game:'遊戲',col_name:'名稱',col_price_usd:'刊登價 US$',col_source:'來源',col_rap:'RAP',col_value:'Rolimons value',
 market_coll_meta:'收藏品指數：追蹤 {count} 件、{priced} 件有定價，中位 value {median} R$。',
 loading:'載入中…',load_fail:'資料載入失敗，請稍後再試。',no_data:'尚無資料',
 mp_title:'市集',mp_disclaimer_t:'重要提醒：',
 mp_disclaimer:'帳號買賣違反 Roblox 服務條款，帳號可能被找回或封禁。本站僅提供資訊媒合，不經手任何金流、不保證交易安全，也無法驗證賣家身分與帳號所有權。請自行評估風險，交易前務必確認信箱可換綁、道具欄公開核對資產。',
 mp_soon:'市集即將開放，站長設定中。',mp_listings:'帳號刊登',mp_wants:'買家求購',
 mp_search_ph:'搜尋標題或帳號',mp_max_ph:'最高價 NT$',mp_sort_new:'最新優先',mp_sort_asc:'價格低到高',mp_sort_desc:'價格高到低',
 mp_filter:'篩選',mp_seller:'賣家',mp_account:'帳號',mp_estimate:'本站估價',mp_est_loading:'本站估價計算中…',mp_est_fail:'無法估價',mp_est_auto:'系統自動計算，賣家不能改',mp_est_updated:'{time} 更新',mp_above:'高於估價 +{pct}%',mp_below:'低於估價 {pct}%',mp_fair:'接近估價 {pct}%',mp_inv_private:'道具欄未公開，可能低估',mp_est_notfound:'查無此帳號',mp_est_hint:'輸入帳號後自動算本站估價',mp_est_partial:'部分資料逾時，估價可能偏低',mp_contact:'聯絡方式',mp_posted:'發布於',
 mp_no_listings:'目前沒有符合的刊登。',mp_no_wants:'目前沒有買家求購。',mp_budget:'預算',mp_buyer:'買家',
 mp_post_listing:'發布刊登',mp_post_want:'發布求購',mp_trade:'成交回報＋給賣家評分',
 f_account:'帳號 username',f_title:'標題',f_price:'售價 NT$',f_desc:'說明',f_contact:'聯絡方式（僅顯示文字）',
 f_budget:'預算 NT$',f_counterparty:'賣家 username',f_trade_price:'成交價 NT$',f_rating:'評分（1–5 星）',f_comment:'評語（選填）',
 mp_fill_current:'帶入目前估價帳號',mp_submit_listing:'發布刊登',mp_submit_want:'發布求購',mp_submit_trade:'送出成交回報',
 mp_need_login:'發布與回報需要先驗證你的 Roblox 帳號（不用密碼）。',mp_verify:'驗證我的帳號',
 mp_posted_ok:'已發布。',mp_trade_ok:'成交回報已送出，謝謝。',mp_fill_none:'先在「單一估價」估一個帳號，再帶入。',
 mp_required:'請填必填欄位，價格需大於 0。',mp_rep:'賣家信譽',mp_rep_none:'這位賣家尚無成交評分。',
 mp_rep_summary:'{count} 筆成交回報，平均 {avg} 星',mp_close:'關閉',
 prof_title:'個人頁',prof_need_login:'驗證你的 Roblox 帳號後，這裡會顯示你的刊登、求購、成交回報、追蹤清單與估價歷史（不用密碼）。',
 prof_my_listings:'我的刊登',prof_my_wants:'我的求購',prof_my_trades:'我的成交回報',prof_watch:'追蹤清單',prof_history:'估價歷史',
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
 discord_copied:'Discord 分享文已複製',copy_fail:'自動複製失敗，請手動複製：',modal_cancel:'取消',modal_ok:'確定',modal_delete:'刪除',modal_send:'送出',modal_copy:'複製',modal_copied:'已複製',modal_copy_hint:'已全選，請按複製',msg_ph:'輸入想跟賣家說的話…',chat_today:'今天',chat_yesterday:'昨天',chat_you:'你',chat_start:'開始對話',chat_empty:'還沒有訊息，打聲招呼開始吧。',chat_pick:'從左邊選一個對話，或到刊登卡私訊賣家。',chat_search:'搜尋對話',chat_no_result:'找不到符合的對話。',chat_back:'返回對話列表',chat_read:'已讀',chat_sent:'已送出',chat_failed:'送出失敗',chat_retry:'重試',chat_new:'有新訊息',chat_warn:'防詐提醒：不要先匯款給陌生人，確認信箱可換綁與道具欄資產再交易。',chat_q1:'還在嗎？',chat_q2:'可以議價嗎？',chat_q3:'超商繳費可以嗎？',chat_q4:'什麼時候方便交易？',chat_report_desc:'檢舉這位賣家的刊登？站方會審核處理。',chat_report_nolisting:'此對話沒有關聯刊登，無法檢舉。',pin_title2:'交易 PIN',
 ld_detail:'查看詳情',ld_full:'完整估價',ld_copy:'複製刊登文',ld_share:'分享',ld_copied:'刊登文已複製',ld_age:'帳齡',ld_created:'建立於',ld_years:'{y} 年',ld_followers:'追蹤者',ld_friends:'好友',ld_verified:'已驗證徽章',ld_breakdown:'本站估價組成',ld_highlights:'主要資產亮點',ld_top_coll:'Top 收藏品',ld_total_rap:'收藏品總 RAP',ld_coll_count:'收藏品 {types} 種・{qty} 件',ld_notable_gp:'知名 Game Pass',ld_gp_count:'共 {n} 個計價 Game Pass',ld_bundles:'角色禮包',ld_bundle_count:'共 {n} 個禮包',ld_inv_public:'道具欄公開',ld_inv_private2:'道具欄未公開',ld_suggest:'建議售價區間',ld_quick:'快速成交',ld_fair2:'合理刊登',ld_opt:'樂觀',ld_rep_none2:'賣家尚無評價',ld_rep2:'賣家評價 {count} 筆・平均 {avg} 星',ld_prev_names:'曾用名 {n} 個',ld_risk:'風險調整 {pct}%',ld_loading_detail:'帳號資料載入中…',ld_ago_min:'{n} 分鐘前',ld_ago_hr:'{n} 小時前',ld_ago_day:'{n} 天前',ld_just:'剛剛',ld_official_count:'官方飾品 {n} 件',ld_ugc_count:'UGC 飾品 {n} 件',
 mp_count:'共 {n} 筆刊登',mp_wants_count:'共 {n} 筆需求',mp_clear:'清除篩選',mp_retry:'重試',
 mp_empty_t:'目前沒有符合的刊登',mp_empty_p:'換個關鍵字或放寬最高價試試；也可以發布第一筆刊登，讓買家找到你。',
 mp_want_empty_t:'目前沒有買家求購',mp_want_empty_p:'發布你的求購，寫清楚想要的帳號條件與預算，賣家會主動聯繫。',
 mp_post_first:'發布刊登',mp_optional:'選填（可不填）',mp_more_actions:'發布需求／成交回報',mp_suggest:'建議售價區間',mp_suggest_p:'依本站估價：快速成交約 {lo}、合理刊登約 {mid}、樂觀約 {hi}。點金額直接帶入售價。',
 mp_preview:'刊登預覽',mp_preview_p:'買家在市集會看到的樣子，發布前先確認。',mp_draft:'草稿已自動儲存',
 f_required:'必填',copy_result:'複製結果',hist_recent:'最近查詢',hist_clear:'清除',
 prof_empty_listings:'你還沒有刊登。去市集發布第一筆，買家就能搜尋到你。',prof_empty_wants:'你還沒有發布求購。去市集「發布」寫下想要的帳號和預算，賣家會主動聯繫。',
 prof_empty_watch:'追蹤清單是空的。到更多工具加入帳號，就能比對價格漲跌。',prof_goto_market:'去市集',prof_goto_tools:'去更多工具',
 market_guide_t:'價格怎麼看？來源說明',market_guide:'本頁價格來自第三方交易平台公開刊登（Eldorado、G2G、PlayerAuctions、U7BUY、ZeusX 等），逐項標來源與查核日期。刊登價普遍高於成交價，異常灌水與盜號低價已用中位數過濾；老帳號曲線依建立年份的空帳號市場行情，2014 年後為推估。站內活躍走勢只用本站真實估價紀錄，資料不足時不繪製、不編造。',
 mp_guide_t:'市集怎麼用？交易前必讀',mp_guide:'步驟：驗證帳號 → 發布刊登（可一鍵帶入目前估價與建議售價）→ 買家用你留的聯絡方式找你 → 成交後回報並給賣家評分。買家可先查賣家信譽、再用交易安全檢查核對帳號。注意：本站不經手金流、無法驗證所有權；不要先匯款給陌生人，確認信箱可換綁、道具欄公開核對資產再交易。',
 prof_guide_t:'個人頁說明',prof_guide:'這裡集中你的刊登、求購、成交回報、追蹤清單、估價歷史與快照。刊登與求購可隨時刪除；追蹤與快照驗證後同步雲端，換裝置也看得到。',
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
 market_title:'Market',market_sub:'Third-party listing prices for reference only — not sold prices.',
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
 mp_filter:'Filter',mp_seller:'Seller',mp_account:'Account',mp_estimate:'Site estimate',mp_est_loading:'Calculating site estimate…',mp_est_fail:'Cannot value',mp_est_auto:'Calculated by the system; sellers cannot edit it',mp_est_updated:'updated {time}',mp_above:'{pct}% above estimate',mp_below:'{pct}% vs estimate',mp_fair:'Near estimate {pct}%',mp_inv_private:'Inventory private; may be undervalued',mp_est_notfound:'Account not found',mp_est_hint:'Site estimate appears after entering the account',mp_est_partial:'Some data timed out; estimate may be low',mp_contact:'Contact',mp_posted:'Posted',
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
 discord_copied:'Discord share text copied',copy_fail:'Auto-copy failed; copy manually:',modal_cancel:'Cancel',modal_ok:'OK',modal_delete:'Delete',modal_send:'Send',modal_copy:'Copy',modal_copied:'Copied',modal_copy_hint:'Selected — press copy',msg_ph:'Type your message to the seller…',chat_today:'Today',chat_yesterday:'Yesterday',chat_you:'You',chat_start:'Start chatting',chat_empty:'No messages yet. Say hello to start.',chat_pick:'Pick a conversation, or message a seller from a listing.',chat_search:'Search conversations',chat_no_result:'No matching conversations.',chat_back:'Back to conversations',chat_read:'Read',chat_sent:'Sent',chat_failed:'Failed',chat_retry:'Retry',chat_new:'New message',chat_warn:'Safety: never pay a stranger first; verify email transfer and inventory before trading.',chat_q1:'Is this still available?',chat_q2:'Is the price negotiable?',chat_q3:'Can I pay at a convenience store?',chat_q4:'When can we trade?',chat_report_desc:'Report this seller listing for review?',chat_report_nolisting:'No listing linked to this chat.',pin_title2:'Trade PIN',
 ld_detail:'Details',ld_full:'Full valuation',ld_copy:'Copy listing',ld_share:'Share',ld_copied:'Listing copied',ld_age:'Account age',ld_created:'Created',ld_years:'{y} years',ld_followers:'Followers',ld_friends:'Friends',ld_verified:'Verified badge',ld_breakdown:'Site estimate breakdown',ld_highlights:'Key assets',ld_top_coll:'Top collectibles',ld_total_rap:'Total collectible RAP',ld_coll_count:'{types} collectible types · {qty} items',ld_notable_gp:'Notable Game Passes',ld_gp_count:'{n} priced Game Passes',ld_bundles:'Bundles',ld_bundle_count:'{n} bundles',ld_inv_public:'Inventory public',ld_inv_private2:'Inventory private',ld_suggest:'Suggested price range',ld_quick:'Quick sale',ld_fair2:'Fair listing',ld_opt:'Optimistic',ld_rep_none2:'No seller ratings yet',ld_rep2:'Seller: {count} ratings · avg {avg} stars',ld_prev_names:'{n} previous names',ld_risk:'Risk adjustment {pct}%',ld_loading_detail:'Loading account data…',ld_ago_min:'{n} min ago',ld_ago_hr:'{n} hr ago',ld_ago_day:'{n} days ago',ld_just:'Just now',ld_official_count:'{n} official accessories',ld_ugc_count:'{n} UGC accessories',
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
/* v4.0 i18n additions: zh/en complete; zh-CN/ja cover main strings,
   missing keys fall back to zh via t(). */
Object.assign(I18N.zh,{
 sub_listings:'刊登',sub_wants:'求購',sub_post:'發布',sub_inbox:'私訊・出價',sub_discuss:'討論',
 sub_overview:'總覽',sub_mine:'我的',sub_favorites:'收藏',sub_settings:'設定',
 not_configured:'此功能資料庫尚未設定，站長設定中，暫時無法使用。',retryable_error:'操作失敗，請稍後再試。',need_login_action:'請先驗證你的 Roblox 帳號再操作（不用密碼）。',
 own_verified:'所有權已驗證',own_unverified:'所有權未驗證',promoted:'置頂',auction:'拍賣',sale:'出售',all_types:'全部類型',
 auction_ends:'拍賣截止',auction_ended:'拍賣已結束',highest_bid:'目前最高出價',no_bids:'尚無出價',expires:'到期',expired:'已到期',
 anomaly_warn:'異常警告',anomaly_note:'此刊登價格或資料與估價落差異常，請提高警覺、仔細核對。',
 seller_verified:'已驗證賣家',seller_trades:'成交 {n}',seller_positive:'好評率 {n}%',seller_listings:'刊登 {n}',seller_blacklisted:'黑名單',
 fav_add:'收藏',fav_remove:'取消收藏',report:'檢舉',report_reason:'檢舉原因',report_submit:'送出檢舉',report_ok:'檢舉已送出，謝謝。',
 report_scam:'疑似詐騙',report_fake:'假刊登／冒名',report_price:'價格異常',report_abuse:'不當內容',report_other:'其他',report_detail:'補充說明（選填）',
 msg_seller:'私訊賣家',make_offer:'出價',place_bid:'競標出價',offer_amount:'出價金額 NT$',offer_ok:'出價已送出。',bid_ok:'競標已送出。',
 follow_seller:'追蹤賣家',following:'已追蹤',unfollow:'取消追蹤',seller_page:'賣家主頁',
 adv_filter:'進階篩選',f_min_price:'最低價 NT$',f_age_min:'帳齡下限（年）',f_discount:'低於估價至少 %',f_has_headless:'有 Headless',f_has_korblox:'有 Korblox',
 sort_discount:'折扣最高',sort_estimate:'估價最高',filter_pending:'估價計算中，篩選會在估價完成後自動套用。',
 avatar_full:'穿搭大圖',top_coll_imgs:'Top 收藏品圖片',no_official_img:'官方無圖',video:'影片',
 antifraud_t:'交易防詐清單',antifraud_items:'不要先匯款給陌生人；確認信箱可換綁；要求賣家公開道具欄核對資產；價格異常便宜要提高警覺；保留對話與交易紀錄；帳號買賣違反 Roblox 條款，可能被找回或封禁。',
 similar_t:'相似成交參考',similar_none:'尚無相似成交參考資料。',
 advice_t:'估價說明與售價建議',advice_top:'估價主要來自「{label}」（{nt}，約 {pct}%）。',advice_below:'售價低於估價 {pct}%，看起來划算，但請先核對資產與賣家信譽，異常便宜可能是詐騙。',advice_above:'售價高於估價 {pct}%，建議議價或比較其他刊登。',advice_fair:'售價接近估價，屬於合理區間。',advice_note:'以上為規則式說明，僅供參考，不保證成交價。',
 health_t:'帳號健檢評分',health_inv_public:'道具欄公開 +25',health_inv_private:'道具欄未公開 +0',health_age:'帳齡 {y} 年 +{n}',health_prev:'曾用名 {n} 個 {pts}',health_risk:'風險調整 {pct}% {pts}',health_followers:'追蹤者 {n} +{pts}',health_note:'依公開資料計算，僅供參考。',
 f_type:'刊登類型',f_auction_end:'拍賣截止時間',f_video:'影片連結（YouTube／TikTok，選填）',
 account_locked:'只能刊登自己已驗證的帳號，帳號欄已鎖定。',account_lock_hint:'驗證帳號後自動帶入並鎖定，避免冒名刊登。',
 msg_title:'私訊',msg_empty:'尚無對話。從刊登卡私訊賣家開始。',msg_reply_ph:'輸入回覆…',msg_send:'送出',msg_ok:'私訊已送出。',msg_unread:'未讀 {n}',
 offers_received:'我收到的出價',offers_mine:'我出的出價',offers_empty:'尚無出價。',offer_accept:'接受',offer_reject:'拒絕',offer_counter:'還價',offer_counter_ph:'還價金額 NT$',offer_status:'狀態',
 disc_title:'討論區',disc_all:'全部',disc_general:'一般',disc_trade:'交易',disc_help:'求助',disc_showcase:'曬帳號',
 disc_new:'發文',disc_post_title:'標題',disc_body:'內容',disc_submit:'發布貼文',disc_reply:'回覆',disc_reply_ph:'寫下你的回覆…',disc_replies:'{n} 則回覆',disc_empty:'尚無貼文，來發第一篇。',disc_ok:'貼文已發布。',disc_reply_ok:'回覆已送出。',
 points:'點數',checkin:'每日簽到',checkin_done:'今日已簽到',checkin_ok:'簽到成功',checkin_streak:'連續簽到 {n} 天',
 tasks:'每日任務',task_done:'已完成',task_claim:'領取',invite_code:'我的邀請碼',invite_copy:'複製邀請碼',invite_redeem:'兌換邀請碼',invite_ph:'輸入邀請碼',invite_ok:'邀請碼兌換成功。',
 achievements:'成就徽章',ach_locked:'未解鎖',
 ach_first_listing:'首次刊登',ach_first_trade:'首次成交',ach_first_rating:'首次評價',ach_checkin7:'簽到 7 天',ach_fav10:'收藏 10 件',ach_follow:'追蹤賣家',ach_discuss:'參與討論',ach_offer:'首次出價',
 notif_title:'通知中心',notif_empty:'尚無通知。',notif_read_all:'全部已讀',notif_unread:'未讀 {n}',
 batch_delete:'批次刪除',batch_renew:'批次續刊',batch_promote:'批次置頂',renew:'續刊',promote:'置頂推廣',select_all:'全選',
 pin_prompt:'此操作需要交易 PIN，請輸入 PIN：',pin_title:'交易 PIN',pin_set:'設定／變更 PIN',pin_current:'目前 PIN（首次設定免填）',pin_new:'新 PIN（4–8 位數字）',pin_status_set:'已設定 PIN',pin_status_none:'尚未設定 PIN',pin_ok:'PIN 已更新。',
 discord_wh:'Discord Webhook 網址',discord_wh_hint:'價格提醒等通知會同步發到你的 Discord 頻道。',discord_save:'儲存 Webhook',discord_test:'測試發送',discord_ok:'已儲存。',discord_test_ok:'測試訊息已發送，請查看 Discord。',
 ticket_title:'客服工單',ticket_subject:'主旨',ticket_body:'問題描述',ticket_category:'分類',ticket_submit:'送出工單',ticket_ok:'工單已送出。',ticket_empty:'尚無工單。',ticket_status:'狀態',
 fav_empty:'尚無收藏。在刊登卡按愛心即可收藏。',fav_price_drop:'已降價：收藏時 {old}，現在 {now}',fav_price_up:'已漲價：收藏時 {old}，現在 {now}',
 market_history:'價格歷史走勢',market_index:'市場指數與漲跌榜',market_hot:'熱門資產榜',market_forecast:'價格預測',forecast_note:'依歷史線性趨勢推估，僅供參考，不保證未來價格。',forecast_next:'下一期推估',
 announcement:'公告',ad_label:'廣告',rank_sellers:'賣家信譽榜',
 share_copied:'分享連結已複製',copy_link:'複製連結',
 my_reports:'我的檢舉',report_status:'狀態',
 seller_page_listings:'他的刊登',seller_page_ratings:'評價',seller_page_stats:'統計',
 days_left:'剩 {n} 天',hours_left:'剩 {n} 小時',mins_left:'剩 {n} 分鐘',
});
Object.assign(I18N.en,{
 sub_listings:'Listings',sub_wants:'Wanted',sub_post:'Post',sub_inbox:'Messages & offers',sub_discuss:'Discussion',
 sub_overview:'Overview',sub_mine:'Mine',sub_favorites:'Favorites',sub_settings:'Settings',
 not_configured:'This feature\'s database is not set up yet; unavailable for now.',retryable_error:'Something went wrong. Please try again later.',need_login_action:'Verify your Roblox account first (no password).',
 own_verified:'Ownership verified',own_unverified:'Ownership unverified',promoted:'Promoted',auction:'Auction',sale:'For sale',all_types:'All types',
 auction_ends:'Auction ends',auction_ended:'Auction ended',highest_bid:'Highest bid',no_bids:'No bids yet',expires:'Expires',expired:'Expired',
 anomaly_warn:'Anomaly warning',anomaly_note:'This listing\'s price or data differs unusually from the estimate. Be careful and verify.',
 seller_verified:'Verified seller',seller_trades:'{n} trades',seller_positive:'{n}% positive',seller_listings:'{n} listings',seller_blacklisted:'Blacklisted',
 fav_add:'Favorite',fav_remove:'Unfavorite',report:'Report',report_reason:'Report reason',report_submit:'Submit report',report_ok:'Report submitted. Thank you.',
 report_scam:'Suspected scam',report_fake:'Fake / impersonation',report_price:'Abnormal price',report_abuse:'Inappropriate content',report_other:'Other',report_detail:'Details (optional)',
 msg_seller:'Message seller',make_offer:'Make offer',place_bid:'Place bid',offer_amount:'Offer NT$',offer_ok:'Offer sent.',bid_ok:'Bid placed.',
 follow_seller:'Follow seller',following:'Following',unfollow:'Unfollow',seller_page:'Seller page',
 adv_filter:'Advanced filters',f_min_price:'Min price NT$',f_age_min:'Min account age (years)',f_discount:'At least % below estimate',f_has_headless:'Has Headless',f_has_korblox:'Has Korblox',
 sort_discount:'Biggest discount',sort_estimate:'Highest estimate',filter_pending:'Estimates loading; filters apply automatically when ready.',
 avatar_full:'Full outfit',top_coll_imgs:'Top collectible images',no_official_img:'No official image',video:'Video',
 antifraud_t:'Anti-scam checklist',antifraud_items:'Never pay strangers upfront; confirm the email can be changed; ask the seller to make inventory public and verify assets; be wary of abnormally cheap prices; keep chat and transaction records; account trading violates Roblox ToS and accounts may be recovered or banned.',
 similar_t:'Similar sold references',similar_none:'No similar sold references yet.',
 advice_t:'Estimate explanation & price advice',advice_top:'The estimate mainly comes from "{label}" ({nt}, about {pct}%).',advice_below:'Priced {pct}% below estimate — looks like a deal, but verify assets and seller reputation first; abnormally cheap can mean a scam.',advice_above:'Priced {pct}% above estimate — consider negotiating or comparing other listings.',advice_fair:'Priced near the estimate, a reasonable range.',advice_note:'Rule-based explanation for reference only; no guaranteed sale price.',
 health_t:'Account health score',health_inv_public:'Inventory public +25',health_inv_private:'Inventory private +0',health_age:'Age {y} years +{n}',health_prev:'{n} previous names {pts}',health_risk:'Risk adjustment {pct}% {pts}',health_followers:'{n} followers +{pts}',health_note:'From public data, for reference only.',
 f_type:'Listing type',f_auction_end:'Auction end time',f_video:'Video link (YouTube/TikTok, optional)',
 account_locked:'You can only list your own verified account; the field is locked.',account_lock_hint:'Filled and locked after verification to prevent impersonation.',
 msg_title:'Messages',msg_empty:'No conversations yet. Message a seller from a listing.',msg_reply_ph:'Type a reply…',msg_send:'Send',msg_ok:'Message sent.',msg_unread:'{n} unread',
 offers_received:'Offers received',offers_mine:'My offers',offers_empty:'No offers yet.',offer_accept:'Accept',offer_reject:'Reject',offer_counter:'Counter',offer_counter_ph:'Counter NT$',offer_status:'Status',
 disc_title:'Discussion',disc_all:'All',disc_general:'General',disc_trade:'Trading',disc_help:'Help',disc_showcase:'Showcase',
 disc_new:'New post',disc_post_title:'Title',disc_body:'Body',disc_submit:'Post',disc_reply:'Reply',disc_reply_ph:'Write a reply…',disc_replies:'{n} replies',disc_empty:'No posts yet. Start the first one.',disc_ok:'Post published.',disc_reply_ok:'Reply sent.',
 points:'Points',checkin:'Daily check-in',checkin_done:'Checked in today',checkin_ok:'Check-in complete',checkin_streak:'{n}-day streak',
 tasks:'Daily tasks',task_done:'Done',task_claim:'Claim',invite_code:'My invite code',invite_copy:'Copy invite code',invite_redeem:'Redeem invite code',invite_ph:'Enter invite code',invite_ok:'Invite code redeemed.',
 achievements:'Achievements',ach_locked:'Locked',
 ach_first_listing:'First listing',ach_first_trade:'First trade',ach_first_rating:'First rating',ach_checkin7:'7-day check-in',ach_fav10:'10 favorites',ach_follow:'Follow a seller',ach_discuss:'Join discussion',ach_offer:'First offer',
 notif_title:'Notifications',notif_empty:'No notifications.',notif_read_all:'Mark all read',notif_unread:'{n} unread',
 batch_delete:'Delete selected',batch_renew:'Renew selected',batch_promote:'Promote selected',renew:'Renew',promote:'Promote',select_all:'Select all',
 pin_prompt:'This action needs your trade PIN. Enter PIN:',pin_title:'Trade PIN',pin_set:'Set / change PIN',pin_current:'Current PIN (blank if first time)',pin_new:'New PIN (4–8 digits)',pin_status_set:'PIN is set',pin_status_none:'No PIN set yet',pin_ok:'PIN updated.',
 discord_wh:'Discord webhook URL',discord_wh_hint:'Price alerts and notifications are also sent to your Discord channel.',discord_save:'Save webhook',discord_test:'Send test',discord_ok:'Saved.',discord_test_ok:'Test message sent; check Discord.',
 ticket_title:'Support tickets',ticket_subject:'Subject',ticket_body:'Describe the issue',ticket_category:'Category',ticket_submit:'Submit ticket',ticket_ok:'Ticket submitted.',ticket_empty:'No tickets yet.',ticket_status:'Status',
 fav_empty:'No favorites yet. Tap the heart on a listing.',fav_price_drop:'Price dropped: {old} when saved, now {now}',fav_price_up:'Price rose: {old} when saved, now {now}',
 market_history:'Price history',market_index:'Market index & movers',market_hot:'Hot assets',market_forecast:'Price forecast',forecast_note:'Linear-trend extrapolation from history; reference only, no guarantee.',forecast_next:'Next-period estimate',
 announcement:'Announcement',ad_label:'Ad',rank_sellers:'Top sellers',
 share_copied:'Share link copied',copy_link:'Copy link',
 my_reports:'My reports',report_status:'Status',
 seller_page_listings:'Their listings',seller_page_ratings:'Ratings',seller_page_stats:'Stats',
 days_left:'{n} days left',hours_left:'{n} hr left',mins_left:'{n} min left',
});
I18N['zh-CN']={logo:'账号一键估价',tab_single:'单一估价',tab_batch:'批量估价',tab_snapshots:'快照记录',tab_params:'估价参数',tab_tools:'更多工具',tab_market:'市场行情',tab_marketplace:'市集',tab_profile:'个人页',hero_title:'输入 username，一键完整估价',search_btn:'开始估价',mp_title:'市集',sub_listings:'刊登',sub_wants:'需求',sub_post:'发布',sub_inbox:'私讯・出价',sub_discuss:'讨论',sub_overview:'总览',sub_mine:'我的刊登',sub_favorites:'收藏',sub_settings:'设置',prof_title:'个人页',market_title:'市场行情',loading:'载入中…',no_data:'尚无数据',points:'点数',checkin:'每日签到',notif_title:'通知中心',achievements:'成就徽章',fav_add:'收藏',report:'检举',msg_seller:'私讯卖家',make_offer:'出价',follow_seller:'追踪卖家',adv_filter:'进阶筛选',own_verified:'所有权已验证',promoted:'置顶',auction:'拍卖',sale:'出售'};
I18N.ja={logo:'アカウント一括査定',tab_single:'単体査定',tab_batch:'一括査定',tab_snapshots:'スナップショット',tab_params:'査定パラメータ',tab_tools:'その他のツール',tab_market:'市場相場',tab_marketplace:'マーケット',tab_profile:'マイページ',hero_title:'usernameを入力して一括査定',search_btn:'査定開始',mp_title:'マーケット',sub_listings:'出品',sub_wants:'リクエスト',sub_post:'投稿',sub_inbox:'メッセージ・オファー',sub_discuss:'掲示板',sub_overview:'概要',sub_mine:'自分の出品',sub_favorites:'お気に入り',sub_settings:'設定',prof_title:'マイページ',market_title:'市場相場',loading:'読み込み中…',no_data:'データなし',points:'ポイント',checkin:'デイリーチェックイン',notif_title:'通知',achievements:'実績',fav_add:'お気に入り',report:'通報',msg_seller:'出品者に連絡',make_offer:'オファー',follow_seller:'フォロー',adv_filter:'詳細フィルター',own_verified:'所有権確認済み',promoted:'おすすめ',auction:'オークション',sale:'販売'};
/* v5.0 好懂化新字串：繁中＋英文；簡中/日文缺字時 t() fallback 繁中。 */
Object.assign(I18N.zh,{disc_account:'帳號問題',disc_bug:'網站問題',disc_other:'其他',
 term_estimate:'本站估價＝系統依公開資料即時算的參考價，賣家不能改',
 term_rep:'信譽＝買家成交回報的評分，筆數越多越可信',
 term_rap:'RAP＝Roblox 官方近期平均成交價，不是保證成交價',
 mp_howto:'怎麼用：先看售價和「本站估價」差多少，點「查看詳情」核對資產，再私訊賣家。交易前確認信箱可換綁，不要先匯款給陌生人。',
 mp_post_howto:'發布步驟：1 選帳號（自動帶入你的帳號）→ 2 填標題和售價（可參考本站估價建議）→ 3 填聯絡方式 → 4 看預覽後按發布。',
 prof_howto:'怎麼用：先在總覽簽到領點數、看通知；出售中的帳號到「我的」管理；喜歡的刊登在「收藏」。',
 market_howto:'怎麼看：先看上方四個指數，再看行情日報與圖表，最後查下方價格表；每項都標來源與查核日期，刊登價通常比成交價高。',
 inbox_howto:'左邊選對話，右邊聊天。出價在下方「收到的出價」接受或拒絕；不要在私訊裡給密碼或先匯款。',
 offer_hint:'出價後賣家會收到通知，接受與否由賣家決定；這不是付款。',
 field_title_hint:'例：2015 老帳號＋Headless，信箱可換綁',
 field_price_hint:'例：3000。不知道定多少，先看下方本站估價建議。',
 field_contact_hint:'例：Discord 名稱或站內私訊。不要填密碼。',
 field_desc_hint:'寫清楚資產、信箱能不能換綁、交易方式，買家比較敢出價。',
 field_budget_hint:'例：2000，你最多願意出多少台幣。',
 field_counterparty_hint:'跟你成交的賣家 username，例：builderman',
 err_next:'請檢查網路和輸入內容後再試一次；一直失敗可以到個人頁的客服工單回報。',
 empty_next_market:'下一步：清除篩選看看，或發布第一筆刊登。',
 chat_empty_next:'下一步：去市集找喜歡的刊登，點「私訊賣家」開始聊天。',
 points_howto:'點數怎麼來：每日簽到、完成每日任務、邀請朋友。點數可用於置頂刊登等功能。',
 disc_howto:'討論區可以問估價、交易經驗和求助。不要貼密碼或個人資料；看到詐騙刊登請用檢舉。',
 pin_howto:'PIN 是刪除刊登等重要操作前的二次確認，4–8 位數字。忘記 PIN 會無法刪除刊登，請記好。'});
Object.assign(I18N.en,{disc_account:'Account issue',disc_bug:'Site issue',disc_other:'Other',
 term_estimate:'Site estimate = calculated live from public data; sellers cannot edit it',
 term_rep:'Reputation = ratings from buyer trade reports; more reports, more reliable',
 term_rap:'RAP = Roblox recent average price, not a guaranteed sale price',
 mp_howto:'How to use: compare the price with the site estimate, open details to verify assets, then message the seller. Confirm the email can be changed before trading; never pay a stranger first.',
 mp_post_howto:'Steps: 1 account (auto-filled) → 2 title and price (see the estimate suggestion) → 3 contact → 4 preview and post.',
 prof_howto:'How to use: check in and read notifications in Overview, manage selling accounts under Mine, and saved listings under Favorites.',
 market_howto:'How to read: start with the four index cards, then the daily report and charts, then the price tables. Every item shows its source and check date; listings are usually above sale prices.',
 inbox_howto:'Pick a conversation on the left and chat on the right. Accept or reject offers below; never share your password or pay first in chat.',
 offer_hint:'The seller gets notified and decides; this is not a payment.',
 field_title_hint:'e.g. 2015 account + Headless, email changeable',
 field_price_hint:'e.g. 3000. Not sure? See the site estimate suggestion below.',
 field_contact_hint:'e.g. your Discord name or site messages. Never enter a password.',
 field_desc_hint:'List assets, whether the email can be changed, and how you trade.',
 field_budget_hint:'e.g. 2000, the most you will pay in TWD.',
 field_counterparty_hint:'Seller username you traded with, e.g. builderman',
 err_next:'Check your network and input, then try again; if it keeps failing, open a support ticket on your profile page.',
 empty_next_market:'Next: clear filters, or post the first listing.',
 chat_empty_next:'Next: find a listing in the marketplace and tap Message seller.',
 points_howto:'Earn points by daily check-in, daily tasks and invites. Spend them on promoted listings and more.',
 disc_howto:'Ask about valuations, trading and help here. Never post passwords or personal data; report scam listings.',
 pin_howto:'Your PIN confirms sensitive actions like deleting listings (4-8 digits). Keep it safe; without it you cannot delete listings.'});
/* v5.2 交易進度 / 刊登訂閱 / 行情日報文案 */
Object.assign(I18N.zh,{
 flow_title:'交易進度',flow_howto:'出價後依序是：賣家確認 → 成交回報 → 評價，每筆都寫下一步。本站不經手付款，交易前確認信箱可換綁、不要先匯款。',
 flow_offer:'出價',flow_confirm:'賣家確認',flow_trade:'成交回報',flow_rating:'評價',
 flow_empty:'還沒有交易進度。去市集對喜歡的刊登出價，或成交後回報，就會出現在這裡。',
 flow_role_seller:'你是賣家',flow_role_bidder:'你是買家',flow_role_reporter:'你回報的成交',flow_role_counterparty:'對方回報的成交',
 flow_next_respond_offer:'下一步：接受、拒絕或還價這筆出價（在下方「我收到的出價」操作）。',
 flow_next_wait_seller:'下一步：等賣家接受、拒絕或還價；可以先私訊賣家確認細節。',
 flow_next_countered_bidder:'賣家還價了。下一步：私訊確認是否接受還價，或重新出價。',
 flow_next_countered_seller:'你已還價。下一步：等買家回覆，或私訊確認。',
 flow_next_report_trade:'已確認價格。成交完成後，下一步是回報成交並給對方評價。',
 flow_next_rate:'已回報成交。下一步：補上評價，幫助其他人判斷信譽。',
 flow_next_done:'這筆交易已完成，謝謝回報。',flow_next_rejected:'賣家婉拒了這筆出價，可以看看其他刊登。',
 flow_report_btn:'去回報成交',flow_unknown:'站外進行',
 sub_title:'新刊登通知訂閱',sub_howto:'設定條件後，符合的新刊登上架就會收到站內通知。至少填一個條件；標籤要全部符合，道具欄未公開的帳號可能漏通知。',
 sub_keyword:'關鍵字（標題或帳號包含）',sub_keyword_ph:'例：Headless、2015、Dark Blade',
 sub_max:'價格上限 NT$（可留空）',sub_min_est:'最低本站估價 NT$（可留空）',
 sub_add:'新增訂閱',sub_empty:'還沒有訂閱。設定條件後，符合的新刊登會通知你。',
 sub_not_ready:'訂閱功能尚未啟用，請站長在 Supabase 執行 supabase-v5.2.sql 後再試；其他功能不受影響。',
 sub_on:'通知中',sub_off:'已暫停',sub_pause:'暫停',sub_resume:'恢復',sub_delete:'刪除訂閱',sub_added:'訂閱已新增，符合的新刊登會通知你。',
 sub_tag_headless:'有 Headless',sub_tag_korblox:'有 Korblox',sub_tag_auction:'拍賣',sub_tag_sale:'一般出售',
 sub_cond_keyword:'關鍵字「{v}」',sub_cond_max:'售價 ≤ {v}',sub_cond_min:'估價 ≥ {v}',
 daily_title:'行情日報',daily_howto:'只用站內真實紀錄整理當天（台北時間）的新刊登、成交回報、出價與估價搜尋；沒有資料顯示「—」，不推估。',
 daily_date:'日期',daily_load:'看這天',daily_new_listings:'新刊登',daily_active:'目前上架中',
 daily_median_price:'新刊登售價中位',daily_median_est:'新刊登估價中位',
 daily_trades:'成交回報',daily_median_trade:'回報成交價中位',daily_avg_rating:'平均評價',
 daily_offers:'出價',daily_accepted:'已接受出價',daily_searches:'估價搜尋',daily_search_median:'搜尋估價中位',
 daily_hot:'熱門搜尋帳號',daily_newest:'當天最新刊登',daily_items:'行情快照',daily_movers:'快照漲跌',
 daily_no_data:'這天尚無足夠紀錄，以下顯示「—」的項目代表沒有資料，不是 0。',
 daily_snapshot_date:'快照日期 {d}',daily_count:'{n} 筆'});
Object.assign(I18N.en,{
 flow_title:'Trade progress',flow_howto:'After an offer: seller confirms, then trade report, then rating. This list is derived from site records. The site never handles payments; confirm email changeability and never pay a stranger first.',
 flow_offer:'Offer',flow_confirm:'Seller confirms',flow_trade:'Trade report',flow_rating:'Rating',
 flow_empty:'No trade progress yet. Make an offer in the marketplace, or report a completed trade.',
 flow_role_seller:'You are the seller',flow_role_bidder:'You are the buyer',flow_role_reporter:'Reported by you',flow_role_counterparty:'Reported by them',
 flow_next_respond_offer:'Next: accept, reject or counter this offer below.',
 flow_next_wait_seller:'Next: wait for the seller to accept, reject or counter. You can message them meanwhile.',
 flow_next_countered_bidder:'The seller countered. Next: message them to confirm, or make a new offer.',
 flow_next_countered_seller:'You countered. Next: wait for the buyer, or message them.',
 flow_next_report_trade:'Price agreed. After the trade completes, report it and rate the other side.',
 flow_next_rate:'Trade reported. Next: add a rating to help others judge reputation.',
 flow_next_done:'This trade is complete. Thanks for reporting.',flow_next_rejected:'The seller declined this offer. Try other listings.',
 flow_report_btn:'Report trade',flow_unknown:'Off-site',
 sub_title:'New listing alerts',sub_howto:'Get a site notification when a new listing matches. Set at least one condition; all tags must match. Headless/Korblox use public data at posting time, so private inventories may be missed.',
 sub_keyword:'Keyword (in title or account)',sub_keyword_ph:'e.g. Headless, 2015, Dark Blade',
 sub_max:'Max price NT$ (optional)',sub_min_est:'Min site estimate NT$ (optional)',
 sub_add:'Add alert',sub_empty:'No alerts yet. Matching new listings will notify you.',
 sub_not_ready:'Alerts are not enabled yet; the owner needs to run supabase-v5.2.sql in Supabase. Other features are unaffected.',
 sub_on:'On',sub_off:'Paused',sub_pause:'Pause',sub_resume:'Resume',sub_delete:'Delete alert',sub_added:'Alert added. Matching new listings will notify you.',
 sub_tag_headless:'Has Headless',sub_tag_korblox:'Has Korblox',sub_tag_auction:'Auction',sub_tag_sale:'Fixed price',
 sub_cond_keyword:'keyword "{v}"',sub_cond_max:'price ≤ {v}',sub_cond_min:'estimate ≥ {v}',
 daily_title:'Daily market report',daily_howto:'Built only from real site records for the day (Taipei time): new listings, trade reports, offers and valuation searches. Missing data shows "—", never estimated. Listing prices are asking prices, not sold prices.',
 daily_date:'Date',daily_load:'View day',daily_new_listings:'New listings',daily_active:'Currently listed',
 daily_median_price:'Median asking price',daily_median_est:'Median estimate',
 daily_trades:'Trade reports',daily_median_trade:'Median reported price',daily_avg_rating:'Average rating',
 daily_offers:'Offers',daily_accepted:'Accepted offers',daily_searches:'Valuation searches',daily_search_median:'Median searched estimate',
 daily_hot:'Hot searched accounts',daily_newest:'Newest listings that day',daily_items:'Price snapshots',daily_movers:'Snapshot movers',
 daily_no_data:'Not enough records that day; "—" means no data, not zero.',
 daily_snapshot_date:'Snapshot date {d}',daily_count:'{n}'});
/* v5.3 全功能整理文案：頁首一句話、區段說明、狀態白話 */
Object.assign(I18N.zh,{
 dash_lead:'先看四個市場指數，再看最新刊登；價格都是第三方刊登價，只作參考。',
 dash_latest_lead:'先看售價和本站估價差多少，點「查看詳情」核對資產，再私訊賣家。',
 mp_lead:'買家看刊登、賣家發布帳號；本站估價由系統即時算，賣家不能改。',
 prof_lead:'你的刊登、收藏、點數與通知都在這裡管理。',
 wants_lead:'買家寫下想要的帳號和預算，賣家看到會主動聯繫；要發布求購到「發布」分頁。',
 want_post_howto:'寫清楚想要的條件和預算上限，賣家比較容易判斷要不要聯繫你。',
 trade_howto:'成交後回報價格並給賣家評分，幫助其他人判斷信譽；不要回報未成交的交易。',
 offers_title:'出價管理',offers_lead:'收到的出價可以接受、拒絕或還價；接受不代表已付款，交易細節請私訊確認。',
 fav_lead:'收藏的刊登降價時會通知你；點卡片上的愛心可以取消收藏。',
 settings_title:'安全與通知',settings_lead:'交易 PIN 保護刪除刊登等重要操作；Discord 通知把價格提醒同步到你的頻道。',
 ticket_lead:'網站或交易有問題在這裡送出，站方會依工單處理；不要在工單裡貼密碼。',
 my_tickets:'我的工單',show_more:'展開其餘 {n} 筆',adv_active:'已套用 {n} 項',
 group_account:'帳號與標題',group_price:'售價與類型',group_contact:'聯絡方式',
 type_hint:'預設一般出售；選拍賣要填截止時間',auction_req:'拍賣時必填，要選未來的時間',
 batch_hint:'勾選刊登後，可批次續刊、置頂或刪除。',
 mine_lead:'管理你出售中的刊登、求購與成交回報；刪除前會再確認一次。',
 ach_lead:'完成刊登、成交、簽到等里程碑自動解鎖，不用另外領取。',
 market_history_lead:'依每日價格快照畫的走勢，資料不足時不繪製、不編造。',
 market_index_lead:'依快照期間漲跌幅排序，預測只作參考。',
 market_hot_lead:'近期最受關注的資產，依站內紀錄整理。',
 offer_kind_offer:'出價',offer_kind_bid:'競標',
 offer_st_pending:'待回覆',offer_st_accepted:'已接受',offer_st_rejected:'已拒絕',
 offer_st_countered:'已還價',offer_st_expired:'已到期',offer_st_cancelled:'已取消',offer_st_completed:'已完成',
 rep_st_pending:'待處理',rep_st_approved:'已處理',rep_st_rejected:'未成立',rep_st_dismissed:'已結案',rep_st_resolved:'已處理',
 offer_respond_ok:'已回覆這筆出價。',
 empty_next_offers:'下一步：去市集對喜歡的刊登出價，或發布刊登等買家出價。',
 notif_next:'有價格提醒、刊登訂閱或交易消息時，會出現在這裡。',
 hot_search:'熱門搜尋',sort_label:'排序方式'});
Object.assign(I18N.en,{
 dash_lead:'Four market indexes first, then the latest listings. All prices are third-party listings, for reference only.',
 dash_latest_lead:'Compare the price with the site estimate, open details to verify assets, then message the seller.',
 mp_lead:'Buyers browse listings, sellers post accounts. The site estimate is calculated live and cannot be edited by sellers.',
 prof_lead:'Your listings, favorites, points and notifications, managed in one place.',
 wants_lead:'Buyers describe the account they want and their budget; sellers reach out. Post yours under the Post tab.',
 want_post_howto:'Describe what you want and your max budget so sellers can decide quickly.',
 trade_howto:'Report the sold price and rate the seller after trading; never report a trade that did not happen.',
 offers_title:'Offers',offers_lead:'Accept, reject or counter offers you received. Accepting is not payment — confirm details by message.',
 fav_lead:'You get notified when a saved listing drops in price. Tap the heart on a card to unsave.',
 settings_title:'Security & notifications',settings_lead:'Your trade PIN protects actions like deleting listings; Discord alerts mirror price notifications to your channel.',
 ticket_lead:'Send site or trade issues here and the team will handle them. Never paste your password in a ticket.',
 my_tickets:'My tickets',show_more:'Show {n} more',adv_active:'{n} applied',
 group_account:'Account & title',group_price:'Price & type',group_contact:'Contact',
 type_hint:'Fixed price by default; auctions need an end time',auction_req:'Required for auctions; pick a future time',
 batch_hint:'Select listings to renew, promote or delete in batch.',
 mine_lead:'Manage your listings, wanted posts and trade reports. Deleting asks for confirmation first.',
 ach_lead:'Milestones like listing, trading and check-ins unlock automatically.',
 market_history_lead:'Trends from daily price snapshots; nothing is drawn or invented when data is short.',
 market_index_lead:'Sorted by change over the snapshot period. Forecasts are reference only.',
 market_hot_lead:'Most-watched assets from site records.',
 offer_kind_offer:'Offer',offer_kind_bid:'Bid',
 offer_st_pending:'Pending',offer_st_accepted:'Accepted',offer_st_rejected:'Rejected',
 offer_st_countered:'Countered',offer_st_expired:'Expired',offer_st_cancelled:'Cancelled',offer_st_completed:'Completed',
 rep_st_pending:'Pending',rep_st_approved:'Handled',rep_st_rejected:'Not upheld',rep_st_dismissed:'Closed',rep_st_resolved:'Handled',
 offer_respond_ok:'Offer response sent.',
 empty_next_offers:'Next: make an offer in the marketplace, or post a listing and wait for buyers.',
 notif_next:'Price alerts, listing subscriptions and trade updates will appear here.',
 hot_search:'Popular',sort_label:'Sort order'});
let rvLang=['en','zh-CN','ja'].includes(ls.getItem('rv_lang'))?ls.getItem('rv_lang'):'zh';
const t=k=>(I18N[rvLang]&&I18N[rvLang][k])||I18N.zh[k]||'';
const tf=(k,vars)=>{let s=t(k);for(const [a,b] of Object.entries(vars||{}))s=s.split('{'+a+'}').join(String(b));return s;};
function applyI18n(){
  document.documentElement.lang=rvLang==='en'?'en':rvLang==='zh-CN'?'zh-Hans':rvLang==='ja'?'ja':'zh-Hant';
  $$('[data-i18n]').forEach(el=>{const v=t(el.dataset.i18n);if(v.includes('<'))el.innerHTML=v;else el.textContent=v;});
  $$('[data-i18n-ph]').forEach(el=>{el.placeholder=t(el.dataset.i18nPh);});
  const sel=$('#langSel');if(sel)sel.value=rvLang;
  const scope=$('#i18nScope');if(scope)scope.hidden=rvLang==='zh';
}
/* ---- fetch helpers: 5-minute cache for market/listings ---- */
const rvCache=new Map();
async function fetchJson(url,opts){
  // 網路失敗/逾時不拋錯：回 ok:false 讓呼叫端走既有降級/重試路徑
  let r;
  try{r=await fetch(url,{...(opts||{}),signal:(opts&&opts.signal)||timeoutSignal(45000)});}
  catch(e){return{status:0,ok:false,json:{error:e&&e.name==='AbortError'?'查詢逾時，請檢查網路後再試。':'連不上伺服器，請檢查網路後再試。'}};}
  const j=await r.json().catch(()=>({}));
  return{status:r.status,ok:r.ok,json:(j&&typeof j==='object')?j:{}};
}
const rvInflight=new Map();
async function cachedGet(url,ttlMs){
  const hit=rvCache.get(url);
  if(hit&&Date.now()-hit.at<(hit.ttl||ttlMs||300000))return hit.res;
  if(rvInflight.has(url))return rvInflight.get(url);
  const job=(async()=>{
    const res=await fetchJson(url);
    if(res.ok||res.json?.configured===false){
      // configured:false 只快取 30 秒：站長建好表後不用等 5 分鐘
      rvCache.set(url,{at:Date.now(),res,ttl:res.json?.configured===false?30000:undefined});
      while(rvCache.size>200)rvCache.delete(rvCache.keys().next().value);
    }
    return res;
  })();
  rvInflight.set(url,job);
  try{return await job;}finally{rvInflight.delete(url);}
}
function clearCache(prefix){for(const k of[...rvCache.keys()])if(!prefix||k.includes(prefix))rvCache.delete(k);}
/* ================= v4.0 marketplace / community / profile =================
   Backend contract (another lane): new tables may be missing, in which
   case APIs return configured:false and every feature below degrades to
   a hint instead of breaking the page. */
const v4={
  mpSub:['listings','wants','post','inbox','discuss'].includes(ls.getItem('rv_mp_sub'))?ls.getItem('rv_mp_sub'):'listings',
  profSub:['overview','mine','favorites','settings'].includes(ls.getItem('rv_prof_sub'))?ls.getItem('rv_prof_sub'):'overview',
  favorites:new Map(),favLoaded:false,follows:new Set(),followLoaded:false,
  sellerInfo:new Map(),sellerPending:new Set(),
  messages:null,offers:null,discussions:null,discCat:'all',discOpen:null,
  points:null,notifications:null,localNotifs:null,tickets:null,pinSet:null,
  settings:{},extrasLoadedFor:null,marketExtra:null,siteSettings:null,rankings:null,
  recordPricesSent:false,highlightListing:null,msgPeer:null,configured:{},
  tradeFlows:null,tradeFlowNote:'',subscriptions:null,subsConfigured:true,
};
const arrOf=(j,keys)=>{const clean=a=>a.filter(x=>x&&typeof x==='object');if(Array.isArray(j))return clean(j);for(const k of keys||[])if(Array.isArray(j?.[k]))return clean(j[k]);return[];};
function needLogin(){if(authUser)return false;toast(t('need_login_action'),'err');return true;}
async function userApi(action,body,method,query){
  const url='/api/user-data?action='+encodeURIComponent(action)+(query?'&'+query:'');
  const res=await fetchJson(url,{method:method||(body?'POST':'GET'),
    headers:body?{'content-type':'application/json'}:undefined,
    body:body?JSON.stringify(body):undefined});
  const j=res.json||{};
  if(j.configured===false){v4.configured[action]=false;const e=new Error(t('not_configured'));e.configured=false;throw e;}
  if(res.status===401)throw new Error(t('need_login_action'));
  if(!res.ok){const e=new Error(j.retryable?t('retryable_error'):(j.error||('HTTP '+res.status)));e.needPin=!!(j.needPin||j.need_pin);e.status=res.status;e.retryable=!!j.retryable;throw e;}
  return j;
}
/* PIN-gated actions: on 403 needPin, prompt once and retry with pin. */
async function withPin(fn){
  try{return await fn(null);}
  catch(e){
    if(!e.needPin)throw e;
    const pin=await askModal({title:t('pin_title2'),desc:t('pin_prompt'),input:'password',maxlength:8,placeholder:'••••',confirmText:t('modal_ok'),cancelText:t('modal_cancel')});
    if(!pin)throw e;
    return fn(pin);
  }
}
async function adminGet(action,query){
  const res=await cachedGet('/api/admin-records?action='+encodeURIComponent(action)+(query?'&'+query:''));
  const j=res.json||{};
  if(j.configured===false){v4.configured[action]=false;return{configured:false};}
  if(!res.ok)throw new Error(j.error||('HTTP '+res.status));
  return j;
}
function localNotifs(){
  if(!v4.localNotifs){const v=safeParse('rv_local_notifs',[]);v4.localNotifs=Array.isArray(v)?v.filter(n=>n&&typeof n==='object'):[];}
  return v4.localNotifs;
}
function saveLocalNotifs(){try{ls.setItem('rv_local_notifs',JSON.stringify(localNotifs().slice(0,100)));}catch{}}
function unreadCount(){
  const cloud=(v4.notifications||[]).filter(n=>!n.read_at&&!n.is_read&&!n.read).length;
  return cloud+localNotifs().filter(n=>!n.read).length;
}
function syncNotifBadge(){
  const n=unreadCount();
  for(const tab of['profile','marketplace']){
    const btn=document.querySelector(`#mainTabs button[data-tab="${tab}"]`);
    if(!btn)continue;
    let dot=btn.querySelector('.navdot');
    const show=tab==='profile'?n>0:((v4.messages||[]).some(m=>isUnreadMsg(m)));
    if(show&&!dot){dot=document.createElement('span');dot.className='navdot';dot.setAttribute('aria-label','unread');btn.appendChild(dot);}
    if(!show&&dot)dot.remove();
  }
  $$('[data-notif-count]').forEach(el=>{el.textContent=n?String(n):'';el.hidden=!n;});
  const mc=(v4.messages||[]).filter(isUnreadMsg).length;
  $$('[data-msg-count]').forEach(el=>{el.textContent=mc?String(mc):'';el.hidden=!mc;});
}
function isUnreadMsg(m){
  if(!authUser)return false;
  const to=(m.recipient_username||m.to_username||'').toLowerCase();
  return to===authUser.username.toLowerCase()&&!m.read_at&&!m.is_read&&!m.read;
}
/* window.Platform.notify: app.js calls this for watchlist moves, name
   releases and price alerts. Logged in -> POST; logged out -> local. */
async function platformNotify(type,title,body,dedupe,linkTab){
  const item={type:type||'info',title:title||'',body:body||'',dedupe_key:dedupe||null,link_tab:linkTab||null};
  if(authUser){
    try{await userApi('notification',item);v4.notifications=null;loadNotifications().catch(()=>{});return;}
    catch(e){if(e.configured!==false&&!/驗證|Verify/.test(e.message))return;}
  }
  const list=localNotifs();
  if(item.dedupe_key&&list.some(n=>n.dedupe_key===item.dedupe_key))return;
  list.unshift({...item,id:'local-'+Date.now(),created_at:new Date().toISOString(),read:false});
  saveLocalNotifs();syncNotifBadge();
  if(!$('#tab-profile')?.hidden)renderProfile();
}
async function loadNotifications(){
  if(!authUser){v4.notifications=[];syncNotifBadge();return;}
  try{const j=await userApi('notifications');v4.notifications=arrOf(j,['notifications','items']);}
  catch{v4.notifications=v4.notifications||[];}
  syncNotifBadge();
}
async function loadFavorites(force){
  if(v4.favLoaded&&!force)return;
  if(!authUser){v4.favLoaded=true;return;}
  try{
    const j=await userApi('favorites');
    v4.favorites=new Map(arrOf(j,['favorites','items']).map(f=>[String(f.listing_id??f.listing?.id??f.id),f]));
  }catch{v4.favorites=new Map();}
  v4.favLoaded=true;
  checkFavoriteDrops();
}
const favDropSent=new Set();
function checkFavoriteDrops(){
  for(const f of v4.favorites.values()){
    const now=Number(f.listing?.price_twd??f.price_twd),was=Number(f.price_at_save);
    const dropKey=(f.listing_id??f.id)+'-'+now;
    if(now>0&&was>0&&now<was&&!favDropSent.has(dropKey)){
      favDropSent.add(dropKey);
      platformNotify('favorite_drop',t('fav_price_drop').split('：')[0],
        tf('fav_price_drop',{old:nt(was),now:nt(now)}),
        'fav-drop-'+(f.listing_id??f.id)+'-'+now,'profile');
    }
  }
}
async function loadFollows(force){
  if(v4.followLoaded&&!force)return;
  if(!authUser){v4.followLoaded=true;return;}
  try{
    const j=await userApi('follow');
    v4.follows=new Set(arrOf(j,['following','follows','items']).map(f=>String(f.seller_username||f.username||f).toLowerCase()));
  }catch{v4.follows=new Set();}
  v4.followLoaded=true;
}
function sellerBadgesHtml(info){
  if(!info)return'';
  const b=[];
  if(info.blacklisted)b.push(`<span class="badge bad">${esc(t('seller_blacklisted'))}</span>`);
  if(info.verified)b.push(`<span class="badge good">${esc(t('seller_verified'))}</span>`);
  if(info.tradeCount)b.push(`<span class="badge">${esc(tf('seller_trades',{n:info.tradeCount}))}</span>`);
  if(info.positiveRate!=null&&info.ratingCount)b.push(`<span class="badge">${esc(tf('seller_positive',{n:Math.round(info.positiveRate)}))}</span>`);
  else if(info.avg!=null&&info.ratingCount)b.push(`<span class="badge">★ ${fin(info.avg)?Number(info.avg).toFixed(1):'—'} (${fmt(info.ratingCount)})</span>`);
  if(info.listingCount)b.push(`<span class="badge">${esc(tf('seller_listings',{n:info.listingCount}))}</span>`);
  return b.join(' ');
}
/* Batch seller badges: one sellers call for all visible seller slots. */
async function fillSellerInfo(scope){
  const slots=[...(scope||document).querySelectorAll('[data-seller-info-for]')];
  const names=[...new Set(slots.map(x=>x.dataset.sellerInfoFor).filter(Boolean))];
  const paint=()=>slots.forEach(x=>{
    if(!document.contains(x))return;
    const info=v4.sellerInfo.get(x.dataset.sellerInfoFor.toLowerCase());
    if(info!==undefined){x.innerHTML=sellerBadgesHtml(info);x.removeAttribute('data-seller-info-for');}
  });
  paint();
  const missing=names.filter(n=>!v4.sellerInfo.has(n.toLowerCase())&&!v4.sellerPending.has(n.toLowerCase()));
  if(!missing.length)return;
  missing.forEach(n=>v4.sellerPending.add(n.toLowerCase()));
  try{
    const j=await adminGet('sellers','usernames='+encodeURIComponent(missing.join(',')));
    const sellers=j.sellers||{};
    for(const n of missing)v4.sellerInfo.set(n.toLowerCase(),sellers[n.toLowerCase()]||null);
  }catch{/* 失敗不快取，下次渲染再試，避免信譽徽章整個 session 不出現 */}
  missing.forEach(n=>v4.sellerPending.delete(n.toLowerCase()));
  paint();
}
function countdownText(iso){
  const ms=new Date(iso)-Date.now();
  if(isNaN(ms))return'';
  if(ms<=0)return t('auction_ended');
  const mins=Math.floor(ms/60000);
  if(mins<60)return tf('mins_left',{n:Math.max(1,mins)});
  if(mins<1440)return tf('hours_left',{n:Math.floor(mins/60)});
  return tf('days_left',{n:Math.floor(mins/1440)});
}
setInterval(()=>{if(document.hidden)return;$$('[data-countdown]').forEach(el=>{el.textContent=countdownText(el.dataset.countdown);});},30000);
function safeVideoEmbed(url){
  if(!url)return'';
  let u;try{u=new URL(url);}catch{return'';}
  if(u.protocol!=='https:')return'';
  const host=u.hostname.replace(/^www\.|^m\./,'');
  let src=null;
  if(host==='youtube.com'||host==='youtube-nocookie.com'){
    const id=u.searchParams.get('v')||(u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{6,})/)||[])[1];
    if(id&&/^[\w-]{6,}$/.test(id))src='https://www.youtube-nocookie.com/embed/'+id;
  }else if(host==='youtu.be'){
    const id=u.pathname.slice(1);
    if(/^[\w-]{6,}$/.test(id))src='https://www.youtube-nocookie.com/embed/'+id;
  }else if(host==='tiktok.com'){
    const m=u.pathname.match(/\/video\/(\d+)/);
    if(m)src='https://www.tiktok.com/embed/v2/'+m[1];
  }
  if(!src)return'';
  return`<div class="videowrap"><iframe src="${esc(src)}" title="${esc(t('video'))}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-presentation" referrerpolicy="no-referrer" allowfullscreen></iframe></div>`;
}
function antifraudHtml(){
  const items=t('antifraud_items').split(/[；;]/).map(s=>s.trim()).filter(Boolean);
  return`<details class="guide antifraud"><summary>${esc(t('antifraud_t'))}</summary><ul class="ldlist">${items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`;
}
function healthScore(est){
  if(!est||!est.ok)return null;
  const a=est.account||{},rows=[];let score=0;
  if(est.inventoryPublic){score+=25;rows.push(t('health_inv_public'));}else rows.push(t('health_inv_private'));
  const years=a.created?Math.max(0,(Date.now()-new Date(a.created))/31557600000):0;
  const agePts=Math.min(25,Math.round(years*2.5));score+=agePts;
  rows.push(tf('health_age',{y:years.toFixed(1),n:agePts}));
  const prev=a.previousNameCount||0,prevPts=prev===0?15:prev<=2?10:prev<=5?5:0;score+=prevPts;
  rows.push(tf('health_prev',{n:prev,pts:'+'+prevPts}));
  const risk=est.riskPct||0,riskPts=risk>=-5?20:risk>=-15?14:risk>=-30?8:2;score+=riskPts;
  rows.push(tf('health_risk',{pct:risk,pts:'+'+riskPts}));
  const fol=a.followers||0,folPts=fol>=10000?15:fol>=1000?12:fol>=100?8:fol>=10?4:0;score+=folPts;
  rows.push(tf('health_followers',{n:fmt(fol),pts:'+'+folPts}));
  return{score:Math.max(0,Math.min(100,score)),rows};
}
function adviceHtml(est,price){
  if(!est||!est.ok||!est.estimateTwd)return'';
  const bd=(Array.isArray(est.breakdown)?est.breakdown:[]).filter(x=>x&&typeof x==='object').sort((a,b)=>num(b.nt)-num(a.nt));
  const total=bd.reduce((s,x)=>s+Math.max(0,num(x.nt)),0)||est.estimateTwd;
  const lines=[];
  if(bd[0]&&num(bd[0].nt)>0)lines.push(tf('advice_top',{label:bd[0].label||'',nt:nt(bd[0].nt),pct:total>0?Math.round(num(bd[0].nt)/total*100):0}));
  if(price>0){
    const pct=Math.round((num(price)/num(est.estimateTwd)-1)*100);
    lines.push(pct<-10?tf('advice_below',{pct:Math.abs(pct)}):pct>10?tf('advice_above',{pct}):t('advice_fair'));
  }
  return`<h5>${esc(t('advice_t'))}</h5><p class="small" style="margin:4px 0">${lines.map(esc).join('<br>')}<br><span class="muted">${esc(t('advice_note'))}</span></p>`;
}
function subTabsHtml(kind,items,active){
  return`<nav class="subtabs" role="tablist" aria-label="${esc(kind)}">${items.map(([id,label,badge])=>
    `<button type="button" role="tab" aria-selected="${active===id}" class="${active===id?'on':''}" data-subtab="${kind}:${id}">${esc(label)}${badge?` <span class="countbadge" ${badge} hidden></span>`:''}</button>`).join('')}</nav>`;
}
/* v5.3 統一呈現：頁首（標題＋一句話＋步驟）、空狀態、長清單摺疊、狀態白話 */
function pageHeadHtml(title,lead,step,extra){
  return`<div class="card pagehead"><h2>${esc(title)}</h2>${lead?`<p class="muted pagelead">${esc(lead)}</p>`:''}${step?`<p class="small muted stepnote">${esc(step)}</p>`:''}${extra||''}</div>`;
}
function emptyHtml(title,body,action){
  return`<div class="emptybox">${title?`<b>${esc(title)}</b>`:''}${body?`<p>${esc(body)}</p>`:''}${action||''}</div>`;
}
function notConfiguredHtml(){return emptyHtml('',t('not_configured'));}
function foldTable(headers,rows,limit){
  limit=limit||8;
  if(rows.length<=limit)return table(headers,rows);
  return table(headers,rows.slice(0,limit))
    +`<details class="guide"><summary>${esc(tf('show_more',{n:rows.length-limit}))}</summary>${table(headers,rows.slice(limit))}</details>`;
}
function foldList(items,limit){
  limit=limit||5;
  if(items.length<=limit)return items.join('');
  return items.slice(0,limit).join('')
    +`<details class="guide"><summary>${esc(tf('show_more',{n:items.length-limit}))}</summary>${items.slice(limit).join('')}</details>`;
}
function offerKindText(k){return t(k==='bid'?'offer_kind_bid':'offer_kind_offer');}
function offerStatusText(s){return t('offer_st_'+String(s||'pending'))||String(s||'pending');}
function reportStatusText(s){return t('rep_st_'+String(s||'pending'))||String(s||'pending');}
function findListing(id){
  const pools=[mp?.listings,dashListings?.listings,mineData?.listings,
    [...v4.favorites.values()].map(f=>f.listing).filter(Boolean)];
  for(const pool of pools){const hit=(pool||[]).find(l=>String(l.id)===String(id));if(hit)return hit;}
  return null;
}

const usd=n=>!fin(n)?'—':'US$'+Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const dateOnly=s=>{if(!s)return'—';const d=new Date(s);return isNaN(d)?'—':String(s).slice(0,10);};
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
function siteBannerHtml(){
  const st=v4.siteSettings||{};
  const ann=st.announcement||{},ad=st.ad||{};
  let h='';
  if(ann.enabled&&(ann.text||ann.title))h+=`<div class="announce" role="status"><b>${esc(t('announcement'))}</b>${ann.title?` <b>${esc(ann.title)}</b>`:''}<span>${esc(ann.text||'')}</span>${ann.url&&/^https:\/\//.test(ann.url)?` <a href="${esc(ann.url)}" target="_blank" rel="noopener noreferrer">${esc(t('ld_detail'))}</a>`:''}</div>`;
  if(ad.enabled&&(ad.text||ad.title||ad.image_url||ad.imageUrl)){
    const inner=`${ad.image_url||ad.imageUrl?`<img src="${esc(ad.image_url||ad.imageUrl)}" alt="" loading="lazy">`:''}<span>${esc(ad.title||ad.text||'')}</span>`;
    h+=`<div class="adslot"><span class="adlabel">${esc(t('ad_label'))}</span>${ad.url&&/^https:\/\//.test(ad.url)?`<a href="${esc(ad.url)}" target="_blank" rel="noopener noreferrer sponsored">${inner}</a>`:inner}</div>`;
  }
  return h;
}
function sellerRankHtml(){
  const r=v4.rankings||{};
  const sellers=arrOf(r.rankings||r,['sellers','sellerRankings','topSellers']);
  if(!sellers.length)return'';
  return`<div class="card" style="max-width:920px;margin:18px auto 8px"><h3 style="margin-top:0">${esc(t('rank_sellers'))}</h3><p class="small muted stepnote">${esc(t('term_rep'))}</p>${
    sellers.slice(0,10).map((x,i)=>`<div class="rankrow"><span>${i+1}. <button type="button" data-seller="${esc(x.username||x.seller_username||'')}">${esc(x.username||x.seller_username||'—')}</button></span><span class="muted">${x.avg!=null?'★ '+Number(x.avg).toFixed(1):''}${x.tradeCount!=null?'・'+esc(tf('seller_trades',{n:x.tradeCount})):''}${x.positiveRate!=null?'・'+esc(tf('seller_positive',{n:Math.round(x.positiveRate)})):''}</span></div>`).join('')}</div>`;
}
function renderDashboard(){
  const el=$('#dashboard'),le=$('#dashListings');if(!el)return;
  const banner=siteBannerHtml();
  if(dashMarket)el.innerHTML=`<div class="dashwrap pagehead"><h3>${esc(t('dash_title'))}</h3><p class="small muted pagelead">${esc(t('dash_lead'))}</p>${banner}${indexCards(dashMarket)}</div>${sellerRankHtml()}`;
  else el.innerHTML=banner?`<div class="dashwrap">${banner}</div>${sellerRankHtml()}`:'';
  if(!le)return;
  if(!dashListings||dashListings.configured===false){le.innerHTML='';return;}
  const items=(dashListings.listings||[]).slice(0,5);
  le.innerHTML=`<div class="card" style="max-width:920px;margin:18px auto 8px"><h3 style="margin-top:0">${esc(t('dash_latest'))}</h3><p class="small muted stepnote">${esc(t('dash_latest_lead'))}</p>${
    items.length?`<div class="listinggrid">${items.map(l=>listingCard(l)).join('')}</div>`
    :emptyHtml('',t('dash_no_listing'))}
    <div class="controls"><button class="btn ghost small" data-goto-tab="marketplace" type="button">${esc(t('dash_view_market'))}</button></div></div>`;
  fillEstimates(le);
}
async function loadDashboard(){
  const [m,l,st,rk]=await Promise.allSettled([
    cachedGet('/api/admin-records?action=market'),
    cachedGet('/api/admin-records?action=listings&sort=new'),
    cachedGet('/api/admin-records?action=site-settings'),cachedGet('/api/admin-records?action=rankings')]);
  if(m.status==='fulfilled'&&m.value.ok)dashMarket=m.value.json;
  if(l.status==='fulfilled'&&l.value.ok)dashListings=l.value.json;
  if(st.status==='fulfilled'&&st.value.ok)v4.siteSettings=st.value.json.settings||st.value.json;
  if(rk.status==='fulfilled'&&rk.value.ok)v4.rankings=rk.value.json;
  renderDashboard();
  maybeOpenListingParam();
}
/* ---- market tab ---- */
let marketData=null,marketLoaded=false,marketLoading=false;
function drawChart(cv,points,fmtY){
  points=(points||[]).filter(p=>p&&fin(p.y));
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
  if(!marketData){el.innerHTML=pageHeadHtml(t('market_title'),t('market_sub'),t('market_howto'),skeletonHtml(4));return;}
  const m=marketData,src=sourceText(m),date=dateOnly(m.checkedAt);
  const gpRows=(m.gamepasses||[]).map(g=>`<tr><td>${esc(g.game)}</td><td>${esc(g.name)}</td><td class="num">${usd(g.usd)}</td><td class="small">${esc(g.source||src)}</td></tr>`);
  const toyRows=(m.topToycode||[]).map(g=>`<tr><td>${esc(g.name)}</td><td class="num">${usd(g.usd)}</td><td class="small">${esc(g.source||src)}</td></tr>`);
  const collRows=(m.collectibleIndex?.topRap||[]).map(g=>`<tr><td>${esc(g.name)}</td><td class="num">${fmt(g.rap)}</td><td class="num">${g.value?fmt(g.value):'—'}</td></tr>`);
  el.innerHTML=pageHeadHtml(t('market_title'),t('market_sub'),t('market_howto'),
   indexCards(m)+`<details class="guide"><summary>${esc(t('market_guide_t'))}</summary><div class="small"><p>${esc(t('market_guide'))}</p></div></details>`)
  +`${dailyReportHtml()}
  <div class="grid g2">
   <div class="card"><h3>${esc(t('market_age_chart'))}</h3>${(m.ageSeries||[]).length?'<div class="chartwrap"><canvas class="pchart" id="ageChart"></canvas></div>':emptyHtml('',t('no_data'))}
    <p class="srcnote">${esc(tf('src_date',{src,date}))}</p></div>
   <div class="card"><h3>${esc(t('market_activity'))}</h3>${(m.activitySeries||[]).length?'<div class="chartwrap"><canvas class="pchart" id="actChart"></canvas></div>':emptyHtml('',t('market_activity_none'))}
    <p class="srcnote">${esc(tf('src_date',{src:t('market_activity_src'),date}))}</p></div>
  </div>
  <div class="grid g2">
   <div class="card"><h3>${esc(t('market_gp'))}</h3>${gpRows.length?foldTable([t('col_game'),t('col_name'),t('col_price_usd'),t('col_source')],gpRows):emptyHtml('',t('no_data'))}
    <p class="srcnote">${esc(tf('src_date',{src,date}))}</p></div>
   <div class="card"><h3>${esc(t('market_toy'))}</h3>${toyRows.length?foldTable([t('col_name'),t('col_price_usd'),t('col_source')],toyRows):emptyHtml('',t('no_data'))}
    <p class="srcnote">${esc(tf('src_date',{src,date}))}</p></div>
  </div>
  <div class="card"><h3>${esc(t('market_coll'))}</h3><p class="small muted stepnote">${esc(t('term_rap'))}</p>${collRows.length?foldTable([t('col_name'),t('col_rap'),t('col_value')],collRows):emptyHtml('',t('no_data'))}
   <p class="srcnote">${esc(tf('src_date',{src,date}))}</p></div>${marketExtraHtml()}`;
  bindDailyReport();
  requestAnimationFrame(()=>{
    drawHistoryCharts();
    drawChart($('#ageChart'),[...(m.ageSeries||[])].sort((a,b)=>a.year-b.year).map(p=>({x:p.year,y:p.valueR})),v=>fmt(v));
    drawChart($('#actChart'),(m.activitySeries||[]).map(p=>({x:String(p.date).slice(5),y:p.avgEstimate})),v=>nt(v));
  });
}
async function loadMarket(){
  if(marketLoading)return;marketLoading=true;
  renderMarket();
  try{
    const res=await cachedGet('/api/admin-records?action=market');
    if(!res.ok)throw new Error(res.json?.error||('HTTP '+res.status));
    marketData=res.json;marketLoaded=true;renderMarket();loadMarketExtra();
    if(!dailyReport)loadDailyReport();
  }catch(e){const el=$('#marketRoot');if(el){el.innerHTML=pageHeadHtml(t('market_title'),t('market_sub'),'',errorHtml(t('load_fail')+' '+t('err_next')));const r=el.querySelector('[data-retry]');if(r)r.onclick=()=>{marketLoaded=false;loadMarket();};}}
  finally{marketLoading=false;}
}
/* v4 market center: price history / index movers / hot assets / forecast.
   History shapes are normalized defensively; missing table -> hint only. */
function historySeries(j){
  if(!j||j.configured===false)return[];
  const rows=arrOf(j,['rows']);
  if(rows.length&&rows[0].kind){
    const byDate=new Map();
    for(const r of rows){
      const d=String(r.date||'').slice(0,10);if(!d)continue;
      const row=byDate.get(d)||{x:d,robux:null,coll:null,avg:null,value:null};
      if(r.kind==='robux')row.robux=Number(r.value);
      else if(r.kind==='collectible')row.coll=Number(r.value);
      byDate.set(d,row);
    }
    return[...byDate.values()].sort((a,b)=>a.x.localeCompare(b.x));
  }
  const raw=arrOf(j,['history','series','points','items','records']);
  const num=(o,keys)=>{for(const k of keys)if(o?.[k]!=null&&!isNaN(o[k]))return Number(o[k]);return null;};
  let pts=raw.map(o=>({x:String(o.date||o.at||o.day||o.created_at||'').slice(0,10),
    robux:num(o,['robux','robuxUsd','robux_usd','rate']),
    coll:num(o,['collectibleMedian','collectible_median','medianValue','median_value','coll']),
    avg:num(o,['avgEstimate','avg_estimate','average','avg']),
    value:num(o,['value','price','index'])}))
    .filter(p=>p.x&&(p.robux!=null||p.coll!=null||p.avg!=null||p.value!=null))
    .sort((a,b)=>a.x.localeCompare(b.x));
  if(!pts.length&&j.series&&typeof j.series==='object'&&!Array.isArray(j.series)){
    const byDate=new Map();
    for(const[key,arr]of Object.entries(j.series)){
      if(!Array.isArray(arr))continue;
      for(const o of arr){
        const d=String(o.date||o.at||o.x||'').slice(0,10);if(!d)continue;
        const row=byDate.get(d)||{x:d};row[key]=Number(o.value??o.y);byDate.set(d,row);
      }
    }
    pts=[...byDate.values()].sort((a,b)=>a.x.localeCompare(b.x))
      .map(p=>({x:p.x,robux:p.robux??null,coll:p.collectibleMedian??p.coll??null,avg:p.avgEstimate??p.avg??null,value:p.value??null}));
  }
  return pts;
}
function pctChange(a,b){return a>0&&b!=null?((b-a)/a*100):null;}
function forecastOf(vals){
  const ys=vals.filter(v=>v!=null&&v>0);
  if(ys.length<3)return null;
  const n=ys.length,mx=(n-1)/2,my=ys.reduce((s,v)=>s+v,0)/n;
  let num=0,den=0;ys.forEach((y,i)=>{num+=(i-mx)*(y-my);den+=(i-mx)**2;});
  const slope=den?num/den:0;
  return Math.max(0,my+slope*(n-mx));
}
function marketExtraHtml(){
  const ex=v4.marketExtra;
  if(!ex)return`<div class="card"><h3>${esc(t('market_history'))}</h3><p class="small muted stepnote">${esc(t('market_history_lead'))}</p>${skeletonHtml(2)}</div>`;
  if(ex.configured===false)return`<div class="card"><h3>${esc(t('market_history'))}</h3><p class="small muted stepnote">${esc(t('market_history_lead'))}</p>${notConfiguredHtml()}</div>`;
  const pts=historySeries(ex.history);
  const seriesDef=[['coll',t('dash_coll'),v=>fmt(v)+' R$'],['avg',t('market_activity'),v=>nt(v)],['robux',t('dash_robux'),v=>'US$'+Number(v).toFixed(4)],['value',t('market_index'),v=>fmt(v)]];
  const avail=seriesDef.filter(([k])=>pts.filter(p=>p[k]!=null).length>=2);
  const movers=avail.map(([k,label,f])=>{
    const vals=pts.map(p=>p[k]).filter(v=>v!=null);
    const ch=pctChange(vals[0],vals[vals.length-1]);
    return{label,last:vals[vals.length-1],ch,f,fc:forecastOf(vals)};
  }).sort((a,b)=>Math.abs(b.ch||0)-Math.abs(a.ch||0));
  const hot=arrOf(v4.rankings?.rankings||v4.rankings||{},['hotAssets','assets','hot','collectibles']);
  const histRows=arrOf(ex.history,['rows']).filter(r=>r.kind==='toycode'||r.kind==='gamepass');
  if(histRows.length){
    const byKey=new Map();
    for(const r of histRows){const k=r.kind+':'+r.item_key;if(!byKey.has(k))byKey.set(k,[]);byKey.get(k).push(r);}
    for(const list of byKey.values()){
      list.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
      if(list.length<2)continue;
      const ch=pctChange(Number(list[0].value),Number(list[list.length-1].value));
      if(ch!=null)movers.push({label:list[0].name,last:Number(list[list.length-1].value),ch,f:v=>'US$'+Number(v).toFixed(2),fc:forecastOf(list.map(x=>Number(x.value)))});
    }
    movers.sort((a,b)=>Math.abs(b.ch||0)-Math.abs(a.ch||0));
  }
  const hotRows=hot.slice(0,10).map(x=>`<tr><td>${esc(x.name||x.asset_name||x.username||'—')}</td><td class="num">${x.rap!=null?fmt(x.rap):x.value!=null?(x.unit&&String(x.unit).startsWith('USD')?'US$'+Number(x.value).toFixed(2):fmt(x.value)):x.count!=null?fmt(x.count):'—'}</td><td class="num">${x.changePct!=null||x.change!=null?((x.changePct??x.change)>=0?'+':'')+Number(x.changePct??x.change).toFixed(1)+'%':'—'}</td></tr>`);
  return`<div class="grid g2">
   <div class="card"><h3>${esc(t('market_history'))}</h3><p class="small muted stepnote">${esc(t('market_history_lead'))}</p>
    ${avail.length?avail.map(([k,label])=>`<p class="small muted" style="margin:10px 0 2px">${esc(label)}</p><div class="chartwrap"><canvas class="pchart" data-hist-chart="${k}"></canvas></div>`).join('')
      :emptyHtml('',t('market_activity_none'))}</div>
   <div class="card"><h3>${esc(t('market_index'))}</h3><p class="small muted stepnote">${esc(t('market_index_lead'))}</p>
    ${movers.length?foldTable([t('col_name'),t('col_price'),'+/−'],movers.map(m=>`<tr><td>${esc(m.label)}</td><td class="num">${esc(m.f(m.last))}</td><td class="num ${m.ch>=0?'ok':'err'}">${m.ch==null?'—':(m.ch>=0?'+':'')+m.ch.toFixed(1)+'%'}</td></tr>`))
      :emptyHtml('',t('no_data'))}
    <details class="guide"><summary>${esc(t('market_forecast'))}</summary>
    ${movers.some(m=>m.fc!=null)?foldTable([t('col_name'),t('forecast_next')],movers.filter(m=>m.fc!=null).map(m=>`<tr><td>${esc(m.label)}</td><td class="num">${esc(m.f(m.fc))}</td></tr>`))
      :emptyHtml('',t('no_data'))}
    <p class="srcnote">${esc(t('forecast_note'))}</p></details></div>
  </div>
  <div class="card"><h3>${esc(t('market_hot'))}</h3><p class="small muted stepnote">${esc(t('market_hot_lead'))}</p>
   ${hotRows.length?foldTable([t('col_name'),'RAP / value','+/−'],hotRows):emptyHtml('',t('no_data'))}</div>`;
}
function drawHistoryCharts(){
  const pts=historySeries(v4.marketExtra?.history);
  const fmts={coll:v=>fmt(v),avg:v=>nt(v),robux:v=>'US$'+Number(v).toFixed(3),value:v=>fmt(v)};
  $$('[data-hist-chart]').forEach(cv=>{
    const k=cv.dataset.histChart;
    drawChart(cv,pts.filter(p=>p[k]!=null).map(p=>({x:p.x.slice(5),y:p[k]})),fmts[k]||(v=>fmt(v)));
  });
}
async function loadMarketExtra(){
  if(!v4.recordPricesSent){
    v4.recordPricesSent=true;
    fetchJson('/api/admin-records?action=record-prices',{method:'POST'}).catch(()=>{}); /* once per session */
  }
  try{
    const[hist,rk]=await Promise.allSettled([adminGet('price-history'),cachedGet('/api/admin-records?action=rankings')]);
    if(rk.status==='fulfilled'&&rk.value.ok)v4.rankings=rk.value.json;
    v4.marketExtra=hist.status==='fulfilled'
      ?(hist.value.configured===false?{configured:false}:{history:hist.value})
      :{configured:false};
  }catch{v4.marketExtra={configured:false};}
  if(marketLoaded)renderMarket();
}
/* ---- v5.2 交易進度 / 刊登訂閱 / 行情日報 ---- */
function flowStepsHtml(flow){
  const labels={offer:t('flow_offer'),confirm:t('flow_confirm'),
    trade:t('flow_trade'),rating:t('flow_rating')};
  return`<ol class="flowsteps">${(flow.steps||[]).map(s=>`<li class="flowstep ${esc(s.state||'todo')}">
    <span class="flowdot" aria-hidden="true">${s.state==='done'?'✓':s.state==='ended'?'×':''}</span>
    <span class="flowlabel">${esc(labels[s.key]||s.key)}</span>
    <span class="small muted">${s.state==='unknown'?esc(t('flow_unknown')):s.at?esc(dateOnly(s.at)):''}</span>
   </li>`).join('')}</ol>`;
}
function tradeFlowsHtml(){
  const flows=v4.tradeFlows;
  if(flows==null)return'';
  if(v4.configured['trade-flows']===false)
    return`<div class="card"><h3 style="margin-top:0">${esc(t('flow_title'))}</h3><p class="small muted stepnote">${esc(t('flow_howto'))}</p>${notConfiguredHtml()}</div>`;
  const body=flows.length?foldList(flows.slice(0,20).map(f=>`<div class="flowrow">
     <div class="flowhead"><b>${esc(f.listing_title||f.account_username||f.counterparty||'—')}</b>
      <span class="badge">${esc(t('flow_role_'+f.role)||f.role||'')}</span>
      ${f.amount!=null?`<b>${nt(f.amount)}</b>`:''}
      <span class="small muted">${esc(f.counterparty||'')}・${esc(relTime(f.updated_at))}</span></div>
     ${flowStepsHtml(f)}
     <p class="small muted" style="margin:6px 0 0">${esc(t('flow_next_'+f.next_key)||'')}
      ${f.rating_value?` <span class="stars">${'★'.repeat(Math.max(0,Math.min(5,Math.round(f.rating_value))))}</span>`:''}</p>
     ${f.next_key==='report_trade'?`<div class="controls"><button class="btn small" type="button" data-flow-report="${esc(f.counterparty||'')}" data-flow-amount="${esc(f.amount||'')}">${esc(t('flow_report_btn'))}</button></div>`:''}
    </div>`))
    :emptyHtml('',t('flow_empty'),`<button class="btn small" type="button" data-subtab-go="mp:listings">${esc(t('prof_goto_market'))}</button>`);
  return`<div class="card"><h3 style="margin-top:0">${esc(t('flow_title'))}</h3>
   <p class="small muted stepnote">${esc(t('flow_howto'))}</p>${body}
   ${v4.tradeFlowNote?`<p class="srcnote">${esc(v4.tradeFlowNote)}</p>`:''}</div>`;
}
function subCondText(s){
  const parts=[];
  if(s.keyword)parts.push(tf('sub_cond_keyword',{v:s.keyword}));
  if(s.max_price_twd!=null)parts.push(tf('sub_cond_max',{v:nt(s.max_price_twd)}));
  if(s.min_estimate_twd!=null)parts.push(tf('sub_cond_min',{v:nt(s.min_estimate_twd)}));
  for(const tag of s.tags||[])parts.push(t('sub_tag_'+tag)||tag);
  return parts.join('・')||'—';
}
function subscriptionsHtml(){
  if(!authUser)return`<div class="card"><h3 style="margin-top:0">${esc(t('sub_title'))}</h3>
   <p class="small muted stepnote">${esc(t('sub_howto'))}</p>${loginHintHtml()}</div>`;
  const list=v4.subscriptions;
  const listHtml=!v4.subsConfigured?emptyHtml('',t('sub_not_ready'))
    :list==null?skeletonHtml(1)
    :list.length?foldList(list.map(s=>`<div class="offerrow subrow">
       <span><b>${esc(subCondText(s))}</b>
        <span class="badge ${s.enabled?'good':''}">${esc(s.enabled?t('sub_on'):t('sub_off'))}</span>
        <span class="small muted">${esc(relTime(s.created_at))}</span></span>
       <span class="controls" style="margin:0">
        <button class="btn ghost small" type="button" data-sub-toggle="${esc(s.id)}" data-sub-enabled="${s.enabled?'0':'1'}">${esc(s.enabled?t('sub_pause'):t('sub_resume'))}</button>
        <button class="btn ghost small" type="button" data-sub-del="${esc(s.id)}">${esc(t('sub_delete'))}</button>
       </span></div>`))
    :emptyHtml('',t('sub_empty'));
  return`<div class="card"><h3 style="margin-top:0">${esc(t('sub_title'))}</h3>
   <p class="small muted stepnote">${esc(t('sub_howto'))}</p>
   <div class="formgrid">
    <div><label class="f" for="subKeyword">${esc(t('sub_keyword'))}</label>
     <input type="text" id="subKeyword" maxlength="40" placeholder="${esc(t('sub_keyword_ph'))}"></div>
    <div><label class="f" for="subMax">${esc(t('sub_max'))}</label>
     <input type="number" id="subMax" min="1" inputmode="numeric"></div>
    <div><label class="f" for="subMinEst">${esc(t('sub_min_est'))}</label>
     <input type="number" id="subMinEst" min="1" inputmode="numeric"></div>
    <div class="checkrow">
     ${['headless','korblox','auction','sale'].map(tag=>
       `<label class="checkitem"><input type="checkbox" data-sub-tag="${tag}"> ${esc(t('sub_tag_'+tag))}</label>`).join('')}
    </div>
   </div>
   <div class="controls"><button class="btn small" type="button" id="subAdd">${esc(t('sub_add'))}</button></div>
   ${listHtml}</div>`;
}
async function loadSubscriptions(force){
  if(!authUser){v4.subscriptions=null;return;}
  if(v4.subscriptions!=null&&!force)return;
  try{
    const res=await fetchJson('/api/user-data?action=subscriptions');
    if(res.json?.configured===false){v4.subsConfigured=false;v4.subscriptions=[];}
    else if(res.ok){v4.subsConfigured=true;v4.subscriptions=arrOf(res.json,['subscriptions']);}
    else v4.subscriptions=v4.subscriptions||[];
  }catch{v4.subscriptions=v4.subscriptions||[];}
  if(mp.loaded&&!$('#tab-marketplace')?.hidden)renderMarketplace(true);
}
function bindSubscriptions(){
  const root=$('#marketplaceRoot');if(!root)return;
  const add=$('#subAdd');
  if(add)add.onclick=async()=>{
    if(needLogin())return;
    const body={
      keyword:$('#subKeyword')?.value.trim()||'',
      max_price_twd:$('#subMax')?.value?Number($('#subMax').value):null,
      min_estimate_twd:$('#subMinEst')?.value?Number($('#subMinEst').value):null,
      tags:$$('#marketplaceRoot [data-sub-tag]').filter(c=>c.checked).map(c=>c.dataset.subTag),
    };
    if(!body.keyword&&body.max_price_twd==null&&body.min_estimate_twd==null&&!body.tags.length){
      toast(t('sub_howto'),'err');$('#subKeyword')?.focus();return;
    }
    add.disabled=true;
    try{
      const j=await userApi('subscription',body);
      if(j.subscription)v4.subscriptions=[j.subscription,...(v4.subscriptions||[])];
      v4.subsConfigured=true;toast(t('sub_added'));renderMarketplace(false);
    }catch(e){
      if(e.configured===false){v4.subsConfigured=false;v4.subscriptions=[];toast(t('sub_not_ready'),'err');renderMarketplace(true);}
      else toast(e.message,'err');
    }finally{if(document.contains(add))add.disabled=false;}
  };
  $$('#marketplaceRoot [data-sub-toggle]').forEach(b=>b.onclick=async()=>{
    b.disabled=true;
    try{
      const j=await userApi('subscription-toggle',
        {id:b.dataset.subToggle,enabled:b.dataset.subEnabled==='1'});
      v4.subscriptions=(v4.subscriptions||[]).map(s=>
        s.id===b.dataset.subToggle?(j.subscription||{...s,enabled:b.dataset.subEnabled==='1'}):s);
      renderMarketplace(true);
    }catch(e){toast(e.configured===false?t('sub_not_ready'):e.message,'err');b.disabled=false;}
  });
  $$('#marketplaceRoot [data-sub-del]').forEach(b=>b.onclick=async()=>{
    b.disabled=true;
    try{
      const res=await fetchJson('/api/user-data?action=subscription&id='+
        encodeURIComponent(b.dataset.subDel),{method:'DELETE'});
      if(!res.ok)throw new Error(res.json?.configured===false?t('sub_not_ready'):(res.json?.error||('HTTP '+res.status)));
      v4.subscriptions=(v4.subscriptions||[]).filter(s=>s.id!==b.dataset.subDel);
      renderMarketplace(true);
    }catch(e){toast(e.message,'err');b.disabled=false;}
  });
}
let dailyReport=null,dailyDate='',dailyLoading=false;
const taipeiToday=()=>new Date(Date.now()+8*3600e3).toISOString().slice(0,10);
function dailyStat(label,value,sub){
  return`<div class="idxcard"><div class="ilabel">${esc(label)}</div>
   <div class="ivalue">${esc(value)}</div>${sub?`<div class="isub">${esc(sub)}</div>`:''}</div>`;
}
function dailyReportHtml(){
  const d=dailyReport;
  const head=`<div class="card"><h3 style="margin-top:0">${esc(t('daily_title'))}${d?.date?'・'+esc(d.date):''}</h3>
   <p class="small muted stepnote">${esc(t('daily_howto'))}</p>
   <div class="controls"><label class="f" for="dailyDate" style="margin:0">${esc(t('daily_date'))}</label>
    <input type="date" id="dailyDate" value="${esc(dailyDate||taipeiToday())}" max="${esc(taipeiToday())}">
    <button class="btn ghost small" type="button" id="dailyLoad">${esc(t('daily_load'))}</button></div>`;
  if(dailyLoading||!d)return head+skeletonHtml(2)+'</div>';
  if(d.configured===false)
    return head+emptyHtml('',t('daily_no_data'))+'</div>';
  const L=d.listings,T=d.trades,O=d.offers,S=d.searches,P=d.priceItems;
  const num=v=>v==null?'—':fmt(v);
  const money=v=>v==null?'—':nt(v);
  const stats=`<div class="statgrid">
   ${dailyStat(t('daily_new_listings'),num(L?.newCount),L?.activeCount!=null?t('daily_active')+' '+fmt(L.activeCount):'')}
   ${dailyStat(t('daily_median_price'),money(L?.medianPriceTwd),t('daily_median_est')+' '+money(L?.medianEstimateTwd))}
   ${dailyStat(t('daily_trades'),num(T?.count),t('daily_median_trade')+' '+money(T?.medianPriceTwd))}
   ${dailyStat(t('daily_offers'),num(O?.count),t('daily_accepted')+' '+num(O?.acceptedCount))}
   ${dailyStat(t('daily_searches'),num(S?.count),t('daily_search_median')+' '+money(S?.medianEstimateTwd))}
   ${dailyStat(t('daily_avg_rating'),T?.avgRating!=null?Number(T.avgRating).toFixed(1)+' ★':'—','')}
  </div>`;
  const hot=S?.hot?.length?`<h4>${esc(t('daily_hot'))}</h4><p class="small">${S.hot.map(h=>
    `${esc(h.username)}（${esc(tf('daily_count',{n:h.count}))}）`).join('・')}</p>`:'';
  const newest=L?.newest?.length?`<h4>${esc(t('daily_newest'))}</h4>`+
    foldTable([t('col_name'),t('col_account'),t('f_price'),t('mp_estimate')],
      L.newest.map(x=>`<tr><td>${esc(x.title||'—')}</td><td>${esc(x.account_username||'—')}</td><td class="num">${nt(x.price_twd)}</td><td class="num">${x.estimate_twd!=null?nt(x.estimate_twd):'—'}</td></tr>`)):'';
  const items=P?.items?.length?`<h4>${esc(t('daily_items'))} <span class="small muted">${esc(tf('daily_snapshot_date',{d:P.date||'—'}))}</span></h4>`+
    foldTable([t('col_name'),t('f_price'),'+/−',t('col_source')],
      P.items.slice(0,15).map(x=>`<tr><td>${esc(x.name)}</td><td class="num">${esc((x.unit&&String(x.unit).startsWith('USD')?'US$':'')+fmt(x.value)+(x.unit&&!String(x.unit).startsWith('USD')?' '+x.unit:''))}</td><td class="num ${x.changePct>0?'err':x.changePct<0?'ok':''}">${x.changePct==null?'—':(x.changePct>0?'+':'')+x.changePct+'%'}</td><td class="small">${esc(x.source||'—')}</td></tr>`)):'';
  const empty=!L?.newCount&&!T?.count&&!O?.count&&!S?.count&&!P?.items?.length;
  return head+stats+(empty?emptyHtml('',t('daily_no_data')):'')+hot+newest+items+
    (d.notes||[]).map(n=>`<p class="srcnote">${esc(n)}</p>`).join('')+'</div>';
}
async function loadDailyReport(date){
  if(dailyLoading)return;
  dailyLoading=true;dailyDate=date||dailyDate||taipeiToday();
  if(marketLoaded)renderMarket();
  try{
    const res=await cachedGet('/api/admin-records?action=daily-report&date='+
      encodeURIComponent(dailyDate),120000);
    dailyReport=res.ok?res.json:{configured:false};
    if(res.json?.date)dailyDate=res.json.date;
  }catch{dailyReport={configured:false};}
  finally{dailyLoading=false;if(marketLoaded)renderMarket();}
}
function bindDailyReport(){
  const btn=$('#dailyLoad'),input=$('#dailyDate');
  if(btn)btn.onclick=()=>{const v=input?.value;if(v)loadDailyReport(v);};
  if(input)input.onchange=()=>{if(input.value)loadDailyReport(input.value);};
}
/* ---- marketplace ---- */
const mp={loaded:false,listings:null,wants:null,configured:true,q:'',minPrice:'',maxPrice:'',sort:'new',type:'',sellerPanel:null,msg:'',
 ageMin:'',discount:'',hasHeadless:false,hasKorblox:false,advOpen:false,inboxLoaded:false,discLoaded:false};
function captureForm(rootId){
  const vals={};const root=$(rootId);if(!root)return vals;
  root.querySelectorAll('input,textarea,select').forEach(el=>{if(el.id)vals[el.id]=el.value;});
  return vals;
}
function restoreForm(rootId,vals){
  const root=$(rootId);if(!root)return;
  for(const[id,v]of Object.entries(vals||{})){const el=root.querySelector('#'+cssEsc(id));if(el)el.value=v;}
}
function loginHintHtml(){
  if(authUser)return'';
  return`<div class="loginnotice" style="margin:14px 0">${esc(t('mp_need_login'))} <button class="btn small" type="button" data-verify>${esc(t('mp_verify'))}</button></div>`;
}
/* v3.2 本站估價：一律即時重算（伺服器 8 分鐘短快取），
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
  if(num(price)>0&&num(est.estimateTwd)>0){
    const pct=Math.round((price/est.estimateTwd-1)*100);
    const signed=(pct>0?'+':'')+pct;
    if(pct>10)diff=` <span class="badge bad">${esc(tf('mp_above',{pct}))}</span>`;
    else if(pct<-10)diff=` <span class="badge good">${esc(tf('mp_below',{pct:Math.abs(pct)}))}</span>`;
    else diff=` <span class="badge warn">${esc(tf('mp_fair',{pct:signed}))}</span>`;
  }
  const priv=est.inventoryPublic===false?` <span class="badge warn">${esc(t('mp_inv_private'))}</span>`:'';
  const part=est.partial?` <span class="badge warn">${esc(t('mp_est_partial'))}</span>`:'';
  return`<span title="${esc(t('term_estimate'))}">${esc(t('mp_estimate'))}</span> <b>${nt(est.estimateTwd)}</b> <span class="muted">・${esc(estTimeText(est.estimatedAt))}</span>${diff}${priv}${part}`;
}
const estStore=new Map(); // lower username -> estimate detail (v3.3)
function estSlotHtml(l){
  const stored=l._est||(l.account_username?estStore.get(l.account_username.toLowerCase()):null);
  if(stored)return`<span class="estslot">${estimateHtml(stored,Number(l.price_twd)||0)}</span>`;
  if(!l.account_username)return'';
  if(l._preview)return`<span class="estslot muted">${esc(t('mp_est_hint'))}</span>`;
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
function listingDetailHtml(est,price,listing){
  if(!est||!est.ok)return`<p class="small muted">${esc(t('mp_est_fail'))}</p>`;
  const a=est.account||{},h=est.highlights||{};
  const total=(Array.isArray(est.breakdown)?est.breakdown:[]).reduce((sum,x)=>sum+Math.max(0,num(x?.nt)),0)||num(est.estimateTwd)||1;
  const bd=foldList((Array.isArray(est.breakdown)?est.breakdown:[]).filter(x=>x&&typeof x==='object').map(x=>{const v=Math.max(0,num(x.nt));return `<div class="bdrow"><span>${esc(x.label)}</span><span class="bdbar"><i style="width:${Math.min(100,Math.max(2,Math.round(v/total*100)))}%"></i></span><b>${nt(v)}</b><span class="muted">${Math.round(v/total*100)}%</span></div>`;}),8);
  const topCollItems=(h.topCollectibles||[]).map(x=>`<li>${esc(x.name)}${x.qty>1?' ×'+x.qty:''} <span class="muted">RAP ${fmt(x.rap)}${x.value?'・value '+fmt(x.value):''}</span></li>`);
  const topColl=topCollItems.length?`<ul class="ldlist">${topCollItems.slice(0,5).join('')}</ul>`
    +(topCollItems.length>5?`<details class="guide"><summary>${esc(tf('show_more',{n:topCollItems.length-5}))}</summary><ul class="ldlist">${topCollItems.slice(5).join('')}</ul></details>`:''):'';
  const collImgs=(h.topCollectibles||[]).slice(0,12).map(x=>x.thumb
    ?`<figure class="collimg"><img src="${esc(x.thumb)}" alt="${esc(x.name||'')}" loading="lazy"><figcaption>${esc(x.name||'')}</figcaption></figure>`
    :`<figure class="collimg"><span class="thumbph">${esc(t('no_official_img'))}</span><figcaption>${esc(x.name||'')}</figcaption></figure>`).join('');
  const health=healthScore(est);
  const gps=(h.notableGamepasses||[]).map(x=>`<span class="htag">${esc(x.game?x.game+'・':'')}${esc(x.name)}${x.price?' ('+fmt(x.price)+' R$)':''}</span>`).join('');
  const bundles=(h.bundles||[]).map(x=>`<span class="htag">${esc(x)}</span>`).join('');
  const lo=Math.round(num(est.estimateTwd)*0.68),hi=Math.round(num(est.estimateTwd)*1.12);
  return`<div class="lddetail">
   ${a.avatarFull?`<figure class="avatarfull"><img src="${esc(a.avatarFull)}" alt="${esc(t('avatar_full'))}" loading="lazy"><figcaption>${esc(t('avatar_full'))}</figcaption></figure>`:''}
   ${listing?.video_url?safeVideoEmbed(listing.video_url):''}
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
   ${topColl?`<p class="small muted" style="margin:8px 0 2px">${esc(t('ld_top_coll'))}</p>${topColl}`:''}
   ${gps?`<p class="small muted" style="margin:8px 0 4px">${esc(t('ld_notable_gp'))}（${esc(tf('ld_gp_count',{n:h.gamepassCount||0}))}）</p><div class="htagrow">${gps}</div>`:''}
   ${bundles?`<p class="small muted" style="margin:8px 0 4px">${esc(t('ld_bundles'))}（${esc(tf('ld_bundle_count',{n:h.bundleCount||0}))}）</p><div class="htagrow">${bundles}</div>`:''}
   ${collImgs?`<h5>${esc(t('top_coll_imgs'))}</h5><div class="collimgrow">${collImgs}</div>`:''}
   <p class="small" style="margin:10px 0 0">${esc(t('ld_suggest'))}：${esc(t('ld_quick'))} ${nt(lo)}・${esc(t('ld_fair2'))} ${nt(est.estimateTwd)}・${esc(t('ld_opt'))} ${nt(hi)}</p>
   ${adviceHtml(est,price)}
   ${health?`<h5>${esc(t('health_t'))} <span class="badge ${health.score>=70?'good':health.score>=45?'warn':'bad'}">${health.score} / 100</span></h5><ul class="ldlist">${health.rows.map(r=>`<li>${esc(r)}</li>`).join('')}</ul><p class="small muted">${esc(t('health_note'))}</p>`:''}
   ${listing?.id!=null?`<div data-similar-for="${esc(listing.id)}" data-similar-est="${est.estimateTwd||''}"></div>
   <div data-offers-for="${esc(listing.id)}"></div>`:''}
   ${antifraudHtml()}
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
  for(const[k,v]of Object.entries(estimates))if(v&&typeof v==='object')estStore.set(k,v);
  while(estStore.size>500)estStore.delete(estStore.keys().next().value);
  return estimates;
}
async function fillSellerReps(scope){
  const slots=[...scope.querySelectorAll('[data-rep-for]')];
  const sellers=[...new Set(slots.map(x=>x.dataset.repFor).filter(Boolean))];
  await Promise.all(sellers.map(async seller=>{
    try{
      const res=await cachedGet('/api/admin-records?action=ratings&username='+encodeURIComponent(seller));
      const sum=res.json?.summary||{count:0,avg:null};
      const txt=res.json?.configured===false?'':(sum.count?tf('ld_rep2',{count:sum.count,avg:sum.avg!=null?Number(sum.avg).toFixed(1):'—'}):t('ld_rep_none2'));
      slots.filter(x=>x.dataset.repFor===seller&&document.contains(x)).forEach(x=>{x.textContent=txt;x.removeAttribute('data-rep-for');});
    }catch{/* 失敗保留標記，下次渲染再試 */}
  }));
}
async function fillEstimates(root){
  const scope=root||document;
  fillSellerReps(scope);fillSellerInfo(scope);
  const slots=[...scope.querySelectorAll('[data-est-for],[data-est-detail-for],[data-est-tags-for],[data-est-avatar-for]')]
    .filter(x=>!x.dataset.estLoading);
  if(!slots.length)return;
  slots.forEach(x=>x.dataset.estLoading='1');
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
      else if(slot.dataset.estDetailFor){slot.innerHTML=listingDetailHtml(est,Number(slot.dataset.estPrice)||0,slot.dataset.listingId?findListing(slot.dataset.listingId):null);slot.removeAttribute('data-est-detail-for');}
      else if(slot.dataset.estTagsFor){slot.innerHTML=highlightTagsHtml(est);slot.removeAttribute('data-est-tags-for');}
      else if(slot.dataset.estAvatarFor){
        if(est?.account?.avatar)slot.innerHTML=`<img src="${esc(est.account.avatar)}" alt="" loading="lazy">`;
        slot.removeAttribute('data-est-avatar-for');
      }
    }
    applyListingDomFilters();
  }
}

function isAuction(l){return l.listing_type==='auction'||!!l.auction_ends_at;}
function isPromoted(l){return l.promoted_until&&new Date(l.promoted_until)>new Date();}
function offerFormHtml(l){
  if(l.id==null)return'';
  const auction=isAuction(l);
  return`<div class="offerbox"><label class="f" for="offer-${esc(l.id)}">${esc(auction?t('place_bid'):t('make_offer'))}</label>
   <div class="controls" style="margin:6px 0 0"><input type="number" min="1" inputmode="numeric" id="offer-${esc(l.id)}" placeholder="${esc(t('offer_amount'))}，例：2500" aria-label="${esc(t('offer_amount'))}">
   <button class="btn ghost small" type="button" data-offer-submit="${esc(l.id)}" data-offer-kind="${auction?'bid':'offer'}">${esc(auction?t('place_bid'):t('make_offer'))}</button></div>
   <p class="small muted fieldhint">${esc(t('offer_hint'))}</p></div>`;
}
function listingBadgesHtml(l){
  const b=[];
  if(isPromoted(l))b.push(`<span class="badge promoted">${esc(t('promoted'))}</span>`);
  if(isAuction(l))b.push(`<span class="badge warn">${esc(t('auction'))}</span>`);
  if(l.ownership_verified)b.push(`<span class="badge good">${esc(t('own_verified'))}</span>`);
  else if(l.id!=null)b.push(`<span class="badge">${esc(t('own_unverified'))}</span>`);
  if(l.anomaly)b.push(`<span class="badge bad" title="${esc(t('anomaly_note'))}">${esc(t('anomaly_warn'))}</span>`);
  return b.length?`<div class="htagrow lbadges">${b.join(' ')}</div>`:'';
}
function listingMetaExtraHtml(l){
  const rows=[];
  if(isAuction(l)&&l.auction_ends_at)rows.push(`${esc(t('auction_ends'))}：${esc(dateOnly(l.auction_ends_at))} <span class="badge warn" data-countdown="${esc(l.auction_ends_at)}">${esc(countdownText(l.auction_ends_at))}</span> <span data-highest-bid="${esc(l.id??'')}">${l.highest_bid!=null||l.highestBid!=null?esc(t('highest_bid'))+' '+nt(l.highest_bid??l.highestBid):''}</span>`);
  if(l.expires_at)rows.push(`${esc(t('expires'))}：${esc(dateOnly(l.expires_at))}${new Date(l.expires_at)<new Date()?' <span class="badge bad">'+esc(t('expired'))+'</span>':''}`);
  if(l.anomaly)rows.push(`<span class="err">${esc(t('anomaly_note'))}</span>`);
  return rows.length?`<div class="lmeta">${rows.join('<br>')}</div>`:'';
}
function listingActionsHtml(l){
  if(l.id==null)return'';
  const fav=v4.favorites.has(String(l.id));
  const seller=l.seller_username||'';
  const following=seller&&v4.follows.has(seller.toLowerCase());
  const heart=fav?'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.7C6.4 16.9 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.3.9 4.4 2.4C13.1 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7-9 10.8Z"/></svg>':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.7C6.4 16.9 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.3.9 4.4 2.4C13.1 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7-9 10.8Z"/></svg>';
  return`<div class="controls lactions lactions2">
    ${seller?`<button class="btn small" type="button" data-msg-seller="${esc(seller)}" data-msg-listing="${esc(l.id)}">${esc(t('msg_seller'))}</button>`:''}
    <button class="btn ghost small favbtn${fav?' on':''}" type="button" data-fav="${esc(l.id)}" aria-pressed="${fav}" aria-label="${esc(fav?t('fav_remove'):t('fav_add'))}"><span class="heart" aria-hidden="true">${heart}</span> ${esc(fav?t('fav_remove'):t('fav_add'))}</button>
    ${seller?`<button class="btn ghost small" type="button" data-follow="${esc(seller)}" aria-pressed="${!!following}">${esc(following?t('following'):t('follow_seller'))}</button>`:''}
    <details class="reportfold"><summary>${esc(t('report'))}</summary>
     <div class="reportbox">
      <label class="f">${esc(t('report_reason'))}</label>
      <select id="rep-reason-${esc(l.id)}">${['scam','fake','price','abuse','other'].map(r=>`<option value="${r}">${esc(t('report_'+r))}</option>`).join('')}</select>
      <label class="f">${esc(t('report_detail'))}</label>
      <input type="text" id="rep-detail-${esc(l.id)}" maxlength="500">
      <div class="controls"><button class="btn small" type="button" data-report-submit="${esc(l.id)}">${esc(t('report_submit'))}</button></div>
     </div></details>
   </div>`;
}
function listingCard(l){
  if(!l||typeof l!=='object')return'';
  const preview=!!l._preview;
  const acc=l.account_username||'';
  const est=l._est||(acc?estStore.get(acc.toLowerCase()):null);
  const avatar=est?.account?.avatar?`<img src="${esc(est.account.avatar)}" alt="" loading="lazy">`:'';
  const shareUrl=location.protocol.startsWith('http')?location.origin+location.pathname+'?listing='+encodeURIComponent(l.id??''):location.href;
  const disc=est?.ok&&est.estimateTwd>0&&Number(l.price_twd)>0?Math.round((1-Number(l.price_twd)/est.estimateTwd)*100):null;
  return`<div class="listing${isPromoted(l)?' is-promoted':''}${isAuction(l)?' is-auction':''}${isAuction(l)&&l.auction_ends_at&&new Date(l.auction_ends_at)<new Date()?' is-ended':''}" ${l.id!=null?`data-listing-card="${esc(l.id)}" data-acc="${esc(acc)}" data-price="${Number(l.price_twd)||0}"`:''}>
   <div class="lcover" ${acc&&!avatar&&!preview?`data-est-avatar-for="${esc(acc)}"`:''}>${avatar}${disc!=null&&disc>=5?`<span class="discbadge">-${disc}%</span>`:''}${isAuction(l)?`<span class="coverbadge">${esc(t('auction'))}</span>`:''}</div>
   <div class="lhead"><span class="lavatar" ${acc&&!avatar&&!preview?`data-est-avatar-for="${esc(acc)}"`:''}>${avatar}</span>
    <div class="lheadmain"><h4>${esc(l.title||acc||'')}</h4>
    <div class="lmeta">${esc(t('mp_account'))}：${esc(acc||'—')}${est?.account?.displayName&&est.account.displayName!==acc?'（'+esc(est.account.displayName)+'）':''}</div></div>
    <div class="lprice">${nt(l.price_twd)}</div></div>
   ${listingBadgesHtml(l)}
   <div class="lmeta">${estSlotHtml(l)}</div>
   <div class="htagrow" ${acc&&!est&&!preview?`data-est-tags-for="${esc(acc)}"`:''}>${est?highlightTagsHtml(est):''}</div>
   ${listingMetaExtraHtml(l)}
   <div class="lmeta">${esc(t('mp_seller'))}：<button class="sellerbtn" type="button" data-seller="${esc(l.seller_username||'')}">${esc(l.seller_username||'—')}</button>
    <span class="sellerbadges" ${l.seller_username?`data-seller-info-for="${esc(l.seller_username)}"`:''}></span>
    <span class="muted" ${l.seller_username?`data-rep-for="${esc(l.seller_username)}"`:''}></span>・${esc(relTime(l.created_at))}<br>
   ${esc(t('mp_contact'))}：${esc(l.contact||'—')}</div>
   ${l.description?`<p class="ldesc">${esc(l.description)}</p>`:''}
   ${preview?'':`<details class="lddetails" ${l.id!=null?`data-detail-for="${esc(l.id)}"`:''}><summary>${esc(t('ld_detail'))}（點開看資產明細）</summary>
    <div ${acc&&!est?`data-est-detail-for="${esc(acc)}" data-est-price="${Number(l.price_twd)||0}" ${l.id!=null?`data-listing-id="${esc(l.id)}"`:''}`:''}>${est?listingDetailHtml(est,Number(l.price_twd)||0,l):`<p class="small muted"><span class="estskel">${esc(t('ld_loading_detail'))}</span></p>`}</div>
   </details>`}
   ${preview?'':listingActionsHtml(l)}
   ${preview?'':offerFormHtml(l)}
   ${preview?'':`<div class="controls lactions">
    ${acc?`<button class="btn ghost small" type="button" data-listing-full="${esc(acc)}">${esc(t('ld_full'))}</button>`:''}
    <button class="btn ghost small" type="button" data-listing-copy data-title="${esc(l.title||'')}" data-acc="${esc(acc)}" data-price="${Number(l.price_twd)||0}" data-seller="${esc(l.seller_username||'')}" data-contact="${esc(l.contact||'')}" data-desc="${esc(l.description||'')}" data-id="${esc(l.id??'')}">${esc(t('ld_copy'))}</button>
    <button class="btn ghost small" type="button" data-listing-share data-title="${esc(l.title||'')}" data-acc="${esc(acc)}" data-price="${Number(l.price_twd)||0}" data-seller="${esc(l.seller_username||'')}" data-contact="${esc(l.contact||'')}" data-desc="${esc(l.description||'')}" data-id="${esc(l.id??'')}" data-url="${esc(shareUrl)}">${esc(t('ld_share'))}</button>
   </div>`}</div>`;
}
function wantCard(w){
  if(!w||typeof w!=='object')return'';
  return`<div class="listing"><h4>${esc(w.title||'')}</h4>
   <div class="lprice">${esc(t('mp_budget'))} ${nt(w.budget_twd)}</div>
   <div class="lmeta">${esc(t('mp_buyer'))}：${esc(w.buyer_username||'—')}・${esc(t('mp_posted'))} ${esc(dateOnly(w.created_at))}<br>
   ${esc(t('mp_contact'))}：${esc(w.contact||'—')}</div>
   ${w.description?`<p class="ldesc">${esc(w.description)}</p>`:''}</div>`;
}
const FIELD_LIMITS={lfAccount:20,lfTitle:80,lfContact:120,wfTitle:80,wfContact:120,tfCounterparty:20,tfComment:500};
const FIELD_REQUIRED=new Set(['lfAccount','lfTitle','lfPrice','lfContact','wfTitle','wfBudget','wfContact','tfCounterparty','tfPrice']);
const FIELD_HINTS={lfTitle:'field_title_hint',lfPrice:'field_price_hint',lfContact:'field_contact_hint',wfTitle:'field_title_hint',wfBudget:'field_budget_hint',wfContact:'field_contact_hint',tfCounterparty:'field_counterparty_hint',tfPrice:'field_price_hint'};
function field(id,label,type,full){
  const lim=FIELD_LIMITS[id],req=FIELD_REQUIRED.has(id),hint=FIELD_HINTS[id]?t(FIELD_HINTS[id]):'';
  return`<div class="${full?'full':''}"><label class="f" for="${id}">${esc(label)}${req?' <span class="req" title="'+esc(t('f_required'))+'">* 必填</span>':''}${lim?` <span class="charcount" data-count-for="${id}">0/${lim}</span>`:''}</label><input type="${type||'text'}" id="${id}"${lim?` maxlength="${lim}"`:''}${type==='number'?' min="1" inputmode="numeric"':''} aria-required="${req}"${hint?` placeholder="${esc(hint)}" aria-describedby="hint-${id}"`:''}>${hint?`<p class="small muted fieldhint" id="hint-${id}">${esc(hint)}</p>`:''}</div>`;
}
function textareaField(id,label,lim){
  const hint=(id==='lfDesc'||id==='wfDesc')?t('field_desc_hint'):'';
  return`<div class="full"><label class="f" for="${id}">${esc(label)} <span class="charcount" data-count-for="${id}">0/${lim}</span></label><textarea id="${id}" maxlength="${lim}"${hint?` placeholder="${esc(hint)}"`:''}></textarea>${hint?`<p class="small muted fieldhint">${esc(hint)}</p>`:''}</div>`;
}

function listingMatchesFrontend(card){
  const acc=(card.dataset.acc||'').toLowerCase(),price=Number(card.dataset.price)||0;
  const est=acc?estStore.get(acc):null;
  if(!mp.ageMin&&!mp.discount&&!mp.hasHeadless&&!mp.hasKorblox)return true;
  if(!est||!est.ok)return true; /* estimate pending: show, re-apply when it lands */
  if(mp.ageMin){
    const created=est.account?.created;
    const years=created?(Date.now()-new Date(created))/31557600000:0;
    if(years<Number(mp.ageMin))return false;
  }
  if(mp.hasHeadless&&!est.highlights?.headless)return false;
  if(mp.hasKorblox&&!est.highlights?.korblox)return false;
  if(mp.discount&&est.estimateTwd>0&&price>0){
    if((1-price/est.estimateTwd)*100<Number(mp.discount))return false;
  }
  return true;
}
function applyListingDomFilters(){
  const grid=$('#mpListingGrid');if(!grid)return;
  const cards=[...grid.querySelectorAll('[data-listing-card]')];
  let visible=0;
  for(const card of cards){
    const show=listingMatchesFrontend(card);
    card.hidden=!show;if(show)visible++;
  }
  if(mp.sort==='discount'||mp.sort==='estimate'){
    const key=card=>{
      const est=estStore.get((card.dataset.acc||'').toLowerCase());
      if(!est?.ok||!est.estimateTwd)return -Infinity;
      return mp.sort==='estimate'?est.estimateTwd:(1-(Number(card.dataset.price)||0)/est.estimateTwd);
    };
    cards.sort((a,b)=>key(b)-key(a)).forEach(c=>grid.appendChild(c));
  }
  const count=$('#mpCount');
  if(count)count.textContent=tf('mp_count',{n:visible});
  const pending=$('#mpFilterPending');
  if(pending){
    const anyPending=cards.some(c=>{const a=(c.dataset.acc||'').toLowerCase();return a&&!estStore.has(a);});
    pending.hidden=!(anyPending&&(mp.ageMin||mp.discount||mp.hasHeadless||mp.hasKorblox||mp.sort==='discount'||mp.sort==='estimate'));
  }
}
function mpPanel(id,html){
  return`<div class="subpanel" data-subpanel="mp:${id}" ${v4.mpSub===id?'':'hidden'}>${html}</div>`;
}
function renderMarketplace(keepForm,syncFilters){
  const el=$('#marketplaceRoot');if(!el)return;
  const vals=keepForm?captureForm('#marketplaceRoot'):{};
  const disclaimer=`<div class="disclaimer"><b>${esc(t('mp_disclaimer_t'))}</b>${esc(t('mp_disclaimer'))}</div>`;
  if(!mp.loaded){el.innerHTML=pageHeadHtml(t('mp_title'),t('mp_lead'),t('mp_howto'),disclaimer+skeletonHtml(4));return;}
  const notConfigured=!mp.configured;
  const listings=mp.listings||[],wants=mp.wants||[];
  const anyFilter=mp.q||mp.minPrice||mp.maxPrice||mp.type||mp.ageMin||mp.discount||mp.hasHeadless||mp.hasKorblox;
  const advCount=[mp.type,mp.ageMin,mp.discount,mp.hasHeadless,mp.hasKorblox].filter(Boolean).length;
  const listingsPanel=notConfigured?`<div class="card">${emptyHtml('',t('mp_soon'))}</div>`:`<div class="card">
   <div class="hotkeys"><span class="small muted">${esc(t('hot_search'))}：</span><button class="btn ghost small" type="button" data-hotkey="Headless">Headless</button><button class="btn ghost small" type="button" data-hotkey="Korblox">Korblox</button><button class="btn ghost small" type="button" data-hotkey="Dark Blade">Dark Blade</button><button class="btn ghost small" type="button" data-hotkey="Fruit Notifier">Fruit Notifier</button><button class="btn ghost small" type="button" data-hotkey="2010">2010</button><button class="btn ghost small" type="button" data-hotkey="OG">OG</button></div><div class="controls filterbar"><input type="text" id="mpQ" list="mpSuggest" autocomplete="off" placeholder="${esc(t('mp_search_ph'))}" aria-label="${esc(t('mp_search_ph'))}" value="${esc(mp.q)}"><datalist id="mpSuggest"></datalist>
    <input type="number" id="mpMin" placeholder="${esc(t('f_min_price'))}" aria-label="${esc(t('f_min_price'))}" value="${esc(mp.minPrice)}">
    <input type="number" id="mpMax" placeholder="${esc(t('mp_max_ph'))}" aria-label="${esc(t('mp_max_ph'))}" value="${esc(mp.maxPrice)}">
    <select id="mpSort" aria-label="${esc(t('sort_label'))}"><option value="new" ${mp.sort==='new'?'selected':''}>${esc(t('mp_sort_new'))}</option>
     <option value="priceAsc" ${mp.sort==='priceAsc'?'selected':''}>${esc(t('mp_sort_asc'))}</option>
     <option value="priceDesc" ${mp.sort==='priceDesc'?'selected':''}>${esc(t('mp_sort_desc'))}</option>
     <option value="discount" ${mp.sort==='discount'?'selected':''}>${esc(t('sort_discount'))}</option>
     <option value="estimate" ${mp.sort==='estimate'?'selected':''}>${esc(t('sort_estimate'))}</option></select>
    <button class="btn" id="mpFilter" type="button">${esc(t('mp_filter'))}</button>${anyFilter?`<button class="btn ghost" id="mpClear" type="button">${esc(t('mp_clear'))}</button>`:''}</div>
   <details class="guide advfilter" id="mpAdv" ${mp.advOpen?'open':''}><summary>${esc(t('adv_filter'))}${advCount?'（'+esc(tf('adv_active',{n:advCount}))+'）':''}</summary>
    <div class="formgrid">
     <div><label class="f" for="mpType">${esc(t('f_type'))}</label>
      <select id="mpType"><option value="" ${!mp.type?'selected':''}>${esc(t('all_types'))}</option>
       <option value="sale" ${mp.type==='sale'?'selected':''}>${esc(t('sale'))}</option>
       <option value="auction" ${mp.type==='auction'?'selected':''}>${esc(t('auction'))}</option></select></div>
     <div><label class="f" for="mpAgeMin">${esc(t('f_age_min'))}</label><input type="number" id="mpAgeMin" min="0" step="0.5" value="${esc(mp.ageMin)}"></div>
     <div><label class="f" for="mpDiscount">${esc(t('f_discount'))}</label><input type="number" id="mpDiscount" min="0" max="95" value="${esc(mp.discount)}"></div>
     <div class="checkrow">
      <label class="checkitem"><input type="checkbox" id="mpHeadless" ${mp.hasHeadless?'checked':''}> ${esc(t('f_has_headless'))}</label>
      <label class="checkitem"><input type="checkbox" id="mpKorblox" ${mp.hasKorblox?'checked':''}> ${esc(t('f_has_korblox'))}</label>
     </div>
    </div>
    <p class="small muted" id="mpFilterPending" hidden>${esc(t('filter_pending'))}</p>
   </details>
   <p class="small muted" style="margin:2px 0 10px"><span id="mpCount">${esc(tf('mp_count',{n:listings.length}))}</span>${anyFilter?'（已套用篩選）':''}</p>
   <div id="sellerPanel">${mp.sellerPanel||''}</div>
   ${listings.length?`<div class="listinggrid" id="mpListingGrid">${listings.map(listingCard).join('')}</div>`:`<div class="emptybox"><b>${esc(t('mp_empty_t'))}</b><p>${esc(t('mp_empty_p'))}</p><div class="controls" style="justify-content:center">${anyFilter?`<button class="btn ghost small" type="button" id="mpClear2">${esc(t('mp_clear'))}</button>`:''}<button class="btn small" type="button" id="mpGoPost">${esc(t('mp_post_first'))}</button></div></div>`}
  </div>`;
  const wantsPanel=notConfigured?`<div class="card">${emptyHtml('',t('mp_soon'))}</div>`:`<div class="card"><h3 style="margin-top:0">${esc(t('mp_wants'))}（${wants.length}）</h3><p class="small muted stepnote">${esc(t('wants_lead'))}</p>
   ${wants.length?`<div class="listinggrid">${wants.map(wantCard).join('')}</div>`:`<div class="emptybox"><b>${esc(t('mp_want_empty_t'))}</b><p>${esc(t('mp_want_empty_p'))}</p><button class="btn small" type="button" data-subtab-go="mp:post">${esc(t('mp_post_want'))}</button></div>`}</div>`;
  const locked=!!authUser;
  const postPanel=`<div class="grid g2">
   <div class="card"><h3 style="margin-top:0">${esc(t('mp_post_listing'))}</h3><ol class="poststeps"><li class="on">1 選帳號</li><li>2 定價</li><li>3 說明與聯絡方式</li><li>4 預覽後發布</li></ol><p class="small muted stepnote">${esc(t('mp_post_howto'))}</p>${loginHintHtml()}
    <div class="formgrid">
     <div class="full" style="background:none;border:0;padding:12px 2px 0"><h4 style="margin:0">${esc(t('group_account'))}</h4></div>
     <div><label class="f" for="lfAccount">${esc(t('f_account'))} <span class="req">* ${esc(t('f_required'))}</span></label>
      <input type="text" id="lfAccount" maxlength="20" value="${esc(authUser?authUser.username:'')}" ${locked?'readonly aria-readonly="true"':''}>
      <p class="small muted" style="margin:4px 0 0">${esc(locked?t('account_locked'):t('account_lock_hint'))}</p></div>
     ${field('lfTitle',t('f_title'))}
     <div class="full" style="background:none;border:0;padding:12px 2px 0"><h4 style="margin:0">${esc(t('group_price'))}</h4></div>
     ${field('lfPrice',t('f_price'),'number')}
     <div><label class="f" for="lfType">${esc(t('f_type'))} <span class="muted">（${esc(t('type_hint'))}）</span></label>
      <select id="lfType"><option value="sale">${esc(t('sale'))}</option><option value="auction">${esc(t('auction'))}</option></select></div>
     <div id="lfAuctionWrap" hidden><label class="f" for="lfAuctionEnd">${esc(t('f_auction_end'))} <span class="req">* ${esc(t('auction_req'))}</span></label>
      <input type="datetime-local" id="lfAuctionEnd"></div>
     <div class="full"><label class="f">${esc(t('mp_estimate'))} <span class="muted">（${esc(t('mp_est_auto'))}）</span></label>
      <div class="estbox" id="lfEstimateBox"><span class="muted">${esc(t('mp_est_hint'))}</span></div></div>
     <div class="full" style="background:none;border:0;padding:12px 2px 0"><h4 style="margin:0">${esc(t('group_contact'))}</h4></div>
     ${field('lfContact',t('f_contact'),'text',true)}
    </div>
    <details class="guide"><summary>${esc(t('mp_optional'))}</summary><div class="formgrid">
     ${textareaField('lfDesc',t('f_desc'),1000)}
     <div class="full"><label class="f" for="lfVideo">${esc(t('f_video'))}</label>
      <input type="text" id="lfVideo" maxlength="300" placeholder="https://www.youtube.com/watch?v=…"></div>
    </div></details>
    <div id="lfSuggest"></div><div id="lfPreview"></div><p class="small muted" id="lfDraftNote"></p>
    <div class="controls"><button class="btn ghost" id="lfFill" type="button">${esc(t('mp_fill_current'))}</button>
     <button class="btn" id="lfSubmit" type="button">${esc(t('mp_submit_listing'))}</button></div></div>
   <div class="card"><h3 style="margin-top:0">${esc(t('mp_post_want'))}</h3><p class="small muted stepnote">${esc(t('want_post_howto'))}</p>${loginHintHtml()}
    <div class="formgrid">
     ${field('wfTitle',t('f_title'))}${field('wfBudget',t('f_budget'),'number')}
     ${field('wfContact',t('f_contact'),'text',true)}
    </div>
    <details class="guide"><summary>${esc(t('mp_optional'))}</summary><div class="formgrid">${textareaField('wfDesc',t('f_desc'),1000)}</div></details>
    <div class="controls"><button class="btn" id="wfSubmit" type="button">${esc(t('mp_submit_want'))}</button></div>
    <h3>${esc(t('mp_trade'))}</h3><p class="small muted stepnote">${esc(t('trade_howto'))}</p>${antifraudHtml()}
    <div class="formgrid">
     ${field('tfCounterparty',t('f_counterparty'))}${field('tfPrice',t('f_trade_price'),'number')}
     <div><label class="f" for="tfRating">${esc(t('f_rating'))}</label>
      <select id="tfRating">${[5,4,3,2,1].map(n=>`<option value="${n}">${'★'.repeat(n)} ${n}</option>`).join('')}</select></div>
     ${field('tfComment',t('f_comment'))}
    </div>
    <div class="controls"><button class="btn" id="tfSubmit" type="button">${esc(t('mp_submit_trade'))}</button></div></div>
  </div>`;
  el.innerHTML=pageHeadHtml(t('mp_title'),t('mp_lead'),t('mp_howto'),
   disclaimer+`<details class="guide"><summary>${esc(t('mp_guide_t'))}</summary><div class="small"><p>${esc(t('mp_guide'))}</p></div></details>`
   +(mp.msg?`<p class="ok" role="status">${esc(mp.msg)}</p>`:'')
   +subTabsHtml('mp',[['listings',t('sub_listings')],['wants',t('sub_wants')],['post',t('sub_post')],['inbox',t('sub_inbox'),'data-msg-count'],['discuss',t('sub_discuss')]],v4.mpSub))
  +`
  ${mpPanel('listings',listingsPanel+subscriptionsHtml())}
  ${mpPanel('wants',wantsPanel)}
  ${mpPanel('post',postPanel)}
  ${mpPanel('inbox',`<div id="inboxRoot">${inboxHtml()}</div>`)}
  ${mpPanel('discuss',`<div id="discussRoot">${discussHtml()}</div>`)}`;
  restoreForm('#marketplaceRoot',vals);
  if(syncFilters){ /* 清除篩選/熱門關鍵字/頂部搜尋：輸入框跟 mp 狀態同步，不被舊表單值蓋回 */
    const set=(id,v)=>{const e=$(id);if(e)e.value=v;};
    set('#mpQ',mp.q);set('#mpMin',mp.minPrice);set('#mpMax',mp.maxPrice);set('#mpSort',mp.sort);
    set('#mpType',mp.type);set('#mpAgeMin',mp.ageMin);set('#mpDiscount',mp.discount);
    const h=$('#mpHeadless'),k=$('#mpKorblox');if(h)h.checked=mp.hasHeadless;if(k)k.checked=mp.hasKorblox;
  }
  if(authUser){const acc=$('#lfAccount');if(acc)acc.value=authUser.username;}
  bindMarketplace();
  bindSubscriptions();
  syncNotifBadge();
  if(v4.mpSub==='inbox')loadInbox();
  if(v4.mpSub==='discuss')loadDiscussions();
}
/* ---- v4 inbox: messages + offers ---- */
function msgPeerOf(m){
  const me=(authUser?.username||'').toLowerCase();
  const from=m.sender_username||m.from_username||'',to=m.recipient_username||m.to_username||'';
  return from.toLowerCase()===me?to:from;
}
function chatAvatar(name){return `<span class="chatavatar" aria-hidden="true">${esc(String(name||'?').slice(0,1).toUpperCase())}</span>`;}
function chatTime(iso){const d=new Date(iso);if(isNaN(d))return'';const today=new Date();const same=d.toDateString()===today.toDateString();return same?d.toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false}):relTime(iso);}
function chatDateLabel(iso){const d=new Date(iso);if(isNaN(d))return'';const today=new Date();const y=new Date(today);y.setDate(today.getDate()-1);if(d.toDateString()===today.toDateString())return t('chat_today');if(d.toDateString()===y.toDateString())return t('chat_yesterday');return d.toLocaleDateString('zh-TW');}
function convGroups(){
  const byPeer=new Map();
  for(const m of v4.messages||[]){const peer=msgPeerOf(m)||'—';if(!byPeer.has(peer))byPeer.set(peer,[]);byPeer.get(peer).push(m);}
  for(const list of byPeer.values())list.sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')));
  return [...byPeer.entries()].sort((a,b)=>String(b[1][b[1].length-1]?.created_at||'').localeCompare(String(a[1][a[1].length-1]?.created_at||'')));
}
function chatListingCard(){
  const id=v4.msgListingId||(convGroups().find(([p])=>p===v4.msgPeer)?.[1].filter(m=>m.listing_id).pop()?.listing_id);
  const l=id?findListing(id):null;
  if(!l)return'';
  const est=estStore.get(String(l.account_username||'').toLowerCase());
  return`<button class="chatlisting" type="button" data-chat-listing="${esc(l.id)}">
    <span class="lavatar" data-est-avatar-for="${esc(l.account_username||'')}">${est?.account?.avatar?`<img src="${esc(est.account.avatar)}" alt="">`:''}</span>
    <span class="chatlisting-main"><b>${esc(l.title||l.account_username||'')}</b>
    <span class="small muted">${esc(l.account_username||'')}${est?.ok?'・'+esc(t('mp_estimate'))+' '+nt(est.estimateTwd):''}</span></span>
    <b class="chatlisting-price">${nt(l.price_twd)}</b></button>`;
}
function inboxHtml(){
  const inboxHead=`<h3 style="margin-top:0">${esc(t('sub_inbox'))}</h3><p class="small muted stepnote">${esc(t('inbox_howto'))}</p>`;
  if(!authUser)return`<div class="card">${inboxHead}${loginHintHtml()}</div>`;
  if(v4.configured.messages===false&&v4.configured.offers===false)
    return`<div class="card">${inboxHead}${notConfiguredHtml()}</div>`;
  if(v4.messages==null&&v4.offers==null)return`<div class="card">${inboxHead}${skeletonHtml(3)}</div>`;
  if(v4.inboxError&&!(v4.messages||[]).length&&!(v4.offers||[]).length)return`<div class="card">${inboxHead}${errorHtml(v4.inboxError)}</div>`;
  const peers=convGroups();
  if(v4.msgPeer&&!peers.some(([p])=>p===v4.msgPeer))peers.unshift([v4.msgPeer,[]]);
  const q=(v4.msgSearch||'').toLowerCase();
  const shown=peers.filter(([peer,list])=>!q||peer.toLowerCase().includes(q)||list.some(m=>String(m.body||'').toLowerCase().includes(q)));
  const listHtml=shown.length?shown.map(([peer,list])=>{
    const last=list[list.length-1],unread=list.filter(isUnreadMsg).length;
    return`<button class="convrow${v4.msgPeer===peer?' on':''}" type="button" data-conv="${esc(peer)}" aria-current="${v4.msgPeer===peer}">
      ${chatAvatar(peer)}
      <span class="convrow-main"><span class="convrow-top"><b>${esc(peer)}</b><span class="small muted">${esc(last?chatTime(last.created_at):'')}</span></span>
      <span class="convrow-preview">${esc(last?((last.sender_username||'').toLowerCase()===(authUser.username||'').toLowerCase()?t('chat_you')+'：':'')+(last.body||''):t('chat_start'))}</span></span>
      ${unread?`<span class="countbadge">${unread}</span>`:''}</button>`;
  }).join(''):`<div class="emptybox"><p>${esc(q?t('chat_no_result'):t('msg_empty'))}</p><p class="small muted">${esc(t('chat_empty_next'))}</p></div>`;
  const peer=v4.msgPeer;
  const list=peer?(peers.find(([p])=>p===peer)?.[1]||[]):[];
  let lastDate='';
  const bubbles=list.length?list.map(m=>{
    const mine=(m.sender_username||m.from_username||'').toLowerCase()===(authUser.username||'').toLowerCase();
    const dl=chatDateLabel(m.created_at);
    const sep=dl&&dl!==lastDate?`<div class="chatdate"><span>${esc(dl)}</span></div>`:'';
    lastDate=dl||lastDate;
    return sep+`<div class="msgrow${mine?' mine':''}">${mine?'':chatAvatar(peer)}
      <div class="msgbubble${mine?' mine':''}${m._failed?' failed':''}"><p>${esc(m.body||'')}</p>
      <span class="msgtime">${esc(chatTime(m.created_at))}${mine?'・'+esc(m._failed?t('chat_failed'):m.is_read||m.read_at?t('chat_read'):t('chat_sent')):''}</span>
      ${m._failed?`<button class="linkbtn" type="button" data-msg-retry>${esc(t('chat_retry'))}</button>`:''}</div></div>`;
  }).join(''):`<div class="emptybox chatempty"><p>${esc(t('chat_empty'))}</p></div>`;
  const quick=[t('chat_q1'),t('chat_q2'),t('chat_q3'),t('chat_q4')];
  const chatHtml=peer?`
    <div class="chathead">
      <button class="btn ghost small chatback" type="button" data-chat-back aria-label="${esc(t('chat_back'))}">‹</button>
      ${chatAvatar(peer)}
      <div class="chathead-main"><b>${esc(peer)}</b><span class="small muted" data-rep-for="${esc(peer)}"></span></div>
      <button class="btn ghost small" type="button" data-chat-report>${esc(t('report'))}</button>
    </div>
    ${chatListingCard()}
    <div class="chatbody" id="chatBody" aria-live="polite">${bubbles}</div>
    <div class="quickmsgs">${quick.map(x=>`<button class="btn ghost small" type="button" data-quick-msg="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <div class="chatcomposer">
      <label class="sr-only" for="msgReply">${esc(t('msg_reply_ph'))}</label>
      <textarea id="msgReply" rows="1" maxlength="1000" placeholder="${esc(t('msg_reply_ph'))}">${esc(v4.msgDraft||'')}</textarea>
      <span class="chatcount" id="msgCount"></span>
      <button class="btn" type="button" data-msg-send="${esc(peer)}">${esc(t('msg_send'))}</button>
    </div>
    <p class="small muted chatwarn">${esc(t('chat_warn'))}</p>`
    :`<div class="emptybox chatempty"><p>${esc(t('chat_pick'))}</p></div>`;
  const offers=v4.offers||[];
  const me=(authUser.username||'').toLowerCase();
  const received=(v4.offersReceived&&v4.offersReceived.length)||(v4.offersSent&&v4.offersSent.length)
    ?(v4.offersReceived||[])
    :offers.filter(o=>(o.seller_username||o.recipient_username||'').toLowerCase()===me||o.direction==='received');
  const mine=(v4.offersReceived&&v4.offersReceived.length)||(v4.offersSent&&v4.offersSent.length)
    ?(v4.offersSent||[]):offers.filter(o=>!received.includes(o));
  const offerRow=(o,canRespond)=>{
    const amt=o.amount_twd??o.amount??o.price_twd;
    const who=o.bidder_username||o.buyer_username||o.sender_username||o.seller_username||'';
    return`<div class="offerrow"><div><b>${nt(amt)}</b> <span class="badge">${esc(offerKindText(o.kind))}</span>
      <span class="muted small">${esc(t('offer_status'))}：${esc(offerStatusText(o.status))}${who?'・'+esc(who):''}・${esc(relTime(o.created_at))}</span>
      ${o.counter_amount?`<div class="small muted">${esc(t('offer_counter'))}：${nt(o.counter_amount)}</div>`:''}
      ${o.listing?.title?`<div class="small muted">${esc(o.listing.title)}</div>`:''}</div>
     ${canRespond&&(!o.status||o.status==='pending')?`<div class="controls offeracts">
      <button class="btn small" type="button" data-offer-respond="accept" data-offer-id="${esc(o.id)}">${esc(t('offer_accept'))}</button>
      <button class="btn ghost small" type="button" data-offer-respond="reject" data-offer-id="${esc(o.id)}">${esc(t('offer_reject'))}</button>
      <input type="number" min="1" inputmode="numeric" id="counter-${esc(o.id)}" placeholder="${esc(t('offer_counter_ph'))}">
      <button class="btn ghost small" type="button" data-offer-respond="counter" data-offer-id="${esc(o.id)}">${esc(t('offer_counter'))}</button></div>`:''}
    </div>`;};
  return`<p class="small muted stepnote">${esc(t('inbox_howto'))}</p><div class="card chatcard${peer?' has-peer':''}">
    <div class="chatlayout">
      <aside class="chatlist">
        <h3>${esc(t('msg_title'))}</h3>
        <input type="search" id="chatSearch" placeholder="${esc(t('chat_search'))}" value="${esc(v4.msgSearch||'')}" aria-label="${esc(t('chat_search'))}">
        <div class="convlist">${listHtml}</div>
      </aside>
      <section class="chatpane">${chatHtml}</section>
    </div></div>
   ${tradeFlowsHtml()}
   <div class="card"><h3 style="margin-top:0">${esc(t('offers_title'))}</h3><p class="small muted stepnote">${esc(t('offers_lead'))}</p>
    <h4>${esc(t('offers_received'))}（${received.length}）</h4>
    ${received.length?foldList(received.map(o=>offerRow(o,true))):emptyHtml('',t('offers_empty'),`<p class="small muted">${esc(t('empty_next_offers'))}</p><button class="btn ghost small" type="button" data-subtab-go="mp:listings">${esc(t('prof_goto_market'))}</button>`)}
    <h4>${esc(t('offers_mine'))}（${mine.length}）</h4>
    ${mine.length?foldList(mine.map(o=>offerRow(o,false))):emptyHtml('',t('offers_empty'),`<p class="small muted">${esc(t('empty_next_offers'))}</p><button class="btn ghost small" type="button" data-subtab-go="mp:listings">${esc(t('prof_goto_market'))}</button>`)}</div>`;
}
function scrollChatBottom(){const b=$('#chatBody');if(b)b.scrollTop=b.scrollHeight;}
function bindChat(){
  const root=$('#inboxRoot');if(!root)return;
  $$('#inboxRoot [data-flow-report]').forEach(b=>b.onclick=()=>{
    switchSubTab('mp','post');
    const cp=$('#tfCounterparty'),pr=$('#tfPrice');
    if(cp)cp.value=b.dataset.flowReport||'';
    if(pr&&b.dataset.flowAmount)pr.value=b.dataset.flowAmount;
    cp?.focus();cp?.scrollIntoView({behavior:'smooth',block:'center'});
  });
  fillEstimates(root);
  scrollChatBottom();
  const search=$('#chatSearch');
  if(search)search.oninput=()=>{v4.msgSearch=search.value;const pos=search.selectionStart;root.innerHTML=inboxHtml();bindChat();const s2=$('#chatSearch');if(s2){s2.focus();s2.setSelectionRange(pos,pos);}};
  const ta=$('#msgReply'),count=$('#msgCount');
  const sync=()=>{if(!ta)return;v4.msgDraft=ta.value;ta.style.height='auto';ta.style.height=Math.min(140,ta.scrollHeight)+'px';if(count)count.textContent=ta.value.length+' / 1000';};
  if(ta){ta.oninput=sync;sync();
    ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();root.querySelector('[data-msg-send]')?.click();}};}
}
async function markChatRead(){
  if(!v4.msgPeer)return;
  const ids=(v4.messages||[]).filter(m=>msgPeerOf(m)===v4.msgPeer&&isUnreadMsg(m)).map(m=>m.id).filter(Boolean);
  if(!ids.length)return;
  try{await userApi('messages-read',{ids});
    (v4.messages||[]).forEach(m=>{if(ids.includes(m.id))m.is_read=true;});
    syncNotifBadge();
  }catch{}
}
let chatPollTimer=null,chatPolling=false;
function startChatPoll(){
  if(chatPollTimer)return;
  chatPollTimer=setInterval(async()=>{
    if(chatPolling||document.hidden||!authUser||v4.mpSub!=='inbox'||$('#tab-marketplace')?.hidden)return;
    chatPolling=true;
    const before=(v4.messages||[]).length;
    const body=$('#chatBody');
    const nearBottom=!body||body.scrollHeight-body.scrollTop-body.clientHeight<120;
    try{
      const j=await userApi('messages');
      const msgs=arrOf(j,['messages','items']);
      if(JSON.stringify(msgs.map(m=>m.id))===JSON.stringify((v4.messages||[]).map(m=>m.id)))return;
      v4.messages=msgs;
      const root=$('#inboxRoot');
      if(root){const act=document.activeElement,actId=act&&root.contains(act)?act.id:'';
        const sel=actId&&act.selectionStart!=null?act.selectionStart:null;
        root.innerHTML=inboxHtml();bindChat();
        if(!nearBottom&&body){const b2=$('#chatBody');if(b2)b2.scrollTop=body.scrollTop;}
        if(actId){const n=document.getElementById(actId);if(n){n.focus();if(sel!=null&&n.setSelectionRange)try{n.setSelectionRange(sel,sel);}catch{}}}}
      await markChatRead();syncNotifBadge();
      if(msgs.length>before&&!nearBottom)toast(t('chat_new'));
    }catch{}finally{chatPolling=false;}
  },15000);
}
async function openChat(peer,listingId){
  if(needLogin())return;
  v4.msgPeer=peer;if(listingId)v4.msgListingId=listingId;
  v4.msgDraft='';
  gotoTab('marketplace');switchSubTab('mp','inbox');
  mp.inboxLoaded=false;await loadInbox(true);
  await markChatRead();
  const root=$('#inboxRoot');if(root){root.innerHTML=inboxHtml();bindChat();}
  startChatPoll();
  $('#msgReply')?.focus();
}
async function loadInbox(force){
  if(!authUser)return;
  if(mp.inboxLoaded&&!force){const r=$('#inboxRoot');if(r)r.innerHTML=inboxHtml();return;}
  try{
    const[m,o,f]=await Promise.allSettled([userApi('messages'),userApi('offers'),userApi('trade-flows')]);
    if(m.status==='fulfilled')v4.messages=arrOf(m.value,['messages','items']);
    else if(v4.messages==null)v4.messages=[];
    if(o.status==='fulfilled'){v4.offers=arrOf(o.value,['offers','items']);
      v4.offersReceived=arrOf(o.value,['received']);v4.offersSent=arrOf(o.value,['sent']);}
    else if(v4.offers==null)v4.offers=[];
    if(f.status==='fulfilled'){v4.tradeFlows=arrOf(f.value,['flows']);
      v4.tradeFlowNote=f.value.note||'';}
    else if(v4.tradeFlows==null)v4.tradeFlows=[];
    v4.inboxError=(m.status==='rejected'&&o.status==='rejected')?t('load_fail')+' '+t('err_next'):null;
  }catch{v4.messages=v4.messages||[];v4.offers=v4.offers||[];}
  mp.inboxLoaded=true;
  const r=$('#inboxRoot');if(r){r.innerHTML=inboxHtml();bindChat();}
  startChatPoll();syncNotifBadge();
}
/* ---- v4 discussion ---- */
const DISC_CATS=['general','trade','help','showcase'];
function discussHtml(){
  const posts=(v4.discussions||[]).filter(p=>v4.discCat==='all'||(p.category||'general')===v4.discCat);
  const catBtns=[['all',t('disc_all')],...DISC_CATS.map(c=>[c,t('disc_'+c)])]
    .map(([c,label])=>`<button type="button" class="btn ghost small${v4.discCat===c?' on':''}" data-disc-cat="${c}" aria-pressed="${v4.discCat===c}">${esc(label)}</button>`).join('');
  const list=v4.discError&&!(v4.discussions||[]).length?errorHtml(v4.discError)
    :v4.discussions==null?skeletonHtml(3)
    :v4.configured.discussions===false?notConfiguredHtml()
    :posts.length?posts.map(p=>`<div class="discpost">
      <button class="convhead" type="button" data-disc-open="${esc(p.id)}" aria-expanded="${String(v4.discOpen)===String(p.id)}">
       <b>${esc(p.title||'')}</b><span class="badge">${esc(t('disc_'+(p.category||'general'))||t('disc_other'))}</span>
       <span class="muted small">${esc(p.author_username||p.username||'')}・${esc(relTime(p.created_at))}・${esc(tf('disc_replies',{n:p.replyCount??p.reply_count??p.replies_count??0}))}</span></button>
      ${String(v4.discOpen)===String(p.id)?`<div class="discbody"><p>${esc(p.body||'')}</p>
       <div id="discReplies-${esc(p.id)}">${p._replies?p._replies.map(r=>`<div class="msgbubble"><p>${esc(r.body||'')}</p><span class="small muted">${esc(r.author_username||r.username||'')}・${esc(relTime(r.created_at))}</span></div>`).join(''):skeletonHtml(1)}</div>
       ${authUser?`<div class="controls"><input type="text" id="discReply-${esc(p.id)}" maxlength="1000" placeholder="${esc(t('disc_reply_ph'))}">
        <button class="btn small" type="button" data-disc-reply="${esc(p.id)}">${esc(t('disc_reply'))}</button></div>`:loginHintHtml()}
      </div>`:''}
     </div>`).join('')
    :emptyHtml('',t('disc_empty'));
  return`<div class="card pagehead"><h3 style="margin-top:0">${esc(t('disc_title'))}</h3><p class="small muted stepnote">${esc(t('disc_howto'))}</p>
   <div class="controls discfilter">${catBtns}</div>
   <details class="guide"><summary>${esc(t('disc_new'))}</summary>
    ${authUser?`<div class="formgrid">
      ${field('discTitle',t('disc_post_title'))}
      <div><label class="f" for="discCategory">${esc(t('ticket_category'))}</label>
       <select id="discCategory">${DISC_CATS.map(c=>`<option value="${c}">${esc(t('disc_'+c))}</option>`).join('')}</select></div>
      ${textareaField('discBody',t('disc_body'),2000)}
     </div><div class="controls"><button class="btn" id="discSubmit" type="button">${esc(t('disc_submit'))}</button></div>`
    :loginHintHtml()}
   </details>
   ${list}</div>`;
}
async function loadDiscussions(force){
  if(mp.discLoaded&&!force){const r=$('#discussRoot');if(r)r.innerHTML=discussHtml();bindDiscuss();return;}
  try{
    const j=await adminGet('discussions');
    v4.discussions=j.configured===false?[]:arrOf(j,['discussions','posts','items']);
    v4.discError=null;
  }catch{v4.discussions=v4.discussions||[];v4.discError=t('load_fail')+' '+t('err_next');mp.discLoaded=false;}
  mp.discLoaded=true;
  const r=$('#discussRoot');if(r){r.innerHTML=discussHtml();bindDiscuss();}
}
function bindDiscuss(){
  const rt=$('#discussRoot [data-retry]');if(rt)rt.onclick=()=>loadDiscussions(true);
  const b=$('#discSubmit');
  if(b)b.onclick=async()=>{
    const title=$('#discTitle')?.value.trim(),body=$('#discBody')?.value.trim(),category=$('#discCategory')?.value;
    if(!title||!body){toast(t('mp_required'),'err');return;}
    b.disabled=true;
    try{
      await userApi('discussion',{title,body,category});
      toast(t('disc_ok'));mp.discLoaded=false;clearCache('discussions');await loadDiscussions(true);
    }catch(e){toast(e.message,'err');}
    finally{if(document.contains(b))b.disabled=false;}
  };
}
async function openDiscussion(id){
  v4.discOpen=String(v4.discOpen)===String(id)?null:id;
  const r=$('#discussRoot');if(r){r.innerHTML=discussHtml();bindDiscuss();}
  if(v4.discOpen==null)return;
  const post=(v4.discussions||[]).find(p=>String(p.id)===String(id));
  if(!post||post._replies)return;
  try{
    const j=await adminGet('discussion','id='+encodeURIComponent(id));
    post._replies=arrOf(j,['replies','items']);
    if(j.post?.body)post.body=j.post.body;
    if(j.discussion?.body)post.body=j.discussion.body;
  }catch{post._replies=[];}
  const r2=$('#discussRoot');if(r2&&String(v4.discOpen)===String(id)){r2.innerHTML=discussHtml();bindDiscuss();}
}
async function loadListings(){
  const serverSort=['new','priceAsc','priceDesc'].includes(mp.sort)?mp.sort:'new';
  const qs=new URLSearchParams({action:'listings',sort:serverSort});
  if(mp.q)qs.set('q',mp.q);
  if(mp.minPrice)qs.set('minPrice',mp.minPrice);
  if(mp.maxPrice)qs.set('maxPrice',mp.maxPrice);
  if(mp.type)qs.set('type',mp.type);
  const res=await cachedGet('/api/admin-records?'+qs.toString());
  if(!res.ok)throw new Error(res.json?.error||('HTTP '+res.status));
  if(res.json?.configured===false){mp.configured=false;mp.listings=[];return;}
  mp.listings=res.json?.listings||[];
}
let mpLoading=false;
async function loadMarketplace(force,syncFilters){
  if(mp.loaded&&!force){renderMarketplace(true,syncFilters);loadSubscriptions();return;}
  if(mpLoading&&!force)return;mpLoading=true;
  renderMarketplace(false);
  try{
    const[,w]=await Promise.all([loadListings(),cachedGet('/api/admin-records?action=wants')]);
    if(w.json?.configured===false)mp.configured=false;
    else mp.wants=w.json?.wants||[];
  }catch(e){
    mp.loaded=true;
    const el=$('#marketplaceRoot');
    if(el){el.innerHTML=pageHeadHtml(t('mp_title'),t('mp_lead'),'',errorHtml(e.message||t('load_fail')));
      const r=el.querySelector('[data-retry]');if(r)r.onclick=()=>{mp.loaded=false;clearCache('listings');clearCache('wants');loadMarketplace(true);};}
    return;
  }finally{mpLoading=false;}
  mp.loaded=true;renderMarketplace(true,syncFilters);loadSubscriptions();
}
async function postUserData(action,body,method){
  const res=await fetchJson('/api/user-data?action='+encodeURIComponent(action),{
    method:method||'POST',headers:{'content-type':'application/json'},
    body:body?JSON.stringify(body):undefined});
  if(res.status===401)throw new Error(t('mp_need_login'));
  if(res.status===503||res.json?.configured===false){mp.configured=false;const e=new Error(t('mp_soon'));e.configured=false;throw e;}
  if(!res.ok){const e=new Error(res.json?.error||('HTTP '+res.status));e.needPin=!!(res.json?.needPin||res.json?.need_pin);e.status=res.status;throw e;}
  return res.json;
}
function markInvalid(ids){
  let first=null;
  for(const id of ids){const e=$('#'+id);if(e){e.classList.add('invalid');e.addEventListener('input',()=>e.classList.remove('invalid'),{once:true});if(!first)first=e;}}
  if(first)first.focus();
  toast(t('mp_required')+' 紅框欄位補好再按一次送出。','err');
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
    prev.innerHTML=(title||acc||price)?`<p class="small muted" style="margin:14px 0 6px"><b>${esc(t('mp_preview'))}</b>・${esc(t('mp_preview_p'))}</p>`+listingCard({_preview:true,title:title||acc,account_username:acc,price_twd:price,_est:(lfEst&&acc&&lfEst.username.toLowerCase()===acc.toLowerCase())?lfEst:null,seller_username:authUser?authUser.username:'—',contact:$('#lfContact')?.value.trim(),description:$('#lfDesc')?.value.trim(),created_at:new Date().toISOString()}):'';
  }
}
const MP_DRAFT_IDS=['lfTitle','lfPrice','lfDesc','lfContact','lfVideo','wfTitle','wfBudget','wfDesc','wfContact'];
function saveMpDraft(){
  const vals={};for(const id of MP_DRAFT_IDS){const e=$('#'+id);if(e)vals[id]=e.value;}
  try{ls.setItem('rv_mp_draft',JSON.stringify(vals));}catch{}
  const note=$('#lfDraftNote');if(note&&Object.values(vals).some(v=>String(v).trim()))note.textContent=t('mp_draft');
}
function restoreMpDraft(){
  const vals=safeObj('rv_mp_draft');
  for(const id of MP_DRAFT_IDS){const e=$('#'+id);if(e&&vals[id]!=null&&!e.value)e.value=String(vals[id]);}
}
function bindMarketplace(){
  const on=(id,fn)=>{const e=$(id);if(e)e.onclick=fn;};
  const doFilter=async()=>{
    mp.q=$('#mpQ')?.value.trim()||'';mp.minPrice=$('#mpMin')?.value.trim()||'';mp.maxPrice=$('#mpMax')?.value.trim()||'';mp.sort=$('#mpSort')?.value||'new';
    if((mp.minPrice&&!(num(mp.minPrice)>=0))||(mp.maxPrice&&!(num(mp.maxPrice)>=0))){toast('價格篩選要填數字，例：最低 1000、最高 5000。','err');return;}
    if(mp.minPrice&&mp.maxPrice&&num(mp.minPrice)>num(mp.maxPrice)){toast('最低價比最高價還高，請把兩個價格對調或改小最低價。','err');return;}
    mp.type=$('#mpType')?.value||'';mp.ageMin=$('#mpAgeMin')?.value.trim()||'';mp.discount=$('#mpDiscount')?.value.trim()||'';
    mp.hasHeadless=!!$('#mpHeadless')?.checked;mp.hasKorblox=!!$('#mpKorblox')?.checked;mp.advOpen=!!$('#mpAdv')?.open;
    const btn=$('#mpFilter');if(btn){btn.disabled=true;btn.textContent=t('working');}
    try{await loadListings();}catch{toast(t('load_fail'),'err');}
    renderMarketplace(true);
  };
  on('#mpFilter',doFilter);
  const doClear=async()=>{mp.q='';mp.minPrice='';mp.maxPrice='';mp.sort='new';mp.type='';mp.ageMin='';mp.discount='';mp.hasHeadless=false;mp.hasKorblox=false;try{await loadListings();}catch{toast(t('load_fail')+' '+t('err_next'),'err');}renderMarketplace(true,true);};
  on('#mpClear',doClear);on('#mpClear2',doClear);
  on('#mpGoPost',()=>switchSubTab('mp','post'));
  for(const id of['#mpQ','#mpMin','#mpMax','#mpAgeMin','#mpDiscount'])$(id)?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doFilter();}});
  $('#mpSort')?.addEventListener('change',doFilter);
  $('#mpType')?.addEventListener('change',doFilter);
  for(const id of['#mpHeadless','#mpKorblox'])$(id)?.addEventListener('change',()=>{
    mp.hasHeadless=!!$('#mpHeadless')?.checked;mp.hasKorblox=!!$('#mpKorblox')?.checked;applyListingDomFilters();});
  for(const id of['#mpAgeMin','#mpDiscount'])$(id)?.addEventListener('input',()=>{
    mp.ageMin=$('#mpAgeMin')?.value.trim()||'';mp.discount=$('#mpDiscount')?.value.trim()||'';applyListingDomFilters();});
  $('#mpAdv')?.addEventListener('toggle',e=>{mp.advOpen=e.target.open;});
  let suggestTimer=null;
  $('#mpQ')?.addEventListener('input',e=>{
    clearTimeout(suggestTimer);
    const q=e.target.value.trim();
    if(q.length<2)return;
    suggestTimer=setTimeout(async()=>{
      try{
        const j=await adminGet('suggest','q='+encodeURIComponent(q));
        const items=j.configured===false?[]:arrOf(j,['suggestions','items','results']);
        const dl=$('#mpSuggest');
        if(dl)dl.innerHTML=items.slice(0,10).map(x=>`<option value="${esc(typeof x==='string'?x:x.username||x.title||x.name||'')}">`).join('');
      }catch{}
    },350);
  });
  const lfType=$('#lfType');
  if(lfType){const syncType=()=>{const w=$('#lfAuctionWrap');if(w)w.hidden=lfType.value!=='auction';};
    lfType.addEventListener('change',syncType);syncType();}
  applyListingDomFilters();
  restoreMpDraft();
  $$('#marketplaceRoot input,#marketplaceRoot textarea').forEach(el=>{
    el.addEventListener('input',()=>{
      const c=[...document.querySelectorAll('[data-count-for]')].find(x=>x.dataset.countFor===el.id);
      if(c&&el.maxLength>0)c.textContent=el.value.length+'/'+el.maxLength;
      if(MP_DRAFT_IDS.includes(el.id))saveMpDraft();
      if(el.id==='lfAccount')scheduleLfEstimate();
      if(['lfAccount','lfTitle','lfPrice','lfDesc','lfContact'].includes(el.id))updateListingAssist();
    });
    const c=[...document.querySelectorAll('[data-count-for]')].find(x=>x.dataset.countFor===el.id);
    if(c&&el.maxLength>0)c.textContent=el.value.length+'/'+el.maxLength;
  });
  updateListingAssist();
  scheduleLfEstimate();
  fillEstimates($('#marketplaceRoot'));
  on('#lfFill',()=>{
    if(!current){toast(t('mp_fill_none'));return;}
    if(!authUser)$('#lfAccount').value=current.profile.user.name;
    if(!$('#lfTitle').value)$('#lfTitle').value=current.profile.user.name;
    if(!$('#lfPrice').value)$('#lfPrice').value=Math.round(compute(current).prices['合理市場價']);
    scheduleLfEstimate();updateListingAssist();saveMpDraft();toast(t('mp_fill_current')+' ✓');
  });
  on('#lfSubmit',async()=>{if(needLogin())return;const _btn=$('#lfSubmit');const _bt=_btn?_btn.textContent:'';if(_btn){_btn.disabled=true;_btn.textContent=t('working');}try{
    const body={account_username:authUser?authUser.username:$('#lfAccount').value.trim(),title:$('#lfTitle').value.trim(),
      price_twd:Number($('#lfPrice').value),
      description:$('#lfDesc').value.trim(),contact:$('#lfContact').value.trim(),
      listing_type:$('#lfType')?.value||'sale',
      auction_ends_at:$('#lfType')?.value==='auction'&&$('#lfAuctionEnd')?.value?new Date($('#lfAuctionEnd').value).toISOString():null,
      video_url:$('#lfVideo')?.value.trim()||null};
    const badL=[!body.account_username&&'lfAccount',!body.title&&'lfTitle',!(fin(body.price_twd)&&body.price_twd>0)&&'lfPrice',!body.contact&&'lfContact',
      body.listing_type==='auction'&&(!body.auction_ends_at||new Date(body.auction_ends_at)<=new Date())&&'lfAuctionEnd'].filter(Boolean);
    if(badL.includes('lfAuctionEnd'))toast('拍賣結束時間要選未來的時間，請重新選一個。','err');
    if(body.video_url&&!safeVideoEmbed(body.video_url)){toast('影片連結只支援 YouTube 或 TikTok，請貼正確連結或留空。','err');markInvalid(['lfVideo']);return;}
    if(badL.length)return markInvalid(badL);
    try{await postUserData('listing',body);mp.msg=t('mp_posted_ok');toast(t('mp_posted_ok'));try{ls.removeItem('rv_mp_draft');}catch{}clearCache('listings');await loadListings();renderMarketplace(false);}
    catch(e){toast(e.message,'err');if(!mp.configured)renderMarketplace(true);}
  }finally{if(_btn&&document.contains(_btn)){_btn.disabled=false;_btn.textContent=_bt;}}});
  on('#wfSubmit',async()=>{if(needLogin())return;const _btn=$('#wfSubmit');const _bt=_btn?_btn.textContent:'';if(_btn){_btn.disabled=true;_btn.textContent=t('working');}try{
    const body={title:$('#wfTitle').value.trim(),budget_twd:Number($('#wfBudget').value),
      description:$('#wfDesc').value.trim(),contact:$('#wfContact').value.trim()};
    const badW=[!body.title&&'wfTitle',!(fin(body.budget_twd)&&body.budget_twd>0)&&'wfBudget',!body.contact&&'wfContact'].filter(Boolean);if(badW.length)return markInvalid(badW);
    try{await postUserData('want',body);mp.msg=t('mp_posted_ok');toast(t('mp_posted_ok'));clearCache('wants');
      const w=await cachedGet('/api/admin-records?action=wants');mp.wants=w.json?.wants||[];renderMarketplace(false);}
    catch(e){toast(e.message,'err');if(!mp.configured)renderMarketplace(true);}
  }finally{if(_btn&&document.contains(_btn)){_btn.disabled=false;_btn.textContent=_bt;}}});
  on('#tfSubmit',async()=>{if(needLogin())return;const _btn=$('#tfSubmit');const _bt=_btn?_btn.textContent:'';if(_btn){_btn.disabled=true;_btn.textContent=t('working');}try{
    const body={counterparty_username:$('#tfCounterparty').value.trim(),price_twd:Number($('#tfPrice').value),
      rating:Number($('#tfRating').value),comment:$('#tfComment').value.trim()};
    const badT=[!body.counterparty_username&&'tfCounterparty',!(fin(body.price_twd)&&body.price_twd>0)&&'tfPrice'].filter(Boolean);if(badT.length)return markInvalid(badT);
    try{await postUserData('trade',body);mp.msg=t('mp_trade_ok');toast(t('mp_trade_ok'));clearCache('ratings');renderMarketplace(false);}
    catch(e){toast(e.message,'err');if(!mp.configured)renderMarketplace(true);}
  }finally{if(_btn&&document.contains(_btn)){_btn.disabled=false;_btn.textContent=_bt;}}});
}
function switchSubTab(kind,id){
  if(kind==='mp'){if(!['listings','wants','post','inbox','discuss'].includes(id))id='listings';v4.mpSub=id;ls.setItem('rv_mp_sub',id);}
  else{if(!['overview','mine','favorites','settings'].includes(id))id='overview';v4.profSub=id;ls.setItem('rv_prof_sub',id);}
  $$(`[data-subtab^="${kind}:"]`).forEach(b=>{
    const on=b.dataset.subtab===kind+':'+id;
    b.classList.toggle('on',on);b.setAttribute('aria-selected',on);
  });
  $$(`[data-subpanel^="${kind}:"]`).forEach(panel=>{panel.hidden=panel.dataset.subpanel!==kind+':'+id;});
  if(kind==='mp'&&id==='inbox')loadInbox();
  if(kind==='mp'&&id==='discuss')loadDiscussions();
  if(kind==='prof')loadProfileExtras();
  syncNotifBadge();
}
async function showSeller(username){
  if(!username)return;
  if($('#tab-marketplace')?.hidden)gotoTab('marketplace');
  switchSubTab('mp','listings');
  mp.sellerPanel=`<div class="listing sellerpage" style="margin:12px 0"><h4>${esc(t('seller_page'))}：${esc(username)}</h4>${skeletonHtml(2)}</div>`;
  renderMarketplace(true);
  const [page,ratings]=await Promise.allSettled([
    adminGet('user-page','username='+encodeURIComponent(username)),
    cachedGet('/api/admin-records?action=ratings&username='+encodeURIComponent(username))]);
  const j=page.status==='fulfilled'?page.value:{};
  const rj=ratings.status==='fulfilled'?ratings.value.json||{}:{};
  const sum=rj.summary||j.ratings?.summary||j.summary||{count:0,avg:null};
  const info=j.seller||v4.sellerInfo.get(username.toLowerCase());
  if(j.seller)v4.sellerInfo.set(username.toLowerCase(),j.seller);
  const listings=arrOf(j,['listings','items']);
  const reviews=(j.ratings?.recent||[]).length?j.ratings.recent:(rj.recent||[]);
  const stats=j.seller||j.stats||{};
  const following=v4.follows.has(username.toLowerCase());
  mp.sellerPanel=`<div class="listing sellerpage" style="margin:12px 0"><div class="sellercover"></div>
   <div class="lhead sellerhead"><span class="lavatar">${j.user?.avatar||j.avatar?`<img src="${esc(j.user?.avatar||j.avatar)}" alt="">`:''}</span>
    <div class="lheadmain"><h4>${esc(t('seller_page'))}：${esc(username)}</h4>
    <div class="sellerbadges" data-seller-info-for="${esc(username)}">${sellerBadgesHtml(info)}</div></div></div>
   ${j.configured===false&&rj.configured===false?notConfiguredHtml():''}
   <h5>${esc(t('seller_page_stats'))}</h5>
   <p class="small">${esc(tf('seller_listings',{n:stats.listingCount??info?.listingCount??listings.length}))}・${esc(tf('seller_trades',{n:stats.tradeCount??info?.tradeCount??sum.count??0}))}${(stats.avg??sum.avg)!=null?'・★ '+Number(stats.avg??sum.avg).toFixed(1):''}${(stats.positiveRate??info?.positiveRate)!=null?'・'+esc(tf('seller_positive',{n:Math.round(stats.positiveRate??info.positiveRate)})):''}</p>
   <h5>${esc(t('seller_page_ratings'))}</h5>
   ${reviews.length?foldList(reviews.map(r=>`<p class="small"><span class="stars">${'★'.repeat(Math.max(0,Math.min(5,Math.round(r.rating||0))))}</span> ${esc(r.comment||'')} <span class="muted">${esc(dateOnly(r.created_at))}</span></p>`))
     :emptyHtml('',t('mp_rep_none'))}
   <h5>${esc(t('seller_page_listings'))}</h5>
   ${listings.length?`<div class="listinggrid">${listings.map(listingCard).join('')}</div>`:emptyHtml('',t('mp_no_listings'))}
   <div class="controls">
    <button class="btn small" type="button" data-msg-seller="${esc(username)}">${esc(t('msg_seller'))}</button>
    <button class="btn ghost small" type="button" data-follow="${esc(username)}" aria-pressed="${following}">${esc(following?t('following'):t('follow_seller'))}</button>
    <button class="btn ghost small" type="button" id="sellerClose">${esc(t('mp_close'))}</button></div></div>`;
  renderMarketplace(true);
  const panel=$('#sellerPanel');
  if(panel){fillEstimates(panel);panel.scrollIntoView({behavior:'smooth',block:'start'});}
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
/* ---- v4 profile extras ---- */
async function loadProfileExtras(force){
  if(!authUser)return;
  const key=authUser.username.toLowerCase();
  if(v4.extrasLoadedFor===key&&!force)return;
  v4.extrasLoadedFor=key;
  const jobs={
    points:userApi('points'),notifications:userApi('notifications'),
    favorites:loadFavorites(true),follow:loadFollows(true),
    tickets:userApi('tickets'),pin:userApi('pin-status'),
    settings:fetchJson('/api/user-data'),
  };
  const settled=await Promise.allSettled(Object.values(jobs));
  const val=(i)=>settled[i].status==='fulfilled'?settled[i].value:null;
  v4.points=val(0);
  v4.notifications=val(1)?arrOf(val(1),['notifications','items']):(v4.notifications||[]);
  v4.tickets=val(4)?arrOf(val(4),['tickets','items']):[];
  const pin=val(5);v4.pinSet=pin?!!(pin.hasPin??pin.has_pin??pin.set):null;
  const all=val(6);
  const st=all?.json?.data?.settings;
  const payload=st?.payload||st||{};
  v4.settings={...(payload.values||payload)};
  if(v4.settings.discord_webhook==null)v4.settings.discord_webhook=v4.settings.discordWebhook||ls.getItem('rv_discord_webhook')||'';
  if(!v4.points&&v4.configured.points!==false)v4.extrasLoadedFor=null; /* 失敗下次進個人頁重試，不卡骨架 */
  syncNotifBadge();
  if(!$('#tab-profile')?.hidden)renderProfile();
}
function achievementsHtml(mine){
  const pts=v4.points||{};
  const streak=pts.checkin_streak??pts.streak??pts.checkinStreak??
    arrOf(pts,['events']).filter(ev=>String(ev.dedupe_key||'').startsWith('checkin:')).length;
  const defs=[
    ['ach_first_listing',(mine.listings||[]).length>0],
    ['ach_first_trade',(mine.trades||[]).length>0],
    ['ach_first_rating',(mine.trades||[]).some(x=>x.rating)],
    ['ach_checkin7',streak>=7||(pts.checkin_total??0)>=7],
    ['ach_fav10',v4.favorites.size>=10],
    ['ach_follow',v4.follows.size>0],
    ['ach_discuss',(v4.discussions||[]).some(p=>(p.author_username||'').toLowerCase()===(authUser?.username||'').toLowerCase())],
    ['ach_offer',(v4.offers||[]).length>0],
  ];
  return`<div class="achgrid">${defs.map(([k,on])=>
    `<div class="ach${on?' on':' locked'}" title="${esc(on?t(k):t(k)+'・'+t('ach_locked'))}"><span class="achicon" aria-hidden="true">${on?'<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8L12 3Z"/></svg>':'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8L12 3Z"/></svg>'}</span><span>${esc(t(k))}</span>${on?'':`<span class="small muted">${esc(t('ach_locked'))}</span>`}</div>`).join('')}</div>`;
}
function notificationsHtml(){
  const cloud=(v4.notifications||[]).map(n=>({...n,_cloud:true}));
  const all=[...cloud,...localNotifs()].sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
  const unread=unreadCount();
  return`<div class="card"><h3 style="margin-top:0">${esc(t('notif_title'))}${unread?` <span class="countbadge">${unread}</span>`:''}</h3>
   ${all.length?`<div class="notiflist">${foldList(all.slice(0,50).map(n=>{
      const read=n.read_at||n.is_read||n.read;
      return`<div class="notif${read?'':' unread'}"><b>${esc(n.title||'')}</b><p>${esc(n.body||'')}</p>
       <span class="small muted">${esc(relTime(n.created_at))}</span>
       ${n.link_tab?`<button class="btn ghost small" type="button" data-goto-tab="${esc(n.link_tab)}">${esc(t('ld_detail'))}</button>`:''}</div>`;}),10)}</div>
    <div class="controls"><button class="btn ghost small" type="button" id="notifReadAll">${esc(t('notif_read_all'))}</button></div>`
   :emptyHtml(t('notif_empty'),t('notif_next'))}</div>`;
}
function pointsHtml(){
  const p=v4.points;
  if(v4.configured.points===false)return`<div class="card"><h3 style="margin-top:0">${esc(t('points'))}</h3><p class="small muted stepnote">${esc(t('points_howto'))}</p>${notConfiguredHtml()}</div>`;
  if(!p)return`<div class="card"><h3 style="margin-top:0">${esc(t('points'))}</h3><p class="small muted stepnote">${esc(t('points_howto'))}</p>${skeletonHtml(2)}</div>`;
  const balance=p.points??p.balance??0;
  const checked=!!(p.checked_in_today??p.checkedInToday??p.checkin_done);
  let streak=p.checkin_streak??p.streak??p.checkinStreak;
  if(streak==null){
    const days=new Set(arrOf(p,['events']).map(ev=>String(ev.dedupe_key||'').match(/^checkin:(\d{4}-\d{2}-\d{2})$/)?.[1]).filter(Boolean));
    streak=0;const d=new Date(Date.now()+8*3600e3);
    if(!days.has(d.toISOString().slice(0,10)))d.setUTCDate(d.getUTCDate()-1);
    while(days.has(d.toISOString().slice(0,10))){streak++;d.setUTCDate(d.getUTCDate()-1);}
  }
  const events=arrOf(p,['events']);
  const today=new Date(Date.now()+8*3600e3).toISOString().slice(0,10);
  const taskLabels={valuation:rvLang==='en'?'Value an account today':'今日完成一次估價',
    share:rvLang==='en'?'Share a valuation today':'今日分享估價',
    listing:rvLang==='en'?'Post a listing today':'今日發布刊登'};
  const tasks=arrOf(p,['tasks','daily_tasks']).length?arrOf(p,['tasks','daily_tasks'])
    :['valuation','share','listing'].map(id=>({task:id,title:taskLabels[id],reward:5,
      done:events.some(ev=>ev.dedupe_key==='task:'+id+':'+today)}));
  const invite=p.invite_code||p.inviteCode||'';
  return`<div class="card"><h3 style="margin-top:0">${esc(t('points'))} <span class="badge good">${fmt(balance)}</span></h3><p class="small muted stepnote">${esc(t('points_howto'))}</p>
   <div class="controls">
    <button class="btn small" type="button" id="checkinBtn" ${checked?'disabled':''}>${esc(checked?t('checkin_done'):t('checkin'))}</button>
    ${streak?`<span class="small muted">${esc(tf('checkin_streak',{n:streak}))}</span>`:''}
   </div>
   ${tasks.length?`<h4>${esc(t('tasks'))}</h4>${tasks.map(x=>{
      const id=x.task||x.id||x.key||'';const done=!!(x.done??x.completed??x.claimed);
      return`<div class="offerrow"><span>${esc(x.title||x.label||id)}${x.reward!=null?` <span class="muted small">+${fmt(x.reward)}</span>`:''}</span>
       ${done?`<span class="badge good">${esc(t('task_done'))}</span>`:`<button class="btn ghost small" type="button" data-task="${esc(id)}">${esc(t('task_claim'))}</button>`}</div>`;}).join('')}`:''}
   ${invite?`<h4>${esc(t('invite_code'))}</h4><div class="controls"><input type="text" id="myInvite" readonly value="${esc(invite)}">
     <button class="btn ghost small" type="button" id="inviteCopy">${esc(t('invite_copy'))}</button></div>`:''}
   <h4>${esc(t('invite_redeem'))}</h4>
   <div class="controls"><input type="text" id="inviteInput" placeholder="${esc(t('invite_ph'))}" maxlength="40">
    <button class="btn small" type="button" id="inviteRedeem">${esc(t('invite_redeem'))}</button></div>
  </div>`;
}
function favoritesHtml(){
  const favs=[...v4.favorites.values()];
  if(!favs.length)return`<div class="card"><h3 style="margin-top:0">${esc(t('sub_favorites'))}</h3><div class="emptybox"><p>${esc(t('fav_empty'))}</p><button class="btn ghost small" type="button" data-goto-tab="marketplace">${esc(t('prof_goto_market'))}</button></div></div>`;
  return`<div class="card"><h3 style="margin-top:0">${esc(t('sub_favorites'))}（${favs.length}）</h3><p class="small muted stepnote">${esc(t('fav_lead'))}</p>
   <div class="listinggrid">${favs.map(f=>{
     const l=f.listing||{id:f.listing_id,title:f.title||('#'+f.listing_id),account_username:f.account_username,price_twd:f.price_twd,seller_username:f.seller_username,created_at:f.created_at};
     const now=Number(l.price_twd),was=Number(f.price_at_save);
     const note=now>0&&was>0&&now!==was?`<p class="small ${now<was?'ok':'err'}">${esc(tf(now<was?'fav_price_drop':'fav_price_up',{old:nt(was),now:nt(now)}))}</p>`:'';
     return`<div>${listingCard(l)}${note}</div>`;}).join('')}</div></div>`;
}
function settingsHtml(){
  const wh=v4.settings.discord_webhook||'';
  return`<div class="grid g2">
   <div class="card"><h3 style="margin-top:0">${esc(t('settings_title'))}</h3><p class="small muted stepnote">${esc(t('settings_lead'))}</p>
    <h4>${esc(t('pin_title'))}</h4><p class="small muted fieldhint">${esc(t('pin_howto'))}</p>
    <p class="small muted">${esc(v4.pinSet==null?t('loading'):v4.pinSet?t('pin_status_set'):t('pin_status_none'))}</p>
    <div class="formgrid">
     <div><label class="f" for="pinCurrent">${esc(t('pin_current'))}</label><input type="password" id="pinCurrent" inputmode="numeric" maxlength="8" autocomplete="off"></div>
     <div><label class="f" for="pinNew">${esc(t('pin_new'))}</label><input type="password" id="pinNew" inputmode="numeric" maxlength="8" autocomplete="new-password"></div>
    </div>
    <div class="controls"><button class="btn small" type="button" id="pinSetBtn">${esc(t('pin_set'))}</button></div>
    <h4>Discord</h4>
    <label class="f" for="discordWebhook">${esc(t('discord_wh'))}</label>
    <input type="text" id="discordWebhook" value="${esc(wh)}" placeholder="https://discord.com/api/webhooks/…" autocomplete="off">
    <p class="small muted">${esc(t('discord_wh_hint'))}</p>
    <div class="controls"><button class="btn small" type="button" id="discordSave">${esc(t('discord_save'))}</button>
     <button class="btn ghost small" type="button" id="discordTest">${esc(t('discord_test'))}</button></div>
   </div>
   <div class="card"><h3 style="margin-top:0">${esc(t('ticket_title'))}</h3><p class="small muted stepnote">${esc(t('ticket_lead'))}</p>
    <div class="formgrid">
     ${field('ticketSubject',t('ticket_subject'))}
     <div><label class="f" for="ticketCategory">${esc(t('ticket_category'))}</label>
      <select id="ticketCategory">${['general','trade','account','bug','other'].map(c=>`<option value="${c}">${esc(t('disc_'+c).startsWith('disc_')?c:t('disc_'+c))}</option>`).join('')}</select></div>
     ${textareaField('ticketBody',t('ticket_body'),2000)}
    </div>
    <div class="controls"><button class="btn small" type="button" id="ticketSubmit">${esc(t('ticket_submit'))}</button></div>
    <h4>${esc(t('my_tickets'))}</h4>
    ${v4.tickets==null?skeletonHtml(1):v4.tickets.length?foldList(v4.tickets.map(x=>
      `<div class="offerrow"><span><b>${esc(x.subject||'')}</b><div class="small muted">${esc(t('disc_'+x.category)||x.category||'')}・${esc(relTime(x.created_at))}</div></span>
       <span class="badge">${esc(t('ticket_status'))}：${esc(reportStatusText(x.status==='open'?'pending':x.status))}</span></div>`))
      :emptyHtml('',t('ticket_empty'))}
   </div>
  </div>`;
}
function profPanel(id,html){
  return`<div class="subpanel" data-subpanel="prof:${id}" ${v4.profSub===id?'':'hidden'}>${html}</div>`;
}
function renderProfile(){
  const el=$('#profileRoot');if(!el)return;
  if(!authUser){
    el.innerHTML=pageHeadHtml(t('prof_title'),t('prof_lead'),t('prof_need_login'),
     `<div class="controls"><button class="btn" type="button" data-verify>${esc(t('mp_verify'))}</button></div>`)
     +(localNotifs().length?notificationsHtml():'');
    bindProfile();return;
  }
  const watch=watchlist(),snaps=snapshots();
  const hist=(typeof myHistory!=='undefined'&&Array.isArray(myHistory)&&myHistory.length)?myHistory:null;
  const mine=mineData||{listings:[],wants:[],trades:[],myReports:[]};
  const head=`<div class="card"><div class="profilehead">
    ${authUser.avatar?`<img src="${esc(authUser.avatar)}" alt="">`:''}
    <div><h2 style="margin:0">${esc(authUser.username)} <span class="badge good">${esc(t('prof_verified'))}</span></h2>
    <p class="muted" style="margin:4px 0 0">${esc(t('prof_title'))}・${esc(t('prof_lead'))}</p></div></div>
   <div class="statgrid">
    <div class="idxcard"><div class="ilabel">${esc(t('prof_my_listings'))}</div><div class="ivalue">${mineConfigured?(mine.listings||[]).length:'—'}</div></div>
    <div class="idxcard"><div class="ilabel">${esc(t('points'))}</div><div class="ivalue">${v4.points?fmt(v4.points.points??v4.points.balance??0):'—'}</div></div>
    <div class="idxcard"><div class="ilabel">${esc(t('sub_favorites'))}</div><div class="ivalue">${v4.favorites.size}</div></div>
    <div class="idxcard"><div class="ilabel">${esc(t('prof_watch'))}</div><div class="ivalue">${watch.length}</div></div>
   </div>
   ${mineConfigured?'':`<p class="small muted" style="margin-top:14px">${esc(t('prof_mine_soon'))}</p>`}
   ${subTabsHtml('prof',[['overview',t('sub_overview'),'data-notif-count'],['mine',t('sub_mine')],['favorites',t('sub_favorites')],['settings',t('sub_settings')]],v4.profSub)}
   <p class="small muted stepnote">${esc(t('prof_howto'))}</p>
   <details class="guide"><summary>${esc(t('prof_guide_t'))}</summary><div class="small"><p>${esc(t('prof_guide'))}</p></div></details></div>`;
  const overview=`${pointsHtml()}
   <div class="card"><h3 style="margin-top:0">${esc(t('achievements'))}</h3><p class="small muted stepnote">${esc(t('ach_lead'))}</p>${achievementsHtml(mine)}</div>
   ${notificationsHtml()}
   <div class="grid g2">
    <div class="card"><h3 style="margin-top:0">${esc(t('prof_watch'))}</h3>
     ${watch.length?foldTable([t('col_account'),t('prof_last_price'),t('col_time')],
       watch.map(w=>`<tr><td>${esc(w.username)}</td><td class="num">${w.lastNT?nt(w.lastNT):'—'}</td><td>${esc(dateOnly(w.at))}</td></tr>`))
       :`<div class="emptybox"><p>${esc(t('prof_empty_watch'))}</p><button class="btn ghost small" type="button" data-goto-tab="tools">${esc(t('prof_goto_tools'))}</button></div>`}</div>
    <div class="card"><h3 style="margin-top:0">${esc(t('prof_history'))}</h3>
     ${hist?foldTable([t('col_time'),t('col_account'),t('col_price')],
         hist.slice(0,30).map(h=>`<tr><td>${esc(String(h.created_at||'').slice(0,16).replace('T',' '))}</td><td>${esc(h.username)}</td><td class="num">${h.success===false?'—':nt(h.estimate_twd)}</td></tr>`),10)
       :snaps.length?foldTable([t('col_time'),t('col_account'),t('col_price')],
         snaps.slice(0,30).map(s=>`<tr><td>${esc(String(s.at||'').slice(0,16).replace('T',' '))}</td><td>${esc(s.username)}</td><td class="num">${nt(s.marketNT)}</td></tr>`),10)
       :emptyHtml('',t('prof_no_history'),`<button class="btn ghost small" type="button" data-goto-tab="single">${esc(t('tab_single'))}</button>`)}
     <p class="small muted">${esc(t('prof_snapshots'))}：${snaps.length}</p></div>
   </div>`;
  const myListings=(mine.listings||[]);
  const minePanel=`<div class="card"><h3 style="margin-top:0">${esc(t('prof_my_listings'))}（${myListings.length}）</h3><p class="small muted stepnote">${esc(t('mine_lead'))}</p>
    ${myListings.length?`<p class="small muted">${esc(t('batch_hint'))}</p><div class="controls batchbar">
      <label class="checkitem"><input type="checkbox" id="batchAll"> ${esc(t('select_all'))}</label>
      <button class="btn ghost small" type="button" data-batch="delete">${esc(t('batch_delete'))}</button>
      <button class="btn ghost small" type="button" data-batch="renew">${esc(t('batch_renew'))}</button>
      <button class="btn ghost small" type="button" data-batch="promote">${esc(t('batch_promote'))}</button></div>
     <div class="listinggrid" style="grid-template-columns:1fr">${myListings.map(l=>
       `<div class="myrow"><label class="checkitem batchcheck"><input type="checkbox" data-batch-id="${esc(l.id)}" aria-label="select"></label>
        <div class="myrowmain">${listingCard(l)}
        <div class="controls">
         <button class="btn ghost small" type="button" data-renew="${esc(l.id)}">${esc(t('renew'))}</button>
         <button class="btn ghost small" type="button" data-promote="${esc(l.id)}">${esc(t('promote'))}</button>
         <button class="btn ghost small" type="button" data-del-listing="${esc(l.id)}">${esc(t('prof_delete'))}</button>
        </div></div></div>`).join('')}</div>`
     :`<div class="emptybox"><p>${esc(t('prof_empty_listings'))}</p><button class="btn ghost small" type="button" data-goto-tab="marketplace">${esc(t('prof_goto_market'))}</button></div>`}
    <h3>${esc(t('prof_my_wants'))}（${(mine.wants||[]).length}）</h3>
    ${(mine.wants||[]).length?(mine.wants).map(w=>wantCard(w)+`<div class="controls"><button class="btn ghost small" type="button" data-del-want="${esc(w.id)}">${esc(t('prof_delete'))}</button></div>`).join(''):`<div class="emptybox"><p>${esc(t('prof_empty_wants'))}</p><button class="btn ghost small" type="button" data-goto-tab="marketplace">${esc(t('prof_goto_market'))}</button></div>`}
    <h3>${esc(t('prof_my_trades'))}（${(mine.trades||[]).length}）</h3>
    ${(mine.trades||[]).length?foldTable([t('col_time'),t('f_counterparty'),t('f_trade_price'),t('f_rating')],
      mine.trades.map(tr=>`<tr><td>${esc(dateOnly(tr.created_at))}</td><td>${esc(tr.counterparty_username||'')}</td><td class="num">${nt(tr.price_twd)}</td><td><span class="stars">${'★'.repeat(Math.max(0,Math.min(5,Math.round(tr.rating||0))))}</span> ${esc(tr.comment||'')}</td></tr>`),10)
      :emptyHtml('',t('no_data'),`<button class="btn ghost small" type="button" data-subtab-go="mp:post">${esc(t('mp_trade'))}</button>`)}
    ${(mine.myReports||[]).length?`<h3>${esc(t('my_reports'))}（${mine.myReports.length}）</h3>${foldTable([t('col_time'),t('report_reason'),t('report_status')],
      mine.myReports.map(r=>`<tr><td>${esc(dateOnly(r.created_at))}</td><td>${esc(t('report_'+r.reason)||r.reason||'')}</td><td>${esc(reportStatusText(r.status))}</td></tr>`),10)}`:''}
   </div>`;
  el.innerHTML=head
    +profPanel('overview',overview)
    +profPanel('mine',minePanel)
    +profPanel('favorites',favoritesHtml())
    +profPanel('settings',settingsHtml());
  bindProfile();
  fillEstimates(el);
  syncNotifBadge();
}
function bindProfile(){
  const on=(id,fn)=>{const e=$(id);if(e)e.onclick=fn;};
  const del=async(action,id)=>{
    if(!await confirmModal(t('prof_delete'),{desc:t('prof_del_confirm')+' 刪除後買家就看不到這筆，無法復原。',confirmText:t('modal_delete'),cancelText:t('modal_cancel'),danger:true}))return;
    try{
      await withPin(async pin=>{
        const res=await fetchJson(`/api/user-data?action=${action}&id=${encodeURIComponent(id)}${pin?'&pin='+encodeURIComponent(pin):''}`,{method:'DELETE'});
        if(!res.ok){const e=new Error(res.json?.error||('HTTP '+res.status));e.needPin=!!(res.json?.needPin||res.json?.need_pin);throw e;}
        return res.json;
      });
      clearCache(action==='listing'?'listings':'wants');mp.loaded=false;
      await loadMine();renderProfile();toast(t('prof_delete')+' ✓');
    }catch(e){toast(e.message,'err');}
  };
  $$('#profileRoot [data-del-listing]').forEach(b=>b.onclick=()=>del('listing',b.dataset.delListing));
  $$('#profileRoot [data-del-want]').forEach(b=>b.onclick=()=>del('want',b.dataset.delWant));
  const renewPromote=async(action,id)=>{
    try{
      await withPin(pin=>userApi(action,pin?{id,pin}:{id}));
      clearCache('listings');mp.loaded=false;await loadMine();renderProfile();toast(t(action==='listing-renew'?'renew':'promote')+' ✓');
    }catch(e){toast(e.message,'err');}
  };
  $$('#profileRoot [data-renew]').forEach(b=>b.onclick=()=>renewPromote('listing-renew',b.dataset.renew));
  $$('#profileRoot [data-promote]').forEach(b=>b.onclick=()=>renewPromote('listing-promote',b.dataset.promote));
  const batchAll=$('#batchAll');
  if(batchAll)batchAll.onchange=()=>$$('#profileRoot [data-batch-id]').forEach(c=>{c.checked=batchAll.checked;});
  $$('#profileRoot [data-batch]').forEach(b=>b.onclick=async()=>{
    const ids=$$('#profileRoot [data-batch-id]').filter(c=>c.checked).map(c=>c.dataset.batchId);
    if(!ids.length){toast(t('batch_hint'),'err');return;}
    if(b.dataset.batch==='delete'&&!await confirmModal(t('prof_delete'),{desc:t('prof_del_confirm'),confirmText:t('modal_delete'),cancelText:t('modal_cancel'),danger:true}))return;
    b.disabled=true;
    let ok=0;
    for(const id of ids){
      try{
        if(b.dataset.batch==='delete'){
          await withPin(async pin=>{
            const res=await fetchJson(`/api/user-data?action=listing&id=${encodeURIComponent(id)}${pin?'&pin='+encodeURIComponent(pin):''}`,{method:'DELETE'});
            if(!res.ok){const e=new Error(res.json?.error||('HTTP '+res.status));e.needPin=!!(res.json?.needPin||res.json?.need_pin);throw e;}
          });
        }else{
          await withPin(pin=>userApi(b.dataset.batch==='renew'?'listing-renew':'listing-promote',pin?{id,pin}:{id}));
        }
        ok++;
      }catch(e){toast(e.message,'err');break;}
    }
    clearCache('listings');mp.loaded=false;await loadMine();renderProfile();
    if(ok)toast(ok+' ✓');
  });
  on('#checkinBtn',async e=>{
    const btn=e.currentTarget;if(btn.disabled)return;btn.disabled=true;
    try{const j=await userApi('checkin',{});toast(t('checkin_ok')+(j.points_awarded||j.awarded?' +'+(j.points_awarded||j.awarded):''));
      v4.extrasLoadedFor=null;await loadProfileExtras(true);}
    catch(e){toast(e.message+' '+t('err_next'),'err');if(document.contains(btn))btn.disabled=false;}
  });
  $$('#profileRoot [data-task]').forEach(b=>b.onclick=async()=>{
    if(b.disabled||!b.dataset.task)return;b.disabled=true;
    try{await userApi('task',{task:b.dataset.task});toast(t('task_done')+' ✓');v4.extrasLoadedFor=null;await loadProfileExtras(true);}
    catch(e){toast(e.message+' '+t('err_next'),'err');if(document.contains(b))b.disabled=false;}
  });
  on('#inviteCopy',()=>copyText($('#myInvite')?.value||''));
  on('#inviteRedeem',async e=>{
    const code=$('#inviteInput')?.value.trim();
    if(!code){toast('先貼上朋友給你的邀請碼，再按兌換。','err');$('#inviteInput')?.focus();return;}
    const btn=e.currentTarget;if(btn.disabled)return;btn.disabled=true;
    try{await userApi('invite-redeem',{code});toast(t('invite_ok'));v4.extrasLoadedFor=null;await loadProfileExtras(true);}
    catch(err){toast(err.message+' 請確認邀請碼沒有打錯、沒有用過。','err');if(document.contains(btn))btn.disabled=false;}
  });
  on('#notifReadAll',async e=>{
    const btn=e.currentTarget;if(btn.disabled)return;btn.disabled=true;
    localNotifs().forEach(n=>{n.read=true;});saveLocalNotifs();
    if(authUser){
      try{await userApi('notifications-read',{all:true});
        v4.notifications=(v4.notifications||[]).map(n=>({...n,read_at:n.read_at||new Date().toISOString()}));}
      catch{toast('雲端通知標記失敗，重新整理後可能還會顯示未讀，請稍後再試。','err');}
    }
    syncNotifBadge();renderProfile();
  });
  on('#pinSetBtn',async()=>{
    const pin=$('#pinNew')?.value.trim(),current_pin=$('#pinCurrent')?.value.trim();
    if(!/^\d{4,8}$/.test(pin||'')){toast(t('pin_new'),'err');return;}
    try{await userApi('pin-set',{pin,current_pin:current_pin||undefined});toast(t('pin_ok'));v4.pinSet=true;renderProfile();}
    catch(e){toast(e.message,'err');}
  });
  on('#discordSave',async()=>{
    const url=$('#discordWebhook')?.value.trim()||'';
    if(url&&!/^https:\/\/(discord\.com|discordapp\.com)\/api\/webhooks\//.test(url)){toast(t('discord_wh'),'err');return;}
    try{
      ls.setItem('rv_discord_webhook',url);
      ls.setItem('rv_settings_updated_at',new Date().toISOString());
      const res=await fetchJson('/api/user-data',{method:'PUT',headers:{'content-type':'application/json'},
        body:JSON.stringify({kind:'settings',payload:{values:{...v4.settings,discord_webhook:url},updatedAt:new Date().toISOString()}})});
      if(!res.ok)throw new Error(res.json?.error||('HTTP '+res.status));
      v4.settings.discord_webhook=url;toast(t('discord_ok'));
    }catch(e){toast(e.message,'err');}
  });
  on('#discordTest',async()=>{
    try{await userApi('discord-test',{});toast(t('discord_test_ok'));}
    catch(e){toast(e.message,'err');}
  });
  on('#ticketSubmit',async()=>{
    const subject=$('#ticketSubject')?.value.trim(),body=$('#ticketBody')?.value.trim(),category=$('#ticketCategory')?.value;
    if(!subject||!body){toast(t('mp_required'),'err');return;}
    try{await userApi('ticket',{subject,body,category});toast(t('ticket_ok'));v4.extrasLoadedFor=null;await loadProfileExtras(true);}
    catch(e){toast(e.message,'err');}
  });
}
async function loadProfile(){
  renderProfile();
  if(authUser){await Promise.allSettled([loadMine(),loadProfileExtras()]);renderProfile();}
}
/* ---- more tools: compare / W-F-L / name value / acquisition ---- */
async function compareAccounts(){
  const a=normalizeUsername($('#cmpA').value),b=normalizeUsername($('#cmpB').value),el=$('#cmpResult');
  if(!a||!b){toast('請輸入兩個要比較的 username，再按開始比較。','err');return;}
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
  const el=$('#wflResult');if(!el)return;
  if(!$('#wflMine')?.value.trim()&&!$('#wflTheirs')?.value.trim()){
    el.innerHTML='<div class="emptybox"><b>先填兩邊的物品</b><p>左邊填你給出的、右邊填對方給出的，一行一件：可以填 asset ID，或「名稱:價格」，例 Dominus Empyreus:900000。填好再按計算。</p></div>';return;}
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
  if(!names.length){el.innerHTML='<div class="emptybox"><b>先輸入名字</b><p>一行一個名字，例 CoolName，再按開始檢查。一次最多 25 個。</p></div>';return;}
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
  const el=$('#acqResult'),text=$('#acqInput')?.value||'';
  if(!text.trim()){if(el)el.innerHTML='<div class="emptybox"><b>先貼上刊登文字</b><p>把賣家的刊登整段貼進來（最好有 username 和售價），再按開始評估。沒有 username 只能粗估。</p></div>';return;}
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
    catch{await copyFallbackModal(t('copy_fail'),script,{confirmText:t('modal_copy'),cancelText:t('modal_cancel'),copiedText:t('modal_copied'),copyHint:t('modal_copy_hint')});}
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
  }catch{await copyFallbackModal(t('copy_fail'),text,{confirmText:t('modal_copy'),cancelText:t('modal_cancel'),copiedText:t('modal_copied'),copyHint:t('modal_copy_hint')});}
}
/* ---- v4 global actions ---- */
async function loadSimilarAndOffers(detailEl){
  const sim=detailEl.querySelector('[data-similar-for]');
  if(sim&&!sim.dataset.loaded){
    sim.dataset.loaded='1';
    sim.innerHTML=`<h5>${esc(t('similar_t'))}</h5>${skeletonHtml(1)}`;
    try{
      const est=sim.dataset.similarEst;
      const j=await adminGet('similar',est?'estimate='+encodeURIComponent(est):'');
      const items=j.configured===false?[]:[...arrOf(j,['trades']),...arrOf(j,['soldListings']),...arrOf(j,['similar','items'])];
      sim.innerHTML=`<h5>${esc(t('similar_t'))}</h5>`+(items.length
        ?table([t('col_account'),t('f_trade_price'),t('col_time')],items.slice(0,5).map(x=>`<tr><td>${esc(x.account_username||x.counterparty_username||x.username||x.title||'—')}</td><td class="num">${nt(x.price_twd??x.price??x.sold_price_twd)}</td><td>${esc(dateOnly(x.created_at||x.sold_at))}</td></tr>`))
        :`<p class="small muted">${esc(t('similar_none'))}</p>`);
    }catch{sim.innerHTML=`<h5>${esc(t('similar_t'))}</h5><p class="small muted">${esc(t('similar_none'))}</p>`;}
  }
  const off=detailEl.querySelector('[data-offers-for]');
  const card=detailEl.closest('[data-listing-card]');
  const listing=card?findListing(card.dataset.listingCard):null;
  if(off&&listing&&isAuction(listing)&&!off.dataset.loaded){
    off.dataset.loaded='1';
    try{
      if(!mp.inboxLoaded&&authUser)await loadInbox();
      const bids=(v4.offers||[]).filter(o=>String(o.listing_id)===String(listing.id));
      const top=bids.reduce((m,o)=>Math.max(m,Number(o.amount_twd??o.amount)||0),0);
      off.innerHTML=`<p class="small">${esc(t('highest_bid'))}：<b>${top?nt(top):esc(t('no_bids'))}</b></p>`;
      const slot=card.querySelector('[data-highest-bid]');
      if(slot)slot.textContent=top?t('highest_bid')+' '+nt(top):t('no_bids');
    }catch{off.innerHTML='';}
  }
}
document.addEventListener('toggle',e=>{
  const d=e.target.closest?.('[data-detail-for]');
  if(d&&d.open)loadSimilarAndOffers(d);
},true);
document.addEventListener('click',async e=>{
  const sub=e.target.closest('[data-subtab]');
  if(sub){const[kind,id]=sub.dataset.subtab.split(':');switchSubTab(kind,id);return;}
  const subGo=e.target.closest('[data-subtab-go]');
  if(subGo){const[kind,id]=subGo.dataset.subtabGo.split(':');
    /* 空狀態下一步可能在別的主分頁（如個人頁→市集發布）：先切主分頁再切子分頁 */
    if(kind==='mp'&&$('#tab-marketplace')?.hidden)gotoTab('marketplace');
    if(kind==='prof'&&$('#tab-profile')?.hidden)gotoTab('profile');
    switchSubTab(kind,id);return;}
  const fav=e.target.closest('[data-fav]');
  if(fav){
    if(needLogin())return;
    const id=fav.dataset.fav,on=v4.favorites.has(String(id));
    fav.disabled=true;
    try{
      if(on){await userApi('favorite',null,'DELETE','id='+encodeURIComponent(id));v4.favorites.delete(String(id));}
      else{const j=await userApi('favorite',{listing_id:id});
        v4.favorites.set(String(id),j.favorite||{listing_id:id,listing:findListing(id),price_at_save:findListing(id)?.price_twd});}
      toast((on?t('fav_remove'):t('fav_add'))+' ✓');
      const sy=window.scrollY;
      if(mp.loaded&&!$('#tab-marketplace').hidden)renderMarketplace(true);
      if(!$('#tab-profile').hidden)renderProfile();
      renderDashboard();window.scrollTo(0,sy);
    }catch(err){toast(err.message,'err');fav.disabled=false;}
    return;
  }
  const rep=e.target.closest('[data-report-submit]');
  if(rep){
    if(needLogin())return;
    const id=rep.dataset.reportSubmit;
    const reason=$('#rep-reason-'+cssEsc(id))?.value||'other';
    const detail=$('#rep-detail-'+cssEsc(id))?.value.trim()||'';
    rep.disabled=true;
    try{await userApi('report',{listing_id:id,reason,detail});toast(t('report_ok'));}
    catch(err){toast(err.message,'err');}
    finally{rep.disabled=false;}
    return;
  }
  const msgBtn=e.target.closest('[data-msg-seller]');
  if(msgBtn){
    if(needLogin())return;
    await openChat(msgBtn.dataset.msgSeller,msgBtn.dataset.msgListing||null);
    return;
  }
  const fol=e.target.closest('[data-follow]');
  if(fol){
    if(needLogin())return;
    const seller=fol.dataset.follow,on=v4.follows.has(seller.toLowerCase());
    fol.disabled=true;
    try{
      if(on){await userApi('follow',null,'DELETE','seller='+encodeURIComponent(seller));v4.follows.delete(seller.toLowerCase());}
      else{await userApi('follow',{seller_username:seller});v4.follows.add(seller.toLowerCase());}
      toast((on?t('unfollow'):t('following'))+' ✓');
      const sy=window.scrollY;
      if(mp.loaded&&!$('#tab-marketplace').hidden)renderMarketplace(true);
      if(!$('#tab-profile').hidden)renderProfile();
      window.scrollTo(0,sy);
    }catch(err){toast(err.message,'err');fol.disabled=false;}
    return;
  }
  const offerBtn=e.target.closest('[data-offer-submit]');
  if(offerBtn){
    if(needLogin())return;
    const id=offerBtn.dataset.offerSubmit;
    const amount=Number($('#offer-'+cssEsc(id))?.value);
    if(!(fin(amount)&&amount>0)){toast('先填出價金額（台幣），例：2500，再按出價。','err');$('#offer-'+cssEsc(id))?.focus();return;}
    offerBtn.disabled=true;
    try{
      await userApi('offer',{listing_id:id,amount,kind:offerBtn.dataset.offerKind||'offer'});
      toast(offerBtn.dataset.offerKind==='bid'?t('bid_ok'):t('offer_ok'));
      mp.inboxLoaded=false;
    }catch(err){toast(err.message,'err');}
    finally{offerBtn.disabled=false;}
    return;
  }
  const respond=e.target.closest('[data-offer-respond]');
  if(respond){
    const id=respond.dataset.offerId,decision=respond.dataset.offerRespond;
    const counter=decision==='counter'?Number($('#counter-'+cssEsc(id))?.value):null;
    if(decision==='counter'&&!(fin(counter)&&counter>0)){toast('先填還價金額（台幣），再按還價。','err');return;}
    respond.disabled=true;
    try{
      await userApi('offer-respond',{id,decision,counter_amount:counter||undefined});
      toast(t('offer_respond_ok'));mp.inboxLoaded=false;await loadInbox(true);
    }catch(err){toast(err.message,'err');respond.disabled=false;}
    return;
  }
  const conv=e.target.closest('[data-conv]');
  if(conv){v4.msgPeer=conv.dataset.conv;v4.msgDraft='';
    const r=$('#inboxRoot');if(r){r.innerHTML=inboxHtml();bindChat();}
    await markChatRead();
    const r2=$('#inboxRoot');if(r2){r2.innerHTML=inboxHtml();bindChat();}
    return;}
  if(e.target.closest('[data-chat-back]')){v4.msgPeer=null;const r=$('#inboxRoot');if(r){r.innerHTML=inboxHtml();bindChat();}return;}
  const quick=e.target.closest('[data-quick-msg]');
  if(quick){const ta=$('#msgReply');if(ta){ta.value=quick.dataset.quickMsg;ta.dispatchEvent(new Event('input'));ta.focus();}return;}
  const chatListing=e.target.closest('[data-chat-listing]');
  if(chatListing){v4.highlightListing=chatListing.dataset.chatListing;switchSubTab('mp','listings');return;}
  if(e.target.closest('[data-chat-report]')){
    const lid=v4.msgListingId||(v4.messages||[]).filter(m=>msgPeerOf(m)===v4.msgPeer&&m.listing_id).pop()?.listing_id;
    if(!lid){toast(t('chat_report_nolisting'),'err');return;}
    if(await confirmModal(t('report'),{desc:t('chat_report_desc'),confirmText:t('report'),cancelText:t('modal_cancel'),danger:true})){
      try{await userApi('report',{listing_id:lid,reason:'other',detail:'chat:'+v4.msgPeer});toast(t('report_ok'));}
      catch(err){toast(err.message,'err');}
    }
    return;
  }
  if(e.target.closest('[data-msg-retry]')){
    const failed=(v4.messages||[]).find(m=>m._failed);
    if(failed){v4.messages=v4.messages.filter(m=>m!==failed);v4.msgDraft=failed.body;
      const r=$('#inboxRoot');if(r){r.innerHTML=inboxHtml();bindChat();}
      $('#inboxRoot [data-msg-send]')?.click();}
    return;
  }
  const send=e.target.closest('[data-msg-send]');
  if(send){
    const body=$('#msgReply')?.value.trim();if(!body)return;
    send.disabled=true;
    const temp={id:'tmp-'+Date.now(),sender_username:authUser.username,recipient_username:send.dataset.msgSend,body,listing_id:v4.msgListingId||null,created_at:new Date().toISOString(),is_read:false};
    v4.messages=[...(v4.messages||[]),temp];v4.msgDraft='';
    const r=$('#inboxRoot');if(r){r.innerHTML=inboxHtml();bindChat();}
    try{await userApi('message',{recipient_username:send.dataset.msgSend,body,listing_id:v4.msgListingId||null});
      mp.inboxLoaded=false;await loadInbox(true);}
    catch(err){temp._failed=true;const r2=$('#inboxRoot');if(r2){r2.innerHTML=inboxHtml();bindChat();}toast(err.message,'err');}
    return;
  }
  const discCat=e.target.closest('[data-disc-cat]');
  if(discCat){v4.discCat=discCat.dataset.discCat;
    const r=$('#discussRoot');if(r){r.innerHTML=discussHtml();bindDiscuss();}return;}
  const discOpen=e.target.closest('[data-disc-open]');
  if(discOpen){openDiscussion(discOpen.dataset.discOpen);return;}
  const discReply=e.target.closest('[data-disc-reply]');
  if(discReply){
    if(needLogin())return;
    const id=discReply.dataset.discReply;
    const body=$('#discReply-'+cssEsc(id))?.value.trim();
    if(!body){toast(t('disc_reply_ph'),'err');$('#discReply-'+cssEsc(id))?.focus();return;}
    discReply.disabled=true;
    try{await userApi('discussion-reply',{post_id:id,body});toast(t('disc_reply_ok'));
      const post=(v4.discussions||[]).find(p=>String(p.id)===String(id));
      if(post)post._replies=null;
      v4.discOpen=null;await openDiscussion(id);}
    catch(err){toast(err.message,'err');discReply.disabled=false;}
    return;
  }
});
/* SEO share deep link: ?listing=id opens marketplace and expands it.
   Note: this is client-side only — crawlers that don't run JS will see
   the generic og tags from index.html; true per-listing OG needs SSR. */
let listingParamHandled=false;
async function maybeOpenListingParam(){
  if(listingParamHandled)return;
  const id=new URLSearchParams(location.search).get('listing');
  if(!id)return;
  listingParamHandled=true;v4.highlightListing=id;
  gotoTab('marketplace');switchSubTab('mp','listings');
  await loadMarketplace(false);
  let card=document.querySelector(`[data-listing-card="${cssEsc(id)}"]`);
  if(!card){
    /* not in current page of listings: fetch unfiltered once */
    try{mp.q='';mp.minPrice='';mp.maxPrice='';mp.type='';await loadListings();renderMarketplace(true);}catch{}
    card=document.querySelector(`[data-listing-card="${cssEsc(id)}"]`);
  }
  const listing=findListing(id);
  if(listing){
    document.title=(listing.title||listing.account_username||'')+'・'+nt(listing.price_twd)+' | Roblox 帳號一鍵估價';
    const setMeta=(sel,val)=>{const m=document.querySelector(sel);if(m)m.setAttribute('content',val);};
    setMeta('meta[property="og:title"]',document.title);
    setMeta('meta[property="og:description"]',(listing.description||'').slice(0,180)||document.title);
    setMeta('meta[property="og:url"]',location.href);
  }
  if(card){
    card.classList.add('highlight');
    const det=card.querySelector('[data-detail-for]');if(det)det.open=true;
    card.scrollIntoView({behavior:'smooth',block:'center'});
  }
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
    if(est?.ok)lines.push('本站估價：'+nt(est.estimateTwd));
    if(est?.highlights?.headless)lines.push('含 Headless Horseman');
    if(est?.highlights?.korblox)lines.push('含 Korblox Deathspeaker');
    if(est?.highlights?.totalRap)lines.push('收藏品總 RAP：'+fmt(est.highlights.totalRap));
    if(d.seller)lines.push('賣家：'+d.seller);
    if(d.contact)lines.push('聯絡方式：'+d.contact);
    if(d.desc)lines.push(d.desc);
    lines.push(d.id?site+'?listing='+encodeURIComponent(d.id):site);
    const text=lines.join('\n');
    if(lc.hasAttribute('data-listing-share')&&navigator.share){navigator.share({title:d.title||d.acc,text,url:d.url||undefined}).catch(()=>{});}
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
if(langSel&&!langSel.querySelector('option[value="zh-CN"]')){
  langSel.insertAdjacentHTML('beforeend','<option value="zh-CN">简体中文</option><option value="ja">日本語</option>');
  langSel.value=rvLang;
}
if(langSel)langSel.onchange=()=>{
  rvLang=['en','zh-CN','ja'].includes(langSel.value)?langSel.value:'zh';
  ls.setItem('rv_lang',rvLang);
  applyI18n();syncBottomNav();renderDashboard();renderToolHist();
  if(marketLoaded)renderMarket();
  if(mp.loaded)renderMarketplace(true);
  if(!$('#tab-profile').hidden)renderProfile();
};
/* ---- tool UX: remember inputs, examples, Enter, history ---- */
const TOOL_INPUT_IDS=['safetyInput','watchInput','cmpA','cmpB','wflMine','wflTheirs','nvInput','acqInput','batchInput','username'];
function saveToolInputs(){
  const vals={};for(const id of TOOL_INPUT_IDS){const e=document.getElementById(id);if(e)vals[id]=e.value;}
  try{ls.setItem('rv_tool_inputs',JSON.stringify(vals));}catch{}
}
function restoreToolInputs(){
  const vals=safeObj('rv_tool_inputs');
  for(const id of TOOL_INPUT_IDS){const e=document.getElementById(id);if(e&&vals[id]!=null&&!e.value)e.value=String(vals[id]);}
}
function toolHist(){const h=safeObj('rv_tool_hist');for(const k of Object.keys(h))if(!Array.isArray(h[k]))delete h[k];return h;}
function pushToolHist(tool,label,vals){
  const h=toolHist();h[tool]=[{label:String(label||''),vals:(vals&&typeof vals==='object')?vals:{},at:Date.now()},...(h[tool]||[]).filter(x=>x&&typeof x==='object')].slice(0,5);
  try{ls.setItem('rv_tool_hist',JSON.stringify(h));}catch{}
  renderToolHist();
}
function renderToolHist(){
  const h=toolHist();
  $$('[data-hist]').forEach(box=>{
    const items=(h[box.dataset.hist]||[]).filter(x=>x&&typeof x==='object');
    box.innerHTML=items.length?`<span class="small muted">${esc(t('hist_recent'))}：</span>`+items.map((x,i)=>`<button class="btn ghost small" type="button" data-hist-i="${i}">${esc(x.label)}</button>`).join('')+`<button class="btn ghost small" type="button" data-hist-clear>${esc(t('hist_clear'))}</button>`:'';
    box.querySelectorAll('[data-hist-i]').forEach(b=>b.onclick=()=>{
      const vals=items[+b.dataset.histI]?.vals||{};
      for(const[id,v]of Object.entries(vals)){const e=document.getElementById(id);if(e)e.value=String(v??'');}
      saveToolInputs();toast(t('hist_recent')+' ✓');
    });
    const c=box.querySelector('[data-hist-clear]');if(c)c.onclick=()=>{const hh=toolHist();delete hh[box.dataset.hist];try{ls.setItem('rv_tool_hist',JSON.stringify(hh));}catch{}renderToolHist();};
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
const bindTool=(id,fn)=>{const e=$(id);if(e)e.onclick=async()=>{if(e.disabled)return;e.disabled=true;try{await fn();}catch(err){toast((err&&err.message)||t('load_fail'),'err');}finally{if(document.contains(e))e.disabled=false;}};};
bindTool('#cmpGo',compareAccounts);
bindTool('#wflGo',calcWfl);
bindTool('#nvGo',checkNames);
bindTool('#acqGo',acquireEval);
/* auth state changes (verify / logout) refresh visible platform tabs */
const authArea=$('#authArea');
if(authArea&&window.MutationObserver){
  let authObsTimer=null,lastAuthKey=null;
  new MutationObserver(()=>{
    const key=authUser?authUser.username:'';
    if(key===lastAuthKey)return;lastAuthKey=key;
    clearTimeout(authObsTimer);
    authObsTimer=setTimeout(()=>{
      v4.extrasLoadedFor=null;v4.favLoaded=false;v4.followLoaded=false;mp.inboxLoaded=false;
      if(!authUser){v4.favorites=new Map();v4.follows=new Set();v4.messages=null;v4.offers=null;v4.points=null;}
      loadFavorites(true);loadFollows(true);loadNotifications();
      if(!$('#tab-profile')?.hidden)loadProfile();
      if(mp.loaded&&!$('#tab-marketplace')?.hidden)renderMarketplace(true);
    },150);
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
  t,applyI18n,notify:platformNotify,
  openListing(id){listingParamHandled=false;const u=new URL(location.href);u.searchParams.set('listing',id);history.replaceState(null,'',u);maybeOpenListingParam();},
};

/* ---- v4.2 header / bottom nav / notifications dropdown ---- */
function syncBottomNav(){
  const labels={single:t('tab_single'),marketplace:t('tab_marketplace'),post:t('sub_post'),inbox:t('sub_inbox'),profile:t('tab_profile')};
  $$('.bottomnav [data-bottom]').forEach(b=>{
    const span=[...b.querySelectorAll('span')].find(x=>!x.classList.contains('countbadge'));
    if(span&&labels[b.dataset.bottom])span.textContent=labels[b.dataset.bottom];
  });
  const cur=$$('#mainTabs button').find(b=>b.classList.contains('on'))?.dataset.tab||'single';
  $$('.bottomnav [data-bottom]').forEach(b=>{
    const map={single:'single',marketplace:'marketplace',post:'marketplace',inbox:'marketplace',profile:'profile'};
    b.classList.toggle('on',map[b.dataset.bottom]===cur&&!(b.dataset.bottom==='marketplace'&&(v4.mpSub==='post'||v4.mpSub==='inbox')));
  });
}
document.addEventListener('click',e=>{
  const bn=e.target.closest('[data-bottom]');
  if(bn){
    const k=bn.dataset.bottom;
    if(k==='post'){gotoTab('marketplace');switchSubTab('mp','post');}
    else if(k==='inbox'){gotoTab('marketplace');switchSubTab('mp','inbox');}
    else gotoTab(k);
    syncBottomNav();window.scrollTo({top:0,behavior:'smooth'});
    return;
  }
  const hk=e.target.closest('[data-hotkey]');
  if(hk){mp.q=hk.dataset.hotkey;clearCache('listings');loadMarketplace(true,true);return;}
  if(!e.target.closest('.bellwrap')){const d=$('#notifDrop');if(d)d.hidden=true;$('#bellBtn')?.setAttribute('aria-expanded','false');}
});
$('#mainTabs')?.addEventListener('click',()=>setTimeout(syncBottomNav,0));
const headForm=$('#headSearchForm');
if(headForm)headForm.onsubmit=e=>{
  e.preventDefault();
  const q=$('#headSearch').value.trim();if(!q)return;
  if(/^[A-Za-z0-9_]{3,20}$/.test(q)&&!mp.loaded){gotoTab('single');const u=$('#username');if(u){u.value=q;$('#searchForm')?.requestSubmit();}}
  else{mp.q=q;gotoTab('marketplace');switchSubTab('mp','listings');loadMarketplace(true,true);}
};
const bell=$('#bellBtn');let bellSeq=0;
if(bell)bell.onclick=async()=>{
  const drop=$('#notifDrop');if(!drop)return;
  const open=drop.hidden,seq=++bellSeq;
  drop.hidden=!open;bell.setAttribute('aria-expanded',String(open));
  if(!open)return;
  drop.innerHTML=skeletonHtml(2);
  await loadNotifications();
  if(seq!==bellSeq||drop.hidden)return;
  const cloud=(v4.notifications||[]).map(n=>({...n,_cloud:true}));
  const all=[...cloud,...localNotifs()].sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
  drop.innerHTML=`<div class="notifdrop-head"><b>${esc(t('notif_title'))}</b><button class="linkbtn" type="button" id="notifDropAll">${esc(t('notif_read_all'))}</button></div>`+
    (all.length?all.slice(0,12).map(n=>{const read=n.read_at||n.is_read||n.read;
      return`<div class="notif${read?'':' unread'}"><b>${esc(n.title||'')}</b><p>${esc(n.body||'')}</p><span class="small muted">${esc(relTime(n.created_at))}</span></div>`;}).join('')
    :`<p class="muted" style="padding:14px">${esc(t('notif_empty'))}</p>`);
  const allBtn=$('#notifDropAll');
  if(allBtn)allBtn.onclick=async()=>{
    localNotifs().forEach(n=>n.read=true);saveLocalNotifs();
    try{await userApi('notifications-read',{all:true});
      (v4.notifications||[]).forEach(n=>n.is_read=true);}
    catch{toast('雲端通知標記失敗，重新整理後可能還會顯示未讀。','err');}
    syncNotifBadge();drop.hidden=true;
    if(!$('#tab-profile').hidden)renderProfile();
  };
};
syncBottomNav();
applyI18n();
initToolUx();
loadDashboard();
loadFavorites();loadFollows();loadNotifications();
if(new URLSearchParams(location.search).get('listing'))maybeOpenListingParam();
