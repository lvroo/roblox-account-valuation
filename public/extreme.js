/* extreme.js — v5.3 全功能整理增強層
   defer 載入於 app.js、platform.js 之後；只做前端行為與 DOM 注入，不改估價邏輯。
   原則：資料取自既有 DOM／既有 API；查不到或推估的項目一律誠實標示，不編造。
   每個模組以 try/catch 包覆，任一模組失敗不影響主站。 */
(function(){
'use strict';
/* ---------- 共用工具 ---------- */
const q=(s,r)=> (r||document).querySelector(s);
const qa=(s,r)=> [...(r||document).querySelectorAll(s)];
const escX=s=> (typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
const fmtX=n=> (typeof fmt==='function'?fmt(n):(n==null||isNaN(n)?'—':Math.round(n).toLocaleString('en-US')));
const toastX=(m,t)=>{try{if(typeof toast==='function')toast(m,t);}catch(e){}};
const confirmX=(title,opts)=> (typeof confirmModal==='function'?confirmModal(title,opts):Promise.resolve(false));
const askX=opts=> (typeof askModal==='function'?askModal(opts):Promise.resolve(null));
const copyX=async text=>{try{if(typeof copyText==='function'){await copyText(text);return;}}catch(e){}
  try{await navigator.clipboard.writeText(text);toastX('已複製');}catch(e){toastX('複製失敗，請手動複製','err');}};
const lsGet=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?f:v;}catch(e){return f;}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const lsArr=(k,f)=>{const v=lsGet(k,f);return Array.isArray(v)?v:(f||[]);};
const lsObj=(k,f)=>{const v=lsGet(k,f);return(v&&typeof v==='object'&&!Array.isArray(v))?v:(f||{});};
const debounce=(fn,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms);};};
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const hashStr=s=>{let h=0;const str=String(s||'');for(let i=0;i<str.length;i++)h=((h<<5)-h+str.charCodeAt(i))|0;return 'h'+(h>>>0).toString(36);};
function run(name,fn){try{fn();}catch(e){try{console.warn('[extreme]',name,e);}catch(_){}}}
/* v5.3 主導航順序：主要 單一估價/市集/市場行情/更多工具/個人頁/幫助中心，次要 批次/快照/參數（鍵盤 1–9 依此順序） */
const TABS=['single','marketplace','market','tools','profile','help','batch','snapshots','params'];
function currentTab(){const b=q('#mainTabs button.on');return b?b.dataset.tab:'single';}
function gotoTab(name){if(!TABS.includes(name))return;const b=q('#mainTabs button[data-tab="'+name+'"]');
  if(!b)return;
  if(!b.classList.contains('on'))b.click();
  /* 次要分頁在窄螢幕可能被擠出可視區：捲入可見，不跳動頁面本身 */
  try{b.scrollIntoView({block:'nearest',inline:'center',behavior:prefs.motion==='reduce'?'auto':'smooth'});}catch(e){}}
function relTimeX(iso){const d=new Date(iso);if(isNaN(d))return'';
  const m=Math.floor((Date.now()-d)/60000);
  if(m<1)return'剛剛';if(m<60)return m+' 分鐘前';if(m<1440)return Math.floor(m/60)+' 小時前';
  if(m<43200)return Math.floor(m/1440)+' 天前';return String(iso).slice(0,10);}

/* ---------- (60) 設定集中面板與偏好 ---------- */
const ACCENTS={blue:{label:'藍',color:'#4a7fb5'},teal:{label:'青',color:'#3d8a7d'},
  amber:{label:'琥珀',color:'#b07d3c'},rose:{label:'玫瑰',color:'#b45a6d'},violet:{label:'紫',color:'#7a6aa8'}};
const prefs=Object.assign({vibrate:true,motion:'follow',font:'standard',theme:'follow',accent:'blue',notif:true},
  lsObj('rv_prefs',{}));
if(!ACCENTS[prefs.accent])prefs.accent='blue';
if(!['follow','light','dark','scheduled'].includes(prefs.theme))prefs.theme='follow';
if(!['standard','large'].includes(prefs.font))prefs.font='standard';
if(!['follow','reduce'].includes(prefs.motion))prefs.motion='follow';
prefs.vibrate=prefs.vibrate!==false;prefs.notif=prefs.notif!==false;
function savePrefs(){lsSet('rv_prefs',prefs);}
function scheduledDark(){const h=new Date().getHours();return h>=19||h<7;}
function applyPrefs(){
  const root=document.documentElement;
  root.dataset.font=prefs.font;                 /* standard | large */
  root.dataset.motion=prefs.motion;             /* follow | reduce */
  root.dataset.accent=prefs.accent;             /* blue | teal | amber | rose | violet */
  root.dataset.notif=prefs.notif?'on':'off';
  const sel=q('#themeSel');
  if(prefs.theme==='scheduled'){
    const dark=scheduledDark();
    root.dataset.theme=dark?'dark':'light';
    if(sel)sel.value=dark?'dark':'light';       /* 只同步顯示，不觸發 app 的 onchange */
  }else{
    const v=prefs.theme==='follow'?'system':prefs.theme;
    try{if(localStorage.getItem('rv_theme')!==v)localStorage.setItem('rv_theme',v);}catch(e){}
    if(sel&&sel.value!==v){sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}));}
    else if(sel){const dark=v==='dark'||(v==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
      root.dataset.theme=dark?'dark':'light';}
  }
  if(!prefs.notif)qa('[data-notif-count]').forEach(b=>{b.hidden=true;});
  const panel=q('.settings-panel[data-ext-settings]');
  if(panel){qa('[data-ext-set]',panel).forEach(el=>{
      const k=el.dataset.extSet;
      if(el.type==='checkbox')el.checked=!!prefs[k];else el.value=prefs[k];});
    qa('[data-ext-accent]',panel).forEach(b=>{const on=b.dataset.extAccent===prefs.accent;
      b.setAttribute('aria-pressed',String(on));
      b.style.outline=on?'2px solid '+ACCENTS[b.dataset.extAccent].color:'';
      b.style.outlineOffset='2px';});}
}
function buildSettings(){
  const head=q('.headright');if(!head||q('[data-ext-gear]'))return;
  const gear=document.createElement('button');
  gear.type='button';gear.className='authbtn';gear.dataset.extGear='1';
  gear.setAttribute('aria-label','設定');gear.setAttribute('aria-haspopup','dialog');gear.setAttribute('aria-expanded','false');gear.title='設定（明暗、字體、動畫）';
  gear.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.51 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.24.6.86 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z"/></svg>';
  head.appendChild(gear);
  const panel=document.createElement('div');
  panel.className='settings-panel';panel.dataset.extSettings='1';panel.hidden=true;
  panel.setAttribute('role','dialog');panel.setAttribute('aria-label','設定');
  const swatches=Object.keys(ACCENTS).map(k=>
    '<button type="button" class="btn ghost small" data-ext-accent="'+k+'" aria-pressed="false" '+
    'style="border-color:'+ACCENTS[k].color+'"><span aria-hidden="true" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:'+
    ACCENTS[k].color+';vertical-align:-1px;margin-right:6px"></span>'+ACCENTS[k].label+'</button>').join('');
  panel.innerHTML=
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px">'+
    '<h3>設定</h3><button type="button" class="btn ghost small" data-ext-settings-close>關閉</button></div>'+
    '<p class="small muted">這裡改的是「看起來、用起來」的感覺，不會影響估價結果。設定只存在這台裝置的瀏覽器，不會上傳，換裝置要重新設定。</p>'+'<h4 class="setgroup">外觀</h4>'+
    '<div class="setrow"><div><b>畫面明暗（主題）</b><p>淺色像白天、深色像夜間模式，晚上看比較不刺眼。「跟隨系統」會跟著手機／電腦的設定走；「定時深色」是每天 19:00 到隔天 07:00 自動變深色。</p></div>'+
      '<select data-ext-set="theme" style="max-width:190px">'+
      '<option value="follow">跟隨系統</option><option value="light">淺色</option>'+
      '<option value="dark">深色</option><option value="scheduled">定時深色</option></select></div>'+
    '<div class="setrow" style="flex-direction:column;align-items:stretch"><div><b>強調色（按鈕和重點文字的顏色）</b><p>選一個你看得舒服的顏色，點了馬上生效。只是換顏色，不影響任何功能或價格。</p></div>'+
      '<div class="controls" style="flex-wrap:wrap">'+swatches+'</div></div>'+
    '<h4 class="setgroup">閱讀與動畫</h4>'+'<div class="setrow"><div><b>字體大小</b><p>選「放大」後，全站的字和行距都會變大一級，看起來比較不吃力；手機上版面會自動調整，不會擠成一團。</p></div>'+
      '<select data-ext-set="font" style="max-width:150px">'+
      '<option value="standard">標準</option><option value="large">放大</option></select></div>'+
    '<div class="setrow"><div><b>動畫效果</b><p>選「減少動畫」後，畫面切換幾乎不再滑動、放大或閃爍，眼睛比較不累，也比較省電。</p></div>'+
      '<select data-ext-set="motion" style="max-width:150px">'+
      '<option value="follow">跟隨系統</option><option value="reduce">減少動畫</option></select></div>'+
    '<h4 class="setgroup">提醒與回饋</h4>'+'<div class="setrow"><div><b>震動回饋（手機）</b><p>打開時，收藏、送出、切換分頁等操作會輕輕震一下，讓你知道有按到。不喜歡就關掉，電腦上沒有作用。</p></div>'+
      '<input type="checkbox" data-ext-set="vibrate" aria-label="震動回饋"></div>'+
    '<div class="setrow"><div><b>通知紅點</b><p>打開時，右上角鈴鐺會顯示未讀通知的數字。關掉只是不顯示數字，通知本身還在，點鈴鐺一樣看得到。</p></div>'+
      '<input type="checkbox" data-ext-set="notif" aria-label="通知紅點"></div>'+
    '<p class="small muted" style="margin-top:14px">電腦鍵盤快捷鍵（打字時不會觸發）：按 / 直接跳到搜尋框、按 1–9 切換分頁、按 ? 看說明、按 Esc 關閉彈窗。</p>';
  document.body.appendChild(panel);
  const setSettingsOpen=open=>{
    if(open){panel.hidden=false;void panel.offsetWidth;panel.classList.add('open');
      document.body.classList.add('ext-settings-open');
      const c=q('[data-ext-settings-close]',panel);if(c)c.focus({preventScroll:true});}
    else{panel.classList.remove('open');document.body.classList.remove('ext-settings-open');
      setTimeout(()=>{if(!panel.classList.contains('open'))panel.hidden=true;},380);
      if(panel.contains(document.activeElement))gear.focus({preventScroll:true});}
    gear.setAttribute('aria-expanded',String(open));};
  panel.__extClose=()=>setSettingsOpen(false);
  gear.addEventListener('click',()=>{
    setSettingsOpen(!panel.classList.contains('open'));applyPrefs();});
  panel.addEventListener('click',e=>{
    if(e.target.closest('[data-ext-settings-close]')){setSettingsOpen(false);return;}
    const sw=e.target.closest('[data-ext-accent]');
    if(sw){prefs.accent=sw.dataset.extAccent;savePrefs();applyPrefs();vib(8);}
  });
  panel.addEventListener('change',e=>{
    const el=e.target.closest('[data-ext-set]');if(!el)return;
    const k=el.dataset.extSet;
    prefs[k]=el.type==='checkbox'?el.checked:el.value;
    savePrefs();applyPrefs();
    if(k==='vibrate'&&prefs.vibrate)vib(12);
  });
  document.addEventListener('click',e=>{
    if(panel.classList.contains('open')&&!panel.contains(e.target)&&!gear.contains(e.target))setSettingsOpen(false);});
  const sel=q('#themeSel');
  if(sel)sel.addEventListener('change',()=>{
    /* 使用者手動改頁首主題時，同步回偏好（定時模式也會被手動選擇取代） */
    prefs.theme=sel.value==='system'?'follow':sel.value;savePrefs();applyPrefs();});
  setInterval(()=>{if(prefs.theme==='scheduled')applyPrefs();},60000);
}
/* (9) 震動回饋（可關） */
function vib(ms){try{if(prefs.vibrate&&navigator.vibrate)navigator.vibrate(ms||10);}catch(e){}}

/* ---------- 全域注入元件：捲動進度／回到頂部／離線橫幅／同步指示 ---------- */
function buildChrome(){
  if(!q('#scrollProgress')){const d=document.createElement('div');d.id='scrollProgress';
    d.setAttribute('aria-hidden','true');document.body.appendChild(d);}
  if(!q('#toTop')){const b=document.createElement('button');b.id='toTop';b.type='button';
    b.setAttribute('aria-label','回到頂部');b.setAttribute('data-tip','回到頂部');
    b.textContent='↑';b.addEventListener('click',()=>{
      window.scrollTo({top:0,behavior:prefs.motion==='reduce'?'auto':'smooth'});});
    document.body.appendChild(b);}
  if(!q('#offlineBar')){const d=document.createElement('div');d.id='offlineBar';
    d.setAttribute('role','status');
    d.innerHTML='<span data-ext-offline-text></span> '+
      '<button type="button" class="btn ghost small" data-ext-offline-reload>重新整理</button>';
    d.querySelector('[data-ext-offline-reload]').addEventListener('click',()=>location.reload());
    document.body.appendChild(d);}
  if(!q('[data-ext-sync-wrap]')){const wrap=document.createElement('div');
    wrap.dataset.extSyncWrap='1';wrap.className='ext-syncpill';
    /* 位置由 extreme.css 統一管理（與比較托盤/離線/回頂錯開） */
    wrap.title='本機儲存指示：偏好與草稿存在這台裝置，不代表雲端同步';
    wrap.style.opacity='0';wrap.style.transition='opacity .35s ease';
    wrap.innerHTML='<span class="syncdot" data-ext-sync="1"></span>'+
      '<span data-ext-sync-label>本機儲存</span>';
    document.body.appendChild(wrap);}
  const onScroll=()=>{
    const h=document.documentElement;
    const max=h.scrollHeight-h.clientHeight;
    const bar=q('#scrollProgress');
    if(bar)bar.style.setProperty('--p',max>0?clampN(window.scrollY/max,0,1):0);
    const top=q('#toTop');if(top)top.classList.toggle('show',window.scrollY>=600);
    hideHover();
  };
  let ticking=false;
  window.addEventListener('scroll',()=>{if(!ticking){ticking=true;
    requestAnimationFrame(()=>{ticking=false;run('scroll',onScroll);});}},{passive:true});
  onScroll();
}
/* (31/38) 離線橫幅 */
function setOfflineBar(){
  const bar=q('#offlineBar');if(!bar)return;
  const txt=q('[data-ext-offline-text]',bar);
  if(!navigator.onLine){
    if(txt)txt.textContent='目前沒有網路：你看到的是先前已載入的內容。估價、市集和私訊都需要連線，下一步：檢查 Wi-Fi／行動數據，恢復後按「重新整理」。';
    bar.classList.add('show');document.body.classList.add('ext-offline-open');
  }else if(bar.classList.contains('show')){
    if(txt)txt.textContent='已恢復連線，可以繼續估價和看市集了。';
    setTimeout(()=>{if(navigator.onLine){bar.classList.remove('show');document.body.classList.remove('ext-offline-open');}},2400);
  }
}
/* (32) 同步指示：監聽 localStorage 寫入（本機儲存，非雲端） */
function watchLocalWrites(){
  let lastMark=0,hideTimer=null;
  const mark=()=>{
    const now=Date.now();if(now-lastMark<900)return;lastMark=now;
    const dot=q('.syncdot[data-ext-sync]'),label=q('[data-ext-sync-label]');
    if(!dot||!label)return;
    const t=new Date();
    const hh=String(t.getHours()).padStart(2,'0'),mm=String(t.getMinutes()).padStart(2,'0'),
          ss=String(t.getSeconds()).padStart(2,'0');
    label.textContent='已存在這台裝置 '+hh+':'+mm+':'+ss;
    dot.classList.remove('ok');dot.classList.add('syncing');
    const wrap=q('[data-ext-sync-wrap]');if(wrap)wrap.style.opacity='1';
    clearTimeout(hideTimer);
    hideTimer=setTimeout(()=>{if(wrap)wrap.style.opacity='0';},2600);
    setTimeout(()=>{dot.classList.remove('syncing');dot.classList.add('ok');},700);
  };
  try{
    if(!Storage.prototype.__extPatched){
      const orig=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){const r=orig.call(this,k,v);
        if(this===window.localStorage)mark();return r;};
      Storage.prototype.__extPatched=true;
    }
  }catch(e){}
  window.addEventListener('storage',mark);
}

