'use strict';

const Written = (function makeWritten(){
  const groups=[
    [['m',1],['cm',.01],['mm',.001],['公尺',1],['公分',.01],['毫米',.001]],
    [['秒',1],['s',1],['秒鐘',1],['ms',.001],['min',60],['分鐘',60]],
    [['g',1],['kg',1000],['mg',.001],['克',1],['公克',1],['公斤',1000]],
    [['mL',1],['ml',1],['毫升',1],['L',1000],['l',1000],['公升',1000],['升',1000],['cm3',1]],
    [['m/s2',1],['m/s^2',1],['cm/s2',.01],['cm/s^2',.01]],
    [['J',1],['kJ',1000],['焦耳',1]],
    [['kcal/mol',1],['kJ/mol',1/4.184],['J/mol',1/4184]],
    [['V',1],['mV',.001],['伏特',1]],
    [['mmol',1],['mol',1000],['μmol',.001],['毫莫耳',1],['莫耳',1000]],
    [['mmol/L',1],['mM',1],['M',1000],['mol/L',1000],['μmol/L',.001]],
    [['μmol/(L·s)',1],['μmol/L/s',1],['mmol/(L·s)',1000],['mol/(L·s)',1e6]],
    [['atm',1],['大氣壓',1],['Pa',1/101325],['kPa',1000/101325]],
    [['Ω',1],['ohm',1],['歐姆',1],['kΩ',1000]],
    ...['個','次','種','張','條','組'].map(u=>[[u,1]]),
    [['%',1]], [['機率',1],['比例',1]]
  ];
  const norm=s=>s.normalize('NFKC').replace(/[−–]/g,'-').replace(/[μµ]/g,'μ').replace(/[⋅．]/g,'·').trim();
  const units=new Map();
  groups.forEach((group,dimension)=>group.forEach(([u,scale])=>units.set(u,{dimension,scale})));
  const numberPart='[+-]?(?:(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?';
  const quantity=new RegExp('^('+numberPart+')(?:\\s*/\\s*('+numberPart+'))?\\s*(.*)$','u');
  function parse(question,draft){
    const marked=/^[^【】]*【([^【】]*)】([^【】]*)$/u.exec(draft);
    if(!marked||!marked[1].trim())return {error:'請用一組【】標出最後答案，並在框內填入數值。'};
    const raw=norm(marked[1].replace(/([×*xX])\s*10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,x,n)=>'e'+norm(n))).replace(/\s*[×*xX]\s*10\s*\^\s*([+-]?\d+)/g,'e$1');
    const match=quantity.exec(raw);
    const invalid={error:'框內請填一個數值，可用整數、小數、分數或科學記號。'};
    if(!match)return invalid;
    let value=Number(match[1].replaceAll(',',''))/(match[2]?Number(match[2].replaceAll(',','')):1);
    if(!Number.isFinite(value))return invalid;
    const canon=s=>norm(s).replace(/\s+/g,'').replace(/^u(?=mol)/,'μ');
    const suffix=canon(match[3]), outside=canon(marked[2].split(/[\r\n。；，]/u)[0]);
    if(suffix&&outside&&units.has(outside))return {error:'答案的單位出現了兩次，請保留一個。'};
    const unit=suffix||(units.has(outside)?outside:'');
    const expected=question.unit||'';
    if(unit){
      if(unit==='%'&&['機率','比例'].includes(expected))value/=100;
      else {
        const from=units.get(unit),to=units.get(canon(expected));
        if(!from)return {error:'無法辨識框內的格式或單位。請使用題目指定的單位，或只填數值。'};
        if(!to||from.dimension!==to.dimension)return {correct:false,reason:'答案的單位與題目所求不同。'};
        value*=from.scale/to.scale;
      }
    } else if(expected==='%' && match[2]) value*=100;
    const tolerance=Math.max(Math.abs(question.value)*1e-9,1e-12);
    return {correct:Math.abs(value-question.value)<=tolerance};
  }
  function answerBox(field){
    const existing=[...field.value.matchAll(/[【】]/gu)];
    if(existing.length===2&&existing[0][0]==='【'&&existing[1][0]==='】'){
      field.focus();field.setSelectionRange(existing[0].index+1,existing[1].index);return;
    }
    const start=field.selectionStart,end=field.selectionEnd,selected=field.value.slice(start,end);
    field.setRangeText('【'+selected+'】',start,end,'end');
    field.focus();field.setSelectionRange(start+1,start+1+selected.length);
    field.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function inkPad(container,saved,onChange){
    const pad=container.querySelector('canvas'),undo=container.querySelector('[data-undo]'),ctx=pad.getContext('2d');
    if(!ctx)return;
    let strokes=Array.isArray(saved)?saved.slice():[],active=null;
    function draw(){
      if(!container.open)return;
      const w=pad.clientWidth,h=pad.clientHeight,ratio=Math.min(window.devicePixelRatio||1,3);
      if(!w||!h)return;
      pad.width=Math.round(w*ratio);pad.height=Math.round(h*ratio);
      ctx.setTransform(pad.width/1000,0,0,pad.height/500,0,0);
      ctx.strokeStyle=ctx.fillStyle='#183b32';ctx.lineWidth=2.7;ctx.lineCap=ctx.lineJoin='round';
      for(const points of strokes){
        ctx.beginPath();ctx.moveTo(points[0],points[1]);
        if(points.length===2){ctx.arc(points[0],points[1],1.35,0,2*Math.PI);ctx.fill()}
        else{for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.stroke()}
      }
      undo.disabled=!strokes.length;
    }
    function point(e){
      const r=pad.getBoundingClientRect(),last=strokes[strokes.length-1];
      const x=Math.round((e.clientX-r.left)*1000/r.width),y=Math.round((e.clientY-r.top)*500/r.height);
      if(last.length&&Math.abs(last.at(-2)-x)+Math.abs(last.at(-1)-y)<2)return;
      last.push(x,y);
    }
    pad.onpointerdown=e=>{if(active!==null||e.button!==0)return;e.preventDefault();active=e.pointerId;pad.setPointerCapture(active);strokes.push([]);point(e);draw()};
    pad.onpointermove=e=>{if(active===e.pointerId){point(e);draw()}};
    function finish(e){if(active!==e.pointerId)return;active=null;onChange(strokes);draw()}
    pad.onpointerup=e=>{if(active===e.pointerId)point(e);finish(e)};pad.onpointercancel=pad.onlostpointercapture=finish;
    undo.onclick=()=>{if(active!==null)return;strokes.pop();onChange(strokes);draw()};
    if(strokes.length)container.open=true;
    container.ontoggle=draw;draw();
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{
      if(entries.length&&container.isConnected)draw();
    }):null;
    if(observer)observer.observe(pad);
    return ()=>observer?.disconnect();
  }
  return {parse,answerBox,inkPad};
})();
