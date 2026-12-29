const assert=require('node:assert/strict');
global.THREE=require('./three.min.js');
global.Currents=require('./flow.js');
const match=require('./combat.js'),puppet=require('./movement.js');
const ticks=(g,n)=>{for(let i=0;i<n;i++)g.step()};
function pair(classic=false){
 const g=match(1,classic);
 g.units.forEach((o,i)=>{o.x=i?.65:-.65;o.z=0;o.h=i?Math.PI:0});
 return g
}
{
 const g=pair();g.order(0,0);g.order(0,'light');ticks(g,11);
 assert.equal(g.units[0].phase,'Snap');assert.equal(g.units[1].hp,100);
 ticks(g,3);assert.ok(g.units[1].hp<100);assert.ok(g.stop);
 ticks(g,4);assert.equal(g.units[0].phase,'Recover')
}
for(const classic of [true,false]){
 const g=pair(classic);g.order(0,'light');ticks(g,14);
 assert.equal(g.units[1].hp,100);assert.ok(g.units[1].st<100);
}
{
 const g=pair(true);g.order(0,0);g.order(0,'light');ticks(g,14);
 assert.equal(g.units[1].hp,100)
}
{
 const g=pair();g.order(0,'light');ticks(g,10);g.order(1,'heavy');ticks(g,4);
 assert.equal(g.msg,'Deflect');assert.ok(g.units[0].open)
}
for(const key of ['dash','feint']){
 const g=match(1);g.order(0,'heavy');ticks(g,8);g.order(0,0);
 assert.equal(g.units[0].action.lane,0);g.order(0,key);ticks(g,1);
 assert.equal(g.units[0].action,null);assert.equal(!!g.units[0].dash,key==='dash')
}
{
 const g=match(1,false);g.order(0,'heavy');ticks(g,32);
 while(g.shots.length&&Math.hypot(g.shots[0].x-g.units[1].x,g.shots[0].z-g.units[1].z)>1.1)g.step();
 g.order(1,'heavy');ticks(g,7);assert.equal(g.shots[0]?.owner,1)
}
{
 const g=match(1);g.units[0].dx=1;ticks(g,8);g.order(0,'heavy');g.step();
 assert.ok(g.units[0].action.drive>.6);
 g.units[0].dx=0;ticks(g,32);assert.ok(g.shots[0].speed>7);
}
{
 const g=match(1);g.order(0,'light');ticks(g,14);assert.ok(g.units[0].open);
 const f=g.flow;f.splash(0,0,1,1,0,1,.8);f.splash(0,0,0,0,1,1,.8);f.step();
 assert.ok(f.steam.length);assert.ok(f.sample(0,0)[2]<.1)
}
{
 const g=match(1),o=g.units[0];o.dx=1;const rig=puppet();let last=rig.update(o,0),locks=0;
 for(let i=0;i<84;i++){
   g.step();const p=rig.update(o,g.t);if(p.boots.some((v,k)=>v.distanceTo(last.boots[k])<.001))locks++;
   last=p
 }
 assert.ok(locks>65);console.log('Ticks with at least one fixed foot',locks,'/ 84')
}
const times=[];
for(const classic of [true,false]){
 const g=match(2,classic),rig=[puppet(),puppet()];
 for(let i=0;i<4000&&!g.result;i++){
  const t=performance.now();g.step();for(const o of g.units){
   const p=rig[o.id].update(o,g.t);
   assert.ok(Number.isFinite(p.head.x+p.active.z+o.hp+o.st));assert.ok(o.st>=0&&o.st<=100)
  }
  times.push(performance.now()-t)
 }
 assert.ok(g.result);console.log(classic?'Classic':'Directional',g.result,g.t)
}
times.sort((a,b)=>a-b);console.log('Simulation + two rigs p95 (ms)',times[Math.floor(times.length*.95)].toFixed(3))