/* ---------- (47) 分頁記憶與深連結 ---------- */
function syncTabUrl(name){
  try{const u=new URL(location.href);
    u.searchParams.set('tab',name);u.searchParams.delete('listing');u.hash='tab='+name;
    history.replaceState(null,'',u);}catch(e){}
  try{localStorage.setItem('rv_tab',name);}catch(e){}
}
function initTabDeepLink(){
  const params=new URLSearchParams(location.search);
  if(params.get('listing'))return;              /* 刊登深連結由 platform 處理，不覆蓋 */
  let want=params.get('tab');
  if(!want&&location.hash){const m=location.hash.match(/^#(?:tab=)?([a-z]+)$/);
    if(m&&TABS.includes(m[1]))want=m[1];}
  if(!want)want=localStorage.getItem('rv_tab');
  if(want&&TABS.includes(want)&&want!==currentTab())gotoTab(want);
}

/* ---------- (37) 新手導覽（四步，可跳過，記住已看） ---------- */
const TOUR_STEPS=[
  {tab:'single',title:'第 1 步：輸入名字估價',body:'在搜尋框輸入 Roblox 的 username（登入用的英文名字，不是顯示名稱），按「開始估價」就會逐項算給你看。重要：估價前先照首頁橘色框的教學把道具欄設為公開，不然很多物品查不到、價格會偏低。'},
  {tab:'marketplace',title:'第 2 步：逛市集看刊登',body:'市集是別人刊登要賣的帳號。可以打關鍵字、拉價格區間篩選，按愛心收藏，按「加入比較」把最多 4 筆並排看。點「私訊賣家」就能聊天和出價；本站不經手金錢，付款前請自己查證對方帳號。'},
  {tab:null,title:'第 3 步：行情、工具與次要功能',body:'上方主要分頁依序是：單一估價、市集、市場行情、更多工具、個人頁、幫助中心。比較少用的批次估價、快照紀錄、估價參數排在最後三個，需要時再點，不用先學。'},
  {tab:null,title:'第 4 步：調整成你舒服的樣子',body:'右上角齒輪是設定：可以換深色／淺色、放大字體、減少動畫，每個選項旁邊都有白話說明。不懂的地方先看「幫助中心」。設定只存在這台裝置，不會影響估價。'}];
let tourIdx=0;
function showTour(){
  if(localStorage.getItem('rv_tour_done'))return;
  const _sp=new URLSearchParams(location.search);
  if(_sp.get('listing')||(_sp.get('tab')&&_sp.get('tab')!=='single'))return;
  if(currentTab()!=='single'||q('.modal.open')||q('.settings-panel.open'))return;
  const _u=q('#username');if(_u&&_u.value.trim())return;
  let el=q('.tour[data-ext-tour]');
  if(!el){el=document.createElement('div');el.className='tour';el.dataset.extTour='1';
    el.setAttribute('role','dialog');el.setAttribute('aria-label','新手導覽');
    document.body.appendChild(el);}
  const step=TOUR_STEPS[tourIdx];
  if(step.tab)gotoTab(step.tab);
  el.hidden=false;document.body.classList.add('ext-tour-open');
  el.innerHTML='<div class="tourcard"><div class="toursteps">'+
    TOUR_STEPS.map((_,i)=>'<i class="'+(i<=tourIdx?'on':'')+'"></i>').join('')+'</div>'+
    '<p class="small muted" style="margin:0 0 4px">快速認識本站（'+(tourIdx+1)+' / '+TOUR_STEPS.length+'）</p>'+
    '<h3>'+escX(step.title)+'</h3><p>'+escX(step.body)+'</p>'+
    '<div class="controls" style="margin-top:12px;flex-wrap:wrap">'+
    (tourIdx>0?'<button type="button" class="btn ghost small" data-ext-tour-prev>上一步</button>':'')+
    '<button type="button" class="btn small" data-ext-tour-next>'+(tourIdx===TOUR_STEPS.length-1?'完成':'下一步')+'</button>'+
    '<button type="button" class="btn ghost small" data-ext-tour-skip>跳過導覽</button></div></div>';
  el.querySelector('[data-ext-tour-next]').onclick=()=>{
    if(tourIdx>=TOUR_STEPS.length-1)endTour(el);else{tourIdx++;showTour();}};
  const prev=el.querySelector('[data-ext-tour-prev]');
  if(prev)prev.onclick=()=>{tourIdx=Math.max(0,tourIdx-1);showTour();};
  el.querySelector('[data-ext-tour-skip]').onclick=()=>endTour(el);
  const nx=el.querySelector('[data-ext-tour-next]');if(nx)nx.focus({preventScroll:true});
}
function endTour(el){try{localStorage.setItem('rv_tour_done','1');}catch(e){}
  if(el)el.hidden=true;document.body.classList.remove('ext-tour-open');gotoTab('single');}

/* ---------- (19) 鍵盤快捷鍵 ---------- */
function isTyping(el){return el&&(el.tagName==='INPUT'||el.tagName==='TEXTAREA'||
  el.tagName==='SELECT'||el.isContentEditable);}
document.addEventListener('keydown',e=>{
  run('keyboard',()=>{
    if(e.key==='Escape'){
      closeViewer();closeQuickMenu();hideHover();
      const panel=q('.settings-panel[data-ext-settings]');
      if(panel&&panel.classList.contains('open')&&panel.__extClose)panel.__extClose();
      const tourEl=q('.tour[data-ext-tour]');
      if(tourEl&&!tourEl.hidden)endTour(tourEl);
      const drop=q('#notifDrop');if(drop&&!drop.hidden){drop.hidden=true;
        q('#bellBtn')?.setAttribute('aria-expanded','false');}
      qa('.searchhist').forEach(h=>h.style.display='none');
      const qr=q('[data-ext-qrmodal]');if(qr)qr.remove();
      if(isTyping(document.activeElement))document.activeElement.blur();
      return;
    }
    if(isTyping(e.target)||e.metaKey||e.ctrlKey||e.altKey)return;
    if(q('.modal.open'))return;
    if(viewerOpen){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')stepViewer(e.key==='ArrowRight'?1:-1);
      return;
    }
    const actRow=e.target.closest&&e.target.closest('[data-ext-activity-item]');
    if(actRow&&(e.key==='Enter'||e.key===' ')){e.preventDefault();actRow.click();return;}
    if(e.key==='/'){e.preventDefault();gotoTab('single');
      const u=q('#username');if(u){u.focus();u.select&&u.select();}}
    else if(e.key==='?'){e.preventDefault();
      askX({title:'鍵盤快捷鍵',desc:'／：聚焦搜尋框\n1–9：切換分頁（1 單一估價／2 市集／3 市場行情／4 更多工具／5 個人頁／6 幫助中心／7 批次估價／8 快照紀錄／9 估價參數）\n？：顯示這份說明\nEsc：關閉彈窗、選單與圖片檢視器\n圖片檢視器中：← → 切換圖片、滾輪縮放、雙擊放大',
        confirmText:'知道了',cancelText:'關閉'});}
    else if(/^[1-9]$/.test(e.key)){gotoTab(TABS[Number(e.key)-1]);vib(8);}
  });
});

/* ---------- (11) 最近看過與依價格區間推薦 ---------- */
function recentList(){return lsArr('rv_recent',[]).filter(x=>x&&typeof x==='object'&&(x.id||x.acc));}
function pushRecent(item){
  if(!item||(!item.id&&!item.acc))return;
  const list=recentList().filter(x=>!(x.type===item.type&&
    String(x.id||x.acc).toLowerCase()===String(item.id||item.acc).toLowerCase()));
  list.unshift(Object.assign({at:Date.now()},item));
  lsSet('rv_recent',list.slice(0,12));
  scheduleScan();
}
function cardData(card){
  if(!card)return null;
  const sellerBtn=q('[data-seller]',card);
  const msgBtn=q('[data-msg-seller]',card);
  return {
    id:card.dataset.listingCard||'',
    acc:card.dataset.acc||'',
    price:Number(card.dataset.price)||0,
    priceText:(q('.lprice',card)||{}).textContent?.trim()||'',
    title:(q('h4',card)||{}).textContent?.trim()||card.dataset.acc||'刊登',
    seller:(sellerBtn&&sellerBtn.textContent.trim())||(msgBtn&&msgBtn.dataset.msgSeller)||'',
    desc:(q('.ldesc',card)||{}).textContent?.trim()||'',
    img:(q('.lcover img',card)||{}).src||''
  };
}
function openListingById(id,acc){
  gotoTab('marketplace');
  try{if(window.Platform&&typeof window.Platform.openListing==='function'&&id){
    window.Platform.openListing(id);return;}}catch(e){}
  if(id){try{const u=new URL(location.href);u.searchParams.set('listing',id);
    history.replaceState(null,'',u);}catch(e){}}
  else if(acc){const u=q('#username');gotoTab('single');if(u)u.value=acc;}
}
let recentSig='';
function renderRecent(){
  const dash=q('#dashboard');if(!dash)return;
  let box=q('[data-ext-recent]');
  if(!box){box=document.createElement('section');box.className='card recentrow-wrap ext-homebox';
    box.dataset.extRecent='1';
    dash.parentNode.insertBefore(box,dash);}
  const recent=recentList();
  const dashCards=qa('#dashListings [data-listing-card]').map(cardData).filter(Boolean);
  const prices=recent.filter(x=>x.type==='listing'&&x.price>0).map(x=>x.price).sort((a,b)=>a-b);
  let recs=[];
  if(prices.length&&dashCards.length){
    const mid=prices[Math.floor(prices.length/2)];
    const lo=mid*0.6,hi=mid*1.4;
    const seen=new Set(recent.map(x=>String(x.id)));
    recs=dashCards.filter(c=>c.price>=lo&&c.price<=hi&&!seen.has(String(c.id))).slice(0,4);
  }
  const sig=JSON.stringify([recent.map(x=>x.type+':'+(x.id||x.acc)+':'+(x.price||'')),
    dashCards.map(c=>c.id+':'+c.price)]);
  if(sig===recentSig&&box.innerHTML)return;
  recentSig=sig;
  const chips=recent.length?recent.slice(0,8).map(x=>
    '<button type="button" class="btn ghost small ext-chip" data-ext-recent-item="'+
    escX(x.type)+':'+escX(x.id||x.acc)+'" data-ext-recent-acc="'+escX(x.acc||'')+'">'+
    escX(x.type==='account'?'帳號 '+x.acc:(x.title||x.acc||'刊登'))+
    (x.priceText?'・'+escX(x.priceText):'')+'</button>').join('')
    :'';
  const recHtml=recs.length?recs.map(c=>
    '<button type="button" class="btn ghost small ext-chip" data-ext-recent-item="listing:'+escX(c.id)+
    '" data-ext-recent-acc="'+escX(c.acc)+'">'+escX(c.title)+'・'+escX(c.priceText)+'</button>').join('')
    :'';
  /* 沒紀錄也沒推薦時整卡隱藏，不在首頁佔一個空區塊；有內容才出現 */
  box.hidden=!recent.length&&!recs.length;
  if(box.hidden){box.innerHTML='';return;}
  box.innerHTML=(recent.length?
    '<div class="ext-boxhead"><h3>最近看過</h3>'+
    '<button type="button" class="btn ghost small" data-ext-recent-clear>清除紀錄</button></div>'+
    '<div class="recentrow">'+chips+'</div>':'')+
    (recs.length?'<h4 class="ext-subhead">依你看過的價格區間推薦</h4><div class="recentrow">'+recHtml+'</div>'+
    '<p class="small muted ext-boxnote">推薦只用首頁現有刊登與你本機的瀏覽紀錄計算，沒有額外追蹤。</p>':'');
}

/* ---------- (14) 搜尋歷史／熱門關鍵字 ---------- */
const HOT_KEYWORDS=['Headless','Korblox','Dark Blade','2010','OG']; /* 與市集既有熱門關鍵字一致 */
function searchHist(){return lsArr('rv_search_hist',[]).filter(x=>typeof x==='string'&&x);}
function pushSearchHist(term){
  term=String(term||'').trim();if(!term)return;
  const list=[term,...searchHist().filter(x=>x.toLowerCase()!==term.toLowerCase())].slice(0,10);
  lsSet('rv_search_hist',list);
}
function bindSearchHist(inputId,formId,showHot){
  const input=q('#'+inputId);if(!input||input.dataset.extHist)return;
  input.dataset.extHist='1';
  const parent=input.parentElement;if(!parent)return;
  if(getComputedStyle(parent).position==='static')parent.style.position='relative';
  const drop=document.createElement('div');
  drop.className='searchhist';drop.dataset.extHistFor=inputId;
  drop.style.cssText='display:none;position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:960;'+
    'margin:0;padding:12px;background:var(--surface);border:1px solid var(--border);'+
    'border-radius:16px;box-shadow:var(--shadow);align-items:flex-start'
  parent.appendChild(drop);
  const render=()=>{
    const hist=searchHist();
    if(input.value.trim()&&inputId==='username'){drop.style.display='none';return;}
    if(!hist.length&&!showHot){
      drop.innerHTML='<span class="histlabel">尚無搜尋紀錄（存在本機）</span>';
    }else{
      drop.innerHTML=
        (hist.length?'<span class="histlabel">最近搜尋</span>'+
          hist.map(h=>'<button type="button" class="histchip" data-ext-hist-item="'+escX(h)+'">'+escX(h)+'</button>').join('')+
          '<button type="button" class="histchip" data-ext-hist-clear>清除紀錄</button>'
          :'<span class="histlabel">尚無搜尋紀錄（存在本機）</span>')+
        (showHot?'<span class="histlabel">熱門關鍵字</span>'+
          HOT_KEYWORDS.map(h=>'<button type="button" class="histchip" data-ext-hist-item="'+escX(h)+'">'+escX(h)+'</button>').join(''):'');
    }
    drop.style.display='flex';
  };
  input.addEventListener('focus',render);
  input.addEventListener('input',()=>{if(input.value)drop.style.display='none';});
  input.addEventListener('click',()=>{if(drop.style.display==='none')render();});
  drop.addEventListener('mousedown',e=>{
    const item=e.target.closest('[data-ext-hist-item]');
    if(e.target.closest('[data-ext-hist-clear]')){
      e.preventDefault();lsSet('rv_search_hist',[]);render();return;}
    if(!item)return;
    e.preventDefault();
    input.value=item.dataset.extHistItem;drop.style.display='none';
    const form=q('#'+formId);
    if(form)form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  });
  document.addEventListener('click',e=>{
    if(!parent.contains(e.target))drop.style.display='none';});
}

/* ---------- (21) 即時動態牆（僅最新刊登，誠實標示） ---------- */
let activityTimer=null;
async function loadActivity(){
  const box=q('[data-ext-activity]');if(!box)return;
  try{
    const res=await fetch('/api/admin-records?action=listings&sort=new',
      {headers:{Accept:'application/json'},credentials:'same-origin',
       signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(20000):undefined});
    if(!res.ok)throw new Error('HTTP '+res.status);
    const j=await res.json();
    const items=((j.listings||j.data?.listings||[])||[]).filter(l=>l&&typeof l==='object').slice(0,6);
    if(!items.length){box.hidden=true;return;}
    box.hidden=false;
    box.innerHTML='<div class="ext-boxhead"><h3>即時動態・最新刊登</h3></div>'+
      '<div class="activitywall">'+items.map(l=>
        '<div class="actrow" role="button" tabindex="0" style="cursor:pointer" data-ext-activity-item="'+escX(l.id??'')+
        '" data-ext-recent-acc="'+escX(l.account_username||'')+'">'+
        '<div><b>'+escX(l.title||l.account_username||'刊登')+'</b>'+
        '<div class="small muted">'+escX(l.account_username||'')+
        (l.seller_username?'・賣家 '+escX(l.seller_username):'')+'</div></div>'+
        '<span class="lprice">'+(l.price_twd!=null?'NT$'+fmtX(l.price_twd):'')+'</span>'+
        '<span class="acttime">'+(l.created_at?escX(relTimeX(l.created_at)):'')+'</span></div>').join('')+'</div>'+
      '<p class="small muted" style="margin:8px 0 0">每 60 秒更新。目前只顯示最新刊登；成交與降價沒有即時資料來源，不顯示推測內容。</p>';
  }catch(e){box.hidden=true; /* 失敗就隱藏，不編造動態 */}
}
function buildActivity(){
  const dash=q('#dashboard');if(!dash||q('[data-ext-activity]'))return;
  const box=document.createElement('section');
  box.className='card ext-homebox';box.dataset.extActivity='1';box.hidden=true;
  dash.parentNode.insertBefore(box,dash);
  loadActivity();
  if(!activityTimer)activityTimer=setInterval(()=>{
    if(!document.hidden&&currentTab()==='single')run('activity',loadActivity);},60000);
}

/* ---------- (22) 比較托盤（最多 4 個） ---------- */
let compareItems=lsArr('rv_compare',[]).filter(c=>c&&typeof c==='object'&&c.id);
let compareOpen=false;
function saveCompare(){lsSet('rv_compare',compareItems);}
function renderCompare(){
  let tray=q('#compareTray');
  if(!tray){tray=document.createElement('div');tray.id='compareTray';
    document.body.appendChild(tray);}
  if(!compareItems.length){tray.classList.remove('show');tray.innerHTML='';
    document.body.classList.remove('ext-compare-open');return;}
  tray.classList.add('show');document.body.classList.add('ext-compare-open');
  tray.setAttribute('role','region');tray.setAttribute('aria-label','比較托盤');
  const chips=compareItems.map((c,i)=>
    '<span class="ext-cmpchip">'+escX(c.title)+'・'+escX(c.priceText||'')+
    ' <button type="button" class="ext-cmpx" data-ext-compare-remove="'+i+'" aria-label="從比較移除 '+escX(c.title)+'">×</button></span>').join('');
  const table=compareOpen?'<div class="ext-cmptable tblwrap"><table class="cmp-table"><thead><tr><th>項目</th>'+
    compareItems.map(c=>'<th>'+escX(c.title)+'</th>').join('')+'</tr></thead><tbody>'+
    '<tr><td>售價</td>'+compareItems.map(c=>'<td class="num">'+escX(c.priceText||'—')+'</td>').join('')+'</tr>'+
    '<tr><td>帳號</td>'+compareItems.map(c=>'<td>'+escX(c.acc||'—')+'</td>').join('')+'</tr>'+
    '<tr><td>賣家</td>'+compareItems.map(c=>'<td>'+escX(c.seller||'—')+'</td>').join('')+'</tr>'+
    '<tr><td>說明</td>'+compareItems.map(c=>'<td class="small">'+escX((c.desc||'—').slice(0,80))+'</td>').join('')+'</tr>'+
    '</tbody></table><p class="small muted">資料取自刊登卡片當下顯示內容，售價以刊登頁為準。</p></div>':'';
  tray.innerHTML='<div class="comparebar"><b>比較（'+compareItems.length+' / 4）</b>'+chips+
    '<button type="button" class="btn ghost small" data-ext-compare-toggle>'+(compareOpen?'收起比較表':'展開比較表')+'</button>'+
    '<button type="button" class="btn ghost small" data-ext-compare-clear>清空</button></div>'+table;
}
function addCompare(card){
  const d=cardData(card);if(!d||!d.id)return;
  if(compareItems.some(c=>String(c.id)===String(d.id))){toastX('已在比較托盤中');return;}
  if(compareItems.length>=4){toastX('比較托盤最多 4 個，先移除一個再加入','err');return;}
  compareItems.push(d);saveCompare();renderCompare();vib(10);
  toastX('已加入比較（'+compareItems.length+' / 4）');
}

/* ---------- (41) 懸停預覽（桌機） ---------- */
let hoverTimer=null;
function hideHover(){clearTimeout(hoverTimer);
  const el=q('.hoverpreview[data-ext-hover]');if(el)el.classList.remove('show');}
function showHover(card){
  let el=q('.hoverpreview[data-ext-hover]');
  if(!el){el=document.createElement('div');el.className='hoverpreview';
    el.dataset.extHover='1';document.body.appendChild(el);}
  const d=cardData(card);if(!d)return;
  el.innerHTML='<b>'+escX(d.title)+'</b><div class="lprice">'+escX(d.priceText)+'</div>'+
    '<div class="small muted">帳號：'+escX(d.acc||'—')+'<br>賣家：'+escX(d.seller||'—')+'</div>'+
    (d.desc?'<p class="small" style="margin:6px 0 0">'+escX(d.desc.slice(0,120))+'</p>':'');
  const r=card.getBoundingClientRect();
  el.style.left=(clampN(r.right+10,8,Math.max(8,window.innerWidth-340))+window.scrollX)+'px';
  el.style.top=(clampN(r.top,8,Math.max(8,window.innerHeight-260))+window.scrollY)+'px';
  el.classList.add('show');
}

/* ---------- (30) 長按／右鍵快捷選單 ---------- */
let quickCard=null;
function closeQuickMenu(){const el=q('.quickmenu[data-ext-quick]');if(el)el.hidden=true;quickCard=null;}
function showQuickMenu(x,y,card,items){
  let el=q('.quickmenu[data-ext-quick]');
  if(!el){el=document.createElement('div');el.className='quickmenu';
    el.dataset.extQuick='1';el.setAttribute('role','menu');document.body.appendChild(el);}
  quickCard=card;
  el.innerHTML=items.map(it=>'<button type="button" role="menuitem" data-ext-act="'+it.act+'">'+
    escX(it.label)+'</button>').join('');
  el.hidden=false;
  el.style.left=clampN(x,8,Math.max(8,window.innerWidth-220))+'px';
  el.style.top=clampN(y,8,Math.max(8,window.innerHeight-260))+'px';
}
function cardMenuItems(){return[
  {act:'msg',label:'私訊賣家'},{act:'fav',label:'收藏／取消收藏'},
  {act:'compare',label:'加入比較'},{act:'copylink',label:'複製刊登連結'},
  {act:'shareimg',label:'分享長圖'},{act:'qr',label:'QR Code'}];}
function listingUrl(id){return location.origin+location.pathname+'?listing='+encodeURIComponent(id||'');}

/* ---------- 刊登卡增強：按鈕／標籤／在線推估／倒數／箭頭／截斷 ---------- */
function scanCards(){
  qa('[data-listing-card]').forEach(card=>{
    run('card',()=>{
      const d=cardData(card);
      /* 加入比較＋分享按鈕 */
      if(!q('[data-ext-compare]',card)){
        const row=q('.lactions2',card)||qa('.lactions',card)[0];
        if(row){const b=document.createElement('button');
          b.type='button';b.className='btn ghost small';b.dataset.extCompare='1';
          b.setAttribute('data-tip','加入比較托盤（最多 4 個）');b.textContent='加入比較';
          row.appendChild(b);}
      }
      if(!q('[data-ext-share]',card)){
        const rows=qa('.lactions',card);
        const row=rows[rows.length-1];
        if(row){const b=document.createElement('button');
          b.type='button';b.className='btn ghost small';b.dataset.extShare='1';
          b.setAttribute('data-tip','分享長圖、短連結或 QR Code');b.textContent='分享';
          row.appendChild(b);}
      }
      /* (35) 標籤分級（只看標題/說明/meta，避免每次掃描讀整卡文字） */
      const text=[q('h4',card),q('.ldesc',card),...qa('.lmeta',card)]
        .filter(Boolean).map(el=>el.textContent).join(' ');
      const tags=[];
      if(/Headless|Korblox/i.test(text))tags.push(['tag-rare','稀有資產']);
      if(/剛剛|Just now|[0-9]+\s*分鐘前|[0-9]+\s*min ago/.test(text))tags.push(['tag-new','新刊登']);
      const disc=q('.discbadge',card);
      const discN=disc?parseInt((disc.textContent.match(/-?(\d+)%/)||[])[1],10):0;
      if(discN>=20||/置頂|熱門/.test(text))tags.push(['tag-hot','熱門']);
      const cd=q('[data-countdown]',card);
      const cdMs=cd?new Date(cd.dataset.countdown)-Date.now():NaN;
      if(!isNaN(cdMs)&&cdMs>0&&cdMs<3600000)tags.push(['tag-urgent','即將結標']);
      const tagSig=tags.map(t=>t[0]).join(',');
      let tagRow=q('[data-ext-tags]',card);
      if(tags.length&&(!tagRow||tagRow.dataset.sig!==tagSig)){
        if(!tagRow){tagRow=document.createElement('div');tagRow.dataset.extTags='1';
          const head=q('.lhead',card);
          if(head&&head.nextSibling)card.insertBefore(tagRow,head.nextSibling);
          else card.insertBefore(tagRow,card.firstChild);}
        tagRow.dataset.sig=tagSig;
        tagRow.innerHTML=tags.map(t=>'<span class="'+t[0]+'">'+t[1]+'</span>').join(' ');
      }else if(!tags.length&&tagRow){tagRow.remove();}
      /* (42) 折扣徽章箭頭 */
      if(disc&&!disc.dataset.extArrow){disc.dataset.extArrow='1';
        disc.classList.add('price-down');}
      /* (52) 倒數強調 */
      qa('[data-countdown]',card).forEach(el=>{
        const ms=new Date(el.dataset.countdown)-Date.now();
        el.classList.toggle('countdown-urgent',!isNaN(ms)&&ms>0&&ms<3600000);});
      /* (13) 賣家在線推估（誠實標示） */
      if(!card.dataset.extPresence){
        const sellerEl=q('[data-seller]',card);
        const meta=sellerEl&&sellerEl.closest('.lmeta');
        if(meta){
          card.dataset.extPresence='1';
          let state='較少活躍',dotCls='presence-dot offline';
          if(/剛剛|Just now|[0-9]+\s*分鐘前|[0-9]+\s*min ago/.test(text)){state='近期活躍';dotCls='presence-dot';}
          else if(/[0-9]+\s*小時前|[0-9]+\s*hr ago/.test(text)){state='今日活躍';dotCls='presence-dot away';}
          const wrap=document.createElement('span');
          wrap.className='small muted';
          wrap.innerHTML=' <span class="'+dotCls+'" aria-hidden="true"></span>'+
            state+'（依刊登時間推估）';
          meta.appendChild(wrap);
        }
      }
      /* (57) 長文截斷展開 */
      qa('.ldesc',card).forEach(p=>{
        if(p.dataset.extClamp||p.textContent.trim().length<=120)return;
        p.dataset.extClamp='1';p.classList.add('clamp');
        const b=document.createElement('button');
        b.type='button';b.className='clamp-toggle';b.dataset.extClampBtn='1';b.textContent='展開全文';
        b.addEventListener('click',()=>{
          const open=p.classList.toggle('open');
          b.textContent=open?'收起':'展開全文';});
        p.after(b);
      });
      void d;
    });
  });
  /* (42) 行情表格 +/- 箭頭 */
  qa('#marketRoot td.num, #dashboard td.num').forEach(td=>{
    if(td.dataset.extArrow)return;
    const t=td.textContent.trim();
    if(/^[+＋]/.test(t)){td.dataset.extArrow='1';td.classList.add('price-up');}
    else if(/^[-−]/.test(t)&&/\d/.test(t)){td.dataset.extArrow='1';td.classList.add('price-down');}
  });
  /* (51) 星級進場、結果大數字進場 */
  qa('.stars:not([data-ext-stars])').forEach(el=>{
    el.dataset.extStars='1';
    if(!el.children.length)
      el.innerHTML=[...el.textContent].map(ch=>'<span>'+escX(ch)+'</span>').join('');});
  const big=q('#result .big:not([data-ext-big])');
  if(big){big.dataset.extBig='1';big.classList.add('ext-in');}
  /* (50) 出價成功慶祝（克制）＋複製成功微動畫 */
  qa('.toast:not([data-ext-toast])').forEach(el=>{
    el.dataset.extToast='1';
    if(/出價成功|競標成功|已出價|出價已送出/.test(el.textContent)){
      el.classList.add('celebrate');el.insertAdjacentHTML('beforeend','<i></i>'.repeat(6));vib([12,40,12]);}
    if(/已複製/.test(el.textContent))el.classList.add('copy-ok');
  });
  if(!prefs.notif)qa('[data-notif-count]').forEach(b=>{b.hidden=true;});
}

/* ---------- 市集：篩選記憶／預設／雙向滑桿／即時更新／高亮／分批載入 ---------- */
let filterRestored=false,lastFilterQ=null,userScrolledAt=0;
window.addEventListener('wheel',()=>{userScrolledAt=Date.now();},{passive:true});
window.addEventListener('touchmove',()=>{userScrolledAt=Date.now();},{passive:true});
function readMpFilter(){
  return{q:(q('#mpQ')||{}).value?.trim()||'',min:(q('#mpMin')||{}).value?.trim()||'',
    max:(q('#mpMax')||{}).value?.trim()||'',sort:(q('#mpSort')||{}).value||'new'};
}
function saveMpFilter(){if(q('#mpQ'))lsSet('rv_mp_filter',readMpFilter());}
function triggerMpFilter(){
  const btn=q('#mpFilter');if(!btn)return;
  if(btn.disabled){setTimeout(()=>run('filter-retry',triggerMpFilter),600);return;}
  const y=window.scrollY,t0=Date.now();
  const focusId=document.activeElement&&document.activeElement.id;
  const selStart=focusId==='mpQ'?document.activeElement.selectionStart:null;
  saveMpFilter();btn.click();
  /* (55) 篩選即時更新不跳動：重繪後還原捲動位置（使用者自己捲動則不干涉） */
  [80,350,800].forEach(ms=>setTimeout(()=>{
    if(userScrolledAt<t0&&Math.abs(window.scrollY-y)>4)window.scrollTo(0,y);
    if(focusId==='mpQ'&&(!document.activeElement||document.activeElement===document.body)){
      const nq=q('#mpQ');
      if(nq){nq.focus();
        try{nq.setSelectionRange(selStart,selStart);}catch(e){}}
    }},ms));
}
const triggerMpDebounced=debounce(triggerMpFilter,450);
function applyMpFilterValues(v){
  if(q('#mpQ'))q('#mpQ').value=v.q||'';
  if(q('#mpMin'))q('#mpMin').value=v.min||'';
  if(q('#mpMax'))q('#mpMax').value=v.max||'';
  if(q('#mpSort')&&v.sort)q('#mpSort').value=v.sort;
  syncRangeFromInputs();
}
function syncRangeFromInputs(){
  const lo=q('[data-ext-range-lo]'),hi=q('[data-ext-range-hi]');
  if(!lo||!hi)return;
  const minV=Number((q('#mpMin')||{}).value)||0;
  const maxRaw=(q('#mpMax')||{}).value;
  const maxV=maxRaw===''?Number(hi.max):Number(maxRaw)||Number(hi.max);
  if(document.activeElement!==lo)lo.value=clampN(minV,0,Number(lo.max));
  if(document.activeElement!==hi)hi.value=clampN(maxV,0,Number(hi.max));
  const lab=q('[data-ext-range-label]');
  if(lab){const txt='價格區間：NT$'+fmtX(Number(lo.value))+' – '+
    (Number(hi.value)>=Number(hi.max)?'不限':'NT$'+fmtX(Number(hi.value)));
    if(lab.textContent!==txt)lab.textContent=txt;}
}
function scanMarketplaceTools(){
  const mpQ=q('#mpQ');if(!mpQ)return;
  /* (14/33) 篩選記憶：首次進市集且欄位為空時還原上次篩選 */
  if(!filterRestored){
    filterRestored=true;
    const saved=lsGet('rv_mp_filter',null);
    if(saved&&(saved.q||saved.min||saved.max)&&(mpQ.value===''&&
        ((q('#mpMin')||{}).value||'')===''&&((q('#mpMax')||{}).value||'')==='')){
      applyMpFilterValues(saved);
      setTimeout(()=>run('filter-restore',triggerMpFilter),60);
    }
  }
  const bar=mpQ.closest('.controls')||mpQ.parentElement;
  if(!bar||!bar.parentNode)return;
  let tools=q('[data-ext-mp-tools]',bar.parentNode);
  if(!tools){
    tools=document.createElement('div');tools.dataset.extMpTools='1';
    const maxPrice=Math.max(50000,...qa('[data-listing-card]').map(c=>Number(c.dataset.price)||0));
    const sliderMax=Math.ceil(maxPrice/1000)*1000;
    tools.innerHTML=
      '<div class="presetrow" data-ext-presetrow></div>'+
      '<div><span class="small muted" data-ext-range-label></span>'+
      '<input type="range" class="rangeslider" min="0" max="'+sliderMax+'" step="500" value="0" data-ext-range-lo aria-label="最低價格">'+
      '<input type="range" class="rangeslider" min="0" max="'+sliderMax+'" step="500" value="'+sliderMax+'" data-ext-range-hi aria-label="最高價格"></div>';
    bar.after(tools);
    renderPresets();
    syncRangeFromInputs();
  }
  /* 滑桿上限隨刊登價格調整 */
  const hi=q('[data-ext-range-hi]',tools),lo=q('[data-ext-range-lo]',tools);
  if(hi&&lo){
    const maxPrice=Math.max(50000,...qa('[data-listing-card]').map(c=>Number(c.dataset.price)||0));
    const want=String(Math.ceil(maxPrice/1000)*1000);
    if(hi.max!==want&&document.activeElement!==hi&&document.activeElement!==lo){
      const wasMax=Number(hi.value)>=Number(hi.max);
      lo.max=want;hi.max=want;if(wasMax)hi.value=want;
    }
    syncRangeFromInputs();
  }
  highlightKeywords();
  scanLoadMore();
}
function renderPresets(){
  const row=q('[data-ext-presetrow]');if(!row)return;
  const list=lsArr('rv_mp_presets',[]).filter(p=>p&&typeof p==='object');
  const sig=JSON.stringify(list);
  if(row.dataset.sig===sig)return;
  row.dataset.sig=sig;
  row.innerHTML='<span class="small muted">篩選預設：</span>'+
    (list.length?list.map((p,i)=>'<span class="presetchip">'+
      '<button type="button" class="btn ghost small" data-ext-preset-apply="'+i+'">'+escX(p.name)+'</button>'+
      '<button type="button" class="linkbtn" data-ext-preset-del="'+i+'" aria-label="刪除預設">×</button></span>').join('')
      :'<span class="small muted">尚無預設</span>')+
    '<button type="button" class="btn ghost small" data-ext-preset-save>儲存目前篩選</button>';
}
/* (43) 搜尋關鍵字高亮（只包文字節點，不破壞按鈕） */
function unwrapMarks(root){
  qa('mark.kw',root).forEach(m=>m.replaceWith(document.createTextNode(m.textContent)));
}
function highlightKeywords(){
  const kw=((q('#mpQ')||{}).value||'').trim();
  qa('#mpListingGrid [data-listing-card]').forEach(card=>{
    const sig=kw+'|'+(card.textContent||'').length;
    if(card.dataset.extKw===sig)return;
    unwrapMarks(card);
    card.dataset.extKw=sig;
    if(!kw||kw.length<2)return;
    const re=new RegExp('('+kw.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig');
    qa('h4, .lmeta',card).forEach(el=>{
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{
        acceptNode:n=>(n.parentElement.closest('button,a,details,mark')?
          NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT)});
      const nodes=[];let n;while((n=walker.nextNode()))nodes.push(n);
      nodes.forEach(node=>{
        if(!re.test(node.textContent)){re.lastIndex=0;return;}
        re.lastIndex=0;
        const frag=document.createDocumentFragment();let last=0,m;
        while((m=re.exec(node.textContent))){
          frag.appendChild(document.createTextNode(node.textContent.slice(last,m.index)));
          const mark=document.createElement('mark');mark.className='kw';
          mark.textContent=m[0];frag.appendChild(mark);
          last=m.index+m[0].length;
          if(m[0].length===0)re.lastIndex++;
        }
        frag.appendChild(document.createTextNode(node.textContent.slice(last)));
        node.replaceWith(frag);
      });
    });
  });
}
/* (54) 列表分批載入（每批 12） */
const loadMoreState=new WeakMap();
function scanLoadMore(){
  qa('#mpListingGrid, #dashListings .listinggrid').forEach(grid=>{
    const cards=[...grid.children].filter(el=>el.classList.contains('listing'));
    let btn=grid.nextElementSibling;
    if(!btn||!btn.classList.contains('loadmore')){
      btn=document.createElement('button');btn.type='button';
      btn.className='btn ghost loadmore';btn.style.display='none';
      btn.addEventListener('click',()=>{
        loadMoreState.set(grid,(loadMoreState.get(grid)||12)+12);
        scanLoadMore();vib(8);});
      grid.after(btn);
    }
    const visible=cards.filter(c=>!c.hidden);
    const show=loadMoreState.get(grid)||12;
    visible.forEach((c,i)=>{c.style.display=i<show?'':'none';});
    cards.filter(c=>c.hidden).forEach(c=>{c.style.display='';});
    const remain=visible.length-show;
    btn.style.display=remain<=0?'none':'';
    if(remain>0)btn.textContent='顯示更多刊登（還有 '+remain+' 筆）';
  });
}

/* ---------- (44) 表單即時驗證與完成度 ---------- */
const FORM_GROUPS=[
  {ids:['lfAccount','lfTitle','lfPrice','lfContact'],label:'發布刊登必填完成度'},
  {ids:['wfTitle','wfBudget','wfContact'],label:'需求必填完成度'}];
function fieldValid(el){
  if(!el)return false;
  const v=el.value.trim();
  if(el.type==='number'||/Price|Budget/.test(el.id))return Number(v)>0;
  return v.length>0;
}
function scanForms(){
  FORM_GROUPS.forEach(g=>{
    const first=q('#'+g.ids[0]);if(!first)return;
    const card=first.closest('.card')||first.parentElement;
    let bar=q('[data-ext-formprogress="'+g.ids[0]+'"]',card);
    if(!bar){
      bar=document.createElement('div');
      bar.dataset.extFormprogress=g.ids[0];
      bar.innerHTML='<span class="small muted"></span><div class="formprogress"><i></i></div>';
      const h=card.querySelector('h3,h2');
      if(h)h.after(bar);else card.insertBefore(bar,card.firstChild);
    }
    let done=0;
    g.ids.forEach(id=>{
      const el=q('#'+id);if(!el)return;
      const ok=fieldValid(el);if(ok)done++;
      const touched=el.dataset.extTouched||el.value.trim()!=='';
      el.classList.toggle('field-ok',ok);
      el.classList.toggle('field-err',!ok&&!!touched);
    });
    const pct=Math.round(done/g.ids.length*100);
    const label=bar.querySelector('span'),track=bar.querySelector('.formprogress');
    const txt=g.label+'：'+done+' / '+g.ids.length+'（'+pct+'%）';
    if(label&&label.textContent!==txt)label.textContent=txt;
    if(track){track.style.setProperty('--p',pct);
      track.classList.toggle('done',pct>=100);}
  });
}

/* ---------- (58) tooltip 統一 ---------- */
const TIP_MAP={goBtn:'開始估價（按 / 快速聚焦搜尋）',mpFilter:'套用篩選',
  lfSubmit:'發布刊登',wfSubmit:'發布需求'};
function scanTooltips(){
  Object.keys(TIP_MAP).forEach(id=>{
    const el=q('#'+id);if(el&&!el.dataset.tip)el.dataset.tip=TIP_MAP[id];});
  qa('[data-fav]:not([data-tip])').forEach(el=>el.dataset.tip='收藏這筆刊登');
  qa('[data-msg-seller]:not([data-tip])').forEach(el=>el.dataset.tip='私訊賣家');
  qa('[data-listing-full]:not([data-tip])').forEach(el=>el.dataset.tip='一鍵完整估價');
  qa('[data-listing-copy]:not([data-tip])').forEach(el=>el.dataset.tip='複製刊登文');
  qa('[data-listing-share]:not([data-tip])').forEach(el=>el.dataset.tip='分享刊登');
}

/* ---------- (26) 通知分組與滑動隱藏（本機） ---------- */
function notifGroupOf(text){
  if(/出價|競標|拍賣|bid|offer/i.test(text))return'出價與拍賣';
  if(/私訊|訊息|message/i.test(text))return'私訊';
  if(/估價|價格|追蹤|漲|跌/.test(text))return'價格與追蹤';
  if(/成交|訂單|交易/.test(text))return'交易';
  return'系統與其他';
}
function scanNotifications(){
  const hiddenSet=new Set(lsArr('rv_notif_hidden',[]));
  [q('#notifDrop'),...qa('.notiflist')].filter(Boolean).forEach(box=>{
    const items=qa('.notif',box);
    if(!items.length)return;
    const sig=items.map(el=>hashStr(el.textContent)).join(',');
    items.forEach(el=>{
      el.style.display=hiddenSet.has(hashStr(el.textContent.trim()))?'none':'';});
    if(box.dataset.extNotifSig===sig)return;
    box.dataset.extNotifSig=sig;
    qa('.notifgroup',box).forEach(g=>g.remove());
    const groups=new Map();
    items.forEach(el=>{
      const g=notifGroupOf(el.textContent);
      if(!groups.has(g)){
        const wrap=document.createElement('div');wrap.className='notifgroup';
        wrap.innerHTML='<h4>'+escX(g)+'</h4>';
        groups.set(g,wrap);
      }
      groups.get(g).appendChild(el);
    });
    const anchor=q('.notifdrop-head',box);
    let ref=anchor?anchor.nextSibling:box.firstChild;
    groups.forEach(wrap=>{box.insertBefore(wrap,ref);});
    if(box.id==='notifDrop'&&!q('[data-ext-notif-hint]',box)){
      const hint=document.createElement('p');
      hint.className='small muted';hint.dataset.extNotifHint='1';
      hint.style.cssText='margin:8px 12px';
      hint.textContent='左滑一則通知可隱藏（只存在本機，不影響伺服器紀錄）。';
      box.appendChild(hint);
    }
  });
}

/* ---------- (27) 聊天進階（本機反應／引用／連結預覽／草稿） ---------- */
let chatQuote='';
function msgKeyOf(bubble,row){
  const p=q('p',bubble);
  const idx=row&&row.parentElement?[...row.parentElement.children].indexOf(row):0;
  return hashStr((bubble.classList.contains('mine')?'me|':'peer|')+idx+'|'+(p?p.textContent:bubble.textContent).trim());
}
function scanChat(){
  const composer=q('.chatcomposer');
  if(composer){
    const ta=q('textarea',composer);
    const send=q('[data-msg-send]',composer);
    const peer=send?send.dataset.msgSend:'';
    let stat=q('[data-ext-chatstat]');
    if(!stat){stat=document.createElement('p');
      stat.className='small muted';stat.dataset.extChatstat='1';
      composer.after(stat);}
    if(ta&&peer&&ta.dataset.extDraftPeer!==peer){
      ta.dataset.extDraftPeer=peer;
      const draft=lsObj('rv_chat_drafts',{})[peer];
      if(draft&&!ta.value){ta.value=draft;
        ta.dispatchEvent(new Event('input',{bubbles:true}));}
    }
    if(ta){
      const len=ta.value.length;
      const txt=len>0?
        '自己輸入中… '+len+' / 1000 字・草稿已存於本機（對方輸入狀態目前無法取得）':
        '草稿會存在本機；點訊息可加愛心，長按訊息可引用回覆（皆為本機功能）。';
      if(stat.textContent!==txt)stat.textContent=txt;
    }
    let quoteEl=q('.msgquote[data-ext-quote]');
    if(chatQuote&&!quoteEl){
      quoteEl=document.createElement('div');quoteEl.className='msgquote';
      quoteEl.dataset.extQuote='1';composer.before(quoteEl);
    }
    if(quoteEl){
      if(chatQuote){
        const html='<b>引用回覆</b>'+escX(chatQuote.slice(0,80))+
          ' <button type="button" class="linkbtn" data-ext-quote-cancel>取消引用</button>';
        if(quoteEl.innerHTML!==html)quoteEl.innerHTML=html;
        quoteEl.hidden=false;
      }else quoteEl.hidden=true;
    }
  }
  const reacts=lsObj('rv_msg_react',{});
  qa('.chatbody .msgrow').forEach(row=>{
    const bubble=q('.msgbubble',row);if(!bubble)return;
    const key=row.dataset.extMsgKey||msgKeyOf(bubble,row);
    row.dataset.extMsgKey=key;
    if(reacts[key]&&!q('.msgreact',bubble)){
      const s=document.createElement('span');s.className='msgreact';
      s.textContent='❤';s.title='你加的反應（存在本機）';bubble.appendChild(s);}
    if(!bubble.dataset.extLinkPrev){
      bubble.dataset.extLinkPrev='1';
      const p=q('p',bubble);
      const m=p&&p.textContent.match(/https?:\/\/[^\s]+/);
      if(m){
        try{const u=new URL(m[0]);
          const a=document.createElement('a');
          a.style.cssText='display:block;margin-top:8px;font-size:13px;word-break:break-all';a.href=m[0];a.target='_blank';a.rel='noopener noreferrer';
          a.textContent='連結：'+u.hostname+'（僅顯示網域，未抓取內容）';
          bubble.appendChild(a);
        }catch(e){}
      }
    }
  });
}

/* ---------- (25) 成就解鎖動畫、(29) 個人頁小工具排序／隱藏 ---------- */
function scanProfile(){
  qa('#profileRoot .ach.on:not([data-ext-ach])').forEach((el,i)=>{
    el.dataset.extAch='1';el.style.transitionDelay=(i*90)+'ms';
    requestAnimationFrame(()=>el.classList.add('achieve-unlock'));});
  const panel=q('[data-subpanel="prof:overview"]');if(!panel)return;
  const widgets=[...panel.children].filter(el=>
    el.classList.contains('card')||el.classList.contains('grid'));
  if(!widgets.length)return;
  const keyOf=el=>{const h=el.querySelector('h3,h2');
    return h?h.textContent.trim().slice(0,40):'區塊';};
  widgets.forEach(el=>{
    const key=keyOf(el);el.dataset.extWidgetKey=key;
    const host=el.classList.contains('card')?el:el.querySelector('.card');
    if(host&&!q('[data-ext-widget-bar]',host)){
      const bar=document.createElement('div');
      bar.dataset.extWidgetBar='1';bar.className='controls';
      bar.style.cssText='justify-content:flex-end;margin:0 0 6px';
      bar.innerHTML='<span class="small muted" style="margin-right:auto">這個區塊可以調整位置（只存在這台裝置）</span>'+
        '<button type="button" class="btn ghost small" data-ext-widget-move="-1">↑ 上移</button>'+
        '<button type="button" class="btn ghost small" data-ext-widget-move="1">↓ 下移</button>'+
        '<button type="button" class="btn ghost small" data-ext-widget-hide="1">先隱藏</button>';
      host.insertBefore(bar,host.firstChild);
    }
  });
  const state=lsObj('rv_profile_widgets',{order:[],hidden:[]});
  const order=Array.isArray(state.order)?state.order:[];
  const hidden=new Set(Array.isArray(state.hidden)?state.hidden:[]);
  const keys=widgets.map(keyOf);
  const sig=JSON.stringify([keys,order,hidden]);
  /* 還原列：列出已隱藏區塊 */
  let restore=q('[data-ext-widget-restore]',panel);
  const hiddenKeys=keys.filter(k=>hidden.has(k));
  if(hiddenKeys.length){
    if(!restore){restore=document.createElement('div');
      restore.dataset.extWidgetRestore='1';restore.className='controls';
      panel.insertBefore(restore,panel.firstChild);}
    const html='<span class="small muted">已隱藏區塊（本機設定）：</span>'+hiddenKeys.map(k=>
      '<button type="button" class="btn ghost small" data-ext-widget-show="'+escX(k)+'">顯示「'+escX(k)+'」</button>').join('');
    if(restore.innerHTML!==html)restore.innerHTML=html;
  }else if(restore)restore.remove();
  if(panel.dataset.extWidgetSig===sig)return;
  panel.dataset.extWidgetSig=sig;
  widgets.forEach(el=>{el.style.display=hidden.has(keyOf(el))?'none':'';});
  if(order.length){
    const sorted=[...widgets].sort((a,b)=>{
      const ia=order.indexOf(keyOf(a)),ib=order.indexOf(keyOf(b));
      return(ia<0?99:ia)-(ib<0?99:ib);});
    sorted.forEach(el=>panel.appendChild(el));
  }
}
function saveWidgetState(mutator){
  const state=lsObj('rv_profile_widgets',{order:[],hidden:[]});
  if(!Array.isArray(state.order))state.order=[];
  if(!Array.isArray(state.hidden))state.hidden=[];
  mutator(state);lsSet('rv_profile_widgets',state);
  const panel=q('[data-subpanel="prof:overview"]');
  if(panel)delete panel.dataset.extWidgetSig;
  scheduleScan();
}

/* ---------- (23) 圖片檢視器：全屏縮放／拖曳／上下張 ---------- */
let viewerOpen=false,viewerList=[],viewerIdx=0,viewerScale=1,viewerTx=0,viewerTy=0,viewerPrevOverflow='';
function buildViewer(){
  let el=q('.imgviewer[data-ext-viewer]');
  if(el)return el;
  el=document.createElement('div');el.className='imgviewer';el.dataset.extViewer='1';
  el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','圖片檢視器');
  el.innerHTML='<button type="button" class="ivclose" data-ext-viewer-close aria-label="關閉">×</button>'+
    '<button type="button" class="btn ghost small" style="position:absolute;left:14px;top:50%;z-index:2" data-ext-viewer-prev aria-label="上一張">‹</button>'+
    '<figure><img alt=""><figcaption class="imgviewer-meta"></figcaption></figure>'+
    '<button type="button" class="btn ghost small" style="position:absolute;right:14px;top:50%;z-index:2" data-ext-viewer-next aria-label="下一張">›</button>';
  document.body.appendChild(el);
  const img=q('img',el);
  const apply=()=>{img.style.transform=
    'translate('+viewerTx+'px,'+viewerTy+'px) scale('+viewerScale+')';};
  el._apply=apply;
  q('[data-ext-viewer-close]',el).onclick=closeViewer;
  q('[data-ext-viewer-prev]',el).onclick=()=>stepViewer(-1);
  q('[data-ext-viewer-next]',el).onclick=()=>stepViewer(1);
  el.addEventListener('click',e=>{if(e.target===el)closeViewer();});
  el.addEventListener('wheel',e=>{e.preventDefault();
    viewerScale=clampN(viewerScale*(e.deltaY<0?1.12:0.89),0.5,5);
    if(viewerScale<=1){viewerTx=0;viewerTy=0;}apply();},{passive:false});
  img.addEventListener('dblclick',e=>{e.preventDefault();
    viewerScale=viewerScale>1.2?1:2.5;viewerTx=0;viewerTy=0;apply();});
  const pointers=new Map();let lastDist=0,lastX=0,lastY=0;
  img.addEventListener('pointerdown',e=>{
    img.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    lastX=e.clientX;lastY=e.clientY;lastDist=0;});
  img.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){
      const pts=[...pointers.values()];
      const dist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
      if(lastDist>0)viewerScale=clampN(viewerScale*dist/lastDist,0.5,5);
      lastDist=dist;apply();return;
    }
    if(viewerScale>1){viewerTx+=e.clientX-lastX;viewerTy+=e.clientY-lastY;apply();}
    lastX=e.clientX;lastY=e.clientY;});
  const release=e=>{pointers.delete(e.pointerId);lastDist=0;};
  img.addEventListener('pointerup',release);
  img.addEventListener('pointercancel',release);
  return el;
}
function openViewer(srcs,idx,caption){
  const list=[...new Set((srcs||[]).filter(Boolean))];
  if(!list.length)return;
  viewerList=list;viewerIdx=clampN(idx||0,0,list.length-1);
  viewerScale=1;viewerTx=0;viewerTy=0;viewerOpen=true;
  const el=buildViewer();el.hidden=false;
  if(document.body.style.overflow!=='hidden')viewerPrevOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  paintViewer(caption);
}
function paintViewer(caption){
  const el=buildViewer(),img=q('img',el);
  img.removeAttribute('srcset');img.removeAttribute('sizes');
  img.src=viewerList[viewerIdx];
  img.alt=caption||'圖片';
  viewerScale=1;viewerTx=0;viewerTy=0;el._apply();
  q('.imgviewer-meta',el).textContent=
    (caption?caption+'・':'')+(viewerIdx+1)+' / '+viewerList.length+
    '・滾輪或雙指縮放、雙擊放大、Esc 關閉';
  q('[data-ext-viewer-prev]',el).style.display=viewerList.length<2?'none':'';
  q('[data-ext-viewer-next]',el).style.display=viewerList.length<2?'none':'';
}
function stepViewer(dir){
  if(!viewerOpen||viewerList.length<2)return;
  viewerIdx=(viewerIdx+dir+viewerList.length)%viewerList.length;
  paintViewer();
}
function closeViewer(){
  if(!viewerOpen)return;viewerOpen=false;
  const el=q('.imgviewer[data-ext-viewer]');if(el)el.hidden=true;
  document.body.style.overflow=viewerPrevOverflow||'';viewerPrevOverflow='';
}

