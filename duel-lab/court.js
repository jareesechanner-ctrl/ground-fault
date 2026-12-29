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
 const ramps=['#1766a5','#ab3929','#28836f','#a96425'];
 const palettes=colors.map((trim,i)=>({trim,coat:ramps[i],dark:'#111b2d',skin:['#bb7752','#e59d68','#ab6442','#885236'][i],trouser:'#202a3d',shin:ramps[i],hair:['#182139','#482229','#262b36','#37201a'][i]}));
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
  for(const [c,p,x,y,z] of [[0xffe0be,1.06,-5,8,3],[0x71cfff,1.38,1,3,-6],[0xb4e3ff,.32,5,2,1]]){
   const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);world.add(l)
  }
  const map=new T.CanvasTexture(floor);map.encoding=T.sRGBEncoding;
  ink=new T.CanvasTexture(fluid);ink.generateMipmaps=false;ink.minFilter=T.LinearFilter;
  const groundMesh=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({map}));
  groundMesh.rotation.x=-pi/2;world.add(groundMesh);
  const stream=new T.Mesh(groundMesh.geometry,new T.ShaderMaterial({
   uniforms:{field:{value:ink}},transparent:true,depthWrite:false,
   vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D field; varying vec2 uv0; void main(){vec4 p=texture2D(field,uv0*.969+.0155);float rim=clamp(length(vec2(dFdx(p.a),dFdy(p.a)))*14.,0.,.65); gl_FragColor=vec4(p.rgb+rim+floor(p.a*4.)*.045,p.a);}'
  }));
  stream.rotation.x=-pi/2;stream.position.y=.009;world.add(stream);
  const soft=document.createElement('canvas');soft.width=soft.height=64;
  const c=soft.getContext('2d',{willReadFrequently:true}),g=c.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,'#000d');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,64,64);
  const toon=new T.MeshToonMaterial();
  for(const [geo,mat] of [[new T.CylinderGeometry(.83,1.06,1,9),toon],[new T.SphereGeometry(1,12,8),toon],[new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(soft),depthWrite:false})],[new T.CylinderGeometry(.64,1,1,5),new T.MeshBasicMaterial()]]){
    const b=new T.InstancedMesh(geo,mat,128);b.frustumCulled=false;world.add(b);batch.push(b)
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
   const len=vec.length();tmp.scale.set(r,len+r*.54,r);tmp.quaternion.setFromUnitVectors(axis,vec.normalize())
  }else{tmp.position.copy(a);tmp.rotation.set(0,0,0);tmp.scale.setScalar(r)}
  tmp.updateMatrix();q.setMatrixAt(q.count,tmp.matrix);q.setColorAt(q.count++,col.set(c).convertSRGBToLinear())
 }
 function flatGround(){
  flat.fillStyle='#0b1420';flat.fillRect(0,0,W,H);
  // Tangent projection for the non-WebGL fallback. One blit per layer.
  const [x,y]=proj(0,0);
  flat.drawImage(floor,x-7*scale,y-6.58*scale,14*scale,13.16*scale);
  flat.drawImage(fluid,1.5,1.5,93,93,x-7*scale,y-6.58*scale,14*scale,13.16*scale)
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
  for(const [a,b,r,c] of p.seg)parts.push([a,b,r,palette[c],0]);
  for(const [a,r,c] of p.dots)parts.push([a,null,r,palette[c],1]);
  for(const [a,b,r] of p.cloth)parts.push([a,b,r,palette.trim,3]);
  if(gl){for(const v of parts)piece(...v);return}
  const depth=([p,q])=>p.y+p.z*.32+(q?q.y+q.z*.32:p.y+p.z*.32);
  parts.sort((a,b)=>depth(a)-depth(b));
  flat.lineCap='round';
  for(const [p,q,r,c] of parts){
    const [x,y]=proj(p.x,p.z,p.y),a=scale*r*1.03;
    if(q){
      const v=proj(q.x,q.z,q.y);
      line(flat,[x,y],v,a*2+1.6,'#081322');line(flat,[x,y],v,a*2,c);line(flat,[x-a*.36,y-a*.36],[v[0]-a*.36,v[1]-a*.36],a*.68,'#cce9ff36')
    }else{dot(flat,x,y,a+1,'#081322');dot(flat,x,y,a,c);dot(flat,x-a*.19,y-a*.31,a*.65,'#deefff23')}
  }
 }
 function arc(o,r,start,end,w,c){
  ctx.beginPath();for(let j=0;j<=18;j++){
   const h=o.h+start+(end-start)*j/18;
   ctx.lineTo(...proj(o.x+Math.cos(h)*r,o.z+Math.sin(h)*r,.025))
  }
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 function draw(G,poses,debug){
  const [a,b]=G.units,t=G.t,flow=G.flow;
  const wanted=Math.max(6.6,Math.abs(a.x-b.x)+3.35,(Math.abs(a.z-b.z)*1.2+5.25)*cam.aspect)+
   Math.max(0,...G.shots.map(q=>q.r*2.4));
  if(lastTick!==t){
   const s=lastTick<0||t<lastTick?1:.145;
   span+=(wanted-span)*(wanted>span?Math.max(s,.26):s);
   sx+=((a.x+b.x)/2-sx)*s;sz+=((a.z+b.z)/2-sz)*s;lastTick=t
  }
  scale=W/span;
  const range=span/(2*Math.tan(pi/10)*cam.aspect),pitch=70*pi/180,shake=G.trauma**2*.114;
  const x=sx+Math.sin(t*8)*shake,z=sz-.32+Math.cos(t*5)*shake;
  cam.position.set(x,.58+range*Math.sin(pitch),z+range*Math.cos(pitch));
  cam.lookAt(x,.58,z);cam.updateMatrixWorld();
  if(lastFlow!==flow.tick||!t){
   flow.pixels(pixels.data);fc.putImageData(pixels,0,0);if(gl)ink.needsUpdate=true;lastFlow=flow.tick
  }
  if(gl){for(const b of batch)b.count=0}else flatGround();
  G.units.forEach((o,i)=>models(o,poses[i]));
  if(gl){for(const b of batch){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}renderer.render(world,cam)}
  ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.textAlign='center';
  for(const o of G.units){
   const p=poses[o.id],col=colors[o.el];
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
   if(o.guard||o.parry)arc(o,.86,-1.05,1.05,o.parry?5:3,o.parry?'#fff':col);
   const [u,v]=proj(p.active.x,p.active.z,p.active.y);
   if(o.action||o.parry)glow(u,v,(o.action?.heavy?.38:.16)*scale,col);
   if(o.action?.heavy&&o.action.age<o.action.wind){
    const k=o.action.age/o.action.wind;
    for(let j=0;j<10;j++){
     const h=o.h+j*2.4+k*4,r=.46+.47*(1-k);
     glow(...proj(o.x+Math.cos(h)*r,o.z+Math.sin(h)*r,.3+k*.7),scale*(.045+.08*k),col)
    }
   }
   if(o.action&&o.action.age<o.action.wind)arc(o,1.055,-1.04,-1.04+2.08*o.action.age/o.action.wind,2.5,'#ffdb8a');
   const [ix,iy]=proj(o.x,o.z-1.04,1);
   ctx.font='bold 11px monospace';ctx.fillStyle='#07101ddd';
   const title=debug?o.phase+' '+(o.action?.age??o.stun)+' · '+Math.hypot(o.vx,o.vz).toFixed(1)+' m/s':o.open?'OPEN':o.parry?'REDIRECT':o.action?o.action.name.toUpperCase():o.id===0?'P1':G.mode===0?'CPU':'P2';
   const width=ctx.measureText(title).width+14;
   ctx.fillRect(ix-width/2,iy-13,width,18);ctx.fillStyle=o.open?'#ffd48b':col;ctx.fillText(title,ix,iy);
   if(debug){
    line(ctx,proj(o.x,o.z),proj(o.x+o.vx*.35,o.z+o.vz*.35),3,'#fff');
    for(const foot of p.boots)dot(ctx,...proj(foot.x,foot.z),3,'#ffe286')
   }
  }
  for(const q of G.shots){
   const c=colors[q.el];
   if(q.el===3){
    for(let j=-1;j<=1;j++){
     const [x,y]=proj(q.x-Math.sin(q.h)*j*.33,q.z+Math.cos(q.h)*j*.33,.25);
     ctx.save();ctx.translate(x,y);ctx.rotate(q.h+j*.3);ctx.fillStyle='#97672f';ctx.strokeStyle=c;ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(-.32*scale,-.17*scale);ctx.lineTo(.24*scale,-.16*scale);ctx.lineTo(.38*scale,0);ctx.lineTo(.17*scale,.17*scale);ctx.lineTo(-.24*scale,.13*scale);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
    }
    continue
   }
   if(q.el===2){
    for(let j=0;j<3;j++)arc(q,q.r-j*.13,t*.23+j*2,t*.23+j*2+3.7,3,c)
   }
   for(let k=5;k>=0;k--){
    const v={x:q.x-Math.cos(q.h)*(.7+k*.091),z:q.z-Math.sin(q.h)*(.7+k*.091),h:q.h};
    ctx.globalAlpha=1-k*.15;arc(v,.7,-q.r*1.5,q.r*1.5,Math.max(2,scale*.128),k?c:'#fff9eb')
   }
   ctx.globalAlpha=1;glow(...proj(q.x,q.z),scale*.34,c)
  }
  for(const e of G.fx){
   const age=(t-e.t)/25,[x,y]=proj(e.x,e.z,1),col=e.kind==='parry'?'#fff8ce':colors[e.el];
   ctx.globalAlpha=(1-age)**2;
   if(e.kind==='ribbon'){
    for(let j=0;j<3;j++)arc(e,e.r*(.6+age*.82+j*.1),-e.sweep,e.sweep,Math.max(1,scale*(.094-.025*j)),j===2?'#ffffff':col);
    continue
   }
   for(let j=0;j<12;j++){
    const h=j*2.4,dx=Math.cos(h)*scale,dz=Math.sin(h)*scale;
    line(ctx,[x+dx*age,y+dz*age],[x+dx*(age+.16),y+dz*(age+.16)],2,col)
   }
  }
  for(const s of flow.steam){
   const a=(flow.tick-s.t)/25;ctx.globalAlpha=.28*(1-a);dot(ctx,...proj(s.x+.14*a,s.z,1.9*a),scale*(.09+.27*a),'#e4f5ff')
  }
  ctx.globalAlpha=1
 }
 resize();return {draw,resize,backend:gl?'WebGL':'Canvas'}
}
