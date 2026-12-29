// One tick is one 60 Hz simulation frame. Only the last three wind-up
// frames extend the limb. Recovery cannot be cancelled.
const Forms=['Water','Fire','Air','Earth'],Lanes=['Left','Centre','Right'];
const cap=(x,a,b)=>Math.max(a,Math.min(b,x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const yaw=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x);
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function match(mode=0,classic=true,types=[0,1],seed=421){
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const flow=new Currents(),units=types.map((el,id)=>({
  id,el,x:id?2.05:-2.05,z:id?-.48:.48,h:id?Math.PI-.23:-.23,vx:0,vz:0,dx:0,dz:0,
  hp:100,st:100,lane:1,action:null,open:0,stun:0,guard:0,dash:0,lock:0,
  parry:0,queued:null,think:8,circle:id?1:-1,plan:'Read',hitX:0,hitZ:0,phase:'Ready',
  knee:0,impact:0,steps:0
 }));
 const shots=[],fx=[],G={units,flow,shots,fx,t:0,stop:0,trauma:0,msg:'',expires:0,result:'',step,order,classic,mode};
 function event(text){G.msg=text;G.expires=G.t+52}
 function flash(x,z,el,kind='hit'){
   fx.push({x,z,el,kind,t:G.t});if(fx.length>36)fx.shift()
 }
 function order(id,k){
  const o=units[id];
  if(!o||G.result||!o.hp)return;
  if(typeof k==='number'){
   if(o.stun||o.open)return;
   const a=o.action;
   if(a&&a.heavy&&a.age<a.wind-7&&a.lane!==k&&!a.changed&&o.st>=5){
    a.lane=k;a.age=Math.max(0,a.wind-14);a.changed=true;o.st-=5;event('Form shift')
   }
   if(!a||a.lane===k)o.lane=k;
  }else o.queued={k,end:G.t+7}
 }
 function intent(o,v){
  if(o.st<22)o.rest=true;else if(o.st>58)o.rest=false;
  const d=distance(o,v),a=v.action,low=o.rest;
  if(o.think--<=0){
   o.think=6+(rand()*7|0);
   if(rand()<.17)o.circle*=-1;
   const incoming=shots.find(q=>q.owner!==o.id&&distance(o,q)<2.45);
   const threat=incoming||(a&&a.age<a.wind&&a.age>5&&d<2.8?a:null);
   if(o.action){
    if(o.action.heavy&&o.action.age<o.action.wind-8&&v.lane===o.action.lane&&rand()<.33){
     if(rand()<.4)order(o.id,'feint');else order(o.id,(v.lane+1)%3)
    }
   }else if(threat){
    o.plan='Read';
    if(rand()<.75)order(o.id,threat.lane);
    if(!low&&rand()<.3)order(o.id,'dash');
    else if(!low&&rand()<.48&&(incoming||threat.wind-threat.age<=9))order(o.id,'heavy')
   }else if(low)o.plan='Breathe';
   else{
    o.plan=v.open||v.stun?'Punish':d>1.48?'Approach':'Circle';
    if(rand()<.6)order(o.id,(v.lane+1+(rand()*2|0))%3);
    if(d<1.52&&rand()<.78)order(o.id,rand()<.29?'heavy':'light');
    else if(d>1.96&&rand()<.27&&o.st>42)order(o.id,'heavy')
   }
  }
  const h=yaw(o,v),advance=low?-.9:o.plan==='Read'?0:d>1.39?1:d<1.08?-.68:0;
  const side=o.circle*(o.plan==='Read'?1:d>2?.36:.65);
  o.dx=advance*Math.cos(h)-side*Math.sin(h);o.dz=advance*Math.sin(h)+side*Math.cos(h);
  if(low&&(d>1.88||o.st<12||Math.abs(o.x)>5.1||Math.abs(o.z)>3.95)){o.dx=0;o.dz=0;return}
  if(Math.abs(o.x)>5.35)o.dx=-Math.sign(o.x);
  if(Math.abs(o.z)>4.2)o.dz=-Math.sign(o.z)
 }
 function command(o,v){
  const q=o.queued;if(!q)return;
  if(q.end<G.t){o.queued=null;return}
  if(o.stun||o.dash||o.open||o.guard)return;
  const k=q.k,a=o.action;
  if(a){
    if(!a.heavy||a.age>=a.wind-5||!['feint','dash'].includes(k))return;
    if(k==='dash'&&o.st<15)return;
    o.action=null;o.parry=0;event('Feint');o.lock=4
  }
  o.queued=null;
  if(k==='dash'&&o.st>=15){
   const h=Math.hypot(o.dx,o.dz)>.1?Math.atan2(o.dz,o.dx):o.h+Math.PI*.5;
   o.vx=Math.cos(h)*7.7;o.vz=Math.sin(h)*7.7;o.dash=12;o.st-=15;o.lock=19;
   flash(o.x,o.z,o.el,'dash');return
  }
  if(k==='feint'||o.lock)return;
  const heavy=k==='heavy',cost=heavy?23:9;
  if(o.st<cost)return;
  const drive=cap((o.vx*Math.cos(o.h)+o.vz*Math.sin(o.h))/3,0,1);
  o.st-=cost;
  const range=distance(o,v);
  const kick=heavy&&range<1.88;
  o.action={heavy,age:0,wind:heavy?32:14,end:heavy?57:30,lane:o.lane,h:o.h,drive,kick,hit:false};
  if(heavy)o.parry=9
 }
 function impact(o,v,a,q=null){
  const h=q?q.h:a.h,dir=Math.abs(delta(v.h,h+Math.PI));
  const same=v.lane===a.lane,can=dir<1.39&&!v.stun&&!v.open&&!v.dash;
  if(can&&v.parry&&same){
   v.action=null;v.parry=0;v.guard=8;v.st=Math.min(100,v.st+14);
   G.stop=5;G.trauma=.52;event('Deflect');flash(v.x,v.z,v.el,'parry');
   if(q&&q.bounce<2){
     q.bounce++;q.owner=v.id;q.h=yaw(v,o);q.speed*=1.14;q.life=55;q.power*=1.12;
     q.x=v.x+Math.cos(q.h)*.65;q.z=v.z+Math.sin(q.h)*.65;return 'return'
   }
   o.open=25;o.action=null;o.parry=0;return 'parry'
  }
  const force=q?q.power:1+a.drive*.48;
  const cost=(a.heavy?22:9)*force;
  const block=can&&!v.action&&(same||classic)&&v.st>=cost;
  if(block){v.guard=9;v.st-=cost;event('Guard');flash(v.x,v.z,v.el,'guard')}
  else{
   const broken=can&&!v.action&&(same||classic)&&v.st<cost;
   const off=!!v.open||Math.hypot(v.vx,v.vz)>2.7;
   const power=(a.heavy?17:9)*force;
   v.hp=Math.max(0,v.hp-Math.round(power));v.stun=(a.heavy?17:9)+(off?8:0)+(broken?7:0);
   v.action=null;v.parry=v.dash=v.open=0;v.st=Math.max(0,v.st-(broken?cost:4));
   event(broken?'Guard broken':off?'Counter hit':a.heavy?'Heavy hit':'Clean strike');
   flash(v.x,v.z,o.el);G.stop=a.heavy?4:2;G.trauma=a.heavy?.75:.23
  }
  const push=(block?1.3:a.heavy?6.2:2.9)*force*(o.el===3?1.22:1);
  v.vx=Math.cos(h)*push;v.vz=Math.sin(h)*push;
  v.hitX=v.vx;v.hitZ=v.vz;v.impact=G.t;
  return block?'block':'hit'
 }
 function strike(o,v,a){
  const {h,heavy,drive,lane}=a,dx=Math.cos(h),dz=Math.sin(h);
  const reach=(heavy?1.76:1.37)+drive*.36;
  const hit=distance(o,v)<=reach&&Math.abs(delta(yaw(o,v),h))<(lane===1?.55:.89);
  const x=o.x+.55*dx,z=o.z+.55*dz;
  flow.splash(x,z,dx*4,dz*4,o.el,.72,.63);
  if(hit){a.hit=true;impact(o,v,a)}
  else if(heavy&&!a.kick){
   shots.push({x,z,h,owner:o.id,el:o.el,lane,life:51,speed:[6.4,7.2,8.3,5.85][o.el]+drive*2.3,power:1+drive*.48,
    bounce:0,r:(lane===1?.28:.53)+(o.el===0?.09:0),curve:(lane-1)*.12})
  }else{
   o.open=heavy?33:15;o.st=Math.max(0,o.st-(heavy?9:3));event('Miss · exposed')
  }
 }
 function travel(){
  for(const q of shots){
   if(q.dead)continue;
   q.h+=q.curve/60;
   const dx=Math.cos(q.h),dz=Math.sin(q.h);
   q.x+=dx*q.speed/60;q.z+=dz*q.speed/60;
   flow.splash(q.x,q.z,dx*2.7,dz*2.7,q.el,.72,q.r+.34);
   const o=units[q.owner],v=units[1-q.owner];
   for(const p of shots)if(p!==q&&!p.dead&&p.owner!==q.owner&&distance(q,p)<q.r+p.r){
    q.dead=p.dead=true;flash(q.x,q.z,q.el,'parry');event('Clash');
    flow.splash(q.x,q.z,0,0,p.el,1,.8);break
   }
   if(q.dead)continue;
   if(distance(q,v)<.33+q.r)q.dead=impact(o,v,{heavy:true,lane:q.lane},q)!=='return';
   else if(--q.life<=0||Math.abs(q.x)>6.4||Math.abs(q.z)>5.15){
    q.dead=true;if(!q.bounce){o.open=24;o.st=Math.max(0,o.st-9);event('Miss · exposed')}
   }
  }
  for(let i=shots.length-1;i>=0;i--)if(shots[i].dead)shots.splice(i,1)
 }
 function move(o,v){
  const a=o.action;
  const [u,w,density]=flow.sample(o.x,o.z);
  const len=Math.hypot(o.dx,o.dz),speed=(o.el===2?3.42:o.el===3?2.86:3.12)*(1-density*.24)*(o.st<10?.56:1);
  const run=speed*(o.stun?0:a?.11:o.guard?.4:1)/Math.max(1,len);
  if(!o.dash){
   const response=o.stun?.14:len?.19:.25;
   o.vx+=(o.dx*run-o.vx)*response;o.vz+=(o.dz*run-o.vz)*response;
   if(Math.hypot(u,w)>1.2){o.vx+=u*.049;o.vz+=w*.049}
  }
  if(!a&&!o.stun)o.h+=cap(delta(yaw(o,v),o.h),-.19,.19);
  if(a&&a.age===a.wind-3){o.vx+=Math.cos(a.h)*3.4;o.vz+=Math.sin(a.h)*3.4}
  o.x+=o.vx/60;o.z+=o.vz/60;
  if(len>.01&&!a&&!o.stun&&!o.dash)o.st=Math.max(0,o.st-.052*Math.min(1,len));
  if(!a&&!o.dash&&!o.stun&&!o.open&&!o.guard&&len<.01)o.st=Math.min(100,o.st+.39);
  if(G.t%2===0&&Math.hypot(o.vx,o.vz)>.42)flow.splash(o.x,o.z,o.vx*.14,o.vz*.14,o.el,o.dash?.35:.043,o.dash?.58:.32)
 }
 function step(){
  if(G.result)return;
  if(G.stop){G.stop--;return}
  G.t++;G.trauma*=.79;
  while(fx.length&&G.t-fx[0].t>25)fx.shift();
  for(const o of units){
   for(const k of ['open','stun','guard','dash','lock','parry'])if(o[k])o[k]--;
   const v=units[1-o.id];
   if(mode===2||mode===0&&o.id)intent(o,v);
   command(o,v);move(o,v)
  }
  const [p,r]=units,d=distance(p,r);
  if(d<.93){
   const h=yaw(p,r),k=(.93-d)*.5;
   p.x-=Math.cos(h)*k;p.z-=Math.sin(h)*k;r.x+=Math.cos(h)*k;r.z+=Math.sin(h)*k
  }
  for(const o of units){o.x=cap(o.x,-6,6);o.z=cap(o.z,-4.75,4.75)}
  // Alternate priority on a shared impact tick.
  for(const i of G.t%2?[0,1]:[1,0]){
   const o=units[i],a=o.action;
   if(a){
    a.age++;
    if(a.age===a.wind)strike(o,units[1-i],a);
    if(a.age>=a.end)o.action=null
   }
  }
  travel();
  if(G.t%2===0)flow.step();
  for(const o of units){
   const a=o.action;
   o.phase=o.stun?'Hit':o.dash?'Dash':o.guard?'Block':o.open?'Exposed':a?a.age<a.wind-3?'Load':a.age<=a.wind?'Snap':'Recover':Math.hypot(o.vx,o.vz)>.38?'Step':'Ready'
  }
  if(!p.hp||!r.hp||G.t>=3600)G.result=p.hp===r.hp?'Draw':(p.hp>r.hp?'P1':mode===0?'CPU':'P2')+' wins'
 }
 return G
}
if(typeof module!=='undefined')module.exports=match
