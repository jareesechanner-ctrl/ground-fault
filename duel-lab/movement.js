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
 const feet=[null,null],tails=[],lean=vec(),spring=vec(),recoil=vec(),vel=vec(),old=vec();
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
  if(reset){pelvisAngle=o.h;feet.fill(null);tails.length=0;spring.setScalar(0);lean.setScalar(0);vel.setScalar(0);recoil.setScalar(0)}
  const direction=speed>.18?Math.atan2(o.vz,o.vx):o.h-.32;
  let angle=deltaSafe(direction,o.h);
  if(Math.abs(angle)>1.7)angle-=Math.sign(angle)*Math.PI;
  pelvisAngle+=deltaSafe(o.h+angle*.78,pelvisAngle)*.21;
  const pf=vec(Math.cos(pelvisAngle),0,Math.sin(pelvisAngle)),ps=vec(-pf.z,0,pf.x);
  const a=o.action,n=a?a.lane:o.lane,hand=n===0?-1:1;
  const load=a?sat(a.age/(a.wind-3)):0,fire=a?sat((a.age-a.wind+3)/3):0;
  const settle=a?sat(1-(a.age-a.wind)/(a.end-a.wind)):0;
  const snap=fire*settle*settle,coil=load*(1-fire),kick=a?.kick?snap:0;
  const start=vec(o.x,0,o.z);
  if(o.impact&&o.impact!==impact){impact=o.impact;vel.add(vec(o.hitX*.021,0,o.hitZ*.021))}
  spring.addScaledVector(acc,.027).addScaledVector(v,.002).addScaledVector(lean,-.135).multiplyScalar(.72);
  lean.add(spring).clampLength(0,.22);
  vel.addScaledVector(recoil,-.13).multiplyScalar(.78);recoil.add(vel).clampLength(0,.31);
  const aim=(j,push)=>{
   const sign=j*2-1;
   const pt=add(add(start,ps,.208*sign),pf,-.214*sign);
   if(push)pt.addScaledVector(v,Math.min(.123,.48/(speed||1)));
   pt.y=.069;return pt
  };
  for(let j=0;j<2;j++)if(!feet[j])feet[j]={p:aim(j,false),phase:1};
  if(feet.every(q=>q.phase>=1)){
   let j=step%2;
   if(feet[1-j].p.distanceTo(aim(1-j,false))>feet[j].p.distanceTo(aim(j,false))+.18)j=1-j;
   if(feet[j].p.distanceTo(aim(j,false))>(speed>.2?.157:.085)){
    Object.assign(feet[j],{from:feet[j].p.clone(),to:aim(j,true),phase:0,duration:Math.max(4,Math.min(11,16/(speed+.3)))});
    step=1-j
   }
  }
  let bob=0;
  for(const foot of feet)if(foot.phase<1){
   const q=foot.phase=sat(foot.phase+1/foot.duration);
   foot.p=mix(foot.from,foot.to,q*q*(3-2*q));foot.p.y+=.137*Math.sin(q*Math.PI);bob=Math.sin(q*Math.PI)
  }
  const base=add(start,ps,(step-.5)*.054*bob);
  base.y=.724+.03*bob-.095*coil-.07*(o.dash?1:0)-.105*(o.stun?1:0)+.019*Math.sin(t*.078);
  const spine=add(add(add(base,f,.073+snap*.18-kick*.36),lean),recoil);
  spine.y+=.485-.09*lean.length()-.06*coil;
  const twist=(coil*.83-snap*.89)*hand-.24+Math.sin(t*.18)*speed*.019;
  const across=vec(-Math.sin(o.h+twist),0,Math.cos(o.h+twist));
  const neck=add(spine,f,.05);neck.y+=.143;
  const head=add(add(neck,f,.055),recoil,.32);head.y+=.14;
  const seg=[],dots=[],cloth=[],hands=[],boots=[];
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
   if(active&&a?.kick){
    const target=add(hip,f,.93);target.y=1.02;
    boot.lerp(add(hip,f,.45),coil*.73);boot.lerp(target,kick)
   }
   const reach=boot.clone().sub(hip);
   if(reach.length()>1.04&&!kick){
    const ground=Math.sqrt(Math.max(.05,.94*.94-reach.y*reach.y));
    reach.y=0;reach.setLength(ground);boot.x=hip.x+reach.x;boot.z=hip.z+reach.z;
    feet[j].p.copy(boot);feet[j].phase=1
   }
   const knee=joint(hip,boot,add(f,s,sign*.3),.462);
   stick(hip,knee,.15,'trouser');stick(knee,boot,.11,'shin');
   stick(boot,add(boot,pf,.174),.094,'dark');boots.push(boot);
   ball(shoulder,.167,'coat');
   const guard=o.guard?1:0;
   const palm=add(add(shoulder,f,j?.37:.465),s,-sign*(.088+.081*guard));
   palm.y=spine.y+.067+.176*guard+(active&&n===1?.105:0);
   if(active&&a&&!a.kick){
    const chamber=add(add(shoulder,f,-.04),s,sign*.122);chamber.y-=.184;
    const target=add(add(shoulder,f,.81),s,-.19*sign);target.y+=n===1?.107:-.04;
    palm.lerp(chamber,coil).lerp(target,snap)
   }
   if(o.stun)palm.addScaledVector(recoil,-.72);
   if(o.dash)palm.addScaledVector(v,-.065);
   const elbow=joint(shoulder,palm,add(vec(0,-1,0),s,sign*.84),.398);
   stick(shoulder,elbow,.113,'coat');stick(elbow,palm,.091,'skin');
   stick(mix(elbow,palm,.49),palm,.103,'trim');ball(palm,.109,'dark');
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
  return points={seg,dots,cloth,hands,boots,base,head,active:hands[hand===1?1:0],snap,coil}
 }
 return {update}
}
function deltaSafe(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
if(typeof module!=='undefined')module.exports=puppet;
