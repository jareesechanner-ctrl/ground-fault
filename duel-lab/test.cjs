const assert=require('node:assert/strict'),spar=require('./exchange');
function sim(opts){
 const s=spar(opts);
 while(!s.result){
  s.step();
  assert.ok(s.time<60.1);
  for(const u of s.units){
   assert.ok(Number.isFinite(u.x+u.y+u.hp+u.energy+u.balance+u.calm));
   assert.ok(Math.abs(u.x)<=6.6&&Math.abs(u.y)<=5.3);
   if(s.walls.some(w=>Math.abs(u.x-w.x)<w.w/2&&Math.abs(u.y-w.y)<w.h/2))assert.fail(JSON.stringify([opts,s.time,u.x,u.y,u.hp]));
  }
 }
 const end=s.time;s.step();assert.equal(s.time,end);
 return s
}
for(const battle of ['1v1','1v2','1v3','1v4','2v3','4v4'])
 for(const floor of ['Court','Gate','Pillars'])
  for(const element of ['Earth','Fire','Air','Water']){
   const s=sim({element,battle,floor});
   assert.ok(s.units.some(u=>u.attacks>0),JSON.stringify({battle,floor,element}));
  }
assert.deepEqual(sim({seed:5}).units,sim({seed:5}).units);
console.log('72 matches and repeatability passed');
if(process.argv.includes('--balance')){
 for(const battle of ['1v2','1v3'])for(const floor of ['Court','Gate']){
  const trials=Array.from({length:20},(_,i)=>sim({battle,floor,seed:i+1}));
  console.log(battle,floor,trials.filter(s=>s.result==='Squad wins').length,'wins, mean duration',trials.reduce((t,s)=>t+s.time,0)/20)
 }
}
for(const battle of ['1v1','1v2','1v3','1v4','2v3','4v4'])
 for(const floor of ['Court','Gate','Pillars'])
  for(const element of ['Earth','Fire','Air','Water'])
   sim({element,battle,floor,directional:true});
function incoming(){
 const s=spar({battle:'1v1',directional:true});s.input('Manual');
 s.shots.push({x:-1.92,y:0,h:Math.PI,speed:6,owner:1,d:0,force:1,r:.32,reach:5,lane:'Right',curve:0,el:'Fire'});
 return s
}
const guard=incoming();assert.ok(guard.input('Right'));guard.step();
assert.equal(guard.shots[0].owner,0);assert.equal(guard.units[0].hp,100);
const wrong=incoming();wrong.input('Left');wrong.step();assert.ok(wrong.units[0].hp<100);
const dodge=incoming();dodge.input('Slip L');dodge.step();assert.equal(dodge.units[0].hp,100);
const shift=incoming();shift.shots.length=0;shift.units[0].magic=0;
assert.ok(shift.input('Cast'));assert.ok(shift.input('Left'));assert.ok(!shift.input('Right'));
const clash=incoming();clash.shots[0].x=0;
clash.shots.push({...clash.shots[0],h:0,owner:0,el:'Water',speed:7});
clash.step();assert.equal(clash.shots.length,1);assert.equal(clash.shots[0].el,'Water');
const whiff=incoming();whiff.shots[0].reach=.05;whiff.step();assert.ok(whiff.units[1].exposed>whiff.time);
console.log('72 directional matches, redirect, wrong guard, slip, form shift, water/fire and whiff passed');