/* ---------- (3/16) 懶載入與 srcset、(45) 圖片主色佔位 ---------- */
function scanImages(){
  qa('img:not([data-ext-img])').forEach(img=>{
    img.dataset.extImg='1';
    if(img.closest('.imgviewer'))return;
    if(!img.getAttribute('loading'))img.setAttribute('loading','lazy');
    img.decoding='async';
    const src=img.getAttribute('src')||'';
    const m=src.match(/^(https?:\/\/[^/]*rbxcdn\.com\/[^/]+\/)(\d+)\/(\d+)(\/.*)$/);
    if(m&&!img.srcset){
      const sizes=[75,150,300,420].filter(s=>s!==Number(m[2]));
      img.srcset=[...sizes.map(s=>m[1]+s+'/'+s+m[4]+' '+s+'w'),
        src+' '+m[2]+'w'].join(', ');
      img.sizes='(max-width:640px) 150px, 300px';
      img.addEventListener('error',()=>{
        if(img.srcset){img.removeAttribute('srcset');img.src=src;}},{once:true});
    }
    if(img.complete&&img.naturalWidth)paintDominant(img);
  });
}
function paintDominant(img){
  if(!img||!img.closest('.lcover')||img.dataset.extDominant)return;
  run('dominant-color',()=>{
    const c=document.createElement('canvas');c.width=8;c.height=8;
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0,8,8);
    const data=ctx.getImageData(0,0,8,8).data;   /* 跨域污染時會丟錯，跳過 */
    let r=0,g=0,b=0,n=0;
    for(let i=0;i<data.length;i+=4){if(data[i+3]<40)continue;
      r+=data[i];g+=data[i+1];b+=data[i+2];n++;}
    if(!n)return;
    img.dataset.extDominant='1';
    img.closest('.lcover').style.background=
      'rgba('+Math.round(r/n)+','+Math.round(g/n)+','+Math.round(b/n)+',.20)';
  });
}
document.addEventListener('load',e=>{
  if(e.target&&e.target.tagName==='IMG')paintDominant(e.target);
},true);

