const assert=require('node:assert/strict');
global.THREE=require('./three.min');
global.Currents=require('./flow');
const duel=require('./combat'), squad=require('./exchange');
const names=['Water','Fire','Air','Earth'], types=['wave','spear','vortex','fissure'];
for(let i=0;i<4;i++)for(let j=0;j<4;j++){
 const g=duel(1,[i,j]);g.order(0,'heavy');
 for(let n=0;n<30&&!g.shots.length;n++)g.step();
 assert.equal(g.shots[0]?.kind,types[i]);
 const s=squad({element:names[i],enemy:names[j],battle:'1v1'});
 assert.deepEqual(s.units.map(u=>u.el),[names[i],names[j]]);
 for(let n=0;n<320&&!s.shots.length;n++)s.step();
 if([1,2].includes(i)&&[1,2].includes(j))assert.ok(s.gaps>0,"Rushdown mirrors should close with bending");
 else assert.ok(s.shots.length);
}
for(const i of [1,3]){
 const g=duel(1,[i,0]);g.order(0,'light');g.step();
 assert.equal(g.units[0].action.kind,'punch');
 assert.equal(g.units[0].action.wind,i===1?14:16)
}
const g=duel(1,[2,1]);g.order(0,'dash');let max=0;
for(let i=0;i<20;i++){g.step();max=Math.max(max,Math.abs(g.poses[0].spin))}
assert.ok(max>6.2);
console.log('16 duel and squad pairings, punch timing and full Air pivot passed');
