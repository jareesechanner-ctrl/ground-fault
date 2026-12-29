const assert=require('node:assert/strict');
global.THREE=require('./three.min.js');
global.Currents=require('./flow.js');
const match=require('./combat.js'),puppet=require('./movement.js');
const ticks=(g,n)=>{const end=g.t+n;for(let i=0;i<n+120&&g.t<end&&!g.result;i++)g.step()};
function pair(d=1.05,el=0){
 const g=match(1,[el,1]);
 g.units.forEach((o,i)=>{o.x=i?d/2:-d/2;o.z=0;o.h=i?Math.PI:0});
 return g
}
for(const [d,k] of [[1.04,'elbow'],[1.63,'sweep'],[1.8,'side']]){
 const g=pair(d);g.guard(1,true);g.order(0,'light');g.step();
 const a=g.units[0].action;
 assert.equal(a.kind,k);ticks(g,a.wind-1);assert.equal(g.units[1].hp,100);assert.ok(g.units[1].guard);
}
{
 const g=pair();g.order(0,'throw');ticks(g,17);
 assert.ok(g.units[1].toss);assert.equal(g.units[1].hp,86);ticks(g,25);
 assert.ok(!g.units[1].toss&&g.units[1].x<g.units[0].x)
}
{
 const g=pair();g.order(0,'throw');ticks(g,10);g.order(1,'counter');ticks(g,7);
 assert.equal(g.msg,'Reversal');assert.ok(g.units[0].open)
}
for(const k of ['dash','feint']){
 const g=match(1);g.order(0,'heavy');ticks(g,8);g.order(0,k);g.step();
 assert.equal(g.units[0].action,null);assert.equal(!!g.units[0].dash,k==='dash')
}
for(const [el,k] of ['wave','wheel','spin','stomp'].entries()){
 const g=pair(1.55,el);g.order(0,'heavy');g.step();
 const a=g.units[0].action;assert.equal(a.kind,k);g.units[1].st=0;g.units[1].open=60;ticks(g,a.wind-1);
 const b=g.units[1];assert.ok(b.hp<100);
 if(el===1)assert.ok(b.scorch);
 if(el===2)assert.ok(b.vx>9);
 if(el===3)assert.ok(b.reap)
}
{
 const g=pair(4);g.order(0,'heavy');ticks(g,21);assert.equal(g.shots.length,1);
 ticks(g,25);assert.ok(g.units[1].vx<0);
}
{
 const g=pair(4);g.order(0,'heavy');ticks(g,21);
 for(let i=0;i<50&&g.shots.length&&g.units[1].x-g.shots[0].x>1.46;i++)g.step();
 g.order(1,'counter');ticks(g,7);assert.equal(g.shots[0]?.owner,1)
}
{
 const g=match(1);g.units[0].dx=1;ticks(g,8);g.order(0,'heavy');g.step();
 assert.ok(g.units[0].action.drive>.6);
 g.units[0].dx=0;ticks(g,21);assert.ok(g.shots[0].speed>7);
}
{
 const g=match(1);g.order(0,'light');ticks(g,18);assert.ok(g.units[0].open);
 const f=g.flow;f.splash(0,0,1,1,0,1,.8);f.splash(0,0,0,0,1,1,.8);f.step();
 assert.ok(f.steam.length);assert.ok(f.sample(0,0)[2]<.1)
}
{
 const g=match(1),o=g.units[0];o.dx=1;const rig=puppet();let last=rig.update(o,0),locks=0;
 for(let i=0;i<84;i++){
   g.step();const p=rig.update(o,g.t);if(p.boots.some((v,k)=>v.distanceTo(last.boots[k])<.001))locks++;
   last=p
 }
 assert.ok(locks>=80);console.log('Ticks with at least one fixed foot',locks,'/ 84')
}
for(let i=0;i<4;i++){
 const g=match(2,[i,(i+1)%4]),rig=[puppet(),puppet()],moves=new Set();
 for(let j=0;j<4000&&!g.result;j++){
   g.step();for(const o of g.units){
    const p=rig[o.id].update(o,g.t);
    assert.ok(Number.isFinite(p.head.x+p.active.z+o.hp+o.st));assert.ok(o.st>=0&&o.st<=100)
    if(o.action)moves.add(o.action.kind)
   }
 }
 assert.ok(g.result);console.log(g.result,g.t,[...moves])
}
{
 const g=match(1);g.order(0,'heavy');ticks(g,68);
 const [p,v]=g.units;assert.ok(Math.hypot(p.x-v.x,p.z-v.z)<1.56);
 g.order(0,'throw');ticks(g,17);assert.equal(g.msg,'Hip throw');
 console.log('Opening water pull into hip throw passed')
}
for(const hand of [-1,1])for(const kind of ['wave','wheel','spin']){
 const o={x:0,z:0,h:0,el:kind==='spin'?2:0,vx:0,vz:0},rig=puppet(),idle=rig.update(o,0);
 assert.ok(idle.boots[0].distanceTo(idle.boots[1])>1);
 assert.ok(kind==='spin'?idle.base.y>.6:idle.base.y<.6);
 if(kind==='spin')assert.ok(idle.hands.every(v=>v.y>idle.spine.y-.15));
 else assert.ok(idle.hands[0].x>.75&&idle.hands[1].y<idle.spine.y-.25);
 const paths=[[],[]],motion=[];
 for(let age=1;age<=44;age++){
  o.action={age,wind:24,end:47,hand,kind,kick:kind!=='wave'};
  const p=rig.update(o,age);
  motion.push(p);
  assert.equal(p.cloth.length,28);
  for(const [a,b,r] of p.cloth)assert.ok(a.distanceTo(b)<.12&&r>0);
  if(age===21){
   assert.ok(p.trails.every(t=>t.length));
  }
  if(age===24&&kind==='wave')assert.ok(p.palms.every(v=>v.centre.x>.95&&v.normal.x>.9));
  if(age>=16&&age<=32)p.palms.forEach((v,i)=>paths[i].push(v.centre.z));
 }
 const peak=k=>motion.slice(0,24).reduce((best,p,i)=>hand*p[k]>hand*motion[best][k]?i:best,0);
 const hips=peak('torque'),ribs=peak('chest'),elbow=peak('elbowDrive'),wrist=peak('wristDrive');
 assert.ok(ribs-hips>=4&&ribs-hips<=5);
 assert.ok(elbow>ribs&&elbow<wrist&&wrist-ribs>=4&&wrist-ribs<=5);
 assert.ok(Math.abs(motion[peak('twist')].twist*180/Math.PI-hand*75)<4);
 if(kind==='wave')assert.ok(motion[25].hands.every((v,i)=>v.x>motion[23].hands[i].x));
 if(kind!=='wave')assert.ok(paths.every(a=>Math.max(...a)-Math.min(...a)>.4));
}
console.log('Open guard, two-handed thrust and mirrored sweeps passed')
{
 // The new sidestep preserves distance throughout its arc, including the landing.
 for(const dz of [-1,1]){
  const g=pair(4),[o,v]=g.units;o.dz=dz;g.order(0,'dash');
  for(let i=0;i<12;i++){
   g.step();
   assert.ok(Math.abs(Math.hypot(o.x-v.x,o.z-v.z)-4)<.001);
   if(i===3)assert.ok(g.poses[0].base.y<.46);
  }
  assert.ok(o.z*dz>.95&&o.z*dz<1.03&&Math.hypot(o.vx,o.vz)<.5);
  assert.ok(g.poses[0].boots.every(b=>b.y<.071))
 }
 for(const [d,dx,dz] of [[4,-1,0],[1.2,0,1]]){
  const g=pair(d),o=g.units[0];o.dx=dx;o.dz=dz;g.order(0,'dash');
  ticks(g,10);const p=g.poses[0];
  assert.ok(Math.abs(p.rotationAngle)>3.1&&p.trails.every(t=>t.length>3));
  ticks(g,2);assert.ok(g.poses[0].boots[0].distanceTo(g.poses[0].boots[1])>1)
 }
 console.log('Orbital dodges, reverse and wide pivots passed')
}
for(const kind of ['wheel','spin','stomp','sweep','side'])for(const hand of [-1,1]){
 const rig=puppet(),o={x:0,z:0,h:0,vx:0,vz:0,el:1};
 const wind={wheel:24,spin:23,stomp:29,side:18,sweep:14}[kind],end=wind+(wind>20?23:17);
 const i=hand>0?1:0,j=1-i,frames=[rig.update(o,0)];
 for(let age=1;age<end;age++){
  o.action={age,wind,end,kind,hand,kick:true};
  frames.push(rig.update(o,age))
 }
 const load=frames[wind-3],hit=frames[wind],fold=frames[wind+7];
 for(const p of [load,fold]){
  assert.ok(p.knees[i].y>p.base.y+.32);
  assert.ok(p.boots[i].distanceTo(p.anchors[i])<.3)
 }
 assert.ok(hit.boots[i].distanceTo(hit.anchors[i])>.88);
 assert.ok(Math.abs(Math.abs(load.footYaw[j]-frames[0].footYaw[j])-Math.PI/2)<.001);
 assert.ok(load.boots[j].distanceTo(fold.boots[j])<.001);
 assert.ok(hit.spine.x<hit.base.x-.15&&hit.hands[j].x<hit.base.x-.4);
 assert.ok(frames[end-2].boots[i].y<.071)
}
{
 const g=pair(2,1);g.order(0,'heavy');ticks(g,21);
 const foot=g.poses[0].active,ring=g.fx.find(e=>e.kind==='foot');
 assert.ok(ring&&Math.hypot(foot.x-ring.x,foot.z-ring.z)<.001);
 ticks(g,30);assert.ok(g.fx.some(e=>e.kind==="foot"&&e.t===g.t))
}
console.log('Ten mirrored kicks, support pivot, counterbalance and foot ripples passed')
