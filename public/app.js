'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n==null||isNaN(n)?'—':Math.round(n).toLocaleString('en-US');
const CURRENCIES={TWD:{sym:'NT$',per:1},USD:{sym:'US$',per:32},HKD:{sym:'HK$',per:4.1}};
let currency=localStorage.getItem('rv_currency')||'TWD';if(!CURRENCIES[currency])currency='TWD';
let fxNote='固定匯率（US$1≈NT$32、HK$1≈NT$4.1，2026-12-14）';
function toast(msg,type){let box=document.getElementById('toastBox');if(!box){box=document.createElement('div');box.id='toastBox';box.setAttribute('aria-live','polite');document.body.appendChild(box);}const el=document.createElement('div');el.className='toast'+(type==='err'?' err':'');el.textContent=msg;box.appendChild(el);requestAnimationFrame(()=>el.classList.add('show'));setTimeout(()=>{el.classList.remove('show');setTimeout(()=>el.remove(),250);},3200);}
function skeletonHtml(n){return '<div class="skelwrap" aria-label="載入中">'+Array.from({length:n||3},()=>'<div class="skel skelrow"></div>').join('')+'</div>';}
function errorHtml(msg){return '<div class="emptybox errbox"><b>發生錯誤</b><p>'+esc(msg||'請稍後再試')+'</p><button class="btn ghost small" type="button" data-retry>重試</button></div>';}
async function copyText(text,silent){try{await navigator.clipboard.writeText(text);if(!silent)toast('已複製');}catch{prompt('請手動複製：',text);}}
const nt=n=>{if(n==null||isNaN(n))return '—';const v=n/CURRENCIES[currency].per;const a=Math.abs(v);const txt=a>0&&a<100?v.toFixed(2):fmt(v);return (v<0?'-':'')+CURRENCIES[currency].sym+txt.replace(/^-/,'');};
function safeParse(key,fallback){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v==null?fallback:v;}catch{return fallback;}}
function fmtLocalTime(iso){const d=new Date(iso);if(isNaN(d))return String(iso||'').slice(0,16);return d.toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false}).replace(/\//g,'-');}
const DEFAULT_PARAMS={rate:0.30,collectibleRate:0.85,officialRate:0.9,offSalePremium:0.35,ugcRate:0.1,ugcCap:4000,bundleMarketRate:0.85,bundleEstimateRate:0.3,gamepassRate:0.3};
let params={...DEFAULT_PARAMS,...(safeParse('rv_params',{})||{})};for(const k of Object.keys(params))if(!Number.isFinite(Number(params[k])))params[k]=DEFAULT_PARAMS[k];else params[k]=Number(params[k]);
let current=null;
let supplement={robux:0,email:'unknown',premium:'unknown',manual:[],...(safeParse('rv_supplement',{})||{})};
if(!Array.isArray(supplement.manual))supplement.manual=[];
let accView='list', accFilter='all', accSearch='', accSort='value';

// Discord 伺服器邀請連結：拿到邀請連結後填在這裡即可，頁尾按鈕會自動生效。
const DISCORD_INVITE_URL='https://discord.gg/6nHcaTSxsa';

// 更新紀錄：新版本往陣列最前面加一筆即可（version / date / tag 可選 / items 條列）。
const CHANGELOG=[
 {version:'v3.3',date:'2026-12-14',tag:'刊登詳細化＋全站修復',items:['刊登卡片更詳細：帳號頭像、顯示名稱、帳齡、追蹤者、實時估價組成明細與占比、Top 收藏品、知名 Game Pass、Headless／Korblox 標示、收藏品總 RAP、賣家評價、建議售價區間，點「查看詳情」展開，列表保持簡潔','刊登新增一鍵完整估價、複製刊登文與分享；首頁最新刊登、個人頁我的刊登同步詳細化','全站審計修復：縮圖點擊（含 Lost Diver\'s Helm 等含引號品名）、部分 API 失敗結果頁不再崩潰、本機資料損壞不再讓網站失效','估價正確性：衣物／臉部等 toy code 禮品卡也查第三方價不用官方價、Game Pass 價格 0 不再算出 NaN、免費 promo 不誤計官方價','速度與穩定：查詢加逾時、錯誤不被快取、失敗價格不被快取數小時、實時估價不完整時標示並短快取','市集防灌水：不能給自己評分、搜尋紀錄防外部灌假資料、後台登入失敗鎖定生效','幣別切換全站同步、搜尋自動捲到進度、profile 連結可直接貼上估價']},
 {version:'v3.2.1',date:'2026-12-14',tag:'估價修正',items:['修正市集實時估價在線上逾時：伺服器端估價改快速路徑，只抓估價需要的資料（不再抓縮圖、穿搭、遊戲等），全部平行查詢且每請求有逾時上限','估價失敗或逾時不再被快取，下次查看會真的重算；成功才快取 8 分鐘','部分資料逾時會先顯示已算完的估價並標示可能偏低，前端自動重試一次，計算中顯示進度而非直接失敗']},
 {version:'v3.2',date:'2026-12-14',tag:'實時估價',items:['市集「本站估價」改為系統實時估價：移除賣家手填欄位，防止亂填灌水','刊登建立時由伺服器即時跑估價引擎計算，輸入帳號即自動顯示實時估價與建議售價區間','市集列表、個人頁與首頁最新刊登每次查看都實時重算（8 分鐘短快取並標示更新時間），不顯示刊登當下的舊值','售價與實時估價差距標示：高於／低於／接近估價一眼看出；道具欄未公開會標示可能低估，查無帳號無法刊登']},
 {version:'v3.1',date:'2026-12-14',tag:'體驗打磨',items:['介面再升級：專業儀表板質感、視覺層級與數字對齊、卡片陰影圓角一致、間距留白與平順過渡，淺色深色與手機版逐頁打磨','內容更詳細：每個工具附用途、步驟、範例與注意事項（可摺疊展開，不塞滿頁面），價格來源與查核日期標示更清楚','操作更少步：工具記住上次輸入、範例一鍵帶入、Enter 直接送出、刊登表單自動存草稿','市集更好用：結果數量、清除篩選、必填標示與字數提示、即時驗證、估價帶入後給建議售價區間與刊登預覽','空狀態有引導、載入骨架屏不跳動、錯誤可一鍵重試、成功改用 toast 提示不再跳彈窗','比較／W-F-L／名字／收購／安全檢查可複製結果，並保留最近查詢紀錄一鍵重跑']},
 {version:'v3.0',date:'2026-12-14',tag:'平台升級',items:['中英雙語介面：頁首切換繁體中文／English（估價結果明細維持中文）','首頁市場儀表板：Robux 行情、收藏品中位 value、熱門 Game Pass、老帳號價與最新刊登','新增「市場行情」分頁：老帳號價值曲線、站內估價活躍走勢、熱門 Game Pass／toy code／收藏品 Top RAP 價格表（標來源與查核日期，刊登價非成交價）','新增「市集」分頁：刊登、買家需求牆、成交回報與賣家信譽評分（本站僅資訊媒合、不經手金流）','新增「個人頁」：我的刊登／需求／成交、追蹤清單、估價歷史與快照','更多工具新增帳號比較、限量交易 W/F/L、名字價值估價、收購評估器','估價結果新增「複製 Discord 分享文」一鍵複製']},
 {version:'v2.4',date:'2026-12-14',tag:'新功能',items:['新增估價趨勢圖：快照紀錄頁依多次快照繪製價格變化曲線','首頁新增熱門搜尋與最高估價排行榜（只顯示聚合統計）','新增分享估價卡：一鍵產生估價結果圖片下載 PNG','新增價格變動提醒：更多工具頁追蹤帳號，回訪顯示漲跌（站內提醒）','新增交易安全檢查：檢測賣家帳號公開風險訊號與風險等級','新增多幣別顯示：台幣／美金／港幣切換，匯率來源標示','新增遊戲內資產估價器：Blox Fruits 果實、MM2 刀具、Adopt Me 寵物勾選估價（第三方市場價，2026-12-14 查核）','次要功能收納在「更多工具」分頁，首頁維持簡潔']},
 {version:'v2.3',date:'2026-12-14',tag:'教學修正',items:['公開道具欄教學依最新版 App 實機介面修正：手機版改為左上角三條線選單 → Settings → Privacy & content restrictions → Trading & inventory → Inventory visibility 選 Everyone','可見範圍選項名稱修正為實際五個選項：Everyone／Friends, followers & people I follow／Friends & people I follow／Friends／No one，必須選 Everyone','結果頁未公開警告文字同步修正']},
 {version:'v2.2',date:'2026-12-14',tag:'教學更新',items:['公開道具欄教學更新：Privacy & content restrictions 全名、家長管理帳號完整路徑（手機版入口與選項名稱已於 v2.3 依實機介面修正）']},
 {version:'v2.1',date:'2026-12-14',tag:'禮品卡飾品補齊',items:['修正 Lost Diver\'s Helm 等禮品卡飾品漏抓：官方占位價 1 R$ 以前被誤判一般官方飾品，現以已知品名名錄（265 件，含 2025/2026 禮品卡全年清單）＋占位價辨識正確判定，絕不用官方價','禮品卡／toy code／活動限定第三方價格大量補齊：資料庫由 32 件增至 122 件（Adurite／Eldorado／G2G／PlayerAuctions／GGWTB／eBay／Eneba／RBXInvest，2026-12-14 刊登價，多來源取中位共識）','已轉 Classic Limited 的 24 件禮品卡飾品加入 RBXInvest 轉售掛單備援價（即時仍優先 Rolimons／RBXInvest）','查無第三方單品價的禮品卡飾品（如 Lost Diver\'s Helm）誠實標示已查來源並保守推估，不編價格；免費 promo code 品不計價','單一賣家異常灌水刊登（Deadly Dark Dominus 等）不收錄計價']},
 {version:'v2.0',date:'2026-12-14',tag:'五大交易平台',items:['新增 Eldorado.gg、PlayerAuctions、G2G、U7BUY、ZeusX 五大第三方交易平台價格查證（2026-12-14，刊登價），與原有來源取多來源中位數共識','Game Pass 價格加入五站實價校準：Dark Blade、2x Money、Fruit Notifier、RIVALS Energy／Heavy Duty 等以 Eldorado／G2G／PlayerAuctions 刊登中位數修正','toy code／禮品卡飾品新增 Eldorado／G2G／PlayerAuctions 查證品項','帳齡價值加入 G2G／Eldorado／ZeusX 老帳號刊登樣本交叉驗證','明細逐件標價格來源站名與查核日期；刊登價不等於成交價，異常灌水與盜號低價刊登已用中位數過濾']},
 {version:'v1.9',date:'2026-12-14',tag:'第三方市場價',items:['飾品大量查第三方市場價：Rolimons v3 即時（2,432 件）＋RBXInvest 即時單品查（最低轉售掛單）＋Adurite／GGWTB／eBay toy code 資料庫，有第三方價就用第三方價計入並標來源','Game Pass 大量查第三方價格：Blox Fruits 六件多來源（RB Blox／Stashly／PetMart／Itemku）中位數，其餘通行證依第三方代送行情共識（US$7.5/1,000 R$）推估並標示，帳號轉售實現率計入','明細逐件標價格來源與查核日期，檢測清單顯示第三方覆蓋率','掛單價與成交價差異註明；查不到第三方價誠實標推估，不編數字']},
 {version:'v1.8',date:'2026-12-14',tag:'即時查價',items:['Game Pass 改即時發現：直接抓帳號實際擁有的全部通行證，不再只查固定 10 遊戲，冷門遊戲與已下架通行證也會出現','飾品即時查價：官方售價即時查詢，查核時間標在明細','toy code／禮品卡／活動限定飾品改查第三方市場價（Rolimons／轉售 RAP），不用官方價；查不到誠實標示無第三方市場價並保守推估','明細逐件標價格來源：即時官方價／第三方市場價／推估','捐贈型通行證防灌水：自己建立的不計價、單一通行證計價封頂 10,000 R$ 並標示','帳齡價值改依第三方帳號市場行情校準（PlayerAuctions／GameBoost／MicroExchange 老帳號刊登價，2026-12-14 查核），2014 後無可靠分年數據者標示推估']},
 {version:'v1.7',date:'2026-12-13',tag:'教學新增',items:['首頁新增醒目的「公開道具欄」教學：電腦版與手機版逐步說明','道具欄未公開時，結果頁會跳出提醒並附教學連結，避免估價被低估','說明 Friends 不夠、必須選 Everyone，估完可再改回私人']},
 {version:'v1.6',date:'2026-12-13',tag:'驗證方式更新',items:['帳號驗證改用個人簡介驗證碼：輸入 username 取得驗證碼，貼到 Roblox 個人簡介即可完成驗證','所有人都能用，不需要密碼、不用授權，驗證完成後可移除簡介中的驗證碼','驗證後的雲端同步不變：快照、估價參數、補填設定與搜尋紀錄照常跨裝置同步，附詳細教學與自動偵測']},
 {version:'v1.5',date:'2026-12-13',tag:'新功能',items:['新增 Roblox 登入：透過 Roblox 官方 OAuth 授權，不收集密碼、不保存 token','登入後快照、估價參數與補填設定自動同步到雲端，換裝置也看得到','快照紀錄頁新增「我的搜尋紀錄」，可查看與清除自己估價過的帳號','新增隱私與使用條款頁，說明登入與雲端同步的資料處理方式']},
 {version:'v1.4',date:'2026-12-13',tag:'介面升級',items:['介面全面升級：深色專業儀表板風、置中標題與圓角搜尋列','分段式分頁膠囊與三張功能卡，結果頁、後台同步新設計','新增更新紀錄與 Discord 伺服器入口','淺色／深色／跟隨系統與手機版面逐頁打磨']},
 {version:'v1.3',date:'2026-12-13',tag:'估價修正',items:['信箱估價邏輯修正：未綁定不折價、價格最高','新增「可換綁」選項（-5%）','已綁定不可換綁改為 -25%（原號主可找回風險）']},
 {version:'v1.2',date:'2026-12-13',tag:'新功能',items:['新增搜尋紀錄：記錄每次查詢的 username、估價、時間、國家與裝置','新增管理後台：統計、熱門被查 Top 10、篩選與 CSV 匯出','IP 只存雜湊值，頁尾加上隱私說明']},
 {version:'v1.1',date:'2026-12-13',tag:'顯示修正',items:['Rolimons 覆蓋顯示修正：區分「有追蹤」與「有定價」，未定價者標示以 RAP 計','新增分享預覽標題、說明與網站小圖示']},
 {version:'v1.0',date:'2026-12-13',tag:'上架',items:['網站上架：輸入 username 一鍵完整估價','收藏品、飾品、角色禮包、Game Pass 逐件查價，附檢測清單','批次估價、快照比較、估價參數與複製報告']},
];
function renderChangelog(){
  const el=$('#changelogBody');if(!el)return;
  el.innerHTML=CHANGELOG.map(v=>`<div class="cl-ver"><b>${esc(v.version)}</b><span class="cl-date">${esc(v.date)}</span>${v.tag?`<span class="cl-tag">${esc(v.tag)}</span>`:''}</div><ul class="cl-list">${v.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`).join('');
}
renderChangelog();
const clBtn=$('#changelogBtn'),clModal=$('#changelogModal');
if(clBtn&&clModal){
  clBtn.onclick=()=>clModal.classList.add('open');
  $('#changelogClose').onclick=()=>clModal.classList.remove('open');
  clModal.addEventListener('click',e=>{if(e.target===clModal)clModal.classList.remove('open');});
}
const discordBtn=$('#discordBtn');
if(discordBtn){
  if(DISCORD_INVITE_URL){discordBtn.href=DISCORD_INVITE_URL;discordBtn.target='_blank';}
  else{discordBtn.classList.add('disabled');discordBtn.removeAttribute('href');$('#discordLabel').textContent='Discord 伺服器（即將開放）';}
}

// theme
function applyTheme(){const v=localStorage.getItem('rv_theme')||'system';$('#themeSel').value=v;const dark=v==='dark'||(v==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';}
$('#themeSel').onchange=e=>{localStorage.setItem('rv_theme',e.target.value);applyTheme();};applyTheme();

// main tabs
$$('#mainTabs button').forEach(b=>b.onclick=()=>{$$('#mainTabs button').forEach(x=>x.classList.toggle('on',x===b));['single','batch','snapshots','params','tools','market','marketplace','profile'].forEach(t=>$('#tab-'+t).hidden=t!==b.dataset.tab);window.Platform?.onTab?.(b.dataset.tab);if(b.dataset.tab==='snapshots'){renderSnapshots();renderHistory();renderTrend();}if(b.dataset.tab==='tools'){renderWatch();loadAssets();}});

// params form
const PARAM_LABELS={rate:'Robux → NT$ 匯率（每 1 R$）',collectibleRate:'收藏品變現率（Rolimons value ×）',officialRate:'官方飾品折算率',offSalePremium:'官方下架飾品稀缺溢價',ugcRate:'UGC 飾品折算率',ugcCap:'UGC 合計封頂（R$）',bundleMarketRate:'角色禮包市場價變現率',bundleEstimateRate:'無市場價禮包推估率（原價 ×）',gamepassRate:'Game Pass 推估率（官方價 ×）'};
function renderParams(){$('#paramForm').innerHTML=Object.keys(DEFAULT_PARAMS).map(k=>`<label class="f">${PARAM_LABELS[k]}</label><input type="number" step="any" id="p_${k}" value="${esc(params[k])}">`).join('');}
renderParams();
$('#paramSave').onclick=()=>{for(const k of Object.keys(DEFAULT_PARAMS)){const v=parseFloat($('#p_'+k).value);if(!isNaN(v))params[k]=v;}localStorage.setItem('rv_params',JSON.stringify(params));localStorage.setItem('rv_params_updated_at',new Date().toISOString());queueSync('params');toast('參數已儲存');if(current)renderResult();};
$('#paramReset').onclick=()=>{params={...DEFAULT_PARAMS};localStorage.removeItem('rv_params');localStorage.setItem('rv_params_updated_at',new Date().toISOString());queueSync('params');renderParams();if(current)renderResult();};

async function api(path){const r=await fetch(path,{signal:AbortSignal.timeout(45000)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('HTTP '+r.status));return j;}

// Search records: fire-and-forget; never blocks or breaks the valuation.
function logSearch(username,estimateTwd,mode,success){
  try{
    fetch('/api/log-search',{method:'POST',headers:{'content-type':'application/json'},keepalive:true,
      body:JSON.stringify({username,estimateTwd,mode,success})})
      .then(()=>{if(authUser)setTimeout(refreshHistory,600);}).catch(()=>{});
  }catch{}
}
function plainUsername(raw){
  let s=String(raw||'').trim();
  const urlM=s.match(/roblox\.com\/(?:users\/\d+\/profile|users\/profile)\/?(?:@)?([A-Za-z0-9_]{3,20})?/i);
  const atM=s.match(/@([A-Za-z0-9_]{3,20})/);
  if(/^https?:\/\//i.test(s)&&atM)s=atM[1];
  else if(urlM&&urlM[1])s=urlM[1];
  s=s.replace(/^@/,'').split(/[\s?#]/)[0];
  return /^[A-Za-z0-9_]{3,20}$/.test(s)?s:null;
}
function normalizeUsername(raw){return plainUsername(raw)||String(raw||'').trim();}

// ---------- Account verification (profile-description code) + cloud sync ----------
// Not verified: everything stays in localStorage exactly as before.
// Verified: snapshots / params / supplement sync to Supabase via
// /api/user-data, and searches are listed under 我的搜尋紀錄.
let authUser=null, authConfigured=false, myHistory=[];
const syncTimers={};
function setSyncStatus(txt){$$('[data-sync-status]').forEach(el=>el.textContent=txt);}
function snapKey(s){return s.id||`${s.userId}|${s.at}|${s.marketNT}`;}
function mergeSnapshots(localItems,cloudItems,deletedIds){
  const deleted=new Set(deletedIds||[]);
  const byKey=new Map();
  for(const s of [...(cloudItems||[]),...(localItems||[])]){
    if(!s||typeof s!=='object')continue;
    const k=snapKey(s);
    if(deleted.has(k))continue;
    if(!byKey.has(k))byKey.set(k,s);
  }
  return [...byKey.values()]
    .sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))
    .slice(0,100);
}
function localDeletedSnaps(){try{return JSON.parse(localStorage.getItem('rv_snapshot_deleted')||'[]');}catch{return[];}}
function snapshotsPayload(){
  return {items:snapshots(),deleted:localDeletedSnaps().slice(-500),updatedAt:new Date().toISOString()};
}
function kindPayload(kind){
  if(kind==='snapshots')return snapshotsPayload();
  if(kind==='params')return {values:params,updatedAt:localStorage.getItem('rv_params_updated_at')||new Date().toISOString()};
  if(kind==='supplement')return {values:supplement,updatedAt:localStorage.getItem('rv_supplement_updated_at')||new Date().toISOString()};
  if(kind==='watchlist')return {items:watchlist(),updatedAt:localStorage.getItem('rv_watchlist_updated_at')||new Date().toISOString()};
  return null;
}
async function pushKind(kind){
  if(!authUser)return;
  setSyncStatus('雲端同步中…');
  try{
    const r=await fetch('/api/user-data',{method:'PUT',headers:{'content-type':'application/json'},keepalive:true,
      body:JSON.stringify({kind,payload:kindPayload(kind)})});
    if(!r.ok)throw new Error('HTTP '+r.status);
    setSyncStatus('已同步到雲端（'+authUser.username+'）');
  }catch{setSyncStatus('雲端同步失敗，資料仍保存在本機，稍後會再試');}
}
function queueSync(kind){
  if(!authUser)return;
  clearTimeout(syncTimers[kind]);
  syncTimers[kind]=setTimeout(()=>pushKind(kind),800);
}
function newerWins(localAt,cloudPayload,cloudUpdatedAt){
  const cloudAt=cloudPayload?.updatedAt||cloudUpdatedAt||'';
  if(!cloudAt)return false;
  if(!localAt)return true;
  return cloudAt>localAt;
}
async function pullCloud(){
  if(!authUser)return;
  setSyncStatus('正在讀取雲端資料…');
  try{
    const r=await fetch('/api/user-data');
    if(!r.ok)throw new Error('HTTP '+r.status);
    const j=await r.json();
    const data=j.data||{};
    myHistory=Array.isArray(j.history)?j.history:[];
    // snapshots: union merge, minus tombstones from either side
    const cloudSnaps=data.snapshots?.payload||{};
    const deleted=[...new Set([...(cloudSnaps.deleted||[]),...localDeletedSnaps()])];
    const merged=mergeSnapshots(snapshots(),cloudSnaps.items||[],deleted);
    localStorage.setItem('rv_snapshots',JSON.stringify(merged));
    localStorage.setItem('rv_snapshot_deleted',JSON.stringify(deleted.slice(-500)));
    // params / supplement: newer updatedAt wins
    let needPush=[];
    const cp=data.params;
    if(cp&&newerWins(localStorage.getItem('rv_params_updated_at'),cp.payload,cp.updated_at)){
      params={...DEFAULT_PARAMS,...(cp.payload.values||{})};
      localStorage.setItem('rv_params',JSON.stringify(params));
      localStorage.setItem('rv_params_updated_at',cp.payload.updatedAt||cp.updated_at);
      renderParams();if(current)renderResult();
    }else if(!cp||JSON.stringify(cp.payload?.values||{})!==JSON.stringify(params))needPush.push('params');
    const cs=data.supplement;
    if(cs&&newerWins(localStorage.getItem('rv_supplement_updated_at'),cs.payload,cs.updated_at)){
      supplement={robux:0,email:'unknown',premium:'unknown',manual:[],...(cs.payload.values||{})};
      if(!Array.isArray(supplement.manual))supplement.manual=[];
      localStorage.setItem('rv_supplement',JSON.stringify(supplement));
      localStorage.setItem('rv_supplement_updated_at',cs.payload.updatedAt||cs.updated_at);
      if(current)renderResult();
    }else if(!cs||JSON.stringify(cs.payload?.values||{})!==JSON.stringify(supplement))needPush.push('supplement');
    if(JSON.stringify(merged)!==JSON.stringify(cloudSnaps.items||[]))needPush.push('snapshots');
    renderSnapshots();renderHistory();
    setSyncStatus('已同步到雲端（'+authUser.username+'）');
    const cw=data.watchlist;
    if(cw&&newerWins(localStorage.getItem('rv_watchlist_updated_at'),cw.payload,cw.updated_at)){
      localStorage.setItem('rv_watchlist',JSON.stringify(cw.payload.items||[]));
      localStorage.setItem('rv_watchlist_updated_at',cw.payload.updatedAt||cw.updated_at);
      if(typeof renderWatch==='function')renderWatch();
    }
    for(const k of needPush)queueSync(k);
  }catch{setSyncStatus('雲端資料讀取失敗，目前使用本機資料');}
}
function renderAuth(){
  const el=$('#authArea');if(!el)return;
  if(authUser){
    el.innerHTML=`<div class="authuser">${authUser.avatar?`<img src="${esc(authUser.avatar)}" alt="">`:''}<span class="aname">${esc(authUser.username)}</span><span class="verified">已驗證</span><button class="logout" id="logoutBtn" type="button">登出</button></div>`;
    $('#logoutBtn').onclick=async()=>{
      try{await fetch('/api/auth/logout',{method:'POST'});}catch{}
      authUser=null;myHistory=[];renderAuth();renderHistory();
      setSyncStatus('已登出，快照與參數改存本機瀏覽器');
      const note=$('#snapNote');if(note)note.textContent='快照存在你自己的瀏覽器（localStorage）。驗證你的 Roblox 帳號後會自動同步到雲端，換裝置也看得到。';
    };
    const note=$('#snapNote');if(note)note.textContent='已驗證 '+authUser.username+'，快照會自動同步到雲端，換裝置驗證同一個 Roblox 帳號即可看到。';
  }else if(authConfigured){
    el.innerHTML=`<button class="authbtn" id="loginBtn" type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4.5"/></svg>驗證我的帳號</button>`;
    $('#loginBtn').onclick=openVerify;
  }else{
    el.innerHTML=`<button class="authbtn" type="button" disabled title="站長尚未完成驗證功能設定">驗證功能設定中</button>`;
  }
}
// Outfit-name verification modal: username -> code -> save outfit named
// with the code -> auto-poll /api/verify/check every 5s until success/expiry.
let verifyBusy=false, verifyPollTimer=null, verifyTickTimer=null, verifyDeadline=0, verifyStartedAt=0, verifyDone=false;
function verifyMsg(kind,text){
  const err=$('#verifyError'),ok=$('#verifyOk');
  if(err){err.hidden=kind!=='error';err.textContent=kind==='error'?text:'';}
  if(ok){ok.hidden=kind!=='ok';ok.textContent=kind==='ok'?text:'';}
}
function stopVerifyTimers(){clearInterval(verifyPollTimer);clearInterval(verifyTickTimer);verifyPollTimer=verifyTickTimer=null;}
function openVerify(){
  const m=$('#verifyModal');if(!m)return;
  stopVerifyTimers();verifyDone=false;
  $('#verifyStep1').hidden=false;$('#verifyCodeArea').hidden=true;$('#verifyStep2').hidden=true;verifyMsg('','');
  m.classList.add('open');
  setTimeout(()=>$('#verifyUsername')?.focus(),50);
}
function closeVerify(){stopVerifyTimers();$('#verifyModal')?.classList.remove('open');}
function verifyTick(){
  const left=Math.max(0,Math.round((verifyDeadline-Date.now())/1000));
  const mm=String(Math.floor(left/60)),ss=String(left%60).padStart(2,'0');
  const cd=$('#verifyCountdown');if(cd)cd.textContent='（剩餘 '+mm+':'+ss+'）';
  const waited=Math.round((Date.now()-verifyStartedAt)/1000);
  const dt=$('#verifyDetectText');
  if(dt&&!verifyDone)dt.textContent='自動偵測中…存好 outfit 後不用按任何按鈕，本站每 5 秒檢查一次（已等待 '+waited+' 秒）。';
  if(left<=0&&!verifyDone){verifyDone=true;stopVerifyTimers();
    if(dt)dt.textContent='驗證碼已過期。';
    const d=$('#verifyDetect');if(d)d.querySelector('.vspin')?.remove();
    verifyMsg('error','驗證碼已過期（10 分鐘），請按「換一個帳號」重新取得一組新的，再存一次 outfit。');}
}
async function verifyPoll(manual){
  if(verifyDone)return;
  try{
    const r=await fetch('/api/verify/check',{method:'POST'});
    const j=await r.json().catch(()=>({}));
    if(r.ok&&j.user){
      verifyDone=true;stopVerifyTimers();
      authUser=j.user;authConfigured=true;
      verifyMsg('ok','驗證成功，歡迎 '+authUser.username+'！那個 outfit 現在可以刪掉了。');
      renderAuth();pullCloud();
      setTimeout(closeVerify,1600);return;
    }
    if(j.code==='expired'||j.code==='invalid'||j.code==='not_started'){
      verifyDone=true;stopVerifyTimers();
      verifyMsg('error',j.error||'驗證碼已失效，請重新取得。');return;
    }
    if(manual)verifyMsg('error','還沒偵測到驗證碼。請確認 outfit 名稱整組正確（包含 VC-）、存的是同一個帳號，自動偵測會繼續，不用一直按。');
  }catch{ if(manual)verifyMsg('error','連不上伺服器，自動偵測會繼續重試，請稍等。'); }
}
async function verifyStart(){
  if(verifyBusy)return;
  const username=($('#verifyUsername').value||'').trim().replace(/^@/,'');
  if(!/^[A-Za-z0-9_]{3,20}$/.test(username)){verifyMsg('error','username 格式不正確（3–20 字，英數字與底線）。');return;}
  verifyBusy=true;const btn=$('#verifyStartBtn');btn.disabled=true;btn.textContent='查詢帳號中…';verifyMsg('','');
  try{
    const r=await fetch('/api/verify/start',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||('HTTP '+r.status));
    $('#verifyCodeText').textContent=j.code;
    $('#verifyWho').textContent=j.username;
    $('#verifyStep1').hidden=true;$('#verifyCodeArea').hidden=false;$('#verifyStep2').hidden=false;
    verifyDone=false;verifyStartedAt=Date.now();
    verifyDeadline=Date.now()+((j.expiresInSeconds||600)*1000);
    stopVerifyTimers();verifyTick();
    verifyTickTimer=setInterval(verifyTick,1000);
    verifyPollTimer=setInterval(()=>verifyPoll(false),5000);
  }catch(e){verifyMsg('error',e.message||'取得驗證碼失敗，請稍後再試。');}
  finally{verifyBusy=false;btn.disabled=false;btn.textContent='取得驗證碼';}
}
(function initVerifyModal(){
  const m=$('#verifyModal');if(!m)return;
  $('#verifyStartBtn').onclick=verifyStart;
  $('#verifyCheckBtn').onclick=()=>verifyPoll(true);
  $('#verifyCancel1').onclick=closeVerify;
  $('#verifyCloseBtn').onclick=closeVerify;
  $('#verifyRestartBtn').onclick=openVerify;
  $('#verifyUsername').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();verifyStart();}});
  $('#verifyCopyBtn').onclick=async()=>{
    const code=$('#verifyCodeText').textContent;
    try{await navigator.clipboard.writeText(code);verifyMsg('ok','驗證碼已複製。去 Roblox 存 outfit，名稱整組貼上，不要加其他字。');}
    catch{verifyMsg('error','自動複製失敗，請手動複製驗證碼：'+code);}
  };
  const tabPc=$('#vTabPc'),tabMo=$('#vTabMobile');
  const setTab=mobile=>{tabPc.classList.toggle('on',!mobile);tabMo.classList.toggle('on',mobile);
    $('#vGuidePc').hidden=mobile;$('#vGuideMobile').hidden=!mobile;};
  tabPc.onclick=()=>setTab(false);tabMo.onclick=()=>setTab(true);
  if(/Android|iPhone|iPad/i.test(navigator.userAgent))setTab(true);
  m.addEventListener('click',e=>{if(e.target===m)closeVerify();});
})();
function loginNotice(){
  const q=new URLSearchParams(location.search).get('login');
  if(!q)return;
  const msgs={
    ok:'帳號驗證完成，快照、參數與搜尋紀錄開始同步到雲端。',
    error:'帳號驗證沒有完成，請按頁首「驗證我的帳號」再試一次。',
    unconfigured:'驗證功能設定中，站長完成設定後即可使用；估價功能不受影響。',
  };
  const el=$('#loginNotice');
  if(el&&msgs[q])el.innerHTML=`<div class="loginnotice">${esc(msgs[q])}</div>`;
  history.replaceState(null,'',location.pathname);
}
async function initAuth(){
  loginNotice();
  try{
    const r=await fetch('/api/auth/me');
    const j=await r.json().catch(()=>({}));
    authConfigured=!!j.configured;
    authUser=j.user||null;
  }catch{authConfigured=false;authUser=null;}
  renderAuth();
  if(authUser)pullCloud();
  else renderHistory();
}
function renderHistory(){
  const el=$('#historyList');if(!el)return;
  const note=$('#historyNote');
  if(!authUser){
    if(note)note.textContent='驗證你的 Roblox 帳號後，你估價過的帳號會記錄在這裡。';
    el.innerHTML='<p class="muted" style="text-align:center;padding:20px 0">尚未驗證帳號。按頁首「驗證我的帳號」，把驗證碼存成 outfit 名稱即可完成，不用密碼。</p>';
    return;
  }
  if(note)note.textContent=authUser.username+' 估價過的帳號（最近 100 筆）。';
  el.innerHTML=(myHistory.length?table(['時間','帳號','合理市場價','模式'],myHistory.map(h=>`<tr><td>${esc(String(h.created_at||'').slice(0,16).replace('T',' '))}</td><td>${esc(h.username)}</td><td class="num">${h.success===false?'查詢失敗':nt(h.estimate_twd)}</td><td>${h.mode==='batch'?'批次':'單一'}</td></tr>`))
    :'<p class="muted" style="text-align:center;padding:20px 0">尚無搜尋紀錄，去估價一個帳號吧。</p>')
    +(myHistory.length?'<div class="controls"><button class="btn ghost small" id="clearHistory" type="button">清除我的搜尋紀錄</button></div>':'');
  const btn=$('#clearHistory');
  if(btn)btn.onclick=async()=>{
    if(!confirm('確定清除你的全部搜尋紀錄？'))return;
    try{
      const r=await fetch('/api/user-data?action=history',{method:'DELETE'});
      if(!r.ok)throw new Error('HTTP '+r.status);
      myHistory=[];renderHistory();
    }catch{toast('清除失敗，請稍後再試');}
  };
}
async function refreshHistory(){
  if(!authUser)return;
  try{
    const r=await fetch('/api/user-data');
    if(!r.ok)return;
    const j=await r.json();
    myHistory=Array.isArray(j.history)?j.history:myHistory;
    renderHistory();
  }catch{}
}

async function fetchAll(username,onStep){
  const steps={profile:'基本資料',collectibles:'收藏品',inventory:'庫存飾品',bundles:'角色禮包',gamepasses:'Game Pass'};
  const state={};const draw=()=>onStep&&onStep(steps,state);draw();
  state.profile='run';draw();
  const profile=await api('/api/profile?username='+encodeURIComponent(username));
  state.profile='done';draw();
  const id=profile.user.id;const data={profile};
  await Promise.all(['collectibles','inventory','bundles','gamepasses'].map(async k=>{
    state[k]='run';draw();
    try{data[k]=await api(`/api/${k}?userId=${id}`);state[k]='done';}
    catch(e){data[k]={error:e.message};state[k]='fail';}
    draw();
  }));
  profile.groups=Array.isArray(profile.groups)?profile.groups:[];
  profile.wearing=Array.isArray(profile.wearing)?profile.wearing:[];
  profile.outfits=Array.isArray(profile.outfits)?profile.outfits:[];
  profile.games=Array.isArray(profile.games)?profile.games:[];
  profile.previousNames=Array.isArray(profile.previousNames)?profile.previousNames:[];
  profile.counts=profile.counts||{};
  data.fetchedAt=new Date().toISOString();
  return data;
}

// ---------- valuation ----------
const WORDS=new Set('king queen dark light fire water star moon sun dragon wolf cat dog fox bear lion tiger ghost shadow storm thunder blade heart soul dream night day sky ocean earth wind rain snow ice gold silver ruby diamond royal epic legend hero magic power speed turbo hyper super mega ultra cool pro master chief captain pirate ninja samurai knight wizard witch angel demon devil god lord lady prince princess baby cute sweet happy lucky funny crazy wild free true real best top ace rex max leo sam tom ben tim joe bob rob dan kim amy ann sue zoe mia eva ivy joy'.split(' '));
function nameAnalysis(name,prevCount){
  const n=name.toLowerCase(),len=name.length,letters=(name.match(/[a-z]/gi)||[]).length,digits=(name.match(/[0-9]/g)||[]).length,under=name.includes('_');
  const vowels=(n.match(/[aeiou]/g)||[]).length,vowelRatio=letters?vowels/letters:0;
  const pronounceable=vowelRatio>=0.2&&vowelRatio<=0.65&&!/(.)\1\1/.test(n);
  const isWord=WORDS.has(n.replace(/[^a-z]/g,''));
  let cls=len<=3?len+'字':len===4?(digits===0&&!under?'4L':'4C'):len+'字';
  let base=len<=3?20000:len===4?(digits===0&&!under?8000:3000):len===5?800:len===6?200:0;
  let mult=1;const reasons=[];
  if(pronounceable&&base){mult*=1.5;reasons.push('可唸 ×1.5');}
  if(isWord){mult*=2;reasons.push('英文單字 ×2');}
  if(digits||under){mult*=0.5;reasons.push('含數字/底線 ×0.5');}
  if(prevCount>5){mult*=0.8;reasons.push('改名多次 ×0.8');}
  return{len,cls,letters,digits,under,vowelRatio,pronounceable,isWord,valueR:Math.round(base*mult),reasons};
}
// 帳齡價值：依第三方帳號市場公開刊登價校準（2026-12-14 查核）。
// 空帳號行情：PlayerAuctions 2008-2012 老帳號 US$5-12、GameBoost 2006-2010
// US$14.99、MicroExchange 2008-2010 US$10.99；2014 後無可靠分年成交數據，
// 依老帳號行情遞減推估並標示。換算：本站匯率 NT$0.30/R$、約 US$1≈105 R$。
const AGE_TABLE={2006:1500,2007:1400,2008:1300,2009:1200,2010:1100,2011:950,2012:850,2013:750,2014:650,2015:550,2016:470,2017:400,2018:330,2019:270,2020:210,2021:160,2022:110,2023:70,2024:40,2025:15,2026:0};
function ageValue(created){
  const y=created.getFullYear()+ (created-new Date(created.getFullYear(),0,1))/31557600000;
  const y0=Math.floor(y),y1=y0+1;
  const v0=AGE_TABLE[Math.max(2006,Math.min(2026,y0))]??0, v1=AGE_TABLE[Math.max(2006,Math.min(2026,y1))]??0;
  const valueR=Math.round(v0+(v1-v0)*(y-y0));
  const tier=y0<=2010?'2006-2010 老帳號':y0<=2013?'2011-2013':y0<=2015?'2014-2015':y0<=2017?'2016-2017':y0<=2019?'2018-2019':y0<=2021?'2020-2021':'2022 後';
  const verified=y0<=2013;
  const basis=verified
    ?`第三方市場行情（G2G 2010/2011 空帳 US$11.20・Eldorado 2012 老帳中位 US$12・ZeusX 2009/2011 含資產帳 US$58-67・PlayerAuctions／GameBoost 老帳 US$5-15，2026-12-14 刊登價查核）`
    :'無可靠分年成交數據，依五大交易平台老帳號刊登行情遞減推估（2026-12-14 查核）';
  return{valueR,tier,basis,verified,createdYear:y0};
}
function compute(data){
  const p=params,prof=data.profile,u=prof.user;
  const created=new Date(u.created),ageYears=(Date.now()-created)/31557600000;
  const name=nameAnalysis(u.name,prof.previousNames.length);
  const ageInfo=ageValue(created);const ageR=ageInfo.valueR;
  const followers=prof.counts.followers||0;
  const socialR=Math.round(Math.min(3000,Math.max(0,(Math.log10(followers+1)-3))*300)+Math.min(2000,prof.groups.filter(g=>g.owned).reduce((s,g)=>s+Math.log10((g.memberCount||0)+1)*100,0))+Math.min(200,prof.counts.friends||0));
  // collectibles
  const coll=(data.collectibles?.items||[]).map(x=>{
    const basis=x.rolimons?.value||x.rap||0;const serialBonus=x.serials?.some(s=>s>0&&s<=100)?1.05:1;
    return{...x,basis,contribR:basis*x.qty*p.collectibleRate*serialBonus,serialBonus};
  }).sort((a,b)=>b.contribR-a.contribR);
  const collR=coll.reduce((s,x)=>s+x.contribR,0),rapTotal=coll.reduce((s,x)=>s+(x.rap||0)*x.qty,0);
  // bundles
  const bundles=(data.bundles?.owned||[]).map(b=>({...b,contribR:b.market?b.market*p.bundleMarketRate:b.price*p.bundleEstimateRate,estimated:!b.market})).sort((a,b)=>b.contribR-a.contribR);
  const bundleR=bundles.reduce((s,x)=>s+x.contribR,0);
  const bundleItemIds=new Set(bundles.flatMap(b=>b.items||[]));
  const collIds=new Set(coll.map(x=>x.assetId));
  // inventory accessories
  const invItems=(data.inventory?.items||[]).map(x=>{
    let status='counted';
    if(collIds.has(x.id))status='已計入收藏品';
    else if(bundleItemIds.has(x.id))status='禮包內含部件';
    else if(x.limited)status='Limited（收藏品計價）';
    else if(x.price==null&&!x.marketPrice&&!(x.estimatePrice>0))status='無價格資料';
    return{...x,status};
  });
  const official=invItems.filter(x=>x.status==='counted'&&x.official&&(x.price>0||x.marketPrice>0||x.estimatePrice>0))
    .map(x=>{
      // toy code/禮品卡/活動限定：第三方市場價優先（×收藏品變現率），不用官方價；
      // 無第三方價用保守推估。一般商店官方飾品維持售價×0.9、下架+35%。
      if(x.marketPrice>0)return{...x,basisR:x.marketPrice,contribR:x.marketPrice*p.collectibleRate};
      if(x.promo)return{...x,basisR:x.estimatePrice||0,contribR:x.estimatePrice>0?x.estimatePrice*p.collectibleRate:0};
      return{...x,basisR:x.price,contribR:x.price*p.officialRate*(x.forSale?1:1+p.offSalePremium)};
    }).sort((a,b)=>b.contribR-a.contribR);
  const officialR=official.reduce((s,x)=>s+x.contribR,0);
  const ugcRaw=invItems.filter(x=>x.status==='counted'&&!x.official&&x.price>0).sort((a,b)=>b.price-a.price);
  let ugcR=0;const ugc=ugcRaw.map((x,i)=>{let c=x.price*p.ugcRate/Math.sqrt(i+1);c=Math.min(c,Math.max(0,p.ugcCap-ugcR));ugcR+=c;return{...x,contribR:c};});
  // game passes
  const gps=[];
  const gpList=data.gamepasses?.ownedAll||(data.gamepasses?.games||[]).flatMap(g=>(g.owned||[]).map(x=>({...x,game:g.game})));
  for(const pass of gpList){
    let coef=1,basis='即時官方價×'+p.gamepassRate+' 推估（無第三方資料）';
    const _basisR=pass.priceBasis??pass.price??0;
    if(pass.thirdPartyR>0&&_basisR>0){coef=pass.thirdPartyR/(_basisR*p.gamepassRate);basis=pass.thirdPartySource+'；帳號轉售實現率計入';}
    else if(pass.thirdPartyR>0){basis=pass.thirdPartySource+'；帳號轉售實現率計入';}
    if(pass.capped)basis+='；價格異常高（疑似捐贈型），以 '+fmt(pass.priceBasis)+' R$ 封頂計價';
    if(pass.excluded)basis=pass.excluded;
    else if(pass.price==null)basis='無價格資料（已下架），不計價';
    const basisR=pass.priceBasis??pass.price??0;
    gps.push({...pass,coef,basis,contribR:pass.excluded||pass.price==null?0:(basisR>0?basisR*p.gamepassRate*coef:(pass.thirdPartyR>0?pass.thirdPartyR:0))});
  }
  gps.sort((a,b)=>b.contribR-a.contribR);
  const gpR=gps.reduce((s,x)=>s+x.contribR,0);
  const groups={收藏品:collR,官方飾品:officialR,UGC飾品:ugcR,角色禮包:bundleR,GamePass:gpR,名字:name.valueR,帳齡:ageR,社群:socialR};
  const totalR=Object.values(groups).reduce((s,v)=>s+v,0);
  // risk
  const risks=[];
  if(u.isBanned)risks.push({label:'帳號已被封禁',pct:-90});
  if(prof.canViewInventory===false)risks.push({label:'庫存未公開，資產可能低估',pct:-10});
  if(prof.previousNames.length>5)risks.push({label:'曾用名較多',pct:-5});
  const projVal=coll.filter(x=>x.rolimons?.projected).reduce((s,x)=>s+x.contribR,0);
  if(collR>0&&projVal/collR>0.3)risks.push({label:'Projected 收藏品占比高',pct:-5});
  // 信箱狀態：未綁最值錢（買家可直接綁自己信箱）；可換綁次之；
  // 已綁且不可換綁，原號主可用信箱找回，風險最高、折價最多。
  if(supplement.email==='unbound')risks.push({label:'信箱未綁定，可綁買家信箱（補填）',pct:0});
  if(supplement.email==='changeable')risks.push({label:'信箱可換綁（補填）',pct:-5});
  if(supplement.email==='bound')risks.push({label:'信箱已綁定且不可換綁，原號主可找回（補填）',pct:-25});
  const riskPct=Math.max(-95,risks.reduce((s,r)=>s+r.pct,0));
  const supplementNT=(Number(supplement.robux)||0)*p.rate*0.8+(supplement.premium==='yes'?300:0)+supplement.manual.reduce((s,m)=>s+(Number(m.value)||0),0);
  const baseNT=totalR*p.rate;
  const marketNT=Math.max(0,baseNT*(1+riskPct/100)+supplementNT);
  const prices={保守價:marketNT*0.82,合理市場價:marketNT,樂觀價:marketNT*1.18,快速成交價:marketNT*0.68,刊登參考價:marketNT*1.12};
  const models={
    'RAP 模型':rapTotal*p.collectibleRate*p.rate+(totalR-collR)*p.rate*(1+riskPct/100)+supplementNT,
    'Rolimons value 模型':marketNT,
    '快速變現模型':marketNT*0.68,
    '收藏家模型':marketNT*1.18,
    '名字＋帳齡地板價':(name.valueR+ageR)*p.rate+supplementNT,
    '純資產地板價':(collR+officialR+ugcR+bundleR+gpR)*p.rate*0.8*(1+riskPct/100)+supplementNT,
  };
  return{ageYears,name,ageR,ageInfo,socialR,coll,collR,rapTotal,bundles,bundleR,invItems,official,officialR,ugc,ugcR,gps,gpR,groups,totalR,risks,riskPct,supplementNT,marketNT,prices,models};
}
function checklist(data,v){
  const prof=data.profile,inv=data.inventory,coll=data.collectibles,bun=data.bundles,gp=data.gamepasses;
  const st=(ok,partial)=>ok?'已檢測':partial?'部分檢測':'無法檢測';
  const rows=[
   ['基本資料與精確帳齡',st(!!prof.user),'建立日期 '+String(prof.user.created).slice(0,10)],
   ['顯示名稱與簡介',prof.user.description?'已檢測':'部分檢測',prof.user.description?'有簡介':'簡介端點無法取得'],
   ['封禁與驗證徽章',st(true),prof.user.isBanned?'已封禁':'未封禁'],
   ['曾用名',st(true),prof.previousNames.length+' 個'],
   ['名字分析',st(true),v.name.cls],
   ['帳齡價值',v.ageInfo.verified?'已檢測':'部分檢測',`${v.ageInfo.createdYear} 年（${v.ageInfo.tier}）${fmt(v.ageR)} R$・${v.ageInfo.basis}`],
   ['頭像與穿戴物品',st(true),prof.wearing.length+' 件穿戴中'],
   ['已儲存 Outfits',st(true),prof.outfits.length+' 套（組成不重複計價）'],
   ['好友/追蹤者/追蹤中數量',st(prof.counts.followers!=null),fmt(prof.counts.followers)+' 追蹤者'],
   ['好友名單','無法檢測','公開端點需授權'],
   ['全部群組與職位',st(true),prof.groups.length+' 個群組'],
   ['擁有的群組',st(true),prof.groups.filter(g=>g.owned).length+' 個'],
   ['自製遊戲',st(true),prof.games.length+' 個'],
   ['收藏品全量',coll?.error?'檢測失敗':coll?.blocked?'無法檢測':'已檢測',coll?.blocked?'庫存未公開':(coll?.unique||0)+' 種 / '+(coll?.totalInstances||0)+' 件'],
   ['Rolimons 第三方價格',coll?.rolimons?'已檢測':'無法檢測',coll?.rolimons?`Rolimons 追蹤 ${coll.rolimons.covered}/${coll.unique} 種，其中 ${coll.rolimons.valueAssigned ?? '—'} 種有定價 value，其餘以 RAP 計`:(coll?.roliError||'無法取得')],
   ['公開庫存全分類',inv?.error?'檢測失敗':'已檢測',inv?(inv.categories||[]).filter(c=>c.status==='ok').length+'/'+(inv.categories||[]).length+' 分類成功，共 '+fmt(inv.totalItems)+' 件':''],
   ['飾品逐件查價',inv?'已檢測':'檢測失敗',inv?`第三方市場價 ${inv.marketOk||0} 件（Rolimons／RBXInvest／Eldorado／G2G／PlayerAuctions／Adurite 等）、即時官方價 ${inv.pricedOk} 件、推估 ${inv.estimateCount||0} 件，共覆蓋 ${inv.coveredCount??inv.pricedOk}/${inv.pricedTotal} 件（${String(inv.fetchedAt||'').slice(0,16).replace('T',' ')} 查核）`:''],
   ['官方飾品計價',st(true),v.official.length+' 件'],
   ['UGC 飾品計價',st(true),v.ugc.length+' 件（封頂 '+fmt(params.ugcCap)+' R$）'],
   ['角色禮包檢查',bun?.error?'檢測失敗':'已檢測',bun?`檢查 ${bun.checked||0} 個，持有 ${(bun.owned||[]).length} 個`:''],
   ['角色禮包市場價',st(true),'Headless/Korblox 有市場價，其餘推估標示'],
   ['Game Pass 檢查',gp?.error?'檢測失敗':gp?.blocked?'無法檢測':'已檢測',gp?.blocked?'庫存未公開':gp?`即時發現持有 ${gp.totalOwned} 個，第三方市場價 ${gp.thirdPartyExactCount||0} 個、第三方行情推估 ${gp.thirdPartyEstimateCount||0} 個（${gp.thirdPartyCheckedAt||''} 查核，掛單價）`:''],
   ['官方圖片',st(true),'飾品 '+(inv?inv.thumbCovered+'/'+inv.pricedTotal:'—')+'，收藏品 '+v.coll.filter(x=>x.thumb).length+'/'+v.coll.length],
   ['徽章清單','無法檢測','badges API 需授權（403）'],
   ['線上狀態',prof.presence?'已檢測':'無法檢測',prof.presence?prof.presence.lastLocation:''],
   ['活動時間軸推估','部分檢測','依帳齡/創作/群組推估'],
   ['風險調整',st(true),v.risks.length+' 項，合計 '+v.riskPct+'%'],
   ['六種估價模型',st(true),'見補填・模型分頁'],
   ['Robux 餘額','需手動補填','公開資料查不到'],
   ['信箱綁定狀態','需手動補填','公開資料查不到'],
   ['Premium 狀態','需手動補填','公開資料查不到'],
   ['遊戲內物品/角色/寵物','需手動補填','各遊戲無公開玩家資料端點，附第三方價格表連結'],
   ['私人伺服器/訂閱','無法檢測','無公開端點'],
  ];
  const score=Math.round(rows.reduce((s,r)=>s+(r[1]==='已檢測'?1:r[1]==='部分檢測'?0.5:0),0)/rows.length*100);
  return{rows,score};
}

// ---------- rendering ----------
const COLORS=['#20639b','#2e7d5b','#b7791f','#7a5c9e','#b3402e','#4a7a8c','#8c6a4a','#66727f'];
const itemStore=new Map();let itemSeq=0;
function thumbHtml(x,size){if(!x.thumb)return '<div class="thumbph">官方無圖</div>';const k='i'+(++itemSeq);itemStore.set(k,x);if(itemStore.size>3000)itemStore.delete(itemStore.keys().next().value);return `<img class="thumb" loading="lazy" src="${esc(x.thumb)}" alt="${esc(x.name||'')}" data-item-key="${k}" tabindex="0" role="button">`;}
document.addEventListener('click',e=>{const im=e.target.closest('[data-item-key]');if(im&&itemStore.has(im.dataset.itemKey))showItem(itemStore.get(im.dataset.itemKey));});
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const im=e.target.closest&&e.target.closest('[data-item-key]');if(im&&itemStore.has(im.dataset.itemKey))showItem(itemStore.get(im.dataset.itemKey));}if(e.key==='Escape')$$('.modal.open').forEach(m=>m.classList.remove('open'));});
window.showItem=function(x){$('#modalBody').innerHTML=`${x.thumb?`<img src="${esc(x.thumb)}" alt="">`:'<p class="muted">官方無圖</p>'}<h3>${esc(x.name||'')}</h3><p class="small muted">圖片來源：${esc(x.thumbSource||'無')}<br>${x.price!=null?'官方售價 '+fmt(x.price)+' R$<br>':''}${x.priceSource?'價格來源：'+esc(x.priceSource)+'<br>':''}${x.marketPrice?'第三方市場價 '+fmt(x.marketPrice)+' R$<br>':''}${x.contribR!=null?'計入價值 '+fmt(x.contribR)+' R$（'+nt(x.contribR*params.rate)+'）<br>':''}${x.creator?'創作者：'+esc(x.creator.name):''}</p>`;$('#modal').classList.add('open');};
function table(headers,rows){return `<div class="tblwrap"><table><thead><tr>${headers.map(h=>`<th class="${h==='計入價值'||h==='計入 R$'?'num':''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${headers.length}" class="empty">無資料</td></tr>`}</tbody></table></div>`;}
function renderResult(){
  if(!current)return;
  const data=current,v=compute(data),prof=data.profile,u=prof.user,chk=checklist(data,v);
  const comp=Object.entries(v.groups).filter(([,val])=>val>0);
  const compTotal=comp.reduce((s,[,val])=>s+val,0)||1;
  const missingImgs=[...v.invItems.filter(x=>!x.thumb).map(x=>x.name||('#'+x.id)),...v.coll.filter(x=>!x.thumb).map(x=>x.name)];
  const demandTxt=['','很低','低','普通','高','很高'],trendTxt=['','大跌','下跌','穩定','上升','大漲'];
  const accAll=[...v.official.map(x=>({...x,kind:'官方'})),...v.ugc.map(x=>({...x,kind:'UGC'}))];
  let accShown=accAll.filter(x=>(accFilter==='all'||x.kind===accFilter)&&(!accSearch||(x.name||'').toLowerCase().includes(accSearch)));
  accShown.sort((a,b)=>accSort==='price'?(b.price||0)-(a.price||0):b.contribR-a.contribR);
  const sections={
  '總覽':`<div class="grid g2">
    <div class="card"><h3>基本資料</h3><p>User ID：${u.id}<br>建立：${String(u.created).slice(0,10)}（帳齡 ${v.ageYears.toFixed(1)} 年）<br>顯示名稱：${esc(u.displayName)} ${u.hasVerifiedBadge?'<span class="badge good">驗證徽章</span>':''} ${u.isBanned?'<span class="badge bad">已封禁</span>':''}<br>好友 ${fmt(prof.counts.friends)}・追蹤者 ${fmt(prof.counts.followers)}・追蹤中 ${fmt(prof.counts.following)}<br>庫存公開：${prof.canViewInventory===true?'是':prof.canViewInventory===false?'否':'未知'}<br>線上狀態：${esc(prof.presence?.lastLocation||'無法取得')}</p>
    <p class="small muted">${esc(prof.user.description||'（簡介：公開端點無法取得）')}</p>
    <p class="small">曾用名：${prof.previousNames.length?prof.previousNames.map(esc).join('、'):'無'}</p></div>
    <div class="card"><h3>名字分析</h3><p>分類 ${v.name.cls}・${v.name.len} 字・母音比例 ${(v.name.vowelRatio*100).toFixed(0)}%<br>可唸性：${v.name.pronounceable?'佳':'普通'}・英文單字：${v.name.isWord?'是':'否'}<br>名字價值：${fmt(v.name.valueR)} R$（${nt(v.name.valueR*params.rate)}）<br><span class="small muted">${v.name.reasons.join('；')||'無加成'}</span></p>
    <h3>帳齡價值</h3><p>${v.ageInfo.createdYear} 年建立（${v.ageInfo.tier}）・帳齡 ${v.ageYears.toFixed(1)} 年<br>帳齡價值：${fmt(v.ageR)} R$（${nt(v.ageR*params.rate)}）<br><span class="small muted">依據：${esc(v.ageInfo.basis)}</span></p>
    <h3>穿戴中（${prof.wearing.length} 件，不重複計價）</h3><div>${prof.wearing.map(x=>thumbHtml(x)).join(' ')||'<span class="muted">無</span>'}</div>
    <p class="small muted">Outfits ${prof.outfits.length} 套；頭像類型 ${esc(prof.avatar?.type||'—')}</p></div>
    <div class="card"><h3>風險調整</h3>${v.risks.length?v.risks.map(r=>`<p>${esc(r.label)} <b class="${r.pct<0?'err':'ok'}">${r.pct}%</b></p>`).join(''):'<p class="muted">無風險調整</p>'}<p>合計 <b>${v.riskPct}%</b></p></div>
    <div class="card"><h3>活動時間軸（推估）</h3><p>${String(u.created).slice(0,4)} 建立帳號 → 帳齡 ${v.ageYears.toFixed(1)} 年<br>自製遊戲 ${prof.games.length} 個、群組 ${prof.groups.length} 個、Outfits ${prof.outfits.length} 套<br><span class="small muted">最後活躍依線上狀態推估：${esc(prof.presence?.lastLocation||'無法取得')}</span></p></div>
  </div>`,
  '收藏品':`<div class="card"><h3>收藏品逐件（${v.coll.length} 種，RAP 總和 ${fmt(v.rapTotal)} R$）</h3>
    <p class="small muted">第三方價格來源：Rolimons${data.collectibles?.rolimons?'（'+esc(data.collectibles.rolimons.fetchedAt)+'，追蹤 '+data.collectibles.rolimons.covered+'/'+v.coll.length+' 種、'+(data.collectibles.rolimons.valueAssigned ?? '—')+' 種有定價 value，未定價者依 Rolimons 慣例以 RAP 計價）':'（無法取得，改用 RAP）'}。計入 = value（或 RAP）× 數量 × ${params.collectibleRate}。</p>
    ${data.collectibles?.blocked?'<p class="err">庫存未公開，收藏品無法檢測。</p>':table(['圖','名稱','數量','RAP','Rolimons value','Demand','Trend','標記','計入價值'],v.coll.map(x=>`<tr><td>${thumbHtml(x)}</td><td>${esc(x.name)}${x.serials.length?`<div class="small muted">序號 ${esc(x.serials.join(', '))}</div>`:''}</td><td>${x.qty}</td><td class="num">${fmt(x.rap)}</td><td class="num">${x.rolimons?.value?fmt(x.rolimons.value):(x.rolimons?'<span class="small muted">未定價・以 RAP 計</span>':'<span class="small muted">Rolimons 未追蹤・以 RAP 計</span>')}</td><td>${x.rolimons?demandTxt[x.rolimons.demand]||'—':'—'}</td><td>${x.rolimons?trendTxt[x.rolimons.trend]||'—':'—'}</td><td>${x.rolimons?.projected?'<span class="badge bad">Projected</span>':''}${x.rolimons?.hyped?'<span class="badge warn">Hyped</span>':''}${x.rolimons?.rare?'<span class="badge good">Rare</span>':''}</td><td class="num">${nt(x.contribR*params.rate)}</td></tr>`))}</div>`,
  '飾品':`<div class="card"><h3>飾品（官方 ${v.official.length} 件計入 ${nt(v.officialR*params.rate)}；UGC ${v.ugc.length} 件計入 ${nt(v.ugcR*params.rate)}）</h3>
    <p class="small muted">有第三方市場價的官方飾品（含 toy code／禮品卡／活動限定）用第三方價×${params.collectibleRate} 計入，來源逐件標示（Rolimons／RBXInvest／Eldorado.gg／G2G／PlayerAuctions／U7BUY／ZeusX／Adurite／GGWTB／eBay，2026-12-14 查核，刊登價普遍高於成交價）；無第三方價的一般官方飾品維持即時售價×${params.officialRate}、下架再加 ${params.offSalePremium*100}% 溢價並標示。UGC：${params.ugcRate} 低折算、遞減、封頂 ${fmt(params.ugcCap)} R$。價格查核時間 ${esc(String(data.inventory?.fetchedAt||'').slice(0,16).replace('T',' '))}。已計入收藏品/禮包部件不重複計算（${v.invItems.filter(x=>x.status!=='counted').length} 件排除）。</p>
    <div class="controls no-print"><input type="text" id="accSearch" placeholder="搜尋飾品" value="${esc(accSearch)}">
    <select id="accFilter"><option value="all">全部</option><option value="官方" ${accFilter==='官方'?'selected':''}>官方</option><option value="UGC" ${accFilter==='UGC'?'selected':''}>UGC</option></select>
    <select id="accSort"><option value="value">依計入價值</option><option value="price" ${accSort==='price'?'selected':''}>依售價</option></select>
    <button class="btn ghost small" id="accToggle">${accView==='list'?'圖格檢視':'清單檢視'}</button></div>
    ${accView==='grid'?`<div class="itemgrid">${accShown.slice(0,300).map(x=>`<div class="itemcard">${x.thumb?thumbHtml(x):'<div class="thumbph" style="width:96px;height:96px;margin:auto">官方無圖</div>'}<div class="nm">${esc(x.name||('#'+x.id))}</div><div class="small muted">${x.kind}・${fmt(x.basisR??x.price)} R$</div><div class="small muted">${esc(x.priceSource||'')}</div><div>${nt(x.contribR*params.rate)}</div></div>`).join('')}</div>`
    :table(['圖','名稱','類型','官方/UGC','計價基準 R$','價格來源','計入價值'],accShown.slice(0,500).map(x=>`<tr><td>${thumbHtml(x)}</td><td>${esc(x.name||('#'+x.id))}${x.promo?' <span class="badge warn">toy code／禮品卡／活動</span>':''}</td><td>${esc(x.typeLabel)}</td><td><span class="badge ${x.kind==='官方'?'good':''}">${x.kind}</span></td><td class="num">${fmt(x.basisR??x.price)}</td><td class="small">${esc(x.priceSource||'即時官方售價')}</td><td class="num">${nt(x.contribR*params.rate)}</td></tr>`))}
    ${accShown.length>500?'<p class="small muted">僅顯示前 500 件（搜尋可縮小範圍），計價包含全部。</p>':''}</div>`,
  '角色禮包':`<div class="card"><h3>角色禮包（檢查 ${data.bundles?.checked||0} 個官方禮包，持有 ${v.bundles.length} 個）</h3>
    <p class="small muted">看市場價：Headless 25,000 R$、Korblox 8,500 R$（第三方市場價）×${params.bundleMarketRate}；其餘無市場價以原價×${params.bundleEstimateRate} 推估並標示。</p>
    ${table(['圖','名稱','原價 R$','市場價 R$','來源','計入價值'],v.bundles.map(b=>`<tr><td>${thumbHtml(b)}</td><td>${esc(b.name)}</td><td class="num">${fmt(b.price)}</td><td class="num">${b.market?fmt(b.market):'—'}</td><td class="small">${b.market?esc(b.marketSource):'<span class="badge warn">無市場價・推估</span>'}</td><td class="num">${nt(b.contribR*params.rate)}</td></tr>`))}</div>`,
  'Game Pass':`<div class="card"><h3>Game Pass（即時發現持有 ${v.gps.length} 個）</h3>
    <p class="small muted">即時抓帳號實際擁有的全部通行證（不限固定 10 遊戲），大量對照第三方市場價：Blox Fruits／RIVALS 熱門通行證以 Eldorado.gg／G2G／PlayerAuctions／U7BUY／ZeusX 等多來源刊登中位數計價，其餘依第三方代送行情共識推估並標示，帳號轉售實現率計入；查不到的才用即時官方價×${params.gamepassRate}。捐贈型防灌水：自己建立的不計價、單一通行證以 ${fmt(data.gamepasses?.priceCap||10000)} R$ 封頂。查核時間 ${esc(String(data.gamepasses?.fetchedAt||'').slice(0,16).replace('T',' '))}。${data.gamepasses?.blocked?'庫存未公開，無法檢測。':''}</p>
    ${table(['圖','遊戲／創作者','名稱','即時官方價 R$','價格來源／折算依據','計入價值'],v.gps.slice(0,500).map(x=>`<tr><td>${thumbHtml(x)}</td><td>${esc(x.game)}</td><td>${esc(x.name)}${x.isForSale?'':' <span class="badge warn">已下架</span>'}</td><td class="num">${fmt(x.price)}</td><td class="small">${esc(x.priceSource||'即時官方價')}；${esc(x.basis)}</td><td class="num">${nt(x.contribR*params.rate)}</td></tr>`))}
    <p class="small muted">固定 10 遊戲對照檢查數：${(data.gamepasses?.games||[]).map(g=>esc(g.game)+' '+g.checked).join('・')}。${v.gps.length>500?'明細僅顯示前 500 個，計價包含全部。':''}</p></div>`,
  '庫存':`<div class="card"><h3>公開庫存全分類（${data.inventory?.categories?.length||0} 類，共 ${fmt(data.inventory?.totalItems||0)} 件）</h3>
    ${table(['分類','件數','狀態'],(data.inventory?.categories||[]).map(c=>`<tr><td>${esc(c.label)}（${c.typeId}）</td><td class="num">${fmt(c.count)}</td><td>${c.status==='ok'?'<span class="badge good">已檢測</span>':c.status==='blocked'?'<span class="badge bad">未公開</span>':'<span class="badge warn">失敗</span>'}</td></tr>`))}
    <h3>庫存價值 Top 10</h3><div class="itemgrid">${[...v.official,...v.ugc].sort((a,b)=>b.contribR-a.contribR).slice(0,10).map(x=>`<div class="itemcard">${x.thumb?`<img loading="lazy" src="${esc(x.thumb)}">`:'<div class="thumbph" style="width:96px;height:96px;margin:auto">官方無圖</div>'}<div class="nm">${esc(x.name||'')}</div><div>${nt(x.contribR*params.rate)}</div></div>`).join('')}</div></div>`,
  '社群・創作':`<div class="grid g2"><div class="card"><h3>群組（${prof.groups.length}）</h3>
    ${table(['圖','名稱','成員','職位'],prof.groups.map(g=>`<tr><td>${thumbHtml(g)}</td><td>${esc(g.name)}${g.owned?' <span class="badge good">擁有者</span>':''}</td><td class="num">${fmt(g.memberCount)}</td><td>${esc(g.role)}</td></tr>`))}</div>
    <div class="card"><h3>自製遊戲（${prof.games.length}）</h3>
    ${table(['圖','名稱','造訪','收藏','遊玩中'],prof.games.map(g=>`<tr><td>${thumbHtml(g)}</td><td>${esc(g.name)}</td><td class="num">${fmt(g.visits)}</td><td class="num">${fmt(g.favorites)}</td><td class="num">${fmt(g.playing)}</td></tr>`))}</div></div>`,
  '檢測清單':`<div class="card"><h3>完整檢測清單（${chk.rows.length} 項，信心分數 ${chk.score}/100）</h3>
    ${table(['項目','狀態','說明'],chk.rows.map(r=>`<tr><td>${esc(r[0])}</td><td><span class="badge ${r[1]==='已檢測'?'good':r[1]==='無法檢測'||r[1]==='檢測失敗'?'bad':'warn'}">${r[1]}</span></td><td class="small">${esc(r[2])}</td></tr>`))}
    <h3>仍缺圖清單（${missingImgs.length} 件）</h3><p class="small muted">已查官方 thumbnails（150/420）與 Rolimons 備援仍無圖：${missingImgs.slice(0,60).map(esc).join('、')||'無'}${missingImgs.length>60?'…':''}</p></div>`,
  '補填・模型':`<div class="grid g2"><div class="card no-print"><h3>補填（公開資料查不到，即時重算）</h3><p class="small muted">補填設定會保留在本機，驗證帳號後同步到雲端；換一個帳號估價前請確認內容是否適用。</p>
    <label class="f">Robux 餘額</label><input type="number" id="supRobux" min="0" value="${esc(supplement.robux)}">
    <label class="f">信箱綁定</label><select id="supEmail"><option value="unknown">未知（不調整）</option><option value="unbound" ${supplement.email==='unbound'?'selected':''}>未綁定，可綁買家信箱（不折價，價格最高）</option><option value="changeable" ${supplement.email==='changeable'?'selected':''}>可換綁，可換成買家信箱（-5%）</option><option value="bound" ${supplement.email==='bound'?'selected':''}>已綁定，不可換綁（-25%）</option></select>
    <label class="f">Premium</label><select id="supPremium"><option value="unknown">未知</option><option value="yes" ${supplement.premium==='yes'?'selected':''}>有</option><option value="no" ${supplement.premium==='no'?'selected':''}>無</option></select>
    <h4>遊戲內物品/角色/寵物（手動）</h4><p class="small muted">第三方價格表參考：<a href="https://bloxfruitsprices.com/" target="_blank" rel="noopener">Blox Fruits 價格</a>・<a href="https://www.rolimons.com/" target="_blank" rel="noopener">Rolimons</a></p>
    <div id="manualRows">${supplement.manual.map((m,i)=>`<div class="controls"><input type="text" data-mi="${i}" data-mf="name" value="${esc(m.name)}" placeholder="名稱"><input type="number" min="0" data-mi="${i}" data-mf="value" value="${esc(m.value)}" placeholder="NT$"><button class="btn ghost small" type="button" data-manual-del="${i}">刪除</button></div>`).join('')}</div>
    <div class="controls"><button class="btn ghost small" id="manualAdd">＋新增一項</button><button class="btn small" id="supApply">套用重算</button></div></div>
    <div class="card"><h3>六種估價模型</h3>${table(['模型','估價'],Object.entries(v.models).map(([k,val])=>`<tr><td>${k}</td><td class="num">${nt(val)}</td></tr>`))}
    <h3>敏感度</h3><p class="small">匯率 ±20% 時合理價約 ${nt(v.marketNT*0.8)} – ${nt(v.marketNT*1.2)}（補填金額不隨匯率變動部分已包含，僅供參考）。</p></div></div>`,
  };
  const invBlocked=data.collectibles?.blocked||prof.canViewInventory===false||(data.inventory?.categories||[]).some(c=>c.status==='blocked');
  const invBanner=invBlocked?`<div class="invbanner"><b>⚠ 這個帳號的道具欄未公開，估價會被低估！</b><br>收藏品、飾品、角色禮包與 Game Pass 查不到，所以下面的價格不是完整價格。請先照教學把 Inventory visibility（道具欄可見範圍）改成 <b>Everyone（所有人）</b>（選 Friends 等其他選項不夠，必須 Everyone），等約 1 分鐘後重新估價。<br><a href="#inventoryGuide">看公開道具欄教學（電腦版／手機版）</a></div>`:'';
  const tabNames=Object.keys(sections);
  $('#result').innerHTML=invBanner+`<div class="card fade">
    <div class="summaryHead">${prof.avatarFull||prof.headshot?`<img class="avatar" src="${esc(prof.avatarFull||prof.headshot)}" alt="">`:''}
    <div style="flex:1;min-width:240px"><h2 style="margin:0">${esc(u.name)} <span class="muted" style="font-size:16px">${esc(u.displayName)}</span></h2>
    <div class="muted small">帳齡 ${v.ageYears.toFixed(1)} 年・追蹤者 ${fmt(prof.counts.followers)}・信心分數 ${chk.score}/100</div>
    <div class="small muted">合理市場價</div><div class="big" id="mainPrice">${nt(v.prices['合理市場價'])}</div>
    <div class="small muted">匯率：${fxNote}・${fmt(v.totalR)} R$ 等值</div></div></div>
    <div class="pricecards">${Object.entries(v.prices).filter(([k])=>k!=='合理市場價').map(([k,val])=>`<div class="pricecard"><div class="plabel">${k}</div><b>${nt(val)}</b></div>`).join('')}</div>
    <h3>價值組成</h3><div class="compbar">${comp.map(([k,val],i)=>`<i style="width:${val/compTotal*100}%;background:${COLORS[i%COLORS.length]}" title="${k}"></i>`).join('')}</div>
    <div class="legend">${comp.map(([k,val],i)=>`<span><i class="dot" style="background:${COLORS[i%COLORS.length]}"></i>${k} ${(val/compTotal*100).toFixed(1)}%<br><span class="muted">${nt(val*params.rate)}</span></span>`).join('')}</div>
    <div class="controls no-print"><button class="btn small" id="saveSnap">儲存快照</button><button class="btn ghost small" id="copyReport">複製報告</button><button class="btn ghost small" id="shareCard">分享估價卡</button><button class="btn ghost small" id="discordShare">複製 Discord 分享文</button><button class="btn ghost small" id="watchThis">追蹤價格</button><button class="btn ghost small" onclick="window.print()">列印 / PDF</button></div>
    <div id="snapDiff" class="small"></div>
  </div>
  <nav class="tabs no-print" id="resultTabs">${tabNames.map((t,i)=>`<button data-rt="${t}" class="${i===0?'on':''}">${t}</button>`).join('')}</nav>
  ${tabNames.map((t,i)=>`<div class="rtab" data-rt="${t}" ${i?'hidden':''}>${sections[t]}</div>`).join('')}`;
  $$('#resultTabs button').forEach(b=>b.onclick=()=>{$$('#resultTabs button').forEach(x=>x.classList.toggle('on',x===b));$$('.rtab').forEach(x=>x.hidden=x.dataset.rt!==b.dataset.rt);});
  // count-up
  const el=$('#mainPrice'),target=v.prices['合理市場價'],t0=performance.now();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const tick=t=>{const k=Math.min(1,(t-t0)/520);el.textContent=nt(target*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);}
  const as=$('#accSearch');if(as){as.oninput=()=>{accSearch=as.value.toLowerCase();const pos=as.selectionStart;renderResult();const n=$('#accSearch');n.focus();n.setSelectionRange(pos,pos);$$('#resultTabs button').find(b=>b.dataset.rt==='飾品').click();};}
  const af=$('#accFilter');if(af)af.onchange=()=>{accFilter=af.value;renderResult();$$('#resultTabs button').find(b=>b.dataset.rt==='飾品').click();};
  const ao=$('#accSort');if(ao)ao.onchange=()=>{accSort=ao.value;renderResult();$$('#resultTabs button').find(b=>b.dataset.rt==='飾品').click();};
  const at=$('#accToggle');if(at)at.onclick=()=>{accView=accView==='list'?'grid':'list';renderResult();$$('#resultTabs button').find(b=>b.dataset.rt==='飾品').click();};
  $$('#manualRows [data-manual-del]').forEach(b=>b.onclick=()=>{readSupplement();supplement.manual.splice(+b.dataset.manualDel,1);localStorage.setItem('rv_supplement',JSON.stringify(supplement));renderResult();$$('#resultTabs button').find(x=>x.dataset.rt==='補填・模型').click();});
  const ma=$('#manualAdd');if(ma)ma.onclick=()=>{readSupplement();supplement.manual.push({name:'',value:0});renderResult();$$('#resultTabs button').find(b=>b.dataset.rt==='補填・模型').click();};
  const sa=$('#supApply');if(sa)sa.onclick=()=>{readSupplement();renderResult();$$('#resultTabs button').find(b=>b.dataset.rt==='補填・模型').click();};
  $('#saveSnap').onclick=()=>saveSnapshot(v);
  const sc=$('#shareCard');if(sc)sc.onclick=()=>shareCard(v);
  const wt=$('#watchThis');if(wt)wt.onclick=()=>{addWatch(u.name,u.id,Math.round(v.marketNT));toast('已加入追蹤，到「更多工具」看價格變動');};
  $('#copyReport').onclick=()=>copyReport(v,chk);
  showSnapDiff(v);
}
function readSupplement(){
  supplement.robux=Math.max(0,Number($('#supRobux')?.value)||0);
  supplement.email=$('#supEmail')?.value||'unknown';
  supplement.premium=$('#supPremium')?.value||'unknown';
  $$('#manualRows input').forEach(inp=>{const i=+inp.dataset.mi;supplement.manual[i][inp.dataset.mf]=inp.dataset.mf==='value'?Math.max(0,Number(inp.value)||0):inp.value;});
  localStorage.setItem('rv_supplement',JSON.stringify(supplement));
  localStorage.setItem('rv_supplement_updated_at',new Date().toISOString());
  queueSync('supplement');
}
function snapshots(){const v=safeParse('rv_snapshots',[]);return Array.isArray(v)?v.filter(s=>s&&typeof s.at==='string'&&s.username):[];}
function saveSnapshot(v){
  const u=current.profile.user;const list=snapshots();
  const prev=list.find(s=>s.userId===u.id);
  if(prev&&prev.marketNT===Math.round(v.marketNT)&&Date.now()-new Date(prev.at)<60000){toast('剛儲存過相同快照');return;}
  const id=(crypto.randomUUID?crypto.randomUUID():'s'+Date.now()+'-'+Math.random().toString(36).slice(2,10));
  list.unshift({id,username:u.name,userId:u.id,at:new Date().toISOString(),marketNT:Math.round(v.marketNT),groups:Object.fromEntries(Object.entries(v.groups).map(([k,val])=>[k,Math.round(val*params.rate)]))});
  localStorage.setItem('rv_snapshots',JSON.stringify(list.slice(0,100)));queueSync('snapshots');toast('快照已儲存'+(authUser?'，並同步到雲端':''));showSnapDiff(v);
}
function showSnapDiff(v){
  const u=current.profile.user;const list=snapshots();const prev=list.find(s=>s.userId===u.id&&s.marketNT!==Math.round(v.marketNT))||list.find(s=>s.userId===u.id);
  const el=$('#snapDiff');if(!el)return;
  el.innerHTML=prev?`與上次快照（${prev.at.slice(0,10)}，${nt(prev.marketNT)}）相比：<b>${v.marketNT>=prev.marketNT?'+':''}${nt(v.marketNT-prev.marketNT)}</b>`:'尚無此帳號快照，可儲存後下次比較漲跌。';
}
function renderSnapshots(){
  const list=snapshots();
  $('#snapList').innerHTML=list.length?table(['時間','帳號','合理市場價','操作'],list.map((s,i)=>`<tr><td>${esc(fmtLocalTime(s.at))}</td><td>${esc(s.username)}</td><td class="num">${nt(s.marketNT)}</td><td><button class="btn ghost small" onclick="delSnap(${i})">刪除</button></td></tr>`)):'<p class="muted" style="text-align:center;padding:28px 0">尚無快照。在估價結果頁按「儲存快照」，之後就能比較漲跌。</p>';
}
window.delSnap=i=>{if(!confirm('確定刪除這筆快照？'))return;const l=snapshots();const removed=l.splice(i,1)[0];localStorage.setItem('rv_snapshots',JSON.stringify(l));if(removed){const d=localDeletedSnaps();d.push(snapKey(removed));localStorage.setItem('rv_snapshot_deleted',JSON.stringify(d.slice(-500)));}queueSync('snapshots');renderSnapshots();renderTrend();};
async function copyReport(v,chk){
  const u=current.profile.user;
  const txt=`Roblox 帳號估價報告\n帳號：${u.name}（${u.displayName}）帳齡 ${v.ageYears.toFixed(1)} 年\n合理市場價：${nt(v.prices['合理市場價'])}\n保守 ${nt(v.prices['保守價'])}／樂觀 ${nt(v.prices['樂觀價'])}／快速成交 ${nt(v.prices['快速成交價'])}／刊登 ${nt(v.prices['刊登參考價'])}\n組成：${Object.entries(v.groups).filter(([,x])=>x>0).map(([k,x])=>k+' '+nt(x*params.rate)).join('、')}\n信心分數 ${chk.score}/100\n估價僅供參考，資料來源 Roblox 公開 API 與 Rolimons。`;
  try{await navigator.clipboard.writeText(txt);toast('報告已複製');}catch{prompt('複製以下報告',txt);}
}

