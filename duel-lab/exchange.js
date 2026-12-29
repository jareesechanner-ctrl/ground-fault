// Ground Fault sparring engine. Fixed 40 Hz, metres, radians, seconds.
function sparring({battle='1v3',element='Earth',enemy='Fire',floor='Court',skill='Veteran',order='Counter',seed=91,style,rivalStyle,slots={}}={}){
  const roster=typeof module==='undefined'?Roster:require('./roster');
  let state=seed;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const E=['Earth','Water','Air','Fire'],[a,b]=battle.split('v').map(Number);
  const dt=.025, units=[],walls=[],events=[],fx=[];
  const Flow=typeof module==='undefined'?Currents:require('./flow.js');
  const flow=new Flow(36,20),elementIndex={Water:0,Fire:1,Air:2,Earth:3};
  const styles={Water:{range:4.45,turn:1.15,move:2.05,rest:1.1},Fire:{range:1.68,turn:1.35,move:2.32,rest:.8},Earth:{range:3.15,turn:.82,move:1.65,rest:1.25},Air:{range:1.98,turn:1.6,move:2.65,rest:.85}};
  const s={zones:[],radius:4.95,links:[null,null],followups:[null,null],chains:[0,0],relays:0,gaps:0,cues:[],units,walls,events,fx,flow,time:0,order,step,point:null,freeze:0,impactSeq:0,impactKind:'',serial:0};
  const D=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y),A=(u,v)=>Math.atan2(v.y-u.y,v.x-u.x);
  const diff=(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y));
  const shift=(u,h,r)=>({x:u.x+Math.cos(h)*r,y:u.y+Math.sin(h)*r});
  function wall(x,y,w,h,end=Infinity){walls.push({x,y,w,h,end})}
  if(floor==='Gate'){wall(0,-3.1,.87,4.88);wall(0,3.1,.87,4.88)}
  if(floor==='Pillars')for(const x of [-2,2])for(const y of [-2,2])wall(x,y,1.35,1.35);
  for(let side=0;side<2;side++){
    const n=side?b:a;
    for(let i=0;i<n;i++){
      const el=E[(E.indexOf(side?enemy:element)+i)%4],id=units.length;
      const build={el:elementIndex[el]};
      roster.equip(build,slots[id]||(!i&&(side?rivalStyle:style))||({Fire:'Rushdown',Air:'Rushdown',Earth:'Brawler',Water:'Zoner'})[el]);
      const {kit,role:styleName}=build;
      units.push({id,side,el,kit,style:styleName,cd:[0,0],x:floor==='Pillars'?(side?4.15:-4.15):side?2.6+i%2*.95:floor==='Gate'?-1.45:-2.7,y:(i-(n-1)/2)*1.55,
        h:side?Math.PI:0,hp:kit.hp,chi:70,grit:kit.guard,boost:0,broken:0,energy:100,balance:100,calm:100,
        role:side?'Advance':'Guard',pose:'Read',until:0,cool:.45+rand(),magic:el==='Earth'?.45+rand()*.32:1+rand()*2,
        talent:side?.68:({Rookie:.34,Trained:.68,Veteran:1})[skill],walk:0,
        sign:i%2?-1:1,decision:0,attacks:0,guard:0,hit:-1});
    }
  }
  function note(u,msg){events.unshift({time:s.time,text:u.el+' '+msg,side:u.side});events.length=Math.min(events.length,6)}
  function blocked(p,r=.39){return Math.hypot(p.x,p.y)>s.radius+.39-r||walls.some(w=>Math.abs(p.x-w.x)<w.w/2+r&&Math.abs(p.y-w.y)<w.h/2+r)}
  function clear(u,v){
    const n=Math.ceil(D(u,v)*5);
    for(let i=1;i<n;i++)if(blocked({x:u.x+(v.x-u.x)*i/n,y:u.y+(v.y-u.y)*i/n},0))return false;
    return true
  }
  // Walk the shortest visible chain of expanded obstacle corners.
  function waypoint(u,v){
    if(!walls.length)return v;
    function line(a,b){
      for(const w of walls){
        let lo=0,hi=1;
        for(const [axis,size] of [['x','w'],['y','h']]){
          const d=b[axis]-a[axis],c=w[axis]-a[axis],r=w[size]/2+.37;
          if(!d){if(Math.abs(c)>=r){hi=-1;break}continue}
          lo=Math.max(lo,Math.min((c-r)/d,(c+r)/d));
          hi=Math.min(hi,Math.max((c-r)/d,(c+r)/d))
        }
        if(lo<=hi)return false
      }
      return true
    }
    if(line(u,v))return v;
    const nodes=[u,v];
    for(const w of walls)for(const x of [-1,1])for(const y of [-1,1]){
      const p={x:w.x+x*(w.w/2+.54),y:w.y+y*(w.h/2+.54)};
      if(!blocked(p))nodes.push(p)
    }
    const costs=nodes.map(()=>Infinity),first=[],done=[];
    costs[0]=0;
    for(let k=0;k<nodes.length;k++){
      let i=-1;
      nodes.forEach((p,j)=>{if(!done[j]&&(i<0||costs[j]<costs[i]))i=j});
      if(i===1||!isFinite(costs[i]))break;
      done[i]=true;
      nodes.forEach((p,j)=>{
        const c=costs[i]+D(nodes[i],p);
        if(!done[j]&&c<costs[j]&&line(nodes[i],p)){costs[j]=c;first[j]=first[i]||p}
      })
    }
    return first[1]||v
  }
  function slide(u,h,d){
    const p=shift(u,h,d);
    const radius=Math.hypot(p.x,p.y);
    if(radius>s.radius){p.x*=s.radius/radius;p.y*=s.radius/radius}
    if(!blocked(p)){u.x=p.x;u.y=p.y;return}
    if(!blocked({x:p.x,y:u.y}))u.x=p.x;
    if(!blocked({x:u.x,y:p.y}))u.y=p.y;
  }
  function pose(u,k,t){u.vx=u.vy=0;u.pose=k;u.start=s.time;u.until=s.time+t}
  function pauseImpact(kind){s.impactMs=Math.max(s.impactMs||0,({impact:60,block:60,counter:90,parry:110})[kind]);s.freeze=Math.max(s.freeze,Math.ceil(s.impactMs/1000/dt));s.impactSeq++;s.impactKind=kind}
  const startup=u=>!!(u.attack||u.form);
  function swept(a,b,v,r){const x=b.x-a.x,y=b.y-a.y,k=Math.max(0,Math.min(1,((v.x-a.x)*x+(v.y-a.y)*y)/Math.max(1e-9,x*x+y*y)));return Math.hypot(v.x-a.x-k*x,v.y-a.y-k*y)<=r}
  function contact(u,v){return shift(v,A(v,u),.43)}
  function effect(u,p,k){fx.push({x:u.x,y:u.y,tx:p.x,ty:p.y,k,el:u.el,t:s.time});if(fx.length>100)fx.shift()}
  function splash(u,x,y,vx,vy,power=.3,r=.4){flow.splash(x,y,vx,vy,elementIndex[u.el],power,r)}
  function laneSafe(u,v,r=.42){const h=A(u,v),d=D(u,v);return !units.some(o=>o.hp&&o.side===u.side&&o!==u&&D(u,o)<d&&Math.abs(Math.sin(diff(A(u,o),h))*D(u,o))<r&&Math.abs(diff(A(u,o),h))<1.57)}
  function pillar(u,p){if(walls.filter(w=>isFinite(w.end)).length>=6||blocked(p,.4)||units.some(o=>D(o,p)<.95))return;
   if(Math.abs(p.x)>5.8||Math.abs(p.y)>4.6)return;wall(p.x,p.y,.68,.68,s.time+2.6);effect(u,p,'fissure');}
  // One claim per opening per team. The player can prioritise handoffs with Relay.
  function offer(u,v){
    if(!v.hp||v.side===u.side)return;
    const old=s.links[u.side];
    if(old&&old.end>s.time)return;
    const candidates=units.filter(w=>w.side===u.side&&w!==u&&w.hp&&
      (w.style==='Rushdown'||w.style==='Brawler'&&w.el!=='Water')&&w.chi>=28&&w.energy>=18&&
      D(w,v)<5.35&&clear(w,v)&&laneSafe(w,v,.42));
    const score=w=>D(w,v)+(w.el==='Earth'?2:0)+Math.max(0,w.until-s.time)*4;
    const ally=candidates.sort((a,b)=>score(a)-score(b))[0];
    if(ally)s.links[u.side]={source:u.id,receiver:ally.id,target:v.id,end:s.time+(u.side===0&&s.order==='Relay'?1.42:.78)}
  }
  function reward(u){
    u.boost=s.time+.59;u.energy=Math.min(100,u.energy+16);u.chi=Math.min(100,u.chi+18)
  }
  function wear(v,cost,u){
    v.grit=Math.max(0,v.grit-cost);v.lastBlock=s.time;
    if(v.grit)return;
    v.broken=s.time+1.2;v.exposed=v.broken;pose(v,'Stagger',1.2);note(v,'guard breaks');
    if(cost>=25&&Math.hypot(v.x,v.y)>s.radius-.22){v.hp=0;note(v,'ring out')}
    offer(u,v)
  }
  function enter(u,v,link,spec){
    const i=elementIndex[u.el],h=A(u,v),wind=spec?spec.wind/60:[.3,.30,.33,.35][i];
    u.h=h;u.chi-=28;u.energy-=18;u.attacks++;u.cool=s.time+(spec?1.1:1.5);u.magic=s.time+1.6;
    u.lastMove=spec?.kind||['wave','wheel','spin','stomp'][i];
    u.gapUntil=s.time+wind+.34;u.attack={spec,gap:true,h,sign:u.sign,range:D(u,v),target:v.id,shield:i===3&&spec?.type!=='meteor',
     heavy:true,serial:++s.serial,reach:1.78,hot:i===1&&flow.affinity(1,u.x,u.y)>.14};
    pose(u,'Coil',wind);s.gaps++;
    if(link){s.followups[u.side]={...link,end:s.time+.58};s.chains[u.side]++;s.relays++;s.links[u.side]=null;u.role='Follow-up'}
    note(u,(link?units[link.source].el+' sets up ':'')+(spec?.name||Flow.moves[i]));
    s.cues.push({kind:i===1?'flame':'swing',heavy:true})
  }
  function advance(u,m){
    const v=units[m.target],i=elementIndex[u.el],duration=u.until-u.start;
    const path=t=>{
      const k=Math.max(0,Math.min(1,(t-u.start)/duration));
      const d=Math.max(0,Math.min(3.8,m.range-1.54));
      if(m.spec?.type==='meteor')return [d*k*k,0];
      if(!i||m.spec?.type==='spin')return [d*k*k*(3-2*k),m.sign*(i?1:.5)*Math.sin(k*Math.PI)];
      return Flow.path(i,m.range-.49,m.sign,k*(m.hot?1.16:1))
    };
    if(!i)flow.ice(u.x,u.y);
    const [x,y]=path(s.time-dt),[nx,ny]=path(s.time);
    slide(u,m.h+Math.atan2(ny-y,nx-x),Math.hypot(nx-x,ny-y));
    u.h=i===2?A(u,v):m.h+Math.max(-.436,Math.min(.436,diff(A(u,v),m.h)));
    splash(u,u.x,u.y,-Math.cos(u.h)*3,-Math.sin(u.h)*3,.58,.51)
  }
  function damage(u,v,power,push,why,light=false){
    if(light&&v.attack?.spec?.armor){
      v.hp=Math.max(0,v.hp-3);effect(v,contact(u,v),'block');pauseImpact('block');note(v,'absorbs a light hit');return
    }
    s.impactHeavy=power>=17;const isCounter=startup(v),pt=contact(u,v);if(isCounter){power*=1.3;push*=1.34;why='counter-hit · '+why}
    v.attack=null;v.form=null;v.defense=null;
    v.hp=Math.max(0,v.hp-power);v.balance=Math.max(0,v.balance-power*1.8);
    v.calm=Math.max(0,v.calm-power);v.hit=s.time;
    // Resolve impact before recoil. Playback holds this exact contact pose.
    v.recoil={h:A(u,v),push:push<0?-Math.min(-push,Math.max(0,D(u,v)-1.54)):push,start:s.time};
    effect(u,pt,isCounter?'counter':'impact');pauseImpact(isCounter?'counter':'impact');
    if(!v.hp){pose(v,'Down',999);note(v,'goes down');v.attack=null;v.form=null;return}
    if(v.form){v.form=null;v.exposed=s.time+.38}
    offer(u,v);
    if(push>.54&&Math.hypot(shift(v,A(u,v),push).x,shift(v,A(u,v),push).y)>s.radius-.12){
     if(v.broken>s.time){v.hp=0;note(v,'ring out')}
     else{pose(v,'Stagger',.79);note(v,'wall slam')}
     return
    }
    if(v.broken>s.time){pose(v,'Stagger',v.broken-s.time);return}
    if(v.balance<5){pose(v,'Stagger',1.35);v.balance=34;v.attack=null;note(v,'loses footing')}
    else{note(u,why);pose(v,'Reel',isCounter?.49:.34)}
  }
  function cast(u,v){
    u.chi-=24;u.magic=s.time+5;u.energy-=18;
    const h=A(u,v);
    if(u.el==='Earth'){
      const p=shift(u,h,1.25),w=Math.abs(Math.cos(h))>.7?.56:2.7,l=w===.56?2.7:.56;
      if(units.some(o=>Math.abs(o.x-p.x)<w/2+.43&&Math.abs(o.y-p.y)<l/2+.43)||
         walls.some(o=>Math.abs(o.x-p.x)<(w+o.w)/2&&Math.abs(o.y-p.y)<(l+o.h)/2)){
        u.chi+=24;u.energy+=18;u.magic=s.time+1;return false
      }
      wall(p.x,p.y,w,l,s.time+3.3);note(u,'raises a divider')
    }else if(u.el==='Air'){
      const angles=Array.from({length:12},(_,i)=>i*Math.PI/6);
      function score(a){const p=shift(u,a,2.3);return blocked(p)||!clear(u,p)?-99:Math.min(...units.filter(o=>o.hp&&o.side!==u.side).map(o=>D(o,p)))-.1*Math.abs(p.x)}
      angles.sort((a,b)=>score(b)-score(a));const p={...u};
      for(let i=0;i<12;i++)slide(u,angles[0],.19);
      effect(p,u,'gust');note(u,'slips out of reach')
    }else{
      for(const o of units)if(o!==u&&o.hp&&o.side!==u.side&&D(u,o)<2.5&&clear(u,o)){
        const rooted=o.el==='Earth'&&o.balance>40&&Math.abs(diff(A(o,u),o.h))<1.1;slide(o,A(u,o),rooted?.22:1.15);o.balance=Math.max(0,o.balance-(rooted?9:24));o.attack=null;pose(o,'Reel',.48)
      }
      effect(u,u,'burst');note(u,'sends a flame ring');
      for(let i=0;i<12;i++){const a=i*Math.PI/6;splash(u,u.x+Math.cos(a),u.y+Math.sin(a),Math.cos(a)*2,Math.sin(a)*2,.33,.45)}
    }
    pose(u,'Cast',.44);return true
  }
  const shots=s.shots=[];
  function charge(o,v){
    const h=A(o,v),drive=o.dir==null?0:Math.max(0,Math.cos(o.dir-h));
    o.h=h;o.energy-=o.el==='Fire'?16:17;o.magic=s.time+{Water:2.9,Fire:2.2,Earth:3.5,Air:2.7}[o.el];
    const kind={Water:'wave',Earth:'fissure',Fire:D(o,v)<2.45?'wheel':'spear',Air:'vortex'}[o.el];
    o.lastMove=kind;
    const heavy=o.chi>=24&&(o.el==='Water'||o.el==='Earth'||v.exposed>s.time||o.attacks%3===2);
    if(heavy)o.chi-=24;
    o.form={heavy,drive,target:v.id,h,kind,serial:++s.serial};o.attacks++;pose(o,'Shape',{Water:.58,Earth:.7,Fire:kind==='wheel'?.47:.31,Air:.54}[o.el]);
  }
  function release(u){
    const {h,drive,kind,heavy,spec}=u.form;const target=units[u.form.target];
    u.form=null;u.activeAt=s.time;pose(u,'Cast',heavy?.52:.36);u.dir=null;
    if(spec?.type==='zone'){
      const center=shift(u,h,Math.min(3.5,Math.max(1.25,D(u,target)-.55)));
      for(let i=-1;i<=1;i++){
       const p=shift(center,h+Math.PI/2,i*.82);
       if(blocked(p,.15))continue;
       if(u.el==='Water')flow.ice(p.x,p.y);
       else if(u.el==='Earth')pillar(u,p);
       else s.zones.push({...p,side:u.side,el:u.el,h,end:s.time+2.25})
      }
      note(u,spec.name);return
    }
    if(!target?.hp||!laneSafe(u,target,kind==='wheel'?.85:.45)){pose(u,'Reset',.25);note(u,'holds cast · ally in lane');return}
    s.cues.push({kind:u.el==='Fire'?'flame':'swing',heavy});
    shots.push({...shift(u,h,.38),spec,heavy,owner:u.id,el:u.el,h,kind,curve:{wave:u.sign*.64,vortex:u.sign*1.4,wheel:0,spear:0,fissure:0}[kind],
      serial:++s.serial,speed:({wave:4.95,spear:8.4,wheel:5.4,vortex:6.3,fissure:5.1}[kind])+drive*1.6,d:0,age:0,reach:(5.35+drive*1.8)*u.kit.range,
      force:(heavy?1:.59)*(1+drive*.43),r:(spec?.type==='shot'?1.18:heavy?1:.68)*{wave:.72,spear:.23,wheel:.82,vortex:.48,fissure:.38}[kind],reflected:false});
    note(u,'releases '+{wave:'a curving wave',fissure:'a seismic fissure',spear:'a flame spear',wheel:'a flame crescent',vortex:'a wind vortex'}[kind])
  }
  function disperse(q){
    q.dead=true;effect(q,q,'spray')
  }
  function miss(q){
    disperse(q);const u=units[q.owner];
    if(u.hp&&!q.reflected){u.energy=Math.max(0,u.energy-9);u.exposed=s.time+.68;note(u,'overextends · open')}
  }
  function projectiles(){
    for(const q of shots){
      if(q.dead)continue;
      if(q.caught){
        const holder=units[q.owner];q.h=A(holder,units[q.returnTo]);q.caught--;
        Object.assign(q,shift(holder,q.h-q.caught*.76,.72+q.r));
        splash(holder,q.x,q.y,-Math.sin(q.h),Math.cos(q.h),.54,.46);continue
      }
      const step=q.speed*dt;
      q.age=(q.age||0)+1;q.h+=(q.curve||0)*Math.cos(q.age*.13)*step/q.reach;
      const before={x:q.x,y:q.y};Object.assign(q,shift(q,q.h,step));q.prev=before;q.d+=step;
      splash(q,q.x,q.y,Math.cos(q.h)*2.2,Math.sin(q.h)*2.2,.38,q.r+.25);
      if(q.spec?.type==='shot'&&q.el==='Fire')q.r=Math.min(1.18,q.r+.035);
      if(q.el==='Water'&&q.heavy&&q.age%4===0)flow.ice(q.x,q.y);
      if(q.kind==='vortex'){q.r=Math.min(1.04,q.r+.022);for(let j=0;j<6;j++){const h=j*Math.PI/3;splash(q,q.x+Math.cos(h)*q.r,q.y+Math.sin(h)*q.r,Math.cos(h)*2,Math.sin(h)*2,.12,.37)}}
      if(q.kind==='vortex'){
        for(const fighter of units){
          const d=D(q,fighter),edge=q.r+.34;
          if(!fighter.hp||fighter.id===q.owner||d<=edge||d>edge+.58||!clear(q,fighter))continue;
          // The outer shear affects footing only. Keep the damage capsule unchanged.
          const force=(1-(d-edge)/.58)*(fighter.el==='Earth'?.35:1);
          slide(fighter,A(q,fighter),.048*force);
          fighter.balance=Math.max(0,fighter.balance-1.9*force)
        }
      }
      if(q.heavy&&q.kind==='fissure'&&q.age%10===0&&q.d>1.05){const back=shift(q,q.h+Math.PI,.96);pillar(units[q.owner],back)}
      if(q.d>q.reach){miss(q);continue}
      if(blocked(q,.12)){
        const w=walls.find(w=>Math.abs(q.x-w.x)<w.w/2+.12&&Math.abs(q.y-w.y)<w.h/2+.12);
        if(w&&isFinite(w.end)&&q.force>1.29){w.end=s.time;note(units[q.owner],'breaks the divider')}
        if(w)disperse(q);else miss(q);continue
      }
      for(const p of shots){
        if(q===p||p.dead||p.caught||units[p.owner].side===units[q.owner].side||D(p,q)>p.r+q.r)continue;
        const clash=Flow.clash(q,p),source=units[q.owner],other=units[p.owner];
        const steam=[q.el,p.el].includes('Fire')&&[q.el,p.el].includes('Water');
        if(steam)flow.steamAt(q.x,q.y);
        effect(source,q,clash);
        if(clash==='shock'){
          for(const fighter of [source,other])if(fighter.hp){
            slide(fighter,A(q,fighter),1.11);fighter.attack=fighter.form=null;pose(fighter,'Reel',.25)
          }
          pauseImpact('counter');note(source,'elemental clash')
        }
        break
      }
      if(q.dead)continue;
      const surfer=units.find(o=>o.hp&&o.side!==units[q.owner].side&&o.attack?.shield&&swept(before,q,o,q.r+.76));
      if(surfer){surfer.attack.shield=false;disperse(q);note(surfer,'stone shield absorbs cast');continue}
      const v=units.find(o=>o.hp&&!(o.slip>s.time)&&o.id!==q.owner&&swept(before,q,o,q.r+.34)&&clear(o,q));
      if(!v)continue;
      const u=units[q.owner],t=s.time;
      const facing=Math.abs(diff(q.h+Math.PI,v.h))<1.43;
      const guard=v.reflect>t||facing&&v.defense?.serial===q.serial&&v.defense.until>=t&&!startup(v)&&v.energy>=6&&v.balance>6;
      if(guard){
        const clean=(v.reflect>t||v.defense?.kind==='parry')&&!q.reflected;v.reflect=0;v.defense=null;v.energy-=6;
        const pt=contact(q,v);
        if(clean){
          reward(v);offer(v,u);pose(v,'ParrySuccess',.15);u.attack=u.form=null;pose(u,'Reel',.42);
          if(v.el==='Water'){q.caught=5;q.returnTo=u.id}
          q.owner=v.id;q.reflected=true;q.h=A(v,u);q.curve=0;q.d=0;q.speed*=1.18;Object.assign(q,shift(v,q.h,.72+q.r));
          effect(v,pt,'parry');pauseImpact('parry');note(v,'deflects the cast');
        }else{
          pose(v,'Guard',.26);v.balance=Math.max(0,v.balance-14*q.force);slide(v,q.h,.15);slide(u,q.h+Math.PI,.08);disperse(q);effect(v,pt,'block');pauseImpact('block');note(v,'guards the cast');wear(v,q.heavy?34:16,u)
        }
      }else{
        if(!q.heavy)u.chi=Math.min(100,u.chi+13);
        const moving=v.dir!=null&&v.until<=t;
        disperse(q);
        const force=q.force*(moving?1.29:1);
        v.balance=Math.max(0,v.balance-force*9);
        damage(u,v,Math.ceil(14*q.force),q.spec?.type==='pull'?-1.65:q.el==='Water'&&q.spec?.type!=='shot'?(q.heavy?-1.35:-.42):Math.min(1.2,force*(q.el==='Air'?1.16:.68)),q.reflected?'returns the cast':moving?'catches a step':'breaks through',!q.heavy)
      }
    }
    for(let i=shots.length-1;i>=0;i--)if(shots[i].dead)shots.splice(i,1)
  }
  function resolve(u){
    const m=u.attack;u.attack=null;u.activeAt=s.time;s.activeBox={x:u.x,y:u.y,h:u.h,r:m.reach,angle:.64};
    if(m.fake){pose(u,'Reset',.25);note(u,'feints');return}
    s.cues.push({kind:u.el==='Fire'?'flame':'swing',heavy:m.heavy});
    const kind=u.lastMove;
    const castArc=kind==='spin'||kind==='wheel'||kind==='wave';
    const reach=m.reach;
    for(let j=-3;j<=3;j++){const h=u.h+j*(castArc?.36:.1),p=shift(u,h,reach*.6);splash(u,p.x,p.y,Math.cos(h)*1.3,Math.sin(h)*1.3,m.heavy?.42:.13,.36)}
    if(m.heavy&&!units.some(o=>o!==u&&o.hp&&D(u,o)<2.4))effect(u,shift(u,u.h,.85),kind==='stomp'?'fissure':kind==='spin'?'vortex':'sweep');
    pose(u,m.heavy?'Kick':'Strike',m.counter?.25:m.heavy?.52:.38);
    // The first body in the committed lane takes the blow, including an ally.
    const v=units.filter(o=>o.hp&&!(o.slip>s.time)&&o!==u&&D(u,o)<=m.reach+.34&&Math.abs(diff(A(u,o),u.h))<.64&&clear(u,o)).sort((x,y)=>D(u,x)-D(u,y))[0];
    if(!v){if(m.heavy)u.exposed=s.time+.61;note(u,'misses and recovers');u.cool+=.36;return}
    if(!m.heavy)u.chi=Math.min(100,u.chi+13);
    const angle=Math.abs(diff(A(v,u),v.h)),front=angle<1.13;
    const ready=v.reflect>s.time||front&&v.defense?.serial===m.serial&&v.defense.until>=s.time&&!startup(v)&&v.energy>6&&v.balance>6;
    if(ready){
      const clean=v.reflect>s.time||v.defense?.kind==='parry';v.reflect=0;v.defense=null;v.energy-=clean?8:5;const pt=contact(u,v);
      if(clean){reward(v);offer(v,u);pose(v,'ParrySuccess',.15);v.reply=u.id;v.cool=s.time+.15;pose(u,'Stagger',.45);effect(v,pt,'parry');pauseImpact('parry');note(v,'deflects the strike')}
      else{pose(v,'Guard',.26);v.balance=Math.max(0,v.balance-(m.heavy?19:7));v.recoil={h:A(u,v),push:.14,start:s.time};u.recoil={h:A(v,u),push:.1,start:s.time};effect(v,pt,'block');pauseImpact('block');note(v,'blocks '+u.el);wear(v,m.spec?.armor?(m.spec.slot?86:61):m.heavy?36:13,u)}
    }else damage(u,v,((m.heavy?23:14)+(m.counter?5:0))*(m.hot?1.18:1),m.heavy?1.09:.13,
      u.side===v.side?'clips an ally':angle>=2.22?'lands a blindside hit':m.counter?'lands a riposte':m.heavy?'lands a heavy kick':u.lastMove==='punch'?'lands a straight strike':u.lastMove==='elbow'?'lands an elbow':u.lastMove==='sweep'?'sweeps the legs':'lands a side kick',!m.heavy);
  }
  // AI commits a defense before contact, only against a visible, incoming threat.
  function readThreat(v){
    if(!v.hp||startup(v)||v.until>s.time||v.exposed>s.time||v.energy<7)return;
    const threats=[];
    for(const q of shots)if(units[q.owner].side!==v.side&&!q.dead&&!q.caught&&clear(v,q)){
      const vx=v.x-q.x,vy=v.y-q.y,along=vx*Math.cos(q.h)+vy*Math.sin(q.h),across=Math.abs(vx*Math.sin(q.h)-vy*Math.cos(q.h));
      if(along>0&&across<q.r+.34)threats.push({serial:q.serial,eta:Math.max(0,(along-q.r-.34)/q.speed),h:q.h+Math.PI});
    }
    for(const u of units)if(u.hp&&u.side!==v.side&&u.attack&&D(u,v)<u.attack.reach+.34&&Math.abs(diff(A(u,v),u.h))<.72&&clear(u,v))threats.push({serial:u.attack.serial,eta:u.until-s.time,h:A(v,u)});
    const a=threats.filter(q=>q.eta>=0&&q.eta<=(v.style==='Evader'?.22:.15)&&Math.abs(diff(q.h,v.h))<1.13).sort((a,b)=>a.eta-b.eta||a.serial-b.serial)[0];
    if(!a||v.read===a.serial)return;v.read=a.serial;
    if(v.style==='Evader'&&v.chi>=28&&v.energy>=18){
      const preferred=v.nextSlot||0,slot=v.cd[preferred]<=s.time?preferred:1-preferred;
      if(v.cd[slot]<=s.time){
       const spec=roster.special({role:v.style,kit:v.kit,el:elementIndex[v.el]},slot);
       v.nextSlot=1-slot;v.cd[slot]=s.time+v.kit.cd/60;v.chi-=28;v.energy-=18;note(v,spec.name);
       if(!slot){v.reflect=s.time+.38;pose(v,'Guard',.38)}
       else{
        const foe=units[v.target];
        if(foe){
         const p=shift(foe,foe.h+v.sign*2.1,1.64);
         if(!blocked(p)&&clear(v,p)&&D(v,p)<4.6)Object.assign(v,p);
         else slide(v,a.h+v.sign*1.57,1.36)
        }
        v.slip=s.time+.3;pose(v,'Evade',.3)
       }
       return
      }
    }
    if((v.el==='Fire'||v.el==='Air')&&a.eta<.15&&v.energy>16&&shots.some(q=>q.serial===a.serial)&&rand()<.49){
      const prev={...v};slide(v,a.h+v.sign*1.57,1.17*v.kit.dash);
      if(D(prev,v)>.91){reward(v);pose(v,'Evade',.14);note(v,'perfect step');return}
    }
    if(rand()<.45+.42*v.talent){v.defense={serial:a.serial,kind:rand()<.12+.32*v.talent?'parry':'guard',until:s.time+(v.style==='Evader'?.22:.15)+dt};v.dir=null;v.vx=v.vy=0;}
  }
  function think(u){
    const foes=units.filter(v=>v.hp&&u.side!==v.side).sort((x,y)=>D(u,x)-D(u,y));
    if(!foes.length)return;
    const allies=units.filter(v=>v.hp&&u.side===v.side&&v!==u);
    const near=foes.filter(v=>D(u,v)<3.65&&clear(u,v));
    const order=u.side?'Pressure':s.order,escape=order==='Breakout',pair=order==='Back to back';
    const t=s.time;
    u.energy=Math.min(100,u.energy+dt*(u.attack?0:u.pose==='Reset'?19:10));
    u.balance=Math.min(100,u.balance+dt*(t-u.hit>.85?12:1));
    u.calm=Math.min(100,Math.max(0,u.calm+dt*(near.some(v=>Math.abs(diff(A(u,v),u.h))>2.1)?-17:6)));
    if(u.form){if(t>=u.until)release(u);return}
    if(u.attack){if(u.attack.gap)advance(u,u.attack);if(t>=u.until)resolve(u);return}
    if(t<u.until||u.defense?.until>=t)return;
    const reply=units[u.reply];u.reply=null;
    const counter=reply?.hp&&D(u,reply)<1.98&&clear(u,reply);
    let v=counter?reply:foes.find(o=>clear(u,o))||foes[0];
    if(!u.side&&order==='Peel'&&allies.length&&!counter){
      const ally=allies.slice().sort((x,y)=>x.hp-y.hp)[0];
      v=foes.slice().sort((x,y)=>D(x,ally)-D(y,ally))[0]
    }
    if(!u.side&&order==='Collapse'&&!counter)v=foes.find(o=>o.id===s.focus)||foes[0];
    const link=s.links[u.side];
    const follow=!escape&&!counter&&link?.receiver===u.id&&link.end>t&&units[link.target].hp;
    if(follow)v=units[link.target];
    const d=D(u,v),h=A(u,v),enough=u.energy>22;
    const others=allies.filter(o=>o.target===v.id&&(D(o,v)<d-.3||Math.abs(D(o,v)-d)<=.3&&o.id<u.id));
    const rank=others.length;
    u.target=v.id;
    const flank=u.side&&rank>0&&rank<3,intercept=u.side&&rank>=3;
    u.role=u.side?['Duel','Flank','Support','Cut off'][Math.min(rank,3)]:escape?'Escape':near.length>1?'Surrounded':order;
    const profile={...styles[u.el],range:u.kit.spacing},turn=(2.3+u.talent*3.6)*dt*profile.turn;
    if(counter)u.h=h;else u.h+=Math.max(-turn,Math.min(turn,diff(h,u.h)));
    const rush=u.style==='Rushdown',recover=v.exposed>t||v.pose==='Cast'&&v.until>t||v.pose==='Reel'&&v.until>t;
    const threat=shots.some(q=>units[q.owner].side!==u.side&&D(q,u)<3.5&&Math.cos(diff(q.h,A(q,u)))>.83);
    // Tactics choose the window. The same roster as Duel Lab supplies both moves.
    if(!escape&&!counter&&enough&&u.chi>=28&&t>=u.cool&&clear(u,v)&&laneSafe(u,v)&&Math.abs(diff(h,u.h))<.62){
      const slot=u.nextSlot||0;
      const spec=roster.special({role:u.style,kit:u.kit,el:elementIndex[u.el]},slot);
      const entry=rush&&d>1.64&&d<4.92&&(follow||recover||threat||t>u.magic-.3);
      if(t>=u.cd[slot]&&(entry||u.style==='Zoner'&&d>2&&d<7||u.style==='Brawler'&&d<1.93)){
       u.nextSlot=1-slot;u.cd[slot]=t+u.kit.cd/60;
       if(spec.gap){enter(u,v,follow?link:null,spec);return}
       u.energy-=18;u.chi-=28;u.attacks++;u.h=h;u.lastMove=spec.kind;
       u.cool=t+(rush?1.1:1.64);u.magic=u.cool;
       const move={spec,heavy:true,serial:++s.serial,target:v.id,h,kind:spec.kind,drive:0,reach:slot?2.16:1.85};
       if(spec.armor)u.attack=move;else u.form=move;
       pose(u,spec.armor?'Coil':'Shape',spec.wind/60);note(u,spec.name);return
      }
    }
    if(!escape&&!counter&&u.style!=='Zoner'&&u.el!=='Water'&&d>1.54&&d<4.94&&u.chi>=28&&u.energy>=18&&(t>=u.cool||follow&&order==='Relay')&&
       (follow||rush&&(recover||u.boost>t||threat&&u.el==='Air')||threat&&u.el==='Earth'||rush&&t>u.magic+1.3&&d<3.1)&&clear(u,v)&&laneSafe(u,v)){
      enter(u,v,follow?link:null);return
    }
    if(!escape&&!counter&&u.magic<t&&u.energy>30&&clear(u,v)){
      if((u.el==='Earth'&&near.length>1&&d>2.05&&d<3.65&&(floor!=='Gate'||Math.abs(u.x)>2.2)||u.el==='Fire'&&d<2.12&&near.length>1||u.el==='Air'&&d<1.6&&near.length>1)&&u.chi>=24&&cast(u,v))return;
      if((!rush||d>4.8||u.chi<28||t>u.magic+1.8)&&d>(u.el==='Fire'?1.65:1.82)&&d<5.75&&Math.abs(diff(h,u.h))<.55&&laneSafe(u,v,u.el==='Water'||u.el==='Air'?.70:.4)){
        charge(u,v);return
      }
    }
    const attackable=d<(counter?1.95:1.79)&&Math.abs(diff(h,u.h))<.38&&clear(u,v);
    const wait=order==='Counter'&&!counter&&t-u.hit>1&&t%3.2<1.65;
    const crowded=u.side&&rank>0&&others.some(o=>Math.abs(diff(A(v,o),A(v,u)))<.99&&(o.attack||D(o,v)<1.5));
    if(!crowded&&!escape&&attackable&&(enough||(counter&&u.energy>10))&&t>=u.cool&&!wait){
      const heavy=u.chi>=24&&!counter&&rand()<(v.balance<48?.8:.35),fake=!counter&&rand()<.12;
      const wind=counter?.225:heavy?.35:fake?.25:u.el==='Fire'?.25:u.el==='Earth'?.325:.3;
      u.lastMove=heavy?{Fire:'wheel',Water:'wave',Earth:'stomp',Air:'spin'}[u.el]:u.el==='Earth'||u.el==='Fire'?'punch':d<1.14?'elbow':d<1.47?'sweep':'side';
      u.attack={heavy,fake,counter,serial:++s.serial,reach:counter?1.97:heavy?1.84:1.65};u.attacks++;
      if(heavy)u.chi-=24;
      u.energy-=counter?8:fake?4:heavy?21:12;
      u.cool=t+wind+(heavy?1.2:.82)*profile.rest;
      if(d>1.54)slide(u,h,Math.min(.16,d-1.54));pose(u,counter?'Riposte':heavy?'Coil':'Probe',wind);return
    }
    // Score short steps for sight lines, exit space and exposure to the flank.
    if(t>=u.decision){
      u.decision=t+.14+(1-u.talent)*.1;
      let goal=v,range=order==='Contain'?Math.max(2.25,profile.range):u.energy>22&&!counter?profile.range:1.21;
      if(order==='Relay'){
       if(u.style==='Zoner')range=3.95;else if(u.style==='Brawler')range=1.62;
       else if(!follow&&!recover&&allies.length)range=2.68
      }
      if(rush&&v.form&&!recover)range=3.34;
      if(flank||intercept){
        const leader=others[0],offset=intercept?Math.PI:rank===1?1.78:-1.78;
        goal=shift(v,A(v,leader)+offset,u.energy>22?profile.range:1.18);range=0;
      }
      if(pair&&allies.length){
        const friend=allies.slice().sort((x,y)=>D(u,x)-D(u,y))[0];
        if(D(u,friend)>1.5){goal=friend;range=1.12}
      }
      if(u.side&&floor==='Gate'&&u.x>0&&v.x<-.12){
        goal=rank?{x:1.56+.68*rank,y:rank%2?1.25:-1.25}:{x:0,y:0};range=0;
      }
      if(blocked(goal)){goal=v;range=1.2}
      const path=waypoint(u,goal);
      if(path!==goal){goal=path;range=0}
      const reset=!enough||u.balance<17||u.cool-t>.52;
      if(reset&&goal===v)range=2.18;
      const waypointExit=escape&&s.point?waypoint(u,s.point):null;let best=-1e6;u.dir=null;
      for(let j=0;j<=16;j++){
        const dir=j*Math.PI/8,p=j===16?u:shift(u,dir,Math.min(.48,Math.max(.15,D(u,goal))));
        if(blocked(p))continue;
        let score=-Math.abs(D(p,goal)-range)*2.7;
        if(escape)score=s.point?-D(p,waypointExit)*4:D(p,v)*2-.25*Math.hypot(p.x,p.y);
        if(!escape&&!u.side&&foes.length>1&&floor==='Gate'&&u.talent>.5&&['Counter','Contain'].includes(order)&&foes.every(o=>o.x>-.98)){
            score-=5*Math.hypot(p.x+.67,p.y);
          }
          if(!escape&&!u.side&&near.length>1){
          for(const o of near)score+=u.talent*(Math.min(1.55,D(p,o))-.98*Math.abs(diff(A(p,o),h)));
          if(floor==='Gate'&&u.x<0)score-=Math.abs(p.y)*.9;
        }
        for(const o of allies)score-=Math.max(0,1.13-D(p,o))*4;
        if(j!==16)score+=({Water:.28,Fire:.05,Earth:.015,Air:.73}[u.el])*u.sign*Math.sin(dir-h);
        if(score>best){best=score;u.dir=j===16?null:dir}
      }
      u.pose=reset?'Reset':wait?'Read':'Step';
    }
    {
      const [fxv,fyv,dye]=flow.sample(u.x,u.y);
      const speed=.75*u.kit.walk*profile.move*(u.boost>t?1.45:1)*(u.el!=='Water'&&flow.slippery(u.x,u.y)?.54:1)*(escape?1.33:1)*(1-dye*.12);
      const accel=u.el==='Water'?.14:u.dir==null?.4:.29;
      u.vx=(u.vx||0)*(1-accel)+(u.dir==null?0:Math.cos(u.dir)*speed*accel);
      u.vy=(u.vy||0)*(1-accel)+(u.dir==null?0:Math.sin(u.dir)*speed*accel);
      u.vx+=fxv*.016;u.vy+=fyv*.016;
      const d=Math.hypot(u.vx,u.vy)*dt;
      slide(u,Math.atan2(u.vy,u.vx),d);u.walk+=d*5;
      if(Math.floor(t*8)!==Math.floor((t-dt)*8)&&d>.015){splash(u,u.x,u.y,u.vx*.16,u.vy*.16,.06,.3);if(u.el==='Earth'&&Math.floor(u.walk/2)!==Math.floor((u.walk-d*5)/2))effect(u,u,'dust')}
    }
  }
  function step(){
    if(s.result)return;
    if(s.freeze>0){s.freeze--;return}
    s.cues=[];s.activeBox=null;s.impactMs=0;s.time+=dt;
    for(let i=walls.length-1;i>=0;i--)if(walls[i].end<s.time)walls.splice(i,1);
    while(fx.length&&s.time-fx[0].t>.5)fx.shift();
    s.zones=s.zones.filter(p=>p.end>s.time);
    for(const u of units)if(u.hp){
      if(u.recoil){
       const age=(s.time-u.recoil.start)/.225;
       const left=Math.max(0,1-age),prev=Math.max(0,Math.min(1,1-age+dt/.225));
       slide(u,u.recoil.h,u.recoil.push*(prev**2-left**2));
       if(age>=1)u.recoil=null
      }
      const z=s.zones.find(p=>p.side!==u.side&&D(u,p)<.86);
      if(z){if(z.el==='Air')slide(u,z.h,.084);else if(Math.round(s.time*40)%10===0)u.hp=Math.max(0,u.hp-2)}
      const wake=flow.affinity(elementIndex[u.el],u.x,u.y);
      u.chi=Math.min(100,u.chi+dt*(6.2+(u.dir!=null?32*wake:0)));
      if(u.broken&&s.time>=u.broken){u.broken=0;u.grit=40}
      if(!u.broken&&s.time-(u.lastBlock||0)>1.2)u.grit=Math.min(u.kit.guard,u.grit+dt*23);
      readThreat(u)
    }
    projectiles();
    if(Math.round(s.time/dt)%2===0)flow.step();
    const living=units.filter(o=>o.hp);
    s.focus=living.filter(u=>u.side).sort((x,y)=>x.hp-y.hp)[0]?.id;
    for(const u of living)if(u.hp)think(u);
    for(const u of units)u.state=!u.hp?'HitStun':u.pose==='ParrySuccess'&&u.until>s.time?'ParrySuccess':['Reel','Stagger'].includes(u.pose)&&u.until>s.time?'HitStun':u.pose==='Guard'&&u.until>s.time?'BlockStun':u.form||u.attack?'Startup':u.activeAt===s.time?'Active':u.until>s.time?'Recovery':'Neutral';
    for(let pass=0;pass<7;pass++)for(const u of living)for(const v of living)if(u.hp&&v.hp&&u.id<v.id){
      const gap=(u.side===v.side?1.18:1.54)-D(u,v);
      if(gap<.0001)continue;
      const h=A(u,v),k=pass===0&&u.attack?.gap?1:pass===0&&v.attack?.gap?0:.5;
      slide(u,h+Math.PI,gap*k);slide(v,h,gap*(1-k))
    }
    const left=[0,1].map(i=>units.reduce((n,u)=>n+(u.side===i?u.hp:0),0));
    if(!left[0]||!left[1])s.result=left[0]?'Squad wins':'Rivals win';
    else if(s.time>=60)s.result='Time • '+(left[0]/a===left[1]/b?'Draw':left[0]/a>left[1]/b?'Squad ahead':'Rivals ahead');
  }
  return s
}
if(typeof module!=='undefined')module.exports=sparring;
