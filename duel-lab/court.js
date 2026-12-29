function court(canvas,hud){
 const T=THREE,pi=Math.PI,colors=['#48c4ff','#ff683f','#65ffd5','#ffbf51'];
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
 const renderer=gl&&new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 const world=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,100),vec=new T.Vector3();
 const ctx=hud.getContext('2d',{willReadFrequently:true}),flat=!gl&&canvas.getContext('2d',{willReadFrequently:true});
 let W,H,dpr,scale,span=8,sx=0,sz=0,lastTick=-1,lastFlow=-1;
 const floor=document.createElement('canvas');floor.width=floor.height=1024;
 const f=floor.getContext('2d',{willReadFrequently:true}),m=1024/14;
 const fluid=document.createElement('canvas'),fc=fluid.getContext('2d',{willReadFrequently:true});
 fluid.width=fluid.height=96;const pixels=fc.createImageData(96,96);
 const ramps=['#bdd9ed','#5a3040','#d3e7d8','#66513e'];
 const palettes=colors.map((trim,i)=>({trim,coat:ramps[i],dark:'#111b2d',skin:['#bb7752','#e59d68','#ab6442','#885236'][i],trouser:'#202a3d',shin:'#3f5060',hair:['#182139','#482229','#262b36','#37201a'][i]}));
 function ground(){
  f.fillStyle='#111d2b';f.fillRect(0,0,1024,1024);
  f.save();f.translate(512,512);f.scale(m,m);
  for(let i=-7;i<7;i++)for(let j=-6;j<6;j++){
   const b=36+Math.abs(i*27+j*13+i*j)%6;
   f.fillStyle='rgb('+b+','+(b+15)+','+(b+33)+')';f.fillRect(i,j,.992,.992)
  }
  const grad=f.createRadialGradient(0,0,0,0,0,7);
  grad.addColorStop(0,'#86aacf33');grad.addColorStop(1,'#03102291');f.fillStyle=grad;f.fillRect(-7,-7,14,14);
  f.strokeStyle='#93b6cd60';f.lineWidth=.017;
  for(const r of [.64,.71,2.86,3.02,4.65,4.73]){
   f.beginPath();f.arc(0,0,r,0,pi*2);f.stroke()
  }
  for(let i=0;i<120;i++){
   f.rotate(pi/60);f.fillStyle=i%5?'#9ab6d34a':'#ddedff88';f.fillRect(2.86,-.009,i%5?.055:.15,.018)
  }
  f.strokeRect(-6.4,-5.16,12.8,10.32);
  for(const s of [-1,1]){
   f.fillStyle=s<0?'#5bd8ff88':'#ff966c88';f.fillRect(s*3.48,-.5,.045,1);
   for(const k of [-1,1])f.fillRect(s*6.38,k*4.15,.04,k);
  }
  f.rotate(pi/4);f.strokeStyle='#ccdfef55';f.strokeRect(-.31,-.31,.62,.62);f.strokeRect(-.22,-.22,.44,.44);f.restore()
 }
 ground();
 const batch=[],axis=new T.Vector3(0,1,0),tmp=new T.Object3D(),col=new T.Color();
 let ink;
 if(gl){
  renderer.outputEncoding=T.sRGBEncoding;
  world.add(new T.HemisphereLight(0xc7e7ff,0x676384,1.03));
  for(const [c,p,x,y,z] of [[0xffe0be,1.06,-5,8,3],[0x88daff,1.89,1,3,-6],[0xb4e3ff,.32,5,2,1]]){
   const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);world.add(l)
  }
  const map=new T.CanvasTexture(floor);map.encoding=T.sRGBEncoding;
  ink=new T.CanvasTexture(fluid);ink.generateMipmaps=false;ink.minFilter=T.LinearFilter;
  const groundMesh=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({map}));
  groundMesh.rotation.x=-pi/2;world.add(groundMesh);
  const stream=new T.Mesh(groundMesh.geometry,new T.ShaderMaterial({
   uniforms:{field:{value:ink}},transparent:true,depthWrite:false,
   vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D field; varying vec2 uv0; void main(){vec4 p=texture2D(field,uv0*.969+.0155);float rim=clamp(length(vec2(dFdx(p.a),dFdy(p.a)))*14.,0.,.65); vec3 c=p.rgb;if(c.b>c.r && c.b>c.g){c+=rim*vec3(.92,1.,1.);}else if(c.g>c.r){c+=vec3(.4,1.,.86)*rim;}else if(c.r>c.g*1.6){c+=vec3(.65,.28,.03)*floor(4.*p.a)*.25;}else{c=floor(c*6.)/6.+rim*.24;}gl_FragColor=vec4(c*.82,p.a*.52);}'
  }));
  stream.rotation.x=-pi/2;stream.position.y=.009;world.add(stream);
  const soft=document.createElement('canvas');soft.width=soft.height=64;
  const c=soft.getContext('2d',{willReadFrequently:true}),g=c.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,'#000d');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,64,64);
  const toon=new T.MeshLambertMaterial();
  // Radius profiles run from the proximal joint to the distal joint.
  const sculpt=profile=>new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),12);
  const arm=sculpt([[0,-.5],[.76,-.45],[1,-.28],[.96,-.12],[.75,.21],[.6,.46],[0,.5]]);
  const chest=sculpt([[0,-.51],[.76,-.47],[.72,-.21],[.89,.04],[1.06,.3],[.91,.44],[.43,.52],[0,.52]]);
  const skirt=sculpt([[0,-.5],[.72,-.49],[.88,-.09],[1.12,.43],[1.08,.49],[0,.49]]);

  for(const [geo,mat] of [[new T.CylinderGeometry(.83,1.06,1,9),toon],[new T.SphereGeometry(1,12,8),toon],[new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(soft),depthWrite:false})],[new T.CylinderGeometry(.64,1,1,5),new T.MeshBasicMaterial()],[arm,toon],[chest,toon],[skirt,toon]]){
    const b=new T.InstancedMesh(geo,mat,192);b.frustumCulled=false;world.add(b);batch.push(b)
  }
 }
 function resize(){
  W=canvas.clientWidth;H=canvas.clientHeight;dpr=Math.min(devicePixelRatio,gl?1.6:1.2);
  for(const c of [canvas,hud]){c.width=W*dpr;c.height=H*dpr}
  if(gl){renderer.setPixelRatio(dpr);renderer.setSize(W,H,false)}else flat.setTransform(dpr,0,0,dpr,0,0);
  ctx.setTransform(dpr,0,0,dpr,0,0);cam.aspect=W/H;cam.updateProjectionMatrix()
 }
 function proj(x,z,y=0){
  vec.set(x,y,z).project(cam);
  return [(1+vec.x)*W*.5,(1-vec.y)*H*.5]
 }
 function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(.2,r),0,2*pi);c.fill()
 }
 function line(c,p,q,w,color){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()
 }
 function glow(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fff');g.addColorStop(.24,color);g.addColorStop(1,color+'00');
  dot(ctx,x,y,r,g)
 }
 function piece(a,b,r,c,k){
  const q=batch[k];
  if(k===2){tmp.position.set(a.x,.021,a.z);tmp.rotation.set(-pi/2,0,0);tmp.scale.set(r,r*.81,1)}
  else if(b){
   tmp.position.copy(a).lerp(b,.5);vec.subVectors(b,a);
   const len=vec.length();tmp.scale.set(r,len+r*(k>=4?.29:.38),r);tmp.quaternion.setFromUnitVectors(axis,vec.normalize())
  }else{tmp.position.copy(a);tmp.rotation.set(0,0,0);tmp.scale.setScalar(r)}
  tmp.updateMatrix();q.setMatrixAt(q.count,tmp.matrix);q.setColorAt(q.count++,col.set(c).convertSRGBToLinear())
 }
 function flatGround(){
  flat.fillStyle='#0b1420';flat.fillRect(0,0,W,H);
  // Tangent projection for the non-WebGL fallback. One blit per layer.
  const [x,y]=proj(0,0);
  flat.drawImage(floor,x-7*scale,y-6.58*scale,14*scale,13.16*scale);
  flat.save();flat.globalAlpha=.48;flat.drawImage(fluid,1.5,1.5,93,93,x-7*scale,y-6.58*scale,14*scale,13.16*scale);flat.restore()
 }
 function models(o,p){
  const palette=palettes[o.el];
  for(const pt of [p.base,...p.boots]){
   const r=pt===p.base?.69:.28;
   if(gl)piece(pt,null,r,'#ffffff',2);
   else{
    const [x,y]=proj(pt.x,pt.z),a=scale*r,g=flat.createRadialGradient(x,y,0,x,y,a);
    g.addColorStop(0,'#030818a8');g.addColorStop(1,'#03081800');dot(flat,x,y,a,g)
   }
  }
  const parts=[];
  for(const [a,b,r,c,k] of p.seg)parts.push([a,b,r,palette[c],k]);
  for(const [a,r,c] of p.dots)parts.push([a,null,r,palette[c],1]);
  for(const [a,b,r] of p.cloth)parts.push([a,b,r,palette.trim,3]);
  if(gl){for(const v of parts)piece(...v);return}
  const depth=([p,q])=>p.y+p.z*.32+(q?q.y+q.z*.32:p.y+p.z*.32);
  parts.sort((a,b)=>depth(a)-depth(b));
  flat.lineCap='round';
  for(const [p,q,r,c,k] of parts){
    const [x,y]=proj(p.x,p.z,p.y),a=scale*r*1.03;
    if(q){
      const v=proj(q.x,q.z,q.y);
      if(k>=4){
       const h=Math.atan2(v[1]-y,v[0]-x),len=Math.hypot(v[0]-x,v[1]-y);
       flat.save();flat.translate(x,y);flat.rotate(h);
       const g=flat.createLinearGradient(0,-a,0,a);g.addColorStop(0,'#92bbd6');g.addColorStop(.23,c);g.addColorStop(.68,c);g.addColorStop(1,'#162133');
       const b=k===5?.76:k===6?.69:.92,d=k===4?.58:1.09;
       flat.beginPath();flat.moveTo(0,-b*a);flat.quadraticCurveTo(len*.4,-1.18*a,len,-a*d);
       flat.quadraticCurveTo(len+a*.42,0,len,a*d);flat.quadraticCurveTo(len*.4,1.18*a,0,a*b);
       flat.quadraticCurveTo(-a*.58,0,0,-a*b);flat.fillStyle=g;flat.fill();flat.restore();continue
      }
      line(flat,[x,y],v,a*2+1.6,'#081322');line(flat,[x,y],v,a*2,c);line(flat,[x-a*.36,y-a*.36],[v[0]-a*.36,v[1]-a*.36],a*.68,'#cce9ff36')
    }else{dot(flat,x,y,a+1,'#081322');dot(flat,x,y,a,c);dot(flat,x-a*.19,y-a*.31,a*.65,'#deefff23')}
  }
 }
 function arc(o,r,start,end,w,c){
  ctx.beginPath();for(let j=0;j<=18;j++){
   const h=(o.h||0)+start+(end-start)*j/18;
   ctx.lineTo(...proj(o.x+Math.cos(h)*r,o.z+Math.sin(h)*r,.025))
  }
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 function draw(G,poses,debug){
  const [a,b]=G.units,t=G.t,flow=G.flow;
  const close=Math.max(0,Math.min(1,(3.4-Math.hypot(a.x-b.x,a.z-b.z))/1.5));
  const wanted=Math.max(6.25,Math.abs(a.x-b.x)+3.35,(Math.abs(a.z-b.z)*1.2+4.85)*cam.aspect)+
   Math.max(0,...G.shots.map(q=>q.r*1.55));
  if(lastTick!==t){
   const s=lastTick<0||t<lastTick?1:.145;
   span+=(wanted-span)*(wanted>span?Math.max(s,.26):s);
   sx+=((a.x+b.x)/2-sx)*s;sz+=((a.z+b.z)/2-sz)*s;lastTick=t
  }
  scale=W/span;
  const pulse=['counter','parry'].includes(G.impactKind)?G.trauma*.045:0;const range=span*(1-pulse)/(2*Math.tan(pi/10)*cam.aspect),pitch=(70+close*13)*pi/180,shake=G.trauma**2*.114;
  const j=G.contact?.h||0,imp=G.hitstop?shake:0;const x=sx+Math.sin(t*8)*shake+Math.cos(j)*imp,z=sz-.32+Math.cos(t*5)*shake+Math.sin(j)*imp;
  cam.position.set(x,.58+range*Math.sin(pitch),z+range*Math.cos(pitch));
  cam.lookAt(x,.58,z);cam.updateMatrixWorld();
  if(lastFlow!==flow.tick||!t){
   flow.pixels(pixels.data);fc.putImageData(pixels,0,0);if(gl)ink.needsUpdate=true;lastFlow=flow.tick
  }
  if(gl){for(const b of batch)b.count=0}else flatGround();
  G.units.forEach((o,i)=>models(o,poses[i]));
  for(const w of G.walls||[]){if(gl){const a=new T.Vector3(w.x,.08,w.z),b=new T.Vector3(w.x,.91,w.z);piece(a,b,w.r,'#947044',3)}else{const base=[],top=[];for(let j=0;j<6;j++){const h=j*pi/3+.23,r=w.r*(j%2?.84:1);base.push(proj(w.x+Math.cos(h)*r,w.z+Math.sin(h)*r,.04));top.push(proj(w.x+Math.cos(h)*r*.80,w.z+Math.sin(h)*r*.80,.92))}const poly=(points,color)=>{flat.fillStyle=color;flat.strokeStyle='#493b2b';flat.lineWidth=1.1;flat.beginPath();points.forEach(p=>flat.lineTo(...p));flat.closePath();flat.fill();flat.stroke()};for(let j=0;j<6;j++)poly([base[j],base[(j+1)%6],top[(j+1)%6],top[j]],j%2?'#66543c':'#7b6347');poly(top,'#b39771');poly([top[0],top[2],top[4]],'#a48763')}}
  if(gl){for(const b of batch){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}renderer.render(world,cam)}
  ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.textAlign='center';
  Currents.drawFloor(ctx,proj,flow.patches?.filter(p=>p.end>flow.tick),G.radius);
  for(const z of G.zones){
   ctx.save();ctx.globalAlpha=.75;
   arc(z,z.r,0,2*pi,2,colors[z.el]);ctx.fillStyle=colors[z.el]+'30';ctx.fill();
   arc(z,z.r*.66,t*.12,t*.12+3,3,colors[z.el]);ctx.restore()
  }
  for(const o of G.units){
   const p=poses[o.id],col=colors[o.el];
   if(o.action?.shield&&o.action.age<o.action.wind)arc(o,.86,-1.18,1.18,8,'#ffce77');
   if(o.boost)arc(o,.88,t*.2,t*.2+3.8,3,'#fff6a6');
   if(o.tether){
    const other=G.units[1-o.id],h=Math.atan2(other.z-o.z,other.x-o.x);
    for(let j=0;j<2;j++){
     ctx.beginPath();
     for(let i=0;i<=24;i++){
      const k=i/24,w=Math.sin(k*8+t*.27+j*pi)*.21;
      ctx.lineTo(...proj(o.x+(other.x-o.x)*k-Math.sin(h)*w,o.z+(other.z-o.z)*k+Math.cos(h)*w,.8))
     }
     ctx.strokeStyle=j?'#b2ecff':'#36a8ff';ctx.lineWidth=j?2:5;ctx.stroke()
    }
   }
   if(close<.5)formMark(ctx,proj,o,o.el,col,t/60);
   else arc(o,.76,1.98,4.30,3,col);
   if(o.guardHeld||o.guard||o.parry)arc(o,.86,-1.05,1.05,o.parry?5:3,o.parry?'#fff':col);
   const cast=o.action;
   if(cast?.heavy&&cast.age<cast.wind){
    const f=cast.age/cast.wind;
    ctx.save();ctx.shadowColor=col;ctx.shadowBlur=8;
    if(close>.5){
     arc(o,.87,pi-f*1.6,pi+f*1.6,4,col)
    }else{
    arc(o,1.03,0,2*pi,2,col+'56');
    arc(o,1.03,-pi*f,pi*f,3+2*f,f>.84?'#ffffff':col);
    }
    if(cast.spec?.armor)arc(o,.95,-1.35,1.35,4,'#ffe3a5');
    ctx.restore()
   }
   if(o.specialGuard||o.slip)arc(o,.96,0,2*pi,3,o.specialGuard?'#ffdf87':'#ddf6ff');
   const energy=o.action?(o.action.heavy?1:.54)*Math.min(1,p.coil+p.snap*1.6):o.parry?.72:0;
   if(close<.58)channel(ctx,p,proj,scale,col,t,energy);
   if(o.action?.kick&&p.extension>.15)glow(...proj(p.active.x,p.active.z,p.active.y),scale*.21*p.extension,col);
   const foe=G.units[1-o.id];
   const side=o.x<foe.x||o.x===foe.x&&o.id===0?-1:1;
   let [ix,iy]=close>.4?proj(o.x+side*1.2,o.z,1):proj(o.x,o.z-1.04,1);
   iy=Math.max(99,Math.min(H-30,iy));
   ctx.font='bold 11px monospace';ctx.fillStyle='#07101ddd';
   const title=debug?o.state+' '+(o.action?.age??o.stun)+' · '+Math.hypot(o.vx,o.vz).toFixed(1)+' m/s':o.broken?'GUARD BREAK':o.open?'OPEN':o.parry||o.specialGuard?'REDIRECT':o.action?o.action.name.toUpperCase():o.id===0?'P1':G.mode===0?'CPU':'P2';
   const width=ctx.measureText(title).width+14;
   ix=Math.max(width/2+4,Math.min(W-width/2-4,ix));
   ctx.fillRect(ix-width/2,iy-13,width,18);ctx.fillStyle=o.open?'#ffd48b':col;ctx.fillText(title,ix,iy);
   if(debug){
    arc(o,.33,0,2*pi,2,'#54f4de');const a=o.action;if(a&&a.age===a.wind){const g=G.activeHitboxes?.find(b=>b.id===o.id);if(g){arc(g,g.r,-g.angle,g.angle,3,'#ff4c51');line(ctx,proj(g.x,g.z),proj(g.x+Math.cos(g.h-g.angle)*g.r,g.z+Math.sin(g.h-g.angle)*g.r),2,'#ff4c51');line(ctx,proj(g.x,g.z),proj(g.x+Math.cos(g.h+g.angle)*g.r,g.z+Math.sin(g.h+g.angle)*g.r),2,'#ff4c51')}}
    line(ctx,proj(o.x,o.z),proj(o.x+o.vx*.35,o.z+o.vz*.35),3,'#fff');
    for(const foot of p.boots)dot(ctx,...proj(foot.x,foot.z),3,'#ffe286')
   }
  }
  for(const q of G.shots){
   const c=colors[q.el];
   ctx.save();ctx.beginPath();for(let j=0;j<=24;j++){const a=j*pi/12;ctx.lineTo(...proj(q.x+q.r*Math.cos(a),q.z+q.r*Math.sin(a),.018))}ctx.closePath();ctx.fillStyle='#070a1266';ctx.fill();ctx.globalAlpha=.68;arc(q,q.r,0,2*pi,5,'#091019');arc(q,q.r,0,2*pi,debug?2:1,debug?'#ff4c51':'#eaf9ff');if(debug&&q.prev){arc({...q.prev,h:q.h},q.r,0,2*pi,1,'#ff7777');line(ctx,proj(q.prev.x,q.prev.z),proj(q.x,q.z),2,'#ff7777')}ctx.restore();
   if(!q.heavy){
    glow(...proj(q.x,q.z,.41),scale*.33,c);
    dot(ctx,...proj(q.x,q.z,.41),scale*.105,'#fff');continue
   }
   if(q.el===3){
    ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();for(let j=0;j<7;j++){const a=j*.14,off=j%2?.12:-.12;ctx.lineTo(...proj(q.x-Math.cos(q.h)*a-Math.sin(q.h)*off,q.z-Math.sin(q.h)*a+Math.cos(q.h)*off,.03))}ctx.stroke();
    for(let j=-1;j<=1;j++){
     const [x,y]=proj(q.x-Math.sin(q.h)*j*.33,q.z+Math.cos(q.h)*j*.33,.25);
     ctx.save();ctx.translate(x,y);ctx.rotate(q.h+j*.3);ctx.fillStyle='#97672f';ctx.strokeStyle=c;ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(-.32*scale,-.17*scale);ctx.lineTo(.24*scale,-.16*scale);ctx.lineTo(.38*scale,0);ctx.lineTo(.17*scale,.17*scale);ctx.lineTo(-.24*scale,.13*scale);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
    }
    continue
   }
   if(q.el===2){
    for(let j=0;j<3;j++)arc(q,q.r-j*.13,t*.23+j*2,t*.23+j*2+3.7,3,c);glow(...proj(q.x,q.z),scale*.28,c);continue
   }
   if(q.kind==='spear'){line(ctx,proj(q.x-Math.cos(q.h)*1.3,q.z-Math.sin(q.h)*1.3,.5),proj(q.x,q.z,.5),Math.max(3,scale*.15),c);line(ctx,proj(q.x-Math.cos(q.h)*1.3,q.z-Math.sin(q.h)*1.3,.5),proj(q.x,q.z,.5),Math.max(1,scale*.045),'#fff3a8');glow(...proj(q.x,q.z,.5),scale*.22,c);continue}
   for(let k=5;k>=0;k--){
    const v={x:q.x-Math.cos(q.h)*(.7+k*.091),z:q.z-Math.sin(q.h)*(.7+k*.091),h:q.h};
    ctx.globalAlpha=1-k*.15;arc(v,.7,-q.r*1.5,q.r*1.5,Math.max(2,scale*.128),k?c:'#fff9eb')
   }
   ctx.globalAlpha=1;glow(...proj(q.x,q.z),scale*.34,c)
  }
  for(const e of G.fx){
   if(close>.55&&['crescent','vortex','foot','ribbon'].includes(e.kind))continue;
   if(G.touch&&t-e.t<15&&G.touch.tick===e.t&&['hit','guard','counter','parry'].includes(e.kind))continue;
   const age=Math.min(1,(t-e.t)/25),[x,y]=proj(e.x,e.z,1),col=['parry','counter'].includes(e.kind)?'#ffd65b':colors[e.el];
   ctx.globalAlpha=(1-age)**2;
   if(['hit','guard','counter','parry'].includes(e.kind)){arc(e,.18+age*.92,0,2*pi,Math.max(1,4*(1-age)),e.kind==='guard'?'#c5edff':col);arc(e,.09+age*.7,0,2*pi,1.4,'#fff');glow(x,y,scale*(.14+age*.24),col)}
   if(e.kind==='crescent'||e.kind==='vortex'){for(let j=0;j<3;j++)arc(e,e.r*(.74+age*.48+j*.085),e.kind==='vortex'?-pi+t*.12:-1.3,e.kind==='vortex'?pi+t*.12:1.3,Math.max(1,scale*.035*(1-age)),col);continue}
   if(['shock','burst','pierce'].includes(e.kind)){
    arc({...e,h:0},.19+age*(e.kind==='shock'?3.35:1),0,2*pi,4,'#f8f4ce');continue
   }
   if(e.kind==='dust'){arc({...e,h:0},.14+age*.68,0,2*pi,3,'#dbb887');continue}
   if(e.kind==='foot'){
    arc(e,.15+e.r*Math.sqrt(age)*1.18,-pi,pi,Math.max(1,scale*.043*(1-age)),col);
    arc(e,.11+e.r*Math.sqrt(age),-pi,pi,1,'#f4ffff');
    continue
   }
   if(e.kind==='ribbon'){
    for(let j=0;j<3;j++)arc(e,e.r*(.6+age*.82+j*.1),-e.sweep,e.sweep,Math.max(1,scale*(.094-.025*j)),j===2?'#ffffff':col);
    continue
   }
   for(let j=0;j<12;j++){
    const h=j*2.4,dx=Math.cos(h)*scale,dz=Math.sin(h)*scale;
    line(ctx,[x+dx*age,y+dz*age],[x+dx*(age+.16),y+dz*(age+.16)],2,col)
   }
  }
  const mark=G.touch;
  if(mark&&t-mark.tick<12){
   const [x,y]=proj(mark.x,mark.z,mark.y),col=mark.result==='block'?'#89e8ff':mark.result==='parry'?'#ffdc71':colors[mark.el];
   ctx.save();ctx.globalAlpha=1-(t-mark.tick)/12;
   if(mark.tip){
    const p=proj(mark.tip.x,mark.tip.z,mark.tip.y);
    if(Math.hypot(p[0]-x,p[1]-y)>scale*.13){
     line(ctx,p,[x,y],scale*.075,col);line(ctx,p,[x,y],2,'white')
    }
   }
   for(let i=0;i<8;i++){
    const a=i*pi/4+.24,l=scale*(i%2?.135:.215);
    line(ctx,[x+Math.cos(a)*4,y+Math.sin(a)*4],[x+l*Math.cos(a),y+l*Math.sin(a)],2,i%2?col:'#fff')
   }
   dot(ctx,x,y,4,'#fff');ctx.restore()
  }
  for(const s of flow.steam){
   if(G.units.some(o=>Math.hypot(o.x-s.x,o.z-s.z)<1.12))continue;
   const a=(flow.tick-s.t)/25;ctx.globalAlpha=.13*(1-a);dot(ctx,...proj(s.x+.14*a,s.z,1.9*a),scale*(.09+.27*a),'#e4f5ff')
  }
  ctx.globalAlpha=1
 }
 resize();return {draw,resize,backend:gl?'WebGL':'Canvas'}
}