// single search
$('#searchForm').onsubmit=async e=>{
  e.preventDefault();
  const username=normalizeUsername($('#username').value);if(!username)return;
  $('#goBtn').disabled=true;$('#result').innerHTML='';$('#progress').scrollIntoView({behavior:'smooth',block:'start'});
  try{
    current=await fetchAll(username,(steps,state)=>{
      const done=Object.values(state).filter(s=>s==='done'||s==='fail').length;
      $('#progress').innerHTML=`<div class="card fade"><div class="bar"><i style="width:${done/5*100}%"></i></div><div class="progress" style="margin-top:14px">${Object.entries(steps).map(([k,label])=>`<div class="pstep ${state[k]||''}"><span class="st">${state[k]==='done'?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-11"/></svg>':state[k]==='fail'?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>':state[k]==='run'?'<span class="spin"></span>':'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8.5"/></svg>'}</span>${label}</div>`).join('')}</div><div class="skel" style="height:26px;width:46%;margin-top:20px"></div><div class="skel" style="height:14px;width:72%;margin-top:12px"></div><div class="skel" style="height:14px;width:58%;margin-top:8px"></div></div>`;
    });
    $('#progress').innerHTML='';renderResult();
    try{logSearch(current.profile.user.name,Math.round(compute(current).marketNT),'single',true);}catch{}
  }catch(err){
    const plain=plainUsername(username);if(plain)logSearch(plain,null,'single',false);
    $('#progress').innerHTML=`<div class="card errcard fade"><span class="eic"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V13M12 16.5v.1"/></svg></span><p class="err" style="margin:0 0 6px">${esc(err.message)}</p><p class="muted small" style="margin:0 0 12px">請確認 username 正確，或稍後再試。</p><button class="btn small" type="button" id="searchRetry">重試</button></div>`;const rb=$('#searchRetry');if(rb)rb.onclick=()=>$('#searchForm').requestSubmit();}
  $('#goBtn').disabled=false;
};

// batch
let batchRows=[];
$('#batchGo').onclick=async()=>{
  const allNames=$('#batchInput').value.split('\n').map(s=>normalizeUsername(s)).filter(Boolean);const names=allNames.slice(0,50);if(allNames.length>50)toast('批次上限 50 個，已截取前 50 個');
  if(!names.length)return toast('請輸入至少一個 username');
  $('#batchGo').disabled=true;batchRows=[];
  for(let i=0;i<names.length;i++){
    $('#batchProgress').textContent=`估價中 ${i+1}/${names.length}：${names[i]}`;
    try{const d=await fetchAll(names[i]);const v=compute(d);batchRows.push({username:d.profile.user.name,marketNT:Math.round(v.marketNT),rap:Math.round(v.rapTotal),coll:d.collectibles?.unique||0,error:''});
      logSearch(d.profile.user.name,Math.round(v.marketNT),'batch',true);}
    catch(e){batchRows.push({username:names[i],marketNT:0,rap:0,coll:0,error:e.message});
      const plain=plainUsername(names[i]);if(plain)logSearch(plain,null,'batch',false);}
    renderBatch();
  }
  $('#batchProgress').textContent='完成';$('#batchGo').disabled=false;$('#batchCsv').disabled=false;
};
function renderBatch(){
  const rows=[...batchRows].sort((a,b)=>b.marketNT-a.marketNT);
  $('#batchResult').innerHTML=table(['帳號','合理市場價','RAP 總和','收藏品種數','備註'],rows.map(r=>`<tr><td>${esc(r.username)}</td><td class="num">${r.error?'—':nt(r.marketNT)}</td><td class="num">${fmt(r.rap)}</td><td class="num">${r.coll}</td><td class="small err">${esc(r.error)}</td></tr>`));
}
$('#batchCsv').onclick=()=>{
  const cell=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")+'"';
  const csv='username,marketNT_TWD,rap,collectibleTypes,error\n'+batchRows.map(r=>[r.username,r.marketNT,r.rap,r.coll,r.error].map(cell).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='roblox-valuation-batch.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};


// ---------- v2.4 features ----------
// currency
(function(){
  const sel=$('#currencySel');if(!sel)return;sel.value=currency;
  sel.onchange=()=>{currency=sel.value;localStorage.setItem('rv_currency',currency);if(current)renderResult();renderSnapshots();renderWatch();updateAssetTotal();window.Platform?.rerenderAll?.();};
  fetch('https://api.frankfurter.app/latest?from=TWD&to=USD,HKD').then(r=>r.json()).then(j=>{
    if(j&&j.rates&&j.rates.USD&&j.rates.HKD){
      CURRENCIES.USD.per=1/j.rates.USD;CURRENCIES.HKD.per=1/j.rates.HKD;
      fxNote='即時匯率 Frankfurter（'+(j.date||'')+'，US$1≈NT$'+CURRENCIES.USD.per.toFixed(1)+'、HK$1≈NT$'+CURRENCIES.HKD.per.toFixed(2)+'）';
      if(current)renderResult();window.Platform?.rerenderAll?.();
    }
  }).catch(()=>{});
})();
// leaderboard
(async function(){
  const el=$('#leaderboard');if(!el)return;
  try{
    const j=await api('/api/admin-records?action=public-stats');
    if(!j.hot?.length&&!j.top?.length)return;
    const row=(name,val)=>`<div class="rankrow"><button type="button" data-rank-user="${esc(name)}">${esc(name)}</button><span>${val}</span></div>`;
    el.innerHTML=`<div class="card" style="max-width:920px;margin:18px auto 8px"><h3 style="margin-top:0">排行榜</h3><div class="rankgrid">
      <div><p class="small muted" style="margin:0 0 6px">最近 7 天熱門搜尋</p>${(j.hot||[]).map(x=>row(x.username,fmt(x.count)+' 次')).join('')||'<p class="small muted">尚無資料</p>'}</div>
      <div><p class="small muted" style="margin:0 0 6px">最高估價帳號</p>${(j.top||[]).map(x=>row(x.username,nt(x.estimate_twd))).join('')||'<p class="small muted">尚無資料</p>'}</div>
    </div><p class="small muted" style="margin:10px 0 0">點帳號名稱即可估價。排行榜只顯示聚合統計，不含個人資料。</p></div>`;
    el.querySelectorAll('[data-rank-user]').forEach(b=>b.onclick=()=>{$('#username').value=b.dataset.rankUser;$('#searchForm').requestSubmit();window.scrollTo({top:0,behavior:'smooth'});});
  }catch{}
})();
// trend chart
function renderTrend(){
  const sel=$('#trendUser'),cv=$('#trendCanvas'),note=$('#trendNote');if(!sel||!cv)return;
  const list=snapshots();const users=[...new Map(list.map(s=>[s.username,s.username])).keys()];
  const prev=sel.value;
  sel.innerHTML=users.length?users.map(u=>`<option ${u===prev?'selected':''}>${esc(u)}</option>`).join(''):'<option value="">尚無快照</option>';
  const draw=()=>{
    const pts=list.filter(s=>s.username===sel.value).sort((a,b)=>a.at<b.at?-1:1);
    const ctx=cv.getContext('2d');const W=cv.width,H=cv.height;ctx.clearRect(0,0,W,H);
    const dark=document.documentElement.dataset.theme==='dark';
    ctx.fillStyle=dark?'#9fb0c3':'#647386';ctx.font='26px system-ui';
    if(pts.length<2){ctx.fillText(pts.length?'只有 1 次快照，再儲存一次就能看趨勢':'尚無快照資料',30,60);note.textContent='';return;}
    const vals=pts.map(p=>p.marketNT),min=Math.min(...vals),max=Math.max(...vals),pad=(max-min)*0.15||max*0.05||1;
    const X=i=>70+i*(W-120)/(pts.length-1),Y=v=>H-60-(v-(min-pad))/((max+pad)-(min-pad))*(H-130);
    ctx.strokeStyle=dark?'#2c405a':'#ccd7e3';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(70,30);ctx.lineTo(70,H-60);ctx.lineTo(W-40,H-60);ctx.stroke();
    ctx.strokeStyle=dark?'#8fc0e8':'#1d5c99';ctx.lineWidth=4;ctx.beginPath();
    pts.forEach((p,i)=>i?ctx.lineTo(X(i),Y(p.marketNT)):ctx.moveTo(X(i),Y(p.marketNT)));ctx.stroke();
    ctx.fillStyle=dark?'#e9eff6':'#17222e';
    pts.forEach((p,i)=>{ctx.beginPath();ctx.arc(X(i),Y(p.marketNT),7,0,7);ctx.fill();
      ctx.font='24px system-ui';ctx.fillText(nt(p.marketNT),Math.min(X(i)-30,W-190),Y(p.marketNT)-18);
      ctx.fillStyle=dark?'#9fb0c3':'#647386';ctx.fillText(p.at.slice(5,10),X(i)-24,H-22);ctx.fillStyle=dark?'#e9eff6':'#17222e';});
    const diff=vals[vals.length-1]-vals[0];
    note.textContent=`${sel.value}：${pts.length} 次快照，期間 ${diff>=0?'+':''}${nt(diff)}（${vals[0]?((diff/vals[0]*100).toFixed(1)):'—'}%）`;
  };
  sel.onchange=draw;draw();
}
// share card
async function shareCard(v){
  const u=current.profile.user;const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#173f5f';ctx.fillRect(0,0,1080,1350);
  ctx.fillStyle='#ffffff';ctx.font='bold 44px system-ui';ctx.fillText('Roblox 帳號一鍵估價',70,110);
  const imgUrl=current.profile.avatarFull||current.profile.headshot;
  if(imgUrl){try{const img=new Image();img.crossOrigin='anonymous';await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=imgUrl;});ctx.drawImage(img,70,170,320,320);}catch{}}
  ctx.font='bold 64px system-ui';ctx.fillText(u.name,70,580);
  ctx.font='36px system-ui';ctx.fillStyle='#cfe2f2';ctx.fillText('帳齡 '+v.ageYears.toFixed(1)+' 年・追蹤者 '+fmt(current.profile.counts.followers),70,645);
  ctx.fillStyle='#ffffff';ctx.font='38px system-ui';ctx.fillText('合理市場價',70,760);
  ctx.font='bold 104px system-ui';ctx.fillText(nt(v.prices['合理市場價']),70,875);
  ctx.font='36px system-ui';ctx.fillStyle='#cfe2f2';
  const top=Object.entries(v.groups).filter(([,x])=>x>0).sort((a,b)=>b[1]-a[1]).slice(0,4);
  top.forEach(([k,x],i)=>ctx.fillText(k+'　'+nt(x*params.rate),70,965+i*58));
  ctx.fillStyle='#ffffff';ctx.font='bold 36px system-ui';
  ctx.fillText('roblox-account-value-tw.vercel.app',70,1260);
  ctx.font='28px system-ui';ctx.fillStyle='#cfe2f2';ctx.fillText('估價僅供參考・'+new Date().toISOString().slice(0,10),70,1310);
  const a=document.createElement('a');a.download='roblox-valuation-'+u.name+'.png';a.href=cv.toDataURL('image/png');a.click();
}
// watchlist / price alerts
function watchlist(){try{return JSON.parse(localStorage.getItem('rv_watchlist')||'[]');}catch{return[];}}
function saveWatch(list){localStorage.setItem('rv_watchlist',JSON.stringify(list.slice(0,50)));localStorage.setItem('rv_watchlist_updated_at',new Date().toISOString());queueSync('watchlist');}
function addWatch(username,userId,lastNT){
  const old=watchlist().find(w=>w.username.toLowerCase()===username.toLowerCase());
  const list=watchlist().filter(w=>w.username.toLowerCase()!==username.toLowerCase());
  list.unshift({username,userId:userId||old?.userId||null,lastNT:lastNT||old?.lastNT||0,at:old?.at||new Date().toISOString()});
  saveWatch(list);renderWatch();
}
function renderWatch(){
  const el=$('#watchList');if(!el)return;const list=watchlist();
  el.innerHTML=list.length?table(['帳號','上次估價','上次時間','操作'],list.map((w,i)=>`<tr><td>${esc(w.username)}</td><td class="num">${w.lastNT?nt(w.lastNT):'尚未估價'}</td><td>${String(w.at||'').slice(0,10)}</td><td><button class="btn ghost small" data-watch-del="${i}">移除</button></td></tr>`))
    :'<div class="emptybox"><b>尚無追蹤帳號</b><p>輸入 username 加入追蹤，之後按「重新估價比對」就能看價格漲跌；驗證帳號後清單會同步到雲端。</p><button class="btn ghost small" type="button" id="watchExample">範例：追蹤 builderman</button></div>';const we=el.querySelector('#watchExample');if(we)we.onclick=()=>{addWatch('builderman',null,0);toast('已加入範例追蹤');};
  el.querySelectorAll('[data-watch-del]').forEach(b=>b.onclick=()=>{const l=watchlist();l.splice(+b.dataset.watchDel,1);saveWatch(l);renderWatch();});
}
async function refreshWatch(){
  const list=watchlist();if(!list.length)return toast('先加入追蹤帳號','err');
  const btn=$('#watchRefresh');btn.disabled=true;btn.textContent='估價比對中…';
  const out=[];
  for(const w of list){
    try{const d=await fetchAll(w.username);const v=compute(d);const now=Math.round(v.marketNT);
      const diff=w.lastNT?now-w.lastNT:null;
      out.push({...w,username:d.profile.user.name,userId:d.profile.user.id,lastNT:now,at:new Date().toISOString(),diff});
    }catch(e){out.push({...w,diff:null,error:e.message});}
  }
  saveWatch(out.map(({diff,error,...w})=>w));
  btn.disabled=false;btn.textContent='重新估價比對';
  const el=$('#watchList');
  el.innerHTML=table(['帳號','最新估價','漲跌'],out.map(w=>`<tr><td>${esc(w.username)}</td><td class="num">${w.error?'查詢失敗':nt(w.lastNT)}</td><td class="num">${w.diff==null?'—':`<b class="${w.diff>=0?'ok':'err'}">${w.diff>=0?'+':''}${nt(w.diff)}</b>`}</td></tr>`))
    +'<p class="small muted">已更新為最新估價，下次回訪再比對。站內提醒，無推播。</p>';
}
// safety check
async function safetyCheck(){
  const name=normalizeUsername($('#safetyInput').value);const el=$('#safetyResult');if(!name)return;
  el.innerHTML=skeletonHtml(3);
  try{
    const d=await fetchAll(name);const prof=d.profile,u=prof.user;
    const ageYears=(Date.now()-new Date(u.created))/31557600000;
    const collCount=d.collectibles?.unique||0;
    const signals=[];let score=0;
    const add=(label,level,pts)=>{signals.push({label,level});score+=pts;};
    if(u.isBanned)add('帳號已被封禁','高風險',50);else add('帳號未被封禁','正常',0);
    if(ageYears<1)add('帳齡不到 1 年（'+ageYears.toFixed(1)+' 年），新帳號風險較高','注意',20);
    else if(ageYears<3)add('帳齡 '+ageYears.toFixed(1)+' 年','普通',8);
    else add('帳齡 '+ageYears.toFixed(1)+' 年，老帳號','正常',0);
    if(prof.previousNames.length>5)add('曾用名 '+prof.previousNames.length+' 個，改名頻繁','注意',15);
    else add('曾用名 '+prof.previousNames.length+' 個','正常',0);
    if(prof.canViewInventory===false)add('道具欄未公開，無法核對資產，要求賣家公開後再交易','注意',20);
    else if(prof.canViewInventory===true)add('道具欄公開，可核對資產（收藏品 '+collCount+' 種）','正常',0);
    else add('道具欄公開狀態無法檢測','無法檢測',0);
    if((prof.counts.followers||0)<10&&ageYears>3)add('老帳號但追蹤者極少，可能長期未使用或轉手','注意',10);
    if(u.hasVerifiedBadge)add('有驗證徽章','正常',-5);
    add('收藏品近期轉移紀錄：公開資料查不到，無法檢測','無法檢測',0);
    add('信箱綁定狀態：公開資料查不到，交易前務必確認可換綁','無法檢測',0);
    score=Math.max(0,Math.min(100,score));
    const level=score>=50?'高風險':score>=25?'中風險':score>=10?'低風險':'極低風險';
    el.innerHTML=`<p class="riskbig">${esc(u.name)}：${level}（風險分數 ${score}/100）</p>`
      +table(['訊號','評估'],signals.map(s=>`<tr><td>${esc(s.label)}</td><td><span class="badge ${s.level==='高風險'?'bad':s.level==='注意'?'warn':s.level==='無法檢測'?'':'good'}">${s.level}</span></td></tr>`))
      +'<div class="controls"><button class="btn ghost small" type="button" id="safetyCopy">複製檢查結果</button></div><p class="small muted">僅依公開資料檢測，不保證交易安全。帳號買賣違反 Roblox 條款，交易有被找回或封禁風險，請自行評估。</p>';
  const sc=el.querySelector('#safetyCopy');if(sc)sc.onclick=()=>copyText(u.name+' 交易安全檢查：'+level+'（風險分數 '+score+'/100）\n'+signals.map(x=>'・'+x.label+'（'+x.level+'）').join('\n'));
  }catch(e){el.innerHTML=errorHtml(e.message);const r=el.querySelector('[data-retry]');if(r)r.onclick=safetyCheck;}
}
// game assets estimator
let assetData=null,assetGame='blox-fruits';const assetPicked=new Set();
async function loadAssets(){
  if(assetData){renderAssets();return;}
  try{assetData=await api('/game-assets.json');renderAssets();}
  catch{$('#assetGrid').innerHTML=errorHtml('價格資料載入失敗');const r=$('#assetGrid [data-retry]');if(r)r.onclick=()=>{assetData=null;loadAssets();};}
}
function assetNT(x){return x.usd*32;}
function renderAssets(){
  const el=$('#assetGrid');if(!el||!assetData)return;
  const items=assetData.filter(x=>x.game===assetGame);
  el.innerHTML='<div class="checkgrid">'+items.map(x=>{
    const key=x.game+'|'+x.name;
    return `<label class="checkitem"><input type="checkbox" data-asset="${esc(key)}" ${assetPicked.has(key)?'checked':''}><span><b>${esc(x.name)}</b><br><span class="small muted">US$${fmt(x.usd)}・${nt(assetNT(x))}・${esc(x.source)}</span></span></label>`;
  }).join('')+'</div>';
  el.querySelectorAll('[data-asset]').forEach(c=>c.onchange=()=>{c.checked?assetPicked.add(c.dataset.asset):assetPicked.delete(c.dataset.asset);updateAssetTotal();});
  $('#assetNote').textContent='共 '+assetData.length+' 件第三方價格資料（Eldorado.gg 等，2026-12-14 查核，刊登價非成交價，高端品項區間寬僅供參考）。';
  updateAssetTotal();
}
function pickedAssets(){return (assetData||[]).filter(x=>assetPicked.has(x.game+'|'+x.name));}
function updateAssetTotal(){
  const el=$('#assetTotal');if(!el)return;const items=pickedAssets();
  el.textContent='已選 '+items.length+' 件，合計 '+nt(items.reduce((s,x)=>s+assetNT(x),0));
}
document.addEventListener('DOMContentLoaded',()=>{
  const wg=$('#watchAdd');if(wg)wg.onclick=()=>{const v=$('#watchInput').value.trim();if(v){addWatch(plainUsername(v)||v,null,0);$('#watchInput').value='';}};
  const wr=$('#watchRefresh');if(wr)wr.onclick=refreshWatch;
  const sg=$('#safetyGo');if(sg)sg.onclick=safetyCheck;
  $$('#assetTabs button').forEach(b=>b.onclick=()=>{assetGame=b.dataset.game;$$('#assetTabs button').forEach(x=>x.classList.toggle('on',x===b));renderAssets();});
  const ac=$('#assetClear');if(ac)ac.onclick=()=>{assetPicked.clear();renderAssets();};
  const aa=$('#assetApply');if(aa)aa.onclick=()=>{
    const items=pickedAssets();if(!items.length)return toast('先勾選資產','err');
    if(!current)return toast('先在單一估價查一個帳號，再把資產加進補填','err');
    readSupplement();
    for(const x of items)supplement.manual.push({name:x.name+'（遊戲內資產）',value:Math.round(assetNT(x))});
    localStorage.setItem('rv_supplement',JSON.stringify(supplement));
    localStorage.setItem('rv_supplement_updated_at',new Date().toISOString());queueSync('supplement');
    assetPicked.clear();renderAssets();renderResult();
    $$('#mainTabs button').find(b=>b.dataset.tab==='single').click();
    toast('已加進補填並重新估價');
  };
  renderWatch();
});


initAuth();
