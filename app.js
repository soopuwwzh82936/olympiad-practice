'use strict';

(function activate(){
  const root=document.querySelector('main');
  const pastBank=[...Archive.questions,...PAST],all=[...pastBank,...ORIGINAL];
  const pastIds=new Set(pastBank.map(q=>q.id)),byId=new Map(all.map(q=>[q.id,q]));
  const subjects=['數學','物理','化學'], levels=['起步','進階','挑戰'];
  const groups=[...new Set([...Object.values(ARCHIVE_GROUPS).map(g=>g[0]),...Object.values(SOURCES).map(s=>s.group)])];
  const key='competition-workbook.v1';
  const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const go=hash=>{location.hash=hash};
  function stored(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
  const data=stored();
  if(!data.log||typeof data.log!=='object'||Array.isArray(data.log))data.log={};
  if(!data.filters||typeof data.filters!=='object')data.filters={};
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}};
  function migrateWritten(){
  function migrate(q,r){
    if(!q||q.paper||!r||r.written===1)return;
    const text=String(r.draft??'');
    if(['om-lamps','om-chains'].includes(q.id)){r.state=''}
    else{
      if(text&&!/[【】]/u.test(text))r.draft='【'+text+'】';
      if(!text||!['correct','review'].includes(r.state))r.state='';
      else{const checked=Written.parse(q,r.draft);r.state=checked.error?'':checked.correct?'correct':'review'}
    }
    r.submitted=r.state?r.draft:null;r.written=1;
  }
  for(const q of all)migrate(q,data.log[q.id]);
  const round=data.round;
  if(round&&Array.isArray(round.ids)){
    if(!round.answers||typeof round.answers!=='object')round.answers={};
    const current=round.ids[round.pos];const before=round.ids.slice(0,round.pos).filter(id=>pastIds.has(id)).length;
    round.ids=round.ids.filter(id=>pastIds.has(id));
    if(!round.ids.length)delete data.round;
    else{round.pos=round.ids.includes(current)?round.ids.indexOf(current):Math.min(before,round.ids.length-1);for(const id of round.ids)migrate(byId.get(id),round.answers[id])}
  }
  if(data.filters.history==='self')data.filters.history='';
  save();
}
  migrateWritten();
  const parts=()=>location.hash.slice(1).split('/');
  function roundValid(){return data.round&&typeof data.round.token==='string'&&Array.isArray(data.round.ids)&&data.round.ids.length&&data.round.ids.every(id=>pastIds.has(id))}
  function record(q){return data.log[q.id]||{}}
  function setRecord(q,patch){data.log[q.id]={...record(q),...patch,at:Date.now()};save()}
  function stateName(q){return ({correct:'已答對',review:'待複習',submitted:'已交卷'})[record(q).state]||''}
  const crumb=(tail,href='#home',from='題庫首頁')=>`<div class="crumb"><a href="${href}">${from}</a><span aria-hidden="true">/</span><span>${escape(tail)}</span></div>`;
  function row(q){const s=SOURCES[q.source],label=stateName(q);return `<a class="row" href="#q/${q.id}"><div><strong>${escape(q.title)}</strong><span class="meta">${q.subject} · ${q.paper?escape(q.origin)+' · '+Archive.yearText(q.paper)+' · '+escape(q.paper.stage):s?s.year+' · '+s.exam+' · '+q.part:'原創 · '+q.level+' · '+'筆試填答'}</span></div><div class="statewrap">${label?`<span class="stat ${record(q).state==='review'?'review':''}">${label}</span>`:''}<span class="arrow" aria-hidden="true">↗</span></div></a>`}
  function setTitle(s){document.title=s==='首頁'?'競題研習所｜數理化競賽題庫與解析':`${s}｜競題研習所`}
function chart(dark){
  const c=root.querySelector('canvas.velocity');if(!c)return;
  const draw=()=>{
    const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
    const scale=Math.min(window.devicePixelRatio||1,3);c.width=Math.round(w*scale);c.height=Math.round(h*scale);
    const ctx=c.getContext('2d');if(!ctx)return;ctx.scale(scale,scale);
    const left=37,right=w-20,top=24,bottom=h-25;
    const X=t=>left+(right-left)*t/9,Y=v=>top+(bottom-top)*(8-v)/12;
    const grid=dark?'#486950':'#d1ded2',ink=dark?'#e1edd8':'#355b4d';
    function line(a,b,x,y,color){ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()}
    ctx.font='12px system-ui';ctx.fillStyle=ink;ctx.textAlign='right';
    for(const v of [-4,0,4,8]){line(left,Y(v),right,Y(v),v===0?ink:grid);ctx.fillText(v,left-6,Y(v)+4)}
    for(const t of [0,3,7,9]){line(X(t),top,X(t),bottom,grid);ctx.textAlign='center';ctx.fillText(t,X(t),bottom+15)}
    ctx.lineWidth=2.5;const stroke=dark?'#c5ec95':'#267150';
    line(X(0),Y(2),X(3),Y(8),stroke);line(X(3),Y(8),X(9),Y(-4),stroke);
    ctx.fillStyle=stroke;for(const [t,v] of [[0,2],[3,8],[7,0],[9,-4]]){ctx.beginPath();ctx.arc(X(t),Y(v),3,0,2*Math.PI);ctx.fill()}
    ctx.fillStyle=ink;ctx.textAlign='left';ctx.fillText('v (m/s)',4,13);ctx.textAlign='right';ctx.fillText('t (s)',w-1,h-1);
  };
  draw();if(observer)observer.disconnect();if('ResizeObserver' in window){observer=new ResizeObserver(draw);observer.observe(c)}
}
  let observer=null, closeInk=null;
  function plot(dark=false){return `<figure class="${dark?'':'mini-chart'}"><canvas class="velocity" role="img" aria-label="速度時間折線圖，依序連接 (0 秒，2 m/s)、(3 秒，8 m/s)、(9 秒，−4 m/s)。"></canvas><figcaption>${dark?'原創筆試題 · 折返前後一共走多遠？':'速度 v 與時間 t 的關係'}</figcaption></figure>`}
  const drawSubjects = new Map([['math', '數學'], ['physics', '物理'], ['chemistry', '化學']]);
  const drawSources = new Map([
    ['both', '全部題源'],
    ['past', '歷屆改編'],
    ['original', '本站原創'],
    ['paper', '歷屆原題'],
  ]);
  const pools = new Map();
  function drawPool(subject, source){
    const key = subject + '/' + source;
    if (pools.has(key)) return pools.get(key);
    const name = drawSubjects.get(subject);
    if (!name || !drawSources.has(source)) return [];
    const bank = {both:all,past:PAST,original:ORIGINAL,paper:Archive.questions}[source];
    const items=bank.filter(q=>q.subject===name);
    pools.set(key, items);
    return items;
}
  function drawOne(subject, source){
    const pool = drawPool(subject, source);
    if (!pool.length) return;
    const key = subject + '/' + source;
    const history = data.drawHistory || (data.drawHistory = {});
    const seen = Array.isArray(history[key]) ? history[key] : [];
    const used = new Set(seen);
    let remaining = pool.filter(q => !used.has(q.id));
    if (!remaining.length){
      remaining = pool.length === 1 ? pool : pool.filter(q => q.id !== seen[seen.length - 1]);
      used.clear();
    }
    const item = remaining[Math.floor(Math.random() * remaining.length)];
    used.add(item.id);
    history[key] = [...used];
    const route = 'draw/' + key + '/' + item.id;
    data.filters.drawSource = source;
    data.lastDraw = {route, work: {}};
    save();
    if (location.hash === '#' + route) render();
    else go(route);
}
  function bindDrawPicker(){
    const select = root.querySelector('#draw-source');
    const buttons = root.querySelectorAll('[data-draw-subject]');
    function update(){
      root.querySelector('#draw-note').textContent = ['past','original'].includes(select.value) ? '點選科目開始作答，用【】框住答案，送出後看詳解。' : '選科目就能抽題。歷屆原題可直接寫推導，有答案鍵的題目可立即批改。';
      for (const button of buttons){
        const count = drawPool(button.dataset.drawSubject, select.value).length;
        button.querySelector('small').textContent = count + ' 題';
        button.disabled = count === 0;
      }
    }
    select.onchange = () => {data.filters.drawSource = select.value; save(); update()};
    for (const button of buttons) button.onclick = () => drawOne(button.dataset.drawSubject, select.value);
    update();
}
  function drawNavigation(container, draw){
    container.innerHTML = '<button type="button" class="btn">同科再抽一題</button><a class="ghost" href="#home">換科目或題源</a>';
    container.querySelector('button').onclick = () => drawOne(draw.subject, draw.source);
}
  function drawPage(subject, source, id){
    const entry = drawPool(subject, source).find(q => q.id === id);
    if (!entry) {home(); return}
    const draw = {subject, source};
    question(entry,null,0,draw);
}
  function home(){setTitle('首頁');const recent=[...all].filter(q=>record(q).at).sort((a,b)=>record(b).at-record(a).at).slice(0,3);
    root.innerHTML=`<section class="hero"><div class="hero-copy"><div class="eyebrow">科學班甄選・奧林匹亞</div><h1>競賽題庫與解析</h1>
    <div class="draw-picker"><h2>隨機出題</h2>${select('draw-source','題目來源',[...drawSources],drawSources.has(data.filters.drawSource)?data.filters.drawSource:'both')}
    <p id="draw-note" aria-live="polite"></p><div class="draw-subjects" role="group" aria-label="選科目抽題">${[...drawSubjects].map(([id,name])=>`<button type="button" data-draw-subject="${id}"><strong>${name}</strong><small></small></button>`).join('')}</div></div></div>
    <div class="hero-plot">${plot(true)}</div></section>
    <section class="section"><h2>選擇題庫</h2><div class="cards"><a class="card" href="#past"><div class="card-head"><span class="glyph" aria-hidden="true">▤</span><span class="cnt">${Archive.total.toLocaleString()} 道原題</span></div><h3>歷屆試題</h3><p>按科目或出處選一道歷屆筆試原題，寫下推導並保留作答紀錄。</p><span class="card-end">進入歷屆題庫 <span aria-hidden="true">→</span></span></a><a class="card original" href="#original"><div class="card-head"><span class="glyph" aria-hidden="true">ƒ</span><span class="cnt">${ORIGINAL.length} 道題</span></div><h3>原創題庫</h3><p>從辨認線索到完整推導，依科目與難度練習。</p><span class="card-end">挑選原創題 <span aria-hidden="true">→</span></span></a></div></section>
    <section class="section"><div class="title-row"><h2>${recent.length?'最近練習':'從這三題開始'}</h2>${recent.length?'<a class="paperlink small" href="#history">全部紀錄</a>':''}</div><div class="list" style="margin-top:12px">${(recent.length?recent:['ch-cut','op-motion','cho-buffer'].map(id=>byId.get(id))).map(row).join('')}</div></section>`;bindDrawPicker();chart(true)}
  function select(id,label,options,selected){return `<label class="field">${label}<select id="${id}">${options.map(([v,name])=>`<option value="${escape(v)}"${selected===v?' selected':''}>${escape(name)}</option>`).join('')}</select></label>`}
  function filterOpts(arr,allLabel){return [['',allLabel],...arr.map(v=>[v,v])]}
  function modes(active){const selected=active==='archive'?'archive':active?'mix':'past';return '<div class="modes" aria-label="歷屆題庫模式">'+[['past','逐題作答'],['mix','混合練習'],['archive','歷屆原卷']].map(([id,name])=>`<a href="#${id}"${id===selected?' class="active" aria-current="page"':''}>${name}</a>`).join('')+'</div>'}
  const sourceName=q=>q.origin||SOURCES[q.source]?.group;
  function listPage(original){
    const page=original?'original':'past', opts=data.filters[page]||{};setTitle(original?'原創題庫':'歷屆試題');
    root.innerHTML=crumb(original?'原創題庫':'歷屆試題')+`<h1 class="page-title">${original?'原創題庫':'歷屆試題'}</h1><p class="subtitle">${original?'選擇科目與難度，每題都能用紙筆推導，交卷後可看詳解。':'依科目和出處挑一題作答。歷屆原題保留原考試題號，歷屆改編另有標示。'}</p>${original?'':modes(false)}<div class="toolbar">${select('subject','科目',filterOpts(subjects,'全部科目'),opts.subject)}${original?select('scope','設計難度',filterOpts(levels,'全部難度'),opts.scope):select('scope','學校或競賽',filterOpts(groups,'全部出處'),opts.scope)}${original?'':select('kind','題目版本',[['','全部版本'],['exam','歷屆原題'],['adapted','歷屆改編']],opts.kind)}</div><div id="results" aria-live="polite"></div>`;
    const subject=root.querySelector('#subject'),scope=root.querySelector('#scope'),kind=root.querySelector('#kind');
    const out=root.querySelector('#results');
    let pageNumber=Math.max(1,Number(opts.pageNumber)||1);
    function results(){
      const v=subject.value,w=scope.value,k=kind?.value||'';
      const bank=original?ORIGINAL:pastBank;
      const filtered=bank.filter(q=>(!v||q.subject===v)&&(!w||(original?q.level:sourceName(q))===w)&&(!k||(k==='exam')===!!q.paper));
      const perPage=40,pages=Math.max(1,Math.ceil(filtered.length/perPage));
      pageNumber=Math.min(pageNumber,pages);
      const slice=filtered.slice((pageNumber-1)*perPage,pageNumber*perPage);
      const groupBy=original?q=>v?q.level:q.subject:sourceName;
      let body='<p class="small">共 '+filtered.length.toLocaleString()+' 道題</p>';
      for(const label of new Set(slice.map(groupBy)))body+='<section><h2 class="group-title">'+escape(label)+'</h2><div class="list">'+slice.filter(q=>groupBy(q)===label).map(row).join('')+'</div></section>';
      if(!slice.length)body+='<p class="blank">此範圍尚未收錄題目。</p>';
      if(pages>1)body+='<nav class="actions bank-pages" aria-label="題目分頁"><button class="ghost" data-offset="-1" '+(pageNumber===1?'disabled':'')+'>上一頁</button><span>第 '+pageNumber+' / '+pages+' 頁</span><button class="ghost" data-offset="1" '+(pageNumber===pages?'disabled':'')+'>下一頁</button></nav>';
      out.innerHTML=body;data.filters[page]={subject:v,scope:w,kind:k,pageNumber};save();
      for(const button of out.querySelectorAll('[data-offset]'))button.onclick=()=>{pageNumber+=Number(button.dataset.offset);results();out.scrollIntoView({block:'start'})};
    }
    for(const field of [subject,scope,kind].filter(Boolean))field.onchange=()=>{pageNumber=1;results()};results();
  }
  function shuffled(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function mixPage(){
    setTitle('歷屆混合練習');const current=roundValid()&&!data.round.finished, pref=data.filters.mix||{};
    root.innerHTML=crumb('混合練習','#past','歷屆試題')+`<h1 class="page-title">歷屆試題</h1><p class="subtitle">從不同出處抽題，每回合題目不重複。原題與改編題均可加入回合。</p>${modes(true)}<section class="panel"><h2>組一回混合練習</h2><div class="toolbar">${select('mix-sub','科目',filterOpts(subjects,'三科混合'),pref.subject)}<label class="field">回合題數<select id="size"></select></label></div><p id="pool" class="small"></p><div class="actions"><button class="btn" id="start">開始新回合</button>${current?`<a class="ghost" href="#round/${data.round.token}/${data.round.pos}">繼續上次回合</a>`:''}</div>${current?'<p class="note">開始新回合會取代上次的抽題順序；個人練習紀錄仍可查閱。</p>':''}</section>`;
    const sub=root.querySelector('#mix-sub'),count=root.querySelector('#size');let preferred=Number(pref.size||5);
    const pool=()=>pastBank.filter(q=>!sub.value||q.subject===sub.value);
    function sizes(){const n=pool().length,options=[...new Set([3,5,10,n].filter(x=>x>0&&x<=n))].sort((a,b)=>a-b);count.innerHTML=options.map(i=>`<option value="${i}">${i} 題</option>`).join('');count.value=options.includes(preferred)?preferred:options.filter(x=>x<=preferred).pop()||options[0];root.querySelector('#pool').textContent=`可抽 ${n} 題，涵蓋 ${new Set(pool().map(sourceName)).size} 個出處。`;}
    sub.onchange=sizes;count.onchange=()=>preferred=Number(count.value);sizes();
    root.querySelector('#start').onclick=()=>{const choice=pool(),n=Number(count.value);
      // Round-robin over shuffled source groups so small rounds also mix origins.
      const buckets=shuffled([...new Set(choice.map(sourceName))]).map(s=>shuffled(choice.filter(q=>sourceName(q)===s)));
      let ids=[];while(ids.length<n){for(const bucket of buckets){if(bucket.length&&ids.length<n)ids.push(bucket.pop().id)}}
      const token=Date.now().toString(36);data.round={token,ids,pos:0,answers:{},finished:false};data.filters.mix={subject:sub.value,size:n};save();go(`round/${token}/0`)}
  }
  function question(q,session=null,i=0,draw=null){
  const mixed=!!session,owner=SOURCES[q.source],historical=!!q.paper,back=draw?'#home':mixed?'#mix':(owner||historical)?'#past':'#original',place=draw?'隨機出題':mixed?'混合練習':(owner||historical)?'歷屆試題':'原創題庫';
  if(mixed){session.pos=i;save()}setTitle(q.title);
  const fresh=draw && data.lastDraw?.route===location.hash.slice(1) ? data.lastDraw : null;
  const old=mixed?(session.answers[q.id]||{}):fresh?fresh.work:record(q);
  const state={written:1,draft:old.draft||'',ink:old.ink||[],hints:old.hints||0,state:old.state||'',submitted:old.submitted??null};
  const persist=patch=>{Object.assign(state,patch);if(mixed)session.answers[q.id]={...state};if(fresh)fresh.work={...state};setRecord(q,state)};
  if(!record(q).at)setRecord(q,{});
  const sourceLine=()=>owner?`${escape(owner.group)} · ${escape(owner.year)} · ${escape(owner.exam)} · ${escape(q.part)}　<a class="paperlink" href="${escape(owner.url)}" target="_blank" rel="noopener noreferrer">查看原卷 ↗</a>`:'本站原創';
  const unit=historical?(q.key?'單選題 · 用【】標出選項':'筆試推導 · 自行核對'):q.unit==='機率'||q.unit==='比例'?'可填分數、小數或百分比':q.unit?'以 '+q.unit+' 作答':'填入數值';
  root.innerHTML=`<div class="reading">${crumb(q.subject,back,place)}${mixed?`<div class="line"><strong>混合練習</strong><span class="small">第 ${i+1} / ${session.ids.length} 題</span></div><div class="mixprogress"><i style="width:${100*(i+1)/session.ids.length}%"></i></div>`:''}
    <article class="panel"><p class="itemmeta">${q.subject} · 筆試${historical?' · 歷屆原題':draw?(owner?' · 歷屆改編':' · 本站原創'):''}${owner||historical?'':' · '+escape(q.level)}</p><h1 class="question-title">${escape(q.title)}</h1>${historical?`<p class="src">${escape(q.origin)} · ${Archive.yearText(q.paper)} · ${escape(q.paper.stage)}　<a class="paperlink" href="#paper/${escape(q.paper.id)}">整份試卷</a></p>`:owner&&!mixed?`<div class="src">${sourceLine()}</div>`:''}
    ${historical?Archive.statement(q):`<p class="prompt">${escape(q.prompt)}</p>${q.figure?plot():''}`}
    <form class="written-form"><div class="workhead"><label for="work-draft">我的作答</label><span class="small">${escape(unit)}</span></div>
    <p id="format-help" class="note">${historical?(q.key?'先寫推導，最後用【A】到【E】標出選項。':'可輸入或手寫推導。交卷會儲存作答，供你對照參考資料。'):'寫下推導，最後用【】框住一個答案。系統只核對框內的數值。'}</p>
    <div class="answer-sheet"><textarea id="work-draft" rows="5" aria-describedby="format-help" spellcheck="false" placeholder="在這裡寫下算式與推導…"></textarea>
    <details class="inkpad"><summary>用手指或觸控筆寫過程</summary><p class="note">${historical&&!q.key?'可直接手寫完整推導後交卷。':'在下方手寫，最後在上方文字區輸入【答案】。'}</p><canvas aria-label="手寫草稿區"></canvas><button type="button" class="link-btn" data-undo>復原上一筆</button></details></div>
    <div class="actions"><button type="submit" class="btn">${historical&&!q.key?'儲存並交卷':'送出批改'}</button><button type="button" class="ghost" id="insert-box" ${historical&&!q.key?'hidden':''}>插入【】</button></div></form>
    <div id="feedback" class="feedback" role="status" aria-live="polite"></div><div id="solution"></div>
    <details class="help" id="help" ${historical?'hidden':''}><summary>需要提示？</summary><div id="hints"></div></details></article><div class="actions" id="bottom"></div></div>`;
  if(q.figure)chart(false);
  const $=s=>root.querySelector(s),field=$('#work-draft'),feedback=$('#feedback'),sol=$('#solution'),bottom=$('#bottom');
  field.value=state.draft;
  const tell=(message,style='')=>{feedback.textContent=message;feedback.className='feedback '+style};
  function solution(){
    if(historical){sol.innerHTML='<section class="solution"><h2>作答對照</h2>'+(q.key?'<p><b>參考選項　'+escape(q.key)+'</b></p>':'')+Archive.reference(q)+'</section>';return}
    sol.innerHTML=`<section class="solution"><h2>逐步詳解</h2><p><b>最後答案　${escape(q.answer)}</b></p><ol>${q.steps.map(x=>`<li>${escape(x)}</li>`).join('')}</ol><p><b>容易漏掉的地方</b>　${escape(q.pitfall)}</p>${mixed?`<div class="src">${sourceLine()}</div>`:''}</section>`;
  }
  function verdict(correct,reason=''){
    if(historical){tell(correct?'答對了。':'答錯了，請核對參考選項。',correct?'ok':'err');solution();return}
    tell(correct?'答對了。請對照下方詳解，檢查自己的推導。':'答錯了。'+(reason||'請對照下方詳解，修改後可以再交一次。'),correct?'ok':'err');solution()
  }
  if(state.submitted===state.draft&&['correct','review'].includes(state.state))verdict(state.state==='correct');
  if(historical&&state.state==='submitted'){tell('已儲存作答，可對照下方參考資料。');solution()}
  field.oninput=()=>{
    const wasGraded=state.submitted!=null;
    persist({draft:field.value,state:'',submitted:null});sol.replaceChildren();field.removeAttribute('aria-invalid');
    tell(wasGraded?'答案已修改，送出後會重新批改。':'');
  };
  $('#insert-box').onclick=()=>Written.answerBox(field);
  $('.written-form').onsubmit=e=>{
    e.preventDefault();
    if(historical&&!q.key){
      if(!field.value.trim()&&!state.ink.length){tell('請先寫下推導，再交卷。','err');return}
      persist({draft:field.value,state:'submitted',submitted:field.value});tell('已儲存作答，可對照下方參考資料。');solution();feedback.scrollIntoView({block:'nearest'});return
    }
    const checked=historical?Archive.check(q,field.value):Written.parse(q,field.value);
    if(checked.error){tell(checked.error,'err');field.setAttribute('aria-invalid','true');field.focus();return}
    field.removeAttribute('aria-invalid');persist({draft:field.value,state:checked.correct?'correct':'review',submitted:field.value});
    verdict(checked.correct,checked.reason);feedback.scrollIntoView({block:'nearest'});
  };
  closeInk=Written.inkPad($('.inkpad'),state.ink,ink=>{if(historical&&!q.key&&state.state==='submitted'){persist({ink,state:'',submitted:null});sol.replaceChildren();tell('草稿已修改，可再次交卷。')}else persist({ink})});
  const help=$('#help'),hints=$('#hints');
  function showHints(){
    const n=Math.min(state.hints,q.hints.length);hints.innerHTML=`<ol>${q.hints.slice(0,n).map(x=>`<li>${escape(x)}</li>`).join('')}</ol>${n<q.hints.length?'<button class="link-btn" type="button">下一個提示</button>':''}`;
    const more=hints.querySelector('button');if(more)more.onclick=()=>{persist({hints:n+1});showHints()};
  }
  if(!historical)help.ontoggle=()=>{if(help.open&&!state.hints){persist({hints:1});showHints()}};if(!historical&&state.hints)showHints();
  if(mixed){
    bottom.innerHTML=`${i>0?`<a class="ghost" href="#round/${session.token}/${i-1}">上一題</a>`:''}${i<session.ids.length-1?`<a class="btn" href="#round/${session.token}/${i+1}">下一題 →</a>`:'<button class="btn" id="finish">查看本回合結果</button>'}`;
    if(i===session.ids.length-1)$('#finish').onclick=()=>{session.finished=true;save();go(`result/${session.token}`)};
  }else if(draw)drawNavigation(bottom,draw);
  else bottom.innerHTML=`<a class="ghost" href="${back}">返回${place}</a>`;
}
  function result(s){setTitle('混合練習結果');const count=tag=>s.ids.filter(id=>tag.includes(s.answers[id]?.state)).length;
    root.innerHTML=`<div class="reading">${crumb('回合結果','#mix','混合練習')}<h1 class="page-title">本回合結果</h1><p class="mix-summary">共 ${s.ids.length} 題，答對 ${count(['correct'])} 題、待複習 ${count(['review'])} 題、已交卷待核對 ${count(['submitted'])} 題、未交卷 ${s.ids.length-count(['correct','review','submitted'])} 題。</p><div class="list section">${s.ids.map((id,i)=>`<a class="row" href="#round/${s.token}/${i}"><div><strong>${escape(byId.get(id).title)}</strong><span class="meta">${byId.get(id).subject} · ${escape(sourceName(byId.get(id)))}</span></div><span class="small">${({correct:'已答對',review:'待複習',submitted:'已交卷待核對'})[s.answers[id]?.state]||'未交卷'}</span></a>`).join('')}</div><div class="actions"><a class="btn" href="#mix">再組一回</a><a class="ghost" href="#home">回首頁</a></div></div>`}
  function history(){setTitle('練習紀錄');const recent=all.filter(q=>record(q).at).sort((a,b)=>record(b).at-record(a).at);root.innerHTML=crumb('練習紀錄')+`<h1 class="page-title">練習紀錄</h1><p class="subtitle">在這個瀏覽器回顧作答、推導筆記與待複習題目。</p><div class="toolbar">${select('hist','顯示範圍',[['','全部紀錄'],['review','待複習'],['correct','已答對'],['submitted','已交卷待核對']],data.filters.history||'')}</div><div id="results"></div>`;
    const f=root.querySelector('#hist');function listing(){const rows=recent.filter(q=>!f.value||record(q).state===f.value);root.querySelector('#results').innerHTML=rows.length?`<div class="list">${rows.map(row).join('')}</div>`:'<div class="panel">目前沒有這類紀錄。<div class="actions"><a class="btn" href="#past">選一道歷屆題</a></div></div>';data.filters.history=f.value;save()}f.onchange=listing;listing()}
  function render(){if(closeInk){closeInk();closeInk=null}if(observer){observer.disconnect();observer=null}const [page='home',id,index,drawId]=parts();
    if(page==='archive'){setTitle('歷屆原卷');Archive.list(root,modes('archive'),data,save)}else if(page==='paper'){if(!Archive.paper(root,id,byId)){setTitle('歷屆原卷');Archive.list(root,modes('archive'),data,save)}}
    else if(page==='draw')drawPage(id,index,drawId);
    else if(page==='past')listPage(false);else if(page==='original')listPage(true);else if(page==='mix')mixPage();else if(page==='history')history();else if(page==='q'&&byId.has(id))question(byId.get(id));
    else if((page==='round'||page==='result')&&roundValid()&&data.round.token===id){if(page==='result'&&data.round.finished)result(data.round);else {const i=Number(index);if(Number.isInteger(i)&&i>=0&&i<data.round.ids.length)question(byId.get(data.round.ids[i]),data.round,i);else mixPage()}}
    else if(page==='round'||page==='result')mixPage();else home();
    for(const a of document.querySelectorAll('[data-nav]')){if((a.dataset.nav==='history'&&page==='history')||(a.dataset.nav==='home'&&(!page||page==='home')))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
    window.scrollTo(0,0)}
  document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();root.focus();root.scrollIntoView({block:'start'})});
  window.addEventListener('hashchange',()=>{render();root.focus({preventScroll:true})});render()
})();
