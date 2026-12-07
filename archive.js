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
    root.innerHTML=`<div class="crumb"><a href="#home">題庫首頁</a><span>／</span><span>歷屆試題</span></div><h1 class="page-title">歷屆試題</h1><p class="subtitle">依學校、競賽與年度找筆試。已編寫成中文練習的題目可在本站交卷，其餘可開啟原卷或逐題解法。</p>${mode}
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
    return {title: `第 ${number} 題`, url: `${p.url.split('#')[0]}#page=${page}`, note: `原卷 PDF 第 ${page} 頁`};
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
      html+=`<section class="section"><h2>按題號開啟</h2><p class="note">${intl?'題目與參考解法由 EulerSolve 提供，開啟英文逐題頁面。':'連結會開啟原卷對應頁，可依題號找到題目。'}</p><div class="list">`;
      for(let i=0;i<size(p);i++){
        const item=itemAt(p,i);
        html+='<a class="row" href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer"><div><strong>'+esc(item.title)+'</strong><span class="meta">'+esc(item.note)+'</span></div><span aria-hidden="true">↗</span></a>';
      }
      html+='</div></section>'
    }
    html+='</article><div class="actions"><a class="ghost" href="#archive">返回歷屆原卷</a></div></div>';root.innerHTML=html;return true
  }
  return {list,paper,total,size,itemAt,yearText};
})();
