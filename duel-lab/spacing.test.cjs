const assert=require('node:assert/strict');
global.THREE=require('./three.min');global.Currents=require('./flow');
const duel=require('./combat'),squad=require('./exchange'),roster=require('./roster');
for(const style of ['Zoner','Brawler']){
 const g=duel(2,[0,1],415,[style,'Rushdown']);
 let close=0;
 while(!g.result){
  g.step();const [a,b]=g.units,[u,v]=g.poses;
  const d=Math.hypot(a.x-b.x,a.z-b.z);
  assert.ok(d>1.535,'Root overlap at '+g.t);
  assert.ok(Math.hypot(u.head.x-v.head.x,u.head.z-v.head.z)>.90,'Head overlap at '+g.t);
  if(d<1.8)close++;
 }
 assert.ok(close>0)
}
for(let i=0;i<8;i++){
 const g=duel(1,[1,0],415,['Rushdown','Brawler']);
 const h=i*Math.PI/4,c=Math.cos(h),s=Math.sin(h);
 g.units.forEach((o,j)=>Object.assign(o,{x:(j?1:-1)*1.95*c,z:(j?1:-1)*1.95*s,h:h+j*Math.PI}));
 g.order(0,'s1');
 for(let n=0;n<15;n++)g.step();
 assert.equal(g.touch,undefined);
 g.step();assert.equal(g.touch.kind,'wheel');
 assert.ok(Math.hypot(g.touch.tip.x-g.units[1].x,g.touch.tip.z-g.units[1].z)>.34);
 assert.ok(g.touch.tip.distanceTo(g.poses[1].spine)<1.1)
}
for(const style of Object.keys(roster.roles)){
 const g=squad({battle:'4v4',order:'Relay',style,rivalStyle:style,slots:{1:'Evader'}});
 assert.equal(g.units[1].style,'Evader');
 for(let n=0;n<1000&&!g.result;n++){
  g.step();
  for(const u of g.units)for(const v of g.units)if(u.hp&&v.hp&&v.side!==u.side)
   assert.ok(Math.hypot(u.x-v.x,u.y-v.y)>1.36)
 }
 for(const i of [0,4])assert.equal(g.units[i].style,style);
 for(const slot of [0,1])assert.ok([0,4].some(i=>g.units[i].cd[slot]>0),style)
}
console.log('Watch CPU spacing, eight Fire Jet angles and squad builds passed')
