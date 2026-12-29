const assert=require('node:assert/strict');
global.THREE=require('./three.min');global.Currents=require('./flow');
const duel=require('./combat'),roster=require('./roster');
function start(el,role,d){
 const g=duel(1,[el,1],16,[role,'Zoner']);
 g.units.forEach((o,i)=>Object.assign(o,{x:i?d/2:-d/2,z:0,h:i?Math.PI:0}));
 return g
}
function until(g,n){
 for(let k=0;k<n+100&&g.t<n;k++)g.step();
 assert.equal(g.t,n)
}
const names=new Set();
for(const role in roster.roles)for(let el=0;el<4;el++)for(const slot of [0,1]){
 const g=start(el,role,role==='Brawler'?1.46:3.6),[o,v]=g.units;
 const cmd=slot?'s2':'s1';
 g.order(0,cmd);g.step();
 const a=o.action;
 assert.ok(a.wind>=14&&a.wind<=21);
 assert.equal(a.spec.slot,slot);
 assert.ok(o.chi<43&&o.cd[slot]&&!o.cd[1-slot]);names.add(a.name);
 until(g,a.wind-1);
 assert.ok(!g.shots.length&&!g.zones.length&&!g.walls.length);
 assert.equal(v.hp,100);
 until(g,a.wind);
 if(role==='Zoner'){
  if(!slot)assert.equal(g.shots.length,1);
  else assert.ok((!el?g.flow.patches:el===3?g.walls:g.zones).length);
 }
 if(role==='Evader'){
  if(slot)assert.ok(o.slip&&o.x>v.x);
  else{
   g.shots.push({x:o.x+.5,z:0,h:Math.PI,owner:1,el:1,heavy:false,life:24,speed:7,r:.24,power:1,bounce:0});
   g.step();assert.equal(g.shots[0].owner,0);assert.equal(o.hp,100)
  }
 }
 if(role==='Rushdown'||role==='Brawler'||role==='Zoner'&&!slot){
  until(g,69);assert.ok(v.hp<100,a.name+' failed to connect')
 }
 for(const p of g.poses)for(const [a,b] of p.seg)assert.ok(Number.isFinite(a.length()+b.length()));
}
assert.equal(names.size,32);
for(const slot of ['s1','s2']){
 const g=start(3,'Brawler',1.4);
 g.order(0,slot);g.order(1,'light');until(g,14);
 assert.equal(g.units[0].hp,117);assert.ok(g.units[0].action.spec.armor);
 until(g,24);assert.ok(g.units[1].hp<100)
}
for(const role of Object.keys(roster.roles)){
 const g=start(1,role,3);g.order(0,'counter');g.step();
 assert.equal(g.units[0].parry,role==='Evader'?13:9);
 const h=start(1,role,3);h.order(0,'dash');until(h,13);
 assert.equal(h.units[0].slip>0,role==='Evader')
}
console.log('32 specials, armor, dodge, redirect, zones, Chi and cooldown checks passed')
