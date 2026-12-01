'use strict';

// Entirely browser-local illustrative state. No photo upload, network API, storage or backend.
const groups=[
 {id:'discussion',name:'会议讨论',scene:'roundtable',count:3,tone:'cool',description:'同一发言人的相近构图'},
 {id:'speech',name:'嘉宾发言',scene:'speaker',count:2,tone:'neutral',description:'讲台发言的连续画面'},
 {id:'award',name:'颁奖环节',scene:'award',count:2,tone:'warm',description:'颁奖动作与合照'},
 {id:'wide',name:'会场全景',scene:'wide',count:1,tone:'cool',description:'保留活动环境与现场信息'}
];
const tones={cool:{name:'窗边自然光',description:'冷色日光 · 明亮背景',swatch:'#a6c8d0',filter:'sepia(.07) saturate(.82) hue-rotate(8deg)'},neutral:{name:'自然中性色',description:'均衡肤色 · 自然通透',swatch:'#b7c5b2',filter:'saturate(.86)'},warm:{name:'室内暖光',description:'暖色灯光 · 柔和氛围',swatch:'#d6b388',filter:'sepia(.19) saturate(.93)'}};
let state={step:0,group:0,choices:{},skipped:{},target:'neutral',result:0,framing:true};
let toastTimer;
const main=document.getElementById('main-content');
const iconCheck='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';

function person(x,y,shirt,pose=0,size=1){
 return `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-39 65Q-40 18-18 9H18Q42 20 42 65Z" fill="${shirt}"/><path d="M-19 12L-5 31 7 12" fill="#f0ece0"/><ellipse cx="0" cy="-10" rx="22" ry="27" fill="#cb9e83"/><path d="M-22-7Q-31-43 0-43Q29-44 24-7L17-21Q0-14-16-25Z" fill="#333b3b"/><path d="M-10-8h7m7 0h7" stroke="#474f4b" stroke-width="2.5"/><path d="M-4 5q5 3 10-1" fill="none" stroke="#936d5f" stroke-width="2"/>${pose?'<path d="M30 40Q68 18 72-5" fill="none" stroke="#cb9e83" stroke-width="12" stroke-linecap="round"/><path d="m72-5 10-17" stroke="#cb9e83" stroke-width="6" stroke-linecap="round"/>':'<path d="M-26 45 8 64 40 50" fill="none" stroke="#cb9e83" stroke-width="9" stroke-linecap="round"/>'}</g>`;
}

function artwork(scene,variant=0){
 const id=scene+variant;
 let foreground='';
 if(scene==='roundtable')foreground=person(290+variant*10,215,'#535e5b',1,1.3)+person(540,223,'#344a51',0,1.17)+'<path d="M75 324 559 290 680 405H0Z" fill="#c8c7b4"/><path d="M287 278h149l-12 103H273Z" fill="#778a89"/><rect x="442" y="338" width="105" height="32" rx="3" fill="#c79f9a"/><rect x="448" y="348" width="70" height="3" fill="#815f60"/><rect x="162" y="312" width="16" height="49" rx="5" fill="#a3bec1"/>';
 if(scene==='speaker')foreground=person(355+variant*9,190,'#384f59',variant,1.6)+'<path d="m250 285 215 0 18 120H239Z" fill="#7c958b"/><rect x="269" y="301" width="175" height="63" rx="3" fill="#d6dec9"/><text x="356" y="328" font-size="14" fill="#4d665b" text-anchor="middle">DESIGN FORUM</text><path d="M382 286v-50l-22-6" stroke="#506564" stroke-width="5" fill="none"/><ellipse cx="356" cy="229" rx="8" ry="5" fill="#506564"/>';
 if(scene==='award')foreground=person(250,208,'#41575c',0,1.5)+person(436+variant*5,208,'#72635b',0,1.5)+'<rect x="285" y="251" width="119" height="83" rx="2" fill="#ded2a8" stroke="#b59560" stroke-width="6"/><rect x="300" y="266" width="89" height="50" fill="#e9dfbf"/><path d="M317 278h56m-48 12h41m-28 12h17" stroke="#a88f67" stroke-width="3"/>';
 if(scene==='wide')foreground=person(125,240,'#52666b',0,.8)+person(234,248,'#716e64',0,.8)+person(465,242,'#50635b',0,.85)+person(559,240,'#3e535d',0,.8)+'<path d="M42 304 288 278l22 127H0Z" fill="#d2cdb8"/><path d="m385 278 246 26 49 101H363Z" fill="#d2cdb8"/><path d="m320 280-16 125h69l-18-125Z" fill="#7f9495"/>';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="680" height="405" viewBox="0 0 680 405"><defs><linearGradient id="wall${id}" x2="0" y2="1"><stop stop-color="#b2c5bf"/><stop offset="1" stop-color="#7e9b94"/></linearGradient><linearGradient id="window${id}" x2="0" y2="1"><stop stop-color="#9ebec9"/><stop offset="1" stop-color="#d0e0d8"/></linearGradient></defs><rect width="680" height="405" fill="url(#wall${id})"/><path d="M0 0h680v50H0Z" fill="#4c6862"/><path d="M0 49h680M0 26h680M140 0v49m140-49v49m140-49v49m140-49v49" stroke="#719086" stroke-width="3"/><rect x="25" y="68" width="155" height="228" rx="2" fill="url(#window${id})"/><path d="M76 68v228m52-228v228M25 182h155" stroke="#6e8d88" stroke-width="7"/><rect x="229" y="66" width="402" height="127" rx="4" fill="#3c6663"/><rect x="238" y="75" width="384" height="109" fill="#d4e2d0"/><text x="430" y="111" font-family="Arial,sans-serif" font-size="19" fill="#496a5c" text-anchor="middle" letter-spacing="2">CAMPUS DESIGN FORUM</text><text x="430" y="137" font-family="Arial,sans-serif" font-size="11" fill="#739280" text-anchor="middle" letter-spacing="3">IDEAS · PEOPLE · CONNECTIONS</text><path d="M390 155h80" stroke="#a6bca3" stroke-width="2"/><rect y="296" width="680" height="109" fill="#607b73"/>${foreground}<rect width="680" height="405" fill="#a5ba9c" opacity=".04"/></svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

function photo(group,variant=0,extra='',tone=group.tone){return `<img alt="${group.name}示意插画 ${variant+1}" src="${artwork(group.scene,variant)}" style="filter:${tones[tone].filter}" class="${extra}">`;}
function toast(text){const el=document.getElementById('toast');el.textContent=text;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200);}
function kept(){return groups.filter(g=>!state.skipped[g.id]);}
function choice(g){return state.choices[g.id]??0;}
function setStep(step){state.step=step;render();}