/* ---------- (12) 價值組成圓環、行情 spark、(28) 熱力圖、(40) 圖表互動 ---------- */
function scanDonut(){
  const bar=q('#result .compbar');if(!bar)return;
  const segs=[...bar.children].map(el=>({
    pct:parseFloat(el.style.width)||0,
    color:el.style.background||'#888',
    name:el.title||''})).filter(s=>s.pct>0);
  if(!segs.length)return;
  const legendNames=qa('#compLegend > span').map(s=>s.textContent.trim());
  const sig=segs.map(s=>s.pct.toFixed(1)+s.color).join('|');
  let box=bar.parentNode.querySelector('[data-ext-donut]');
  if(box&&box.dataset.sig===sig)return;
  const oldWrap=bar.parentNode.querySelector('[data-ext-donut-wrap]');
  if(oldWrap)oldWrap.remove();
  box=document.createElement('div');box.className='donut';box.dataset.extDonut='1';
  box.dataset.sig=sig;
  const totalPct=segs.reduce((a,s)=>a+s.pct,0)||100;
  let acc=0;
  const stops=segs.map(s=>{
    const from=acc;acc+=s.pct/totalPct*100;
    return s.color+' '+from.toFixed(1)+'% '+Math.min(acc,100).toFixed(1)+'%';}).join(', ');
  const top=segs.reduce((a,b)=>b.pct>a.pct?b:a,segs[0]);
  const wrap=document.createElement('div');
  wrap.dataset.extDonutWrap='1';
  wrap.style.cssText='display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:14px 0';
  box.style.background='conic-gradient('+stops+')';
  box.innerHTML='<span>'+(top.pct/totalPct*100).toFixed(0)+'%<small>'+escX(top.name||'最大組成')+'</small></span>';
  const legend=document.createElement('ul');
  legend.style.cssText='list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:14px';
  legend.innerHTML=segs.map((s,i)=>'<li><span class="dot" style="background:'+
    escX(s.color)+'"></span> '+escX(legendNames[i]||s.name||('項目 '+(i+1)))+'</li>').join('');
  wrap.append(box,legend);
  bar.after(wrap);
}
function scanSpark(){
  /* 沒有真實序列就不畫：只用 window.activitySeries（若主站有提供） */
  const series=window.activitySeries;
  if(!Array.isArray(series)||series.length<2)return;
  const vals=series.map(p=>typeof p==='number'?p:Number(p&&(p.y??p.value??p.avgEstimate)))
    .filter(v=>isFinite(v));
  if(vals.length<2)return;
  qa('#marketRoot .idxcard, #dashboard .idxcard').forEach((card,i)=>{
    if(i>0||q('.spark',card))return;
    const min=Math.min(...vals),max=Math.max(...vals),span=(max-min)||1;
    const pts=vals.map((v,j)=>(j/(vals.length-1)*96+2)+','+(30-(v-min)/span*26)).join(' ');
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','spark');svg.setAttribute('viewBox','0 0 100 34');svg.setAttribute('preserveAspectRatio','none');
    svg.innerHTML='<polyline points="'+pts+'" fill="none" stroke="currentColor" stroke-width="2"/>';
    svg.setAttribute('aria-label','行情走勢小圖（依主站提供的序列）');
    card.appendChild(svg);
  });
}
function scanHeatmap(){
  qa('#marketRoot table').forEach(table=>{
    if(table.dataset.extHeat)return;
    const rows=qa('tbody tr, tr',table).map(tr=>{
      const cells=qa('td',tr);if(cells.length<2)return null;
      const numCell=cells.find(td=>td.classList.contains('num'))||cells[1];
      const val=parseFloat((numCell.textContent||'').replace(/[^0-9.\-]/g,''));
      if(!isFinite(val))return null;
      return{name:cells[0].textContent.trim()+
        (cells.length>2&&cells[1]!==numCell?'・'+cells[1].textContent.trim():''),
        val,text:numCell.textContent.trim()};
    }).filter(Boolean);
    if(rows.length<4)return;
    table.dataset.extHeat='1';
    const vals=rows.map(r=>r.val),min=Math.min(...vals),max=Math.max(...vals);
    const span=(max-min)||1;
    const box=document.createElement('div');
    const cells=rows.slice(0,35).map(r=>{
      const t=(r.val-min)/span;
      const lv=t<0.25?1:t<0.5?2:t<0.75?3:4;
      return '<i class="cell" data-lv="'+lv+'" title="'+
        escX(r.name)+'：'+escX(r.text)+'"></i>';}).join('');
    box.innerHTML='<h4 style="margin:12px 0 6px">資產熱力圖</h4>'+
      '<div class="heatmap">'+cells+'</div>'+
      '<p class="small muted" style="margin:6px 0 0">色塊深淺依上方表格數值相對高低（停留可看名稱與數值），數值以表格為準。</p>';
    const wrap=table.closest('.tblwrap')||table;
    wrap.after(box);
  });
}
function scanCharts(){
  qa('canvas.pchart:not([data-ext-chart])').forEach(cv=>{
    cv.dataset.extChart='1';
    const wrap=cv.parentElement;if(!wrap)return;
    if(getComputedStyle(wrap).position==='static')wrap.style.position='relative';
    const tip=document.createElement('div');
    tip.className='charttip';tip.dataset.extChartTip='1';tip.hidden=true;
    const crossV=document.createElement('div');crossV.className='chartcross-v';crossV.hidden=true;
    const crossH=document.createElement('div');crossH.className='chartcross-h';crossH.hidden=true;
    wrap.append(tip,crossV,crossH);
    const hint=document.createElement('p');
    hint.className='small muted';hint.style.margin='4px 0 0';
    hint.textContent='移動游標看位置參考，點擊圖表放大檢視。';
    wrap.after(hint);
    cv.addEventListener('mousemove',e=>{
      const r=cv.getBoundingClientRect();
      const x=clampN(e.clientX-r.left,0,r.width),y=clampN(e.clientY-r.top,0,r.height);
      tip.hidden=false;crossV.hidden=false;crossH.hidden=false;
      crossV.style.cssText='position:absolute;top:0;bottom:0;width:1px;background:currentColor;opacity:.35;left:'+x+'px;pointer-events:none';
      crossH.style.cssText='position:absolute;left:0;right:0;height:1px;background:currentColor;opacity:.35;top:'+y+'px;pointer-events:none';
      tip.style.cssText='position:absolute;pointer-events:none;z-index:5;'+
        'background:var(--surface);border:1px solid var(--border);border-radius:10px;'+
        'padding:7px 11px;font-size:13px;box-shadow:var(--shadow);left:'+
        clampN(x+12,0,Math.max(0,r.width-170))+'px;top:'+clampN(y-8,0,Math.max(0,r.height-44))+'px';
      tip.textContent='橫向位置 '+Math.round(x/r.width*100)+'%・縱向位置 '+
        Math.round((1-y/r.height)*100)+'%（位置參考，非精確數值）';
    });
    cv.addEventListener('mouseleave',()=>{tip.hidden=true;crossV.hidden=true;crossH.hidden=true;});
    cv.addEventListener('click',()=>{
      try{openViewer([cv.toDataURL('image/png')],0,'行情圖表');}
      catch(e){toastX('此圖表無法放大檢視','err');}});
  });
}
/* ---------- (24) 估價進度分段百分比 ---------- */
function scanProgress(){
  const prog=q('#progress');if(!prog)return;
  const bar=q('.bar i',prog);
  let box=q('[data-ext-prog]',prog);
  if(!bar){return;}
  const pct=clampN(parseFloat(bar.style.width)||0,0,100);
  const steps=qa('.pstep',prog);
  const done=steps.filter(s=>s.classList.contains('done')).length;
  if(!box){box=document.createElement('div');box.dataset.extProg='1';
    box.innerHTML='<span class="small muted"></span><div class="formprogress"><i></i></div>';
    const card=q('.card',prog);if(card)card.insertBefore(box,card.firstChild);
    else prog.insertBefore(box,prog.firstChild);}
  const label=box.querySelector('span'),track=box.querySelector('.formprogress');
  const txt='估價進度 '+Math.round(pct)+'%'+
    (steps.length?'（已完成 '+done+' / '+steps.length+' 個檢測步驟）':'');
  if(label&&label.textContent!==txt)label.textContent=txt;
  if(track){track.style.setProperty('--p',pct);
    track.classList.toggle('done',pct>=100);}
}

