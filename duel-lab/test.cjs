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
const drill=spar({battle:'1v1',element:'Fire',enemy:'Water'});
let shaped=false,launched=false;
for(let i=0;i<400&&!drill.result;i++){
 drill.step();shaped||=drill.units.some(u=>u.form);launched||=drill.shots.length>0;
}
assert.ok(shaped&&launched);console.log('Automatic squad bending passed');
