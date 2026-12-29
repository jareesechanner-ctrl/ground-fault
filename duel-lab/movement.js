// World-space foot locks, two-link limb solvers and damped follow-through.
// Angles are in XZ, Y is vertical. Points are shared by both renderers.
function puppet(){
 const V=THREE.Vector3,vec=(x=0,y=0,z=0)=>new V(x,y,z);
 const add=(p,d,k=1)=>p.clone().addScaledVector(d,k);
 const mix=(a,b,k)=>a.clone().lerp(b,k),sat=x=>Math.max(0,Math.min(1,x));
 function joint(a,b,pole,L){
  const line=b.clone().sub(a),r=Math.min(L*2,line.length());
  line.normalize();pole.addScaledVector(line,-line.dot(pole)).normalize();
  return add(mix(a,b,.5),pole,Math.sqrt(Math.max(.0004,L*L-r*r/4)))
 }
 const feet=[null,null],tails=[],trails=[[],[]],lean=vec(),spring=vec(),recoil=vec(),vel=vec(),old=vec();
 let pelvisAngle,impact=-1,step=0,time=-1,points;
 function follow(i,anchor,force,length){
  const a=tails[i]??={p:add(anchor,force,length),v:vec()};
  a.v.multiplyScalar(.78).addScaledVector(force,.019);
  a.p.add(a.v);
  const dir=a.p.clone().sub(anchor).normalize();
  a.v.addScaledVector(dir,-a.v.dot(dir)*.65);a.p.copy(anchor).addScaledVector(dir,length);
  return a.p.clone()
 }
 function update(o,t){
  if(time===t)return points;
  const reset=time<0||time>t||t-time>5;time=t;
  const speed=Math.hypot(o.vx,o.vz),f=vec(Math.cos(o.h),0,Math.sin(o.h)),s=vec(-f.z,0,f.x);
  const v=vec(o.vx,0,o.vz),acc=v.clone().sub(old);old.copy(v);
  if(reset){pelvisAngle=o.h;feet.fill(null);tails.length=0;trails[0].length=trails[1].length=0;spring.setScalar(0);lean.setScalar(0);vel.setScalar(0);recoil.setScalar(0)}
  const a=o.action,kind=a?.kind,hand=a?.hand||1;
  const water=o.el===0,air=o.el===2,earth=o.el===3;
  const smooth=x=>{x=sat(x);return x*x*(3-2*x)};
  const side=v.dot(s),forward=v.dot(f);
  // Short, outward steps follow a tangent. A back step never spins the pelvis.
  const hipYaw=(earth?.035:.175)+Math.atan2(side,Math.abs(forward)+1.48)*.49;
  if(reset)pelvisAngle=o.h+hipYaw;
  pelvisAngle+=deltaSafe(o.h+hipYaw,pelvisAngle)*.18;
  const pf=vec(Math.cos(pelvisAngle),0,Math.sin(pelvisAngle)),ps=vec(-pf.z,0,pf.x);
  const stance=earth?.525:water?.37:air?.35:.383;
  const depth=earth?.153:air?.419:.436;
  const pivot=kind==='spin'||kind==='wheel'||kind==='sweep';
  const load=a?smooth(a.age/Math.max(1,a.wind-3)):0;
  const fire=a?smooth((a.age-a.wind+3)/3):0;
  const after=a?sat((a.age-a.wind)/(a.end-a.wind)):0;
  const release=1-smooth(after),snap=fire*release,coil=load*(1-fire);
  const kick=a?.kick?snap:0,swing=a?Math.sin(sat((a.age-a.wind+7)/15)*Math.PI):0;
  const sweep=a?smooth((a.age-a.wind+6)/13):0;
  const transfer=fire*release-coil;
  const flight=o.toss?Math.sin(Math.PI*sat((32-o.reap)/20)):0;
  const fall=o.reap?sat(o.reap/12)*(o.toss?1:sat((t-o.impact)/6)):0;
  const start=vec(o.x,0,o.z);
  if(o.impact&&o.impact!==impact){impact=o.impact;vel.add(vec(o.hitX*.021,0,o.hitZ*.021))}
  spring.addScaledVector(acc,.027).addScaledVector(v,.002).addScaledVector(lean,-.135).multiplyScalar(.72);
  lean.add(spring).clampLength(0,.22);
  vel.addScaledVector(recoil,-.13).multiplyScalar(.78);recoil.add(vel).clampLength(0,.31);
  const aim=(j,push)=>{
   const sign=j*2-1;
   const pt=add(add(start,ps,stance*sign),pf,-depth*sign);
   if(push){
    // Predict a curved landing point around the rival rather than cutting
    // straight across the circle during lateral travel.
    const lead=Math.min(.122,.44/(speed||1));
    pt.addScaledVector(v,lead).addScaledVector(f,side*side*lead*lead*.22);
   }
   pt.y=.069;return pt
  };
  for(let j=0;j<2;j++)if(!feet[j])feet[j]={p:aim(j,false),phase:1,yaw:pelvisAngle+(j?.76:-.1)};
  if(feet.every(q=>q.phase>=1)){
   let j=step%2;
   if(feet[1-j].p.distanceTo(aim(1-j,false))>feet[j].p.distanceTo(aim(j,false))+.18)j=1-j;
   if(feet[j].p.distanceTo(aim(j,false))>(speed>.2?.164:.13)){
    const foot=feet[j],to=aim(j,true),path=to.clone().sub(foot.p);
    const curl=vec(-path.z,0,path.x).normalize();
    if(curl.dot(ps)*(j?1:-1)<0)curl.negate();
    Object.assign(foot,{from:foot.p.clone(),to,curl:curl.multiplyScalar(Math.min(.139,path.length()*.225)),
      fromYaw:foot.yaw,toYaw:pelvisAngle+(j?.8:-.12)+Math.tanh(side)*.34,
      phase:0,duration:Math.max(4,Math.min(12,17/(speed+.3)))});
    step=1-j
   }
  }
  let weight=0;
  for(const foot of feet)if(foot.phase<1){
   const q=foot.phase=sat(foot.phase+1/foot.duration),arc=Math.sin(q*Math.PI);
   foot.p=mix(foot.from,foot.to,smooth(q)).addScaledVector(foot.curl,arc);
   foot.p.y+=.039*arc;
   foot.yaw=foot.fromYaw+deltaSafe(foot.toYaw,foot.fromYaw)*smooth(q);
   weight=(step-.5)*arc;
  }
  const base=add(add(start,ps,.088*weight),pf,(earth?.006:.059)+transfer*.108);
  base.y=(earth?.478:air?.58:.543)-.053*coil-.045*(o.dash?1:0)-.06*(o.stun?1:0)+.008*Math.sin(t*.061);
  base.y+=flight*.65-.262*fall-(kind==='sweep'?.077*swing:0)+(kind==='spin'?.152*swing:0);
  const spine=add(add(add(base,f,.073+snap*.18-kick*.36),lean),recoil);
  spine.addScaledVector(f,-.55*fall);spine.y+=.485-.42*fall-.09*lean.length()-.06*coil;
  // Isolate the ribcage from the pelvis and return through the other side.
  const rest=(earth?.10:water?.49:air?.56:.36)+.055*Math.sin(t*.055);
  const wound=hand*Math.PI*75/180;
  const through=kind==='wave'||kind==='stomp'?.03:-hand*.79;
  const twist=rest+(wound-rest)*coil+(through-rest)*snap;
  const across=vec(-Math.sin(o.h+twist),0,Math.cos(o.h+twist));
  const neck=add(spine,f,.05);neck.y+=.143;
  const head=add(add(neck,f,.055),recoil,.32);head.y+=.14;
  const seg=[],dots=[],cloth=[],hands=[],boots=[],palms=[],elbows=[],knees=[],anchors=[];
  const stick=(p,q,r,color)=>seg.push([p,q,r,color]);
  const ball=(p,r,color)=>dots.push([p,r,color]);
  const tail=(i,p,length,weight)=>{
    let prev=p;
    for(let j=0;j<3;j++){
     const force=vec(-.45*f.x-o.vx*.26,-weight,-.45*f.z-o.vz*.26).addScaledVector(s,Math.sin(.15*t+i+j)*.37);
     const a=follow(i*3+j,prev,force,length);
     cloth.push([prev,a,.043-j*.009]);prev=a
    }
  };
  for(let j=0;j<2;j++){
   const sign=j*2-1,active=sign===hand,hip=add(base,ps,.137*sign),shoulder=add(spine,across,.305*sign);
   const boot=feet[j].p.clone();
   if(fall){const down=add(add(base,f,.67),s,sign*.25);down.y=.08+flight*1.2;boot.lerp(down,fall)}
   if(active&&a?.kick){
    const chamber=add(add(hip,f,.24),s,sign*.17);
    chamber.y=kind==='sweep'?.135:.68;
    const angle=pivot?sign*Math.max(-1.55,Math.min(1.55,(a.wind-a.age)*.18)):0;
    const target=add(add(hip,f,Math.cos(angle)*.94),s,Math.sin(angle)*.94);
    target.y=kind==='sweep'?.16:kind==='wheel'?1.31:1.02;
    if(kind==='stomp'){target.copy(add(hip,f,.5));target.y=.06}
    boot.lerp(chamber,coil).lerp(target,pivot?swing:kick)
   }
   const reach=boot.clone().sub(hip);
   if(reach.length()>1.04&&!kick){
    const ground=Math.sqrt(Math.max(.05,.94*.94-reach.y*reach.y));
    reach.y=0;reach.setLength(ground);boot.x=hip.x+reach.x;boot.z=hip.z+reach.z;
    feet[j].p.copy(boot);feet[j].phase=1
   }
   const toe=feet[j].yaw+(active?0:hand*.65*swing);
   const facing=vec(Math.cos(toe),0,Math.sin(toe));
   const knee=joint(hip,boot,add(facing,s,sign*(earth?.65:.27)),.465);
   knees.push(knee);anchors.push(hip);
   stick(hip,knee,.15,'trouser');stick(knee,boot,.11,'shin');
   stick(boot,add(boot,facing,.211),.092,'dark');boots.push(boot);
   ball(shoulder,.167,'coat');
   const front=sign===-1,breath=Math.sin(t*.057+.5*j);
   // Targets are in the fighter's facing frame, independent of the coiling chest.
   const target=(reach,width,lift)=>{const p=add(add(spine,f,reach),s,width);p.y+=lift;return p};
   const palm=front?target(.815+breath*.023,-.21+side*.022,-.027+breath*.035):
    target(.038,.378,-.347+breath*.023);
   const up=vec(0,1,0);
   const normal=front?add(f,up,.12):add(up,f,.32);
   if(o.guard||o.parry){
    const q=o.parry?1-o.parry/11:.44;
    palm.lerp(target(.57+Math.sin(q*Math.PI)*.14,sign*.155+.39*Math.sin(2*q*Math.PI),-.127+sign*.155),.95);
    normal.copy(add(f,s,.69*Math.sin(q*Math.PI*2)))
   }else if(a){
    const centre=kind==='wave'||kind==='stomp'||kind==='reap';
    const u=sat(a.age/Math.max(1,a.wind-3)),loop=Math.sin(Math.PI*u),extent=smooth(u*2.3)*release;
    if(centre){
      // Figure eight from the open guard, draw both palms into the waist,
      // drive through, then open the arms during recovery.
      const lift=kind==='stomp'?.26:-.327;
      const chamber=target(.09+Math.sin(u*Math.PI)*.45,
       sign*(.36+.23*Math.sin(2*Math.PI*u))+hand*.095, lift+sign*.26*Math.sin(Math.PI*2*u)+loop*.17);
      const drive=target(.802,sign*(.156+.38*Math.sin(after*Math.PI)),kind==='stomp'?-.4:.032);
      if(kind==='reap')drive.addScaledVector(s,-hand*.61*Math.sin(Math.PI*after));
      chamber.lerp(drive,fire);
      palm.lerp(chamber,extent);
      normal.lerp(kind==='stomp'?vec(0,-1,0):vec(0,1,0),extent).lerp(f,snap);
      if(kind==='stomp')normal.addScaledVector(up,-.95*snap)
    }else{
      // Paired cloud hands. The following arm trails the leading palm,
      // travelling over the opposite lobe of a vertical figure eight.
      const phase=smooth((a.age-a.wind+(active?7:5))/13);
      const theta=hand*((1-phase)*2.52-1.22)+(active?0:sign*.21);
      const radius=active?.89:.59;
      const sideArc=radius*Math.sin(theta),reach=radius*Math.cos(theta);
      const lift=kind==='sweep'?-.37:kind==='wheel'?.147:-.087;
      const path=target(reach,sideArc+sign*.12,lift+sign*.255*Math.sin(2*theta)+.16*loop);
      if(kind==='elbow'&&active)path.lerp(target(.41,-.16*hand,.13),snap);
      palm.lerp(path,extent);
      normal.lerp(vec(Math.sin(theta)*hand,-.3*sign,-Math.cos(theta)*hand),extent);
    }
   }
   if(o.stun)palm.addScaledVector(recoil,-.72);
   if(o.dash)palm.addScaledVector(v,-.046);
   const link=palm.clone().sub(shoulder).clampLength(.19,.836);
   palm.copy(add(shoulder,link));
   const elbow=joint(shoulder,palm,add(vec(0,-1,0),s,sign*.8),.423);
   if(kind==='elbow'&&active)elbow.lerp(add(shoulder,f,.45),snap);
   elbows.push(elbow);
   stick(shoulder,elbow,.112,'coat');stick(elbow,palm,.083,'skin');
   stick(mix(elbow,palm,.48),palm,.096,'trim');
   // A palm plane is built from a normal, the fingers and the thumb.
   normal.normalize();
   const axis=add(up,f,.48);axis.addScaledVector(normal,-axis.dot(normal));
   if(axis.lengthSq()<.001)axis.copy(s);
   axis.normalize();
   const width=vec().crossVectors(axis,normal).normalize();
   const heel=add(palm,axis,.035),knuckle=add(palm,axis,.139);
   for(let r=-1;r<=1;r++)stick(add(heel,width,r*.038),add(knuckle,width,r*.052),.038,'skin');
   for(let r=0;r<4;r++){
    const start=add(knuckle,width,(r-1.5)*.034);
    const end=add(add(start,axis,.092-.019*Math.abs(r-1)),width,(r-1.5)*.007);
    stick(start,end,.017,'skin')
   }
   stick(heel,add(add(heel,width,-sign*.105),axis,.072),.027,'skin');
   palms.push({normal,axis,width,centre:add(palm,axis,.098)});
   const trail=trails[j];
   if(a&&a.age<a.wind+6){
    const p=mix(elbow,palm,.68),r=.111+.075*coil;
    const theta=t*.37+sign*1.9;
    trail.push(add(add(p,width,r*Math.cos(theta)),normal,r*Math.sin(theta)));
   }else if(trail.length)trail.shift();
   if(trail.length>10)trail.shift();
   hands.push(palm);tail(j+1,mix(elbow,palm,.71),.093,.73)
  }
  stick(add(base,ps,-.14),add(base,ps,.14),.158,'trouser');
  stick(base,mix(base,spine,.62),.208,'dark');stick(mix(base,spine,.29),spine,.242,'coat');
  stick(add(spine,across,-.226),add(spine,across,.226),.174,'coat');
  stick(add(base,vec(0,.081,0)),add(base,vec(0,.15,0)),.211,'trim');
  tail(0,add(base,ps,-.18),.168,1);
  ball(head,.189,'skin');const hair=add(head,vec(0,.087,0));hair.addScaledVector(f,-.031);
  ball(hair,.204,'hair');stick(add(head,vec(0,.051,0)),add(head,vec(0,.092,0)),.207,'trim');
  if(o.el===0||o.el===2)ball(add(hair,f,-.18),.119,'hair');
  tail(3,add(hair,f,-.16),.127,.49);
  return points={seg,dots,cloth,hands,boots,base,head,spine,twist,elbows,knees,anchors,palms,trails,active:(a?.kick?boots:hands)[hand===1?1:0],snap,coil}
 }
 return {update}
}
function deltaSafe(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
if(typeof module!=='undefined')module.exports=puppet;

// Draw both twisting strands in the same local basis as the hand mesh.
function channel(ctx,pose,project,size,color,frame,amount){
 const map=p=>project(p.x,p.z,p.y);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 for(let j=0;j<2;j++){
  const {normal,centre,width}=pose.palms[j],elbow=pose.elbows[j],trail=pose.trails[j];
  for(let k=1;k<trail.length;k++){
   const strength=k/trail.length;
   ctx.lineWidth=Math.max(1,size*.073*strength);ctx.globalAlpha=strength*.47;
   ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(...map(trail[k-1]));ctx.lineTo(...map(trail[k]));ctx.stroke()
  }
  if(amount<=0)continue;
  for(let band=0;band<2;band++){
   ctx.beginPath();
   let end;
   for(let i=0;i<=18;i++){
    const k=i/18,phase=(frame*.33+k*5.2)*(j?1:-1)+band*Math.PI;
    const radius=.106+.069*Math.sin(k*Math.PI)+.034*amount;
    const p=elbow.clone().lerp(centre,.09+.99*k)
     .addScaledVector(normal,Math.cos(phase)*radius).addScaledVector(width,Math.sin(phase)*radius);
    end=map(p);ctx.lineTo(...end)
   }
   ctx.globalAlpha=.33*amount;ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,size*.077);ctx.stroke();
   ctx.globalAlpha=.78*amount;ctx.lineWidth=Math.max(.85,size*.019);ctx.stroke();
   ctx.fillStyle='#fffeef';ctx.beginPath();ctx.arc(...end,Math.max(1,size*.029),0,Math.PI*2);ctx.fill()
  }
  const [x,y]=map(centre),r=Math.max(1,size*.24);
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fcffff');g.addColorStop(.34,color);g.addColorStop(1,color+'00');
  ctx.fillStyle=g;ctx.globalAlpha=amount*.63;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
}