/* ---------- (39) 分享：長圖／短連結／QR Code（前端產生） ---------- */
/*QR-BEGIN*/
/* 簡易 QR 編碼器：Byte 模式、錯誤修正等級 M、版本 1–10、固定遮罩 0（格式資訊正確即可掃描） */
const QR_M_BLOCKS=[null,
  [10,[[1,16]]],[16,[[1,28]]],[26,[[1,44]]],[18,[[2,32]]],[24,[[2,43]]],
  [16,[[4,27]]],[18,[[4,31]]],[22,[[2,38],[2,39]]],[22,[[3,36],[2,37]]],[26,[[4,43],[1,44]]]];
const QR_ALIGN=[null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
const QR_REMAINDER=[0,0,7,7,7,7,7,0,0,0,0];
const QR_GF_EXP=new Array(512),QR_GF_LOG=new Array(256);
(function(){let x=1;for(let i=0;i<255;i++){QR_GF_EXP[i]=x;QR_GF_LOG[x]=i;
  x<<=1;if(x&0x100)x^=0x11d;}for(let i=255;i<512;i++)QR_GF_EXP[i]=QR_GF_EXP[i-255];})();
function qrGfMul(a,b){return(a&&b)?QR_GF_EXP[QR_GF_LOG[a]+QR_GF_LOG[b]]:0;}
function qrRsDivisor(deg){
  const result=new Array(deg).fill(0);result[deg-1]=1;
  let root=1;
  for(let i=0;i<deg;i++){
    for(let j=0;j<result.length;j++){
      result[j]=qrGfMul(result[j],root);
      if(j+1<result.length)result[j]^=result[j+1];
    }
    root=qrGfMul(root,2);
  }
  return result;
}
function qrRsRemainder(data,divisor){
  const result=new Array(divisor.length).fill(0);
  for(const b of data){
    const factor=b^result.shift();result.push(0);
    divisor.forEach((coef,i)=>{result[i]^=qrGfMul(coef,factor);});
  }
  return result;
}
function qrMatrix(text){
  const bytes=[...new TextEncoder().encode(String(text))];
  let version=0,dataCw=0;
  for(let v=1;v<=10;v++){
    const total=QR_M_BLOCKS[v][1].reduce((s,[n,d])=>s+n*d,0);
    const lenBits=v<10?8:16;
    if(4+lenBits+bytes.length*8<=total*8){version=v;dataCw=total;break;}
  }
  if(!version)throw new Error('連結太長，無法產生 QR Code');
  const bits=[];
  const push=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>>i)&1);};
  push(0x4,4);push(bytes.length,version<10?8:16);
  bytes.forEach(b=>push(b,8));
  push(0,Math.min(4,dataCw*8-bits.length));
  while(bits.length%8)bits.push(0);
  const data=[];
  for(let i=0;i<bits.length;i+=8){
    let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];data.push(b);}
  for(let pad=0xec;data.length<dataCw;pad^=0xec^0x11)data.push(pad);
  const [ecLen,groups]=QR_M_BLOCKS[version];
  const divisor=qrRsDivisor(ecLen);
  const blocks=[];let pos=0;
  for(const [count,per] of groups)for(let i=0;i<count;i++){
    const block=data.slice(pos,pos+per);pos+=per;
    blocks.push({data:block,ec:qrRsRemainder(block,divisor)});}
  const codewords=[];
  const maxData=Math.max(...blocks.map(b=>b.data.length));
  for(let i=0;i<maxData;i++)blocks.forEach(b=>{if(i<b.data.length)codewords.push(b.data[i]);});
  for(let i=0;i<ecLen;i++)blocks.forEach(b=>codewords.push(b.ec[i]));
  const size=version*4+17;
  const mod=Array.from({length:size},()=>new Array(size).fill(false));
  const fn=Array.from({length:size},()=>new Array(size).fill(false));
  const set=(x,y,v)=>{if(x>=0&&x<size&&y>=0&&y<size){mod[y][x]=!!v;fn[y][x]=true;}};
  const finder=(cx,cy)=>{
    for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
      const dist=Math.max(Math.abs(dx),Math.abs(dy));
      set(cx+dx,cy+dy,dist!==2&&dist!==4);}};
  finder(3,3);finder(size-4,3);finder(3,size-4);
  for(let i=0;i<size;i++){
    if(!fn[6][i])set(i,6,i%2===0);
    if(!fn[i][6])set(6,i,i%2===0);
  }
  const aligns=QR_ALIGN[version];
  aligns.forEach((cy,iy)=>aligns.forEach((cx,ix)=>{
    const corner=(ix===0&&iy===0)||(ix===0&&iy===aligns.length-1)||
      (ix===aligns.length-1&&iy===0);
    if(corner)return;   /* 只跳過三個定位圖案角落，計時線上的對齊圖案要畫 */
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)
      set(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
  }));
  /* 預留格式資訊區 */
  for(let i=0;i<9;i++){if(!fn[8][i])set(i,8,false);if(!fn[i][8])set(8,i,false);}
  for(let i=0;i<8;i++){set(size-1-i,8,false);set(8,size-1-i,false);}
  set(8,size-8,true); /* dark module */
  if(version>=7){
    let rem=version;
    for(let i=0;i<12;i++)rem=(rem<<1)^(((rem>>>11)&1)*0x1f25);
    const vbits=(version<<12)|rem;
    for(let i=0;i<18;i++){
      const bit=((vbits>>>i)&1)===1;
      set(size-11+(i%3),Math.floor(i/3),bit);
      set(Math.floor(i/3),size-11+(i%3),bit);
    }
  }
  /* 資料放置（遮罩 0：(row+col) 為偶數時翻轉） */
  const allBits=[];
  codewords.forEach(b=>{for(let i=7;i>=0;i--)allBits.push((b>>>i)&1);});
  for(let i=0;i<QR_REMAINDER[version];i++)allBits.push(0);
  let bitIdx=0,upward=true;
  for(let right=size-1;right>=1;right-=2){
    if(right===6)right=5;
    for(let vert=0;vert<size;vert++){
      const y=upward?size-1-vert:vert;
      for(let j=0;j<2;j++){
        const x=right-j;
        if(!fn[y][x]){
          let bit=bitIdx<allBits.length?allBits[bitIdx++]:0;
          if((x+y)%2===0)bit^=1;
          mod[y][x]=bit===1;
        }
      }
    }
    upward=!upward;
  }
  /* 格式資訊：等級 M 指示位 00、遮罩 000，BCH(15,5) 產生多項式 0x537，遮罩 0x5412 */
  const fmtData=(0<<3)|0;
  let frem=fmtData;
  for(let i=0;i<10;i++)frem=(frem<<1)^(((frem>>>9)&1)*0x537);
  const fmtBits=((fmtData<<10)|frem)^0x5412;
  const getBit=(v,i)=>((v>>>i)&1)===1;
  for(let i=0;i<=5;i++)set(8,i,getBit(fmtBits,i));
  set(8,7,getBit(fmtBits,6));set(8,8,getBit(fmtBits,7));set(7,8,getBit(fmtBits,8));
  for(let i=9;i<15;i++)set(14-i,8,getBit(fmtBits,i));
  for(let i=0;i<8;i++)set(size-1-i,8,getBit(fmtBits,i));
  for(let i=8;i<15;i++)set(8,size-15+i,getBit(fmtBits,i));
  set(8,size-8,true);
  return mod;
}
/*QR-END*/
function drawQrCanvas(text,px){
  const mod=qrMatrix(text),n=mod.length,quiet=4;
  const scale=Math.max(2,Math.floor((px||320)/(n+quiet*2)));
  const c=document.createElement('canvas');
  c.width=c.height=(n+quiet*2)*scale;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#1c2733';
  mod.forEach((row,y)=>row.forEach((v,x)=>{
    if(v)ctx.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale);}));
  return c;
}
function showQrModal(card){
  const d=cardData(card);if(!d)return;
  const url=listingUrl(d.id);
  const wrap=document.createElement('div');
  wrap.className='modal open';wrap.dataset.extQrmodal='1';
  wrap.innerHTML='<div class="box" role="dialog" aria-modal="true" style="text-align:center">'+
    '<h2 style="margin-top:0">刊登 QR Code</h2>'+
    '<p class="small muted">掃描後開啟這筆刊登；QR Code 由你的瀏覽器即時產生。</p>'+
    '<div data-ext-qr-slot></div>'+
    '<p class="small" style="word-break:break-all">'+escX(url)+'</p>'+
    '<div class="controls" style="justify-content:center">'+
    '<button type="button" class="btn ghost small" data-ext-qr-copy>複製連結</button>'+
    '<button type="button" class="btn ghost small" data-ext-qr-download>下載 QR 圖</button>'+
    '<button type="button" class="btn small" data-ext-qr-close>關閉</button></div></div>';
  document.body.appendChild(wrap);
  try{
    const canvas=drawQrCanvas(url,320);
    canvas.style.cssText='max-width:100%;height:auto;border-radius:8px';
    q('[data-ext-qr-slot]',wrap).appendChild(canvas);
    q('[data-ext-qr-download]',wrap).onclick=()=>{
      const a=document.createElement('a');
      a.href=canvas.toDataURL('image/png');
      a.download='listing-'+(d.id||'qr')+'-qr.png';a.click();};
  }catch(e){
    q('[data-ext-qr-slot]',wrap).innerHTML=
      '<p class="small muted">QR Code 產生失敗，請改用複製連結。</p>';
  }
  q('[data-ext-qr-copy]',wrap).onclick=()=>copyX(url);
  q('[data-ext-qr-close]',wrap).onclick=()=>wrap.remove();
  wrap.addEventListener('click',e=>{if(e.target===wrap)wrap.remove();});
}
function wrapCanvasText(ctx,text,x,y,maxWidth,lineHeight,maxLines){
  const chars=[...String(text||'')];let line='',lines=0;
  for(const ch of chars){
    if(ctx.measureText(line+ch).width>maxWidth&&line){
      ctx.fillText(line,x,y);y+=lineHeight;line=ch;lines++;
      if(lines>=maxLines-1)break;
    }else line+=ch;
  }
  if(line&&lines<maxLines)ctx.fillText(line,x,y);
  return y+lineHeight;
}
async function shareLongImage(card){
  const d=cardData(card);if(!d)return;
  try{
    const W=800,H=1200;
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const ctx=c.getContext('2d');
    const dark=document.documentElement.dataset.theme==='dark';
    ctx.fillStyle=dark?'#1b2531':'#f4f6f8';ctx.fillRect(0,0,W,H);
    ctx.fillStyle=ACCENTS[prefs.accent].color;ctx.fillRect(0,0,W,14);
    ctx.fillStyle=dark?'#e8eef4':'#22303d';
    ctx.font='600 30px system-ui,sans-serif';
    ctx.fillText('Roblox 帳號一鍵估價・市集刊登',56,84);
    let y=150;
    if(d.img){
      try{
        const img=new Image();img.crossOrigin='anonymous';
        await Promise.race([
          new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=d.img;}),
          new Promise((_,rej)=>setTimeout(rej,3500))]);
        ctx.drawImage(img,56,y,240,240);
        y+=280;
      }catch(e){/* 圖片跨域或載入失敗就略過，不用假圖 */}
    }
    ctx.fillStyle=dark?'#e8eef4':'#22303d';
    ctx.font='700 44px system-ui,sans-serif';
    y=wrapCanvasText(ctx,d.title,56,y,W-112,54,3)+16;
    ctx.font='700 58px system-ui,sans-serif';
    ctx.fillStyle=ACCENTS[prefs.accent].color;
    ctx.fillText(d.priceText||'',56,y);y+=66;
    ctx.fillStyle=dark?'#c3d0dd':'#46586a';
    ctx.font='30px system-ui,sans-serif';
    ctx.fillText('帳號：'+(d.acc||'—'),56,y);y+=46;
    ctx.fillText('賣家：'+(d.seller||'—'),56,y);y+=56;
    if(d.desc){ctx.font='27px system-ui,sans-serif';
      y=wrapCanvasText(ctx,d.desc,56,y,W-112,38,6)+20;}
    try{
      const qr=drawQrCanvas(listingUrl(d.id),220);
      ctx.drawImage(qr,56,H-300,220,220);
      ctx.fillStyle=dark?'#c3d0dd':'#46586a';
      ctx.font='25px system-ui,sans-serif';
      ctx.fillText('掃描查看刊登詳情',300,H-190);
      ctx.fillText(location.host,300,H-148);
    }catch(e){
      ctx.font='25px system-ui,sans-serif';
      ctx.fillText(listingUrl(d.id),56,H-120);
    }
    ctx.font='23px system-ui,sans-serif';
    ctx.fillStyle=dark?'#8fa2b5':'#71859a';
    ctx.fillText('售價為賣家刊登價，交易前請自行查證・'+
      new Date().toLocaleDateString('zh-TW'),56,H-44);
    const a=document.createElement('a');
    a.href=c.toDataURL('image/png');
    a.download='listing-'+(d.id||d.acc||'share')+'.png';a.click();
    toastX('分享長圖已下載');vib(10);
  }catch(e){toastX('分享長圖產生失敗，請改用複製連結','err');}
}

