(()=>{
const $=q=>document.querySelector(q),T=THREE,pi=Math.PI;
const tint={Earth:'#ffb83f',Water:'#51b6ff',Air:'#8fffe8',Fire:'#ff5939'},team=['#65f2cd','#ff8477'];
const settings={battle:['Match','4v4','1v1','1v2','1v3','1v4','2v3'],floor:['Terrain','Court','Gate','Pillars'],skill:['Squad skill','Veteran','Trained','Rookie'],element:['Your lead','Earth','Water','Fire','Air'],style:['Your style','Brawler','Zoner','Rushdown','Evader'],enemy:['Rival lead','Fire','Air','Water','Earth'],rivalStyle:['Rival style','Rushdown','Zoner','Brawler','Evader']};
const help={Relay:'Water and Earth draw a response. A gold line marks the teammate who can follow up. Keep an approach lane clear.',Counter:'Draw an attack, defend and strike during recovery.',Pressure:'Close the gap and keep attacking while you have stamina.',Contain:'Stay outside striking distance and punish anyone who closes in.',Breakout:'Tap open ground to retreat there. Fighters stop attacking.',Collapse:'Concentrate attacks on the weakest rival.',Peel:'Attack the opponent closest to a wounded teammate.','Back to back':'Regroup in pairs to limit exposed angles.'};
let seed=91,game,frames,playing=false,cursor=0,rate=1,order='Relay',selected=0,zoom=false,last=0,acc=0,review=false,debug=false,heard=0,sound,freezeUntil=0;
for(const [id,[name,...values]] of Object.entries(settings)){
  $('nav').insertAdjacentHTML('beforeend','<label>'+name+'<select id="'+id+'">'+values.map(v=>'<option>'+v+'</option>').join('')+'</select></label>');
  $('#'+id).onchange=()=>{if(id==='battle')slots={};reset()}
}
let slots={};
for(const key of Object.keys(Roster.roles))$('#member').add(new Option(key,key));
$('#member').onchange=()=>{
 const id=selected,lead=Number($('#battle').value[0]);
 if(id===0||id===lead)$(id?'#rivalStyle':'#style').value=$('#member').value;
 else slots[id]=$('#member').value;
 reset();selected=id;draw()
};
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
const dyeCanvas=document.createElement('canvas');dyeCanvas.width=dyeCanvas.height=36;const dyeCtx=dyeCanvas.getContext('2d'),dyePixels=dyeCtx.createImageData(36,36);let shownDye=null;
const shade=new T.MeshBasicMaterial({color:0x040b16,transparent:true,opacity:.42,depthWrite:false});
const shadows=Array.from({length:8},()=>{
 const m=new T.Mesh(new T.CircleGeometry(.48,24),shade);world.add(m);m.rotation.x=-pi/2;return m
});
// Replay uses the same body solver as direct duels. Reconstruct a short
// history after a seek so planted feet do not depend on the seek direction.
const profiles=[null,null,null,null,...[
 [[0,-.5],[.8,-.44],[1,-.2],[.63,.45],[0,.5]],
 [[0,-.5],[.74,-.46],[.72,-.2],[1.06,.34],[.57,.49],[0,.5]],
 [[0,-.5],[.72,-.49],[1.1,.4],[0,.5]]
].map(list=>new T.LatheGeometry(list.map(([r,y])=>new T.Vector2(r*.5,y)),8))];
function body(el){
  const root=group(world),axis=new T.Vector3(0,1,0),v=new T.Vector3();
  const pal={coat:{Earth:'#66513e',Fire:'#5a3040',Air:'#d3e7d8',Water:'#bdd9ed'}[el],skin:'#b87952',trim:tint[el],dark:'#121b2a',hair:'#241e24',trouser:'#172033',shin:'#28415a'};
  const pieces=[],feet=[];
  let rig=puppet(),atFrame=-1,who=-1,pose;
  function sample(j,id){
    const f=frames[j],u=f.units[id],prev=frames[Math.max(0,j-1)].units[id];
    const k=u.pose,age=Math.max(0,(f.time-u.start)*60||0),wind=(u.until-u.start)*60;
    const loading=u.attack||u.form;
    const kind=u.form?.kind||u.attack?.kind||u.lastMove||'side',hand=u.sign;
    let action=null;
    if(loading)action={gap:u.attack?.gap,age,wind,end:wind+20,kind,hand,kick:['wheel','spin','stomp','sweep','side'].includes(kind)};
    if(['Kick','Strike','Cast'].includes(k)&&f.time<=u.until)action={gap:u.gapUntil>f.time,age:18+age,wind:18,end:18+wind,kind,hand,kick:['wheel','spin','stomp','sweep','side'].includes(kind)};
    const vx=Math.max(-7,Math.min(7,(u.x-prev.x)*40)),vz=Math.max(-7,Math.min(7,(u.y-prev.y)*40));
    const near=f.units.filter(r=>r.id!==id&&r.hp).sort((a,b)=>Math.hypot(u.x-a.x,u.y-a.y)-Math.hypot(u.x-b.x,u.y-b.y))[0];
    if(action){action.heavy=!!(u.attack?.heavy||u.form?.heavy);action.spec=u.attack?.spec||u.form?.spec}
    return rig.update({el:['Water','Fire','Air','Earth'].indexOf(el),x:u.x,z:u.y,h:u.h,vx,vz,hitX:vx,hitZ:vz,
      impact:u.hit>0?u.hit:0,action,dash:k==='Evade',guard:k==='Guard',stun:k==='Stagger'||k==='Reel'},j,40,near)
  }
  return {root,animate(u){
    if(!cursor||who!==u.id||cursor<atFrame||cursor>atFrame+6){
      rig=puppet();atFrame=Math.max(-1,cursor-24);who=u.id
    }
    while(atFrame<cursor)pose=sample(++atFrame,u.id);
    let k=0;
    function render(a,b,r,c,profile){
      let part=pieces[k];if(!part)part=pieces[k]=mesh(root,pal[c],0,0,0,1,1,1,b?tube:sphere);
      part.geometry=profiles[profile]||(b?tube:sphere);
      k++;
      if(b){
        part.position.copy(a).lerp(b,.5);v.subVectors(b,a);
        part.scale.set(r*2,v.length()+r*.45,r*2);
        part.quaternion.setFromUnitVectors(axis,v.normalize())
      }else{part.position.copy(a);part.scale.setScalar(2*r)}
    }
    for(const part of pose.seg)render(...part);
    for(const [p,r,c] of pose.dots)render(p,null,r,c);
    for(const [a,b,r] of pose.cloth)render(a,b,r,'trim');
    for(let j=0;j<2;j++){
      if(!feet[j]){
        const foot=feet[j]=new T.Mesh(new T.CircleGeometry(.18,12),shade);
        root.add(foot);foot.rotation.x=-pi/2
      }
      const p=pose.boots[j];feet[j].position.set(p.x,.017,p.z)
    }
    root.scale.y=u.hp?1:.15;return pose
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
function soundImpact(kind){Currents.sfx(sound,kind,game.impactHeavy||kind==='counter')}
function toggleDebug(){debug=!debug;$('#hitboxes').classList.toggle('active',debug);$('#hitboxes').setAttribute('aria-pressed',debug);draw()}
function draw(){
 const f=frames[cursor],hero=f.units[selected],t=f.time;
 const duel=f.units.length===2;
 const [a,b]=f.units;
 const spread=duel?Math.max(0,...f.shots.map(q=>.72*Math.sin(pi*Math.min(1,q.d/q.reach)))):0;
 const span=(f.freeze&&['counter','parry'].includes(f.impactKind)?.965:1)*(spread+(zoom?Math.max(5.4,4.6*W/H):duel?Math.max(7.5,Math.abs(a.x-b.x)+3.4,(Math.abs(a.y-b.y)*.8+5.9)*W/H):Math.max(14.8,11.5*W/H)));
 const shake=f.freeze&&f.impactKind!=='block'?.055*Math.sin(f.freeze*2):0;const cx=(zoom?hero.x:duel?(a.x+b.x)/2:0)+shake,cy=(zoom?hero.y:duel?(a.y+b.y)/2:0)-shake*.6;
 px=W/span;
 Object.assign(camera,{left:-span/2,right:span/2,top:H/px/2,bottom:-H/px/2});
 camera.position.set(cx,14,cy+(duel||zoom?2.45:4.8));camera.lookAt(cx,zoom?.78:.35,cy);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 obstacles.forEach((m,i)=>{const w=f.walls[i];m.visible=!!w;if(w){m.scale.set(w.w,w.end===Infinity?1:1.18,w.h);m.position.set(w.x,0,w.y)}});
 for(const m of shadows)m.visible=false;
 for(const m of models)if(m)m.root.visible=false;
 const poses=[];
 for(const u of f.units){
   const shadow=shadows[u.id];shadow.visible=true;shadow.position.set(u.x+.08,.015,u.y-.07);
   const i=Object.keys(tint).indexOf(u.el)*2+u.side;
   const model=models[i]??=body(u.el);model.root.visible=true;poses[u.id]=model.animate(u,t)
 }
 gl.render(world,camera);ctx.clearRect(0,0,W,H);
 if(f.dye){if(shownDye!==f.dye){dyePixels.data.set(f.dye);dyeCtx.putImageData(dyePixels,0,0);shownDye=f.dye}
   const p=xy(-7,-7,.01),q=xy(7,-7,.01),r=xy(-7,7,.01);ctx.save();ctx.globalAlpha=.15;ctx.transform((q[0]-p[0])/36,(q[1]-p[1])/36,(r[0]-p[0])/36,(r[1]-p[1])/36,p[0],p[1]);ctx.drawImage(dyeCanvas,0,0);ctx.restore()}
 Currents.drawFloor(ctx,xy,f.ice,game.radius);
 for(const link of f.links)if(link&&link.end>t){
   const from=f.units[link.receiver],to=f.units[link.target];
   if(!from.hp||!to.hp)continue;
   ctx.save();ctx.strokeStyle='#ffdf88';ctx.lineWidth=1.8;ctx.setLineDash([5,5]);ctx.beginPath();
   ctx.moveTo(...xy(from.x,from.y));ctx.lineTo(...xy(to.x,to.y));ctx.stroke();ctx.restore()
 }
 for(const puff of f.steam){
   if(f.units.some(o=>o.hp&&Math.hypot(o.x-puff.x,o.y-puff.y)<1.08))continue;
   const [x,y]=xy(puff.x,puff.y,.55+puff.age);
   ctx.globalAlpha=.13*(1-puff.age);ctx.fillStyle='#d6e6ed';ctx.beginPath();
   ctx.arc(x,y,px*(.13+puff.age*.23),0,2*pi);ctx.fill();ctx.globalAlpha=1
 }
 for(const z of f.zones)arc(z,.68,0,2*pi,tint[z.el],3);
 const nearby=u=>f.units.some(o=>o.hp&&o!==u&&Math.hypot(o.x-u.x,o.y-u.y)<2.38);
 if(f.point)arc(f.point,.35,0,pi*2,team[0],3);
 for(const u of f.units)if(u.hp){
   const c=team[u.side];
   if(u.attack?.shield)arc(u,.85,u.h-1.15,u.h+1.15,'#ffcf73',6);
   if(u.boost>t)arc(u,.92,t*10,t*10+3.8,'#fff6a6',3);
   if(u.attack||u.form){
     const k=Math.min(1,(t-u.start)/Math.max(.001,u.until-u.start));
     arc(u,.88,u.h+pi-k*1.66,u.h+pi+k*1.66,tint[u.el],4)
   }
   if(nearby(u)&&!debug){arc(u,.72,u.h+2,u.h+4.28,c,2);continue}
   formMark(ctx,xy,u,['Water','Fire','Air','Earth'].indexOf(u.el),tint[u.el],t);
   arc(u,.59,0,2*pi,tint[u.el]+'77',2);if(debug)arc(u,.34,0,2*pi,'#58ffeb',2);
   arc(u,.55,0,2*pi,c+'99',1.6);
   arc(u,.56,u.h-1.13,u.h+1.13,c,3);
   if(u.id===selected){
     arc(u,.68,u.h+2.22,u.h+2*pi-2.22,'#ff785e',3);
     for(const i of [-1,1])arc(u,.68,u.h+1.15*i,u.h+2.2*i,'#ffc665',2)
   }
   
 }
 function light(x,y,r,c){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'#ffffff');g.addColorStop(.22,c);g.addColorStop(1,c+'00');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill()
 }
 for(const u of f.units)if(u.hp){
   if(nearby(u))continue;
   const p=poses[u.id];if(u.el==='Water'&&u.form){for(let j=0;j<2;j++)arc(u,.78+j*.13,t*7+j*pi,t*7+j*pi+2.5,tint.Water,3)}channel(ctx,p,xy,px,tint[u.el],cursor,(u.form?1:.49)*Math.min(1,p.coil+p.snap))
 }
 if(debug&&f.activeBox){const g=f.activeBox;arc(g,g.r,g.h-g.angle,g.h+g.angle,'#ff545a',3);for(const a of [-g.angle,g.angle]){ctx.beginPath();ctx.moveTo(...xy(g.x,g.y));ctx.lineTo(...xy(g.x+Math.cos(g.h+a)*g.r,g.y+Math.sin(g.h+a)*g.r));ctx.strokeStyle='#ff545a';ctx.stroke()}}
 for(const q of f.shots){
   ctx.beginPath();for(let j=0;j<=24;j++){const a=j*pi/12;ctx.lineTo(...xy(q.x+q.r*Math.cos(a),q.y+q.r*Math.sin(a),.018))}ctx.closePath();ctx.fillStyle='#070a1266';ctx.fill();arc(q,q.r,0,2*pi,'#07131e',5);arc(q,q.r,0,2*pi,debug?'#ff545a':'#e5f8ff',1.6);if(debug&&q.prev){arc(q.prev,q.r,0,2*pi,'#ff7777',1);ctx.beginPath();ctx.moveTo(...xy(q.prev.x,q.prev.y));ctx.lineTo(...xy(q.x,q.y));ctx.strokeStyle='#ff7777';ctx.stroke()}
   const c=tint[q.el],h=q.h;
   const [x,y]=xy(q.x,q.y,.88);
   if(q.kind==='fissure'){
     ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();for(let j=0;j<7;j++){const a=j*.14,off=j%2?.11:-.11;ctx.lineTo(...xy(q.x-Math.cos(h)*a-Math.sin(h)*off,q.y-Math.sin(h)*a+Math.cos(h)*off,.04))}ctx.stroke();
     ctx.save();ctx.translate(x,y);ctx.rotate(t*8);ctx.fillStyle='#ae6f37';ctx.strokeStyle=c;ctx.lineWidth=3;
     ctx.beginPath();for(let j=0;j<6;j++)ctx.lineTo(px*.28*Math.cos(j*pi/3),px*.23*Math.sin(j*pi/3));
     ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
   }else if(q.kind==='vortex'){
     for(let j=0;j<3;j++)arc(q,q.r-j*.12,t*6+j*2,t*6+j*2+4,c,Math.max(1,px*.06));light(x,y,.43*px,c);
   }else if(q.kind==='spear'){
     ctx.lineCap='round';ctx.strokeStyle=c;ctx.lineWidth=Math.max(3,px*.16);ctx.beginPath();ctx.moveTo(...xy(q.x-Math.cos(h)*1.25,q.y-Math.sin(h)*1.25,.88));ctx.lineTo(x,y);ctx.stroke();ctx.strokeStyle='#fff7af';ctx.lineWidth=Math.max(1,px*.045);ctx.stroke();light(x,y,.27*px,c);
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
   if(['impact','block','counter','parry'].includes(e.k)){const col=e.k==='parry'||e.k==='counter'?'#ffd960':e.k==='block'?'#b9eaff':c;ctx.globalAlpha=Math.max(0,1-p*2.4);
    for(let j=0;j<8;j++){
     const a=j*pi/4+.22;ctx.strokeStyle=j%2?col:'#fff';ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+px*.19*Math.cos(a),y+px*.19*Math.sin(a));ctx.stroke()
    }
    light(x,y,px*.1,col)}
   else if(e.k==='spray'){light(x,y,px*(.6+p),e.k==='parry'?'#fff4c1':c);arc(e,.26+p,0,pi*2,c,3)}
   else if(e.k==='dust'){arc(e,.18+p*.7,0,pi*2,'#c8a878',2)}
   else if(e.k==='fissure'||e.k==='vortex'||e.k==='sweep'){arc({x:e.tx,y:e.ty},.3+p*.9,0,pi*2,c,3)}
   else if(e.k==='shock'||e.k==='pierce')arc({x:e.tx,y:e.ty},.21+p*(e.k==='shock'?3:1),0,2*pi,'#ffe9af',4);
   else if(e.k==='burst'){arc(e,2.5*p,0,2*pi,c,6);arc(e,2*p,0,2*pi,'#ffcf72',2)}
   else if(e.k==='gust'){ctx.beginPath();ctx.moveTo(...xy(e.x,e.y,.6));ctx.lineTo(x,y);ctx.stroke()}
   else for(let j=0;j<9;j++){
     const a=2*pi*j/9;ctx.beginPath();ctx.moveTo(x+px*p*Math.cos(a),y+px*p*Math.sin(a));ctx.lineTo(x+px*(p+.21)*Math.cos(a),y+px*(p+.21)*Math.sin(a));ctx.strokeStyle=e.k==='block'?'#efffff':c;ctx.stroke()
   }
   ctx.globalAlpha=1
 }
 const tags=[];
 for(const u of f.units.filter(o=>o.hp).sort((a,b)=>a.y-b.y)){
    let [x,y]=xy(u.x,u.y,1.88);
    if(duel&&nearby(u)){
     const sign=u.x<f.units[1-u.id].x||u.x===f.units[1-u.id].x&&!u.id?-1:1;
     x=Math.max(44,Math.min(W-44,x+sign*px*1.1))
    }
    if(x<0||x>W||y>H)continue;
    const big=W>570||zoom,w=big?duel?104:78:46;
    let v=Math.max(55,y-12);
    const base=v;
    const overlap=k=>tags.some(o=>Math.abs(x-o.x)<w&&Math.abs(k-o.v)<26)||f.units.some(o=>{
      const [i,j]=xy(o.x,o.y,.93);return o.hp&&Math.abs(x-i)<w/2+px*.49&&Math.abs(k-j)<px*.58+7
    });
    for(let i=1;i<16&&overlap(v);i++)v=i%2&&base-26*(i+1)/2>47?base-26*(i+1)/2:base+26*Math.ceil(i/2);
    if(v>H-35||overlap(v))continue;
    if(Math.abs(base-v)>10){
      ctx.beginPath();ctx.moveTo(x,v);ctx.lineTo(x,y);ctx.strokeStyle=team[u.side]+'77';ctx.lineWidth=1;ctx.stroke()
    }
    tags.push({x,v});
    ctx.fillStyle='#081321ed';ctx.fillRect(x-w/2,v-12,w,24);
    ctx.font='bold '+(big?11:10)+'px system-ui';ctx.textAlign='center';ctx.fillStyle=team[u.side];
    ctx.fillText(debug?u.state||'Neutral':u.broken>t?'BREAK':u.attack?.spec||u.form?.spec?(u.attack?.spec||u.form?.spec).name:u.attack?.gap?'CLOSE':u.form?'Bend':big?u.el+' · '+(u.attack?'Windup':u.role):u.el,x,v,w-4);
    ctx.fillRect(x-w/2,v+4,w*u.hp/u.kit.hp,3);
    ctx.fillStyle='#071224';ctx.fillRect(x-w/2,v+7,w,5);
    ctx.fillStyle='#ffc168';ctx.fillRect(x-w/2,v+7,w*u.grit/u.kit.guard,2);
    ctx.fillStyle='#bc9aff';ctx.fillRect(x-w/2,v+10,w*u.chi/100,2)
 }
 const alive=i=>f.units.filter(o=>o.hp&&o.side===i).length;
 $('#score').innerHTML='<span style="color:'+team[0]+'">YOU '+alive(0)+'</span> / <span style="color:'+team[1]+'">'+alive(1)+' RIVALS</span>';
 $('#clock').textContent=(review?'Replay · ':'')+t.toFixed(1)+'s';
 $('#toast').textContent=f.result||f.events[0]?.text||'Tap a fighter to inspect their technique';
 $('#title').textContent=hero.el+' · '+({Earth:'Hung Gar',Water:'Tai Chi',Air:'Baguazhang',Fire:'Northern Shaolin'})[hero.el];
 $('#title').style.color=team[hero.side];
 $('#member').value=hero.style;$('#member').disabled=!!t||review||playing;
 const skills=hero.kit.kits[['Water','Fire','Air','Earth'].indexOf(hero.el)];
 $('#specials').innerHTML=skills.map((name,i)=>'<b>S'+(i+1)+'</b> '+name+(hero.cd[i]>t?' · '+Math.ceil((hero.cd[i]-t)*10)/10+'s':'')).join('<br>');
 $('#bars').innerHTML=['Health','Stamina','Guard','Chi','Balance'].map((label,i)=>{
   const n=Math.max(0,Math.round(hero[['hp','energy','grit','chi','balance'][i]]));
   return '<div style="display:flex;justify-content:space-between">'+label+'<b>'+n+'</b></div><div class="bar"><div style="width:'+(n*100/(i===0?hero.kit.hp:i===2?hero.kit.guard:100))+'%;background:'+['#65f2cd','#7abfff','#ffbd64','#ba9ffb','#d4e0ed'][i]+'"></div></div>'
 }).join('');
 $('#new').textContent='New seed · '+seed;
 $('#info').textContent=hero.hp?(hero.attack?.gap?Currents.moves[['Water','Fire','Air','Earth'].indexOf(hero.el)]:hero.pose)+' · '+(hero.side?'Rival':'Squad')+' · '+hero.role+' · '+(hero.magic>t?'Bend in '+Math.ceil(hero.magic-t)+'s':'Bend ready'):'Out of the fight';
 if(f.units.length>2)$('#info').textContent+=' · Team follow-ups '+f.chains[hero.side];
 $('#feed').innerHTML=f.events.map(e=>'<p><span style="color:'+team[e.side]+'">'+e.time.toFixed(1)+'</span>'+e.text+'</p>').join('')||'<p>Watch for the gold attack arc. A red arc marks the selected fighter’s blind side.</p>';
 $('#play').textContent=playing?'Pause':review?'Review':game.result?'Again':t?'Resume':'Start';
 $('#seek').max=frames.length-1;$('#seek').value=cursor;$('#replay').disabled=frames.length<2;
 $('#help').textContent=review?'Reviewing recorded actions. Seek to the end to return to live orders.':help[f.order];
 for(const b of $('#orders').children){
   b.disabled=review||!!game.result||($('#battle').value[0]==='1'&&['Relay','Peel','Back to back','Collapse'].includes(b.textContent));
   b.classList.toggle('active',b.textContent===f.order)
 }
}
function save(replace=false){
 const {units,walls,fx,events,time,result,order,point,shots,flow,activeBox,freeze,impactKind}=game;
 const i=replace?Math.max(0,frames.length-1):frames.length;let dye=frames[i-1]?.dye;if(!dye||i%4===0){dye=new Uint8ClampedArray(36*36*4);flow.pixels(dye)}
 frames[replace?frames.length-1:frames.length]={ice:(flow.patches||[]).filter(p=>p.end>flow.tick),links:[...game.links,...game.followups],chains:game.chains.slice(),steam:flow.steam.map(p=>({...p,age:(flow.tick-p.t)/25})),dye,activeBox,freeze,impactKind,shots:shots.map(q=>({...q})),zones:game.zones.slice(),units:units.map(o=>({...o,cd:o.cd.slice()})),walls:walls.map(w=>({...w})),fx:fx.slice(),events:events.slice(),time,result,order,point};
 cursor=frames.length-1
}
function reset(){
 if($('#battle').value[0]==='1'&&['Relay','Peel','Back to back','Collapse'].includes(order))order='Counter';
 game=sparring({seed,slots,...Object.fromEntries(Object.keys(settings).map(k=>[k,$('#'+k).value])),order});
 frames=[];heard=0;freezeUntil=0;playing=review=false;acc=selected=0;save();draw()
}
function play(){try{sound??=new (window.AudioContext||window.webkitAudioContext)();sound.resume()}catch{}if(!review&&game.result)reset();playing=!playing;draw()}
$('#new').onclick=()=>{seed=Math.floor(Math.random()*100000);reset()};
$('#play').onclick=play;$('#reset').onclick=reset;
$('#replay').onclick=()=>{cursor=0;review=playing=true;draw()};
$('#seek').oninput=e=>{playing=false;cursor=+e.target.value;review=cursor<frames.length-1;draw()};
$('#speed').onclick=e=>{rate=rate===1?.5:rate===.5?.25:1;e.target.textContent=rate+'×'};
$('#hitboxes').onclick=toggleDebug;window.addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.repeat&&e.target.tagName!=='SELECT'){e.preventDefault();toggleDebug()}});
$('#focus').onclick=e=>{zoom=!zoom;e.target.textContent=zoom?'Wide view':'Close view';draw()};
hud.onclick=e=>{
 const rect=hud.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 const near=frames[cursor].units.map(o=>{const [a,b]=xy(o.x,o.y,.76);return {id:o.id,d:Math.hypot(a-x,b-y)}}).sort((a,b)=>a.d-b.d)[0];
 if(near.d<Math.max(18,.66*px))selected=near.id;
 else if(!review&&!game.result&&order==='Breakout'){
   const ray=new T.Raycaster();ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},camera);
   const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
   if(Math.hypot(p.x,p.z)<game.radius&&!game.walls.some(w=>Math.abs(w.x-p.x)<w.w/2+.39&&Math.abs(w.y-p.z)<w.h/2+.39)){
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
   if(!review&&freezeUntil){if(now<freezeUntil){draw();requestAnimationFrame(loop);return}game.freeze=0;freezeUntil=0;acc=0}
   acc+=elapsed*rate;
   if(acc>=25){
     while(acc>=25&&playing){
       acc-=25;
       if(review){if(++cursor>=frames.length-1)review=playing=false}
       else{const tick=game.time;game.step();if(tick!==game.time)for(const cue of game.cues)Currents.sfx(sound,cue.kind,cue.heavy);save();if(game.impactSeq!==heard){heard=game.impactSeq;soundImpact(game.impactKind);freezeUntil=now+game.impactMs;for(let i=0;i<game.freeze;i++)save();acc=0;if(game.result)playing=false;break}if(game.result)playing=false}
     }
     draw()
   }
 }
 requestAnimationFrame(loop)
}
resize();reset();requestAnimationFrame(loop)
})();
