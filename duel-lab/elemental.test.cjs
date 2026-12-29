const assert=require('node:assert/strict');
global.THREE=require('./three.min.js');global.Currents=require('./flow.js');
const match=require('./combat.js'),spar=require('./exchange.js'),puppet=require('./movement.js');
const tick=(g,n)=>{for(let i=0;i<n;i++)g.step()};
const pair=(el,d=4)=>{const g=match(1,[el,1]);g.units.forEach((o,i)=>{o.x=(i?1:-1)*d/2;o.z=0;o.h=i?Math.PI:0});return g};
for(let el=0;el<4;el++){
 const g=pair(el);g.order(0,'heavy');tick(g,1);const wind=g.units[0].action.wind;
 tick(g,wind-1);const q=g.shots[0];assert.ok(q,'no cast '+el);assert.equal(q.kind,['wave','spear','vortex','fissure'][el]);
 const radius=q.r,heading=q.h;tick(g,9);
 if(el===0||el===2)assert.notEqual(q.h,heading);
 if(el===2)assert.ok(q.r>radius);
 if(el===3){tick(g,12);assert.ok(g.walls.length>0);assert.ok(g.walls.every(w=>g.units.every(o=>Math.hypot(w.x-o.x,w.z-o.z)>=w.r+.39-.01)))}
}
{
 const g=pair(3);g.order(0,'heavy');tick(g,49);
 assert.ok(g.walls.length);
 const wall=g.walls[0];g.units[1].x=wall.x+1.4;g.units[1].z=wall.z;g.units[1].h=Math.PI;g.units[1].st=100;g.units[1].open=0;g.units[1].stun=0;
 // A controlled incoming cast should hit stone before reaching the fighter.
 g.shots.length=0;g.shots.push({x:wall.x+.55,z:wall.z,h:Math.PI,owner:1,el:1,kind:'spear',speed:8,r:.24,life:40,power:1,age:0,bounce:0});
 g.step();assert.ok(!g.shots.length&&g.fx.some(f=>f.kind==='parry'&&Math.hypot(f.x-wall.x,f.z-wall.z)<.65),g.msg);
}
for(const [el,kind] of [['Earth','fissure'],['Water','wave'],['Fire','spear'],['Air','vortex']]){
 const s=spar({battle:'1v1',element:el,enemy:'Fire',seed:7});
 s.units[0].magic=-1;s.units[1].magic=999;s.units[0].x=-2;s.units[1].x=2;s.units.forEach(u=>u.y=0);
 let q;for(let i=0;i<100&&!q&&!s.result;i++){s.step();q=s.shots.find(q=>q.owner===0)}
 assert.equal(q?.kind,kind,el);assert.ok(s.flow.tick>0);
}
const idle=Array.from({length:4},(_,el)=>{const rig=puppet(),o={x:0,z:0,h:0,el,vx:0,vz:0};let p;for(let t=0;t<80;t++)p=rig.update(o,t);return p});
assert.ok(idle[3].base.y<idle[0].base.y&&idle[2].base.y>idle[0].base.y);
assert.ok(idle[1].spine.x-idle[1].base.x>idle[2].spine.x-idle[2].base.x);
assert.ok(idle[3].boots[0].distanceTo(idle[3].boots[1])>idle[2].boots[0].distanceTo(idle[2].boots[1]));
console.log('Distinct projectile signatures, stone interception, squad fluid and posture differentiation passed');