/* ---------- (10) 手勢：卡片滑動／長按／雙擊圖片／modal 下拉／通知左滑 ---------- */
let suppressClickUntil=0,suppressClickEl=null;
let touchState=null,longPressTimer=null,lastImgTap={t:0,src:''};
document.addEventListener('touchstart',e=>{
  const t=e.touches[0];if(!t)return;
  const card=e.target.closest('[data-listing-card]');
  const notif=e.target.closest('.notif');
  const msgRow=e.target.closest('.chatbody .msgrow');
  const modalBox=e.target.closest('.modal .box');
  touchState={x:t.clientX,y:t.clientY,card,notif,msgRow,modalBox,
    interactive:!!e.target.closest('button,a,input,textarea,select,details,summary'),
    longFired:false};
  clearTimeout(longPressTimer);
  if((card||msgRow)&&!touchState.interactive){
    longPressTimer=setTimeout(()=>{
      if(!touchState)return;
      touchState.longFired=true;suppressClickUntil=Date.now()+500;suppressClickEl=card||msgRow;vib(14);
      if(msgRow)quoteMessage(msgRow);
      else if(card)showQuickMenu(t.clientX,t.clientY,card,cardMenuItems());
    },550);
  }
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!touchState)return;
  const t=e.touches[0];if(!t)return;
  if(Math.hypot(t.clientX-touchState.x,t.clientY-touchState.y)>12)
    clearTimeout(longPressTimer);
},{passive:true});
document.addEventListener('touchend',e=>{
  clearTimeout(longPressTimer);
  if(!touchState)return;
  const st=touchState;touchState=null;
  if(st.longFired)return;
  const t=e.changedTouches[0];if(!t)return;
  const dx=t.clientX-st.x,dy=t.clientY-st.y;
  run('gesture',()=>{
    /* 刊登卡左右滑：右滑收藏、左滑私訊 */
    if(st.card&&!st.interactive&&Math.abs(dx)>70&&Math.abs(dy)<56){
      suppressClickUntil=Date.now()+450;suppressClickEl=st.card;vib(12);
      const btn=dx>0?q('[data-fav]',st.card):q('[data-msg-seller]',st.card);
      if(btn)btn.click();
      else toastX(dx>0?'這筆刊登沒有收藏按鈕':'這筆刊登沒有私訊按鈕');
      return;
    }
    /* 通知左滑隱藏（本機） */
    if(st.notif&&dx<-70&&Math.abs(dy)<56){
      suppressClickUntil=Date.now()+450;suppressClickEl=st.notif;
      const key=hashStr(st.notif.textContent.trim());
      const hidden=lsArr('rv_notif_hidden',[]);
      if(!hidden.includes(key)){hidden.push(key);
        lsSet('rv_notif_hidden',hidden.slice(-200));}
      st.notif.style.display='none';
      toastX('已隱藏這則通知（僅本機）');
      return;
    }
    /* modal 下拉關閉 */
    if(st.modalBox&&dy>80&&Math.abs(dx)<70&&!st.interactive&&st.modalBox.scrollTop<=0){
      const modal=st.modalBox.closest('.modal');
      const cancel=modal&&q('[data-uimodal-cancel]',modal);
      const closeBtn=modal&&qa('button',modal).find(b=>/關閉|取消/.test(b.textContent));
      if(cancel)cancel.click();
      else if(closeBtn)closeBtn.click();
      else if(modal)modal.classList.remove('open');
      vib(8);return;
    }
    /* 圖片雙擊（雙點）開檢視器 */
    const img=e.target.closest&&e.target.closest('img');
    if(img&&img.src&&Math.abs(dx)<14&&Math.abs(dy)<14&&
       (img.closest('[data-listing-card]')||img.closest('#result')||img.closest('.itemcard'))){
      const now=Date.now();
      if(now-lastImgTap.t<340&&lastImgTap.src===img.src){
        suppressClickUntil=now+450;suppressClickEl=img;
        openViewerForImg(img);
        lastImgTap={t:0,src:''};
      }else lastImgTap={t:now,src:img.src};
    }
  });
},{passive:true});
document.addEventListener('contextmenu',e=>{
  const card=e.target.closest('[data-listing-card]');
  if(card&&!e.target.closest('input,textarea')){
    e.preventDefault();showQuickMenu(e.clientX,e.clientY,card,cardMenuItems());return;}
  const msgRow=e.target.closest('.chatbody .msgrow');
  if(msgRow){e.preventDefault();quoteMessage(msgRow);}
});
function quoteMessage(row){
  const bubble=q('.msgbubble p',row)||q('.msgbubble',row);
  if(!bubble)return;
  chatQuote=bubble.textContent.trim();
  const ta=q('.chatcomposer textarea');
  if(ta)ta.focus();
  scheduleScan();vib(10);
  toastX('已引用這則訊息，送出時會附在前面');
}
function openViewerForImg(img){
  const card=img.closest('[data-listing-card]');
  const scope=card||img.closest('#result')||document;
  const srcs=qa('img',scope).map(i=>i.currentSrc||i.src).filter(Boolean);
  const idx=Math.max(0,srcs.indexOf(img.currentSrc||img.src));
  const caption=card?(cardData(card)||{}).title:(img.alt||'');
  openViewer(srcs.length?srcs:[img.src],idx,caption);
}
document.addEventListener('dblclick',e=>{
  const img=e.target.closest&&e.target.closest('img');
  if(img&&img.src&&(img.closest('[data-listing-card]')||img.closest('#result'))){
    e.preventDefault();openViewerForImg(img);}
});
/* (41) 桌機懸停預覽 */
document.addEventListener('mouseover',e=>{
  if(!matchMedia('(hover: hover)').matches||window.innerWidth<900)return;
  const card=e.target.closest('[data-listing-card]');
  if(!card)return;
  clearTimeout(hoverTimer);
  hoverTimer=setTimeout(()=>run('hover',()=>showHover(card)),600);
});
document.addEventListener('mouseout',e=>{
  const card=e.target.closest&&e.target.closest('[data-listing-card]');
  if(card&&!card.contains(e.relatedTarget))hideHover();
});

/* ---------- 全域點擊委派 ---------- */
document.addEventListener('click',e=>{
  run('click-delegate',()=>{
    if(e.isTrusted&&Date.now()<suppressClickUntil&&suppressClickEl&&
       suppressClickEl.contains(e.target)&&
       !e.target.closest('.quickmenu,.imgviewer,.settings-panel,.tour')){
      e.preventDefault();e.stopPropagation();return;
    }
    const tabBtn=e.target.closest('#mainTabs button[data-tab]');
    if(tabBtn){vib(8);syncTabUrl(tabBtn.dataset.tab);return;}
    if(e.target.closest('.bottomnav [data-bottom]'))vib(8);
    /* 快捷選單動作 */
    const actBtn=e.target.closest('[data-ext-act]');
    if(actBtn&&quickCard){
      const card=quickCard,act=actBtn.dataset.extAct,d=cardData(card);
      closeQuickMenu();
      if(act==='msg'){const b=q('[data-msg-seller]',card);
        if(b)b.click();else toastX('這筆刊登沒有私訊按鈕');}
      else if(act==='fav'){const b=q('[data-fav]',card);if(b)b.click();}
      else if(act==='compare')addCompare(card);
      else if(act==='copylink'||act==='shortlink')copyX(listingUrl(d.id));
      else if(act==='shareimg')shareLongImage(card);
      else if(act==='qr')showQrModal(card);
      return;
    }
    if(!e.target.closest('.quickmenu'))closeQuickMenu();
    const cmpBtn=e.target.closest('[data-ext-compare]');
    if(cmpBtn){addCompare(cmpBtn.closest('[data-listing-card]'));return;}
    const shareBtn=e.target.closest('[data-ext-share]');
    if(shareBtn){
      const r=shareBtn.getBoundingClientRect();
      showQuickMenu(r.left,r.bottom+6,shareBtn.closest('[data-listing-card]'),[
        {act:'shareimg',label:'分享長圖（下載 PNG）'},
        {act:'shortlink',label:'複製短連結'},
        {act:'qr',label:'QR Code'}]);
      return;
    }
    const cmpRemove=e.target.closest('[data-ext-compare-remove]');
    if(cmpRemove){compareItems.splice(Number(cmpRemove.dataset.extCompareRemove),1);
      saveCompare();renderCompare();return;}
    if(e.target.closest('[data-ext-compare-toggle]')){
      compareOpen=!compareOpen;renderCompare();return;}
    if(e.target.closest('[data-ext-compare-clear]')){
      compareItems=[];compareOpen=false;saveCompare();renderCompare();return;}
    const recentItem=e.target.closest('[data-ext-recent-item],[data-ext-activity-item]');
    if(recentItem){
      const raw=recentItem.dataset.extRecentItem||('listing:'+recentItem.dataset.extActivityItem);
      const [type,id]=raw.split(/:(.+)/).filter(Boolean).length?
        [raw.slice(0,raw.indexOf(':')),raw.slice(raw.indexOf(':')+1)]:['',''];
      if(type==='account'){
        gotoTab('single');const u=q('#username');
        if(u){u.value=id;q('#searchForm')?.requestSubmit();}
      }else openListingById(id,recentItem.dataset.extRecentAcc);
      return;
    }
    if(e.target.closest('[data-ext-recent-clear]')){
      lsSet('rv_recent',[]);recentSig='';scheduleScan();toastX('已清除最近看過紀錄');return;}
    /* 篩選預設 */
    const presetApply=e.target.closest('[data-ext-preset-apply]');
    if(presetApply){
      const presets=lsArr('rv_mp_presets',[]);
      const p=presets[Number(presetApply.dataset.extPresetApply)];
      if(p){applyMpFilterValues(p);triggerMpFilter();}
      return;
    }
    const presetDel=e.target.closest('[data-ext-preset-del]');
    if(presetDel){
      const presets=lsArr('rv_mp_presets',[]);
      presets.splice(Number(presetDel.dataset.extPresetDel),1);
      lsSet('rv_mp_presets',presets);
      const row=q('[data-ext-presetrow]');if(row)delete row.dataset.sig;
      renderPresets();return;
    }
    if(e.target.closest('[data-ext-preset-save]')){
      const cur=readMpFilter();
      askX({title:'儲存篩選預設',desc:'幫這組篩選取個名字，之後一鍵套用（存在本機）。',
        input:'text',inputLabel:'預設名稱',maxlength:24,
        placeholder:'例如：Headless 五千內',confirmText:'儲存'})
        .then(name=>{
          if(!name||!String(name).trim())return;
          const presets=lsArr('rv_mp_presets',[]);
          presets.push(Object.assign({name:String(name).trim()},cur));
          lsSet('rv_mp_presets',presets.slice(-12));
          const row=q('[data-ext-presetrow]');if(row)delete row.dataset.sig;
          renderPresets();toastX('篩選預設已儲存');
        });
      return;
    }
    /* 個人頁小工具 */
    const widgetMove=e.target.closest('[data-ext-widget-move]');
    const widgetHide=e.target.closest('[data-ext-widget-hide]');
    const widgetShow=e.target.closest('[data-ext-widget-show]');
    if(widgetMove||widgetHide){
      const host=(widgetMove||widgetHide).closest('[data-ext-widget-key]');
      const key=host&&host.dataset.extWidgetKey;
      if(key)saveWidgetState(state=>{
        const panel=q('[data-subpanel="prof:overview"]');
        const keys=panel?[...panel.children]
          .filter(el=>el.dataset.extWidgetKey).map(el=>el.dataset.extWidgetKey):[];
        if(widgetHide){if(!state.hidden.includes(key))state.hidden.push(key);}
        else{
          const order=state.order.length?state.order:keys;
          const i=order.indexOf(key),j=i+Number(widgetMove.dataset.extWidgetMove);
          if(i>=0&&j>=0&&j<order.length){[order[i],order[j]]=[order[j],order[i]];}
          state.order=order;
        }
      });
      return;
    }
    if(widgetShow){
      const key=widgetShow.dataset.extWidgetShow;
      saveWidgetState(state=>{
        state.hidden=state.hidden.filter(k=>k!==key);});
      return;
    }
    if(e.target.closest('[data-ext-quote-cancel]')){
      chatQuote='';scheduleScan();return;}
    /* 收藏愛心彈跳＋震動＋最近看過 */
    const fav=e.target.closest('[data-fav]');
    if(fav){
      vib(12);
      const heart=q('.heart',fav)||fav;
      heart.classList.remove('heart-pop');void heart.offsetWidth;
      heart.classList.add('heart-pop');
      setTimeout(()=>heart.classList.remove('heart-pop'),650);
      const card=fav.closest('[data-listing-card]');
      if(card){const d=cardData(card);
        pushRecent({type:'listing',id:d.id,acc:d.acc,title:d.title,
          price:d.price,priceText:d.priceText});}
    }
    /* 送出類震動 */
    if(e.target.closest('#lfSubmit,#wfSubmit,#tfSubmit,#goBtn,[data-offer-submit],[data-msg-send]'))
      vib(12);
    /* 複製成功微動畫 */
    const copyBtn=e.target.closest('[data-listing-copy],#copyReport,#discordShare,[data-copy]');
    if(copyBtn){copyBtn.classList.remove('copy-ok');void copyBtn.offsetWidth;
      copyBtn.classList.add('copy-ok');
      setTimeout(()=>copyBtn.classList.remove('copy-ok'),800);}
    /* 點刊登／結果圖片開檢視器 */
    const img=e.target.closest&&e.target.closest('img');
    if(img&&img.src&&(img.closest('.lcover')||img.closest('.lavatar')||
        img.closest('#result .summaryHead'))){
      const card=img.closest('[data-listing-card]');
      if(card){const d=cardData(card);
        pushRecent({type:'listing',id:d.id,acc:d.acc,title:d.title,
          price:d.price,priceText:d.priceText});}
      openViewerForImg(img);return;
    }
    /* 聊天訊息反應（本機） */
    const bubble=e.target.closest('.chatbody .msgbubble');
    if(bubble&&!e.target.closest('button,a')){
      const row=bubble.closest('.msgrow');
      const key=(row&&row.dataset.extMsgKey)||msgKeyOf(bubble,row);
      const reacts=lsObj('rv_msg_react',{});
      if(reacts[key]){delete reacts[key];
        const s=q('.msgreact',bubble);if(s)s.remove();}
      else{reacts[key]=1;vib(8);}
      lsSet('rv_msg_react',reacts);scheduleScan();return;
    }
    /* 點卡片記錄最近看過（不干涉按鈕與連結） */
    const card=e.target.closest('[data-listing-card]');
    if(card&&!e.target.closest('button,a,input,textarea,select,details,summary')){
      const d=cardData(card);
      pushRecent({type:'listing',id:d.id,acc:d.acc,title:d.title,
        price:d.price,priceText:d.priceText});
    }
  });
},true);
/* (59) 刪除確認：platform 對 data-del-listing/data-del-want 已有 confirmModal，這裡不重複攔截，避免雙重確認。 */
/* 聊天送出前附上引用 */
document.addEventListener('click',e=>{
  const sendBtn=e.target.closest('[data-msg-send]');
  if(!sendBtn)return;
  if(chatQuote){
    const ta=q('.chatcomposer textarea');
    if(ta&&!ta.value.startsWith('「引用：')){
      ta.value='「引用：'+chatQuote.slice(0,120)+'」\n'+ta.value;
      ta.dispatchEvent(new Event('input',{bubbles:true}));
    }
    chatQuote='';
  }
  const peer=sendBtn.dataset.msgSend;
  setTimeout(()=>{ /* 送出成功後輸入框會被清空才刪草稿；失敗保留草稿可重送 */
    const ta=q('.chatcomposer textarea');
    if(!ta||!ta.value.trim()){
      const drafts=lsObj('rv_chat_drafts',{});
      if(drafts[peer]!=null){delete drafts[peer];lsSet('rv_chat_drafts',drafts);}
    }
  },900);
},true);

