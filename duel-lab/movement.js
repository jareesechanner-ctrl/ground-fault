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
 // Fixed tick second-order followers. Steady ramp lag is (1-drag)/k - 1 ticks.
 const channels=new Map();
 function follow(id,target,k=.115,drag=.45){
  let q=channels.get(id);
  if(!q){q={x:target,v:0};channels.set(id,q)}
  q.v=drag*q.v+k*(target-q.x);
  return q.x+=q.v
 }
 const history=[];
 let gait=0,evade=0,evadeSign=1,wasDashing=false,wide=false,evadeHeading=0,kickLock=null,evadeFeet=null;
 function update(o,t,hz=60,rival=null){
  if(time===t)return points;
  const reset=time<0||time>t||t-time>5;time=t;
  const speed=Math.hypot(o.vx,o.vz),f=vec(Math.cos(o.h),0,Math.sin(o.h)),s=vec(-f.z,0,f.x);
  const v=vec(o.vx,0,o.vz),acc=v.clone().sub(old);old.copy(v);
  if(reset){channels.clear();history.length=0;gait=evade=0;wasDashing=false;kickLock=null;evadeFeet=null;wide=false;step=0;pelvisAngle=o.h;feet.fill(null);tails.length=0;trails[0].length=trails[1].length=0;spring.setScalar(0);lean.setScalar(0);vel.setScalar(0);recoil.setScalar(0)}
  const a=o.action,kind=a?.kind,hand=a?.hand||1;
  const water=o.el===0,fireStyle=o.el===1,air=o.el===2,earth=o.el===3;
  const smooth=x=>{x=sat(x);return x*x*(3-2*x)};
  const side=v.dot(s),forward=v.dot(f);
  const pace=sat(speed/3.5),rate=60/hz;
  gait+=Math.min(.53,speed*.125)*rate;
  const breathPhase=t*.047*rate+(o.id||0)*1.8;
  const breath=Math.sin(breathPhase),shift=Math.sin(breathPhase*.67),stride=Math.sin(gait)*pace;
  if(o.dash&&!wasDashing){
   evade=1;evadeSign=o.pivot?.sign||Math.sign(side)||hand;
   wide=o.pivot?.wide??(forward<-.4);
   evadeHeading=o.pivot?.h??Math.atan2(o.vz,o.vx)
  }
  wasDashing=!!o.dash;
  const q=1-evade,dip=smooth(q*8)*(1-smooth((q-.125)*4));
  const plant=smooth((q-.38)*4)*(1-smooth((q-.72)/.28));
  const turn=evadeSign*smooth(q/.43)*(1-smooth((q-.43)/.57));
  // Keep full rotations out of the lag spring. A 2π → 0 wrap must not
  // unwind the fighter backwards during the next recovery.
  const rotationAngle=air?0:turn*(wide?Math.PI:1.03);
  const castTurn=air&&['vortex','spin'].includes(kind)||fireStyle&&kind==='wheel';
  const cycle=castTurn?hand*smooth(a.age/a.wind):air&&evade>0?evadeSign*smooth(q/.86):0;
  const spin=cycle*Math.PI*2;
  const evadeDir=vec(Math.cos(evadeHeading),0,Math.sin(evadeHeading));
  evade=Math.max(0,evade-rate/20);
  // The hips start releasing early enough to pass the impulse through the ribs,
  // elbow and wrist by contact. Compress the delay for a ten-tick elbow.
  const wind=a?.wind||24,lag=Math.min(4.25,wind*.23);
  const contact=wind-lag*2,age=a?.age||0;
  const lead=a?smooth(age/contact):0,unwind=a?smooth((age-contact)/Math.max(3,lag*1.45)):0;
  const back=a?smooth((age-wind)/(a.end-wind)):0;
  const centre=['wave','stomp','reap','spear','fissure'].includes(kind);
  const drive=lead*(1-unwind)-(centre?.32:1)*unwind*(1-back);
  const torque=follow('root',hand*drive,.68,.18);
  const hipYaw=(earth?.035:.175)+Math.atan2(side,Math.abs(forward)+1.48)*.49;
  const travel=o.h+hipYaw+.13*stride+.052*shift;
  if(reset)pelvisAngle=travel;
  pelvisAngle+=deltaSafe(travel,pelvisAngle)*.49;
  const kicking=!!a?.kick,dt=age-wind;
  const kickPhase=dt<-3?'Chamber':dt<=1?'Snap':dt<=7?'Re-chamber':'Plant';
  const chamber=kicking?smooth(age/Math.max(1,wind-3))*(1-smooth((dt-7)/Math.max(1,a.end-wind-9))):0;
  const extension=kicking?smooth((dt+3)/3)*(1-smooth(dt/7)):0;
  const support=hand===1?0:1;
  const pivotYaw=-hand*Math.PI*.5*chamber;
  const hip=spin+pelvisAngle+torque*.58*(1-chamber)+pivotYaw+rotationAngle;
  const pf=vec(Math.cos(hip),0,Math.sin(hip)),ps=vec(-pf.z,0,pf.x);
  const stance=(earth?.59:water?.37:air?.32:.383)+.042*pace+.15*plant;
  const depth=(earth?.21:air?.445:.436)+.077*pace;
  // Damped angular chain, with continuous unwrapped yaw across the +/-pi seam.
  const gain=Math.min(.32,.55*rate/(lag+1));
  const delay=Math.round(lag*.68/rate);
  history.push(torque);
  while(history.length>delay+1)history.shift();
  const chest=follow('chest',history.length>delay?history[0]:0,.55*rate/(lag+1.85-delay*rate));
  const elbowDrive=follow('elbow',chest,.55*rate/(lag*.43+1));
  const wristDrive=follow('wrist',elbowDrive,.55*rate/(lag*.82+1));
  const ribs=follow('ribs',pelvisAngle,gain);
  const armYaw=follow('armYaw',ribs,.19*rate);
  const wristYaw=follow('wristYaw',armYaw,.16*rate);
  const pivot=kind==='spin'||kind==='wheel'||kind==='sweep';
  const load=a?smooth(a.age/Math.max(1,a.wind-3)):0;
  const fire=a?smooth((a.age-a.wind+3)/3):0;
  const after=a?sat((a.age-a.wind)/(a.end-a.wind)):0;
  const release=1-smooth(after),snap=fire*release,coil=load*(1-fire);
  const transfer=follow('transfer',unwind*(1-back)-lead*(1-unwind),.29,.36);

  const flight=o.toss?Math.sin(Math.PI*sat((32-o.reap)/20)):0;
  const fall=o.reap?sat(o.reap/12)*(o.toss?1:sat((t-o.impact)/6)):0;
  const start=vec(o.x,0,o.z);
  // In close quarters, fold the guard onto our side of the line of contact.
  const axisTo=rival?vec(rival.x-o.x,0,(rival.z??rival.y)-o.z):vec();
  const space=rival?axisTo.length():Infinity;
  axisTo.normalize();
  function limit(p,r){
   if(space<3){
    const excess=(p.x-o.x)*axisTo.x+(p.z-o.z)*axisTo.z-r;
    if(excess>0)p.addScaledVector(axisTo,-excess)
   }
   return p
  }
  const touch=space<2.6&&!rival.dash&&!rival.slip&&a&&!a.bolt&&kind!=='stomp'&&
    !['spear','vortex','fissure'].includes(kind)&&axisTo.dot(f)>.25?
    smooth((dt+4)/4)*(1-smooth(dt/5)):0;
  const plane=space*.5;
  let tip;

  if(o.impact&&o.impact!==impact){impact=o.impact;vel.add(vec(o.hitX*.021,0,o.hitZ*.021))}
  spring.addScaledVector(acc,.027).addScaledVector(v,.002).addScaledVector(lean,-.135).multiplyScalar(.72);
  lean.add(spring).clampLength(0,.22);
  vel.addScaledVector(recoil,-.13).multiplyScalar(.78);recoil.add(vel).clampLength(0,.31);
  const aim=(j,push)=>{
   const sign=j*2-1;
   const yaw=pelvisAngle;
   const pt=add(add(start,vec(-Math.sin(yaw),0,Math.cos(yaw)),stance*sign),
     vec(Math.cos(yaw),0,Math.sin(yaw)),-depth*sign);
   if(air&&!a&&!o.dash){
    const phase=t*rate*.079+j*Math.PI;
    pt.addScaledVector(s,.154*Math.sin(phase)).addScaledVector(f,.11*Math.cos(phase))
   }
   if(push){
    // Predict a curved landing point around the rival rather than cutting
    // straight across the circle during lateral travel.
    const lead=Math.min(.18,(.24+.21*pace)/(speed||1));
    pt.addScaledVector(v,lead).addScaledVector(f,side*side*lead*lead*.22);
   }
   pt.y=.069;return pt
  };
  for(let j=0;j<2;j++)if(!feet[j])feet[j]={p:aim(j,false),phase:1,yaw:pelvisAngle+(j?.76:-.1)};
  // Retain a world-space support point for the entire kick. Roll onto the
  // ball of the foot as the pelvis turns, then unwind after re-chambering.
  // A slow walk may already be in progress. Replace its old landing target
  // with two overlapping steps, first to the inside, then out to a wide base.
  if(o.dash===12&&o.pivot?.end){
   const trailing=feet[0].p.dot(evadeDir)<feet[1].p.dot(evadeDir)?0:1;
   evadeFeet=feet.map((foot,j)=>{
    const sign=j*2-1,end=o.pivot.end;
    const to=vec(end.x,.069,end.z).addScaledVector(
      vec(Math.cos(end.h),0,Math.sin(end.h)),-sign*.395)
      .addScaledVector(vec(-Math.sin(end.h),0,Math.cos(end.h)),sign*.443);
    foot.phase=1;foot.roll=0;
    return {from:foot.p.clone(),yaw:foot.yaw,to,first:j===trailing}
   })
  }
  if(!o.dash||kicking)evadeFeet=null;
  if(evadeFeet)feet.forEach((foot,j)=>{
   const step=evadeFeet[j],u=sat(((13-o.dash)-(step.first?1:4))/(step.first?6:8));
   const arch=Math.sin(Math.PI*u);
   foot.p=mix(step.from,step.to,smooth(u)).addScaledVector(vec(-evadeDir.z,0,evadeDir.x),arch*(j?.18:-.18));
   foot.p.y+=arch*.15;
   foot.yaw=step.yaw+deltaSafe(o.pivot.end.h+(j?.8:-.12),step.yaw)*smooth(u)+rotationAngle*.64;
  });
  if(!kicking)kickLock=null;
  if(kicking&&!kickLock){
   kickLock=feet.map(foot=>({p:foot.p.clone(),yaw:foot.yaw,root:start.clone()}));
   for(const foot of feet){foot.phase=1;foot.roll=0}
  }
  if(kicking){
   for(let j=0;j<2;j++){
    const foot=feet[j],lock=kickLock[j];
    if(a.gap){
     lock.p.add(start.clone().sub(lock.root));lock.root.copy(start)
    }
    foot.p.copy(lock.p);foot.p.y+=(.069-foot.p.y)*smooth(age/3);
    if(j===support&&hand<0){
     const advance=sat((start.clone().sub(lock.p).dot(f)-.12)/.5);
     const u=sat(age/(wind*.44));
     foot.p.addScaledVector(f,.41*advance*smooth(u));
     foot.p.y+=Math.sin(Math.PI*u)*.104*advance;
    }
    foot.yaw=lock.yaw+(j===support?pivotYaw:0)
   }
  }
  if(!evadeFeet&&!kicking&&feet.every(q=>q.phase>=1)){
   let j=speed>.2&&feet.every(q=>!q.from)?Number(forward>0):step%2;
   if(feet.some(q=>q.from)&&feet[1-j].p.distanceTo(aim(1-j,false))>feet[j].p.distanceTo(aim(j,false))+.18)j=1-j;
   if(feet[j].p.distanceTo(aim(j,false))>(speed>.2?.164:.13)){
    const foot=feet[j],to=aim(j,true),path=to.clone().sub(foot.p);
    const curl=vec(-path.z,0,path.x).normalize();
    if(curl.dot(ps)*(j?1:-1)<0)curl.negate();
    Object.assign(foot,{from:foot.p.clone(),to,curl:curl.multiplyScalar(Math.min(.14+.21*Math.abs(turn),path.length()*.32)),
      fromYaw:foot.yaw,toYaw:pelvisAngle+(j?.8:-.12)+Math.tanh(side)*.34,
      phase:0,duration:Math.max(3,Math.min(15,21/(speed+.4)))/rate});
    step=1-j
   }
  }
  let weight=0,stamp=null;
  for(const foot of feet)if(foot.phase<1){
   const q=foot.phase=sat(foot.phase+1/foot.duration),arc=Math.sin(q*Math.PI);
   foot.p=mix(foot.from,foot.to,smooth(q)).addScaledVector(foot.curl,arc);
   foot.p.y+=((earth?.153:air?.095:water?.017:.031)+.033*pace)*arc;
   if(earth&&q===1)stamp=foot.p.clone();
   foot.roll=.26*Math.sin((q-.5)*Math.PI)*arc;
   foot.yaw=foot.fromYaw+deltaSafe(foot.toYaw,foot.fromYaw)*smooth(q);
   weight=(step-.5)*arc;
  }
  const settle=follow('stance',pace,.2);
  const base=add(add(start,ps,.11*weight+.021*breath),pf,(earth?.006:.059)+transfer*.108+.036*shift);
  if(kicking){
   const anchor=feet[support].p;
   base.lerp(anchor,.54*chamber);
   base.addScaledVector(f,.11*extension)
  }
  limit(base,plane-.54);
  const sink=follow('sink',(a?.heavy||['wave','wheel','spin','stomp'].includes(kind)?.135:.088)*lead*(1-unwind),.26,.39);
  base.y=(earth?.437:air?.613:.543)-sink-.056*settle+.051*Math.abs(weight)*2+.047*Math.abs(turn)-.135*dip-.063*plant+.188*chamber
    -.06*(o.stun?1:0)+.016*breath;
  base.y+=flight*.65-.262*fall-(kind==='sweep'?.15*extension:0);
  const surge=follow('surge',unwind*(1-back)*(a?.kick?-.18:.18),gain);
  if(a?.spec?.type==='meteor'&&age<wind)base.y+=.31*Math.sin(Math.PI*age/wind);
  const spine=add(add(add(base,f,.073+surge+.024*Math.sin(breathPhase-.4)),lean),recoil);
  spine.addScaledVector(s,.024*Math.cos(breathPhase-.27));
  if(fireStyle&&!a)spine.addScaledVector(f,.15+.045*pace);
  if(air&&!a)spine.addScaledVector(f,-.055);
  spine.addScaledVector(f,-.55*fall);spine.y+=.485-.42*fall-.09*lean.length()-.055*sink/.13+.012*Math.sin(breathPhase-.32);
  spine.addScaledVector(evadeDir,.14*dip+.07*Math.abs(turn));
  const away=extension*(kind==='stomp'?.23:.39);
  spine.addScaledVector(f,-away-lean.dot(f)*extension);
  spine.y-=.12*extension;
  limit(spine,plane-.52);
  const rest=(earth?.10:water?.49:air?.56:.36)+.055*Math.sin(breathPhase-.33);
  const engaged=follow('engaged',lead*(1-back),.23);
  const returning=follow('return',unwind*(1-back),gain);
  const rotation=1.39*chest*(1-.34*returning*returning);
  const twist=(rest*(1-engaged)+deltaSafe(ribs,o.h+hipYaw)*.8+rotation)*(1-.82*Math.abs(turn))
    +follow('pivotChest',rotationAngle,.36,.33);
  const across=vec(-Math.sin(o.h+twist+spin),0,Math.cos(o.h+twist+spin));
  const neck=add(spine,f,.05);neck.y+=.143;
  const head=add(add(neck,f,.055),recoil,.32);head.y+=.14;head.addScaledVector(evadeDir,.097*dip);
  head.addScaledVector(f,-.14*extension);
  limit(head,plane-.46);
  const seg=[],dots=[],cloth=[],hands=[],boots=[],palms=[],elbows=[],knees=[],anchors=[];
  const stick=(p,q,r,color,profile=0)=>seg.push([p,q,r,color,profile]);
  const ball=(p,r,color)=>dots.push([p,r,color]);
  const tail=(i,p,length,weight)=>{
    // Verlet prediction with distance constraints. Store independent points so
    // a subsequent tick cannot mutate an earlier pose or a replay sample.
    const chain=tails[i]??=[],count=7,len=length*4.6/count;
    const wind=add(vec(-.006*f.x,-.007*weight,-.006*f.z),v,-.0018);
    for(let n=0;n<count;n++){
     const q=chain[n]??={pos:add(p,wind.clone().normalize(),len*(n+1))};
     const next=add(q.pos,q.pos.clone().sub(q.old||q.pos),.91).addScaledVector(wind,rate*rate)
       .addScaledVector(s,.002*Math.sin(t*.13*rate+i-n*.55));
     q.old=q.pos;q.pos=next
    }
    for(let pass=0;pass<4;pass++)for(let n=0;n<count;n++){
     const prev=n?chain[n-1].pos:p,b=chain[n].pos,d=b.clone().sub(prev);
     d.multiplyScalar((1-len/Math.max(.00001,d.length()))*(n?.5:1));
     if(n)prev.add(d);
     b.sub(d);b.y=Math.max(.03,b.y)
    }
    let prev=p;
    for(let n=0;n<count;n++){
     const b=chain[n].pos;
     b.sub(prev).setLength(len).add(prev);
     cloth.push([prev,b.clone(),.058-.007*n]);prev=b
    }
  };
  for(let j=0;j<2;j++){
   const sign=j*2-1,active=sign===hand,hip=add(base,ps,.137*sign),shoulder=add(spine,across,.305*sign);
   limit(shoulder,plane-.29);
   const boot=feet[j].p.clone();
   if(fall){const down=add(add(base,f,.67),s,sign*.25);down.y=.08+flight*1.2;boot.lerp(down,fall)}
   const airborne=active&&kicking;
   hip.y+=sign*hand*.102*extension;
   const arc=pivot?hand*(1.23*(1-smooth((dt+4)/4))-.98*smooth(dt/6)):0;
   const line=add(add(vec(),f,Math.cos(arc)),s,Math.sin(arc));
   if(airborne){
    // Ankle folds beneath the raised knee, then traces the heel's striking arc.
    const folded=add(add(hip,f,.219),s,sign*.116);
    folded.y=hip.y-.054;
    const lift={wheel:.48,spin:.27,sweep:-.57,stomp:-.87,side:.12}[kind]??.12;
    const direction=line.clone();direction.y=lift;
    if(kind==='stomp')direction.addScaledVector(f,-.61);
    const target=add(hip,direction.normalize(),.925);
    if(kind==='stomp'){
     const dy=hip.y-.072;
     target.copy(add(hip,f,Math.sqrt(Math.max(.01,.925**2-dy*dy))));target.y=.072
    }else target.y=Math.max(.072,target.y);
    boot.lerp(folded,chamber).lerp(target,extension)
   }
   for(const k of ['x','y','z']){
    const key='lift'+j+k;
    if(airborne)channels.set(key,{x:boot[k]-feet[j].p[k],v:0});
    else if(!fall)boot[k]+=follow(key,0,.39,.34)
   }
   if(evadeFeet){
    const d=boot.clone().sub(hip),max=Math.sqrt(Math.max(.05,.97*.97-d.y*d.y));
    d.y=0;d.clampLength(0,max);boot.x=hip.x+d.x;boot.z=hip.z+d.z;
   }
   const reach=boot.clone().sub(hip);
   if(reach.length()>1.04&&!evadeFeet&&!kicking&&!fall&&feet[j].phase>=1&&boot.y<.075){
    const ground=Math.sqrt(Math.max(.05,1.035*1.035-reach.y*reach.y));
    reach.y=0;reach.setLength(ground);boot.x=hip.x+reach.x;boot.z=hip.z+reach.z;
    feet[j].p.copy(boot);feet[j].p.y=.069
   }
   const toe=feet[j].yaw;
   const facing=vec(Math.cos(toe),feet[j].roll||0,Math.sin(toe));
   if(airborne)facing.lerp(line,chamber);
   if(airborne&&touch){
    const goal=add(start,axisTo,space-.68);goal.y=kind==='sweep'?.24:.88;
    goal.sub(hip).clampLength(0,.93).add(hip);
    boot.lerp(goal,touch);facing.lerp(axisTo,touch)
   }
   limit(boot,plane-.26+(airborne?touch*(plane-.42):0));
   if(airborne)tip=add(boot,facing,.25);
   const pole=add(facing,s,sign*(earth?.65:.27));
   if(airborne)pole.lerp(add(add(vec(0,1,0),f,.65),s,sign*.12),chamber);
   const knee=joint(hip,boot,pole,.465);
   limit(knee,plane-.135+(airborne?.17*touch:0));
   knees.push(knee);anchors.push(hip);
   stick(hip,knee,.163,'trouser',4);stick(knee,boot,.118,'shin',4);
   ball(knee,.119,'dark');
   for(const k of [.28,.47,.67])stick(mix(knee,boot,k),mix(knee,boot,k+.045),.132-k*.042,k===.28?'trim':'trouser');
   stick(mix(knee,boot,.78),boot,.097,'dark');
   stick(boot,add(boot,facing,.211),.092,'dark');boots.push(boot);
   ball(shoulder,.167,'coat');
   const front=sign===-1,breath=Math.sin(breathPhase-.71+.5*j);
   const drift=deltaSafe(wristYaw,pelvisAngle)*.66+.074*Math.sin(breathPhase-.8+j);
   const wf=vec(Math.cos(o.h+drift),0,Math.sin(o.h+drift)),ws=vec(-wf.z,0,wf.x);
   // Targets are in the fighter's facing frame, independent of the coiling chest.
   const target=(reach,width,lift)=>{const p=add(add(spine,wf,reach),ws,width);p.y+=lift;return p};
   const palm=front?target(.815+breath*.023,-.21+side*.022,-.027+breath*.035):
    target(.038,.378,-.347+breath*.023);
   if(!a&&!o.guard&&!o.parry){
    const phase=breathPhase+(j?Math.PI:0),fade=smooth(t*.07);
    if(water){palm.lerp(target(.47+.24*Math.cos(phase),sign*.36+.19*Math.sin(phase),-.12+.18*Math.sin(2*phase)),.7*fade)}
    if(earth){palm.copy(target(.43,sign*.41,.09));}
    if(fireStyle){palm.copy(target(front?.68:.27,sign*.26,front?.13:.23));}
    if(air){palm.copy(target(.46+.17*Math.cos(phase),sign*.55+.12*Math.sin(phase),.13+.13*Math.sin(phase)));}
   }
   const up=vec(0,1,0);
   const normal=front?add(f,up,.12):add(up,f,.32);
   if(earth&&(o.guardHeld||o.guard||o.parry)){
    palm.copy(target(.56,sign*.17,.19));normal.copy(f)
   }else if(o.guard||o.parry){
    const q=o.parry?1-o.parry/11:.44;
    palm.lerp(target(.57+Math.sin(q*Math.PI)*.14,sign*.155+.39*Math.sin(2*q*Math.PI),-.127+sign*.155),.95);
    normal.copy(add(f,s,.69*Math.sin(q*Math.PI*2)))
   }else if(a){
    const lagged=hand*wristDrive;
    const uncurl=sat((hand*elbowDrive-lagged)*-1.8);
    const loopBack=Math.sin(Math.PI*after);
    const u=sat((age-lag*1.55)/Math.max(1,wind-3-lag*1.55)),loop=Math.sin(Math.PI*u);
    const extent=smooth(u*2.2)*release;
    const cast=smooth((age-wind+4)/5);
    if(centre){
      // Figure eight from the open guard, draw both palms into the waist,
      // drive through, then open the arms during recovery.
      const lift=kind==='stomp'||kind==='fissure'?.26:kind==='spear'?.12:-.327;
      const chamber=target(.09+Math.sin(u*Math.PI)*.45,
       sign*(.36+.23*Math.sin(2*Math.PI*u))+hand*.095, lift+sign*.26*Math.sin(Math.PI*2*u)+loop*.17);
      const drive=target(.825+.085*Math.sin(2*Math.PI*after),sign*(.156+.38*Math.sin(after*Math.PI)),kind==='stomp'||kind==='fissure'?-.4:kind==='spear'?.13:.032);
      if(kind==='reap')drive.addScaledVector(s,-hand*.61*Math.sin(Math.PI*after));
      chamber.lerp(drive,cast);
      palm.lerp(chamber,extent);
      normal.lerp(kind==='stomp'?vec(0,-1,0):vec(0,1,0),extent).lerp(f,snap);
      if(kind==='stomp'||kind==='fissure')normal.addScaledVector(up,-.95*snap)
    }else{
      // Paired cloud hands. The following arm trails the leading palm,
      // travelling over the opposite lobe of a vertical figure eight.
      const phase=smooth((age-wind+(active?7:5))/14);
      const theta=hand*((1-phase)*2.52-1.22)+(active?0:sign*.21)+.41*wristDrive-hand*.24*Math.sin(after*Math.PI*2);
      const radius=(active?.89:.59)+uncurl*.09;
      const sideArc=radius*Math.sin(theta),reach=radius*Math.cos(theta);
      const lift=kind==='sweep'?-.37:kind==='wheel'?.147:-.087;
      const path=target(reach,sideArc+sign*.12,lift+sign*.255*Math.sin(2*theta)+.16*loop);
      if(kind==='elbow'&&active)path.lerp(target(.41,-.16*hand,.13),snap);
      palm.lerp(path,extent);
      normal.lerp(add(add(vec(),f,Math.sin(theta)*hand),s,-Math.cos(theta)*hand).addScaledVector(up,-.3*sign),extent);
    }
    palm.addScaledVector(s,sign*.163*loopBack*release);
    palm.y+=sign*.19*Math.sin(2*Math.PI*after)*release;
    normal.addScaledVector(ws,sign*(uncurl*.36-lagged*.24));
   }
   if(kicking&&!active){
    const counter=add(add(spine,f,-.89),s,sign*.38);
    counter.y-=.12;
    palm.lerp(counter,smooth((dt+4)/4)*(1-smooth(dt/9)))
   }
   if(kind==='punch'){
    const pop=smooth((dt+4)/4)*(1-smooth(dt/7));
    palm.copy(target(active?.10+.86*pop:.46-.40*pop,sign*(active?.21:.37),active?-.12+.18*pop:-.08-.12*pop));
    normal.copy(f)
   }
   if(cycle){
    const angle=o.h+spin+sign*1.21;
    const tip=add(spine,vec(Math.cos(angle),sign*.22,Math.sin(angle)),.88);
    palm.lerp(tip,Math.sin(cycle*Math.PI)**2)
   }else if(turn){
    const angle=o.h+rotationAngle+sign*1.1;
    const guide=add(spine,vec(Math.cos(angle),sign*.23,Math.sin(angle)),.87);
    palm.lerp(guide,Math.abs(turn))
   }
   if(a?.heavy&&age<wind){
    const charge=Math.sin(Math.PI*age/wind)**2;
    const shape=a.spec?.type;
    const wide=shape==='zone'||shape==='quake'||shape==='reflect';
    palm.addScaledVector(s,sign*(wide?.32:.145)*charge);
    palm.y+=charge*(wide?.32:shape==='smash'?-.21:active?.24:-.11)
   }
   // Filter targets relative to the moving spine, including interrupted casts.
   for(const k of ['x','y','z']){
    palm[k]=spine[k]+follow('p'+j+k,palm[k]-spine[k],.52,.32);
    normal[k]=follow('n'+j+k,normal[k],.48,.32)
   }
   if(o.stun)palm.addScaledVector(recoil,-.72);
   palm.addScaledVector(v,-.036*Math.abs(turn));
   const reaching=active&&!kicking?touch:0;
   if(reaching){
    const goal=add(start,axisTo,space-.54);goal.y=.97;
    palm.lerp(goal,reaching);normal.lerp(axisTo,reaching)
   }
   limit(palm,plane-.23+reaching*(plane-.31));
   const link=palm.clone().sub(shoulder).clampLength(.19,.836);
   palm.copy(add(shoulder,link));
   const elbow=joint(shoulder,palm,add(add(vec(0,-1,0),s,sign*.8+elbowDrive*.96),f,-.45*Math.abs(elbowDrive)),.423);
   if(kind==='elbow'&&active)elbow.lerp(add(shoulder,f,.45),snap);
   limit(elbow,plane-.13+reaching*.15);
   if(active&&!kicking)tip=kind==='elbow'?elbow:add(palm,axisTo,.105);
   elbows.push(elbow);
   stick(shoulder,elbow,.149,'coat',4);
   stick(mix(shoulder,elbow,.66),mix(shoulder,elbow,.77),.127,'trim');
   stick(elbow,palm,.112,'skin',4);
   stick(mix(elbow,palm,.39),palm,.098,'dark',4);
   stick(mix(elbow,palm,.72),mix(elbow,palm,.88),.086,'trim');
   // A palm plane is built from a normal, the fingers and the thumb.
   normal.normalize();
   const axis=add(up,f,-normal.y);axis.y=normal.dot(f)+Math.abs(normal.dot(s));axis.addScaledVector(normal,-axis.dot(normal));
   if(axis.lengthSq()<.001)axis.crossVectors(s,normal);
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
   if((a&&a.age<a.wind+6)||Math.abs(turn)>.04){
    const p=mix(elbow,palm,.68),r=.111+.075*coil;
    const theta=t*.37+sign*1.9;
    trail.push(add(add(p,width,r*Math.cos(theta)),normal,r*Math.sin(theta)));
   }else if(trail.length)trail.shift();
   if(trail.length>10)trail.shift();
   hands.push(palm);tail(j+1,mix(elbow,palm,.71),.093,.73)
  }
  stick(add(base,ps,-.14),add(base,ps,.14),.158,'trouser');
  // Wrapped jacket, crossover collar and spring-driven split tunic.
  const frontAxis=vec(across.z,0,-across.x);
  stick(base,spine,.278,'coat',5);
  stick(add(spine,across,-.242),add(spine,across,.242),.166,'coat');
  const waist=mix(base,spine,.22);
  for(const side of [-1,1]){
   const collar=add(add(spine,across,side*.161),frontAxis,.126);
   const hem=add(add(waist,across,-side*.124),frontAxis,.174);
   stick(collar,hem,.051,'dark');stick(add(collar,frontAxis,.044),add(hem,frontAxis,.046),.016,'trim');
   const seam=add(waist,ps,side*.111);
   const panel=add(add(base,ps,side*(.171+.067*chamber)),f,-.085);
   panel.y-=.196-.06*chamber;
   for(const k of ['x','y','z'])panel[k]=base[k]+follow('skirt'+side+k,panel[k]-base[k]-(k==='y'?0:v[k]*.024),.18,.69);
   stick(seam,panel,.163,'coat',6);
   stick(mix(seam,panel,.89),panel,.181,'dark');
  }
  stick(add(waist,vec(0,-.042,0)),add(waist,vec(0,.035,0)),.222,'dark');
  stick(waist,add(waist,vec(0,.03,0)),.231,'trim');
  stick(spine,neck,.125,'skin');
  tail(0,add(base,ps,-.18),.168,1);
  ball(head,.189,'skin');const hair=add(head,vec(0,.087,0));hair.addScaledVector(f,-.031);
  ball(hair,.204,'hair');stick(add(head,vec(0,.051,0)),add(head,vec(0,.092,0)),.207,'trim');
  if(water){
   for(let i=0;i<4;i++)ball(add(add(hair,f,-.155-.079*i),s,.028*Math.sin(i*3+t*.09)),.099-.012*i,'hair')
  }else if(earth){
   const knot=add(add(hair,f,-.102),vec(0,.156,0));ball(knot,.115,'hair');stick(add(hair,f,-.11),knot,.076,'trim')
  }else if(fireStyle){
   for(let i=-1;i<=1;i++)stick(add(hair,s,.087*i),add(add(add(hair,s,.106*i),f,-.27+.067*Math.abs(i)),vec(0,.112,0)),.089,'hair',4)
  }else stick(add(hair,f,.167),add(hair,f,-.19),.046,'trim');
  tail(3,add(hair,f,-.16),.127,.49);
  return points={tip,spin,stamp,kickPhase,extension,chamber,rotationAngle,footYaw:feet.map(b=>b.yaw),torque,chest,elbowDrive,wristDrive,hip,seg,dots,cloth,hands,boots,base,head,spine,twist,elbows,knees,anchors,palms,trails,active:(a?.kick?boots:hands)[hand===1?1:0],snap,coil}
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
   ctx.lineWidth=Math.max(1,size*.073*strength);ctx.globalAlpha=strength*.31;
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
   ctx.globalAlpha=.22*amount;ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,size*.077);ctx.stroke();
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

// Ground-plane cues preserve the team ring and face the fighter's target.
function formMark(ctx,project,o,el,color,seconds){
 const x=o.x,z=o.z??o.y;
 ctx.save();ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=2;ctx.globalAlpha=.8;
 const at=(a,r)=>project(x+r*Math.cos(o.h+a),z+r*Math.sin(o.h+a),.025);
 for(let i=0;i<(el===2?3:2);i++){
  const side=i?1:-1;
  ctx.beginPath();
  if(el===3){
   ctx.moveTo(...at(side*2.11,.86));ctx.lineTo(...at(side*1.05,.86));ctx.lineTo(...at(side*.82,.66))
  }else if(el===1){
   ctx.moveTo(...at(side*2.34,.75));ctx.lineTo(...at(side*1.32,.8));ctx.lineTo(...at(side*.085,.88))
  }else for(let n=0;n<=18;n++){
   const u=n/18;
   const a=el===2?i*Math.PI*2/3+seconds*2.2+u*1.43:i*Math.PI+u*2.48+seconds*.53;
   ctx.lineTo(...at(a,.76+.064*Math.sin(Math.PI*u)))
  }
  ctx.stroke()
 }
 ctx.restore()
}
