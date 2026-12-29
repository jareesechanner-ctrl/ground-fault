// Element indices follow Forms. Each row supplies two techniques per element.
const Roster=(()=>{
 const roles={
  Zoner:{walk:.88,dash:.9,range:1.43,guard:100,hp:100,cd:165,spacing:4.2,description:'Long reach · control lanes',kits:[
   ['Tidal wave','Ice slick'],['Expanding fire arc','Flame wall'],['Wind cutter','Updraft'],['Fissure line','Rock wall']]},
  Rushdown:{walk:1.1,dash:1.26,range:.81,guard:95,hp:100,cd:88,spacing:1.3,description:'Fast steps · quick recharge',kits:[
   ['Ice skate','Water whip'],['Fire jet','Spinning flame kick'],['Scooter blitz','Vortex pull'],['Seismic slide','Meteor lunge']]},
  Brawler:{walk:.86,dash:.86,range:.78,guard:135,hp:120,cd:138,spacing:1.52,description:'Armored startup · heavy guard damage',kits:[
   ['Pressure torrent','Ice gauntlet'],['Explosive palm','Blazing armor'],['Gale shockwave','Cyclone shield'],['Stone slam','Ground quake']]},
  Evader:{walk:1.06,dash:1.12,range:1,guard:90,hp:100,cd:120,spacing:2.45,description:'Extended dodge · wider parry window',kits:[
   ['Orbital redirect','Mist step'],['Flame reversal','Smoke dash'],['Wind deflect','Slipstream'],['Pillar counter','Dust sink']]}
 };
 const defaults=['Zoner','Rushdown','Evader','Brawler'];
 function equip(o,role){
  const kit=roles[role||defaults[o.el]];
  Object.assign(o,{role:role||defaults[o.el],kit,hp:kit.hp,grit:kit.guard,cd:[0,0],slip:0,specialGuard:0})
 }
 function special(o,slot){
  const style=o.role,el=o.el;
  const type=({Zoner:['shot','zone'],Brawler:['smash','quake'],Rushdown:['rush',['whip','spin','pull','meteor'][el]],Evader:['reflect','slip']})[style][slot];
  const kind=({shot:['wave','wheel','vortex','fissure'],zone:['wave','spear','vortex','fissure'],
   rush:['side','wheel','spin','stomp'],smash:['wave','punch','vortex','stomp'],
   quake:['punch','wheel','spin','stomp'],reflect:['wave','spear','spin','fissure'],
   slip:['sweep','wheel','spin','side']})[type]?.[el]||({whip:'wave',spin:'wheel',pull:'vortex',meteor:'stomp'})[type];
  return {type,slot,kind,name:o.kit.kits[el][slot],armor:style==='Brawler',gap:['rush','meteor','spin'].includes(type),
   wind:({Zoner:[20,21],Rushdown:[16,19],Brawler:[19,21],Evader:[14,17]})[style][slot]}
 }
 function zone(g,o,a){
  const d=Math.min(3.4,Math.max(1.45,a.range-.46)),h=a.h,c=Math.cos(h),s=Math.sin(h);
  for(let j=-1;j<=1;j++){
   const x=o.x+c*d-s*j*.85,z=o.z+s*d+c*j*.85;
   if(Math.hypot(x,z)>g.radius+.2)continue;
   if(o.el===3){
    if(g.units.every(u=>Math.hypot(x-u.x,z-u.z)>.85))g.walls.push({x,z,r:.46,owner:o.id,end:g.t+158})
   }else{
    if(!o.el)g.flow.ice(x,z);
    else g.zones.push({x,z,h,el:o.el,owner:o.id,end:g.t+135,r:.68})
   }
  }
 }
 function fields(g,o){
  const z=g.zones.find(b=>b.owner!==o.id&&Math.hypot(b.x-o.x,b.z-o.z)<b.r+.24);
  if(!z||o.dash||o.slip)return;
  if(z.el===1){o.scorch=22;if(g.t%15===0)o.hp=Math.max(0,o.hp-2)}
  else {o.vx+=Math.cos(z.h)*1.04;o.vz+=Math.sin(z.h)*1.04}
 }
 return {roles,equip,special,zone,fields}
})();
if(typeof module!=='undefined')module.exports=Roster;