/* ---------- 輸入委派 ---------- */
document.addEventListener('input',e=>{
  run('input-delegate',()=>{
    const el=e.target;
    if(el.id==='mpQ'){
      saveMpFilter();
      const v=el.value.trim();
      if(v!==lastFilterQ){lastFilterQ=v;triggerMpDebounced();}
      scheduleScan();
    }
    if(el.id==='mpMin'||el.id==='mpMax'){saveMpFilter();syncRangeFromInputs();}
    if(el.matches&&el.matches('[data-ext-range-lo],[data-ext-range-hi]')){
      const lo=q('[data-ext-range-lo]'),hi=q('[data-ext-range-hi]');
      let a=Number(lo.value),b=Number(hi.value);
      if(a>b){if(el===lo)b=a;else a=b;lo.value=a;hi.value=b;}
      if(q('#mpMin'))q('#mpMin').value=a>0?String(a):'';
      if(q('#mpMax'))q('#mpMax').value=b>=Number(hi.max)?'':String(b);
      saveMpFilter();syncRangeFromInputs();
    }
    if(['lfAccount','lfTitle','lfPrice','lfContact','wfTitle','wfBudget','wfContact']
        .includes(el.id)){
      el.dataset.extTouched='1';scanForms();
    }
    if(el.closest&&el.closest('.chatcomposer')&&el.tagName==='TEXTAREA'){
      const send=q('[data-msg-send]');
      const peer=send?send.dataset.msgSend:'';
      if(peer){const drafts=lsObj('rv_chat_drafts',{});
        drafts[peer]=el.value;lsSet('rv_chat_drafts',drafts);}
      scheduleScan();
    }
  });
});
document.addEventListener('change',e=>{
  run('change-delegate',()=>{
    if(e.target.id==='mpSort')saveMpFilter();
    if(e.target.matches&&e.target.matches('[data-ext-range-lo],[data-ext-range-hi]'))
      triggerMpFilter();
  });
});
/* 搜尋送出：記錄歷史與最近估價帳號 */
document.addEventListener('submit',e=>{
  run('submit-delegate',()=>{
    if(e.target.id==='searchForm'){
      const v=(q('#username')||{}).value?.trim();
      if(v){pushSearchHist(v);
        pushRecent({type:'account',acc:v.replace(/.*\//,'')});}
      vib(10);
    }
    if(e.target.id==='headSearchForm'){
      const v=(q('#headSearch')||{}).value?.trim();
      if(v)pushSearchHist(v);
    }
  });
},true);

/* ---------- 幫助中心（v5.2）：搜尋＋分類＋教學整合 ----------
   內容依網站實際功能寫；不寫後台操作、不編造金額／時效。
   入口：主分頁「幫助中心」、頁尾按鈕、空狀態／錯誤框的下一步連結。 */
const HELP_CATS=[
  ['all','全部'],['valuation','估價'],['marketplace','市集'],
  ['messages','私訊・出價'],['points','點數'],['verify','驗證帳號'],['safety','安全防詐']];
const HELP_CAT_LABEL=Object.fromEntries(HELP_CATS);
const HELP_FAQ=[
 /* ---- 估價 ---- */
 {cat:'valuation',q:'怎麼估價？要輸入什麼？',kw:'username 名字 開始估價 profile 連結',
  a:['在首頁輸入 Roblox 的 username（登入用的英文名字，不是顯示名稱），也可以直接貼上 profile 連結，按「開始估價」就會逐項檢測收藏品、飾品、角色禮包、Game Pass 等公開資料。','估價不用密碼，本站只讀公開資料。輸入前先確認道具欄已公開（見下一題），不然很多物品查不到、價格會偏低。'],
  act:['去估價','single']},
 {cat:'valuation',q:'估價比我想的低很多，是不是壞了？',kw:'低估 不準 道具欄公開 everyone 隱私',
  a:['最常見的原因是道具欄沒公開：本站查不到收藏品、飾品、角色禮包和 Game Pass，算出來的就不是完整價格。','照首頁教學把 Inventory visibility（道具欄可見範圍）改成 Everyone（所有人）——選 Friends 等其他選項不夠，本站不是你的好友。改完等約 1 分鐘再重新估價；估完可以改回私人，不影響帳號安全。'],
  act:['看公開道具欄教學','inventory']},
 {cat:'valuation',q:'合理價、快速成交價、刊登價差在哪？',kw:'合理市場價 保守 樂觀 快速成交 刊登參考 價格怎麼看',
  a:['合理市場價：慢慢賣、等對的買家時的參考價。快速成交價：想快點賣掉、降價求售的參考，會比較低。刊登參考價：刊登出售時標的價格，留一點議價空間，通常比較高。','三個都是參考，不是保證成交價；實際能賣多少看買家願不願意出。結果頁也會標示每個價格適合的情境。'],
  act:['去估價看結果說明','single']},
 {cat:'valuation',q:'為什麼有些物品寫「推估」或查不到價格？',kw:'推估 來源 rolitons rap 第三方 刊登價 查不到',
  a:['本站優先用即時官方價與第三方市場價（例如 Rolimons），明細會逐件標來源。查不到可靠價格的物品會誠實標示「推估」或無第三方價，用保守方式計入，不會編一個看起來很準的數字。','第三方價格多半是刊登價（賣家開的價），通常比實際成交價高，所以估價本來就會留折扣。'],
  act:['去估價看明細來源','single']},
 {cat:'valuation',q:'Robux 餘額、信箱、遊戲內物品查不到，怎麼補？',kw:'補填 robux 信箱 遊戲內資產 blox fruits mm2 adopt me',
  a:['這些不是公開資料，本站查不到，所以結果頁有「補填」區：填入 Robux 餘額、信箱狀態等會即時重算。','Blox Fruits 果實、MM2 刀具、Adopt Me 寵物這類遊戲內資產，到「更多工具 → 遊戲內資產估價器」勾選持有物品，可一鍵加進目前估價。補填內容只代表你自己填的數字，交易前買家還是會要求核對。'],
  act:['去更多工具補資產','tools']},
 {cat:'valuation',q:'查無帳號、逾時或一直失敗怎麼辦？',kw:'查無 找不到 逾時 錯誤 失敗 重試 網路',
  a:['先確認 username 拼字正確，而且是登入用的英文名字、不是顯示名稱；也可以貼 profile 連結讓本站自己解析。','如果是逾時或連不上，通常是網路或 Roblox 那邊忙碌，等一下按「重試」。一直失敗的話，換個時間再查，或到「個人頁 → 設定 → 客服工單」回報，並寫下你查的 username 和看到的錯誤訊息。'],
  act:['回首頁重新估價','single']},
 {cat:'valuation',q:'批次估價、快照、估價參數是什麼？',kw:'批次 快照 參數 折扣 匯率 趨勢',
  a:['批次估價：一行一個 username，一次估很多帳號，估完可匯出 CSV 表格檔。快照：把某次估價存下來，之後比較價格漲跌；驗證帳號後會同步到雲端。','估價參數是進階設定（例如收藏品打幾折計入），不確定就不要改，用預設值最穩；改過想還原按「恢復預設」即可。'],
  act:['看快照紀錄','snapshots']},
 /* ---- 市集 ---- */
 {cat:'marketplace',q:'市集怎麼逛？怎麼找便宜又可靠的刊登？',kw:'市集 搜尋 篩選 收藏 比較 信譽 本站估價',
  a:['在「市集 → 刊登」用關鍵字、價格區間和進階篩選（帳齡、Headless／Korblox、低於估價比例等）縮小範圍。先看售價和「本站估價」差多少：本站估價是系統即時算的，賣家改不了。','點「查看詳情」核對資產與賣家信譽（成交回報評分，筆數越多越可信）；按愛心收藏、加入比較並排看。價格異常便宜又催你付款的，要特別小心（見安全防詐）。'],
  act:['去逛市集','marketplace:listings']},
 {cat:'marketplace',q:'怎麼刊登賣我的帳號？',kw:'刊登 發布 賣帳號 定價 預覽 草稿 聯絡方式',
  a:['先驗證你的 Roblox 帳號（只能刊登自己已驗證的帳號，帳號欄會自動帶入並鎖定，避免冒名）。然後到「市集 → 發布」：填標題和售價（下方有本站估價與建議售價區間可參考）→ 填聯絡方式 → 看預覽確認買家看到的樣子 → 按「發布刊登」。','表單會自動存草稿在本機，寫到一半離開回來還在。聯絡方式填 Discord 名稱或站內私訊就好，不要填密碼；說明欄寫清楚資產、信箱能不能換綁、交易方式，買家比較敢出價。'],
  act:['去發布刊登','marketplace:post']},
 {cat:'marketplace',q:'本站估價可以自己改嗎？售價可以自己定嗎？',kw:'本站估價 手填 改價 售價 建議售價',
  a:['本站估價不能改：它是系統依公開資料即時計算的，賣家手填的數字不會被採用，這樣買家才信得過。','售價可以自己定。發布時會顯示建議售價區間（快速成交／合理刊登／樂觀），點金額就能帶入；定太高沒人問、定太低自己吃虧，可以參考區間再決定。'],
  act:['去發布刊登看建議價','marketplace:post']},
 {cat:'marketplace',q:'求購牆、討論區是什麼？',kw:'求購牆 買家求購 討論區 發文 求助',
  a:['求購牆是買家發布「想買什麼、預算多少」的地方；你是賣家的話可以去看看有沒有人找你的帳號類型。發布求購在「市集 → 發布」右邊表單。','討論區可以問估價、交易經驗和求助，分一般／交易／求助／曬帳號。不要在討論區貼密碼或個人資料；看到詐騙刊登請用檢舉，不要在留言吵。'],
  act:['去求購牆看看','marketplace:wants']},
 {cat:'marketplace',q:'刊登後怎麼管理？可以刪除、續刊、置頂嗎？',kw:'我的刊登 刪除 續刊 置頂 批次 pin',
  a:['到「個人頁 → 我的」管理：可以續刊、置頂推廣（用點數）、刪除，也可以勾選多筆批次操作。刪除後買家就看不到，無法復原，按下去前會再確認一次。','如果你有設定交易 PIN，刪除等重要操作會要求輸入 PIN（4–8 位數字），請記好；忘記 PIN 會無法刪除刊登，需要聯絡站方處理。'],
  act:['去我的刊登管理','profile:mine']},
 {cat:'marketplace',q:'成交後要做什麼？',kw:'成交回報 評分 賣家信譽 星',
  a:['到「市集 → 發布」下方的「成交回報＋給賣家評分」：填對方 username、成交價、給幾顆星和一句評語送出。','回報會累積成賣家信譽，幫助下一個買家判斷；也請只回報真的有成交的交易，不要灌水或報復性低分。'],
  act:['去成交回報','marketplace:post']},
 /* ---- 私訊・出價 ---- */
 {cat:'messages',q:'怎麼私訊賣家？',kw:'私訊 聊天 聯絡賣家 訊息',
  a:['在刊登卡點「私訊賣家」就能開始聊天（需要先驗證帳號）。對話集中在「市集 → 私訊・出價」，左邊選對話、右邊聊天，手機上點對話會全屏顯示。','有快捷訊息可用（還在嗎／可以議價嗎等）。不要在私訊裡給密碼，也不要還沒核對就先匯款。'],
  act:['去私訊・出價','marketplace:inbox']},
 {cat:'messages',q:'出價和競標差在哪？出價等於付款嗎？',kw:'出價 競標 拍賣 接受 拒絕 還價 offer bid',
  a:['一般刊登是「出價」：你出一個金額，賣家在「收到的出價」裡接受、拒絕或還價。拍賣刊登是「競標出價」：截止前出價競爭，刊登卡會顯示目前最高出價與截止時間。','出價不是付款，本站不經手金錢。賣家接受後，雙方再自己約交易方式；付款前一樣要核對信箱可換綁與道具欄資產。'],
  act:['去看我的出價','marketplace:inbox']},
 {cat:'messages',q:'訊息送不出去或看不到新訊息怎麼辦？',kw:'訊息失敗 重試 未讀 通知 紅點',
  a:['送出失敗的訊息會留在對話裡並標示失敗，按「重試」再送一次就好，不用重打。','新訊息會出現在對話列表並有未讀數字，頁首鈴鐺也會顯示通知；如果一直沒更新，檢查網路後重新整理，或確認你登入（驗證）的是同一個帳號。'],
  act:['去私訊・出價','marketplace:inbox']},
 {cat:'messages',q:'交易進度怎麼看？下一步要做什麼？',kw:'交易進度 步驟 確認 成交回報 評價 下一步',
  a:['到「市集 → 私訊・出價」上方的「交易進度」卡，每筆交易會顯示四步：出價 → 賣家確認 → 成交回報 → 評價，並用白話告訴你下一步。','賣家接受出價後，雙方自己約交易（本站不經手付款）；完成後按「去回報成交」會自動帶好對方帳號與金額。站外直接成交的，前兩步會誠實標示「站外進行」。'],
  act:['去看交易進度','marketplace:inbox']},
 {cat:'marketplace',q:'怎麼訂閱新刊登通知？',kw:'訂閱 通知 新刊登 關鍵字 價格上限 Headless Korblox',
  a:['到「市集 → 刊登」上方的「新刊登通知訂閱」：填關鍵字、價格上限、最低本站估價，或勾選 Headless／Korblox／拍賣／一般出售標籤，至少填一個條件按「新增訂閱」。','之後有符合的新刊登，站內通知會提醒你（不會通知你自己的刊登）。訂閱可以隨時暫停、恢復或刪除，每人最多 20 個。'],
  act:['去設定訂閱','marketplace:listings']},
 {cat:'valuation',q:'行情日報是什麼？數字準嗎？',kw:'行情日報 日報 每日 市場 摘要 熱門搜尋',
  a:['「行情中心 → 行情日報」依站內紀錄整理當天新刊登、成交回報、出價、估價搜尋與價格快照，可以切換日期看。','數字只計站內紀錄：刊登價是開價不是成交價，成交只有使用者主動回報的才算，樣本少時波動大。沒有資料的欄位顯示「—」，不會用推估數字填。'],
  act:['去看行情日報','market']},
 /* ---- 點數 ---- */
 {cat:'points',q:'點數怎麼來？可以做什麼？',kw:'點數 簽到 任務 邀請碼 置頂',
  a:['點數在「個人頁 → 總覽」：每日簽到、完成每日任務（例如今日估價、分享、發布刊登）、邀請朋友兌換邀請碼都可以拿，畫面會顯示每次加多少。','點數可用於置頂刊登等推廣功能。點數是站內功能用的，不是錢、不能提領，也不要跟別人買賣點數。'],
  act:['去個人頁領點數','profile:overview']},
 {cat:'points',q:'簽到或任務沒給點數怎麼辦？',kw:'簽到失敗 任務沒完成 領取 點數不足',
  a:['先確認今天還沒簽到過（按鈕會顯示「今日已簽到」），任務要先真的完成（例如完成一次估價）再按「領取」。','如果按了沒反應或顯示錯誤，檢查網路後重新整理再試；一直失敗就到「個人頁 → 設定 → 客服工單」回報，寫下日期和哪個任務。置頂時顯示點數不足，就先簽到／做任務補點數，或改用一般刊登。'],
  act:['去個人頁看點數','profile:overview']},
 {cat:'points',q:'邀請碼怎麼用？',kw:'邀請碼 兌換 複製 朋友',
  a:['在「個人頁 → 總覽」的點數區可以看到「我的邀請碼」，複製給朋友；朋友在同一區輸入你的邀請碼按「兌換邀請碼」。','兌換失敗通常是打錯字或已經用過，核對後再試；不要把邀請碼當密碼用，它不能登入你的帳號。'],
  act:['去個人頁看邀請碼','profile:overview']},
 /* ---- 驗證帳號 ---- */
 {cat:'verify',q:'為什麼要驗證帳號？不驗證可以用嗎？',kw:'驗證 好處 同步 雲端 刊登 私訊',
  a:['估價、逛市集不用驗證。驗證後才能刊登、私訊、出價、收藏同步，並把快照、參數、追蹤清單同步到雲端，換裝置也看得到。','驗證不用密碼、不用授權任何權限：把本站給的驗證碼存成你 Roblox 帳號的一個 outfit 名稱，本站讀到就完成。'],
  act:['驗證我的帳號','verify']},
 {cat:'verify',q:'驗證步驟是什麼？outfit 存好可以刪嗎？',kw:'outfit 驗證碼 vc 步驟 電腦 手機 刪除',
  a:['按頁首「驗證我的帳號」→ 輸入 username 取得驗證碼 → 到 Roblox 的 Avatar → Outfits 建立新造型，名稱整組貼上驗證碼（包含 VC-，不要加其他字或空格）→ 儲存。本站每 5 秒自動偵測，不用按按鈕。','不用換衣服，現在的造型直接存就好；驗證成功後這個 outfit 可以刪掉，不影響帳號和物品。驗證碼 10 分鐘有效，過期就重新取得一組。'],
  act:['開始驗證','verify']},
 {cat:'verify',q:'驗證一直偵測不到怎麼辦？',kw:'偵測不到 驗證失敗 過期 名稱被擋',
  a:['依序確認：①outfit 名稱整組正確，包含 VC- 和後面 8 個字，沒有空格；②存 outfit 的帳號和本站輸入的 username 是同一個；③等約 30 秒讓 Roblox 更新。','名稱被擋或造型數量已滿：先刪一個舊 outfit 再存。還是不行就按「換一個帳號」重新取得新驗證碼再存一次；持續失敗可到 Discord 或客服工單回報（不要提供密碼）。'],
  act:['重新驗證','verify']},
 {cat:'verify',q:'登出後資料會不見嗎？換裝置怎麼辦？',kw:'登出 換手機 同步 本機 快照不見',
  a:['登出後快照與參數改存這台裝置的瀏覽器；雲端資料還在，之後在任何裝置驗證同一個 Roblox 帳號就能同步回來。','沒驗證時資料只存在本機，清除瀏覽器資料或換裝置就會不見；重要的快照建議驗證後同步。'],
  act:['去個人頁','profile:overview']},
 /* ---- 安全防詐 ---- */
 {cat:'safety',q:'交易前要核對什麼？防詐清單',kw:'防詐 詐騙 先匯款 信箱換綁 核對資產 條款',
  a:['不要先匯款給陌生人；確認信箱可以換綁；要求賣家公開道具欄，核對宣稱的資產真的在；價格異常便宜要提高警覺；保留對話與交易紀錄。','本站只是資訊媒合，不經手金錢、無法驗證所有權，也不能保證交易安全。另外提醒：帳號買賣違反 Roblox 條款，帳號可能被找回或封禁，交易前請自行評估風險。'],
  act:['用交易安全檢查','tools']},
 {cat:'safety',q:'看到疑似詐騙或冒名刊登怎麼辦？',kw:'檢舉 冒名 假刊登 黑名單 回報',
  a:['在刊登卡或對話裡按「檢舉」，選原因（疑似詐騙／假刊登・冒名／價格異常／不當內容／其他）並補充說明送出，站方會審核處理。','檢舉前先截圖保留證據，不要先付款再檢舉；也不要在討論區公開對方個資。你的檢舉進度可在「個人頁 → 我的」下方看到。'],
  act:['去市集找刊登檢舉','marketplace:listings']},
 {cat:'safety',q:'有人要我給密碼或驗證碼，正常嗎？',kw:'密碼 驗證碼 盜號 不要給',
  a:['不正常。本站永遠不會跟你要密碼，驗證帳號只用 outfit 名稱驗證碼；任何人（包括自稱站方或賣家）要你的密碼、登入驗證碼，都不要給。','如果已經給了，立刻到 Roblox 改密碼並登出所有裝置，再檢查信箱綁定有沒有被改。'],
  act:['看驗證帳號說明','verify']},
 {cat:'safety',q:'交易 PIN 是什麼？忘記怎麼辦？',kw:'pin 交易密碼 刪除 忘記',
  a:['交易 PIN 是你在「個人頁 → 設定」自己設的 4–8 位數字，刪除刊登等重要操作前要輸入，算是第二道確認，避免別人拿到你的裝置亂刪。','請記好 PIN；忘記會無法刪除刊登，需要到客服工單或 Discord 聯絡站方處理，站方不會跟你要 Roblox 密碼。'],
  act:['去設定 PIN','profile:settings']},
 {cat:'safety',q:'聯絡不到賣家或交易糾紛，站方能幫什麼？',kw:'糾紛 聯絡不到 工單 客服 discord',
  a:['先用站內私訊和刊登留的聯絡方式聯絡對方，並保留對話截圖。本站不經手金錢，無法退款或強制對方履約，但可以檢舉刊登、送客服工單請站方審核帳號與刊登。','送工單：驗證帳號後到「個人頁 → 設定 → 客服工單」，寫清楚對方 username、刊登、發生什麼事；也可以到 Discord 伺服器詢問。'],
  act:['去送客服工單','profile:settings']},
];
const HELP_GUIDES=[
 {t:'教學 1：公開道具欄（估價前必做）',go:'inventory',btn:'看完整教學',
  steps:['電腦：roblox.com → 齒輪 Settings → Privacy & content restrictions → Trading & inventory → Inventory visibility 選 Everyone。',
         '手機 App：左上角三條線選單 → Settings → Privacy & content restrictions → Trading & inventory → Inventory visibility 選 Everyone。',
         '一定要選 Everyone，其他選項本站查不到；改完等約 1 分鐘再估價，估完可改回私人。']},
 {t:'教學 2：驗證帳號（不用密碼）',go:'verify',btn:'開始驗證',
  steps:['按頁首「驗證我的帳號」，輸入 username 取得驗證碼（VC- 開頭）。',
         '到 Roblox Avatar → Outfits 建立新造型，名稱整組貼上驗證碼並儲存。',
         '本站自動偵測完成；成功後 outfit 可刪掉。驗證後可刊登、私訊、同步雲端。']},
 {t:'教學 3：刊登賣帳號',go:'marketplace:post',btn:'去發布刊登',
  steps:['先驗證帳號（只能刊登自己的帳號），道具欄公開讓本站估價算得準。',
         '市集 → 發布：填標題、售價（參考本站估價建議區間）、聯絡方式（不要填密碼）。',
         '看預覽確認後按「發布刊登」；之後在個人頁 → 我的管理、續刊或置頂。']},
];
let helpCat='all',helpQuery='';
function helpTokens(){return helpQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);}
function helpHighlight(text,tokens){
  const raw=String(text||'');if(!tokens.length)return escX(raw);
  const lower=raw.toLowerCase();let out='',i=0;
  while(i<raw.length){
    let best=-1,bestTok='';
    for(const tok of tokens){const j=lower.indexOf(tok,i);
      if(j>=0&&(best<0||j<best)){best=j;bestTok=tok;}}
    if(best<0){out+=escX(raw.slice(i));break;}
    out+=escX(raw.slice(i,best))+'<mark>'+escX(raw.slice(best,best+bestTok.length))+'</mark>';
    i=best+bestTok.length;
  }
  return out;
}
function helpMatches(item,tokens){
  if(helpCat!=='all'&&item.cat!==helpCat)return false;
  if(!tokens.length)return true;
  const hay=(HELP_CAT_LABEL[item.cat]+' '+item.q+' '+item.a.join(' ')+' '+(item.kw||'')).toLowerCase();
  return tokens.every(tok=>hay.includes(tok));
}
function helpFaqHtml(){
  const tokens=helpTokens();
  const shown=HELP_FAQ.filter(x=>helpMatches(x,tokens));
  if(!shown.length)return '<div class="emptybox"><b>找不到符合的問題</b>'+
    '<p>換個關鍵字試試，例如「道具欄」「出價」「點數」；或先清除搜尋看全部。還是找不到的話，可以送客服工單或到 Discord 詢問。</p>'+
    '<div class="controls" style="justify-content:center">'+
    '<button class="btn ghost small" type="button" data-help-clear>清除搜尋看全部</button>'+
    '<button class="btn small" type="button" data-help-go="profile:settings">去送客服工單</button>'+
    '<button class="btn ghost small" type="button" data-help-go="discord">加入 Discord 詢問</button></div></div>';
  let lastCat='';
  return shown.map(item=>{
    const head=item.cat!==lastCat?'<h3 class="help-cathead">'+escX(HELP_CAT_LABEL[item.cat])+'</h3>':'';
    lastCat=item.cat;
    return head+'<details class="help-faq"'+(tokens.length?' open':'')+'>'+
      '<summary><span class="help-q">'+helpHighlight(item.q,tokens)+'</span>'+
      '<span class="badge">'+escX(HELP_CAT_LABEL[item.cat])+'</span></summary>'+
      '<div class="help-a">'+item.a.map(p=>'<p>'+helpHighlight(p,tokens)+'</p>').join('')+
      (item.act?'<div class="controls"><button class="btn ghost small" type="button" data-help-go="'+escX(item.act[1])+'">'+escX(item.act[0])+' →</button></div>':'')+
      '</div></details>';
  }).join('');
}
function buildHelp(){
  const root=q('#helpRoot');if(!root||root.dataset.helpBuilt)return;
  root.dataset.helpBuilt='1';
  root.innerHTML=
   '<div class="card pagehead"><h2>幫助中心</h2>'+
   '<p class="pagelead">估價、市集、私訊出價、點數、驗證帳號與防詐的常見問題，都用白話寫。先搜尋關鍵字，找不到再送工單或到 Discord 問。</p>'+
   '<div class="help-search"><label class="f" for="helpSearch">搜尋常見問題</label>'+
   '<div class="searchrow help-searchrow"><span class="sicon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg></span>'+
   '<input type="search" id="helpSearch" placeholder="例：道具欄、出價、點數、驗證碼" autocomplete="off" aria-describedby="helpCount">'+
   '<button class="btn ghost small" type="button" data-help-clear hidden>清除</button></div>'+
   '<p class="small muted" id="helpCount" aria-live="polite"></p></div>'+
   '<div class="help-chips" role="group" aria-label="問題分類">'+
   HELP_CATS.map(([id,label])=>'<button type="button" class="help-chip'+(id===helpCat?' on':'')+'" data-help-cat="'+id+'" aria-pressed="'+(id===helpCat)+'">'+escX(label)+'</button>').join('')+
   '</div></div>'+
   '<div class="grid g3 help-guides">'+HELP_GUIDES.map(g=>
     '<div class="card help-guide"><h3>'+escX(g.t)+'</h3><ol>'+
     g.steps.map(s=>'<li>'+escX(s)+'</li>').join('')+'</ol>'+
     '<div class="controls"><button class="btn small" type="button" data-help-go="'+escX(g.go)+'">'+escX(g.btn)+' →</button></div></div>').join('')+
   '</div>'+
   '<div class="card"><h2 class="help-faqtitle">常見問題</h2><div id="helpFaqList"></div></div>'+
   '<div class="card help-contact"><h2>還是找不到答案？</h2>'+
   '<p class="muted">需要站方處理（帳號、刊登、檢舉、網站問題）請送客服工單，寫清楚 username 和發生什麼事；一般使用問題也可以到 Discord 伺服器問。不要在工單或 Discord 提供密碼。</p>'+
   '<div class="controls">'+
   '<button class="btn" type="button" data-help-go="profile:settings">去送客服工單</button>'+
   '<button class="btn ghost" type="button" data-help-go="discord">加入 Discord 伺服器</button>'+
   '<button class="btn ghost" type="button" data-help-go="marketplace:discuss">去討論區求助</button>'+
   '</div><p class="small muted">送工單需要先驗證帳號；還沒驗證的話，按上面按鈕會先帶你去驗證。</p></div>';
  const renderList=()=>{
    const list=q('#helpFaqList',root);if(list)list.innerHTML=helpFaqHtml();
    const tokens=helpTokens();
    const n=HELP_FAQ.filter(x=>helpMatches(x,tokens)).length;
    const count=q('#helpCount',root);
    if(count)count.textContent=(helpQuery.trim()||helpCat!=='all')
      ?'找到 '+n+' 個符合的問題'+(helpCat!=='all'?'（分類：'+HELP_CAT_LABEL[helpCat]+'）':'')
      :'共 '+HELP_FAQ.length+' 個常見問題，點問題展開答案。';
    const clear=q('[data-help-clear]',root);
    if(clear)clear.hidden=!(helpQuery.trim()||helpCat!=='all');
    qa('[data-help-cat]',root).forEach(b=>{
      const on=b.dataset.helpCat===helpCat;
      b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
  };
  root.addEventListener('input',e=>{
    if(e.target.id==='helpSearch'){helpQuery=e.target.value;renderList();}
  });
  root.addEventListener('click',e=>{
    const chip=e.target.closest('[data-help-cat]');
    if(chip){helpCat=chip.dataset.helpCat;renderList();vib(6);return;}
    if(e.target.closest('[data-help-clear]')){
      helpCat='all';helpQuery='';
      const s=q('#helpSearch',root);if(s){s.value='';s.focus();}
      renderList();return;}
    const go=e.target.closest('[data-help-go]');
    if(go)helpGo(go.dataset.helpGo);
  });
  renderList();
}
function helpGo(dest){
  vib(8);
  if(dest==='discord'){
    const b=q('#discordBtn');
    if(b&&b.getAttribute('href')&&b.getAttribute('href')!=='#')b.click();
    else toastX('Discord 入口在頁尾；如果還沒開放，請先用客服工單聯絡站方。','err');
    return;
  }
  if(dest==='verify'){
    let verified=false;try{verified=!!authUser;}catch(e){}
    if(verified){toastX('你已經驗證帳號了，可以刊登、私訊和同步雲端。');gotoTab('profile');return;}
    const b=q('#loginBtn')||q('[data-verify]');
    if(b){b.click();return;}
    toastX('驗證功能設定中，請稍後再試；估價功能不受影響。','err');return;
  }
  if(dest==='inventory'){
    gotoTab('single');
    setTimeout(()=>{try{window.openInventoryGuide&&window.openInventoryGuide();}catch(e){}const g=q('#inventoryGuide');
      if(g){g.scrollIntoView({behavior:prefs.motion==='reduce'?'auto':'smooth',block:'start'});
        g.classList.add('help-flash');setTimeout(()=>g.classList.remove('help-flash'),1600);}},60);
    return;
  }
  const [tab,sub]=String(dest).split(':');
  gotoTab(tab);
  if(tab==='single')setTimeout(()=>q('#username')?.focus({preventScroll:true}),80);
  if(!sub){window.scrollTo({top:0,behavior:prefs.motion==='reduce'?'auto':'smooth'});return;}
  /* 市集／個人頁子分頁要等資料載入後才存在，重試點擊一段時間 */
  const kind=tab==='marketplace'?'mp':tab==='profile'?'prof':null;
  if(!kind)return;
  let tries=0;
  const tick=()=>{
    const btn=q('[data-subtab="'+kind+':'+sub+'"]');
    if(btn){if(!btn.classList.contains('on'))btn.click();
      const target=sub==='settings'?q('#ticketSubject'):null;
      if(target)setTimeout(()=>target.scrollIntoView({behavior:prefs.motion==='reduce'?'auto':'smooth',block:'center'}),120);
      else window.scrollTo({top:0,behavior:prefs.motion==='reduce'?'auto':'smooth'});
      return;}
    if(++tries<24){setTimeout(tick,250);return;}
    if(tab==='profile'&&q('#profileRoot [data-verify]')){
      toastX('先驗證帳號，才能用個人頁與客服工單（不用密碼）。','err');
      q('#profileRoot [data-verify]')?.scrollIntoView({block:'center'});}
  };
  setTimeout(tick,80);
}
function openHelp(){buildHelp();gotoTab('help');
  window.scrollTo({top:0,behavior:prefs.motion==='reduce'?'auto':'smooth'});}
/* 空狀態／錯誤框下一步：沒有任何按鈕或連結時，補一個幫助中心入口 */
function scanEmptyNext(){
  qa('.emptybox,.errbox,.errcard').forEach(box=>{
    if(box.dataset.helpNext||box.closest('#helpRoot'))return;
    box.dataset.helpNext='1';
    if(box.classList.contains('errbox')||box.classList.contains('errcard'))
      box.setAttribute('role','alert');
    if(box.querySelector('button,a'))return;
    const row=document.createElement('div');
    row.className='controls';row.style.justifyContent='center';
    row.innerHTML='<button class="btn ghost small" type="button" data-help-open>還是不懂？看幫助中心</button>';
    box.appendChild(row);
  });
}
document.addEventListener('click',e=>{
  if(e.target.closest('#helpBtn,[data-help-open]')){e.preventDefault();openHelp();}
});

/* ---------- 掃描排程與初始化 ---------- */
let scanQueued=false;
function scheduleScan(){
  if(scanQueued)return;scanQueued=true;
  setTimeout(()=>{scanQueued=false;scanAll();},140);
}
function scanAll(){
  run('settings-chrome',()=>{if(!q('[data-ext-gear]'))buildSettings();});
  run('recent',renderRecent);
  run('activity-build',buildActivity);
  run('cards',scanCards);
  run('marketplace-tools',scanMarketplaceTools);
  run('forms',scanForms);
  run('tooltips',scanTooltips);
  run('notifications',scanNotifications);
  run('chat',scanChat);
  run('profile',scanProfile);
  run('images',scanImages);
  run('donut',scanDonut);
  run('spark',scanSpark);
  run('heatmap',scanHeatmap);
  run('charts',scanCharts);
  run('progress',scanProgress);
  run('help',buildHelp);
  run('empty-next',scanEmptyNext);
  run('search-hist',()=>{
    bindSearchHist('username','searchForm',false);
    bindSearchHist('headSearch','headSearchForm',true);});
}
function init(){
  run('chrome',buildChrome);
  run('settings',buildSettings);
  run('prefs',applyPrefs);
  run('sync-watch',watchLocalWrites);
  run('offline',()=>{
    setOfflineBar();
    window.addEventListener('online',setOfflineBar);
    window.addEventListener('offline',setOfflineBar);});
  run('compare',renderCompare);
  run('deep-link',initTabDeepLink);
  scanAll();
  try{
    const observer=new MutationObserver(()=>scheduleScan());
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  }catch(e){}
  setInterval(()=>run('countdown-refresh',()=>{
    qa('[data-countdown]').forEach(el=>{
      const ms=new Date(el.dataset.countdown)-Date.now();
      el.classList.toggle('countdown-urgent',!isNaN(ms)&&ms>0&&ms<3600000);});
  }),30000);
  setTimeout(()=>run('tour',showTour),900);
}
window.Extreme={version:'5.3',prefs,openViewer,qrMatrix,drawQrCanvas,gotoTab,openHelp};
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',init);
else init();
})();
