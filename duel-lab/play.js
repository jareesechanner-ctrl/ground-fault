(()=>{
const $=q=>document.querySelector(q),stage=court($('#world'),$('#ink'));
const keys=new Set(),bindings={KeyF:'s1',KeyV:'s2',KeyL:'bolt',KeyJ:'throw',KeyK:'counter',KeyU:'light',KeyI:'heavy',KeyE:'feint',KeyO:'feint',Space:'dash'};
const two={Digit8:'s1',Digit9:'s2',Digit7:'bolt',Digit1:'throw',Digit2:'counter',Digit4:'light',Digit5:'heavy',Digit6:'feint',ShiftRight:'dash',ShiftLeft:'dash'};
let touchGuard=false;const touch=[0,0],stick=$('#stick');
let G,run=false,debug=false,sound,heard=0,freezeUntil=0,speed=1,acc=0,last=0,drawn=0,frames=0,clock=0,measured=0,seed=415;
const palette=['#47c5ff','#ff7957','#65ffd5','#ffc14d'];
for(const i of [0,1]){
 const select=$('#role'+i);
 for(const role of Object.keys(Roster.roles))select.add(new Option(role,role));
 select.selectedIndex=i;
 const group=document.createElement('div');group.id='moves'+i;
 for(let j=0;j<2;j++){
  const b=document.createElement('button');b.id='move'+i+j;
  b.innerHTML='<kbd></kbd><span></span><em></em>';
  b.onpointerdown=e=>{e.preventDefault();action(i,'s'+(j+1))};
  b.onclick=e=>{if(e.detail===0)action(i,'s'+(j+1))};
  group.append(b)
 }
 $('#kits').append(group)
}
function write(q,value){const node=$(q);if(node.textContent!==String(value))node.textContent=value}
function audio(kind){Currents.sfx(sound,kind,G.impactHeavy||kind==='counter')}
function unlock(){try{sound??=new (window.AudioContext||window.webkitAudioContext)();sound.resume()}catch{}}
function project(){
 if(G.impactSeq!==heard){heard=G.impactSeq;audio(G.impactKind)}
 stage.draw(G,G.poses,debug);
 for(const o of G.units){
  $('#hp'+o.id).style.width=(100*o.hp/o.kit.hp)+'%';$('#st'+o.id).style.width=o.st+'%';
  for(const k of ['grit','chi'])$('#'+k+o.id).style.width=(k==='grit'?100*o.grit/o.kit.guard:o.chi)+'%';
  o.cd.forEach((n,j)=>{
   const id='#move'+o.id+j;
   write(id+' em',n?(n/60).toFixed(1)+'s':o.chi<28?'28 χ':'');
   $(id).classList.toggle('spent',n>0||o.chi<28)
  });
  write('#stat'+o.id,(o.id===0?'P1':G.mode===0?'CPU':'P2')+'  '+o.hp);
 }
 write('#clock',Math.max(0,Math.ceil((3600-G.t)/60)));
 write('#event',run&&G.t<G.expires?G.msg:'');
 write('#result',G.result||(!run&&G.t?'Paused':''));
 $('#modal').hidden=run;
 const state=G.result?'Again':run?'Pause':G.t?'Resume':'Start';write('#pause',state);write('#start',state);
 if(!run&&!G.t)$('#start').textContent=G.mode===2?'Watch duel':'Start duel';
}
function reset(start=false){
 G=match($('#players').selectedIndex,[$('#first'),$('#second')].map(n=>Forms.indexOf(n.value)),seed,[$('#role0').value,$('#role1').value]);
 run=start;acc=0;heard=0;freezeUntil=0;clear();
 for(const o of G.units){
  const moves=$('#moves'+o.id);
  moves.style.setProperty('--c',palette[o.el]);
  moves.title=o.kit.description;
  o.kit.kits[o.el].forEach((name,j)=>{
   const id='#move'+o.id+j;
   $(id).disabled=G.mode===2||G.mode===0&&o.id===1;
   write(id+' kbd',$(id).disabled?'S'+(j+1):(o.id?['8','9']:['F','V'])[j]);
   write(id+' span',name)
  });
  const node=$('#p'+o.id);node.style.setProperty('--c',palette[o.el]);
  node.innerHTML='<b style="color:var(--c)">'+Forms[o.el]+'</b><span id="stat'+o.id+'"></span><div class="meter"><i id="hp'+o.id+'"></i></div><div class="resources">'+[['st','STA'],['grit','GUARD'],['chi','CHI']].map(([id,k])=>'<div><small>'+k+'</small><div class="meter '+id+'"><i id="'+id+o.id+'"></i></div></div>').join('')+'</div>'
 }
 const el=G.units[0].el;
 $('#badge').textContent=G.units[0].kit.description.toUpperCase();
 $('#tip').textContent=G.mode===1?'P2 uses arrows, Shift and 1–9.':G.mode===2?'Both fighters are CPU controlled.':'Forward + Bend or Step + Strike · '+Currents.moves[el];
 project()
}
function clear(){keys.clear();touchGuard=false;touch.fill(0);stick.firstElementChild.style.transform='none'}
function toggle(){unlock();
 if(G.result){reset(true);return}
 run=!run;clear();acc=0;project()
}
function action(id,k){
 if(G.mode===2||id===1&&G.mode!==1||G.result||!run&&G.t)return;
 if(!run)toggle();
 G.order(id,k)
}
$('#start').onclick=$('#pause').onclick=toggle;
$('#restart').onclick=()=>reset(true);
$('#speed').onclick=e=>{speed=speed===1?.5:speed===.5?.25:1;e.target.textContent=speed+'×'};
$('#guide').onclick=()=>{if(run)toggle();$('dialog').showModal()};
$('#close').onclick=()=>$('dialog').close();
function toggleDebug(){debug=!debug;$('#training').setAttribute('aria-pressed',debug);$('#fps').hidden=!debug;project()}
$('#training').onclick=toggleDebug;
for(const el of document.querySelectorAll('select'))el.onchange=()=>{el.blur();reset()};
window.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('dialog').open||e.target.tagName==='SELECT')return;
 const k=e.code.replace('Numpad','Digit');if(k==='KeyH'){e.preventDefault();if(!e.repeat)toggleDebug();return}
 if(!['KeyA','KeyS','KeyD','KeyW','KeyR','Enter','KeyG','Digit3'].includes(k)&&!k.startsWith('Arrow')&&!(k in bindings)&&!(k in two))return;
 e.preventDefault();if(e.repeat)return;
 if(k==='KeyR'){reset(true);return}
 if(k==='Enter'){toggle();return}
 if(!run&&!G.t)toggle();
 keys.add(k);
 if(k in bindings)action(0,bindings[k]);
 if(k in two)action(1,two[k])
};
window.onkeyup=e=>keys.delete(e.code.replace('Numpad','Digit'));
window.onblur=()=>{clear();if(run)toggle()};
$('#ink').oncontextmenu=e=>e.preventDefault();
$('#ink').onpointerdown=e=>{if(e.pointerType==='mouse'&&(e.button===0||e.button===2)){e.preventDefault();action(0,e.button===0?'light':'heavy')}};
let pointer=null;
function drag(e){
 if(e.pointerId!==pointer)return;
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,mag=Math.max(r.width*.31,Math.hypot(x,z));
 touch[0]=x/mag;touch[1]=z/mag;
 stick.firstElementChild.style.transform='translate('+touch[0]*r.width*.302+'px,'+touch[1]*r.width*.302+'px)'
}
stick.onpointerdown=e=>{if(!run&&!G.t)toggle();pointer=e.pointerId;stick.setPointerCapture(pointer);drag(e)};
stick.onpointermove=drag;
stick.onlostpointercapture=()=>{pointer=null;touch.fill(0);stick.firstElementChild.style.transform='none'};
for(const b of document.querySelectorAll('[data-cmd]'))b.onpointerdown=e=>{e.preventDefault();const k=b.dataset.cmd;action(0,k)};
const gb=$('#guardTouch');gb.onpointerdown=e=>{e.preventDefault();if(!run&&!G.t)toggle();touchGuard=true;gb.setPointerCapture(e.pointerId)};gb.onlostpointercapture=gb.onpointerup=()=>touchGuard=false;
function fixed(){
 const [a,b]=G.units;
 if(G.mode!==2)G.guard(0,keys.has('KeyG')||touchGuard);if(G.mode===1)G.guard(1,keys.has('Digit3'));
 if(G.mode!==2){a.dx=touch[0]+keys.has('KeyD')-keys.has('KeyA');a.dz=touch[1]+keys.has('KeyS')-keys.has('KeyW')}
 if(G.mode===1){b.dx=keys.has('ArrowRight')-keys.has('ArrowLeft');b.dz=keys.has('ArrowDown')-keys.has('ArrowUp')}
 const tick=G.t;G.step();if(tick!==G.t)for(const cue of G.cues)Currents.sfx(sound,cue.kind,cue.heavy);if(G.result)run=false
}
const interval=1000/60;
let simTime=0,paintTime=0;
function loop(now){
 const s0=performance.now();
 const delta=Math.min(120,now-last);last=now;
 if(run){
  if(now>=freezeUntil){if(freezeUntil){G.hitstop=0;freezeUntil=0;acc=0}else acc+=delta*speed;
   while(acc+.00001>=interval&&run){acc-=interval;const before=G.impactSeq;fixed();if(G.impactSeq!==before){freezeUntil=now+G.impactMs;acc=0;break}}}
  simTime+=performance.now()-s0;
  if(now-drawn>=interval-.6||!run){
   // Cap rendering on high-refresh displays without skipping simulation.
   drawn=now-Math.max(0,Math.min(interval*.48,now-drawn-interval));
   const p0=performance.now();project();paintTime+=performance.now()-p0;frames++
  }
 }
 if(now-clock>=1000){
   measured=Math.round(frames*1000/(now-clock));clock=now;const avg=Math.round((simTime+paintTime)/Math.max(1,frames));simTime=paintTime=frames=0;
   $('#fps').textContent=stage.backend+' · '+measured+' FPS · '+G.t+'f · '+avg+'ms'
 }
 requestAnimationFrame(loop)
}
window.onresize=()=>{stage.resize();project()};
reset();requestAnimationFrame(loop)
})();
