'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* localStorage 可能被瀏覽器封鎖或配額已滿：所有讀寫都走 ls，失敗不讓整站掛掉。 */
const ls={getItem(k){try{return localStorage.getItem(k);}catch{return null;}},setItem(k,v){try{localStorage.setItem(k,v);return true;}catch{return false;}},removeItem(k){try{localStorage.removeItem(k);}catch{}}};
const fin=n=>n!=null&&n!==''&&Number.isFinite(Number(n));
const num=(n,d=0)=>fin(n)?Number(n):d;
const cssEsc=v=>window.CSS&&CSS.escape?CSS.escape(String(v)):String(v).replace(/[^a-zA-Z0-9_-]/g,c=>'\\'+c);
function timeoutSignal(ms){try{return AbortSignal.timeout(ms);}catch{const c=new AbortController();setTimeout(()=>c.abort(),ms);return c.signal;}}
const fmt=n=>!fin(n)?'—':Math.round(Number(n)).toLocaleString('en-US');
const CURRENCIES={TWD:{sym:'NT$',per:1},USD:{sym:'US$',per:32},HKD:{sym:'HK$',per:4.1}};
let currency=ls.getItem('rv_currency')||'TWD';if(!CURRENCIES[currency])currency='TWD';
let fxNote='固定匯率（US$1≈NT$32、HK$1≈NT$4.1，2026-12-14）';
function toast(msg,type){let box=document.getElementById('toastBox');if(!box){box=document.createElement('div');box.id='toastBox';box.setAttribute('aria-live','polite');document.body.appendChild(box);}const el=document.createElement('div');el.className='toast'+(type==='err'?' err':'');el.textContent=msg;while(box.children.length>=5)box.firstElementChild.remove();box.appendChild(el);requestAnimationFrame(()=>el.classList.add('show'));setTimeout(()=>{el.classList.remove('show');setTimeout(()=>el.remove(),250);},3200);}
/* ---- 站內自訂彈窗（取代瀏覽器原生 prompt/confirm/alert） ---- */
let uiModalState=null;
function closeUiModal(value){
  const s=uiModalState;if(!s)return;uiModalState=null;
  document.removeEventListener('keydown',s.onKey,true);
  s.el.classList.remove('open');
  setTimeout(()=>s.el.remove(),180);
  document.body.style.overflow=s.prevOverflow||'';
  if(s.prevFocus&&s.prevFocus.focus)s.prevFocus.focus();
  s.resolve(value);
}
function askModal(opts){
  opts=opts||{};
  if(uiModalState)closeUiModal(null);
  return new Promise(resolve=>{
    const el=document.createElement('div');
    el.className='modal uimodal';
    const hasInput=!!opts.input;
    const inputHtml=hasInput
      ?(opts.input==='textarea'
        ?`<label class="uimodal-field"><span>${esc(opts.inputLabel||'')}</span><textarea class="uimodal-input" rows="${opts.rows||4}" ${opts.maxlength?`maxlength="${opts.maxlength}"`:''} placeholder="${esc(opts.placeholder||'')}" ${opts.readonly?'readonly':''}>${esc(opts.value||'')}</textarea>${opts.maxlength?`<span class="uimodal-count" aria-live="polite"></span>`:''}</label>`
        :`<label class="uimodal-field"><span>${esc(opts.inputLabel||'')}</span><input class="uimodal-input" type="${opts.input==='password'?'password':'text'}" ${opts.input==='password'?'inputmode="numeric" autocomplete="off"':''} ${opts.maxlength?`maxlength="${opts.maxlength}"`:''} placeholder="${esc(opts.placeholder||'')}" value="${esc(opts.value||'')}" ${opts.readonly?'readonly':''}></label>`)
      :'';
    el.innerHTML=`<div class="box uimodal-box" role="dialog" aria-modal="true" aria-labelledby="uimodalTitle">
      <h2 id="uimodalTitle">${esc(opts.title||'')}</h2>
      ${opts.desc?`<p class="uimodal-desc">${esc(opts.desc)}</p>`:''}
      ${inputHtml}
      <div class="uimodal-actions">
        <button class="btn ghost" type="button" data-uimodal-cancel>${esc(opts.cancelText||'取消')}</button>
        <button class="btn${opts.danger?' danger':''}" type="button" data-uimodal-ok>${esc(opts.confirmText||'確定')}</button>
      </div></div>`;
    document.body.appendChild(el);
    const prevOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const input=el.querySelector('.uimodal-input');
    const count=el.querySelector('.uimodal-count');
    const syncCount=()=>{if(count&&input)count.textContent=input.value.length+' / '+opts.maxlength;};
    if(input){input.addEventListener('input',syncCount);syncCount();}
    const onKey=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeUiModal(null);}
      else if(e.key==='Enter'&&!(opts.input==='textarea'&&!e.ctrlKey&&!e.metaKey)){e.preventDefault();submit();}
      else if(e.key==='Tab'){
        const f=[...el.querySelectorAll('button,input,textarea')].filter(x=>!x.disabled);
        if(!f.length)return;
        const first=f[0],last=f[f.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
      }
    };
    function submit(){
      if(opts.copyText!=null){closeUiModal(true);return;}
      closeUiModal(hasInput?input.value:true);
    }
    uiModalState={el,resolve,onKey,prevOverflow,prevFocus:document.activeElement};
    document.addEventListener('keydown',onKey,true);
    el.addEventListener('mousedown',e=>{if(e.target===el)closeUiModal(null);});
    el.querySelector('[data-uimodal-cancel]').onclick=()=>closeUiModal(null);
    el.querySelector('[data-uimodal-ok]').onclick=async()=>{
      if(opts.copyText!=null&&input){
        try{await navigator.clipboard.writeText(opts.copyText);toast(opts.copiedText||'已複製');closeUiModal(true);return;}
        catch{input.focus();input.select();toast(opts.copyHint||'已全選，請按複製','err');return;}
      }
      submit();
    };
    requestAnimationFrame(()=>{
      el.classList.add('open');
      if(input){input.focus();if(opts.readonly||opts.selectAll)input.select();}
      else el.querySelector('[data-uimodal-ok]').focus();
    });
  });
}
function confirmModal(title,opts){
  opts=opts||{};
  return askModal({title,desc:opts.desc,confirmText:opts.confirmText||'確定',cancelText:opts.cancelText,danger:opts.danger}).then(v=>v===true);
}
function copyFallbackModal(title,text,opts){
  opts=opts||{};
  return askModal({title,desc:opts.desc,input:'textarea',rows:Math.min(10,Math.max(3,String(text).split('\n').length+1)),value:text,readonly:true,selectAll:true,copyText:text,confirmText:opts.confirmText||'複製',cancelText:opts.cancelText,copiedText:opts.copiedText,copyHint:opts.copyHint});
}
window.askModal=askModal;window.confirmModal=confirmModal;window.copyFallbackModal=copyFallbackModal;
function skeletonHtml(n){return '<div class="skelwrap" aria-label="載入中">'+Array.from({length:n||3},()=>'<div class="skel skelrow"></div>').join('')+'</div>';}
function errorHtml(msg){return '<div class="emptybox errbox" role="alert"><b>這一步沒成功</b><p>'+esc(msg||'請檢查網路後再試一次。')+'</p><button class="btn ghost small" type="button" data-retry>再試一次</button></div>';}
async function copyText(text,silent){try{await navigator.clipboard.writeText(text);if(!silent)toast('已複製');}catch{await copyFallbackModal('請手動複製',text);}}
const nt=n=>{if(!fin(n))return '—';const per=CURRENCIES[currency]?.per;if(!fin(per)||per<=0)return '—';const v=Number(n)/per;const a=Math.abs(v);const txt=a>0&&a<100?a.toFixed(2):fmt(a);return (v<0&&txt!=='0.00'?'-':'')+CURRENCIES[currency].sym+txt;};
function safeParse(key,fallback){try{const v=JSON.parse(ls.getItem(key)||'null');return v==null?fallback:v;}catch{return fallback;}}
const safeObj=(key,fb={})=>{const v=safeParse(key,fb);return v&&typeof v==='object'&&!Array.isArray(v)?v:fb;};
const safeList=key=>{const v=safeParse(key,[]);return Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[];};
function fmtLocalTime(iso){const d=new Date(iso);if(isNaN(d))return iso?'—':'';return d.toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false}).replace(/\//g,'-');}
const DEFAULT_PARAMS={rate:0.30,collectibleRate:0.85,officialRate:0.9,offSalePremium:0.35,ugcRate:0.1,ugcCap:4000,bundleMarketRate:0.85,bundleEstimateRate:0.3,gamepassRate:0.3};
let params={...DEFAULT_PARAMS,...safeObj('rv_params')};
function sanitizeParams(){for(const k of Object.keys(DEFAULT_PARAMS)){const v=Number(params[k]);params[k]=Number.isFinite(v)&&v>=0&&(k!=='rate'||v>0)?v:DEFAULT_PARAMS[k];}for(const k of Object.keys(params))if(!(k in DEFAULT_PARAMS))delete params[k];}
sanitizeParams();
let current=null;
let supplement={robux:0,email:'unknown',premium:'unknown',manual:[],...safeObj('rv_supplement')};
function sanitizeSupplement(){supplement.robux=Math.max(0,num(supplement.robux));if(!['unknown','unbound','changeable','bound'].includes(supplement.email))supplement.email='unknown';if(!['unknown','yes','no'].includes(supplement.premium))supplement.premium='unknown';supplement.manual=(Array.isArray(supplement.manual)?supplement.manual:[]).filter(m=>m&&typeof m==='object').map(m=>({name:String(m.name||''),value:Math.max(0,num(m.value))}));}
sanitizeSupplement();
let accView='list', accFilter='all', accSearch='', accSort='value';

// Discord 伺服器邀請連結：拿到邀請連結後填在這裡即可，頁尾按鈕會自動生效。
const DISCORD_INVITE_URL='https://discord.gg/6nHcaTSxsa';

// 更新紀錄：新版本往陣列最前面加一筆即可（version / date / tag 可選 / items 條列）。
const CHANGELOG=[
 {version:'v5.3',date:'2026-12-14',tag:'全站整理',items:['主導航重排分組：單一估價／市集／市場行情／更多工具／個人頁／幫助中心在前，批次估價／快照紀錄／估價參數以分隔線與較小樣式收納在後，仍一鍵可達；手機上點到的分頁會自動捲入可見範圍','頁首整理：語言／幣別／主題收進同一組控制，手機不擠版面，通知／安裝／登入維持一眼可達','首頁層級整理：搜尋是唯一主操作；「公開道具欄」教學改為摘要常駐、步驟可摺疊並記住你的選擇，結果頁的教學連結會自動展開步驟；行情／最新刊登／排行榜收進「市場與社群動態」分區，名詞說明移到最後','估價結果操作分主次：儲存快照／追蹤價格／複製報告在前，分享與匯出（估價卡／Discord 分享文／Excel／長圖／PDF）收進「更多分享與匯出」','更多工具分類導航：交易安全・追蹤／遊戲內資產／比較・交易計算／名字・收購／監控・記帳／換算・API 六組一次只顯示一組，每組附一句說明，記住上次分類，也支援 ?tab=tools&tool=分類 連結直達','批次估價／快照紀錄／估價參數：頁首標題與說明層級統一，參數改雙欄排版好對照，進階說明摺疊收納，空狀態一致並給下一步','文字與呈現統一：白話說明、按鈕動詞開頭，載入／空／錯誤／成功提示用同一套樣式','市集／行情／私訊／個人頁整理：每區標題與步驟一致，長清單摺疊、篩選進階收納、刊登卡私訊為主要操作、發布表單分三組，術語統一為「本站估價／求購／我的」','全站樣式節奏統一：卡片／按鈕／徽章／子分頁／彈窗間距一致，浮動元素不再互相遮擋，手機觸控與底部導航整理，桌機寬版分欄','後台整理：五大分區編號與錨點導航、篩選欄位可見標籤、次要統計摺疊、清理舊紀錄標明危險區','功能不刪減、估價規則不變；只是整理收納，操作更整齊不亂']},
 {version:'v5.2',date:'2026-12-14',tag:'自主完美化',items:['幫助中心上線：31 題常見問題可搜尋與分類（估價／市集／私訊出價／點數／驗證帳號／安全防詐），附公開道具欄、驗證帳號、刊登三張教學卡，每題都有「去做」按鈕直達對應功能','交易進度追蹤：市集「私訊・出價」新增交易進度卡，出價 → 賣家確認 → 成交回報 → 評價四步一目了然，白話提示下一步，可一鍵去回報成交','新刊登訂閱通知：設定關鍵字、價格上限、最低本站估價或 Headless／Korblox／拍賣標籤，有符合的新刊登就站內通知，不用一直刷市集','行情日報：市場行情頁新增每日摘要（新刊登、成交回報、出價、熱門搜尋、價格快照漲跌），只計站內紀錄、無資料誠實顯示，不編造數字','估價更快：五個查詢端點加伺服器快取與重複請求去重，重查近乎即時；冷查平行化約快 25–41%，批次估價改併發','全面除錯：修復快取欄位污染讓縮圖消失、道具欄改公開後重查被舊快取卡住、上游異常條目讓整筆估價失敗、Game Pass 清單不完整被快取等問題','介面再打磨：護眼配色一致、表單標籤補齊、空狀態與錯誤框自動給下一步、長名稱不溢出；估價規則不變']},
 {version:'v5.1',date:'2026-12-14',tag:'後台儀表板',items:['搜尋紀錄後台全面升級：今日／昨日／近 7 天／近 30 天總覽（搜尋量、成功率、平均與中位估價、不重複帳號與訪客數）','趨勢圖表：每日搜尋量成功失敗堆疊加總量折線（可切 7／30／90 天）、估價金額分佈直方圖、星期×小時時段熱力圖','搜尋者分佈：國家／地區／城市／時區／裝置／作業系統／瀏覽器／來源網站／模式分佈條，位置為 IP 約略位置（城市級，非 GPS 精確定位），僅站長後台可見','紀錄列表進階篩選：username、日期、成功失敗、模式、國家、地區、城市、裝置、排序與每頁筆數；點任一列看單筆詳情、約略位置地圖連結與該帳號歷史估價變化','匯出與報表：篩選後匯出 CSV／JSON、一鍵複製報表摘要','異常偵測提示：短時間大量搜尋、失敗率飆高、單一帳號或來源異常查詢','資料管理：總筆數、最舊紀錄、容量粗估與保留期限提示，可確認後清理 30／90／180／365 天以前舊紀錄','自動刷新開關與新紀錄提示；隱私頁同步揭露約略地區記錄，IP 仍只存雜湊']},
 {version:'v5.0',date:'2026-12-14',tag:'全站翻新・全面除錯',items:['全站翻新：版面、配色、字體、間距、卡片、導航、表單、彈窗、圖表、空狀態與載入逐頁重做，高級絲滑、護眼不亂，淺深色與手機桌機一致','操作更好懂：功能標籤白話化、主要操作一眼看到、流程步驟提示、表單欄位說明與範例、術語首次出現加解釋（RAP／本站估價／信譽等）、按鈕動詞開頭、危險操作說明後果','錯誤訊息說人話：查無帳號、逾時、點數不足、競標被超價等都給下一步怎麼做，不再顯示技術錯誤','全面除錯：修復舊快取版本錯位、彈窗被底部導航遮住、自己刊登被誤藏、點數併發競態、PIN 暴力猜測無限流、估價 NaN、localStorage 損壞讓整站掛掉、通知已讀不一致等數十項問題','安全強化：Discord webhook 嚴格驗證、冒名與偽造通知防護、CSV 公式注入防護、搜尋關鍵字底線修正','估價規則不變；誠實標示維持：推估與本機功能都有註明，不編造數據']},
 {version:'v4.3',date:'2026-12-14',tag:'極致打磨・護眼',items:['護眼不累：柔和配色（不用純黑純白大面積）、字級與行高放大、留白與行寬調整、深色專屬深灰藍層次、低飽和狀態色、動畫柔和不閃爍','介面極致打磨：首頁品牌門面、市集卡圖片漸進載入與主色佔位、進場與按壓微動畫、空狀態與骨架一致、圖示圓角陰影統一','操作升級：手機震動回饋（可關）、卡片滑動收藏／私訊、圖片全屏檢視器、長按快捷選單、懸停預覽、桌機鍵盤快捷鍵（/ 搜尋、1–8 切分頁、? 說明）','個人化：最近看過與推薦、搜尋歷史、篩選記憶與預設、價格雙向滑桿、篩選即時更新不跳動、關鍵字高亮、列表分批載入','新功能：即時動態牆（最新刊登）、刊登比較托盤、資產熱力圖、價值組成圓環、行情圖表十字線、分享長圖與短連結','聊天與通知：訊息反應／引用／連結預覽（本機）、通知分組與滑動隱藏、新訊息柔和紅點','設定集中一頁：震動／動畫／字體放大／主題（含定時深色）／強調色即時預覽／通知；新手導覽、離線提示、品牌化 404','誠實標示：賣家活躍依刊登時間推估、動態牆僅最新刊登、聊天反應存本機，不編造數據；估價規則不變']},
 {version:'v4.2',date:'2026-12-14',tag:'交易平台體驗',items:['全站交易體驗重設計：頂部導航（搜尋、通知鈴、幣別語言）、手機底部導航列（首頁／市集／發布／私訊／我的）','市集商品卡網格：大圖封面、售價醒目、實時估價折扣徽章、賣家信譽、熱門關鍵字與篩選列','私訊升級完整聊天介面：對話列表搜尋、訊息泡泡、已讀狀態、快捷訊息、刊登卡片、15 秒輪詢新訊息、手機全屏／桌機雙欄','發布刊登分步引導與即時預覽、賣家主頁封面與信譽統計、通知下拉面板','全面移除瀏覽器原生 prompt／confirm 對話框，改站內自訂彈窗（跟隨主題、手機底部呈現）']},
 {version:'v4.1',date:'2026-12-14',tag:'視覺操作性',items:['全站操作層級重設計：主要操作實心醒目、次要操作描邊、刪除與危險操作紅色標示，選中／停用／焦點狀態更清楚','首頁搜尋與儀表板、估價結果價格卡、市集刊登卡與詳情、刊登表單、行情圖表、個人頁點數與通知、更多工具、討論與私訊、出價拍賣、後台逐區單獨調整版面','主分頁與估價結果分頁捲動時保持可見，長頁面不用滑回頂部找功能；摺疊區加展開方向提示','手機觸控目標加大、表單與按鈕單欄節奏整理、彈窗改底部呈現，淺色與深色模式同步驗證','只改呈現與操作，估價規則與功能邏輯不變']},
 {version:'v4.0.1',date:'2026-12-14',tag:'點數修正',items:['修正每日簽到、每日任務領取與邀請兌換顯示「資料庫尚未設定」：點數與通知的防重複寫入改為先查後寫，簽到與任務可正常領取且不重複發點','錯誤訊息分清楚：只有資料表真的不存在才顯示尚未設定，其他暫時性錯誤改顯示「操作失敗，請稍後再試」']},
 {version:'v4.0',date:'2026-12-14',tag:'完整大更新',items:['結果頁懶載入：分頁首次點開才產生內容，飾品搜尋／篩選／排序／檢視只重繪飾品區不跳頁，補填只更新該分頁與摘要價格，大帳號列表上限明示','估價信心細項與帳號健檢評分（安全／資產／活躍／公開四面向），規則式估價說明與售價建議、相似成交參考（無資料自動隱藏）','搜尋自動完成：即時建議＋本機歷史，支援鍵盤上下／Enter／Esc','更多工具改子分頁：安全・追蹤／遊戲資產／比較・交易／名字・收購／監控・記帳／換算・API，介面不亂並記住上次分頁','新增換帳補差價、多帳號總覽、名字釋出監控、收藏品價格警報、交易利潤記帳、Robux 匯率換算器與 API 文件','資產匯出：明細匯出 Excel（CSV）與 1080 寬長圖 PNG；列印改「匯出 PDF 報告」優化版面','PWA：可安裝到主畫面、離線顯示外殼（API 不快取個人資料）；主題色自訂色票','語言新增簡體中文／日本語選項（主要介面字串翻譯）；無障礙：跳到內容、tablist 與方向鍵、表單標籤','追蹤帳號漲跌達 5% 站內通知；估價完成／分享卡任務點數（登入後）','估價規則不變：官方貴飾品、UGC 低折算、Game Pass 與角色禮包市場價原則維持原樣']},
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
  const clClose=$('#changelogClose');if(clClose)clClose.onclick=()=>clModal.classList.remove('open');
  clModal.addEventListener('click',e=>{if(e.target===clModal)clModal.classList.remove('open');});
}
const discordBtn=$('#discordBtn');
if(discordBtn){
  if(DISCORD_INVITE_URL){discordBtn.href=DISCORD_INVITE_URL;discordBtn.target='_blank';}
  else{discordBtn.classList.add('disabled');discordBtn.removeAttribute('href');$('#discordLabel').textContent='Discord 伺服器（即將開放）';}
}

// theme
function applyTheme(){let v=ls.getItem('rv_theme')||'system';if(!['system','light','dark'].includes(v))v='system';const sel=$('#themeSel');if(sel)sel.value=v;const dark=v==='dark'||(v==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';}
{const sel=$('#themeSel');if(sel)sel.onchange=e=>{ls.setItem('rv_theme',e.target.value);applyTheme();};}applyTheme();

// main tabs
$$('#mainTabs button').forEach(b=>b.onclick=()=>{$$('#mainTabs button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b?'true':'false');});['single','batch','snapshots','params','tools','market','marketplace','profile','help'].forEach(t=>{const p=$('#tab-'+t);if(p)p.hidden=t!==b.dataset.tab;});try{const nav=b.parentElement;if(nav&&nav.scrollWidth>nav.clientWidth)nav.scrollTo({left:b.offsetLeft-(nav.clientWidth-b.offsetWidth)/2,behavior:'smooth'});}catch{}window.Platform?.onTab?.(b.dataset.tab);if(b.dataset.tab==='snapshots'){renderSnapshots();renderHistory();renderTrend();}if(b.dataset.tab==='tools'){renderWatch();loadAssets();if(typeof renderV4Tools==='function')renderV4Tools();}});

// params form
const PARAM_LABELS={rate:'Robux → NT$ 匯率（每 1 R$）',collectibleRate:'收藏品變現率（Rolimons value ×）',officialRate:'官方飾品折算率',offSalePremium:'官方下架飾品稀缺溢價',ugcRate:'UGC 飾品折算率',ugcCap:'UGC 合計封頂（R$）',bundleMarketRate:'角色禮包市場價變現率',bundleEstimateRate:'無市場價禮包推估率（原價 ×）',gamepassRate:'Game Pass 推估率（官方價 ×）'};
const PARAM_HINTS={rate:'估價把 Robux 換成台幣用的匯率，預設 0.30。改了所有估價都會跟著變。',collectibleRate:'收藏品用 Rolimons value 計價時打的折扣，預設 0.85（八五折）。',officialRate:'一般官方飾品用售價計價的折扣，預設 0.9。',offSalePremium:'官方已下架飾品多加的稀缺溢價，預設 0.35（+35%）。',ugcRate:'UGC（玩家自製）飾品折算率很低，預設 0.1，避免灌水。',ugcCap:'UGC 飾品全部加起來最多計入多少 R$，預設 4,000。',bundleMarketRate:'有第三方市場價的角色禮包打的折扣，預設 0.85。',bundleEstimateRate:'查不到市場價的禮包用原價推估的比例，預設 0.3。',gamepassRate:'查不到第三方價的 Game Pass 用官方價推估的比例，預設 0.3。'};
function renderParams(){const f=$('#paramForm');if(!f)return;f.innerHTML='<p class="small muted fieldhint">這裡是進階設定：不確定就不要改，預設值已依市場行情校準。改完按「儲存參數」才會生效，隨時可按「恢復預設」。</p><div class="paramgrid">'+Object.keys(DEFAULT_PARAMS).map(k=>`<div class="paramrow"><label class="f" for="p_${k}">${PARAM_LABELS[k]}</label><input type="number" step="any" min="0" id="p_${k}" value="${esc(params[k])}" aria-describedby="ph_${k}"><p class="small muted fieldhint" id="ph_${k}">${PARAM_HINTS[k]||''}</p></div>`).join('')+'</div>';}
renderParams();
{const b=$('#paramSave');if(b)b.onclick=()=>{const next={...params};for(const k of Object.keys(DEFAULT_PARAMS)){const el=$('#p_'+k);const v=parseFloat(el?.value);if(!Number.isFinite(v)||v<0||(k==='rate'&&v<=0)){toast('「'+PARAM_LABELS[k]+'」要填大於'+(k==='rate'?' 0':'等於 0')+'的數字，沒有儲存。','err');el?.focus();return;}next[k]=v;}params=next;ls.setItem('rv_params',JSON.stringify(params));ls.setItem('rv_params_updated_at',new Date().toISOString());queueSync('params');toast('參數已儲存，估價已用新參數重算');if(current)renderResult();};}
{const b=$('#paramReset');if(b)b.onclick=()=>{params={...DEFAULT_PARAMS};ls.removeItem('rv_params');ls.setItem('rv_params_updated_at',new Date().toISOString());queueSync('params');renderParams();toast('已恢復預設參數');if(current)renderResult();};}

// api(): 同路徑同時查詢去重（in-flight 共用）；估價五端點的完整成功
// 回應快取 60 秒（與後端/CDN 一致），blocked/incomplete/失敗不快取，
// 使用者公開道具欄後重查不會被舊結果卡住。錯誤優先顯示後端 message。
const apiInflight=new Map(),apiCache=new Map();
const API_CACHE_RE=/^\/api\/(profile|collectibles|inventory|bundles|gamepasses)\?/;
async function api(path){
  const cacheable=API_CACHE_RE.test(path);
  if(cacheable){const hit=apiCache.get(path);if(hit&&Date.now()-hit.at<60000)return hit.j;}
  if(apiInflight.has(path))return apiInflight.get(path);
  const job=(async()=>{
    let r;try{r=await fetch(path,{signal:timeoutSignal(45000)});}catch(e){throw new Error(e&&e.name==='AbortError'?'查詢逾時（等太久了），請檢查網路後按重試。':'連不上伺服器，請檢查網路後按重試。');}
    const j=await r.json().catch(()=>null);
    if(!r.ok)throw new Error((j&&typeof j.message==='string'&&j.message)||(j&&typeof j.error==='string'&&j.error)||('伺服器回應異常（HTTP '+r.status+'），請稍後按重試。'));
    if(!j||typeof j!=='object')throw new Error('伺服器回傳的資料格式不正確，請稍後按重試。');
    if(cacheable&&!j.blocked&&!j.incomplete&&!j.discoverError&&!j.roliError&&j.canViewInventory!==false){
      apiCache.set(path,{at:Date.now(),j});
      while(apiCache.size>100)apiCache.delete(apiCache.keys().next().value);
    }
    return j;
  })();
  apiInflight.set(path,job);
  try{return await job;}finally{apiInflight.delete(path);}
}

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
  const deleted=new Set(Array.isArray(deletedIds)?deletedIds:[]);
  const byKey=new Map();
  for(const s of [...(Array.isArray(cloudItems)?cloudItems:[]),...(Array.isArray(localItems)?localItems:[])]){
    if(!s||typeof s!=='object')continue;
    const k=snapKey(s);
    if(deleted.has(k))continue;
    if(!byKey.has(k))byKey.set(k,s);
  }
  return [...byKey.values()]
    .sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))
    .slice(0,100);
}
function localDeletedSnaps(){const v=safeParse('rv_snapshot_deleted',[]);return Array.isArray(v)?v:[];}
function snapshotsPayload(){
  return {items:snapshots(),deleted:localDeletedSnaps().slice(-500),updatedAt:new Date().toISOString()};
}
function kindPayload(kind){
  if(kind==='snapshots')return snapshotsPayload();
  if(kind==='params')return {values:params,updatedAt:ls.getItem('rv_params_updated_at')||new Date().toISOString()};
  if(kind==='supplement')return {values:supplement,updatedAt:ls.getItem('rv_supplement_updated_at')||new Date().toISOString()};
  if(kind==='watchlist')return {items:watchlist(),updatedAt:ls.getItem('rv_watchlist_updated_at')||new Date().toISOString()};
  if(['namewatch','pricealerts','ledger','accounts'].includes(kind))return {items:storeList(kind),updatedAt:ls.getItem('rv_'+kind+'_updated_at')||new Date().toISOString()};
  if(kind==='settings')return {values:settingsValues(),updatedAt:ls.getItem('rv_settings_updated_at')||new Date().toISOString()};
  return null;
}
async function pushKind(kind){
  if(!authUser)return;
  setSyncStatus('雲端同步中…');
  try{
    const r=await fetch('/api/user-data',{method:'PUT',headers:{'content-type':'application/json'},keepalive:true,signal:timeoutSignal(30000),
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
    const r=await fetch('/api/user-data',{signal:timeoutSignal(30000)});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const j=await r.json().catch(()=>({}));
    const data=(j&&typeof j.data==='object'&&j.data)||{};
    myHistory=Array.isArray(j.history)?j.history:[];
    // snapshots: union merge, minus tombstones from either side
    const cloudSnaps=(data.snapshots?.payload&&typeof data.snapshots.payload==='object')?data.snapshots.payload:{};
    const deleted=[...new Set([...(Array.isArray(cloudSnaps.deleted)?cloudSnaps.deleted:[]),...localDeletedSnaps()])];
    const merged=mergeSnapshots(snapshots(),cloudSnaps.items||[],deleted);
    ls.setItem('rv_snapshots',JSON.stringify(merged));
    ls.setItem('rv_snapshot_deleted',JSON.stringify(deleted.slice(-500)));
    // params / supplement: newer updatedAt wins
    let needPush=[];
    const cp=data.params;
    if(cp&&newerWins(ls.getItem('rv_params_updated_at'),cp.payload,cp.updated_at)){
      params={...DEFAULT_PARAMS,...((cp.payload.values&&typeof cp.payload.values==='object')?cp.payload.values:{})};sanitizeParams();
      ls.setItem('rv_params',JSON.stringify(params));
      ls.setItem('rv_params_updated_at',cp.payload.updatedAt||cp.updated_at);
      renderParams();if(current)renderResult();
    }else if(!cp||JSON.stringify(cp.payload?.values||{})!==JSON.stringify(params))needPush.push('params');
    const cs=data.supplement;
    if(cs&&newerWins(ls.getItem('rv_supplement_updated_at'),cs.payload,cs.updated_at)){
      supplement={robux:0,email:'unknown',premium:'unknown',manual:[],...((cs.payload.values&&typeof cs.payload.values==='object')?cs.payload.values:{})};
      sanitizeSupplement();
      ls.setItem('rv_supplement',JSON.stringify(supplement));
      ls.setItem('rv_supplement_updated_at',cs.payload.updatedAt||cs.updated_at);
      if(current)renderResult();
    }else if(!cs||JSON.stringify(cs.payload?.values||{})!==JSON.stringify(supplement))needPush.push('supplement');
    if(JSON.stringify(merged)!==JSON.stringify(cloudSnaps.items||[]))needPush.push('snapshots');
    renderSnapshots();renderHistory();
    setSyncStatus('已同步到雲端（'+authUser.username+'）');
    const cw=data.watchlist;
    if(cw&&newerWins(ls.getItem('rv_watchlist_updated_at'),cw.payload,cw.updated_at)){
      ls.setItem('rv_watchlist',JSON.stringify(Array.isArray(cw.payload.items)?cw.payload.items:[]));
      ls.setItem('rv_watchlist_updated_at',cw.payload.updatedAt||cw.updated_at);
      if(typeof renderWatch==='function')renderWatch();
    }
    for(const kind of ['namewatch','pricealerts','ledger','accounts']){
      const c=data[kind];
      if(c&&newerWins(ls.getItem('rv_'+kind+'_updated_at'),c.payload,c.updated_at)){
        ls.setItem('rv_'+kind,JSON.stringify(Array.isArray(c.payload.items)?c.payload.items:[]));
        ls.setItem('rv_'+kind+'_updated_at',c.payload.updatedAt||c.updated_at);
      }else if(!c&&storeList(kind).length)needPush.push(kind);
    }
    const cset=data.settings;
    if(cset&&newerWins(ls.getItem('rv_settings_updated_at'),cset.payload,cset.updated_at)){
      applySettingsValues((cset.payload.values&&typeof cset.payload.values==='object')?cset.payload.values:{});
      ls.setItem('rv_settings_updated_at',cset.payload.updatedAt||cset.updated_at);
    }
    if(typeof renderV4Tools==='function')renderV4Tools();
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
let verifyBusy=false, verifyPollTimer=null, verifyTickTimer=null, verifyDeadline=0, verifyStartedAt=0, verifyDone=false, verifyPolling=false, verifyGen=0;
function verifyMsg(kind,text){
  const err=$('#verifyError'),ok=$('#verifyOk');
  if(err){err.hidden=kind!=='error';err.textContent=kind==='error'?text:'';}
  if(ok){ok.hidden=kind!=='ok';ok.textContent=kind==='ok'?text:'';}
}
function stopVerifyTimers(){clearInterval(verifyPollTimer);clearInterval(verifyTickTimer);verifyPollTimer=verifyTickTimer=null;}
function openVerify(){
  const m=$('#verifyModal');if(!m)return;
  verifyGen++;stopVerifyTimers();verifyDone=false;
  $('#verifyStep1').hidden=false;$('#verifyCodeArea').hidden=true;$('#verifyStep2').hidden=true;verifyMsg('','');
  m.classList.add('open');
  setTimeout(()=>$('#verifyUsername')?.focus(),50);
}
function closeVerify(){verifyGen++;stopVerifyTimers();$('#verifyModal')?.classList.remove('open');}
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
  if(verifyDone||verifyPolling)return;
  verifyPolling=true;const gen=verifyGen;
  try{
    const r=await fetch('/api/verify/check',{method:'POST',signal:timeoutSignal(20000)});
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
  }catch{ if(manual&&gen===verifyGen)verifyMsg('error','連不上伺服器，自動偵測會繼續重試，請稍等。'); }
  finally{verifyPolling=false;}
}
async function verifyStart(){
  if(verifyBusy)return;
  const username=($('#verifyUsername').value||'').trim().replace(/^@/,'');
  if(!/^[A-Za-z0-9_]{3,20}$/.test(username)){verifyMsg('error','username 格式不正確（3–20 字，英數字與底線）。');return;}
  verifyBusy=true;const btn=$('#verifyStartBtn');btn.disabled=true;btn.textContent='查詢帳號中…';verifyMsg('','');
  try{
    const gen=verifyGen;const r=await fetch('/api/verify/start',{method:'POST',headers:{'content-type':'application/json'},signal:timeoutSignal(30000),body:JSON.stringify({username})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error((typeof j.error==='string'&&j.error)||('取得驗證碼失敗（HTTP '+r.status+'），請稍後再試。'));
    if(gen!==verifyGen||!$('#verifyModal')?.classList.contains('open'))return;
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
    const r=await fetch('/api/auth/me',{signal:timeoutSignal(20000)});
    const j=await r.json().catch(()=>({}));
    authConfigured=r.ok?!!j.configured:false;
    authUser=r.ok&&j.user&&typeof j.user==='object'?j.user:null;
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
    el.innerHTML='<div class="emptybox"><b>尚未驗證帳號</b><p>下一步：按頁首「驗證我的帳號」，把驗證碼存成 outfit 名稱即可完成，不用密碼。驗證後你估價過的帳號會記錄在這裡。</p></div>';
    return;
  }
  if(note)note.textContent=authUser.username+' 估價過的帳號（最近 100 筆）。';
  el.innerHTML=(myHistory.length?table(['時間','帳號','合理市場價','模式'],myHistory.map(h=>`<tr><td>${esc(String(h.created_at||'').slice(0,16).replace('T',' '))}</td><td>${esc(h.username)}</td><td class="num">${h.success===false?'查詢失敗':nt(h.estimate_twd)}</td><td>${h.mode==='batch'?'批次':'單一'}</td></tr>`))
    :'<div class="emptybox"><b>尚無搜尋紀錄</b><p>下一步：到「單一估價」估一個帳號，紀錄就會出現在這裡。</p></div>')
    +(myHistory.length?'<div class="controls"><button class="btn ghost small" id="clearHistory" type="button">清除我的搜尋紀錄</button></div>':'');
  const btn=$('#clearHistory');
  if(btn)btn.onclick=async()=>{
    if(!await confirmModal('清除搜尋紀錄',{desc:'確定清除你的全部搜尋紀錄？清除後無法復原，快照和刊登不受影響。',confirmText:'確定清除',danger:true}))return;
    try{
      btn.disabled=true;const r=await fetch('/api/user-data?action=history',{method:'DELETE',signal:timeoutSignal(30000)});
      if(!r.ok)throw new Error('HTTP '+r.status);
      myHistory=[];renderHistory();
    }catch{toast('清除失敗，紀錄還在。請檢查網路後再試一次。','err');if(document.contains(btn))btn.disabled=false;}
  };
}
async function refreshHistory(){
  if(!authUser)return;
  try{
    const r=await fetch('/api/user-data',{signal:timeoutSignal(30000)});
    if(!r.ok)return;
    const j=await r.json().catch(()=>({}));
    myHistory=Array.isArray(j.history)?j.history:myHistory;
    renderHistory();
  }catch{}
}

async function fetchAll(username,onStep){
  const steps={profile:'基本資料',collectibles:'收藏品',inventory:'庫存飾品',bundles:'角色禮包',gamepasses:'Game Pass'};
  const state={};const draw=()=>onStep&&onStep(steps,state);draw();
  state.profile='run';draw();
  const profile=await api('/api/profile?username='+encodeURIComponent(username));
  if(!profile.user||typeof profile.user!=='object'||profile.user.id==null||!profile.user.name)
    throw new Error('查不到這個帳號。請確認 username 拼寫正確（不是顯示名稱），或貼上 profile 連結再試。');
  state.profile='done';draw();
  const id=profile.user.id;const data={profile};
  await Promise.all(['collectibles','inventory','bundles','gamepasses'].map(async k=>{
    state[k]='run';draw();
    try{data[k]=await api(`/api/${k}?userId=${id}`);state[k]='done';}
    catch(e){data[k]={error:e.message};state[k]='fail';}
    draw();
  }));
  const objs=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[];
  profile.groups=objs(profile.groups);profile.wearing=objs(profile.wearing);
  profile.outfits=objs(profile.outfits);profile.games=objs(profile.games);
  profile.previousNames=Array.isArray(profile.previousNames)?profile.previousNames.filter(x=>typeof x==='string'):[];
  profile.counts=(profile.counts&&typeof profile.counts==='object')?profile.counts:{};
  data.fetchedAt=new Date().toISOString();
  return data;
}

// ---------- valuation ----------
const WORDS=new Set('king queen dark light fire water star moon sun dragon wolf cat dog fox bear lion tiger ghost shadow storm thunder blade heart soul dream night day sky ocean earth wind rain snow ice gold silver ruby diamond royal epic legend hero magic power speed turbo hyper super mega ultra cool pro master chief captain pirate ninja samurai knight wizard witch angel demon devil god lord lady prince princess baby cute sweet happy lucky funny crazy wild free true real best top ace rex max leo sam tom ben tim joe bob rob dan kim amy ann sue zoe mia eva ivy joy'.split(' '));
function nameAnalysis(name,prevCount){
  name=String(name||'');const n=name.toLowerCase(),len=name.length,letters=(name.match(/[a-z]/gi)||[]).length,digits=(name.match(/[0-9]/g)||[]).length,under=name.includes('_');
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
  if(!(created instanceof Date)||isNaN(created))return{valueR:0,tier:'建立日期不明',basis:'建立日期無法取得，帳齡不計價',verified:false,createdYear:0};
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
  for(const k of['groups','wearing','outfits','games'])if(!Array.isArray(prof[k]))prof[k]=[];else prof[k]=prof[k].filter(x=>x&&typeof x==='object');
  if(!Array.isArray(prof.previousNames))prof.previousNames=[];
  if(!prof.counts||typeof prof.counts!=='object')prof.counts={};
  const created=new Date(u.created),ageYears=isNaN(created)?0:Math.max(0,(Date.now()-created)/31557600000);
  const name=nameAnalysis(u.name,prof.previousNames.length);
  const ageInfo=ageValue(created);const ageR=ageInfo.valueR;
  const followers=Math.max(0,num(prof.counts.followers));
  const socialR=Math.round(Math.min(3000,Math.max(0,(Math.log10(followers+1)-3))*300)+Math.min(2000,prof.groups.filter(g=>g.owned).reduce((s,g)=>s+Math.log10(Math.max(0,num(g.memberCount))+1)*100,0))+Math.min(200,Math.max(0,num(prof.counts.friends))));
  // collectibles
  const coll=(Array.isArray(data.collectibles?.items)?data.collectibles.items:[]).filter(x=>x&&typeof x==='object').map(x=>{
    const basis=Math.max(0,num(x.rolimons?.value)||num(x.rap));const qty=Math.max(0,num(x.qty,1));
    const serialBonus=Array.isArray(x.serials)&&x.serials.some(s=>s>0&&s<=100)?1.05:1;
    return{...x,qty,serials:Array.isArray(x.serials)?x.serials:[],basis,contribR:basis*qty*p.collectibleRate*serialBonus,serialBonus};
  }).sort((a,b)=>b.contribR-a.contribR);
  const collR=coll.reduce((s,x)=>s+x.contribR,0),rapTotal=coll.reduce((s,x)=>s+Math.max(0,num(x.rap))*x.qty,0);
  // bundles
  const bundles=(Array.isArray(data.bundles?.owned)?data.bundles.owned:[]).filter(b=>b&&typeof b==='object').map(b=>({...b,contribR:num(b.market)>0?num(b.market)*p.bundleMarketRate:Math.max(0,num(b.price))*p.bundleEstimateRate,estimated:!(num(b.market)>0)})).sort((a,b)=>b.contribR-a.contribR);
  const bundleR=bundles.reduce((s,x)=>s+x.contribR,0);
  const bundleItemIds=new Set(bundles.flatMap(b=>b.items||[]));
  const collIds=new Set(coll.map(x=>x.assetId));
  // inventory accessories
  const invItems=(Array.isArray(data.inventory?.items)?data.inventory.items:[]).filter(x=>x&&typeof x==='object').map(x=>{
    let status='counted';
    if(collIds.has(x.id))status='已計入收藏品';
    else if(bundleItemIds.has(x.id))status='禮包內含部件';
    else if(x.limited)status='Limited（收藏品計價）';
    else if(x.price==null&&!x.marketPrice&&!(x.estimatePrice>0))status='無價格資料';
    return{...x,status};
  });
  const official=invItems.filter(x=>x.status==='counted'&&x.official&&(num(x.price)>0||num(x.marketPrice)>0||num(x.estimatePrice)>0))
    .map(x=>{
      // toy code/禮品卡/活動限定：第三方市場價優先（×收藏品變現率），不用官方價；
      // 無第三方價用保守推估。一般商店官方飾品維持售價×0.9、下架+35%。
      if(num(x.marketPrice)>0)return{...x,basisR:num(x.marketPrice),contribR:num(x.marketPrice)*p.collectibleRate};
      if(x.promo)return{...x,basisR:Math.max(0,num(x.estimatePrice)),contribR:num(x.estimatePrice)>0?num(x.estimatePrice)*p.collectibleRate:0};
      return{...x,basisR:Math.max(0,num(x.price)),contribR:Math.max(0,num(x.price))*p.officialRate*(x.forSale?1:1+p.offSalePremium)};
    }).sort((a,b)=>b.contribR-a.contribR);
  const officialR=official.reduce((s,x)=>s+x.contribR,0);
  const ugcRaw=invItems.filter(x=>x.status==='counted'&&!x.official&&num(x.price)>0).sort((a,b)=>num(b.price)-num(a.price));
  let ugcR=0;const ugc=ugcRaw.map((x,i)=>{let c=num(x.price)*p.ugcRate/Math.sqrt(i+1);c=Math.min(c,Math.max(0,p.ugcCap-ugcR));ugcR+=c;return{...x,contribR:c};});
  // game passes
  const gps=[];
  const gpList=(Array.isArray(data.gamepasses?.ownedAll)?data.gamepasses.ownedAll:(Array.isArray(data.gamepasses?.games)?data.gamepasses.games:[]).filter(g=>g&&typeof g==='object').flatMap(g=>(Array.isArray(g.owned)?g.owned:[]).filter(x=>x&&typeof x==='object').map(x=>({...x,game:g.game})))).filter(x=>x&&typeof x==='object');
  for(const pass of gpList){
    let coef=1,basis='即時官方價×'+p.gamepassRate+' 推估（無第三方資料）';
    const _basisR=Math.max(0,num(pass.priceBasis??pass.price));
    if(num(pass.thirdPartyR)>0&&_basisR>0&&p.gamepassRate>0){coef=num(pass.thirdPartyR)/(_basisR*p.gamepassRate);basis=(pass.thirdPartySource||'第三方市場價')+'；帳號轉售實現率計入';}
    else if(num(pass.thirdPartyR)>0){basis=(pass.thirdPartySource||'第三方市場價')+'；帳號轉售實現率計入';}
    if(pass.capped)basis+='；價格異常高（疑似捐贈型），以 '+fmt(pass.priceBasis)+' R$ 封頂計價';
    if(pass.excluded)basis=pass.excluded;
    else if(pass.price==null)basis='無價格資料（已下架），不計價';
    const basisR=_basisR;
    gps.push({...pass,coef,basis,contribR:pass.excluded||pass.price==null?0:num(basisR>0?basisR*p.gamepassRate*coef:(num(pass.thirdPartyR)>0?num(pass.thirdPartyR):0))});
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
   ['Rolimons 第三方價格',coll?.rolimons?'已檢測':'無法檢測',coll?.rolimons?`Rolimons 追蹤 ${fmt(coll.rolimons.covered)}/${fmt(coll.unique)} 種，其中 ${coll.rolimons.valueAssigned ?? '—'} 種有定價 value，其餘以 RAP 計`:(coll?.roliError||'無法取得')],
   ['公開庫存全分類',inv?.error?'檢測失敗':'已檢測',inv?(Array.isArray(inv.categories)?inv.categories:[]).filter(c=>c&&c.status==='ok').length+'/'+(Array.isArray(inv.categories)?inv.categories.length:0)+' 分類成功，共 '+fmt(inv.totalItems)+' 件':''],
   ['飾品逐件查價',inv?'已檢測':'檢測失敗',inv?`第三方市場價 ${inv.marketOk||0} 件（Rolimons／RBXInvest／Eldorado／G2G／PlayerAuctions／Adurite 等）、即時官方價 ${inv.pricedOk||0} 件、推估 ${inv.estimateCount||0} 件，共覆蓋 ${inv.coveredCount??inv.pricedOk??0}/${inv.pricedTotal||0} 件（${String(inv.fetchedAt||'').slice(0,16).replace('T',' ')} 查核）`:''],
   ['官方飾品計價',st(true),v.official.length+' 件'],
   ['UGC 飾品計價',st(true),v.ugc.length+' 件（封頂 '+fmt(params.ugcCap)+' R$）'],
   ['角色禮包檢查',bun?.error?'檢測失敗':'已檢測',bun?`檢查 ${bun.checked||0} 個，持有 ${(bun.owned||[]).length} 個`:''],
   ['角色禮包市場價',st(true),'Headless/Korblox 有市場價，其餘推估標示'],
   ['Game Pass 檢查',gp?.error?'檢測失敗':gp?.blocked?'無法檢測':'已檢測',gp?.blocked?'庫存未公開':gp?`即時發現持有 ${gp.totalOwned||0} 個，第三方市場價 ${gp.thirdPartyExactCount||0} 個、第三方行情推估 ${gp.thirdPartyEstimateCount||0} 個（${gp.thirdPartyCheckedAt||''} 查核，掛單價）`:''],
   ['官方圖片',st(true),'飾品 '+(inv?(inv.thumbCovered||0)+'/'+(inv.pricedTotal||0):'—')+'，收藏品 '+v.coll.filter(x=>x.thumb).length+'/'+v.coll.length],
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
function thumbHtml(x,size){if(!x||!x.thumb)return '<div class="thumbph">官方無圖</div>';const k='i'+(++itemSeq);itemStore.set(k,x);if(itemStore.size>10000)itemStore.delete(itemStore.keys().next().value);return `<img class="thumb" loading="lazy" src="${esc(x.thumb)}" alt="${esc(x.name||'')}" data-item-key="${k}" tabindex="0" role="button">`;}
document.addEventListener('click',e=>{const im=e.target.closest('[data-item-key]');if(im&&itemStore.has(im.dataset.itemKey))showItem(itemStore.get(im.dataset.itemKey));});
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const im=e.target.closest&&e.target.closest('[data-item-key]');if(im&&itemStore.has(im.dataset.itemKey))showItem(itemStore.get(im.dataset.itemKey));}if(e.key==='Escape'){if($('#verifyModal')?.classList.contains('open'))closeVerify();$$('.modal.open').forEach(m=>m.classList.remove('open'));}});
window.showItem=function(x){if(!x)return;const mb=$('#modalBody'),md=$('#modal');if(!mb||!md)return;mb.innerHTML=`${x.thumb?`<img src="${esc(x.thumb)}" alt="">`:'<p class="muted">官方無圖</p>'}<h3>${esc(x.name||'')}</h3><p class="small muted">圖片來源：${esc(x.thumbSource||'無')}<br>${x.price!=null?'官方售價 '+fmt(x.price)+' R$<br>':''}${x.priceSource?'價格來源：'+esc(x.priceSource)+'<br>':''}${x.marketPrice?'第三方市場價 '+fmt(x.marketPrice)+' R$<br>':''}${x.contribR!=null?'計入價值 '+fmt(x.contribR)+' R$（'+nt(x.contribR*params.rate)+'）<br>':''}${x.creator&&x.creator.name?'創作者：'+esc(x.creator.name):''}</p>`;md.classList.add('open');};
function table(headers,rows){return `<div class="tblwrap"><table><thead><tr>${headers.map(h=>`<th class="${h==='計入價值'||h==='計入 R$'?'num':''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${headers.length}" class="empty">無資料</td></tr>`}</tbody></table></div>`;}
const PRICE_HINTS={'保守價':'賣得比較保守時的底價參考','樂觀價':'遇到喜歡的買家時可能賣到的高價','快速成交價':'想快點賣掉、降價求售的參考','刊登參考價':'刊登出售時標的價格，留議價空間'};
function renderResult(){
  if(!current)return;
  const data=current,v=compute(data),prof=data.profile,u=prof.user,chk=checklist(data,v);
  const comp=Object.entries(v.groups).filter(([,val])=>val>0);
  const compTotal=comp.reduce((s,[,val])=>s+val,0)||1;
  const missingImgs=[...v.invItems.filter(x=>!x.thumb).map(x=>x.name||('#'+x.id)),...v.coll.filter(x=>!x.thumb).map(x=>x.name)];
  const demandTxt=['','很低','低','普通','高','很高'],trendTxt=['','大跌','下跌','穩定','上升','大漲'];
  const sections={
  '總覽':()=>`<p class="small muted stepnote">這頁是總覽：先看上方「合理市場價」，再往下看基本資料、名字與帳齡價值、風險調整。想看每一件物品值多少，點上面的「收藏品／飾品／Game Pass」分頁。</p><div class="grid g2">
    <div class="card"><h3>基本資料</h3><p>User ID：${esc(u.id)}<br>建立：${String(u.created).slice(0,10)}（帳齡 ${v.ageYears.toFixed(1)} 年）<br>顯示名稱：${esc(u.displayName)} ${u.hasVerifiedBadge?'<span class="badge good">驗證徽章</span>':''} ${u.isBanned?'<span class="badge bad">已封禁</span>':''}<br>好友 ${fmt(prof.counts.friends)}・追蹤者 ${fmt(prof.counts.followers)}・追蹤中 ${fmt(prof.counts.following)}<br>庫存公開：${prof.canViewInventory===true?'是':prof.canViewInventory===false?'否':'未知'}<br>線上狀態：${esc(prof.presence?.lastLocation||'無法取得')}</p>
    <p class="small muted">${esc(prof.user.description||'（簡介：公開端點無法取得）')}</p>
    <p class="small">曾用名：${prof.previousNames.length?prof.previousNames.map(esc).join('、'):'無'}</p></div>
    <div class="card"><h3>名字分析</h3><p>分類 ${v.name.cls}・${v.name.len} 字・母音比例 ${(v.name.vowelRatio*100).toFixed(0)}%<br>可唸性：${v.name.pronounceable?'佳':'普通'}・英文單字：${v.name.isWord?'是':'否'}<br>名字價值：${fmt(v.name.valueR)} R$（${nt(v.name.valueR*params.rate)}）<br><span class="small muted">${v.name.reasons.join('；')||'無加成'}</span></p>
    <h3>帳齡價值</h3><p>${v.ageInfo.createdYear} 年建立（${v.ageInfo.tier}）・帳齡 ${v.ageYears.toFixed(1)} 年<br>帳齡價值：${fmt(v.ageR)} R$（${nt(v.ageR*params.rate)}）<br><span class="small muted">依據：${esc(v.ageInfo.basis)}</span></p>
    <h3>穿戴中（${prof.wearing.length} 件，不重複計價）</h3><div>${prof.wearing.map(x=>thumbHtml(x)).join(' ')||'<span class="muted">無</span>'}</div>
    <p class="small muted">Outfits ${prof.outfits.length} 套；頭像類型 ${esc(prof.avatar?.type||'—')}</p></div>
    <div class="card"><h3>風險調整</h3>${v.risks.length?v.risks.map(r=>`<p>${esc(r.label)} <b class="${r.pct<0?'err':'ok'}">${r.pct}%</b></p>`).join(''):'<p class="muted">無風險調整</p>'}<p>合計 <b>${v.riskPct}%</b></p></div>
    ${healthCardHtml(data,v)}${explainCardHtml(data,v,chk)}
    <div class="card" data-similar-estimate="${esc(u.name)}" id="similarCard" hidden><h3>相似成交參考</h3><div id="similarBody" class="small muted">載入中…</div></div>
    <div class="card"><h3>活動時間軸（推估）</h3><p>${String(u.created).slice(0,4)} 建立帳號 → 帳齡 ${v.ageYears.toFixed(1)} 年<br>自製遊戲 ${prof.games.length} 個、群組 ${prof.groups.length} 個、Outfits ${prof.outfits.length} 套<br><span class="small muted">最後活躍依線上狀態推估：${esc(prof.presence?.lastLocation||'無法取得')}</span></p></div>
  </div>`,
  '收藏品':()=>`<div class="card"><h3>收藏品逐件（${v.coll.length} 種，RAP 總和 ${fmt(v.rapTotal)} R$）</h3>
    <p class="small muted">RAP 是 Roblox 官方的近期平均成交價（Recent Average Price），value 是 Rolimons 的第三方估值，兩者都不是保證成交價。第三方價格來源：Rolimons${data.collectibles?.rolimons?'（'+esc(data.collectibles.rolimons.fetchedAt)+'，追蹤 '+data.collectibles.rolimons.covered+'/'+v.coll.length+' 種、'+(data.collectibles.rolimons.valueAssigned ?? '—')+' 種有定價 value，未定價者依 Rolimons 慣例以 RAP 計價）':'（無法取得，改用 RAP）'}。計入 = value（或 RAP）× 數量 × ${params.collectibleRate}。${v.coll.length>500?'明細僅顯示前 500 種，計價包含全部。':''}</p>
    ${data.collectibles?.blocked?'<p class="err">庫存未公開，收藏品無法檢測。</p>':table(['圖','名稱','數量','RAP','Rolimons value','Demand','Trend','標記','計入價值'],v.coll.slice(0,500).map(x=>`<tr><td>${thumbHtml(x)}</td><td>${esc(x.name)}${x.serials.length?`<div class="small muted">序號 ${esc(x.serials.slice(0,20).join(', '))}${x.serials.length>20?'…共 '+x.serials.length+' 個':''}</div>`:''}</td><td>${x.qty}</td><td class="num">${fmt(x.rap)}</td><td class="num">${x.rolimons?.value?fmt(x.rolimons.value):(x.rolimons?'<span class="small muted">未定價・以 RAP 計</span>':'<span class="small muted">Rolimons 未追蹤・以 RAP 計</span>')}</td><td>${x.rolimons?demandTxt[x.rolimons.demand]||'—':'—'}</td><td>${x.rolimons?trendTxt[x.rolimons.trend]||'—':'—'}</td><td>${x.rolimons?.projected?'<span class="badge bad">Projected</span>':''}${x.rolimons?.hyped?'<span class="badge warn">Hyped</span>':''}${x.rolimons?.rare?'<span class="badge good">Rare</span>':''}</td><td class="num">${nt(x.contribR*params.rate)}</td></tr>`))}</div>`,
  '飾品':()=>`<div class="card"><h3>飾品（官方 ${v.official.length} 件計入 ${nt(v.officialR*params.rate)}；UGC ${v.ugc.length} 件計入 ${nt(v.ugcR*params.rate)}）</h3>
    <p class="small muted">有第三方市場價的官方飾品（含 toy code／禮品卡／活動限定）用第三方價×${params.collectibleRate} 計入，來源逐件標示（Rolimons／RBXInvest／Eldorado.gg／G2G／PlayerAuctions／U7BUY／ZeusX／Adurite／GGWTB／eBay，2026-12-14 查核，刊登價普遍高於成交價）；無第三方價的一般官方飾品維持即時售價×${params.officialRate}、下架再加 ${params.offSalePremium*100}% 溢價並標示。UGC：${params.ugcRate} 低折算、遞減、封頂 ${fmt(params.ugcCap)} R$。價格查核時間 ${esc(String(data.inventory?.fetchedAt||'').slice(0,16).replace('T',' '))}。已計入收藏品/禮包部件不重複計算（${v.invItems.filter(x=>x.status!=='counted').length} 件排除）。</p>
    <div class="controls no-print"><input type="text" id="accSearch" aria-label="搜尋飾品" placeholder="搜尋飾品，例：Dominus" value="${esc(accSearch)}">
    <select id="accFilter" aria-label="飾品篩選"><option value="all">全部</option><option value="官方" ${accFilter==='官方'?'selected':''}>官方</option><option value="UGC" ${accFilter==='UGC'?'selected':''}>UGC</option></select>
    <select id="accSort" aria-label="飾品排序"><option value="value">依計入價值</option><option value="price" ${accSort==='price'?'selected':''}>依售價</option></select>
    <button class="btn ghost small" id="accToggle">${accView==='list'?'圖格檢視':'清單檢視'}</button></div>
    <div id="accBody">${accBodyHtml(v)}</div>
    <p class="small muted" id="accCapNote"></p></div>`,
  '角色禮包':()=>`<div class="card"><h3>角色禮包（檢查 ${data.bundles?.checked||0} 個官方禮包，持有 ${v.bundles.length} 個）</h3>
    <p class="small muted">看市場價：Headless 25,000 R$、Korblox 8,500 R$（第三方市場價）×${params.bundleMarketRate}；其餘無市場價以原價×${params.bundleEstimateRate} 推估並標示。</p>
    ${table(['圖','名稱','原價 R$','市場價 R$','來源','計入價值'],v.bundles.map(b=>`<tr><td>${thumbHtml(b)}</td><td>${esc(b.name)}</td><td class="num">${fmt(b.price)}</td><td class="num">${b.market?fmt(b.market):'—'}</td><td class="small">${b.market?esc(b.marketSource):'<span class="badge warn">無市場價・推估</span>'}</td><td class="num">${nt(b.contribR*params.rate)}</td></tr>`))}</div>`,
  'Game Pass':()=>`<div class="card"><h3>Game Pass（即時發現持有 ${v.gps.length} 個）</h3>
    <p class="small muted">即時抓帳號實際擁有的全部通行證（不限固定 10 遊戲），大量對照第三方市場價：Blox Fruits／RIVALS 熱門通行證以 Eldorado.gg／G2G／PlayerAuctions／U7BUY／ZeusX 等多來源刊登中位數計價，其餘依第三方代送行情共識推估並標示，帳號轉售實現率計入；查不到的才用即時官方價×${params.gamepassRate}。捐贈型防灌水：自己建立的不計價、單一通行證以 ${fmt(data.gamepasses?.priceCap||10000)} R$ 封頂。查核時間 ${esc(String(data.gamepasses?.fetchedAt||'').slice(0,16).replace('T',' '))}。${data.gamepasses?.blocked?'庫存未公開，無法檢測。':''}</p>
    ${table(['圖','遊戲／創作者','名稱','即時官方價 R$','價格來源／折算依據','計入價值'],v.gps.slice(0,500).map(x=>`<tr><td>${thumbHtml(x)}</td><td>${esc(x.game)}</td><td>${esc(x.name)}${x.isForSale?'':' <span class="badge warn">已下架</span>'}</td><td class="num">${fmt(x.price)}</td><td class="small">${esc(x.priceSource||'即時官方價')}；${esc(x.basis)}</td><td class="num">${nt(x.contribR*params.rate)}</td></tr>`))}
    <p class="small muted">固定 10 遊戲對照檢查數：${(Array.isArray(data.gamepasses?.games)?data.gamepasses.games:[]).filter(g=>g&&typeof g==='object').map(g=>esc(g.game)+' '+(g.checked||0)).join('・')}。${v.gps.length>500?'明細僅顯示前 500 個，計價包含全部。':''}</p></div>`,
  '庫存':()=>`<div class="card"><h3>公開庫存全分類（${Array.isArray(data.inventory?.categories)?data.inventory.categories.length:0} 類，共 ${fmt(data.inventory?.totalItems||0)} 件）</h3>
    ${table(['分類','件數','狀態'],(Array.isArray(data.inventory?.categories)?data.inventory.categories:[]).filter(c=>c&&typeof c==='object').map(c=>`<tr><td>${esc(c.label)}（${esc(c.typeId)}）</td><td class="num">${fmt(c.count)}</td><td>${c.status==='ok'?'<span class="badge good">已檢測</span>':c.status==='blocked'?'<span class="badge bad">未公開</span>':'<span class="badge warn">失敗</span>'}</td></tr>`))}
    <h3>庫存價值 Top 10</h3><div class="itemgrid">${[...v.official,...v.ugc].sort((a,b)=>b.contribR-a.contribR).slice(0,10).map(x=>`<div class="itemcard">${x.thumb?`<img loading="lazy" src="${esc(x.thumb)}" alt="${esc(x.name||'')}">`:'<div class="thumbph" style="width:96px;height:96px;margin:auto">官方無圖</div>'}<div class="nm">${esc(x.name||'')}</div><div>${nt(x.contribR*params.rate)}</div></div>`).join('')}</div></div>`,
  '社群・創作':()=>`<div class="grid g2"><div class="card"><h3>群組（${prof.groups.length}）</h3>
    ${table(['圖','名稱','成員','職位'],prof.groups.map(g=>`<tr><td>${thumbHtml(g)}</td><td>${esc(g.name)}${g.owned?' <span class="badge good">擁有者</span>':''}</td><td class="num">${fmt(g.memberCount)}</td><td>${esc(g.role)}</td></tr>`))}</div>
    <div class="card"><h3>自製遊戲（${prof.games.length}）</h3>
    ${table(['圖','名稱','造訪','收藏','遊玩中'],prof.games.map(g=>`<tr><td>${thumbHtml(g)}</td><td>${esc(g.name)}</td><td class="num">${fmt(g.visits)}</td><td class="num">${fmt(g.favorites)}</td><td class="num">${fmt(g.playing)}</td></tr>`))}</div></div>`,
  '檢測清單':()=>`<div class="card"><h3>完整檢測清單（${chk.rows.length} 項，信心分數 ${chk.score}/100）</h3>${confidenceHtml(data,v,chk)}
    ${table(['項目','狀態','說明'],chk.rows.map(r=>`<tr><td>${esc(r[0])}</td><td><span class="badge ${r[1]==='已檢測'?'good':r[1]==='無法檢測'||r[1]==='檢測失敗'?'bad':'warn'}">${r[1]}</span></td><td class="small">${esc(r[2])}</td></tr>`))}
    <h3>仍缺圖清單（${missingImgs.length} 件）</h3><p class="small muted">已查官方 thumbnails（150/420）與 Rolimons 備援仍無圖：${missingImgs.slice(0,60).map(esc).join('、')||'無'}${missingImgs.length>60?'…':''}</p></div>`,
  '補填・模型':()=>`<div class="grid g2"><div class="card no-print"><h3>補填（公開資料查不到，即時重算）</h3><p class="small muted">補填設定會保留在本機，驗證帳號後同步到雲端；換一個帳號估價前請確認內容是否適用。</p>
    <label class="f" for="supRobux">Robux 餘額</label><input type="number" id="supRobux" min="0" placeholder="例：5000（沒有就填 0）" value="${esc(supplement.robux)}"><p class="small muted fieldhint">帳號裡剩下的 Robux 餘額，公開資料查不到，要自己看帳號填。</p>
    <label class="f" for="supEmail">信箱綁定</label><select id="supEmail"><option value="unknown">未知（不調整）</option><option value="unbound" ${supplement.email==='unbound'?'selected':''}>未綁定，可綁買家信箱（不折價，價格最高）</option><option value="changeable" ${supplement.email==='changeable'?'selected':''}>可換綁，可換成買家信箱（-5%）</option><option value="bound" ${supplement.email==='bound'?'selected':''}>已綁定，不可換綁（-25%）</option></select>
    <label class="f" for="supPremium">Premium</label><select id="supPremium"><option value="unknown">未知</option><option value="yes" ${supplement.premium==='yes'?'selected':''}>有</option><option value="no" ${supplement.premium==='no'?'selected':''}>無</option></select>
    <h4>遊戲內物品/角色/寵物（手動）</h4><p class="small muted">第三方價格表參考：<a href="https://bloxfruitsprices.com/" target="_blank" rel="noopener">Blox Fruits 價格</a>・<a href="https://www.rolimons.com/" target="_blank" rel="noopener">Rolimons</a></p>
    <div id="manualRows">${supplement.manual.map((m,i)=>`<div class="controls"><input type="text" data-mi="${i}" data-mf="name" value="${esc(m.name)}" placeholder="名稱，例：龍果"><input type="number" min="0" data-mi="${i}" data-mf="value" value="${esc(m.value)}" placeholder="價值 NT$，例：800"><button class="btn ghost small" type="button" data-manual-del="${i}">刪除</button></div>`).join('')}</div>
    <div class="controls"><button class="btn ghost small" id="manualAdd">＋新增一項</button><button class="btn small" id="supApply">套用重算</button></div></div>
    <div class="card"><h3>六種估價模型</h3>${table(['模型','估價'],Object.entries(v.models).map(([k,val])=>`<tr><td>${k}</td><td class="num">${nt(val)}</td></tr>`))}
    <h3>敏感度</h3><p class="small">匯率 ±20% 時合理價約 ${nt(v.marketNT*0.8)} – ${nt(v.marketNT*1.2)}（補填金額不隨匯率變動部分已包含，僅供參考）。</p></div></div>`,
  };
  const invBlocked=data.collectibles?.blocked||prof.canViewInventory===false||(Array.isArray(data.inventory?.categories)?data.inventory.categories:[]).some(c=>c&&c.status==='blocked');
  const invBanner=invBlocked?`<div class="invbanner"><b>⚠ 這個帳號的道具欄未公開，估價會被低估！</b><br>收藏品、飾品、角色禮包與 Game Pass 查不到，所以下面的價格不是完整價格。請先照教學把 Inventory visibility（道具欄可見範圍）改成 <b>Everyone（所有人）</b>（選 Friends 等其他選項不夠，必須 Everyone），等約 1 分鐘後重新估價。<br><a href="#inventoryGuide">看公開道具欄教學（電腦版／手機版）</a></div>`:'';
  const tabNames=Object.keys(sections);
  $('#result').innerHTML=invBanner+`<div class="card fade">
    <div class="summaryHead">${prof.avatarFull||prof.headshot?`<img class="avatar" loading="lazy" src="${esc(prof.avatarFull||prof.headshot)}" alt="${esc(u.name)} 頭像">`:''}
    <div style="flex:1;min-width:240px"><h2 style="margin:0">${esc(u.name)} <span class="muted" style="font-size:16px">${esc(u.displayName)}</span></h2>
    <div class="muted small" id="summaryMeta">帳齡 ${v.ageYears.toFixed(1)} 年・追蹤者 ${fmt(prof.counts.followers)}・信心分數 ${chk.score}/100</div>
    <div class="small muted">合理市場價</div><div class="big" id="mainPrice">${nt(v.prices['合理市場價'])}</div>
    <div class="small muted">匯率：${fxNote}・${fmt(v.totalR)} R$ 等值</div></div></div>
    <div class="pricecards" id="priceCards">${Object.entries(v.prices).filter(([k])=>k!=='合理市場價').map(([k,val])=>`<div class="pricecard" title="${PRICE_HINTS[k]||''}"><div class="plabel">${k}</div><b>${nt(val)}</b><div class="small muted">${PRICE_HINTS[k]||''}</div></div>`).join('')}</div>
    <p class="small muted stepnote">怎麼看：<b>合理市場價</b>是正常賣的參考價；想快點賣掉看<b>快速成交價</b>；要刊登出售可用<b>刊登參考價</b>（留一點議價空間）。實際成交還是看買家出價。</p>
    <h3>價值組成</h3><div class="compbar" id="compBar">${comp.map(([k,val],i)=>`<i style="width:${val/compTotal*100}%;background:${COLORS[i%COLORS.length]}" title="${k}"></i>`).join('')}</div>
    <div class="legend" id="compLegend">${comp.map(([k,val],i)=>`<span><i class="dot" style="background:${COLORS[i%COLORS.length]}"></i>${k} ${(val/compTotal*100).toFixed(1)}%<br><span class="muted">${nt(val*params.rate)}</span></span>`).join('')}</div>
    <div class="controls no-print"><button class="btn small" id="saveSnap">儲存快照</button><button class="btn ghost small" id="watchThis">追蹤價格</button><button class="btn ghost small" id="copyReport">複製報告</button></div>
    <details class="moreactions no-print"><summary>更多分享與匯出</summary><div class="controls"><button class="btn ghost small" id="shareCard">分享估價卡</button><button class="btn ghost small" id="discordShare">複製 Discord 分享文</button><button class="btn ghost small" id="exportCsv">匯出 Excel（CSV）</button><button class="btn ghost small" id="exportLong">匯出長圖</button><button class="btn ghost small" id="exportPdf">匯出 PDF 報告</button></div></details>
    <div id="snapDiff" class="small"></div>
  </div>
  <nav class="tabs no-print" id="resultTabs">${tabNames.map((t,i)=>`<button data-rt="${t}" class="${i===0?'on':''}">${t}</button>`).join('')}</nav>
  ${tabNames.map((t,i)=>`<div class="rtab" data-rt="${t}" role="tabpanel" ${i?'hidden':''}>${i?'':sections[t]()}</div>`).join('')}`;
  resultState={data,v,chk,sections,rendered:new Set([tabNames[0]]),active:tabNames[0]};
  lastV=v;lastChk=chk;
  $$('#resultTabs button').forEach(b=>{b.setAttribute('role','tab');b.setAttribute('aria-selected',b.classList.contains('on')?'true':'false');b.onclick=()=>activateResultTab(b.dataset.rt);});
  bindResultSection(tabNames[0]);loadSimilar(u.name,v);
  // count-up
  const el=$('#mainPrice'),target=v.prices['合理市場價'],t0=performance.now();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const tick=t=>{const k=Math.min(1,(t-t0)/520);el.textContent=nt(target*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);}
  const ec=$('#exportCsv');if(ec)ec.onclick=()=>exportDetailCsv(resultState.v);
  const elg=$('#exportLong');if(elg)elg.onclick=()=>exportLongImage(resultState.v);
  const ep=$('#exportPdf');if(ep)ep.onclick=()=>{toast('在列印視窗選「另存為 PDF」即可匯出報告');setTimeout(()=>window.print(),350);};
  $('#saveSnap').onclick=()=>saveSnapshot(resultState.v);
  const sc=$('#shareCard');if(sc)sc.onclick=()=>{shareCard(resultState.v);taskPoint('share');};
  const wt=$('#watchThis');if(wt)wt.onclick=()=>{addWatch(u.name,u.id,Math.round(resultState.v.marketNT));toast('已加入追蹤，到「更多工具」看價格變動');};
  $('#copyReport').onclick=()=>copyReport(resultState.v,resultState.chk);
  showSnapDiff(v);
}
function readSupplement(){
  const sr=$('#supRobux');if(sr)supplement.robux=Math.max(0,num(sr.value));
  const se=$('#supEmail');if(se)supplement.email=se.value||'unknown';
  const sp=$('#supPremium');if(sp)supplement.premium=sp.value||'unknown';
  $$('#manualRows input').forEach(inp=>{const i=+inp.dataset.mi;if(!supplement.manual[i])supplement.manual[i]={name:'',value:0};supplement.manual[i][inp.dataset.mf]=inp.dataset.mf==='value'?Math.max(0,num(inp.value)):inp.value;});
  sanitizeSupplement();
  ls.setItem('rv_supplement',JSON.stringify(supplement));
  ls.setItem('rv_supplement_updated_at',new Date().toISOString());
  queueSync('supplement');
}
function snapshots(){return safeList('rv_snapshots').filter(s=>typeof s.at==='string'&&typeof s.username==='string'&&s.username&&fin(s.marketNT));}
function saveSnapshot(v){
  const u=current.profile.user;const list=snapshots();
  const prev=list.find(s=>s.userId===u.id);
  if(prev&&prev.marketNT===Math.round(v.marketNT)&&Date.now()-new Date(prev.at)<60000){toast('剛儲存過相同快照');return;}
  const id=(crypto.randomUUID?crypto.randomUUID():'s'+Date.now()+'-'+Math.random().toString(36).slice(2,10));
  list.unshift({id,username:u.name,userId:u.id,at:new Date().toISOString(),marketNT:Math.round(v.marketNT),groups:Object.fromEntries(Object.entries(v.groups).map(([k,val])=>[k,Math.round(val*params.rate)]))});
  ls.setItem('rv_snapshots',JSON.stringify(list.slice(0,100)));queueSync('snapshots');toast('快照已儲存'+(authUser?'，並同步到雲端':''));showSnapDiff(v);
}
function showSnapDiff(v){
  const u=current.profile.user;const list=snapshots();const prev=list.find(s=>s.userId===u.id&&s.marketNT!==Math.round(v.marketNT))||list.find(s=>s.userId===u.id);
  const el=$('#snapDiff');if(!el)return;
  el.innerHTML=prev?`與上次快照（${prev.at.slice(0,10)}，${nt(prev.marketNT)}）相比：<b>${v.marketNT>=prev.marketNT?'+':''}${nt(v.marketNT-prev.marketNT)}</b>`:'尚無此帳號快照，可儲存後下次比較漲跌。';
}
function renderSnapshots(){
  const list=snapshots();
  const el=$('#snapList');if(!el)return;
  el.innerHTML=list.length?table(['時間','帳號','合理市場價','操作'],list.map((s,i)=>`<tr><td>${esc(fmtLocalTime(s.at))}</td><td>${esc(s.username)}</td><td class="num">${nt(s.marketNT)}</td><td><button class="btn ghost small" type="button" data-del-snap="${i}">刪除快照</button></td></tr>`)):'<div class="emptybox"><b>尚無快照</b><p>下一步：先在「單一估價」估一個帳號，在結果頁按「儲存快照」，之後回來這裡就能比較價格漲跌。</p></div>';
  el.querySelectorAll('[data-del-snap]').forEach(b=>b.onclick=()=>delSnap(+b.dataset.delSnap));
}
window.delSnap=async i=>{if(!await confirmModal('刪除這筆快照？',{desc:'刪除後這筆價格紀錄就沒了，無法復原；帳號本身和刊登不受影響。',confirmText:'確定刪除',danger:true}))return;const l=snapshots();const removed=l.splice(i,1)[0];ls.setItem('rv_snapshots',JSON.stringify(l));if(removed){const d=localDeletedSnaps();d.push(snapKey(removed));ls.setItem('rv_snapshot_deleted',JSON.stringify(d.slice(-500)));}queueSync('snapshots');renderSnapshots();renderTrend();};
async function copyReport(v,chk){
  const u=current.profile.user;
  const txt=`Roblox 帳號估價報告\n帳號：${u.name}（${u.displayName}）帳齡 ${v.ageYears.toFixed(1)} 年\n合理市場價：${nt(v.prices['合理市場價'])}\n保守 ${nt(v.prices['保守價'])}／樂觀 ${nt(v.prices['樂觀價'])}／快速成交 ${nt(v.prices['快速成交價'])}／刊登 ${nt(v.prices['刊登參考價'])}\n組成：${Object.entries(v.groups).filter(([,x])=>x>0).map(([k,x])=>k+' '+nt(x*params.rate)).join('、')}\n信心分數 ${chk.score}/100\n估價僅供參考，資料來源 Roblox 公開 API 與 Rolimons。`;
  try{await navigator.clipboard.writeText(txt);toast('報告已複製');}catch{await copyFallbackModal('複製以下報告',txt);}
}

// single search
let searchBusy=false;
{const f=$('#searchForm');if(f)f.onsubmit=async e=>{
  e.preventDefault();
  if(searchBusy)return;
  const username=normalizeUsername($('#username')?.value);
  if(!username){toast('先輸入 Roblox username（帳號名稱，不是顯示名稱），或貼上 profile 連結，再按開始估價。','err');$('#username')?.focus();return;}
  searchBusy=true;const go=$('#goBtn');const goLabel=go?.querySelector('[data-i18n]')||go;const goText=goLabel?goLabel.textContent:'';if(go)go.disabled=true;if(goLabel)goLabel.textContent='估價中…';$('#result').innerHTML='';$('#progress').scrollIntoView({behavior:'smooth',block:'start'});
  try{
    current=await fetchAll(username,(steps,state)=>{
      const done=Object.values(state).filter(s=>s==='done'||s==='fail').length;
      $('#progress').innerHTML=`<div class="card fade"><div class="bar"><i style="width:${done/5*100}%"></i></div><div class="progress" style="margin-top:14px">${Object.entries(steps).map(([k,label])=>`<div class="pstep ${state[k]||''}"><span class="st">${state[k]==='done'?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-11"/></svg>':state[k]==='fail'?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>':state[k]==='run'?'<span class="spin"></span>':'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8.5"/></svg>'}</span>${label}</div>`).join('')}</div><div class="skel" style="height:26px;width:46%;margin-top:20px"></div><div class="skel" style="height:14px;width:72%;margin-top:12px"></div><div class="skel" style="height:14px;width:58%;margin-top:8px"></div></div>`;
    });
    $('#progress').innerHTML='';renderResult();
    try{logSearch(current.profile.user.name,Math.round(compute(current).marketNT),'single',true);}catch{} taskPoint('valuation');rememberSuggest(current.profile.user.name);
  }catch(err){
    const plain=plainUsername(username);if(plain)logSearch(plain,null,'single',false);
    $('#progress').innerHTML=`<div class="card errcard fade"><span class="eic"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V13M12 16.5v.1"/></svg></span><p class="err" style="margin:0 0 6px">${esc(err.message)}</p><p class="muted small" style="margin:0 0 12px">下一步：確認 username 拼寫正確（要用帳號名稱，不是顯示名稱），網路正常後按「重新估價」。如果道具欄未公開，估價會偏低，先照首頁教學公開再查。</p><button class="btn small" type="button" id="searchRetry">重新估價</button></div>`;const rb=$('#searchRetry');if(rb)rb.onclick=()=>$('#searchForm').requestSubmit();}
  finally{searchBusy=false;const go=$('#goBtn');if(go)go.disabled=false;if(goLabel)goLabel.textContent=goText||'開始估價';}
};}

// batch
let batchRows=[],batchBusy=false;
{const b=$('#batchGo');if(b)b.onclick=async()=>{
  if(batchBusy)return;
  const allNames=($('#batchInput')?.value||'').split('\n').map(s=>normalizeUsername(s)).filter(Boolean);const names=allNames.slice(0,50);if(allNames.length>50)toast('批次上限 50 個，已截取前 50 個，其餘請分批查。');
  if(!names.length)return toast('先在框裡輸入 username，一行一個，再按開始批次估價。','err');
  batchBusy=true;const btn=$('#batchGo');btn.disabled=true;btn.textContent='批次估價中…';batchRows=[];
  try{
  // 併發 3（原逐一串行，50 個帳號要等很久）；結果依輸入順序放，
  // 重複名稱由 api() 快取/去重吸收，不重複打後端。
  let nextIdx=0,doneCount=0;
  const worker=async()=>{
    while(nextIdx<names.length){
      const i=nextIdx++;
      $('#batchProgress').textContent=`估價中 ${doneCount+1}/${names.length}：${names[i]}`;
      try{const d=await fetchAll(names[i]);const v=compute(d);batchRows[i]={username:d.profile.user.name,marketNT:Math.round(v.marketNT),rap:Math.round(v.rapTotal),coll:d.collectibles?.unique||0,error:''};
        logSearch(d.profile.user.name,Math.round(v.marketNT),'batch',true);}
      catch(e){batchRows[i]={username:names[i],marketNT:0,rap:0,coll:0,error:e.message};
        const plain=plainUsername(names[i]);if(plain)logSearch(plain,null,'batch',false);}
      doneCount++;renderBatch();
    }
  };
  await Promise.all(Array.from({length:Math.min(3,names.length)},worker));
  batchRows=batchRows.filter(Boolean);
  $('#batchProgress').textContent='完成：'+batchRows.filter(r=>!r.error).length+' 個成功'+(batchRows.some(r=>r.error)?'，'+batchRows.filter(r=>r.error).length+' 個失敗（備註欄有原因）':'')+'。';
  }finally{batchBusy=false;btn.disabled=false;btn.textContent='開始批次估價';const c=$('#batchCsv');if(c)c.disabled=!batchRows.length;}
};}
function renderBatch(){
  const rows=[...batchRows].sort((a,b)=>b.marketNT-a.marketNT);
  $('#batchResult').innerHTML=table(['帳號','合理市場價','RAP 總和','收藏品種數','備註'],rows.map(r=>`<tr><td>${esc(r.username)}</td><td class="num">${r.error?'—':nt(r.marketNT)}</td><td class="num">${fmt(r.rap)}</td><td class="num">${r.coll}</td><td class="small err">${esc(r.error)}</td></tr>`));
}
{const b=$('#batchCsv');if(b)b.onclick=()=>{
  const cell=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")+'"';
  const csv='username,marketNT_TWD,rap,collectibleTypes,error\n'+batchRows.map(r=>[r.username,r.marketNT,r.rap,r.coll,r.error].map(cell).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='roblox-valuation-batch.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};}


// ---------- v2.4 features ----------
// currency
(function(){
  const sel=$('#currencySel');if(!sel)return;sel.value=currency;
  sel.onchange=()=>{if(!CURRENCIES[sel.value])return;currency=sel.value;ls.setItem('rv_currency',currency);if(current)renderResult();renderSnapshots();renderWatch();updateAssetTotal();window.Platform?.rerenderAll?.();};
  fetch('https://api.frankfurter.app/latest?from=TWD&to=USD,HKD',{signal:timeoutSignal(15000)}).then(r=>r.ok?r.json():null).then(j=>{
    if(j&&j.rates&&fin(j.rates.USD)&&j.rates.USD>0&&fin(j.rates.HKD)&&j.rates.HKD>0){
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
    const vals=pts.map(p=>num(p.marketNT)),min=Math.min(...vals),max=Math.max(...vals),pad=(max-min)*0.15||Math.abs(max)*0.05||1;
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
function watchlist(){return safeList('rv_watchlist').filter(w=>typeof w.username==='string'&&w.username);}
function saveWatch(list){ls.setItem('rv_watchlist',JSON.stringify(list.slice(0,50)));ls.setItem('rv_watchlist_updated_at',new Date().toISOString());queueSync('watchlist');}
function addWatch(username,userId,lastNT){
  username=String(username||'').trim();if(!username)return;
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
let watchBusy=false;
async function refreshWatch(){
  if(watchBusy)return;
  const list=watchlist();if(!list.length)return toast('先輸入 username 按「加入追蹤」，再按重新估價比對。','err');
  watchBusy=true;const btn=$('#watchRefresh');if(btn){btn.disabled=true;btn.textContent='估價比對中…';}
  try{
  const out=[];
  for(const w of list){
    try{const d=await fetchAll(w.username);const v=compute(d);const now=Math.round(v.marketNT);
      const diff=w.lastNT?now-w.lastNT:null;
      out.push({...w,username:d.profile.user.name,userId:d.profile.user.id,lastNT:now,at:new Date().toISOString(),diff});
    }catch(e){out.push({...w,diff:null,error:e.message});}
  }
  for(const w of out){const prev=list.find(x=>x.username.toLowerCase()===w.username.toLowerCase());if(prev&&prev.lastNT>0&&w.diff!=null&&Math.abs(w.diff/prev.lastNT)>=0.05){const pct=(w.diff/prev.lastNT*100).toFixed(1);window.Platform?.notify?.('watchlist',w.username+' 估價變動 '+(w.diff>=0?'+':'')+pct+'%','由 '+nt(prev.lastNT)+' 變為 '+nt(w.lastNT),'watch-'+w.username.toLowerCase()+'-'+new Date().toISOString().slice(0,10),'tools');}}
  saveWatch(out.map(({diff,error,...w})=>w));
  const el=$('#watchList');
  el.innerHTML=table(['帳號','最新估價','漲跌'],out.map(w=>`<tr><td>${esc(w.username)}</td><td class="num">${w.error?'查詢失敗':nt(w.lastNT)}</td><td class="num">${w.diff==null?'—':`<b class="${w.diff>=0?'ok':'err'}">${w.diff>=0?'+':''}${nt(w.diff)}</b>`}</td></tr>`))
    +'<p class="small muted">已更新為最新估價，下次回訪再比對。站內提醒，無推播。</p>';
  }finally{watchBusy=false;if(btn){btn.disabled=false;btn.textContent='重新估價比對';}}
}
// safety check
let safetyBusy=false;
async function safetyCheck(){
  if(safetyBusy)return;
  const name=normalizeUsername($('#safetyInput')?.value);const el=$('#safetyResult');if(!el)return;
  if(!name){toast('先輸入賣家的 Roblox username，再按開始檢查。','err');$('#safetyInput')?.focus();return;}
  safetyBusy=true;const btn=$('#safetyGo');if(btn)btn.disabled=true;
  el.innerHTML=skeletonHtml(3);
  try{
    const d=await fetchAll(name);const prof=d.profile,u=prof.user;
    const ageYears=isNaN(new Date(u.created))?0:Math.max(0,(Date.now()-new Date(u.created))/31557600000);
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
  }catch(e){el.innerHTML=errorHtml(e.message+' 下一步：確認 username 正確、網路正常後按重試。');const r=el.querySelector('[data-retry]');if(r)r.onclick=safetyCheck;}
  finally{safetyBusy=false;if(btn)btn.disabled=false;}
}
// game assets estimator
let assetData=null,assetGame='blox-fruits',assetLoading=false;const assetPicked=new Set();
async function loadAssets(){
  if(assetData){renderAssets();return;}
  if(assetLoading)return;assetLoading=true;
  try{const j=await api('/game-assets.json');assetData=(Array.isArray(j)?j:[]).filter(x=>x&&typeof x==='object'&&x.name);renderAssets();}
  catch{const g=$('#assetGrid');if(g){g.innerHTML=errorHtml('遊戲資產價格資料載入失敗，下一步：檢查網路後按重試。');const r=g.querySelector('[data-retry]');if(r)r.onclick=()=>{assetData=null;loadAssets();};}}
  finally{assetLoading=false;}
}
function assetNT(x){return Math.max(0,num(x?.usd))*32;}
function renderAssets(){
  const el=$('#assetGrid');if(!el||!assetData)return;
  const items=assetData.filter(x=>x.game===assetGame);
  el.innerHTML='<div class="checkgrid">'+items.map(x=>{
    const key=x.game+'|'+x.name;
    return `<label class="checkitem"><input type="checkbox" data-asset="${esc(key)}" ${assetPicked.has(key)?'checked':''}><span><b>${esc(x.name)}</b><br><span class="small muted">US$${fmt(x.usd)}・約 ${nt(assetNT(x))}・來源 ${esc(x.source||'第三方刊登價')}</span></span></label>`;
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
    ls.setItem('rv_supplement',JSON.stringify(supplement));
    ls.setItem('rv_supplement_updated_at',new Date().toISOString());queueSync('supplement');
    assetPicked.clear();renderAssets();renderResult();
    $$('#mainTabs button').find(b=>b.dataset.tab==='single').click();
    toast('已加進補填並重新估價');
  };
  renderWatch();
});



// ================= v4.0 =================
let resultState=null,lastV=null,lastChk=null;
function taskPoint(task){if(!authUser)return;try{fetch('/api/user-data?action=task',{method:'POST',headers:{'content-type':'application/json'},keepalive:true,body:JSON.stringify({task})}).catch(()=>{});}catch{}}
function rememberSuggest(name){if(!name)return;const hist=safeParse('rv_suggest_hist',[]);const l=(Array.isArray(hist)?hist:[]).filter(x=>typeof x==='string'&&x.toLowerCase()!==String(name).toLowerCase());l.unshift(name);ls.setItem('rv_suggest_hist',JSON.stringify(l.slice(0,20)));}
/* generic local+cloud stores (namewatch/pricealerts/ledger/accounts) */
function storeList(kind){return safeList('rv_'+kind);}
function saveStore(kind,list){ls.setItem('rv_'+kind,JSON.stringify(list.slice(0,200)));ls.setItem('rv_'+kind+'_updated_at',new Date().toISOString());queueSync(kind);}
function settingsValues(){return{accent:ls.getItem('rv_accent')||'blue',toolTab:ls.getItem('rv_tool_tab')||'safety',currency};}
function applySettingsValues(v){if(!v||typeof v!=='object')return;if(v.accent&&ACCENTS[v.accent]){ls.setItem('rv_accent',v.accent);applyAccent();}if(['safety','assets','compare','names','monitor','fx'].includes(v.toolTab))ls.setItem('rv_tool_tab',v.toolTab);if(v.currency&&CURRENCIES[v.currency]){currency=v.currency;ls.setItem('rv_currency',currency);const sel=$('#currencySel');if(sel)sel.value=currency;}}
function saveSettings(){ls.setItem('rv_settings_updated_at',new Date().toISOString());queueSync('settings');}
/* ---- result lazy sections ---- */
let lastAccCapNote='';
function accBodyHtml(v){
  const accAll=[...v.official.map(x=>({...x,kind:'官方'})),...v.ugc.map(x=>({...x,kind:'UGC'}))];
  let shown=accAll.filter(x=>(accFilter==='all'||x.kind===accFilter)&&(!accSearch||(x.name||'').toLowerCase().includes(accSearch)));
  shown.sort((a,b)=>accSort==='price'?(b.price||0)-(a.price||0):b.contribR-a.contribR);
  const cap=accView==='grid'?300:500;
  lastAccCapNote=shown.length>cap?('符合 '+shown.length+' 件，僅顯示前 '+cap+' 件（搜尋／篩選可縮小範圍），計價包含全部。'):('符合 '+shown.length+' 件，全部顯示。');
  if(accView==='grid')return `<div class="itemgrid">${shown.slice(0,cap).map(x=>`<div class="itemcard">${x.thumb?thumbHtml(x):'<div class="thumbph" style="width:96px;height:96px;margin:auto">官方無圖</div>'}<div class="nm">${esc(x.name||('#'+x.id))}</div><div class="small muted">${x.kind}・${fmt(x.basisR??x.price)} R$</div><div class="small muted">${esc(x.priceSource||'')}</div><div>${nt(x.contribR*params.rate)}</div></div>`).join('')||'<p class="muted">無符合飾品</p>'}</div>`;
  return table(['圖','名稱','類型','官方/UGC','計價基準 R$','價格來源','計入價值'],shown.slice(0,cap).map(x=>`<tr><td>${thumbHtml(x)}</td><td>${esc(x.name||('#'+x.id))}${x.promo?' <span class="badge warn">toy code／禮品卡／活動</span>':''}</td><td>${esc(x.typeLabel)}</td><td><span class="badge ${x.kind==='官方'?'good':''}">${x.kind}</span></td><td class="num">${fmt(x.basisR??x.price)}</td><td class="small">${esc(x.priceSource||'即時官方售價')}</td><td class="num">${nt(x.contribR*params.rate)}</td></tr>`));
}
function refreshAccBody(){const el=$('#accBody');if(el&&resultState){el.innerHTML=accBodyHtml(resultState.v);const n=$('#accCapNote');if(n)n.textContent=lastAccCapNote;}}
function activateResultTab(tab){
  if(!resultState||!resultState.sections[tab])return;resultState.active=tab;
  $$('#resultTabs button').forEach(x=>{const on=x.dataset.rt===tab;x.classList.toggle('on',on);x.setAttribute('aria-selected',on?'true':'false');});
  $$('.rtab').forEach(x=>{
    const on=x.dataset.rt===tab;x.hidden=!on;
    if(on&&!resultState.rendered.has(tab)){x.innerHTML=resultState.sections[tab]();resultState.rendered.add(tab);bindResultSection(tab);}
  });
}
function updateSummary(v,chk){
  const mp=$('#mainPrice');if(mp)mp.textContent=nt(v.prices['合理市場價']);
  const pc=$('#priceCards');if(pc)pc.innerHTML=Object.entries(v.prices).filter(([k])=>k!=='合理市場價').map(([k,val])=>`<div class="pricecard" title="${PRICE_HINTS[k]||''}"><div class="plabel">${k}</div><b>${nt(val)}</b><div class="small muted">${PRICE_HINTS[k]||''}</div></div>`).join('');
  const comp=Object.entries(v.groups).filter(([,val])=>val>0),tot=comp.reduce((s,[,val])=>s+val,0)||1;
  const cb=$('#compBar');if(cb)cb.innerHTML=comp.map(([k,val],i)=>`<i style="width:${val/tot*100}%;background:${COLORS[i%COLORS.length]}" title="${k}"></i>`).join('');
  const cl=$('#compLegend');if(cl)cl.innerHTML=comp.map(([k,val],i)=>`<span><i class="dot" style="background:${COLORS[i%COLORS.length]}"></i>${k} ${(val/tot*100).toFixed(1)}%<br><span class="muted">${nt(val*params.rate)}</span></span>`).join('');
  const sm=$('#summaryMeta');if(sm&&resultState)sm.textContent=`帳齡 ${v.ageYears.toFixed(1)} 年・追蹤者 ${fmt(resultState.data.profile.counts.followers)}・信心分數 ${chk.score}/100`;
  showSnapDiff(v);
}
function rerenderSupplementTab(){
  if(!resultState)return;
  resultState.v=compute(resultState.data);resultState.chk=checklist(resultState.data,resultState.v);
  lastV=resultState.v;lastChk=resultState.chk;
  updateSummary(resultState.v,resultState.chk);
  const pane=$$('.rtab').find(x=>x.dataset.rt==='補填・模型');
  if(pane&&resultState.rendered.has('補填・模型')){pane.innerHTML=resultState.sections['補填・模型']();bindResultSection('補填・模型');}
  // other rendered tabs keep old numbers until re-opened? mark stale except overview/supplement
  for(const t of [...resultState.rendered])if(t!=='補填・模型'&&t!==resultState.active)resultState.rendered.delete(t);
  if(resultState.active&&resultState.active!=='補填・模型'&&resultState.rendered.has(resultState.active)){
    const pane2=$$('.rtab').find(x=>x.dataset.rt===resultState.active);
    if(pane2){pane2.innerHTML=resultState.sections[resultState.active]();bindResultSection(resultState.active);
      if(resultState.active==='總覽')loadSimilar(resultState.data.profile.user.name,resultState.v);}
  }
}
function bindResultSection(tab){
  if(tab==='飾品'){
    const n=$('#accCapNote');if(n)n.textContent=lastAccCapNote;
    const as=$('#accSearch');if(as)as.oninput=()=>{accSearch=as.value.toLowerCase();refreshAccBody();};
    const af=$('#accFilter');if(af)af.onchange=()=>{accFilter=af.value;refreshAccBody();};
    const ao=$('#accSort');if(ao)ao.onchange=()=>{accSort=ao.value;refreshAccBody();};
    const at=$('#accToggle');if(at)at.onclick=()=>{accView=accView==='list'?'grid':'list';at.textContent=accView==='list'?'圖格檢視':'清單檢視';refreshAccBody();};
  }
  if(tab==='補填・模型'){
    $$('#manualRows [data-manual-del]').forEach(b=>b.onclick=()=>{readSupplement();supplement.manual.splice(+b.dataset.manualDel,1);ls.setItem('rv_supplement',JSON.stringify(supplement));rerenderSupplementTab();});
    const ma=$('#manualAdd');if(ma)ma.onclick=()=>{readSupplement();supplement.manual.push({name:'',value:0});rerenderSupplementTab();};
    const sa=$('#supApply');if(sa)sa.onclick=()=>{readSupplement();rerenderSupplementTab();toast('已套用補填並重算');};
  }
}
/* ---- confidence / health / explain / similar ---- */
function confidenceHtml(data,v,chk){
  const per=100/chk.rows.length;
  const groups={'已檢測':[],'部分檢測':[],'無法檢測':[],'檢測失敗':[],'需手動補填':[]};
  chk.rows.forEach(r=>{(groups[r[1]]||groups['無法檢測']).push(r);});
  const pts=s=>groups[s].reduce((sum)=>sum+(s==='已檢測'?per:s==='部分檢測'?per/2:0),0);
  const impact={'無法檢測':'公開資料查不到，不計入也不扣價，但實際資產可能被低估','檢測失敗':'該區塊查詢失敗，價格可能偏低，建議稍後重估','需手動補填':'補填後即時重算，未補填時以未知處理不調整','部分檢測':'只有部分資料，該項以推估或已知部分計價'};
  return `<details open><summary>信心分數組成（${chk.score}/100，每項約 ${per.toFixed(1)} 分）</summary><div class="small">
  ${Object.keys(groups).filter(s=>groups[s].length).map(s=>`<p><b>${s}</b> ${groups[s].length} 項・得 ${pts(s).toFixed(1)} 分${impact[s]?'・影響：'+impact[s]:''}<br><span class="muted">${groups[s].map(r=>esc(r[0])).join('、')}</span></p>`).join('')}
  <p class="muted">缺資料不會被編造補上：查不到的項目明示原因，補填（Robux／信箱／Premium／遊戲內物品）在「補填・模型」分頁填寫後即時重算。</p></div></details>`;
}
function healthCardHtml(data,v){
  const prof=data.profile,u=prof.user;
  const invPublic=prof.canViewInventory===true&&!data.collectibles?.blocked;
  const parts=[
    ['安全',u.isBanned?0:Math.max(0,100-(prof.previousNames.length>5?25:prof.previousNames.length*3)-(supplement.email==='bound'?30:supplement.email==='changeable'?10:0)+(u.hasVerifiedBadge?5:0)),(u.isBanned?'帳號已封禁':`未封禁・曾用名 ${prof.previousNames.length} 個`)+(u.hasVerifiedBadge?'・有驗證徽章':'')+(supplement.email==='bound'?'・信箱不可換綁（補填）':supplement.email==='changeable'?'・信箱可換綁（補填）':supplement.email==='unbound'?'・信箱未綁（補填）':'・信箱狀態未知')],
    ['資產',Math.min(100,Math.round(Math.log10(v.totalR+10)*22)+(v.coll.length?15:0)+(v.gps.length?10:0)),`總等值 ${fmt(v.totalR)} R$・收藏品 ${v.coll.length} 種・Game Pass ${v.gps.length} 個`],
    ['活躍',Math.min(100,Math.round(Math.min(40,(prof.counts.followers||0)/50)+Math.min(30,prof.groups.length*3)+Math.min(30,prof.games.length*6+prof.outfits.length*2))),`追蹤者 ${fmt(prof.counts.followers)}・群組 ${prof.groups.length}・自製遊戲 ${prof.games.length}・Outfits ${prof.outfits.length}`],
    ['公開',invPublic?100:prof.canViewInventory===false?15:50,invPublic?'道具欄公開，資產可完整檢測':prof.canViewInventory===false?'道具欄未公開，估價會被低估':'公開狀態部分無法確認'],
  ].map(([k,s,why])=>[k,Math.max(0,Math.min(100,Math.round(s))),why]);
  const total=Math.round(parts.reduce((s,p)=>s+p[1],0)/parts.length);
  return `<div class="card"><h3>帳號健檢評分 ${total}/100</h3>${parts.map(([k,s,why])=>`<p style="margin:8px 0"><b>${k} ${s}</b> <span class="small muted">${esc(why)}</span></p><div class="bar" role="img" aria-label="${k} ${s} 分"><i style="width:${s}%"></i></div>`).join('')}<p class="small muted">四面向等權平均，僅依公開資料與補填狀態，不代表交易安全保證。</p></div>`;
}
function explainCardHtml(data,v,chk){
  const comp=Object.entries(v.groups).filter(([,x])=>x>0).sort((a,b)=>b[1]-a[1]);
  const tot=comp.reduce((s,[,x])=>s+x,0)||1;
  const top=comp.slice(0,3).map(([k,x])=>`${k} ${nt(x*params.rate)}（${(x/tot*100).toFixed(0)}%）`).join('、')||'無主要資產';
  const risks=v.risks.length?v.risks.map(r=>`${r.label} ${r.pct}%`).join('；'):'無明顯風險調整';
  return `<div class="card"><h3>估價說明與售價建議</h3>
  <p class="small">主要價值來源：${esc(top)}。<br>風險：${esc(risks)}（合計 ${v.riskPct}%）。信心分數 ${chk.score}/100，缺資料項目見檢測清單。</p>
  <p class="small">建議刊登價 <b>${nt(v.prices['刊登參考價'])}</b>（合理價 ${nt(v.prices['合理市場價'])} 上浮約 12% 留議價空間）；想快速成交可參考 <b>${nt(v.prices['快速成交價'])}</b>；保守底價 ${nt(v.prices['保守價'])}。</p>
  <p class="small muted">以上為規則式說明（依本站估價組成與風險規則自動生成），非 AI 保證、非成交承諾，實際成交依市場與雙方而定。</p></div>`;
}
async function loadSimilar(username,v){
  const card=$('#similarCard'),body=$('#similarBody');if(!card||!body)return;
  try{
    const j=await api('/api/admin-records?action=similar&username='+encodeURIComponent(username)+'&estimate='+Math.round(v.marketNT));
    const items=(Array.isArray(j.similar)?j.similar:Array.isArray(j.items)?j.items:Array.isArray(j.sales)?j.sales:[]).filter(x=>x&&typeof x==='object');
    if(!items.length){card.hidden=true;return;}
    card.hidden=false;
    body.innerHTML=table(['帳號','成交／刊登價','日期','來源'],items.slice(0,10).map(x=>`<tr><td>${esc(x.username||x.account||'—')}</td><td class="num">${nt(x.priceTwd??x.price_twd??x.price)}</td><td>${esc(String(x.at||x.date||x.created_at||'').slice(0,10))}</td><td class="small">${esc(x.source||'站內成交回報')}</td></tr>`))
      +(j.medianTwd?`<p class="small">相似成交中位數 ${nt(j.medianTwd)}（${items.length} 筆）</p>`:'');
  }catch{card.hidden=true;}
}
/* ---- export CSV / long image ---- */
function detailRows(v){
  const rows=[];
  v.coll.forEach(x=>rows.push(['收藏品',x.name,x.qty,x.basis,'Rolimons value/RAP',Math.round(x.contribR),Math.round(x.contribR*params.rate)]));
  v.official.forEach(x=>rows.push(['官方飾品',x.name||('#'+x.id),1,x.basisR??x.price,x.priceSource||'即時官方售價',Math.round(x.contribR),Math.round(x.contribR*params.rate)]));
  v.ugc.forEach(x=>rows.push(['UGC飾品',x.name||('#'+x.id),1,x.price,'官方售價低折算',Math.round(x.contribR),Math.round(x.contribR*params.rate)]));
  v.bundles.forEach(x=>rows.push(['角色禮包',x.name,1,x.market||x.price,x.market?x.marketSource:'無市場價・推估',Math.round(x.contribR),Math.round(x.contribR*params.rate)]));
  v.gps.forEach(x=>rows.push(['Game Pass',(x.game?x.game+' / ':'')+x.name,1,x.price,x.priceSource||x.basis,Math.round(x.contribR),Math.round(x.contribR*params.rate)]));
  Object.entries(v.groups).filter(([k])=>['名字','帳齡','社群'].includes(k)).forEach(([k,x])=>{if(x>0)rows.push([k,k,1,'','本站模型',Math.round(x),Math.round(x*params.rate)]);});
  supplement.manual.forEach(m=>{if(m.name||m.value)rows.push(['補填',m.name,1,'','手動補填',params.rate>0?Math.round((Number(m.value)||0)/params.rate):0,Math.round(Number(m.value)||0)]);});
  return rows.sort((a,b)=>b[6]-a[6]);
}
function exportDetailCsv(v){
  if(!current||!v)return;
  const u=current.profile.user;
  const cell=x=>'"'+String(x??'').replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")+'"';
  const lines=[['Roblox 帳號估價明細',u.name,'合理市場價 NT$',Math.round(v.marketNT),'匯出日期',new Date().toISOString().slice(0,10)],
    ['分類','名稱','數量','計價基準 R$','價格來源','計入 R$','計入 NT$'],...detailRows(v)];
  const csv=lines.map(r=>r.map(cell).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  a.download='roblox-valuation-'+u.name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  toast('已匯出 CSV，Excel 可直接開啟');
}
async function exportLongImage(v){
  if(!current||!v)return;
  const u=current.profile.user,rows=detailRows(v).slice(0,30);
  const comp=Object.entries(v.groups).filter(([,x])=>x>0).sort((a,b)=>b[1]-a[1]);
  const H=620+comp.length*54+rows.length*46+140;
  const cv=document.createElement('canvas');cv.width=1080;cv.height=H;const ctx=cv.getContext('2d');
  ctx.fillStyle='#173f5f';ctx.fillRect(0,0,1080,H);
  ctx.fillStyle='#fff';ctx.font='bold 44px system-ui';ctx.fillText('Roblox 帳號一鍵估價',64,84);
  const imgUrl=current.profile.avatarFull||current.profile.headshot;
  if(imgUrl){try{const img=new Image();img.crossOrigin='anonymous';await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=imgUrl;});ctx.drawImage(img,64,120,220,220);}catch{}}
  ctx.font='bold 58px system-ui';ctx.fillText(u.name.slice(0,24),320,200);
  ctx.font='34px system-ui';ctx.fillStyle='#cfe2f2';ctx.fillText('帳齡 '+v.ageYears.toFixed(1)+' 年・追蹤者 '+fmt(current.profile.counts.followers),320,258);
  ctx.fillStyle='#fff';ctx.font='36px system-ui';ctx.fillText('合理市場價',320,330);
  ctx.font='bold 84px system-ui';ctx.fillText(nt(v.prices['合理市場價']),320,420);
  let y=500;ctx.font='bold 38px system-ui';ctx.fillText('價值組成',64,y);y+=20;
  ctx.font='34px system-ui';
  for(const[k,x]of comp){y+=54;ctx.fillStyle='#cfe2f2';ctx.fillText(k,64,y);ctx.fillStyle='#fff';ctx.fillText(nt(x*params.rate),760,y);}
  y+=70;ctx.font='bold 38px system-ui';ctx.fillText('Top 明細',64,y);y+=14;ctx.font='30px system-ui';
  for(const r of rows){y+=46;ctx.fillStyle='#cfe2f2';ctx.fillText(String(r[0]+'・'+r[1]).slice(0,34),64,y);ctx.fillStyle='#fff';ctx.fillText(nt(r[6]),820,y);}
  y+=80;ctx.font='30px system-ui';ctx.fillStyle='#cfe2f2';
  ctx.fillText('roblox-account-value-tw.vercel.app・估價僅供參考・'+new Date().toISOString().slice(0,10),64,y);
  const a=document.createElement('a');a.download='roblox-valuation-long-'+u.name+'.png';a.href=cv.toDataURL('image/png');a.click();
  taskPoint('share');
}
/* ---- estimates helper ---- */
async function fetchEstimatesV4(names){
  const out={};
  for(let i=0;i<names.length;i+=12){
    const chunk=names.slice(i,i+12);
    try{const j=await api('/api/admin-records?action=estimates&usernames='+encodeURIComponent(chunk.join(',')));Object.assign(out,j.estimates||{});}catch{}
  }
  return out;
}
const estNT=e=>e&&e.ok&&e.estimateTwd!=null?Number(e.estimateTwd):null;
/* ---- tools sub-tabs + new tool cards ---- */
const TOOL_TABS=[['safety','交易安全・追蹤'],['assets','遊戲內資產'],['compare','比較・交易計算'],['names','名字・收購'],['monitor','監控・記帳'],['fx','換算・API']];
const TOOL_GROUP_DESC={safety:'交易前先查賣家風險，追蹤想買帳號的價格變動，並總覽多個帳號的總值。',assets:'勾選遊戲內資產（果實／刀具／寵物），加進目前估價的補填。',compare:'兩個帳號並排比較、限量物品交換 W/F/L、換帳補差價。',names:'批次查名字可用性與價值，或貼刊登文字評估收購出價。',monitor:'名字釋出與收藏品價格監控，加上交易利潤記帳。',fx:'Robux 與台幣／美金／港幣換算，以及公開 API 文件。'};
function toolCard(id,title,desc,body){return `<div class="card toolcard" id="${esc(id)}"><h2>${esc(title)}</h2><p class="pagelead">${esc(desc)}</p>${body}</div>`;}
function initToolSubtabs(){
  const root=$('#tab-tools');if(!root||$('#toolSubTabs'))return;
  const grids=[...root.querySelectorAll(':scope > .toolgrid, :scope > .card')];
  const nav=document.createElement('nav');nav.className='tabs subTabs';nav.id='toolSubTabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','更多工具分類');
  nav.innerHTML=TOOL_TABS.map(([k,label])=>`<button type="button" role="tab" data-tt="${k}">${label}</button>`).join('');
  const head=root.querySelector('.toolpage-head');
  if(head)head.after(nav);else root.prepend(nav);
  const panels={};
  for(const[k]of TOOL_TABS){const d=document.createElement('div');d.className='toolpanel';d.dataset.tt=k;d.setAttribute('role','tabpanel');d.innerHTML=`<p class="toolgroup-desc">${esc(TOOL_GROUP_DESC[k]||'')}</p>`;root.appendChild(d);panels[k]=d;}
  // existing: [safety+watch grid, assets card, cmp+wfl grid, nv+acq grid]
  if(grids[0])panels.safety.appendChild(grids[0]);
  if(grids[1])panels.assets.appendChild(grids[1]);
  if(grids[2])panels.compare.appendChild(grids[2]);
  if(grids[3])panels.names.appendChild(grids[3]);
  panels.safety.insertAdjacentHTML('beforeend',toolCard('accountsCard','多帳號總覽','加入多個 username，批次實時估價看總值與占比。驗證帳號後清單同步雲端。',
    `<div class="controls"><input type="text" id="accAddInput" placeholder="username，例：builderman" aria-label="加入帳號"><button class="btn" id="accAddBtn">加入帳號</button><button class="btn ghost" id="accRefreshBtn">批次估價</button></div><div id="accountsBody"></div>`));
  panels.compare.insertAdjacentHTML('beforeend',toolCard('swapCard','換帳補差價','兩個帳號實時估價，算差額與誰補誰的合理區間（差異 5% 內視為等值）。',
    `<div class="controls"><input type="text" id="swapA" placeholder="帳號 A username" aria-label="帳號 A"><input type="text" id="swapB" placeholder="帳號 B username" aria-label="帳號 B"><button class="btn" id="swapGo">計算補差</button></div><div id="swapResult"></div>`));
  panels.monitor.innerHTML+=
    toolCard('namewatchCard','名字釋出監控','追蹤想要的名字，回訪或手動檢查可用性；可用時站內通知並標示。驗證帳號後同步雲端。',
      `<div class="controls"><input type="text" id="nwInput" placeholder="想追蹤的名字，例：CoolName" aria-label="名字"><button class="btn" id="nwAdd">加入監控</button><button class="btn ghost" id="nwCheck">立即檢查</button></div><div id="nwBody"></div>`)
    +toolCard('pricealertCard','收藏品價格警報','填 asset ID 與目標 RAP／value，檢查達標時站內通知。名稱僅作標示，查價以 ID 為準。',
      `<div class="controls"><input type="text" id="paId" placeholder="asset ID（數字），例：1365767" aria-label="asset ID"><input type="text" id="paName" placeholder="名稱（選填），例：Dominus" aria-label="名稱"><select id="paDir" aria-label="條件"><option value="gte">達到或高於</option><option value="lte">低於或等於</option></select><input type="number" id="paTarget" placeholder="目標價 R$，例：100000" aria-label="目標價格"><button class="btn" id="paAdd">加入警報</button><button class="btn ghost" id="paCheck">立即檢查</button></div><div id="paBody"></div>`)
    +toolCard('ledgerCard','交易利潤記帳','記錄買入／賣出，自動算總投入、回收、利潤與 ROI。驗證帳號後同步雲端。',
      `<div class="controls"><select id="lgType" aria-label="類型"><option value="buy">買入</option><option value="sell">賣出</option></select><input type="text" id="lgAccount" placeholder="帳號 username" aria-label="帳號"><input type="number" id="lgAmount" placeholder="金額 NT$，例：3000" aria-label="金額"><input type="date" id="lgDate" aria-label="日期"><input type="text" id="lgNote" placeholder="備註（選填）" aria-label="備註"><button class="btn" id="lgAdd">新增紀錄</button></div><div id="lgBody"></div>`);
  panels.fx.innerHTML+=
    toolCard('fxCard','匯率 Robux 換算器','輸入金額，NT$／US$／HK$／R$ 互換並列出四種幣別結果。',
      `<div class="controls"><input type="number" id="fxAmount" value="1000" aria-label="金額"><select id="fxFrom" aria-label="從"><option value="R">R$ Robux</option><option value="TWD">NT$ 台幣</option><option value="USD">US$ 美金</option><option value="HKD">HK$ 港幣</option></select><select id="fxTo" aria-label="換成"><option value="TWD">NT$ 台幣</option><option value="USD">US$ 美金</option><option value="HKD">HK$ 港幣</option><option value="R">R$ Robux</option></select></div><div id="fxBody"></div><p class="small muted" id="fxNote2"></p>`)
    +`<div class="card"><h2>API 文件</h2><p class="pagelead">公開端點（唯讀），請合理使用、勿高頻請求。</p>
      <details class="guide"><summary>查看端點列表與參數</summary><div class="small">
      <p><code>GET /api/profile?username=</code> 基本資料、群組、穿搭、遊戲</p>
      <p><code>GET /api/collectibles?userId=</code> 收藏品與 Rolimons 價格</p>
      <p><code>GET /api/inventory?userId=</code> 公開庫存全分類與飾品查價</p>
      <p><code>GET /api/bundles?userId=</code> 官方角色禮包持有檢查</p>
      <p><code>GET /api/gamepasses?userId=</code> 全部持有 Game Pass 與第三方價</p>
      <p><code>GET /api/admin-records?action=estimates&amp;usernames=a,b</code> 實時估價（一次最多 12 個）</p>
      <p><code>GET /api/admin-records?action=namecheck&amp;names=a,b</code> 名字可用性（一次最多 25 個）</p>
      <p><code>GET /api/admin-records?action=item&amp;id=</code> 收藏品 Rolimons RAP／value</p>
      <p><code>GET /api/admin-records?action=suggest&amp;q=</code> username 搜尋建議</p>
      <p><code>GET /api/admin-records?action=public-stats</code> 熱門搜尋與最高估價聚合統計</p>
      <p><code>GET /api/admin-records?action=market|listings|wants|ratings</code> 市場行情／刊登／需求／賣家評價</p>
      </div></details>
      <details class="guide"><summary>查看限流說明與範例</summary><div class="small">
      <p>公開端點有每 IP 限流（estimates、namecheck 等較嚴格），超過回 HTTP 429，請降低頻率並快取結果；估價結果伺服器短快取約 8 分鐘。</p>
      <pre style="white-space:pre-wrap">fetch('/api/admin-records?action=estimates&amp;usernames=builderman')
  .then(r =&gt; r.json())
  .then(j =&gt; console.log(j.estimates.builderman.estimateTwd));</pre>
      <p>回傳估價為 NT$ 合理市場價；<code>partial:true</code> 表示部分資料逾時、可能偏低；查無帳號 <code>reason:'not_found'</code>。本站估價僅供參考。</p>
      </div></details></div>`;
  const activate=(k,opts)=>{
    if(!panels[k])k='safety';
    ls.setItem('rv_tool_tab',k);saveSettings();
    try{const u=new URL(location.href);if(opts?.user||u.searchParams.get('tab')==='tools'||u.searchParams.has('tool')){u.searchParams.set('tool',k);history.replaceState(null,'',u);}}catch{}
    $$('#toolSubTabs button').forEach(b=>{const on=b.dataset.tt===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
    Object.entries(panels).forEach(([key,d])=>d.hidden=key!==k);
    if(k==='assets')loadAssets();
    if(k==='safety')renderWatch();
  };
  $$('#toolSubTabs button').forEach(b=>b.onclick=()=>activate(b.dataset.tt,{user:true}));
  window.activateToolTab=k=>activate(k,{user:true});
  let urlTool=null;try{urlTool=new URL(location.href).searchParams.get('tool');}catch{}
  activate(panels[urlTool]?urlTool:(ls.getItem('rv_tool_tab')||'safety'));
  bindV4Tools();
}
function renderV4Tools(){renderAccounts();renderNamewatch();renderPriceAlerts();renderLedger();renderFx();}
function bindV4Tools(){
  const on=(id,fn)=>{const e=$(id);if(e)e.onclick=fn;};
  on('#swapGo',swapCalc);
  on('#accAddBtn',()=>{const v=plainUsername($('#accAddInput').value);if(!v)return toast('username 格式不正確','err');
    const l=storeList('accounts');if(l.some(x=>x.username.toLowerCase()===v.toLowerCase()))return toast('已在清單中');
    l.push({username:v,lastNT:null,at:null});saveStore('accounts',l);$('#accAddInput').value='';renderAccounts();});
  on('#accRefreshBtn',refreshAccounts);
  on('#nwAdd',()=>{const v=$('#nwInput').value.trim().replace(/^@/,'');if(!/^[A-Za-z0-9_]{3,20}$/.test(v))return toast('名字格式不正確（3–20 字）','err');
    const l=storeList('namewatch');if(l.some(x=>x.name.toLowerCase()===v.toLowerCase()))return toast('已在監控中');
    l.push({name:v,available:null,checkedAt:null});saveStore('namewatch',l);$('#nwInput').value='';renderNamewatch();});
  on('#nwCheck',()=>checkNamewatch(true));
  on('#paAdd',()=>{const id=Number($('#paId').value),target=Number($('#paTarget').value);
    if(!Number.isSafeInteger(id)||id<=0||!(target>0))return toast('請填有效 asset ID 與目標價','err');
    const l=storeList('pricealerts');l.push({assetId:id,name:$('#paName').value.trim(),dir:$('#paDir').value,target,last:null,checkedAt:null});
    saveStore('pricealerts',l);renderPriceAlerts();});
  on('#paCheck',()=>checkPriceAlerts(true));
  on('#lgAdd',()=>{const amount=Number($('#lgAmount').value),account=$('#lgAccount').value.trim();
    if(!account||!(amount>0))return toast('請填帳號與金額','err');
    const l=storeList('ledger');l.unshift({id:Date.now().toString(36),type:$('#lgType').value,account,amount,date:$('#lgDate').value||new Date().toISOString().slice(0,10),note:$('#lgNote').value.trim()});
    saveStore('ledger',l);$('#lgAccount').value='';$('#lgAmount').value='';$('#lgNote').value='';renderLedger();});
  ['#fxAmount','#fxFrom','#fxTo'].forEach(id=>{const e=$(id);if(e)e.oninput=renderFx;if(e)e.onchange=renderFx;});
  const lgDate=$('#lgDate');if(lgDate&&!lgDate.value)lgDate.value=new Date().toISOString().slice(0,10);
  renderV4Tools();
  // 回訪自動檢查（每 session 一次，延遲避免搶首屏）
  setTimeout(()=>{if(storeList('namewatch').length)checkNamewatch(false);if(storeList('pricealerts').length)checkPriceAlerts(false);},6000);
}
async function swapCalc(){
  const a=plainUsername($('#swapA').value),b=plainUsername($('#swapB').value),el=$('#swapResult');
  if(!a||!b)return toast('請輸入兩個 username','err');
  el.innerHTML=skeletonHtml(2);
  const est=await fetchEstimatesV4([a,b]);
  const ea=est[a.toLowerCase()],eb=est[b.toLowerCase()],va=estNT(ea),vb=estNT(eb);
  if(va==null||vb==null){el.innerHTML=errorHtml('估價失敗或查無帳號（'+(va==null?a:b)+'），請確認 username 與道具欄公開後重試');const r=el.querySelector('[data-retry]');if(r)r.onclick=swapCalc;return;}
  const diff=va-vb,abs=Math.abs(diff),pct=abs/Math.max(va,vb)*100;
  const verdict=pct<5?'兩邊價值接近（差異 '+pct.toFixed(1)+'%），可視為等值交換，不需補差。'
    :(diff>0?a:b)+' 價值較高，'+(diff>0?b:a)+' 應補差約 <b>'+nt(abs)+'</b>（合理區間 '+nt(abs*0.9)+' – '+nt(abs*1.1)+'，依雙方議價與資產流動性調整）。';
  el.innerHTML=table(['帳號','實時估價'],[[a,va],[b,vb]].map(([n,v])=>`<tr><td>${esc(n)}</td><td class="num">${nt(v)}</td></tr>`))
    +`<p>差額 <b>${nt(abs)}</b>（${pct.toFixed(1)}%）</p><p>${verdict}</p>`
    +((ea.partial||eb.partial)?'<p class="small muted">部分資料逾時，估價可能偏低，建議稍後重算或用單一估價完整檢查。</p>':'')
    +'<p class="small muted">實時估價（伺服器引擎），補差區間為規則式建議，非成交保證。</p>';
}
function renderAccounts(){
  const el=$('#accountsBody');if(!el)return;const l=storeList('accounts');
  if(!l.length){el.innerHTML='<div class="emptybox"><b>尚無帳號</b><p>加入你的多個帳號，一鍵批次估價看總資產。</p></div>';return;}
  const total=l.reduce((s,x)=>s+Math.max(0,num(x.lastNT)),0);
  el.innerHTML=`<p>總值 <b>${total?nt(total):'尚未估價'}</b>（${l.length} 個帳號）</p>`
    +table(['帳號','估價','占比','上次估價','操作'],l.filter(x=>typeof x.username==='string').map((x,i)=>`<tr><td>${esc(x.username)}</td><td class="num">${x.lastNT!=null?nt(x.lastNT):'—'}</td><td class="num">${total&&x.lastNT!=null?(x.lastNT/total*100).toFixed(1)+'%':'—'}</td><td>${x.at?esc(String(x.at).slice(0,10)):'—'}</td><td><button class="btn ghost small" type="button" data-acc-del="${i}">刪除</button></td></tr>`));
  el.querySelectorAll('[data-acc-del]').forEach(b=>b.onclick=()=>{const list=storeList('accounts');list.splice(+b.dataset.accDel,1);saveStore('accounts',list);renderAccounts();});
}
async function refreshAccounts(){
  const l=storeList('accounts');if(!l.length)return toast('先加入帳號，再按批次估價。','err');
  const btn=$('#accRefreshBtn');if(btn){if(btn.disabled)return;btn.disabled=true;btn.textContent='估價中…';}
  try{
  const est=await fetchEstimatesV4(l.map(x=>x.username).filter(x=>typeof x==='string'&&x));
  const out=l.map(x=>{const v=typeof x.username==='string'?estNT(est[x.username.toLowerCase()]):null;return{...x,lastNT:v!=null?Math.round(v):x.lastNT,at:v!=null?new Date().toISOString():x.at};});
  saveStore('accounts',out);renderAccounts();
  }finally{if(btn){btn.disabled=false;btn.textContent='批次估價';}}
}
function renderNamewatch(){
  const el=$('#nwBody');if(!el)return;const l=storeList('namewatch');
  if(!l.length){el.innerHTML='<div class="emptybox"><b>尚無監控名字</b><p>加入想要的名字，釋出可用時會在站內通知你。</p></div>';return;}
  el.innerHTML=table(['名字','狀態','上次檢查','操作'],l.map((x,i)=>`<tr><td>${esc(x.name)}</td><td>${x.available===true?'<span class="badge good">可用！快去註冊</span>':x.available===false?'<span class="badge bad">已被使用</span>':'<span class="badge warn">尚未檢查</span>'}</td><td>${x.checkedAt?esc(fmtLocalTime(x.checkedAt)):'—'}</td><td><button class="btn ghost small" type="button" data-nw-del="${i}">刪除</button></td></tr>`));
  el.querySelectorAll('[data-nw-del]').forEach(b=>b.onclick=()=>{const list=storeList('namewatch');list.splice(+b.dataset.nwDel,1);saveStore('namewatch',list);renderNamewatch();});
}
let nwBusy=false;
async function checkNamewatch(manual){
  if(nwBusy)return;nwBusy=true;
  const l=storeList('namewatch').filter(x=>typeof x.name==='string'&&x.name);if(!l.length){nwBusy=false;if(manual)toast('先加入監控名字，再按立即檢查。','err');return;}
  try{
    const results=[];
    for(let i=0;i<l.length;i+=25){const j=await api('/api/admin-records?action=namecheck&names='+l.slice(i,i+25).map(x=>encodeURIComponent(x.name)).join(','));results.push(...(j.results||[]));}
    const by=new Map(results.map(r=>[String(r.name).toLowerCase(),r]));
    const out=l.map(x=>{const r=by.get(x.name.toLowerCase());const avail=r?r.available:x.available;
      if(avail===true&&x.available!==true)window.Platform?.notify?.('namewatch','名字「'+x.name+'」可用了','監控的名字目前可註冊，先到先得，盡快去 Roblox 註冊或改名。','namewatch-'+x.name.toLowerCase()+'-'+new Date().toISOString().slice(0,10),'tools');
      return{...x,available:avail,checkedAt:new Date().toISOString()};});
    saveStore('namewatch',out);renderNamewatch();if(manual)toast('名字檢查完成');
  }catch(e){if(manual)toast('檢查失敗：'+e.message+' 請稍後再按立即檢查。','err');}
  finally{nwBusy=false;}
}
function renderPriceAlerts(){
  const el=$('#paBody');if(!el)return;const l=storeList('pricealerts');
  if(!l.length){el.innerHTML='<div class="emptybox"><b>尚無價格警報</b><p>填收藏品 asset ID 與目標價，達標時站內通知。</p></div>';return;}
  el.innerHTML=table(['物品','條件','目前 value/RAP','上次檢查','操作'],l.map((x,i)=>`<tr><td>${esc(x.name||('#'+x.assetId))}<div class="small muted">ID ${esc(x.assetId)}</div></td><td>${x.dir==='lte'?'≤':'≥'} ${fmt(x.target)} R$</td><td class="num">${x.last!=null?fmt(x.last)+' R$':'—'}${x.hit?' <span class="badge good">已達標</span>':''}</td><td>${x.checkedAt?esc(fmtLocalTime(x.checkedAt)):'—'}</td><td><button class="btn ghost small" type="button" data-pa-del="${i}">刪除</button></td></tr>`));
  el.querySelectorAll('[data-pa-del]').forEach(b=>b.onclick=()=>{const list=storeList('pricealerts');list.splice(+b.dataset.paDel,1);saveStore('pricealerts',list);renderPriceAlerts();});
}
let paBusy=false;
async function checkPriceAlerts(manual){
  if(paBusy)return;paBusy=true;
  const l=storeList('pricealerts');if(!l.length){paBusy=false;if(manual)toast('先加入價格警報，再按立即檢查。','err');return;}
  try{
  const out=[];
  for(const x of l){
    try{
      const j=await api('/api/admin-records?action=item&id='+x.assetId);
      const cur=j.found?(j.value||j.rap||null):null;
      const hit=cur!=null&&(x.dir==='lte'?cur<=x.target:cur>=x.target);
      if(hit&&!x.hit)window.Platform?.notify?.('pricealert',(j.name||x.name||('#'+x.assetId))+' 價格達標','目前 '+(j.value?'value':'RAP')+' '+fmt(cur)+' R$，目標 '+(x.dir==='lte'?'≤':'≥')+' '+fmt(x.target)+' R$（Rolimons）。','pricealert-'+x.assetId+'-'+new Date().toISOString().slice(0,10),'tools');
      out.push({...x,name:x.name||j.name||'',last:cur,hit,checkedAt:new Date().toISOString()});
    }catch{out.push(x);}
  }
  saveStore('pricealerts',out);renderPriceAlerts();if(manual)toast('價格檢查完成');
  }finally{paBusy=false;}
}
function renderLedger(){
  const el=$('#lgBody');if(!el)return;const l=storeList('ledger');
  const buy=l.filter(x=>x.type==='buy').reduce((s,x)=>s+Math.max(0,num(x.amount)),0);
  const sell=l.filter(x=>x.type==='sell').reduce((s,x)=>s+Math.max(0,num(x.amount)),0);
  const profit=sell-buy,roi=buy?profit/buy*100:null;
  el.innerHTML=`<div class="pricecards"><div class="pricecard"><div class="plabel">總投入（買入）</div><b>${nt(buy)}</b></div><div class="pricecard"><div class="plabel">總回收（賣出）</div><b>${nt(sell)}</b></div><div class="pricecard"><div class="plabel">利潤</div><b class="${profit>=0?'ok':'err'}">${profit>=0?'+':''}${nt(profit)}</b></div><div class="pricecard"><div class="plabel">ROI</div><b>${roi==null?'—':roi.toFixed(1)+'%'}</b></div></div>`
    +(l.length?table(['日期','類型','帳號','金額','備註','操作'],l.map((x,i)=>`<tr><td>${esc(x.date||'')}</td><td><span class="badge ${x.type==='sell'?'good':'warn'}">${x.type==='sell'?'賣出':'買入'}</span></td><td>${esc(x.account)}</td><td class="num">${nt(x.amount)}</td><td class="small">${esc(x.note||'')}</td><td><button class="btn ghost small" type="button" data-lg-del="${i}">刪除</button></td></tr>`))
      :'<div class="emptybox"><b>尚無紀錄</b><p>新增第一筆買入或賣出，開始記帳。</p></div>');
  el.querySelectorAll('[data-lg-del]').forEach(b=>b.onclick=()=>{const list=storeList('ledger');list.splice(+b.dataset.lgDel,1);saveStore('ledger',list);renderLedger();});
}
function renderFx(){
  const el=$('#fxBody');if(!el)return;
  const amt=Math.max(0,num($('#fxAmount')?.value)),from=$('#fxFrom')?.value||'R',to=$('#fxTo')?.value||'TWD';
  const robuxUsd=5.45/1000; // Eldorado Robux 行情 US$5.45/1000，2026-12-14
  const toNT={TWD:1,USD:CURRENCIES.USD.per,HKD:CURRENCIES.HKD.per,R:robuxUsd*CURRENCIES.USD.per};
  const sym={TWD:'NT$',USD:'US$',HKD:'HK$',R:'R$'};
  const ntVal=amt*toNT[from];
  const conv=k=>{const v=toNT[k]>0?ntVal/toNT[k]:NaN;return fin(v)?sym[k]+(Math.abs(v)>0&&Math.abs(v)<100?Math.abs(v).toFixed(2):fmt(Math.abs(v))):'—';};
  el.innerHTML=`<p class="riskbig">${sym[from]}${fmt(amt)} ≈ ${conv(to)}</p>`
    +table(['幣別','換算結果'],['TWD','USD','HKD','R'].map(k=>`<tr><td>${{TWD:'台幣',USD:'美金',HKD:'港幣',R:'Robux'}[k]}</td><td class="num">${conv(k)}</td></tr>`));
  const note=$('#fxNote2');if(note)note.textContent='匯率來源：'+fxNote+'；Robux 行情 US$5.45/1,000 R$（Eldorado，2026-12-14 刊登價）。本站估價匯率參數為 NT$'+params.rate+'/R$，與市場換算略有差異。';
}
/* ---- search autocomplete ---- */
function initSuggest(){
  const input=$('#username'),box=$('#suggestBox');if(!input||!box)return;
  let items=[],active=-1,timer=null,seq=0;
  const close=()=>{box.hidden=true;box.innerHTML='';items=[];active=-1;input.setAttribute('aria-expanded','false');};
  const draw=()=>{
    if(!items.length){close();return;}
    box.hidden=false;input.setAttribute('aria-expanded','true');
    box.innerHTML=items.map((x,i)=>`<button type="button" role="option" aria-selected="${i===active}" class="suggestitem${i===active?' on':''}" data-sg="${esc(x.name)}"><span>${esc(x.name)}</span><span class="small muted">${esc(x.src)}</span></button>`).join('');
    box.querySelectorAll('[data-sg]').forEach(b=>b.onmousedown=e=>{e.preventDefault();input.value=b.dataset.sg;close();input.focus();});
  };
  input.addEventListener('input',()=>{
    const q=input.value.trim();clearTimeout(timer);
    if(q.length<2){close();return;}
    timer=setTimeout(async()=>{
      const my=++seq;
      const hist=safeParse('rv_suggest_hist',[]);
      const local=[...(Array.isArray(hist)?hist:[]),...snapshots().map(s=>s.username),...watchlist().map(w=>w.username),...(Array.isArray(myHistory)?myHistory:[]).map(h=>h&&h.username)]
        .filter((v,i,a)=>v&&a.findIndex(x=>String(x).toLowerCase()===String(v).toLowerCase())===i)
        .filter(v=>String(v).toLowerCase().includes(q.toLowerCase()))
        .map(name=>({name,src:'歷史'}));
      let remote=[];
      try{const j=await api('/api/admin-records?action=suggest&q='+encodeURIComponent(q));
        remote=(Array.isArray(j.suggestions)?j.suggestions:[]).map(x=>({name:typeof x==='string'?x:(x&&typeof x.username==='string'?x.username:''),src:'建議'})).filter(x=>x.name);}catch{}
      if(my!==seq||input.value.trim()!==q)return;
      const seen=new Set();items=[];
      for(const x of [...local,...remote]){const k=x.name.toLowerCase();if(seen.has(k))continue;seen.add(k);items.push(x);if(items.length>=8)break;}
      active=-1;draw();
    },250);
  });
  input.addEventListener('keydown',e=>{
    if(box.hidden||!items.length)return;
    if(e.key==='ArrowDown'){e.preventDefault();active=Math.min(items.length-1,active+1);draw();}
    else if(e.key==='ArrowUp'){e.preventDefault();active=Math.max(-1,active-1);draw();}
    else if(e.key==='Enter'&&active>=0){e.preventDefault();input.value=items[active].name;close();}
    else if(e.key==='Escape'){close();}
  });
  input.addEventListener('blur',()=>setTimeout(close,150));
}
/* ---- accent theme ---- */
const ACCENTS={blue:{label:'藍（預設）',light:'#1d5c99',dark:'#8fc0e8',btnLight:'#1d5c99',btnDark:'#7fb6e0'},
  green:{label:'綠',light:'#237a55',dark:'#5cb894',btnLight:'#1f6b4a',btnDark:'#5cb894'},
  purple:{label:'紫灰',light:'#6b5b7b',dark:'#b3a3c4',btnLight:'#5d4f6e',btnDark:'#b3a3c4'},
  orange:{label:'橘',light:'#b3541e',dark:'#e09a63',btnLight:'#a34c18',btnDark:'#e09a63'},
  gray:{label:'深灰',light:'#3f4750',dark:'#aeb9c4',btnLight:'#343b43',btnDark:'#aeb9c4'}};
function applyAccent(){
  const key=ls.getItem('rv_accent')||'blue',a=ACCENTS[key]||ACCENTS.blue;
  const dark=document.documentElement.dataset.theme==='dark',root=document.documentElement.style;
  root.setProperty('--accent',dark?a.dark:a.light);
  root.setProperty('--accent2',dark?a.dark:a.light);
  root.setProperty('--btn',dark?a.btnDark:a.btnLight);
  root.setProperty('--btn-text',dark?'#0a1622':'#ffffff');
  $$('[data-accent]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.accent===key?'true':'false'));
}
function initAccent(){
  const card=$('#tab-params .card');if(card&&!$('#accentRow')){
    const d=document.createElement('details');d.innerHTML=`<summary>主題色自訂</summary>
      <div class="controls" id="accentRow" role="group" aria-label="主題色">${Object.entries(ACCENTS).map(([k,a])=>`<button type="button" class="btn ghost small" data-accent="${k}" aria-pressed="false"><span class="dot" style="background:${a.light}"></span>${a.label}</button>`).join('')}</div>
      <p class="small muted">沉穩色票，淺色／深色皆可讀；選擇存本機，驗證帳號後同步雲端。</p>`;
    card.appendChild(d);
    d.querySelectorAll('[data-accent]').forEach(b=>b.onclick=()=>{ls.setItem('rv_accent',b.dataset.accent);applyAccent();saveSettings();toast('主題色已套用');});
  }
  applyAccent();
  $('#themeSel')?.addEventListener('change',()=>setTimeout(applyAccent,0));
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{applyTheme();applyAccent();});
}
/* ---- a11y tab arrow keys ---- */
function initTabKeys(){
  document.addEventListener('keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
    const btn=e.target.closest?.('[role="tab"]');if(!btn)return;
    const list=[...btn.parentElement.querySelectorAll('[role="tab"]')];
    const i=list.indexOf(btn);if(i<0)return;
    const next=list[(i+(e.key==='ArrowRight'?1:-1)+list.length)%list.length];
    next.focus();next.click();
  });
  $$('#mainTabs button').forEach((b,i)=>{b.setAttribute('role','tab');b.setAttribute('aria-selected',b.classList.contains('on')?'true':'false');});
  $('#mainTabs')?.setAttribute('role','tablist');
  const rt=$('#resultTabs');if(rt)rt.setAttribute('role','tablist');
  const resEl=$('#result');if(resEl&&window.MutationObserver)new MutationObserver(()=>{const r=$('#resultTabs');if(r)r.setAttribute('role','tablist');}).observe(resEl,{childList:true});
}
/* ---- PWA install ---- */
function initPwa(){
  if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').catch(()=>{});}
  let deferred=null;const btn=$('#installBtn');
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(btn)btn.hidden=false;});
  if(btn)btn.onclick=async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice.catch(()=>{});deferred=null;btn.hidden=true;};
  window.addEventListener('appinstalled',()=>{if(btn)btn.hidden=true;});
}
function initInventoryGuide(){
  const d=$('#invGuideSteps');if(!d)return;
  d.open=ls.getItem('rv_invguide_open')==='1';
  d.addEventListener('toggle',()=>ls.setItem('rv_invguide_open',d.open?'1':'0'));
  window.openInventoryGuide=()=>{d.open=true;$('#inventoryGuide')?.scrollIntoView({behavior:'smooth',block:'start'});};
  document.addEventListener('click',e=>{const a=e.target.closest?.('a[href="#inventoryGuide"]');if(a){d.open=true;}});
}
initInventoryGuide();
initToolSubtabs();
initSuggest();
initAccent();
initTabKeys();
initPwa();

initAuth();