function summary(){return `<div class="summary"><span><b>8</b>示例画面</span><i></i><span><b>4</b>内容组</span><i></i><span><b>${kept().length}</b>当前选留</span><div class="summary-note">所有操作仅改变演示状态</div></div>`;}

function render(){
 document.querySelectorAll('.step').forEach(el=>{el.classList.toggle('active',Number(el.dataset.step)===state.step);el.setAttribute('aria-current',Number(el.dataset.step)===state.step?'step':'false')});
 if(state.step===0){
  const current=groups[state.group];
  main.innerHTML=`<div class="page-heading"><div><span class="eyebrow">SELECT THE STORY</span><h1>相近内容，留下更好的那一张。</h1><p>先看内容，再看色彩。将连拍与相近构图放在一起，由摄影师做最终判断。</p></div><button class="primary" data-next="1">查看分类演示</button></div>${summary()}<div class="workspace"><aside class="sidebar"><div class="sidebar-title">内容分组<span>4 GROUPS</span></div>${groups.map((g,i)=>`<button class="group-link ${i===state.group?'current':''}" data-group="${i}"><span class="group-thumb">${photo(g)}</span><span><b>${g.name}</b><small>${g.count} 张相近画面</small></span>${state.skipped[g.id]?'<span class="group-check skipped">−</span>':state.choices[g.id]!==undefined?'<span class="group-check">✓</span>':''}</button>`).join('')}<div class="sidebar-bottom"><span>◈</span><div>保留判断的空间<small>分组建议可以人工调整</small></div></div></aside><section class="photo-workspace"><div class="section-heading"><div><h2>${current.name}<span>${current.count} 张</span></h2><p>${current.description}</p></div><button class="text-button" id="skip-group">${state.skipped[current.id]?'恢复这个内容组':'此组不选留'}</button></div><div class="photo-grid">${Array.from({length:current.count},(_,i)=>`<article class="photo-card ${!state.skipped[current.id]&&choice(current)===i?'selected':''}"><div class="image-wrap">${photo(current,i)}<span class="image-badge">示例插画</span>${!state.skipped[current.id]&&choice(current)===i?'<span class="selected-badge">✓</span>':''}</div><div class="photo-meta"><div><b>DSC_${String(1201+state.group*10+i)}</b><small>${i===0?'主体与动作完整':i===1?'相近动作 · 构图略有变化':'相近构图 · 另一瞬间'}</small></div><button data-select="${i}" class="${!state.skipped[current.id]&&choice(current)===i?'picked':''}">${!state.skipped[current.id]&&choice(current)===i?'已选留':'选留这张'}</button></div></article>`).join('')}</div><div class="review-note"><span>ⓘ</span><div>看清人物表情、手势与现场信息<small>这里仅展示选留交互，图片不是用户的真实活动照片。</small></div></div></section></div>`;
  document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{state.group=Number(b.dataset.group);render()});
  document.querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>{state.choices[current.id]=Number(b.dataset.select);delete state.skipped[current.id];render();toast('示例选留已更新，不涉及真实文件。')});
  document.getElementById('skip-group').onclick=()=>{if(state.skipped[current.id])delete state.skipped[current.id];else state.skipped[current.id]=true;render()};
 } else if(state.step===1){
  main.innerHTML=`<div class="page-heading"><div><span class="eyebrow">FIND YOUR COLOR</span><h1>从现场的光线里，找到统一的方向。</h1><p>按灯光与色调查看已选画面，选择一个分类作为整批照片的色彩参考。</p></div><button class="primary" data-next="2">查看统一效果示意</button></div><div class="classification-note"><span class="note-icon">☼</span><div><b>按灯光分类，而不是把所有照片套成同一个滤镜</b><p>正式工作台可按中性区域与亮度分组，并支持 AI 辅助判断。这里展示的是预设示例分类。</p></div></div><div class="tone-categories">${Object.entries(tones).map(([key,tone])=>`<section class="tone-card ${state.target===key?'target':''}"><div class="tone-header"><span class="swatch" style="background:${tone.swatch}"></span><div><h2>${tone.name}</h2><small>${tone.description}</small></div><span class="target-tag">${state.target===key?'当前目标':'示例分类'}</span></div><div class="tone-samples">${(kept().filter(g=>g.tone===key).length?kept().filter(g=>g.tone===key):[groups[0]]).map(g=>`<div>${photo(g,choice(g),'',key)}<small>${g.name} · 插画示例</small></div>`).join('')}</div><button class="${state.target===key?'chosen-tone':'choose-tone'}" data-tone="${key}">${state.target===key?'✓ 已选为目标色调':'以此分类作为目标'}</button></section>`).join('')}</div><div class="bottom-note">目标分类的色调保持原样，其他分类向它靠拢。展示版只切换插画的预设外观，不执行真实调色。</div>`;
  document.querySelectorAll('[data-tone]').forEach(b=>b.onclick=()=>{state.target=b.dataset.tone;render();toast('已切换示例目标色调。')});
 } else {
  const list=kept().length?kept():groups;state.result=Math.min(state.result,list.length-1);const g=list[state.result];
  main.innerHTML=`<div class="page-heading"><div><span class="eyebrow">CONSISTENT, STILL AUTHENTIC</span><h1>让色调一致，让人物回到画面中心。</h1><p>当前示例目标：<b>${tones[state.target].name}</b>。左右查看色调与保守取景的界面表现。</p></div><button class="secondary" id="demo-export">导出功能说明</button></div><div class="result-toolbar"><span class="result-file">${g.name} · DSC_${1201+groups.indexOf(g)*10+choice(g)}</span><label class="crop-toggle"><input id="framing-toggle" type="checkbox" ${state.framing?'checked':''}>人物取景示意</label><span class="inline-demo">预设外观演示</span></div><div class="comparison"><div class="comparison-pane"><div class="pane-top"><span>原始画面</span><small>${tones[g.tone].name}</small></div><div class="comparison-image">${photo(g,choice(g))}</div></div><div class="comparison-pane edited"><div class="pane-top"><span>目标色调 · ${state.framing?'人物取景示意':'完整构图'}</span><small>${tones[state.target].name}</small></div><div class="comparison-image ${state.framing&&g.scene!=='wide'?'framed':''}">${photo(g,choice(g),'',state.target)}${state.framing&&g.scene!=='wide'?'<div class="crop-guide"><i></i><i></i><b></b><b></b></div>':''}</div></div></div><div class="result-caption"><span>◈ 保留人物与手势，裁剪建议可逐张调整</span><small>当前为插画与 CSS 外观示意，不是实际图像处理结果</small></div><div class="filmstrip">${list.map((p,i)=>`<button class="${i===state.result?'active':''}" data-result="${i}">${photo(p,choice(p))}<span>${p.name}</span></button>`).join('')}</div><div class="delivery-card"><div class="delivery-icon">▧</div><div><h2>正式处理在本机工作台完成</h2><p>公开页面仅展示流程。没有上传入口、后端处理或付费调用，也不会生成可交付的照片。</p></div><button id="replay-demo">重新体验示例</button></div>`;
  document.getElementById('framing-toggle').onchange=e=>{state.framing=e.target.checked;render()};
  document.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{state.result=Number(b.dataset.result);render()});
  document.getElementById('demo-export').onclick=()=>toast('展示版不处理或导出照片。正式版可在本机导出高清、新闻稿和公众号尺寸。');
  document.getElementById('replay-demo').onclick=reset;
 }
 document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>setStep(Number(b.dataset.next)));
}

function reset(){state={step:0,group:0,choices:{},skipped:{},target:'neutral',result:0,framing:true};render();toast('已恢复内置示例。');}
document.querySelectorAll('.step').forEach(b=>b.onclick=()=>setStep(Number(b.dataset.step)));
document.getElementById('reset-button').onclick=reset;
document.getElementById('about-button').onclick=()=>document.getElementById('info-dialog').showModal();
document.getElementById('settings-button').onclick=()=>document.getElementById('settings-dialog').showModal();
document.querySelectorAll('.close-dialog').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()}));
document.querySelectorAll('[data-demo-action]').forEach(b=>b.onclick=()=>{b.closest('dialog').close();setStep(Number(b.dataset.demoAction));toast('只切换示例界面，没有发起 AI 请求。')});
render();
