const assert=require('node:assert/strict');
global.THREE=require('./three.min');global.Currents=require('./flow');
const duel=require('./combat'),squad=require('./exchange');
function pair(i=1,d=4){
 const g=duel(1,[i,0]);
 g.units.forEach((u,j)=>Object.assign(u,{x:j?d/2:-d/2,z:0,h:j?Math.PI:0}));
 return g
}
function ticks(g,n){
 const until=g.t+n;for(let i=0;i<n+100&&g.t<until&&!g.result;i++)g.step()
}
function projectile(x,h,owner,heavy,el=owner){
 return {x,z:0,h,owner,heavy,el,r:.24,age:0,speed:6,power:1,life:42,bounce:0,curve:0,kind:heavy?'wave':'bolt'}
}
for(const i of [0,1,2,3]){
 const g=pair(i),[u,v]=g.units;
 u.dx=1;g.order(0,'heavy');ticks(g,1);
 assert.ok(u.action.gap&&u.chi<44);const wind=u.action.wind;
 u.dx=0;ticks(g,Math.floor(wind/2));
 if(i===2)assert.ok(Math.abs(u.z)>1.2);
 if(i===3){
  g.shots.push(projectile(u.x+.64,Math.PI,1,false));
  ticks(g,1);assert.ok(!u.action.shield&&u.hp===u.kit.hp)
 }
 ticks(g,wind-g.t+18);assert.ok(v.hp<100,'Approach '+i);
 if(i===0)assert.ok(v.x<1.9);
}
for(const command of ['dash','heavy','gap']){
 const g=pair(1,1.16);g.guard(1,true);g.order(0,'light');ticks(g,14);
 assert.equal(g.units[1].hp,100);g.order(0,command);ticks(g,1);
 assert.ok(command==='dash'?g.units[0].dash:g.units[0].action.heavy)
}
for(const wait of [6,7]){
 const g=pair();g.units[0].stun=wait;g.order(0,'light');ticks(g,wait);
 assert.equal(!!g.units[0].action,wait===6)
}
for(const [a,b] of [[false,false],[false,true],[true,false],[true,true]]){
 const g=pair();g.shots.push(projectile(-.3,0,0,a),projectile(.3,Math.PI,1,b));ticks(g,1);
 assert.ok(g.flow.steam.length);
 if(a!==b)assert.ok(g.shots.length===1&&g.shots[0].power<1&&g.shots[0].heavy);
 else assert.equal(g.shots.length,0);
 if(a&&b)assert.ok(g.units[0].vx<0&&g.units[1].vx>0)
}
for(const rim of [false,true]){
 const g=pair(1,1.4),[u,v]=g.units;
 if(rim){v.x=4.68;u.x=3.28}
 v.grit=1;g.guard(1,true);g.order(0,'heavy');ticks(g,21);
 assert.equal(v.broken,72);ticks(g,2);assert.equal(v.hp===0,rim);
 if(!rim){ticks(g,70);assert.ok(!v.broken&&v.grit>=40)}
}
{
 const g=pair(),[u]=g.units;
 g.order(0,'dash');g.order(0,'light');ticks(g,1);assert.ok(u.action.gap);
}
{
 const g=pair(),[u]=g.units;u.st=45;u.chi=20;u.dz=1;
 g.shots.push(projectile(u.x+.85,Math.PI,1,false));g.order(0,'dash');ticks(g,2);
 assert.ok(u.boost&&u.st>=45&&u.chi>30)
}
{
 const g=pair(),[u]=g.units;u.dz=1;g.order(0,'heavy');ticks(g,1);
 g.units[1].z=3;ticks(g,18);assert.ok(u.h>.25&&u.h<=Math.PI*25/180+.001)
}
let joins=0;
for(let seed=1;seed<=8;seed++){
 const s=squad({battle:'4v4',order:'Relay',seed});
 while(!s.result){
  s.step();
  for(const u of s.units){
   assert.ok(Math.hypot(u.x,u.y)<=s.radius+.0001);
   assert.ok(u.chi>=0&&u.chi<=100&&u.grit>=0&&u.grit<=u.kit.guard)
  }
 }
 joins+=s.relays
}
assert.ok(joins>0);console.log(joins,'combined handoffs in 8 full 4v4 simulations')
