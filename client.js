// DeepSeek Harness renderer entry. All event handlers have a single disposal boundary.
window.__ModuleLoader__.load({
  id:'dsh-vodyanitsa-swan',
  factory:()=>({
    inject:[],
    apply(ctx){ctx.effect(()=>mountSwan())}
  })
});

function mountSwan(){
  if (document.querySelector('swan-companion')) return () => {};
  const controls = new AbortController();
  const {signal}=controls;
  const key='dsh-vodyanitsa-swan:v1';
  const Swan={
    defaults:{size:124, motion:!matchMedia('(prefers-reduced-motion:reduce)').matches, sleep:5,badge:true,position:null,compact:false},
    labels:{idle:'待机',thinking:'思考中',reply:'回复中',success:'已完成',error:'出错了',sleep:'休眠'},
    asset:(s,m)=>'/dsh-vodyanitsa-swan/'+(m?'webp/'+s+'.webp':'png/'+s+'.png'),
    set(patch){Object.assign(cfg,patch);try{localStorage.setItem(key,JSON.stringify(cfg))}catch{}}
  };
  let prefs={};
  try{prefs=JSON.parse(localStorage.getItem(key)) || {}}catch{}
  const host = document.createElement('swan-companion');
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = `
    <style>
      :host{all:initial!important;-webkit-app-region:no-drag!important;position:fixed!important;inset:0 auto auto 0!important;z-index:2147483000!important;
        transform:translate3d(var(--sx),var(--sy),0)!important;width:var(--w)!important;pointer-events:none!important;
        font:13px/1.5 system-ui,"Microsoft YaHei",sans-serif!important;color-scheme:light dark!important}
      :host([hidden]),[hidden]{display:none!important}
      button{border:0;margin:0;padding:0;font:inherit;cursor:pointer;color:inherit;background:transparent}
      #pet{display:block;width:100%;aspect-ratio:1;touch-action:none;user-select:none;pointer-events:auto;
        background:none;cursor:grab;position:relative;-webkit-tap-highlight-color:transparent}
      button:focus-visible{outline:2px solid #24a5c9;outline-offset:2px;border-radius:14px}
      #pet:active{cursor:grabbing}
      img{display:block;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 3px 5px #134c6525)}
      .glass{background:#fffffff5;color:#204461;border:1px solid #b5dde4;box-shadow:0 3px 10px #18476619}
      #badge{position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);border-radius:22px;padding:2px 9px;
        white-space:nowrap;font-size:12px;font-weight:550;display:flex;align-items:center;gap:6px}
      #badge:before{content:'';width:6px;height:6px;border-radius:50%;background:var(--dot)}
      #say{position:absolute;bottom:100%;border-radius:14px;padding:7px 11px;width:max-content;max-width:min(185px,70vw);
        text-align:left;box-sizing:border-box}
      #mini{border-radius:50%;width:23px;height:23px;pointer-events:auto;position:absolute;top:3%;right:0;opacity:0;
        font:18px/18px system-ui}
      :host(:hover) #mini,#mini:focus-visible{opacity:1}
      #gear{position:absolute;top:3%;left:0;pointer-events:auto;width:25px;height:25px;border-radius:50%;font-size:16px;opacity:0}
      :host(:hover) #gear,#gear:focus-visible{opacity:1}
      #prefs{pointer-events:auto;position:fixed;width:min(248px,95vw);box-sizing:border-box;border-radius:18px;
        padding:14px;font-size:13px;max-height:calc(100vh - 24px);overflow:auto;text-align:left;color-scheme:light}
      #prefs header,#prefs label,#prefs footer{display:flex;align-items:center;justify-content:space-between;gap:5px}
      #prefs header{font-size:15px;font-weight:700;margin-bottom:10px}
      #prefs #close{font-size:18px;width:24px;border-radius:50%}
      #prefs footer button:hover,#prefs #close:hover{background:#69cacc38}
      #prefs label{padding:6px 0}
      input,select{accent-color:#13868c;cursor:pointer;font:inherit;margin:0}
      select{background:#e6f7f9;color:#18566a;border:none;border-radius:8px;padding:3px}
      #size{width:100%} #examples{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px 0}
      #examples button{padding:5px;border-radius:10px;background:#70cdd529;font-size:12px}
      #examples button:hover,#examples button[aria-pressed=true]{background:#0a7b85;color:#fff}
      #prefs footer{border-top:1px solid #86bbcc66;padding-top:10px;margin-top:6px;font-size:12px}
      @media(prefers-color-scheme:dark){.glass{background:#152d43f5;color:#e0fbff;border-color:#3a637d}}
    </style>
    <button id="pet" title="点击互动，拖动换位置，方向键微调"><img alt="" draggable="false"><span class="glass" id="badge"></span></button>
    <span class="glass" id="say" hidden></span>
    <button id="gear" class="glass" aria-label="陪伴设置" title="陪伴设置">⚙</button>
    <section id="prefs" hidden class="glass" aria-label="陪伴设置">
      <header>沃雅妮莎 · 小天鹅<button id="close" aria-label="关闭">×</button></header>
      <div id="examples"></div>
      <label for="size">角色大小<output id="sizeText"></output></label>
      <input type="range" min="72" max="240" step="4" id="size">
      <label>播放动图<input type="checkbox" id="motion"></label>
      <label>状态标签<input type="checkbox" id="badgeToggle"></label>
      <label>空闲后休眠<select id="sleep"><option value="1">1 分钟</option><option value="5">5 分钟</option><option value="15">15 分钟</option><option value="30">30 分钟</option><option value="0">不休眠</option></select></label>
      <footer><button id="reset">恢复默认</button><button id="collapse">收起为小图标</button></footer>
    </section>
    <button class="glass" id="mini" title="收起为小图标" aria-label="收起为小图标">−</button>`;
  const $ = q => shadow.querySelector(q);
  const pet=$('#pet'), art=$('img'), badge=$('#badge'), say=$('#say'), mini=$('#mini');
  const panel=$('#prefs'),gear=$('#gear');
  const colors={idle:'#2ab598',thinking:'#ecab41',reply:'#5091f6',success:'#ff779b',error:'#e05855',sleep:'#8886ce'};
  let cfg={...Swan.defaults,...prefs}, state='idle', compact=!!prefs.compact, drag, lastTouch=Date.now(), line=0;
  let bubbleTimer,previewTimer,preview=null,interval,lastPhase='idle';
  let suppressClick=false, left=0, top=0;
  const clamp=(v,max)=>Math.max(0,Math.min(max,v));
  function posPanel(){
    if(panel.hidden)return;
    const w=panel.offsetWidth,h=panel.offsetHeight;
    const x=left>w+18?left-w-5:left+bounds().w+20;
    panel.style.left=clamp(x,innerWidth-w-18)-left+'px';
    panel.style.top=clamp(top+bounds().w-h,innerHeight-h-20)-top+'px';
  }
  function bounds(){
    const w=Math.min(compact?54:cfg.size,innerWidth-16,innerHeight-28);
    return {w,x:Math.max(1,innerWidth-w-16),y:Math.max(1,innerHeight-w-26)};
  }
  function move(x,y){
    const b=bounds();
    left=clamp(x,b.x); top=clamp(y,b.y);
    host.style.setProperty('--w',b.w+'px');
    host.style.setProperty('--sx',Math.round(left+8)+'px');
    host.style.setProperty('--sy',Math.round(top+8)+'px');
    posPanel();
    say.style.left=left>b.x/2?'auto':'0';
    say.style.right=left>b.x/2?'0':'auto';
    say.style.bottom=top<80?'auto':'100%';
    say.style.top=top<80?'105%':'auto';
  }
  function place(){
    const {x,y}=bounds(),pos=cfg.position;
    if(pos) move(x*pos.x,y*pos.y);
    else move(x-18,y-Math.min(224,y*.44));
  }
  function savePos(){
    const b=bounds();
    cfg.position={x:left/b.x,y:top/b.y};
    Swan.set({position:cfg.position});
  }
  function render(){

    const s=preview||state;
    host.dataset.state=s;
    const src=Swan.asset(s,cfg.motion&&!document.hidden&&!compact);
    if(art.getAttribute('src')!==src) art.src=src;
    badge.textContent=Swan.labels[s];
    badge.style.setProperty('--dot',colors[s]);
    badge.hidden=!cfg.badge||compact;
    mini.hidden=gear.hidden=compact;
    for (const b of $('#examples').children)b.setAttribute('aria-pressed',String(b.dataset.name===s));
    pet.setAttribute('aria-label',compact?'展开沃雅妮莎':'沃雅妮莎，'+Swan.labels[s]+'，点击互动');
    pet.title=compact?'点击展开':'点击互动，拖动换位置，方向键微调';
  }
  art.onerror=()=>{const fallback=Swan.asset(preview||state,false);if(art.getAttribute('src')!==fallback)art.src=fallback};
  function change(s){
    state=s;say.hidden=true;render();
  }
  function touch(){
    lastTouch=Date.now();
    if(state==='sleep')change('idle');
  }
  function talk(message){
    say.textContent=message;say.hidden=false;clearTimeout(bubbleTimer);
    bubbleTimer=setTimeout(()=>say.hidden=true,3100);
  }
  pet.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    touch();suppressClick=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left,top};
    pet.setPointerCapture(e.pointerId);
  });
  pet.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>4)suppressClick=true;
    if(suppressClick){say.hidden=true;move(drag.left+dx,drag.top+dy)}
  });
  function release(e){
    if(drag?.id!==e.pointerId)return;
    if(suppressClick)savePos();
    drag=null;
  }
  pet.addEventListener('lostpointercapture',release);
  pet.addEventListener('pointerup',release);
  pet.addEventListener('keydown',e=>{
    const delta={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
    if(!delta)return;
    e.preventDefault();e.stopPropagation();move(left+delta[0],top+delta[1]);savePos();
  });
  pet.addEventListener('click',e=>{
    if(suppressClick&&e.detail){suppressClick=false;return}
    touch();
    if(compact){compact=false;Swan.set({compact});place();render();return}
    const lines=['嘘，小天鹅也在听。','想聊点什么？我在呢。','给你留了一个前排座位。','今天的安可曲，唱给你听。'];
    const specific={thinking:'等一等，正在找回音。',reply:'听，答案唱到这里啦。',error:'这次没接上，再试一次吧。',success:'唱完啦，收下这颗心！'};
    talk(specific[state]||lines[line++%lines.length]);
  });
  mini.onclick=()=>{compact=true;panel.hidden=true;Swan.set({compact});say.hidden=true;place();render()};

  const inputs={size:$('#size'),motion:$('#motion'),badge:$('#badgeToggle'),sleep:$('#sleep')};
  function settings(){
    for(const [k,input] of Object.entries(inputs)){
      if(input.type==='checkbox')input.checked=cfg[k];
      else input.value=String(cfg[k]);
    }
    $('#sizeText').textContent=cfg.size+' px';
    place();render();
  }
  for(const [k,input] of Object.entries(inputs)){
    input.oninput=()=>{Swan.set({[k]:input.type==='checkbox'?input.checked:Number(input.value)});settings()};
  }
  for(const [name,label] of Object.entries(Swan.labels)){
    const b=document.createElement('button');
    b.dataset.name=name;b.textContent=label;
    b.onclick=()=>{
      preview=name;render();clearTimeout(previewTimer);
      previewTimer=setTimeout(()=>{preview=null;render()},4000);
    };
    $('#examples').append(b);
  }
  function toggle(open){panel.hidden=!open;say.hidden=true;posPanel()}
  gear.onclick=()=>toggle(panel.hidden);
  pet.addEventListener('contextmenu',e=>{e.preventDefault();toggle(panel.hidden)});
  $('#close').onclick=()=>toggle(false);
  $('#collapse').onclick=mini.onclick;
  $('#reset').onclick=()=>{compact=false;preview=null;Swan.set(Swan.defaults);settings()};
  window.addEventListener('resize',place,{signal});
  document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(host))toggle(false)},{signal,capture:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)},{signal});
  for(const ev of ['pointerdown','keydown','wheel','input'])document.addEventListener(ev,touch,{passive:true,capture:true,signal});
  let inflight=false;
  async function refresh(){
    if(inflight||signal.aborted||document.hidden)return;
    inflight=true;
    try{
      const res=await fetch('/dsh-vodyanitsa-swan/status.json',{cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(4000)])});
      if(!res.ok)throw Error('No status');
      const phase=(await res.json()).state;
      if(!Object.hasOwn(Swan.labels,phase)||signal.aborted)return;
      if(phase!==lastPhase){
        lastPhase=phase;lastTouch=Date.now();change(phase);
      }
    }catch{
      if(!signal.aborted&&lastPhase!=='idle'){lastPhase='idle';change('idle')}
    }finally{inflight=false}
    if(cfg.sleep && state==='idle' && Date.now()-lastTouch>=cfg.sleep*60000)change('sleep');
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){touch();refresh()}render()},{signal});
  settings();document.documentElement.append(host);
  refresh();interval=setInterval(refresh,800);
  return ()=>{
    controls.abort();clearInterval(interval);clearTimeout(bubbleTimer);clearTimeout(previewTimer);
    host.remove();
  };
}

