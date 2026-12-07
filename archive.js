'use strict';

const Archive = (function ArchiveUI(){
  const size=p=>typeof p.items==='number'?p.items:p.items?.length||p.pages?.length||0;
  const total=ARCHIVE_PAPERS.reduce((n,p)=>n+size(p),0);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const external=(url,label,style='paperlink')=>`<a class="${style}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  const yearText=p=>p.year<200?`${p.year} 學年度`:`${p.year} 年`;
  const toText=s=>s.normalize('NFKC').trim().toLowerCase().replaceAll('台','臺');
  const select=(id,label,items,val)=>`<label class="field">${label}<select id="${id}">${items.map(([v,t])=>`<option value="${esc(v)}"${v===val?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
  const subjectOk=(p,sub)=>!sub||p.subject===sub||p.subject==='綜合'||p.subject==='自然'&&sub!=='數學';
  const externalSubject=group=>['imo','ipho','icho'].includes(group);
  function list(root,mode,state,save){
    const prefs=state.filters.archive||{};
    const groupOptions=[['','全部出處'],...Object.entries(ARCHIVE_GROUPS).map(([v,g])=>[v,g[0]])];
    root.innerHTML=`<div class="crumb"><a href="#home">題庫首頁</a><span>／</span><span>歷屆試題</span></div><h1 class="page-title">歷屆試題</h1><p class="subtitle">依學校、競賽與年度找筆試。已核對題號的試卷可逐題作答，其餘可開啟整份原卷。</p>${mode}
    <div class="toolbar archive-filters">${select('arc-group','出處',groupOptions,prefs.group||'')}${select('arc-sub','科目',[['','全部科目'],['數學','數學'],['物理','物理'],['化學','化學']],prefs.sub||'')}<label class="field">搜尋<input type="search" id="arc-word" value="${esc(prefs.word||'')}" placeholder="年份、學校、競賽或題名"></label></div><div id="arc-results"></div>`;
    const group=root.querySelector('#arc-group'),sub=root.querySelector('#arc-sub'),word=root.querySelector('#arc-word'),out=root.querySelector('#arc-results');
    function results(){
      const needle=toText(word.value),selected=group.value;
      const match=p=>!needle||[p.year,yearText(p),p.year<200?p.year+1911:'',p.stage,p.subject,p.group,...ARCHIVE_GROUPS[p.group].slice(0,2),...(Array.isArray(p.items)?p.items:[])].some(t=>toText(String(t)).includes(needle));
      const papers=ARCHIVE_PAPERS.filter(p=>(!selected||p.group===selected)&&subjectOk(p,sub.value)&&match(p));
      const count=papers.reduce((n,p)=>n+size(p),0);
      let html=`<p class="small" role="status">${papers.length} 筆試卷與年度資料 · ${count.toLocaleString()} 個已核對題號</p>`;
      const shown=Object.entries(ARCHIVE_GROUPS).filter(([k])=>!selected||k===selected);
      for(const [key,info] of shown){const subset=papers.filter(p=>p.group===key);if(!subset.length&&(selected!==key||!info[3]))continue;
        html+=`<section class="archive-group"><details${selected||needle?' open':''}><summary><strong>${esc(info[0])}</strong><span class="small">${subset.length} 筆</span></summary><div class="archive-inner"><p class="small">${external(info[2],'主辦單位')}${info[4]?'　'+external(info[4],'第一階段參考試題'):''}${info[3]?'　'+esc(info[3]):''}</p>`;
        html+=subset.map(p=>`<a class="row" href="#paper/${esc(p.id)}"><div><strong>${yearText(p)} · ${esc(p.stage)}</strong><span class="meta">${p.subject} · ${esc(p.kind||p.issuer||'主辦單位資料')}${size(p)?' · '+size(p)+' 個題號':''}${p.practice?.length?' · '+p.practice.length+' 題可站內批改':''}</span></div><span class="arrow" aria-hidden="true">→</span></a>`).join('');html+='</div></details></section>';
      }
      if(!papers.length)html+='<p class="blank">此範圍沒有已建檔的年度資料。</p>';
      if(!selected&&!needle)html+=`<details class="help"><summary>還有哪些來源待補？</summary><ul>${Object.entries(ARCHIVE_GROUPS).filter(([,g])=>g[3]).map(([,g])=>`<li>${external(g[4]||g[2],g[0])}　${esc(g[3])}</li>`).join('')}</ul></details>`;
      out.innerHTML=html;state.filters.archive={group:selected,sub:sub.value,word:word.value};save();
    }
    group.onchange=sub.onchange=word.oninput=results;results()
  }
  function itemAt(p, index){
    if (!Number.isInteger(index) || index < 0 || index >= size(p)) return null;
    if (externalSubject(p.group)){
      const number = index + 1;
      const title = Array.isArray(p.items) ? p.items[index] : '';
      return {title: `第 ${number} 題${title ? ' · ' + title : ''}`, url: `https://eulersolve.org/${p.group}/${p.year}/${number}/`, note: '英文原題與參考解法'};
    }
    const [number, page] = p.pages[index];
    const base=(p.itemFile||p.url).split('#')[0];
    return {title: String(number).includes('題')?number:`第 ${number} 題`,url:page?base+'#page='+page:base,note:page?'原卷 PDF 第 '+page+' 頁':'原卷 PDF · 請依題號閱讀'};
}
  const notes = {
    'local-chphy~0': '先把質量除以體積。兩種物質的密度是 2.7 與 0.8 g/cm³；水的密度約為 1 g/cm³。固定體積時，水的質量落在兩條直線之間，對應圖中的第 II 區。',
    'local-chphy~1': '空氣中的聲波是縱波，空氣分子的振動方向與波的傳播方向平行。音高取決於頻率，分貝是對數尺度，超音波也是依頻率界定。',
    'local-chphy~2': '回聲來自聲波的往返。近牆的回聲要 2 × 300 ÷ 300 = 2 秒，遠牆的回聲要 2 × 600 ÷ 300 = 4 秒，相隔 2 秒。',
    'local-chphy~3': '光線經眼球的屈光系統後，確實會聚在視網膜上。能在屏幕上接到的這種像就是實像。',
    'local-chemch~2': '先守恆硫酸根，需 24 mol 硫酸銨，帶入 48 mol 銨根。原配方需 50 mol 銨根，故再加 2 mol 氯化銨；原配方的鉀離子總量為 16 + 2 × 24 = 64 mol，全部由氯化鉀提供。',
    'local-chemch~3': '銅(I)離子失去一個電子，氧化數從 +1 變成 +2，這一步是氧化，白球代表銅(II)離子。',
    'local-chemch~4': '銅不與稀鹽酸放出氫氣。標準狀況下，氫氣是 2.24 ÷ 22.4 = 0.100 mol，對應 0.100 mol 鋅，即 6.54 g。合金質量為 10.0 g，因此鋅占 65.4%。',
    'imo-1959~0': '設 d 為分子與分母的公因數。d 也整除 3(14n + 3) − 2(21n + 4) = 1，所以最大公因數只能是 1，原分數已經最簡。'
  };
  const questions = ARCHIVE_PAPERS.flatMap(paper =>
    Array.from({length:size(paper)}, (_,index) => {
      const item=itemAt(paper,index);
      const number=paper.pages ? paper.pages[index][0] : String(index+1);
      const id=paper.id+'~'+index;
      const origin=ARCHIVE_GROUPS[paper.group][0];
      return {id,subject:paper.subject,title:item.title,origin,paper,index,number,item,
        key:paper.keys?.[Number(number)-1] || '',note:notes[id] || ''};
    })
  );
  function statement(q){
    const {paper:p,item}=q;
    const math=p.group==='imo' && typeof IMO_TEXT!=='undefined' && IMO_TEXT[p.year+'-'+q.number];
    const footer=external(item.url,math?'逐題來源':'另頁開啟本題');
    if(math){
      const zh=q.id==='imo-1959~0'?'<p>對任意自然數 n，證明 (21n + 4)/(14n + 3) 是最簡分數。</p>':'';
      return '<section class="exam-statement">'+zh+'<div class="math-statement" lang="en">'+math+'</div><p class="note">'+external(p.url,'IMO 官方原卷')+'　'+external('https://github.com/Pythiagora/IMO-Problems','英文題文排版來源')+'</p></section>';
    }
    const framedTitle=q.origin+' '+yearText(p)+' '+item.title;
    return '<section class="exam-statement"><div class="source-line"><span>'+esc(item.note)+'</span>'+footer+'</div><iframe class="exam-page" title="'+esc(framedTitle)+'" referrerpolicy="no-referrer" src="'+esc(item.url)+'"></iframe></section>';
  }
  function reference(q){
    const p=q.paper;
    const solution=externalSubject(p.group)?external(q.item.url,'本題參考解法'):p.answer?external(p.answer,'試卷參考答案'):'';
    return (q.note?'<p>'+esc(q.note)+'</p>':'')+(solution?'<p>'+solution+'</p>':'')+
      (!q.note&&!solution?'<p>這份原卷目前只有題面，尚未收錄可核對的解答。</p>':'');
  }
  function check(q,text){
    const m=/^[^【】]*【\s*([^【】]*?)\s*】[^【】]*$/u.exec(text);
    const option=m?.[1].normalize('NFKC').trim().toUpperCase();
    if(!/^[A-E]$/.test(option||''))return {error:'請用【A】到【E】標出一個選項。'};
    return {correct:option===q.key};
  }
  function paper(root,id,byId){
    const p=ARCHIVE_PAPERS.find(q=>q.id===id);if(!p)return false;
    const [group,,official]=ARCHIVE_GROUPS[p.group],intl=externalSubject(p.group);
    document.title=`${group} ${yearText(p)}｜競題研習所`;
    let html=`<div class="reading"><div class="crumb"><a href="#archive">歷屆原卷</a><span>／</span><span>${esc(group)}</span></div><article class="panel"><p class="itemmeta">${esc(group)} · ${p.subject}</p><h1 class="question-title">${yearText(p)} · ${esc(p.stage)}</h1><div class="actions">`;
    html+=external(p.url,p.kind==='年度公告'?'開啟校方年度公告':intl&&p.group!=='imo'?'開啟年度理論試題':'開啟試卷','btn');
    if(p.answer)html+=external(p.answer,'參考答案');if(p.landing&&p.landing!==p.url)html+=external(p.landing,'校方公告');
    html+=`</div><p class="note">${p.issuer?'來源為 '+esc(p.issuer)+'。 ':''}${external(official,'主辦單位資料')}</p>`;
    if(p.practice?.length)html+=`<section class="section"><h2>可在本站批改</h2><div class="list">${p.practice.map(i=>byId.get(i)).filter(Boolean).map(q=>`<a class="row" href="#q/${esc(q.id)}"><div><strong>${esc(q.title)}</strong><span class="meta">${esc(q.part)} · 中文逐步詳解</span></div><span aria-hidden="true">→</span></a>`).join('')}</div></section>`;
    if(size(p)){
      html+='<section class="section"><h2>逐題作答</h2><div class="list">';
      const positions=Array.from({length:size(p)},(_,i)=>i);
      if(p.pages)positions.sort((a,b)=>String(p.pages[a][0]).localeCompare(String(p.pages[b][0]),'zh-Hant',{numeric:true}));
      for(const i of positions){
        const item=itemAt(p,i);
        html+='<a class="row" href="#q/'+esc(p.id)+'~'+i+'"><div><strong>'+esc(item.title)+'</strong><span class="meta">'+esc(item.note)+'</span></div><span aria-hidden="true">→</span></a>';
      }
      html+='</div></section>'
    }
    html+='</article><div class="actions"><a class="ghost" href="#archive">返回歷屆原卷</a></div></div>';root.innerHTML=html;return true
  }
  return {list,paper,total,size,itemAt,yearText,questions,statement,reference,check};
})();
