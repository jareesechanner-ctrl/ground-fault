const assert=require('node:assert/strict');global.THREE=require('./three.min.js');global.Currents=require('./flow');const match=require('./combat');
function pair(d=1.05){const g=match(1,[0,1]);g.units.forEach((o,i)=>{o.x=i?d/2:-d/2;o.z=0;o.h=i?Math.PI:0});return g}
const step=(g,n)=>{const until=g.t+n;while(g.t<until&&!g.result)g.step()};
{
 const g=pair();g.order(0,'light');step(g,13);assert.equal(g.units[1].hp,100);assert.equal(g.units[0].state,'Startup');step(g,1);assert.equal(g.units[1].hp,91);assert.equal(g.units[0].state,'Active');assert.equal(g.units[1].state,'HitStun');assert.equal(g.hitstop,4);const t=g.t;for(let i=0;i<4;i++)g.step();assert.equal(g.t,t);g.step();assert.equal(g.t,t+1);assert.equal(g.units[0].state,'Recovery');
}
{
 const g=pair();g.order(0,'light');g.order(1,'heavy');step(g,14);assert.equal(g.units[1].hp,88);assert.equal(g.msg,'Counter hit');assert.equal(g.hitstop,6);assert.equal(g.units[1].action,null);
}
{
 const g=pair();g.guard(1,true);g.order(0,'light');step(g,14);assert.equal(g.units[1].hp,100);assert.equal(g.units[1].state,'BlockStun');assert.equal(g.impactKind,'guard');
 const rear=pair();rear.units[1].h=0;rear.guard(1,true);rear.order(0,'light');step(rear,14);assert.equal(rear.units[1].hp,91);
}
{
 const g=pair();g.order(0,'light');step(g,8);g.order(1,'counter');step(g,6);assert.equal(g.units[1].hp,100);assert.equal(g.units[1].state,'ParrySuccess');assert.equal(g.units[0].action,null);assert.equal(g.hitstop,7);assert.equal(g.impactKind,'parry');
 const early=pair();early.order(0,'light');early.order(1,'counter');step(early,14);assert.ok(early.units[1].hp<100);
}
{
 const g=pair(4);for(let i=0;i<90;i++){g.flow.splash(g.units[0].x,0,0,0,1,1,.8);g.step()}assert.equal(g.units[0].hp,100);assert.equal(g.units[1].hp,100);
 assert.ok(match.capsule({x:-1,z:0},{x:1,z:0},{x:0,z:0},.1));assert.ok(!match.capsule({x:-1,z:0},{x:1,z:0},{x:0,z:.5},.1));
}
console.log('Active timing, recovery, directional guard, startup counter damage, timed parry, frozen ticks, capsule and visual-only fluid passed');
