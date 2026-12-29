// One tick is one 60 Hz simulation frame. Only the last three wind-up
// frames extend the limb. Connected light attacks can branch during recovery.
const Forms=['Water','Fire','Air','Earth'],Arts=['Tide pull','Flame wheel','Cyclone','Fault line'];
const cap=(x,a,b)=>Math.max(a,Math.min(b,x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const yaw=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x);
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// Swept capsule vs circle: one continuous contact, independent of the dye grid.
const capsule=(a,b,v,r)=>{const dx=b.x-a.x,dz=b.z-a.z,k=cap(((v.x-a.x)*dx+(v.z-a.z)*dz)/Math.max(1e-9,dx*dx+dz*dz),0,1);return Math.hypot(v.x-a.x-dx*k,v.z-a.z-dz*k)<=r};
const geometry=(o,a)=>({x:o.x,z:o.z,h:a.h,r:(a.heavy?[1.75,2.02,2.22,1.83][o.el]:{punch:1.81,sweep:1.65,elbow:1.34,side:1.93,reap:1.28}[a.kind])+a.drive*.32,angle:a.kind==='spin'?Math.PI:['sweep','wheel'].includes(a.kind)?1.37:.83});
const sector=(shape,v)=>{const d=distance(shape,v),ang=cap(delta(yaw(shape,v),shape.h),-shape.angle,shape.angle),h=shape.h+ang,k=cap(d*Math.cos(delta(yaw(shape,v),h)),0,shape.r);return Math.hypot(v.x-shape.x-Math.cos(h)*k,v.z-shape.z-Math.sin(h)*k)<=.33};
function match(mode=0,types=[0,1],seed=421,roles=[]){
 const roster=typeof module==='undefined'?Roster:require('./roster.js');
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const makeRig=typeof module==='undefined'?puppet:require('./movement.js');
 const rigs=[makeRig(),makeRig()];
 const flow=new Currents(),units=types.map((el,id)=>({
  id,el,x:id?2.05:-2.05,z:id?-.48:.48,h:id?Math.PI-.23:-.23,vx:0,vz:0,dx:0,dz:0,
  hp:100,st:100,grit:100,chi:70,boost:0,broken:0,launch:0,heat:0,restGuard:0,tether:0,reap:0,turn:1,action:null,open:0,stun:0,guard:0,dash:0,lock:0,
  parry:0,parrySuccess:0,guardHeld:false,state:'Neutral',queued:null,think:8,circle:id?1:-1,plan:'Read',hitX:0,hitZ:0,phase:'Ready',
  scorch:0,impact:0
 }));
 units.forEach(o=>roster.equip(o,roles[o.id]));
 const shots=[],fx=[],walls=[],G={zones:[],radius:4.73,cues:[],units,flow,shots,fx,walls,t:0,trauma:0,msg:'',expires:0,result:'',step,order,mode,guard:(id,held)=>{if(units[id])units[id].guardHeld=!!held},hitstop:0,impactSeq:0,impactKind:'',contact:null};
 G.poses=units.map((o,i)=>rigs[i].update(o,0));
 function event(text){G.msg=text;G.expires=G.t+52}
 function stop(kind,h,x,z){G.hitstop=Math.max(G.hitstop,({hit:4,guard:4,counter:6,parry:7})[kind]);G.impactMs=Math.max(G.impactMs||0,({hit:60,guard:60,counter:90,parry:110})[kind]);G.impactSeq++;G.impactKind=kind;G.contact={x,z,h};G.trauma=kind==='parry'?.92:kind==='counter'?.8:kind==='guard'?.24:.53}
 function flash(x,z,el,kind='hit'){
   fx.push({x,z,el,kind,t:G.t});if(fx.length>36)fx.shift()
 }
 function boost(u){
  u.boost=35;u.st=Math.min(100,u.st+16);u.chi=Math.min(100,u.chi+18)
 }
 function edge(o){
  const d=Math.hypot(o.x,o.z);if(d<G.radius)return;
  o.x*=G.radius/d;o.z*=G.radius/d;
  if(o.launch){
   if(o.broken){o.hp=0;event('Ring out')}
   else{o.stun=Math.max(o.stun,38);event('Wall slam')}
   o.launch=0;o.vx=o.vz=0;flash(o.x,o.z,o.el,'hit');G.trauma=.94
  }
 }
 function order(id,k){
  const o=units[id];
  if(!o||G.result||!o.hp)return;
  const chord=k==='light'&&(o.dash>=6||o.queued?.k==='dash')||k==='dash'&&o.queued?.k==='light';
  if(chord)k='gap';
  if(['light','heavy','dash','feint','throw','counter','gap','bolt','s1','s2'].includes(k)){
   o.queued={k,end:G.t+6,dx:o.dx,dz:o.dz}
  }
 }
 function intent(o,v){
  if(o.st<22)o.rest=true;else if(o.st>58)o.rest=false;
  const d=distance(o,v),a=v.action,low=o.rest;
  const rush=o.role==='Rushdown',preferred=o.kit.spacing;
  const opening=v.open||v.stun||v.action&&v.action.age>v.action.wind;
  if(o.queued)return;
  if(o.think--<=0){
   o.guardHeld=false;o.think=6+(rand()*7|0);
   if(rand()<.17)o.circle*=-1;
   const incoming=shots.find(q=>q.owner!==o.id&&distance(o,q)<(o.role==='Evader'?3.85:2.45));
   const threat=incoming||(a&&a.age<a.wind&&a.age>5&&d<2.8?a:null);
   const slot=o.role==='Evader'?(threat?0:1):o.cd[0]?1:o.cd[1]?0:rand()<.48?1:0;
   const engage=o.role==='Evader'?(threat||d<3.9&&opening):rush?d>1.65&&d<4.75:o.role==='Brawler'?d<2.1:d>2&&d<7;
   if(!o.action&&!low&&!o.lock&&!o.stun&&o.chi>=28&&!o.cd[slot]&&engage&&rand()<(threat?.82:.62)){
    order(o.id,slot?'s2':'s1');o.plan='Special'
   }else if(o.action){
     if(o.action.heavy&&o.action.age<o.action.wind-9&&v.dash&&rand()<.6)order(o.id,'feint')
   }else if(threat){
     o.plan='Read';o.guardHeld=true;
     if(!low&&o.role!=='Zoner'&&o.el===3&&incoming&&d<4.5&&o.chi>=28)order(o.id,'gap');
     else if(!low&&rush&&incoming&&rand()<.69){o.guardHeld=false;order(o.id,o.el===2&&d<4.6&&o.chi>=28?'gap':'dash')}
     else if(!low&&(incoming||threat.wind-threat.age<=9)&&rand()<.52)order(o.id,'counter');
     else if(!low&&rand()<.27)order(o.id,'dash')
   }else if(low)o.plan='Breathe';
   else{
    o.plan=v.open||v.stun?'Punish':d>1.48?'Approach':'Circle';
    if(d>1.85&&d<4.9&&o.chi>=28&&(rush&&(opening||o.boost||rand()<.24)||o.role==='Brawler'&&opening))order(o.id,'gap');
    else if(d<1.59&&(!v.action||v.open)&&rand()<.46)order(o.id,'throw');
    else if(d<1.78&&rand()<.7)order(o.id,rand()<.36?'heavy':'light');
    else if(d>1.8&&d<6.5&&(!rush||d>4.9)&&rand()<.67&&o.st>16)order(o.id,o.chi<24||v.action?.gap||rand()<.38?'bolt':'heavy')
   }
  }
  const h=yaw(o,v),advance=low?-.9:o.plan==='Read'?0:rush&&!opening&&v.chi>25&&d>2.7&&d<4.2?0:d>preferred+.18?1:d<preferred-.38?-.68:0;
  const side=o.circle*(o.plan==='Read'?1:[.66,.30,1.22,.14][o.el]);
  o.dx=advance*Math.cos(h)-side*Math.sin(h);o.dz=advance*Math.sin(h)+side*Math.cos(h);
  if(low&&(d>1.88||o.st<12||Math.abs(o.x)>5.1||Math.abs(o.z)>3.95)){o.dx=0;o.dz=0;return}
  if(Math.hypot(o.x,o.z)>4.18){o.dx-=o.x*.23;o.dz-=o.z*.23}
 }
 function command(o,v){
  const q=o.queued;if(!q)return;
  if(q.end<G.t){o.queued=null;return}
  const midDash=o.dash>=5&&q.k==='gap';
  if(o.stun||o.dash&&!midDash||o.open||o.guard||o.parry||o.parrySuccess>3)return;
  const dx=q.dx||o.dx,dz=q.dz||o.dz;
  const forward=dx*Math.cos(o.h)+dz*Math.sin(o.h);
  const player=mode===1||mode===0&&!o.id;
  const k=player&&q.k==='heavy'&&!o.guardHeld&&forward>.55?'gap':q.k,a=o.action;
  const spec=k==='s1'||k==='s2'?roster.special(o,k==='s1'?0:1):null;
  if(spec&&o.cd[spec.slot])return;
  const gap=k==='gap'||!!spec?.gap,costChi=gap||spec?28:k==='heavy'&&!o.guardHeld?24:0;
  if(o.chi<costChi){if(player)event('Need '+costChi+' Chi');return}
  if(a){
   const chain=!a.heavy&&a.hit&&a.age<=a.wind+11&&['dash','heavy','gap','s1','s2'].includes(k);
   const feint=a.heavy&&!a.gap&&a.age<a.wind-5&&['feint','dash'].includes(k);
   if(!chain&&!feint)return;
   if(spec&&o.st<22||k==='dash'&&o.st<15||gap&&o.st<18||k==='heavy'&&o.st<22)return;
   o.action=null;o.lock=0;event(chain?'Chain':'Feint')
  }
  if(o.lock&&!midDash&&k!=='feint')return;
  o.queued=null;o.parrySuccess=0;
  if(k==='dash'&&o.st>=15){
   const h=Math.hypot(dx,dz)>.1?Math.atan2(dz,dx):o.h+Math.PI*.5;
   const speed=.75*o.kit.dash*[7.3,8.3,9.6,6.4][o.el];
   // Resolve the input once into distance along the opponent's radius and tangent.
   const bearing=yaw(o,v),side=Math.sin(h-bearing),inward=Math.cos(h-bearing);
   const hot=o.el===1&&flow.affinity(1,o.x,o.z)>.15;
   if(hot)o.heat=44;
   const length=speed*.2*(hot?1.22:1)*(o.boost?1.2:1),sign=Math.abs(side)>.1?Math.sign(side):o.turn;
   const wide=inward<-.4||Math.abs(side)*length/distance(o,v)>.78;
   const r=distance(o,v),radius=Math.max(.94,r-length*inward);
   const aim=bearing-length*side/((r+radius)*.5);
   const end={x:cap(v.x-radius*Math.cos(aim),-6,6),z:cap(v.z-radius*Math.sin(aim),-4.75,4.75),h:aim};
   o.pivot={h,sign,wide,inward,side,length,progress:0,end};
   o.dash=12;o.st-=o.el===2?11:15;o.lock=o.role==="Rushdown"?13:16;
   flash(o.x,o.z,o.el,'dash');return
  }
  if(k==='feint'||k==='dash')return;
  if(k==='counter'||k==='heavy'&&o.guardHeld){
   if(o.st<8)return;
   o.st-=8;o.parry=o.role==="Evader"?13:9;o.lock=24;return
  }
  const heavy=k==='heavy'||gap||!!spec,grab=k==='throw',bolt=k==='bolt',cost=gap?18:heavy?22:grab?15:9;
  if(o.st<cost)return;
  const drive=cap((o.vx*Math.cos(o.h)+o.vz*Math.sin(o.h))/(2.25*o.kit.walk),0,1);
  o.st-=cost;o.chi-=costChi;o.dash=o.lock=0;
  const range=distance(o,v);
  const hot=o.el===1&&(o.heat||flow.affinity(1,o.x,o.z)>.15);
  if(spec)o.cd[spec.slot]=o.kit.cd;
  const kind=spec?spec.kind:bolt?'bolt':gap?['wave','wheel','spin','stomp'][o.el]:heavy?['wave',range>2.2?'spear':'wheel',range>2.4?'vortex':'spin',range>2.2?'fissure':'stomp'][o.el]:grab?'reap':(o.el===3||o.el===1)?'punch':range<1.58?'elbow':range<1.72?'sweep':'side';
  const name=spec?spec.name:bolt?'Pulse':gap?Currents.moves[o.el]:heavy?({spear:'Flame spear',vortex:'Wind vortex',fissure:'Seismic fissure'}[kind]||Arts[o.el]):{punch:o.el===3?'Iron palm':'Flash fist',elbow:'Rising elbow',sweep:'Low sweep',side:'Side kick',reap:'Hip throw'}[kind];
  const wind=spec?spec.wind:bolt?15:gap?[17,18,19,21][o.el]:heavy?21:grab?17:kind==='punch'?(o.el===1?14:16):kind==='elbow'?14:kind==='sweep'?16:18;
  const kick=['wheel','spin','stomp','sweep','side'].includes(kind);
  const cross=-Math.sin(o.h)*o.vx+Math.cos(o.h)*o.vz;
  o.turn=Math.abs(cross)>.52?Math.sign(cross):-o.turn;
  const sign=o.el===2&&gap&&o.vx*o.vx+o.vz*o.vz<.2?o.circle:o.turn;
  o.action={spec,gap,bolt,origin:o.h,shield:gap&&o.el===3&&spec?.type!=='meteor',hot:!!hot,sign,range:range,
   heavy,age:0,wind,end:wind+(gap?29:bolt?17:heavy?32:grab?29:19),h:o.h,drive,kick,kind,name,hand:o.turn,hit:false}
 }
 function impact(o,v,a,q=null){
  G.impactHeavy=a.heavy;
  const h=q?q.h:a.h,dir=Math.abs(delta(v.h,h+Math.PI));
  const bearing=q?h:yaw(o,v);
  const pt={x:v.x-Math.cos(bearing)*.43,z:v.z-Math.sin(bearing)*.43};
  const startup=!!v.action&&v.action.age<v.action.wind;
  const can=dir<1.39&&!v.broken&&!v.stun&&!v.open&&!v.dash&&!v.parrySuccess;
  if(startup&&v.action.spec?.armor&&!a.heavy&&a.kind!=='reap'){
   v.hp=Math.max(0,v.hp-3);flash(pt.x,pt.z,v.el,'guard');event('Armor');stop('guard',h,pt.x,pt.z);return 'armor'
  }
  const redirect=v.specialGuard>0;
  if(redirect||can&&v.parry){
   v.specialGuard=0;
   if(redirect){
    if(v.el===1&&distance(v,o)<2.5)o.hp=Math.max(0,o.hp-8);
    if(v.el===3){
     const b={x:v.x+Math.cos(h)*1.13,z:v.z+Math.sin(h)*1.13,r:.41,owner:v.id,end:G.t+90};
     if(distance(o,b)>.84&&Math.hypot(b.x,b.z)<G.radius)walls.push(b)
    }
    if(v.el===2){o.vx=Math.cos(v.h)*9;o.vz=Math.sin(v.h)*9}
   }
   v.action=null;v.parry=0;v.guard=0;v.parrySuccess=7;v.lock=0;v.st=Math.min(100,v.st+8);
   stop('parry',h,pt.x,pt.z);event(q?'Redirect':'Reversal');flash(pt.x,pt.z,v.el,'parry');o.open=25;o.action=null;o.parry=o.guard=o.parrySuccess=0;o.stun=10;
   boost(v);
   if(q&&q.bounce<2){
     if(v.el===0){q.caught=7;q.returnTo=o.id}
     q.bounce++;q.owner=v.id;q.h=yaw(v,o);q.curve=0;q.speed*=1.14;q.life=55;q.power*=redirect?1.42:1.12;
     q.x=v.x+Math.cos(q.h)*.65;q.z=v.z+Math.sin(q.h)*.65;return 'return'
   }
   o.open=25;o.action=null;o.parry=0;
   if(!redirect||v.el!==2){o.vx=-Math.sin(h)*5;o.vz=Math.cos(h)*5}o.stun=10;return 'parry'
  }
  const force=q?q.power:(1+a.drive*.48)*(a.hot?1.18:1);
  const el=q?q.el:o.el;
  const cost=a.spec?.armor?(a.spec.slot?86:61)*force:(a.heavy?(el===3?38:25):a.kind==='sweep'?18:11)*force;
  const guarding=can&&!v.action&&v.guardHeld&&!v.broken;
  if(guarding){v.grit=Math.max(0,v.grit-cost);v.restGuard=72}
  const block=guarding&&v.grit>0;
  if(!a.heavy)o.chi=Math.min(100,o.chi+13);
  if(block){v.guard=9;v.st=Math.max(0,v.st-cost*.2);event('Guard');flash(pt.x,pt.z,v.el,'guard');stop('guard',h,pt.x,pt.z);o.vx-=Math.cos(h)*1.2;o.vz-=Math.sin(h)*1.2}
  else{
   const broken=guarding&&!v.grit;
   const off=!!v.open||Math.hypot(v.vx,v.vz)>2.7;
   const power=(a.heavy?[15,21,13,19][el]:a.kind==='side'?12:9)*force*(startup?1.3:1);
   v.hp=Math.max(0,v.hp-Math.round(power));v.stun=Math.max(v.broken,(a.heavy?17:9)+(off?8:0)+(broken?7:0));
   v.action=null;v.parry=v.dash=v.open=v.guard=v.parrySuccess=0;v.st=Math.max(0,v.st-(broken?cost:4));
   if(broken){v.broken=v.stun=72;v.restGuard=72}
   if(a.heavy||startup)v.launch=25;
   event(startup?'Counter hit':broken?'Guard broken':a.heavy?(a.spec?.name||Arts[el]):a.name);
   flash(pt.x,pt.z,el,startup?'counter':'hit');stop(startup?'counter':'hit',h,pt.x,pt.z)
  }
  let push=(block?1.6:a.heavy?10:2.25)*force*(startup?1.34:1);
  if(a.heavy){
   if(el===0&&!a.spec?.armor&&!q?.tidal&&(!q||q.heavy)&&distance(o,v)>1.5){
    v.tether=block?18:q?.whip?39:28;v.launch=0;push=-6;event('Tide pull')
   }
   if(el===2)push=block?6:12;
   if(q?.pull&&!block){v.tether=32;push=-9;v.launch=0}
   if(el===3&&!block){v.reap=27;v.stun=Math.max(v.stun,30);push=8}
   if(el===1&&!block){v.scorch=39;flow.splash(v.x,v.z,0,0,1,1,.68)}
  }
  if(a.kind==='sweep'&&!block){v.reap=17;v.stun=Math.max(v.stun,20)}
  v.vx=Math.cos(h)*push;v.vz=Math.sin(h)*push;
  v.hitX=v.vx;v.hitZ=v.vz;v.impact=G.t;
  return block?'block':'hit'
 }
 function strike(o,v,a){
  const {h,heavy,drive,kind}=a,dx=Math.cos(h),dz=Math.sin(h);
  G.cues.push({kind:o.el===1?'flame':'swing',heavy});
  const type=a.spec?.type;
  if(a.spec)event(a.name);
  if(type==='zone'){roster.zone(G,o,a);return}
  if(type==='reflect'){
   o.specialGuard=22;
   if(o.el===3)flash(o.x,o.z,o.el,'stone');
   return
  }
  if(type==='slip'){
   const angle=v.h+o.turn*[1.92,2.32,2.65,1.65][o.el];
   if(!o.el)flow.steamAt(o.x,o.z);
   if(o.el===1)flow.splash(o.x,o.z,-dx,-dz,1,.88,.8);
   if(o.el===3)flash(o.x,o.z,3,'dust');
   const dest={x:v.x+Math.cos(angle)*1.22,z:v.z+Math.sin(angle)*1.22};
   const len=distance(o,dest),f=Math.min(1,4.4/Math.max(.01,len));
   flash(o.x,o.z,o.el,'dash');
   const landing={x:o.x+(dest.x-o.x)*f,z:o.z+(dest.z-o.z)*f};
   if(!walls.some(b=>distance(landing,b)<b.r+.4))Object.assign(o,landing);
   edge(o);o.h=yaw(o,v);o.slip=12;a.end=a.wind+9;
   flow.splash(o.x,o.z,dx,dz,o.el,.8,.55);return
  }
  if(type==='shot'||type==='pull'||type==='whip'){
   const wide=type==='shot';
   shots.push({x:o.x+dx*.57,z:o.z+dz*.57,h,owner:o.id,el:o.el,heavy:true,tidal:wide,pull:type==='pull',whip:type==='whip',
    kind:['wave','crescent','vortex','fissure'][o.el],age:0,life:wide?85:36,speed:wide?[6.3,7,9,6][o.el]:9,
    power:wide?1.09:.9,bounce:0,r:wide?[.94,.46,.4,.56][o.el]:.42,curve:wide?[.24,0,.37,0][o.el]*a.sign:0});return
  }
  if(a.bolt){
   shots.push({x:o.x+dx*.55,z:o.z+dz*.55,h,owner:o.id,el:o.el,kind:'bolt',age:0,life:Math.round(42*o.kit.range),speed:9.4,power:.91,bounce:0,r:.225,heavy:false});return
  }
  const shape=geometry(o,a),reach=shape.r;
  if(a.spec?.armor){shape.r=a.spec.slot?2.16:1.86;shape.angle=a.spec.slot?Math.PI:1.24;if(o.el===2&&a.spec.slot)o.specialGuard=11}
  if(type==='spin'){shape.angle=Math.PI;shape.r=2.24}
  if(type==='meteor'){shape.angle=1.88;shape.r=2.05;flash(o.x,o.z,3,'dust')}
  const cast=!a.spec&&heavy&&['spear','vortex','fissure'].includes(kind);
  if(!cast)G.activeHitboxes.push({...shape,id:o.id});
  const hit=sector(shape,v)&&!cast;
  const x=o.x+.55*dx,z=o.z+.55*dz;
  if(kind==='reap'&&hit&&!v.dash&&!v.slip&&!v.specialGuard&&!v.parry&&!v.reap){
    v.action=null;v.guard=v.parry=v.tether=0;v.reap=32;v.stun=37;v.impact=G.t;
    v.toss={x:o.x,z:o.z,h:yaw(o,v),sign:o.turn};
    v.hp=Math.max(0,v.hp-14);v.st=Math.max(0,v.st-9);v.vx=v.vz=0;
    event('Hip throw');flash(v.x,v.z,o.el);stop('hit',h,v.x,v.z);return
  }
  const wide=kind==='spin'||kind==='wheel'||kind==='sweep';
  const sweep=kind==='spin'?Math.PI:wide?1.42:.64;
  if(!a.kick)for(let i=-6;i<=6;i++){
    const r=h+sweep*i/6,c=Math.cos(r),s=Math.sin(r);
    flow.splash(o.x+c*.84,o.z+s*.84,c*1.45-s*.85,s*1.45+c*.85,o.el,heavy?.6:.18,.47)
  }
  if(!a.kick)fx.push({x:o.x,z:o.z,h,sweep,el:o.el,t:G.t,kind:'ribbon',r:reach*.84});
  if(kind==='wheel'||kind==='spin')fx.push({x:o.x,z:o.z,h,el:o.el,t:G.t,kind:kind==='wheel'?'crescent':'vortex',r:reach*.84});
  if(hit&&!v.dash&&!v.slip){
   a.hit=true;
   const result=impact(o,v,a);
   G.touch={tick:G.t,id:o.id,result,el:o.el,kind,hand:a.hand,heavy,
    x:v.x-.43*Math.cos(yaw(o,v)),z:v.z-.43*Math.sin(yaw(o,v)),y:kind==='sweep'?.28:.9};
   if(heavy)G.impactMs=Math.max(G.impactMs,94)
  }
  else if(a.spec?.armor||a.gap&&(o.el!==0||type==='rush')){
   o.open=31;event('Miss · exposed')
  }else if(heavy){
   const signature=['wave',kind==='spear'?'spear':'crescent','vortex','fissure'][o.el];
   shots.push({x,z,h,heavy:true,whip:!!a.gap,baseH:h,owner:o.id,el:o.el,kind:signature,age:0,life:Math.round([53,42,39,54][o.el]*o.kit.range),speed:a.gap?12:[6.5,kind==='spear'?11.2:8.1,7.4,5.7][o.el]+drive*2.3,power:1+drive*.43,
    curve:[o.turn*.30,0,o.turn*.66,0][o.el],bounce:0,r:[.69,kind==='spear'?.24:.81,.44,.48][o.el]})
  }else{
   o.open=kind==='reap'?30:16;o.st=Math.max(0,o.st-4);event('Miss · exposed')
  }
 }
 function travel(){
  for(const q of shots){
   if(q.dead)continue;

   if(q.caught){
    const u=units[q.owner];
    q.h=yaw(u,units[q.returnTo]);q.caught--;
    const h=q.h-.46*q.caught;
    q.x=u.x+Math.cos(h)*(.72+q.r);q.z=u.z+Math.sin(h)*(.72+q.r);
    flow.splash(q.x,q.z,-Math.sin(h),Math.cos(h),0,.53,.47);
    continue
   }
   q.age=(q.age||0)+1;
   q.h+=(q.curve||0)*Math.cos(q.age*.105)*.10;
   if(q.tidal&&q.el===1)q.r=Math.min(1.14,q.r+.021);
   if(q.el===2&&q.heavy)q.r=Math.min(1.03,q.r+.018);
   const dx=Math.cos(q.h),dz=Math.sin(q.h);
   const before={x:q.x,z:q.z};q.x+=dx*q.speed/60;q.z+=dz*q.speed/60;
   q.prev=before;
   if(walls.some(w=>capsule(before,q,w,w.r+q.r)&&(q.kind!=='fissure'||w.owner!==q.owner))){q.dead=true;flash(q.x,q.z,3,'parry');event('Stone cover blocks cast');continue}
   if(q.heavy&&q.el===3&&q.age%11===0&&walls.length<6&&units.every(o=>distance(o,q)>1.03)&&walls.every(w=>distance(w,q)>.78)){walls.push({x:q.x,z:q.z,r:.38,owner:q.owner,end:G.t+112});flash(q.x,q.z,3,'stone')}
   if(q.heavy&&q.el===2)for(let j=0;j<8;j++){const a=j*Math.PI/4;flow.splash(q.x+Math.cos(a)*q.r,q.z+Math.sin(a)*q.r,Math.cos(a)*2.2,Math.sin(a)*2.2,2,.18,.34)}
   flow.splash(q.x,q.z,dx*2.7,dz*2.7,q.el,.72,q.r+.34);
   if(q.el===0&&q.heavy&&q.age%7===0)flow.ice(q.x,q.z);
   const o=units[q.owner],v=units[1-q.owner];
   for(const p of shots)if(p!==q&&!p.dead&&!p.caught&&p.owner!==q.owner&&distance(q,p)<q.r+p.r){
    const kind=Currents.clash(q,p);
    if(q.el+p.el===1)flow.steamAt(q.x,q.z);
    flash(q.x,q.z,q.el,kind);event(kind==='shock'?'Elemental clash':kind==='pierce'?'Breakthrough':'Dispersed');
    if(kind==='shock'){
     for(const u of units){
      const h=yaw(units[1-u.id],u);u.vx=9*Math.cos(h);u.vz=9*Math.sin(h);
      u.action=null;u.stun=12;u.dash=0
     }
     stop('counter',q.h,q.x,q.z)
    }
    break
   }
   if(q.dead)continue;
   const touch=capsule(before,q,v,.33+q.r);
   if(v.action?.shield&&v.action.age<v.action.wind&&capsule(before,q,v,.78+q.r)){
    v.action.shield=false;q.dead=true;flash(q.x,q.z,3,'guard');event('Shield spent');continue
   }
   if(v.dash&&v.dash>=5&&!q.evaded&&Math.abs(v.pivot.side)>.38&&capsule(before,q,v,.56+q.r)){
    boost(v);q.evaded=true;event('Perfect step')
   }
   if(!v.dash&&!v.slip&&touch)q.dead=impact(o,v,{heavy:q.heavy},q)!=='return';
   else if(--q.life<=0||Math.abs(q.x)>6.4||Math.abs(q.z)>5.15){
    q.dead=true;if(q.heavy&&!q.bounce){o.open=24;o.st=Math.max(0,o.st-9);event('Miss · exposed')}
   }
  }
  for(let i=shots.length-1;i>=0;i--)if(shots[i].dead)shots.splice(i,1)
 }
 function move(o,v){
  const a=o.action;
  if(o.toss){
   const k=Math.min(1,(32-o.reap)/20),t=o.toss,r=t.h+t.sign*k*Math.PI*.82;
   o.x=t.x+Math.cos(r)*(1.06+k*.43);o.z=t.z+Math.sin(r)*(1.06+k*.43);
   if(k===1){o.toss=null;G.trauma=.8;flash(o.x,o.z,o.el)}
   return
  }
  if(o.tether){
   const d=distance(o,v),h=yaw(o,v);
   if(o.dash||o.parry||d<1.56){o.tether=0;o.vx*=.1;o.vz*=.1}
   else{
    const pull=Math.min(8.4,(d-1.51)*22);
    o.vx=Math.cos(h)*pull;o.vz=Math.sin(h)*pull;
    o.x+=o.vx/60;o.z+=o.vz/60;o.h=h;
    flow.splash(o.x,o.z,o.vx*.54,o.vz*.54,0,.56,.46);return
   }
  }
  if(o.scorch&&G.t%10===0){o.st=Math.max(0,o.st-2);flow.splash(o.x,o.z,0,0,1,.49,.36)}
  const [u,w,density]=flow.sample(o.x,o.z);
  const affinity=flow.affinity(o.el,o.x,o.z);
  o.chi=Math.min(100,o.chi+.103+(Math.hypot(o.vx,o.vz)>.6?affinity*.72:0));
  if(!o.restGuard&&!o.guardHeld)o.grit=Math.min(o.kit.guard,o.grit+.41);
  if(a&&a.age<a.wind-2&&Math.hypot(o.dx,o.dz)>.1){
   const limit=25*Math.PI/180;
   a.h=a.origin+cap(delta(a.h,a.origin)+cap(delta(yaw(o,v),a.h),-.047,.047),-limit,limit);o.h=a.h
  }
  const ice=o.el!==0&&flow.slippery(o.x,o.z);
  const len=Math.hypot(o.dx,o.dz),speed=.75*o.kit.walk*(o.el===2?3.42:o.el===3?2.86:3.12)*(o.boost?1.43:1)*(ice?.52:1)*(1-density*.24)*(o.st<10?.56:1);
  const run=speed*(o.stun||o.parry?0:a?.11:o.guard?.4:1)/Math.max(1,len);
  if(o.dash&&o.pivot){
   const p=o.pivot,q=(13-o.dash)/12;
   // Two ticks to load, then a quick push and a long braking tail.
   const u=cap((q-.14)/.86,0,1),progress=1-(1-u)**3*(1+3*u);
   const step=(progress-p.progress)*p.length;
   const r=Math.max(.001,distance(o,v)),bearing=yaw(o,v);
   const radius=Math.max(.94,r-step*p.inward);
   const bow=p.inward<-.4?p.sign*.16*(Math.sin(Math.PI*progress)-Math.sin(Math.PI*p.progress)):0;
   const angle=bearing-(step*p.side+bow)/((r+radius)*.5);
   // Increment from the live bearing so a moving enemy cannot tow the player.
   o.vx=(v.x-Math.cos(angle)*radius-o.x)*60;
   o.vz=(v.z-Math.sin(angle)*radius-o.z)*60;
   p.progress=progress;
  }
  if(a?.gap&&(o.el!==0||a.spec)&&a.age<a.wind){
   const route=n=>{
    const t=n/a.wind;
    if(a.spec?.type==='spin')return [Math.min(2.72,Math.max(0,a.range-.88))*t,a.sign*1.08*Math.sin(Math.PI*t)];
    if(a.spec?.type==='meteor')return [Math.min(4,Math.max(0,a.range-.85))*t*t,0];
    if(o.el===0)return [Math.min(3.7,Math.max(0,a.range-1))*t*t*(3-2*t),a.sign*.47*Math.sin(Math.PI*t)];
    return Currents.path(o.el,a.range,a.sign,t*(a.hot?1.16:1))
   };
   const [x,z]=route(a.age),[nx,nz]=route(a.age+1);
   const c=Math.cos(a.origin),s=Math.sin(a.origin);
   o.vx=60*((nx-x)*c-(nz-z)*s);o.vz=60*((nz-z)*c+(nx-x)*s);
   if(o.el===2||a.spec?.type==='spin'){o.h=a.h=yaw(o,v)}
   flow.splash(o.x-.36*c,o.z-.36*s,-o.vx*.39,-o.vz*.39,o.el,.73,.53)
  }else if(!o.dash){
   const response=o.launch?.082:o.stun?.14:o.el===0?.135:len?.19:.25;
   o.vx+=(o.dx*run-o.vx)*response;o.vz+=(o.dz*run-o.vz)*response;
   if(Math.hypot(u,w)>1.2){o.vx+=u*.049;o.vz+=w*.049}
  }
  if(!a&&!o.stun&&!o.guardHeld)o.h+=cap(delta(yaw(o,v),o.h),-.19,.19);
  if(a&&!a.gap&&a.age===a.wind-3&&!['spear','vortex','fissure'].includes(a.kind)&&distance(o,v)<2.1){const assist=Math.min(3.4,Math.max(0,(distance(o,v)-1.54)*4));o.vx+=Math.cos(a.h)*assist;o.vz+=Math.sin(a.h)*assist}
  if(o.guardHeld&&!a&&!o.open&&!o.stun){o.vx*=.6;o.vz*=.6}
  if(a?.spec?.type==='rush'&&o.el===0&&a.age<a.wind&&a.age%5===0)flow.ice(o.x,o.z);
  roster.fields(G,o);
  const ox=o.x,oz=o.z;
  o.x+=o.vx/60;o.z+=o.vz/60;
  for(const b of walls){const d=distance(o,b);if(d<b.r+.39){const h=yaw(b,o);o.x=b.x+Math.cos(h)*(b.r+.39);o.z=b.z+Math.sin(h)*(b.r+.39);if(distance(o,b)<.1){o.x=ox;o.z=oz}}}
  if(len>.01&&!a&&!o.stun&&!o.dash)o.st=Math.max(0,o.st-.052*Math.min(1,len));
  if(!a&&!o.dash&&!o.stun&&!o.open&&!o.guard&&len<.01)o.st=Math.min(100,o.st+.39);
  if(G.t%2===0&&Math.hypot(o.vx,o.vz)>.42)flow.splash(o.x,o.z,o.vx*.14,o.vz*.14,o.el,o.dash?.35:.043,o.dash?.58:.32)
 }
 function step(){
  if(G.result)return;
  if(G.hitstop>0){G.hitstop--;return}
  G.cues=[];G.activeHitboxes=[];G.impactMs=0;G.t++;G.trauma*=.79;
  G.zones=G.zones.filter(z=>z.end>G.t);
  for(let i=walls.length-1;i>=0;i--)if(G.t>walls[i].end)walls.splice(i,1);
  while(fx.length&&G.t-fx[0].t>25)fx.shift();
  for(const o of units){
   if(o.parry===1)o.open=12;
   if(o.dash===1&&o.role==='Evader')o.slip=6;
   for(let j=0;j<2;j++)if(o.cd[j])o.cd[j]--;
   for(const k of ['specialGuard','slip','restGuard','boost','heat','launch','broken','tether','open','stun','guard','dash','lock','parry','parrySuccess','reap','scorch'])if(o[k])o[k]--;
   if(o.broken===1)o.grit=40;
   const v=units[1-o.id];
   if(mode===2||mode===0&&o.id)intent(o,v);
   command(o,v);move(o,v)
  }
  const [p,r]=units;
  // Stop the advancing root. Transfer only the residual separation at the rim.
  units.forEach(edge);
  for(let pass=0;pass<4;pass++){
   const d=distance(p,r),gap=1.54-d;if(gap<.00001)break;
   const h=yaw(p,r),x=Math.cos(h),z=Math.sin(h);
   const fwd=Math.max(0,p.vx*x+p.vz*z),back=Math.max(0,-r.vx*x-r.vz*z);
   const k=gap*(fwd+back>.001?fwd/(fwd+back):.5);
   p.x-=x*k;p.z-=z*k;r.x+=x*(gap-k);r.z+=z*(gap-k);
   p.vx-=x*fwd;p.vz-=z*fwd;r.vx+=x*back;r.vz+=z*back;
   units.forEach(edge)
  }
  // Advance every telegraph together, then resolve shared active frames in a stable alternating order.
  for(const o of units)if(o.action)o.action.age++;
  for(const i of G.t%2?[0,1]:[1,0]){
   const o=units[i],a=o.action;
   if(a){
    if(a.age===a.wind)strike(o,units[1-i],a);
    if(a.age>=a.end)o.action=null
   }
  }
  travel();units.forEach(edge);
  // Feed the floor field from the actual two hand positions and normals.
  for(const o of units){
   const prev=G.poses[o.id],pose=rigs[o.id].update(o,G.t,60,units[1-o.id]);
   G.poses[o.id]=pose;
   if(G.touch?.tick===G.t&&G.touch.id===o.id){
    const m=G.touch;
    const tip=pose.tip;
    if(tip){m.tip=tip;m.y=tip.y}
   }
   if(pose.stamp)flash(pose.stamp.x,pose.stamp.z,3,'dust');
   const a=o.action;
   if(a?.kick){
    const j=a.hand>0?1:0,b=pose.boots[j],last=prev.boots[j];
    if(pose.extension>.04){
     const dx=b.x-last.x,dz=b.z-last.z;
     for(let n=1;n<=3;n++)flow.splash(last.x+dx*n/3,last.z+dz*n/3,
       cap(dx*3,-2,2),cap(dz*3,-2,2),o.el,.12,.28)
    }
    // Release at contact and send a softer ripple from the actual landing.
    if(a.age===a.wind||a.age===a.end-2){
     const power=a.age===a.wind?(a.heavy?1.3:1):.48;
     for(let n=0;n<16;n++){
      const theta=n*Math.PI/8,x=Math.cos(theta),z=Math.sin(theta);
      flow.splash(b.x+x*.28,b.z+z*.28,x*power*1.5,z*power*1.5,o.el,.23*power,.24)
     }
     fx.push({kind:'foot',x:b.x,z:b.z,h:0,el:o.el,t:G.t,r:power})
    }
   }
   if(o.action&&o.action.age<=o.action.wind+2){
    for(let i=0;i<2;i++){
     const {centre:c,normal:n}=pose.palms[i],p=prev.palms[i].centre;
     const push=o.action.heavy?1:.48;
     flow.splash(c.x,c.z,cap((c.x-p.x)*4+n.x*pose.snap,-1.8,1.8),
       cap((c.z-p.z)*4+n.z*pose.snap,-1.8,1.8),o.el,push*(.12+.21*pose.snap),.36)
    }
   }
  }
  if(G.t%2===0)flow.step();
  for(const o of units){
   const a=o.action;
   o.state=o.parrySuccess?'ParrySuccess':o.stun||o.reap?'HitStun':o.guard?'BlockStun':o.open?'Recovery':a?a.age<a.wind?'Startup':a.age===a.wind?'Active':'Recovery':'Neutral';
   o.phase=o.broken?'Guard break':o.boost?'Boost':o.reap?'Fall':o.parry?'Redirect':o.stun?'Hit':o.dash?(o.dash>=11?'Sink':o.dash<=2?'Plant':'Pivot'):o.guard?'Block':o.open?'Exposed':a?.kick?G.poses[o.id].kickPhase:a?a.age<a.wind-3?'Load':a.age<=a.wind?'Snap':'Recover':Math.hypot(o.vx,o.vz)>.38?'Step':'Ready'
  }
  if(!p.hp||!r.hp||G.t>=3600)G.result=p.hp===r.hp?'Draw':(p.hp>r.hp?'P1':mode===0?'CPU':'P2')+' wins'
 }
 return G
}
if(typeof module!=='undefined'){module.exports=match;module.exports.geometry=geometry;module.exports.capsule=capsule;module.exports.sector=sector}
