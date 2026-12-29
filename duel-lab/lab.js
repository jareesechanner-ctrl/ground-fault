(()=>{
const $=q=>document.querySelector(q),T=THREE,pi=Math.PI;
const tint={Earth:'#ffb83f',Water:'#51b6ff',Air:'#8fffe8',Fire:'#ff5939'},team=['#65f2cd','#ff8477'];
const settings={battle:['Match','1v1','1v2','1v3','1v4','2v3','4v4'],floor:['Terrain','Court','Gate','Pillars'],skill:['Squad skill','Veteran','Trained','Rookie'],element:['Your lead','Earth','Water','Fire','Air'],enemy:['Rival lead','Fire','Air','Water','Earth']};
const help={Counter:'Draw an attack, defend and strike during recovery.',Pressure:'Close the gap and keep attacking while you have stamina.',Contain:'Stay outside striking distance and punish anyone who closes in.',Breakout:'Tap open ground to retreat there. Fighters stop attacking.',Collapse:'Concentrate attacks on the weakest rival.',Peel:'Attack the opponent closest to a wounded teammate.','Back to back':'Regroup in pairs to limit exposed angles.'};
let directional=true,seed=91,game,frames,playing=false,cursor=0,rate=1,order='Counter',selected=0,zoom=false,last=0,acc=0,review=false;
for(const [id,[name,...values]] of Object.entries(settings)){
  $('nav').insertAdjacentHTML('beforeend','<label>'+name+'<select id="'+id+'">'+values.map(v=>'<option>'+v+'</option>').join('')+'</select></label>');
  $('#'+id).onchange=reset
}
for(const key of Object.keys(help)){
  const b=document.createElement('button');b.textContent=key;$('#orders').append(b);
  b.onclick=()=>{if(review||game.result)return;order=game.order=key;game.point=null;save(true);draw()}
}
// Canvas path for WebViews without GPU support. Project the same articulated
// meshes, cull back faces, and draw static floor tiles before moving bodies.
function software(canvas){
 const c=canvas.getContext('2d'),v=new T.Vector3(),matrix=new T.Matrix4(),vp=new T.Matrix4(),color=new T.Color();
 let width,height,ratio=1;
 const palette=new Map();
 function shade(mat,light){
   const band=Math.round(light*12),key=mat.id*100+band;
   if(!palette.has(key))palette.set(key,color.copy(mat.color).multiplyScalar(band/12).convertLinearToSRGB().getStyle());
   return palette.get(key)
 }
 return {
  setPixelRatio(d){ratio=d},
  setSize(w,h){width=w;height=h;canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0)},
  render(root,cam){
   root.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   c.fillStyle='#0b1523';c.fillRect(0,0,width,height);
   const faces=[];
   root.traverseVisible(o=>{
    if(!o.isMesh)return;
    const g=o.geometry,idx=g.index.array,pts=[],pos=g.attributes.position;
    matrix.multiplyMatrices(vp,o.matrixWorld);
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(matrix);
      pts.push([(1+v.x)*width/2,(1-v.y)*height/2,v.z])
    }
    const ground=o.parent===arena&&o.position.y<.02;
    for(let i=0;i<idx.length;i+=3){
      const a=pts[idx[i]],b=pts[idx[i+1]],d=pts[idx[i+2]];
      const cross=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
      if(cross>=-.02)continue;
      v.fromBufferAttribute(g.attributes.normal,idx[i]).transformDirection(o.matrixWorld);
      const fill=shade(o.material,.75+Math.max(0,-v.x*.39+v.y*.8+v.z*.42));
      faces.push({a,b,d,fill,z:ground?10-o.position.y:o.material.transparent?6:(a[2]+b[2]+d[2])/3})
    }
   });
   faces.sort((a,b)=>b.z-a.z);
   c.lineWidth=.6;
   for(const {a,b,d,fill} of faces){
     c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath();
     c.fillStyle=c.strokeStyle=fill;c.fill();c.stroke()
   }
  }
 }
}
const canvas=$('#scene'),gl=canvas.getContext("webgl2",{antialias:true})?new T.WebGLRenderer({canvas,antialias:true}):software(canvas),world=new T.Scene(),camera=new T.OrthographicCamera(-8,8,6,-6,.1,100);
gl.setPixelRatio(Math.min(devicePixelRatio,1.65));gl.outputEncoding=T.sRGBEncoding;
world.background=new T.Color(0x0b1523);
world.add(new T.HemisphereLight(0xe1f4ff,0x8891bb,1.18));
const sun=new T.DirectionalLight(0xffe4be,1.32);sun.position.set(-5,10,4);world.add(sun);
const rim=new T.DirectionalLight(0x8bcaff,1.05);rim.position.set(4,3,-6);world.add(rim);
const geo=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,10,7),tube=new T.CylinderGeometry(.48,.55,1,8),mats={};
function mesh(parent,col,x,y,z,w,h,d,g=geo){
  const mat=mats[col]??=new T.MeshStandardMaterial({color:new T.Color(col).convertSRGBToLinear(),roughness:.86,flatShading:true});
  const m=new T.Mesh(g,mat);parent.add(m);m.scale.set(w,h,d);m.position.set(x,y,z);return m
}
const group=(p)=>{const g=new T.Group();p.add(g);return g};
const arena=group(world);
mesh(arena,'#152134',0,-.42,0,14.2,.7,11.6);
for(let x=-7;x<7;x++)for(let y=-6;y<6;y++){
  mesh(arena,['#324459','#34465b','#37485c','#35475a'][Math.abs(x*7+y*17+x*y)%4],x+.5,-.08,y+.5,.988,.145,.988)
}
for(const i of [-1,1]){
  mesh(arena,'#95aaba',0,0,i*5.3,13.25,.015,.038);
  mesh(arena,i<0?team[0]:team[1],i*6.6,0,0,.05,.015,10.6);
  for(let n=-6;n<=6;n++)mesh(arena,'#90a4b9',n,0,i*5.17,.022,.012,.22);
  for(const j of [-1,1]){
    mesh(arena,'#192639',i*6.84,.32,j*5.55,.45,.68,.45);
    mesh(arena,'#ffd587',i*6.84,.68,j*5.55,.36,.09,.36)
  }
}
for(const r of [1.04,3.96,4.09]){
  const ring=mesh(arena,'#728799',0,0,0,1,1,1,new T.RingGeometry(r,r+.033,96));ring.rotation.x=-pi/2
}
for(let j=-5;j<=5;j++)mesh(arena,'#728799',0,.002,j,.027,.01,.45);
const obstacles=Array.from({length:12},()=>{
 const root=group(world);mesh(root,'#152433',0,.46,0,1,.92,1);mesh(root,'#667c90',0,.96,0,1,.1,1);
 mesh(root,'#293f55',0,1.02,0,.91,.06,.91);mesh(root,'#ffbc54',0,.85,0,1.015,.05,1.015);return root
});
const models=[];
const shade=new T.MeshBasicMaterial({color:0x040b16,transparent:true,opacity:.42,depthWrite:false});
const shadows=Array.from({length:8},()=>{
 const m=new T.Mesh(new T.CircleGeometry(.48,24),shade);world.add(m);m.rotation.x=-pi/2;return m
});
function body(el){
  const root=group(world),coat=tint[el],cloth={Fire:'#862d2f',Earth:'#865020',Air:'#d6edea',Water:'#1d568d'}[el],ink='#111b2c',skin={Fire:'#cf8458',Water:'#955239',Air:'#ba7650',Earth:'#75432f'}[el];
  const torso=group(root),head=group(torso);head.position.y=.63;
  mesh(torso,cloth,0,.25,0,.54,.57,.36,tube);
  mesh(torso,coat,0,.44,0,.57,.17,.36,tube);
  mesh(torso,ink,0,.07,0,.51,.13,.36,tube);
  mesh(torso,coat,.06,.3,.172,.073,.52,.04).rotation.z=-.46;
  mesh(torso,coat,.135,-.09,.16,.09,.33,.055).rotation.z=.32;
  mesh(head,skin,0,.06,.02,.345,.39,.34,sphere);
  mesh(head,ink,0,.158,-.025,.395,.29,.39,sphere);
  mesh(head,coat,0,.122,0,.398,.052,.403,tube);
  if(el==='Air'||el==='Water')mesh(head,ink,0,.283,-.09,.18,.17,.19,sphere);
  if(el==='Earth')mesh(head,coat,0,.205,0,.59,.125,.59,new T.CylinderGeometry(.13,.49,1,12));
  if(el==='Fire')for(let i=-1;i<=1;i++)mesh(head,'#ff9d25',i*.092,.3,-.02,.125,.25,.17,tube).rotation.x=-.48;
  for(const i of [-1,1])mesh(head,ink,i*.076,.066,.176,.063,.028,.029);
  const limbs=[-1,1].map(i=>{
    const arm=group(torso),fore=group(arm),leg=group(root),shin=group(leg);
    arm.position.set(i*.265,.414,0);fore.position.y=-.326;
    mesh(arm,cloth,0,-.127,0,.217,.365,.22,tube);
    mesh(fore,skin,0,-.137,0,.148,.29,.15,tube);
    mesh(fore,coat,0,-.221,0,.17,.162,.17,tube);
    mesh(fore,ink,0,-.34,.02,.18,.18,.2,sphere);
    leg.position.set(i*.144,0,0);shin.position.y=-.39;
    mesh(leg,ink,0,-.195,0,.245,.43,.257,tube);mesh(shin,cloth,0,-.184,0,.17,.37,.18,tube);
    mesh(shin,ink,0,-.355,.057,.192,.16,.31);
    return {i,arm,fore,leg,shin}
  });
  return {el,root,animate(u,t){
    const k=u.pose,p=Math.min(1,Math.max(0,(t-(u.start||0))/(u.until-u.start||1)));
    const blow=k==='Strike'||k==='Kick',extension=blow?Math.cos(pi*p/2):0;
    const guard=k==='Guard',coil=k==='Coil'||k==='Probe'||k==='Riposte',hurt=k==='Reel'||k==='Stagger';
    const step=u.dir!=null&&['Step','Reset','Read'].includes(k)?Math.sin(u.walk):0;
    root.position.set(u.x,u.hp?.74+.03*Math.abs(step)-(coil?.1:0):.18,u.y);
    root.rotation.set(0,pi/2-u.h,u.hp?0:pi*.5,'YXZ');
    torso.rotation.set(hurt?-.43*(1-p):k==='Kick'?-.4*extension:coil?.28:.1+.23*extension,coil?-.61:.28+extension*.74,k==='Evade'?-.61:0);
    for(const {i,arm,fore,leg,shin} of limbs){
      const forming=u.form&&(u.form.lane==='Top'||(u.form.lane==='Left'?i===-1:i===1));
      const punch=i===1&&k==='Strike'?extension:0,kick=i===1&&k==='Kick'?extension:0;
      arm.rotation.set(forming?(u.form.lane==='Top'?-2.57:-1.18):guard?-1.22:k==='Cast'?-1.65:coil&&i===1?.16:-.73-.84*punch+.22*step*i,.1*i,i*(guard?-.16:.27));
      fore.rotation.x=forming?-.82:guard?-1.71:-1.53*(1-punch);
      leg.rotation.set(-.36-i*(.34+.44*step)-kick*1.14,0,i*.31);shin.rotation.x=.53-.48*kick+.18*step*i
    }
  }}
}
const hud=$('#hud'),ctx=hud.getContext('2d'),stage=$('#stage');
let W,H,px;
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;gl.setSize(W,H,false);
 const d=Math.min(devicePixelRatio,2);hud.width=W*d;hud.height=H*d;ctx.setTransform(d,0,0,d,0,0);
}
function xy(x,y,h=0){
  const p=new T.Vector3(x,h,y).project(camera);return [(p.x+1)*W/2,(1-p.y)*H/2]
}
function arc(u,r,start,end,col,w){
  ctx.beginPath();
  for(let i=0;i<=40;i++){
    const h=start+(end-start)*i/40;ctx.lineTo(...xy(u.x+r*Math.cos(h),u.y+r*Math.sin(h),.02))
  }
  ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
}
function draw(){
 const f=frames[cursor],hero=f.units[selected],t=f.time;
 const duel=f.units.length===2;
 const [a,b]=f.units;
 const spread=duel?Math.max(0,...f.shots.map(q=>.72*Math.sin(pi*Math.min(1,q.d/q.reach)))):0;
 const span=spread+(zoom?Math.max(5.4,4.6*W/H):duel?Math.max(7.5,Math.abs(a.x-b.x)+3.4,(Math.abs(a.y-b.y)*.8+5.9)*W/H):Math.max(14.8,11.5*W/H));
 const cx=zoom?hero.x:duel?(a.x+b.x)/2:0,cy=zoom?hero.y:duel?(a.y+b.y)/2:0;
 px=W/span;
 Object.assign(camera,{left:-span/2,right:span/2,top:H/px/2,bottom:-H/px/2});
 camera.position.set(cx,zoom?7:14,cy+10);camera.lookAt(cx,zoom?.78:.35,cy);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 obstacles.forEach((m,i)=>{const w=f.walls[i];m.visible=!!w;if(w){m.scale.set(w.w,w.end===Infinity?1:1.18,w.h);m.position.set(w.x,0,w.y)}});
 for(const m of shadows)m.visible=false;
 for(const m of models)if(m)m.root.visible=false;
 for(const u of f.units){
   const shadow=shadows[u.id];shadow.visible=true;shadow.position.set(u.x+.08,.015,u.y-.07);
   const i=Object.keys(tint).indexOf(u.el)*2+u.side;
   const model=models[i]??=body(u.el);model.root.visible=true;model.animate(u,t)
 }
 gl.render(world,camera);ctx.clearRect(0,0,W,H);
 if(f.point)arc(f.point,.35,0,pi*2,team[0],3);
 for(const u of f.units)if(u.hp){
   const c=team[u.side];
   arc(u,.55,0,2*pi,c+'99',1.6);
   arc(u,.56,u.h-1.13,u.h+1.13,c,3);
   if(u.id===selected){
     arc(u,.68,u.h+2.22,u.h+2*pi-2.22,'#ff785e',3);
     for(const i of [-1,1])arc(u,.68,u.h+1.15*i,u.h+2.2*i,'#ffc665',2)
   }
   if(u.attack)arc(u,u.attack.reach,u.h-.64,u.h+.64,'#ffce69',3);
 }
 function light(x,y,r,c){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'#ffffff');g.addColorStop(.22,c);g.addColorStop(1,c+'00');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill()
 }
 if(f.manual&&f.units[0].hp&&!f.units[0].form){
   const lead=f.units[0],side=['Left','Top','Right'].indexOf(lead.lane)-1;
   const [x,y]=xy(lead.x+.42*Math.cos(lead.h+side*pi/2),lead.y+.42*Math.sin(lead.h+side*pi/2),side?1.2:1.72);
   light(x,y,px*(lead.parry>t?.41:.21),tint[lead.el])
 }
 for(const u of f.units)if(u.hp&&u.form){
   const n=['Left','Top','Right'].indexOf(u.form.lane)-1;
   const [x,y]=xy(u.x+Math.cos(u.h+n*pi/2)*.54,u.y+Math.sin(u.h+n*pi/2)*.54,n?1.18:1.85);
   light(x,y,px*(.43+.1*Math.sin(t*21)),tint[u.el]);
   arc(u,.87,u.h-1.2,u.h-1.2+2.4*(t-u.start)/(u.until-u.start),tint[u.el],4)
 }
 for(const q of f.shots){
   const c=tint[q.el],h=q.h;
   const [x,y]=xy(q.x,q.y,.88);
   if(q.el==='Earth'){
     ctx.save();ctx.translate(x,y);ctx.rotate(t*8);ctx.fillStyle='#ae6f37';ctx.strokeStyle=c;ctx.lineWidth=3;
     ctx.beginPath();for(let j=0;j<6;j++)ctx.lineTo(px*.28*Math.cos(j*pi/3),px*.23*Math.sin(j*pi/3));
     ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
   }else{
     for(let j=8;j>=0;j--){
       const d=-j*.092;
       ctx.globalAlpha=1-j/10;
       ctx.beginPath();
       for(let i=-8;i<=8;i++){
        const l=i/8*q.r,fw=d-l*l+.03*Math.sin(i+t*33);
        ctx.lineTo(...xy(q.x+Math.cos(h)*fw-Math.sin(h)*l,q.y+Math.sin(h)*fw+Math.cos(h)*l,.88))
       }
       ctx.lineWidth=Math.max(2,px*.1);ctx.strokeStyle=j===0?'#fff':c;ctx.stroke()
     }
     ctx.globalAlpha=1;light(x,y,.42*px,c)
   }
 }
 for(const e of f.fx){
   const p=(t-e.t)*2,[x,y]=xy(e.tx,e.ty,.8),c=tint[e.el];
   ctx.globalAlpha=1-p;ctx.strokeStyle=c;ctx.lineWidth=3;
   if(e.k==='parry'||e.k==='spray'){light(x,y,px*(.6+p),e.k==='parry'?'#fff4c1':c);arc(e,.26+p,0,pi*2,c,3)}
   else if(e.k==='burst'){arc(e,2.5*p,0,2*pi,c,6);arc(e,2*p,0,2*pi,'#ffcf72',2)}
   else if(e.k==='gust'){ctx.beginPath();ctx.moveTo(...xy(e.x,e.y,.6));ctx.lineTo(x,y);ctx.stroke()}
   else for(let j=0;j<9;j++){
     const a=2*pi*j/9;ctx.beginPath();ctx.moveTo(x+px*p*Math.cos(a),y+px*p*Math.sin(a));ctx.lineTo(x+px*(p+.21)*Math.cos(a),y+px*(p+.21)*Math.sin(a));ctx.strokeStyle=e.k==='block'?'#efffff':c;ctx.stroke()
   }
   ctx.globalAlpha=1
 }
 const tags=[];
 for(const u of f.units.filter(o=>o.hp).sort((a,b)=>a.y-b.y)){
    const [x,y]=xy(u.x,u.y,1.88);
    if(x<0||x>W||y>H)continue;
    const big=W>570||zoom,w=big?78:46;
    let v=Math.max(50,y-12);
    const base=v;
    const overlap=k=>tags.some(o=>Math.abs(x-o.x)<w&&Math.abs(k-o.v)<22)||f.units.some(o=>{
      const [i,j]=xy(o.x,o.y,.93);return o.hp&&Math.abs(x-i)<w/2+px*.27&&Math.abs(k-j)<px*.58+7
    });
    for(let i=1;i<16&&overlap(v);i++)v=i%2&&base-22*(i+1)/2>47?base-22*(i+1)/2:base+22*Math.ceil(i/2);
    if(v>H-35)continue;
    if(Math.abs(base-v)>10){
      ctx.beginPath();ctx.moveTo(x,v);ctx.lineTo(x,y);ctx.strokeStyle=team[u.side]+'77';ctx.lineWidth=1;ctx.stroke()
    }
    tags.push({x,v});
    ctx.fillStyle='#081321ed';ctx.fillRect(x-w/2,v-12,w,19);
    ctx.font='bold '+(big?11:10)+'px system-ui';ctx.textAlign='center';ctx.fillStyle=team[u.side];
    ctx.fillText(u.form?u.form.lane:big?u.el+' · '+(u.attack?'Windup':u.role):u.el,x,v,w-4);
    ctx.fillRect(x-w/2,v+4,w*u.hp/100,3)
 }
 const alive=i=>f.units.filter(o=>o.hp&&o.side===i).length;
 $('#score').innerHTML='<span style="color:'+team[0]+'">YOU '+alive(0)+'</span> / <span style="color:'+team[1]+'">'+alive(1)+' RIVALS</span>';
 $('#clock').textContent=(review?'Replay · ':'')+t.toFixed(1)+'s';
 const lead=f.units[0],inbound=f.shots.filter(q=>q.owner!==0&&Math.cos(q.h)*(lead.x-q.x)+Math.sin(q.h)*(lead.y-q.y)>0).sort((a,b)=>Math.hypot(a.x-lead.x,a.y-lead.y)-Math.hypot(b.x-lead.x,b.y-lead.y))[0];
 const incoming=inbound||f.units.find(o=>o.form?.target===0)?.form;
 $('#hands').hidden=!directional;
 $('#guide').hidden=!directional;
 $('#mode').textContent=directional?'Use classic':'Use directional';
 $('#incoming').textContent=!directional?'Classic squad simulation. ':!lead.hp?'Lead down':(f.manual?'Guard · '+lead.lane:'Auto guard')+'  /  '+(lead.form?'Shaping '+lead.form.lane:lead.exposed>t?'Exposed':incoming?'Incoming '+incoming.lane:lead.magic>t?'Cast in '+(lead.magic-t).toFixed(1)+'s':'Cast ready');
 for(const b of $('#hands').children){
   const k=b.textContent;
   b.classList.toggle('active',f.manual?lead.lane===k:k==='Auto');
   b.classList.toggle('warn',incoming?.lane===k);
   b.disabled=!!f.result||review||!lead.hp||k==='Cast'&&(lead.magic>t||lead.energy<20)
 }
 $('#toast').textContent=f.result||(incoming&&lead.hp?'Incoming · '+incoming.lane:null)||f.events[0]?.text||'Tap a fighter to inspect • bright arc faces forward';
 $('#title').textContent=hero.el+' · '+(hero.hp?hero.pose:'Down');
 $('#title').style.color=team[hero.side];
 $('#bars').innerHTML=['Health','Stamina','Balance','Composure'].map((label,i)=>{
   const n=Math.max(0,Math.round(hero[['hp','energy','balance','calm'][i]]));
   return '<div style="display:flex;justify-content:space-between">'+label+'<b>'+n+'</b></div><div class="bar"><div style="width:'+n+'%;background:'+['#65f2cd','#7abfff','#ffbd64','#ba9ffb'][i]+'"></div></div>'
 }).join('');
 $('#new').textContent='New seed · '+seed;
 $('#info').textContent=hero.hp?(hero.side?'Rival':'Squad')+' · '+hero.role+' · '+(hero.magic>t?'Bend in '+Math.ceil(hero.magic-t)+'s':'Bend ready'):'Out of the fight';
 $('#feed').innerHTML=f.events.map(e=>'<p><span style="color:'+team[e.side]+'">'+e.time.toFixed(1)+'</span>'+e.text+'</p>').join('')||'<p>Watch for the gold attack arc. A red arc marks the selected fighter’s blind side.</p>';
 $('#play').textContent=playing?'Pause':review?'Review':game.result?'Again':t?'Resume':'Start';
 $('#seek').max=frames.length-1;$('#seek').value=cursor;$('#replay').disabled=frames.length<2;
 $('#help').textContent=review?'Reviewing recorded actions. Seek to the end to return to live orders.':help[f.order];
 for(const b of $('#orders').children){
   b.disabled=review||!!game.result||($('#battle').value[0]==='1'&&['Peel','Back to back','Collapse'].includes(b.textContent));
   b.classList.toggle('active',b.textContent===f.order)
 }
}
function save(replace=false){
 const {units,walls,fx,events,time,result,order,point,shots,manual}=game;
 frames[replace?frames.length-1:frames.length]={manual,shots:shots.map(q=>({...q})),units:units.map(o=>({...o})),walls:walls.slice(),fx:fx.slice(),events:events.slice(),time,result,order,point};
 cursor=frames.length-1
}
function reset(){
 if($('#battle').value[0]==='1'&&['Peel','Back to back','Collapse'].includes(order))order='Counter';
 game=sparring({directional,seed,...Object.fromEntries(Object.keys(settings).map(k=>[k,$('#'+k).value])),order});
 frames=[];playing=review=false;acc=selected=0;save();draw()
}
$('#mode').onclick=()=>{directional=!directional;reset()};
for(const b of $('#hands').children)b.onclick=()=>{
 if(review||game.result)return;
 if(!game.input(b.textContent)){
   $('#incoming').textContent='Recovering or blocked · try again';return
 }
 save(true);draw()
};
function play(){if(!review&&game.result)reset();playing=!playing;draw()}
$('#new').onclick=()=>{seed=Math.floor(Math.random()*100000);reset()};
$('#play').onclick=play;$('#reset').onclick=reset;
$('#replay').onclick=()=>{cursor=0;review=playing=true;draw()};
$('#seek').oninput=e=>{playing=false;cursor=+e.target.value;review=cursor<frames.length-1;draw()};
$('#speed').onclick=e=>{rate=rate===1?.5:rate===.5?.25:1;e.target.textContent=rate+'×'};
$('#focus').onclick=e=>{zoom=!zoom;e.target.textContent=zoom?'Wide view':'Close view';draw()};
hud.onclick=e=>{
 const rect=hud.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 const near=frames[cursor].units.map(o=>{const [a,b]=xy(o.x,o.y,.76);return {id:o.id,d:Math.hypot(a-x,b-y)}}).sort((a,b)=>a.d-b.d)[0];
 if(near.d<Math.max(18,.66*px))selected=near.id;
 else if(!review&&!game.result&&order==='Breakout'){
   const ray=new T.Raycaster();ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},camera);
   const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
   if(Math.abs(p.x)<6.2&&Math.abs(p.z)<4.9&&!game.walls.some(w=>Math.abs(w.x-p.x)<w.w/2+.39&&Math.abs(w.y-p.z)<w.h/2+.39)){
     game.point={x:p.x,y:p.z};save(true)
   }
 }
 draw()
};
window.addEventListener('resize',()=>{resize();draw()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){playing=false;draw()}});
function loop(now){
 const elapsed=Math.min(150,now-last);last=now;
 if(playing){
   acc+=elapsed*rate;
   if(acc>=25){
     while(acc>=25&&playing){
       acc-=25;
       if(review){if(++cursor>=frames.length-1)review=playing=false}
       else{game.step();save();if(game.fx.some(e=>e.k==='parry'&&e.t===game.time))acc=-85;if(game.result)playing=false}
     }
     draw()
   }
 }
 requestAnimationFrame(loop)
}
resize();reset();requestAnimationFrame(loop)
})();
