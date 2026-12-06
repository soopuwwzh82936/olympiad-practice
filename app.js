'use strict';

(function activate(){
  const root=document.querySelector('main');
  const all=[...PAST,...ORIGINAL], byId=new Map(all.map(q=>[q.id,q]));
  const subjects=['數學','物理','化學'], levels=['起步','進階','挑戰'];
  const groups=[...new Set(Object.values(SOURCES).map(s=>s.group))];
  const key='competition-workbook.v1';
  const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const go=hash=>{location.hash=hash};
  function stored(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
  const data=stored();
  if(!data.log||typeof data.log!=='object'||Array.isArray(data.log))data.log={};
  if(!data.filters||typeof data.filters!=='object')data.filters={};
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}};
  const parts=()=>location.hash.slice(1).split('/');
  function roundValid(){return data.round&&typeof data.round.token==='string'&&Array.isArray(data.round.ids)&&data.round.ids.length&&data.round.ids.every(id=>PAST.some(q=>q.id===id))}
  function record(q){return data.log[q.id]||{}}
  function setRecord(q,patch){data.log[q.id]={...record(q),...patch,at:Date.now()};save()}
  function stateName(q){return ({correct:'已答對',self:'已核對',review:'待複習'})[record(q).state]||''}
  const crumb=(tail,href='#home',from='題庫首頁')=>`<div class="crumb"><a href="${href}">${from}</a><span aria-hidden="true">/</span><span>${escape(tail)}</span></div>`;
  function row(q){const s=SOURCES[q.source],label=stateName(q);return `<a class="row" href="#q/${q.id}"><div><strong>${q.title}</strong><span class="meta">${q.subject} · ${s?s.year+' · '+s.exam+' · '+q.part:'原創 · '+q.level+' · '+({number:'數值作答',choice:'單選',proof:'推導與說明'}[q.mode])}</span></div><div class="statewrap">${label?`<span class="stat ${record(q).state==='review'?'review':''}">${label}</span>`:''}<span class="arrow" aria-hidden="true">↗</span></div></a>`}
  function setTitle(s){document.title=s==='首頁'?'競題研習所｜數理化競賽題庫與解析':`${s}｜競題研習所`}
  function chart(dark){
    const c=root.querySelector('canvas');if(!c)return;
    const draw=()=>{const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const scale=Math.min(window.devicePixelRatio||1,3);
      c.width=Math.round(w*scale);c.height=Math.round(h*scale);
      const ctx=c.getContext('2d');if(!ctx)return;ctx.scale(scale,scale);
      const left=41,right=w-22,bottom=h-27,top=18;
      const X=m=>left+(right-left)*m/175,Y=t=>bottom-(bottom-top)*t/0.9;
      ctx.font='11px system-ui';ctx.lineWidth=1;
      function line(a,b,x,y,color){ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()}
      const grid=dark?'#446653':'#cedccd',text=dark?'#d3e8ce':'#34574b',axis=dark?'#a5bc9d':'#799383';
      [0,.2,.4,.6,.8].forEach(v=>{line(left,Y(v),right,Y(v),grid);ctx.fillStyle=text;ctx.textAlign='right';ctx.fillText(v===0?'0':v.toFixed(1),left-6,Y(v)+3)});
      [0,50,100,150].forEach(v=>{line(X(v),top,X(v),bottom,grid);ctx.fillStyle=text;ctx.textAlign='center';ctx.fillText(v,X(v),bottom+14)});
      line(left,top,left,bottom,axis);line(left,bottom,right,bottom,axis);ctx.lineWidth=2.4;line(X(0),Y(.16),X(171),Y(.844),dark?'#c5ec95':'#397454');
      ctx.fillStyle=dark?'#faf4cd':'#ba702e';[[50,.36],[100,.56],[150,.76]].forEach(([m,t])=>{ctx.beginPath();ctx.arc(X(m),Y(t),4,0,Math.PI*2);ctx.fill()});
      ctx.fillStyle=text;ctx.textAlign='left';ctx.fillText('T² (s²)',left-1,11);ctx.textAlign='right';ctx.fillText('m (g)',w-1,h-1)};
    draw();if(observer)observer.disconnect();if('ResizeObserver' in window){observer=new ResizeObserver(draw);observer.observe(c)}
  }
  let observer=null;
  function plot(dark=false){return `<figure class="${dark?'':'mini-chart'}"><canvas role="img" aria-label="托盤添加質量為 50、100、150 g 時，週期平方分別是 0.36、0.56、0.76 s²。"></canvas><figcaption>${dark?'原創題圖 · 質量與振動週期':'添加質量 m 與週期平方 T² 的校正關係'}</figcaption></figure>`}
  function home(){setTitle('首頁');const recent=[...all].filter(q=>record(q).at).sort((a,b)=>record(b).at-record(a).at).slice(0,3);
    root.innerHTML=`<section class="hero"><div class="hero-copy"><div class="eyebrow">科學班甄選・奧林匹亞</div><h1>競賽題庫與解析</h1><p>從一個條件找出解題的第一步。<br>練習數學、物理與化學，卡住時再打開提示。</p></div><div class="hero-plot">${plot(true)}</div></section>
    <section class="section"><h2>選擇題庫</h2><div class="cards"><a class="card" href="#past"><div class="card-head"><span class="glyph" aria-hidden="true">▤</span><span class="cnt">${PAST.length} 道題</span></div><h3>歷屆試題</h3><p>按學校或競賽選題，也能跨出處混合練習。</p><span class="card-end">進入歷屆題庫 <span aria-hidden="true">→</span></span></a><a class="card original" href="#original"><div class="card-head"><span class="glyph" aria-hidden="true">ƒ</span><span class="cnt">${ORIGINAL.length} 道題</span></div><h3>原創題庫</h3><p>從辨認線索到完整推導，依科目與難度練習。</p><span class="card-end">挑選原創題 <span aria-hidden="true">→</span></span></a></div></section>
    <section class="section"><div class="title-row"><h2>${recent.length?'最近練習':'從這三題開始'}</h2>${recent.length?'<a class="paperlink small" href="#history">全部紀錄</a>':''}</div><div class="list" style="margin-top:12px">${(recent.length?recent:['ch-cut','op-spring','cho-buffer'].map(id=>byId.get(id))).map(row).join('')}</div></section>`;chart(true)}
  function select(id,label,options,selected){return `<label class="field">${label}<select id="${id}">${options.map(([v,name])=>`<option value="${escape(v)}"${selected===v?' selected':''}>${escape(name)}</option>`).join('')}</select></label>`}
  function filterOpts(arr,allLabel){return [['',allLabel],...arr.map(v=>[v,v])]}
  function modes(mixed){return `<div class="modes" aria-label="歷屆題庫模式"><a href="#past"${mixed?'':' class="active" aria-current="page"'}>依出處</a><a href="#mix"${mixed?' class="active" aria-current="page"':''}>混合練習</a></div>`}
  const sourceName=q=>SOURCES[q.source]?.group;
  function listPage(original){
    const page=original?'original':'past', opts=data.filters[page]||{};setTitle(original?'原創題庫':'歷屆試題');
    root.innerHTML=crumb(original?'原創題庫':'歷屆試題')+`<h1 class="page-title">${original?'原創題庫':'歷屆試題'}</h1><p class="subtitle">${original?'選擇想練的科目與挑戰程度，每題都有提示與推導。':'依原卷題意重述，附本站解析與原始試卷。'}</p>${original?'':modes(false)}<div class="toolbar">${select('subject','科目',filterOpts(subjects,'全部科目'),opts.subject)}${original?select('scope','設計難度',filterOpts(levels,'全部難度'),opts.scope):select('scope','學校或競賽',filterOpts(groups,'全部出處'),opts.scope)}</div><div id="results" aria-live="polite"></div>`;
    const subject=root.querySelector('#subject'),scope=root.querySelector('#scope');
    function results(){const v=subject.value,w=scope.value,bank=original?ORIGINAL:PAST;
      const filtered=bank.filter(q=>(!v||q.subject===v)&&(!w||(original?q.level:sourceName(q))===w));
      const groupBy=original?q=>v?q.level:q.subject:sourceName;
      let body=`<div class="small">共 ${filtered.length} 道題</div>`;
      for(const label of new Set(filtered.map(groupBy)))body+=`<section><h2 class="group-title">${label}</h2><div class="list">${filtered.filter(q=>groupBy(q)===label).map(row).join('')}</div></section>`;
      if(!filtered.length)body+='<p class="blank">這個範圍尚未收錄題目。可改選其他科目或出處。</p>';
      root.querySelector('#results').innerHTML=body;data.filters[page]={subject:v,scope:w};save()}
    subject.onchange=scope.onchange=results;results()
  }
  function shuffled(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function mixPage(){
    setTitle('歷屆混合練習');const current=roundValid()&&!data.round.finished, pref=data.filters.mix||{};
    root.innerHTML=crumb('混合練習','#past','歷屆試題')+`<h1 class="page-title">歷屆試題</h1><p class="subtitle">從不同出處抽題，每回合題目不重複。讀完解析即可回查原卷。</p>${modes(true)}<section class="panel"><h2>組一回混合練習</h2><div class="toolbar">${select('mix-sub','科目',filterOpts(subjects,'三科混合'),pref.subject)}<label class="field">回合題數<select id="size"></select></label></div><p id="pool" class="small"></p><div class="actions"><button class="btn" id="start">開始新回合</button>${current?`<a class="ghost" href="#round/${data.round.token}/${data.round.pos}">繼續上次回合</a>`:''}</div>${current?'<p class="note">開始新回合會取代上次的抽題順序；個人練習紀錄仍可查閱。</p>':''}</section>`;
    const sub=root.querySelector('#mix-sub'),count=root.querySelector('#size');let preferred=Number(pref.size||5);
    const pool=()=>PAST.filter(q=>!sub.value||q.subject===sub.value);
    function sizes(){const n=pool().length,options=[...new Set([3,5,10,n].filter(x=>x>0&&x<=n))].sort((a,b)=>a-b);count.innerHTML=options.map(i=>`<option value="${i}">${i} 題</option>`).join('');count.value=options.includes(preferred)?preferred:options.filter(x=>x<=preferred).pop()||options[0];root.querySelector('#pool').textContent=`可抽 ${n} 題，涵蓋 ${new Set(pool().map(sourceName)).size} 個出處。`;}
    sub.onchange=sizes;count.onchange=()=>preferred=Number(count.value);sizes();
    root.querySelector('#start').onclick=()=>{const choice=pool(),n=Number(count.value);
      // Round-robin over shuffled source groups so small rounds also mix origins.
      const buckets=shuffled([...new Set(choice.map(sourceName))]).map(s=>shuffled(choice.filter(q=>sourceName(q)===s)));
      let ids=[];while(ids.length<n){for(const bucket of buckets){if(bucket.length&&ids.length<n)ids.push(bucket.pop().id)}}
      const token=Date.now().toString(36);data.round={token,ids,pos:0,answers:{},finished:false};data.filters.mix={subject:sub.value,size:n};save();go(`round/${token}/0`)}
  }
  function parseAnswer(raw,unit){let s=raw.trim().normalize('NFKC').replaceAll('−','-').replaceAll(' ','');
    const percent=s.endsWith('%');if(percent)s=s.slice(0,-1);if(percent&&!['%','比例','機率'].includes(unit))return NaN;
    if(s.includes(',')){if(!/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))return NaN;s=s.replaceAll(',','')}
    const m=s.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:\/([+-]?(?:\d+(?:\.\d*)?|\.\d+)))?$/);if(!m||m[2]!==undefined&&Number(m[2])===0)return NaN;const x=Number(m[1])/(m[2]===undefined?1:Number(m[2]));return percent&&unit!=='%'?x/100:x}
  function question(q,session=null,i=0){
    const mixed=!!session,origin=!!q.source,owner=origin?SOURCES[q.source]:null;
    if(mixed){session.pos=i;save()}setTitle(q.title);
    const old=mixed?(session.answers[q.id]||{}):record(q);
    const state={draft:old.draft??'',choice:old.choice??null,hints:old.hints||0,shown:!!old.shown,state:old.state||''};
    const persist=(patch,writeLog=true)=>{Object.assign(state,patch);if(mixed)session.answers[q.id]={...state};if(writeLog)setRecord(q,mixed?patch:state);else save()};
    if(!mixed&&!record(q).at)setRecord(q,{});if(mixed&&!record(q).at)setRecord(q,{});
    const back=mixed?'#mix':origin?'#past':'#original', place=mixed?'混合練習':origin?'歷屆試題':'原創題庫';
    const sourceLine=()=>owner?`${escape(owner.group)} · ${escape(owner.year)} · ${escape(owner.exam)} · ${escape(q.part)}　<a class="paperlink" href="${escape(owner.url)}" target="_blank" rel="noopener noreferrer">查看原卷 ↗</a>`:'本站原創 · '+escape(q.level)+'難度';
    root.innerHTML=`<div class="reading">${crumb(q.subject,back,place)}${mixed?`<div class="line"><strong>混合練習</strong><span class="small">第 ${i+1} / ${session.ids.length} 題</span></div><div class="mixprogress"><i style="width:${100*(i+1)/session.ids.length}%"></i></div>`:''}<article class="panel"><p class="itemmeta">${q.subject} · ${q.mode==='proof'?'推導與說明':q.mode==='number'?'數值作答':'單選題'}${origin?'':' · '+q.level}</p><h1 class="question-title">${q.title}</h1>${!mixed&&origin?`<div class="src">${sourceLine()}</div>`:''}<p class="prompt">${escape(q.prompt)}</p>${q.figure?plot(false):''}<div class="work" id="work"></div><div id="feedback" class="feedback" role="status"></div><div class="actions"><button class="ghost" id="hint">給我提示</button><button class="link-btn" id="reveal">查看完整解析</button></div><div id="hints"></div><div id="solution"></div></article><div class="actions" id="bottom"></div></div>`;
    if(q.figure)chart(false);
    const work=root.querySelector('#work'),feedback=root.querySelector('#feedback'),bottom=root.querySelector('#bottom');
    function tell(msg,bad=false){feedback.textContent=msg;feedback.className='feedback'+(bad?' err':'')}
    function status(result){persist({state:result});tell(result==='correct'?'答對了，可以展開解析核對思路。':result==='self'?'已記為「已核對」。':'已記為「待複習」。',result==='review')}
    if(q.mode==='number'){
      work.innerHTML=`<form id="answer-form"><label for="answer">你的答案${q.unit?'（'+escape(q.unit)+'）':''}</label><div class="answer-row"><input class="answer-input" type="text" id="answer" autocomplete="off" placeholder="${q.unit==='機率'||q.unit==='比例'?'小數或分數':'輸入數值'}"><button class="btn">核對答案</button></div></form>`;
      const input=work.querySelector('input');input.value=state.draft;input.oninput=()=>persist({draft:input.value});
      work.querySelector('form').onsubmit=e=>{e.preventDefault();const num=parseAnswer(input.value,q.unit);if(!Number.isFinite(num)){tell('請輸入數字或分數，單位已標在欄位上。',true);return}
        if(Math.abs(num-q.value)<1e-6)status('correct');else{persist({state:'review'});tell('這個數值還不符合題目。可先看提示，再試一次。',true)}}
    }else if(q.mode==='choice'){
      work.innerHTML=`<div role="group" aria-label="選擇答案">${q.choices.map((c,j)=>`<button class="choice" data-choice="${j}" aria-pressed="${state.choice===j}">${String.fromCharCode(65+j)}　${escape(c)}</button>`).join('')}</div><button class="btn" id="check-choice">核對答案</button>`;
      for(const b of work.querySelectorAll('.choice'))b.onclick=()=>{persist({choice:Number(b.dataset.choice)});for(const el of work.querySelectorAll('.choice'))el.setAttribute('aria-pressed',String(el===b))};
      work.querySelector('#check-choice').onclick=()=>{if(state.choice===null){tell('請先選一個答案。',true);return}if(state.choice===q.value)status('correct');else{persist({state:'review'});tell('再試一次。想想你選的說法有沒有漏掉某個條件。',true)}}
    }else{
      work.innerHTML='<label for="proof">我的推導</label><textarea id="proof" class="proof-note" placeholder="寫下選用的工具、條件與結論，稍後對照解析。"></textarea><p class="note">推導題採自行核對，你的筆記只存於此瀏覽器。</p>';
      const note=work.querySelector('textarea');note.value=state.draft;note.oninput=()=>persist({draft:note.value})
    }
    function showHints(){const n=Math.min(q.hints.length,state.hints);root.querySelector('#hints').innerHTML=n?`<div class="hint"><strong>提示</strong><ol>${q.hints.slice(0,n).map(x=>`<li>${escape(x)}</li>`).join('')}</ol></div>`:'';const b=root.querySelector('#hint');b.disabled=n>=q.hints.length;b.textContent=n===0?'給我提示':b.disabled?'已展開所有提示':'下一個提示'}
    function showSolution(){const el=root.querySelector('#solution'),button=root.querySelector('#reveal');button.setAttribute('aria-expanded',String(state.shown));button.textContent=state.shown?'收合解析':'查看完整解析';el.innerHTML=state.shown?`<section class="solution"><h3>答案與解析</h3><strong>${escape(q.answer)}</strong><ol>${q.steps.map(x=>`<li>${escape(x)}</li>`).join('')}</ol><p><b>容易漏掉的地方</b>　${escape(q.pitfall)}</p>${mixed&&origin?`<div class="src">${sourceLine()}</div>`:''}${q.mode==='proof'?'<div class="actions"><button class="btn" id="self">已核對我的推導</button><button class="ghost" id="review">列為待複習</button></div>':''}</section>`:'';
      if(q.mode==='proof'&&state.shown){el.querySelector('#self').onclick=()=>status('self');el.querySelector('#review').onclick=()=>status('review')}}
    root.querySelector('#hint').onclick=()=>{persist({hints:Math.min(state.hints+1,q.hints.length)});showHints()};
    root.querySelector('#reveal').onclick=()=>{const show=!state.shown;persist({shown:show,...(show&&!state.state?{state:'review'}:{})});showSolution()};
    showHints();showSolution();if(state.state)tell(({correct:'上次核對：已答對。',self:'上次核對：已核對推導。',review:'這題已列入待複習。'})[state.state]||'');
    if(mixed){bottom.innerHTML=`${i>0?`<a class="ghost" href="#round/${session.token}/${i-1}">上一題</a>`:''}${i<session.ids.length-1?`<a class="btn" href="#round/${session.token}/${i+1}">下一題 →</a>`:'<button class="btn" id="finish">查看本回合結果</button>'}`;if(i===session.ids.length-1)bottom.querySelector('#finish').onclick=()=>{session.finished=true;save();go(`result/${session.token}`)}}
    else bottom.innerHTML=`<a class="ghost" href="${back}">返回${place}</a>`
  }
  function result(s){setTitle('混合練習結果');const count=tag=>s.ids.filter(id=>tag.includes(s.answers[id]?.state)).length;
    root.innerHTML=`<div class="reading">${crumb('回合結果','#mix','混合練習')}<h1 class="page-title">本回合結果</h1><p class="mix-summary">共 ${s.ids.length} 題，答對 ${count(['correct'])} 題、自行核對 ${count(['self'])} 題、待複習 ${count(['review'])} 題、未核對 ${s.ids.length-count(['correct','self','review'])} 題。</p><div class="list section">${s.ids.map((id,i)=>`<a class="row" href="#round/${s.token}/${i}"><div><strong>${escape(byId.get(id).title)}</strong><span class="meta">${byId.get(id).subject} · ${escape(sourceName(byId.get(id)))}</span></div><span class="small">${({correct:'已答對',self:'已核對',review:'待複習'})[s.answers[id]?.state]||'未核對'}</span></a>`).join('')}</div><div class="actions"><a class="btn" href="#mix">再組一回</a><a class="ghost" href="#home">回首頁</a></div></div>`}
  function history(){setTitle('練習紀錄');const recent=all.filter(q=>record(q).at).sort((a,b)=>record(b).at-record(a).at);root.innerHTML=crumb('練習紀錄')+`<h1 class="page-title">練習紀錄</h1><p class="subtitle">在這個瀏覽器回顧作答、推導筆記與待複習題目。</p><div class="toolbar">${select('hist','顯示範圍',[['','全部紀錄'],['review','待複習'],['correct','已答對'],['self','已核對']],data.filters.history||'')}</div><div id="results"></div>`;
    const f=root.querySelector('#hist');function listing(){const rows=recent.filter(q=>!f.value||record(q).state===f.value);root.querySelector('#results').innerHTML=rows.length?`<div class="list">${rows.map(row).join('')}</div>`:'<div class="panel">目前沒有這類紀錄。<div class="actions"><a class="btn" href="#past">選一道歷屆題</a></div></div>';data.filters.history=f.value;save()}f.onchange=listing;listing()}
  function render(){if(observer){observer.disconnect();observer=null}const [page='home',id,index]=parts();
    if(page==='past')listPage(false);else if(page==='original')listPage(true);else if(page==='mix')mixPage();else if(page==='history')history();else if(page==='q'&&byId.has(id))question(byId.get(id));
    else if((page==='round'||page==='result')&&roundValid()&&data.round.token===id){if(page==='result'&&data.round.finished)result(data.round);else {const i=Number(index);if(Number.isInteger(i)&&i>=0&&i<data.round.ids.length)question(byId.get(data.round.ids[i]),data.round,i);else mixPage()}}
    else if(page==='round'||page==='result')mixPage();else home();
    for(const a of document.querySelectorAll('[data-nav]')){if((a.dataset.nav==='history'&&page==='history')||(a.dataset.nav==='home'&&(!page||page==='home')))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
    window.scrollTo(0,0)}
  document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();root.focus();root.scrollIntoView({block:'start'})});
  window.addEventListener('hashchange',()=>{render();root.focus({preventScroll:true})});render()
})();
