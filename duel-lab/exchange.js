// Ground Fault sparring engine. Fixed 40 Hz, metres, radians, seconds.
function sparring({battle='1v3',element='Earth',enemy='Fire',floor='Court',skill='Veteran',order='Counter',directional=false,seed=91}={}){
  let state=seed;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const E=['Earth','Water','Air','Fire'],[a,b]=battle.split('v').map(Number);
  const dt=.025, units=[],walls=[],events=[],fx=[];
  const s={units,walls,events,fx,time:0,order,step,point:null};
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
      units.push({id,side,el,x:floor==='Pillars'?(side?4.15:-4.15):side?2.6+i%2*.95:floor==='Gate'?-1.45:-2.7,y:(i-(n-1)/2)*1.55,
        h:side?Math.PI:0,hp:100,energy:100,balance:100,calm:100,
        role:side?'Advance':'Guard',pose:'Read',until:0,cool:.45+rand(),magic:el==='Earth'?.45+rand()*.32:1+rand()*2,
        talent:side?.68:({Rookie:.34,Trained:.68,Veteran:1})[skill],walk:0,
        sign:i%2?-1:1,decision:0,attacks:0,guard:0,hit:-1});
    }
  }
  function note(u,msg){events.unshift({time:s.time,text:u.el+' '+msg,side:u.side});events.length=Math.min(events.length,6)}
  function blocked(p,r=.39){return Math.abs(p.x)>6.6-r||Math.abs(p.y)>5.3-r||walls.some(w=>Math.abs(p.x-w.x)<w.w/2+r&&Math.abs(p.y-w.y)<w.h/2+r)}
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
    if(!blocked({x:p.x,y:u.y}))u.x=p.x;
    if(!blocked({x:u.x,y:p.y}))u.y=p.y;
  }
  function pose(u,k,t){u.vx=u.vy=0;u.pose=k;u.start=s.time;u.until=s.time+t}
  function effect(u,p,k){fx.push({x:u.x,y:u.y,tx:p.x,ty:p.y,k,el:u.el,t:s.time})}
  function damage(u,v,power,push,why){
    v.hp=Math.max(0,v.hp-power);v.balance=Math.max(0,v.balance-power*1.8);
    v.calm=Math.max(0,v.calm-power);v.hit=s.time;
    slide(v,A(u,v),push);effect(u,v,'impact');
    if(!v.hp){pose(v,'Down',999);note(v,'goes down');v.attack=null;v.form=null;return}
    if(v.form){v.form=null;v.exposed=s.time+.38}
    if(v.balance<5){pose(v,'Stagger',1.35);v.balance=34;v.attack=null;note(v,'loses footing')}
    else{note(u,why);if(!v.attack)pose(v,'Reel',.34)}
  }
  function cast(u,v){
    u.magic=s.time+6;u.energy-=18;
    const h=A(u,v);
    if(u.el==='Earth'){
      const p=shift(u,h,1.25),w=Math.abs(Math.cos(h))>.7?.56:2.7,l=w===.56?2.7:.56;
      if(units.some(o=>Math.abs(o.x-p.x)<w/2+.43&&Math.abs(o.y-p.y)<l/2+.43)||
         walls.some(o=>Math.abs(o.x-p.x)<(w+o.w)/2&&Math.abs(o.y-p.y)<(l+o.h)/2)){
        u.energy+=18;u.magic=s.time+1;return false
      }
      wall(p.x,p.y,w,l,s.time+3.3);note(u,'raises a divider')
    }else if(u.el==='Air'){
      const angles=Array.from({length:12},(_,i)=>i*Math.PI/6);
      function score(a){const p=shift(u,a,2.3);return blocked(p)||!clear(u,p)?-99:Math.min(...units.filter(o=>o.hp&&o.side!==u.side).map(o=>D(o,p)))-.1*Math.abs(p.x)}
      angles.sort((a,b)=>score(b)-score(a));const p={...u};
      for(let i=0;i<12;i++)slide(u,angles[0],.19);
      effect(p,u,'gust');note(u,'slips out of reach')
    }else{
      for(const o of units)if(o!==u&&o.hp&&D(u,o)<2.5&&clear(u,o)){
        const rooted=o.el==='Earth'&&o.balance>40&&Math.abs(diff(A(o,u),o.h))<1.1;slide(o,A(u,o),rooted?.22:1.15);o.balance=Math.max(0,o.balance-(rooted?9:24));o.attack=null;pose(o,'Reel',.48)
      }
      effect(u,u,'burst');note(u,'pushes everyone back')
    }
    pose(u,'Cast',.44);return true
  }
  // Directions are presented from the defender's point of view.
  const lanes=['Left','Top','Right'],shots=[];
  Object.assign(s,{shots,input,manual:false});
  if(directional)for(const o of units)Object.assign(o,{lane:'Top',magic:.55+.045*o.id,parry:-1,lock:0,exposed:0,grace:0});
  function charge(o,v,lane){
    const h=A(o,v),drive=o.dir==null?0:Math.max(0,Math.cos(o.dir-h));
    o.h=h;o.energy-=19;o.magic=s.time+3.4;
    o.form={lane,drive,target:v.id,h};pose(o,'Shape',lane==='Top'?.93:.78);
    note(o,'winds up · '+lane)
  }
  function input(key){
    const o=units[0],t=s.time;
    if(!directional||!o.hp||s.result)return false;
    if(key==='Auto'){s.manual=false;return true}
    if(key==='Manual'){s.manual=true;return true}
    if((o.lock>t&&key!=='Cast')||o.exposed>t||o.attack||['Stagger','Reel','Kick','Strike','Cast'].includes(o.pose)&&t<o.until)return false;
    if(lanes.includes(key)){
      if(o.form){
        if(o.energy<6||o.form.lane===key||o.until-t<.27||o.form.shifted)return false;
        o.energy-=6;o.form={...o.form,lane:key,shifted:true};o.until=t+.38;
        note(o,'shifts to '+key);return true
      }
      if(o.energy<5)return false;
      s.manual=true;o.lane=key;o.parry=t+.38;o.lock=t+.46;o.energy-=5;return true
    }
    if(o.form)return false;
    if(key==='Cast'){
      const v=units.filter(v=>v.hp&&v.side&&clear(o,v)).sort((a,b)=>D(o,a)-D(o,b))[0];
      if(!v||o.magic>t||o.energy<20)return false;
      s.manual=true;charge(o,v,o.lane);return true
    }
    if(o.energy<13)return false;
    const h=o.h+(key==='Slip L'?-1:1)*Math.PI/2;
    const start={...o};for(let i=0;i<9;i++)slide(o,h,.17);
    if(D(start,o)<.1)return false;
    o.energy-=13;o.lock=t+.48;o.dir=null;pose(o,'Evade',.34);effect(start,o,'gust');return true
  }
  function release(u){
    const {lane,h,drive,target}=u.form;
    u.form=null;pose(u,'Cast',.36);u.dir=null;
    if(u.el==='Earth'&&lane==='Top'&&cast(u,units[target])){u.energy+=18;u.magic=s.time+3.4;return}
    u.magic=s.time+3.4;const side=lanes.indexOf(lane)-1;
    shots.push({...shift(u,h,.38),lane,owner:u.id,el:u.el,h:h-side*.23,curve:side*.46,
      speed:(u.el==='Air'?6.3:4.55)+drive*1.6,d:0,reach:5.35+drive*1.8,
      force:1+drive*.43,r:side?.52:.29,reflected:false});
    note(u,'releases · '+lane)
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
      const step=q.speed*dt;
      q.h+=q.curve*step/q.reach;
      Object.assign(q,shift(q,q.h,step));q.d+=step;
      if(q.d>q.reach){miss(q);continue}
      if(blocked(q,.12)){
        const w=walls.find(w=>Math.abs(q.x-w.x)<w.w/2+.12&&Math.abs(q.y-w.y)<w.h/2+.12);
        if(w&&isFinite(w.end)&&q.force>1.29){w.end=s.time;note(units[q.owner],'breaks the divider')}
        if(w)disperse(q);else miss(q);continue
      }
      for(const p of shots){
        if(q===p||p.dead||p.owner===q.owner||D(p,q)>p.r+q.r)continue;
        const water=[p,q].find(x=>x.el==='Water'),fire=[p,q].find(x=>x.el==='Fire');
        if(water&&fire){
          const strong=water.speed*water.force>=fire.speed*fire.force?water:fire;
          disperse(strong===fire?water:fire);strong.force*=.62;
          note(units[strong.owner],strong===water?'extinguishes flame':'vaporises the wave')
        }else if(p.el==='Air'||q.el==='Air'){
          const other=p.el==='Air'?q:p;other.h+=1.14;other.force*=.7;disperse(other===q?p:q)
        }else{disperse(q);disperse(p)}
        break
      }
      if(q.dead)continue;
      const v=units.find(o=>o.hp&&o.id!==q.owner&&D(o,q)<q.r+.34&&clear(o,q));
      if(!v)continue;
      const u=units[q.owner],t=s.time,auto=v.id!==0||!s.manual;
      const facing=Math.abs(diff(q.h+Math.PI,v.h))<1.43;
      const guard=facing&&v.exposed<=t&&!v.attack&&!v.form&&v.energy>=6&&v.balance>6&&
        (v.until<=t||['Guard','Evade'].includes(v.pose));
      if(auto&&guard&&rand()<.28+v.talent*.52){v.lane=q.lane;v.parry=rand()<v.talent*.45?t+.04:-1}
      if(guard&&v.lane===q.lane){
        v.energy-=6;pose(v,'Guard',.24);
        if(v.parry>=t&&!q.reflected){
          q.owner=v.id;q.reflected=true;q.h=A(v,u);q.curve=0;q.d=0;q.speed*=1.18;
          v.parry=-1;v.lock=t+.32;effect(v,v,'parry');note(v,'redirects · '+q.lane);
        }else{
          v.balance=Math.max(0,v.balance-18*q.force);disperse(q);note(v,'guards · '+q.lane)
        }
      }else{
        const moving=v.dir!=null&&v.until<=t;
        v.form=null;v.attack=null;disperse(q);
        const force=q.force*(moving?1.29:1);
        v.balance=Math.max(0,v.balance-force*9);
        damage(u,v,Math.ceil(14*q.force),Math.min(1.2,force*.68),q.reflected?'returns the cast':moving?'catches a step':'breaks through · '+q.lane)
      }
    }
    for(let i=shots.length-1;i>=0;i--)if(shots[i].dead)shots.splice(i,1)
  }
  function resolve(u){
    const m=u.attack;u.attack=null;
    if(m.fake){pose(u,'Reset',.25);note(u,'feints');return}
    pose(u,m.heavy?'Kick':'Strike',m.counter?.22:.38);
    // The first body in the committed lane takes the blow, including an ally.
    const v=units.filter(o=>o.hp&&o!==u&&D(u,o)<=m.reach&&Math.abs(diff(A(u,o),u.h))<.64&&clear(u,o)).sort((x,y)=>D(u,x)-D(u,y))[0];
    if(!v){note(u,'misses and recovers');u.cool+=.36;return}
    const angle=Math.abs(diff(A(v,u),v.h)),front=angle<1.13;
    const ready=!(v.exposed>s.time)&&!v.form&&!v.attack&&!['Stagger','Reel','Kick','Strike','Cast'].includes(v.pose)&&v.energy>9&&v.balance>9;
    const counter=!v.side&&s.order==='Counter';
    const chance=(front?.46:angle<2.22?.14:0)*(.75+v.talent*.97)*(.55+.0045*v.calm)+(front&&counter?.16:0);
    if(ready&&s.time>v.guard&&rand()<chance){
      v.guard=s.time+.56-.34*v.talent;v.energy-=12-5*v.talent;
      if(v.el==='Water'&&s.time>=v.magic&&v.energy>15){
        v.energy-=12;v.magic=s.time+5;pose(v,'Turn',.46);
        const p={...u};for(let i=0;i<10;i++)slide(u,v.h+v.sign*1.52,.17);
        effect(p,u,'gust');fx.at(-1).el='Water';
        const other=units.find(o=>o!==u&&o!==v&&o.hp&&D(o,u)<1.1);
        if(other)damage(v,other,8,.6,'redirects into another fighter');
        damage(v,u,9,.22,'redirects the attack');u.attack=null;pose(u,'Stagger',.83);
      }else if(front&&(counter||v.el==='Air')&&rand()<.55){
        const old={...v};slide(v,v.h+v.sign*1.57,floor==='Gate'?.32:.68);
        if(D(old,v)>.29){pose(v,'Evade',.27);v.reply=u.id;v.cool=s.time+.23;note(v,'sidesteps for a counter');return}
        pose(v,'Guard',.32);v.balance-=9;note(v,'braces against the wall')
      }else{
        pose(v,'Guard',.34);v.balance=Math.max(0,v.balance-(m.heavy?26:13)*(v.el==='Earth'?.55:1));
        effect(u,v,'block');note(v,'blocks '+u.el);
        if(front&&v.balance>24){v.reply=u.id;v.cool=s.time+.28}
      }
    }else damage(u,v,(m.heavy?23:14)+(m.counter?5:0),m.heavy?.58:.18,
      u.side===v.side?'clips an ally':angle>=2.22?'lands a blindside hit':m.counter?'lands a counter':m.heavy?'lands a heavy kick':'lands a jab');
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
    if(u.attack){if(t>=u.until)resolve(u);return}
    if(t<u.until)return;
    const reply=units[u.reply];u.reply=null;
    const counter=reply?.hp&&D(u,reply)<1.98&&clear(u,reply);
    let v=counter?reply:foes.find(o=>clear(u,o))||foes[0];
    if(!u.side&&order==='Peel'&&allies.length&&!counter){
      const ally=allies.slice().sort((x,y)=>x.hp-y.hp)[0];
      v=foes.slice().sort((x,y)=>D(x,ally)-D(y,ally))[0]
    }
    if(!u.side&&order==='Collapse'&&!counter)v=foes.find(o=>o.id===s.focus)||foes[0];
    const d=D(u,v),h=A(u,v),enough=u.energy>22;
    const others=allies.filter(o=>o.target===v.id&&(D(o,v)<d-.3||Math.abs(D(o,v)-d)<=.3&&o.id<u.id));
    const rank=others.length;
    u.target=v.id;
    const flank=u.side&&rank>0&&rank<3,intercept=u.side&&rank>=3;
    u.role=u.side?['Duel','Flank','Support','Cut off'][Math.min(rank,3)]:escape?'Escape':near.length>1?'Surrounded':order;
    const turn=(2.3+u.talent*3.6)*dt;
    if(counter)u.h=h;else u.h+=Math.max(-turn,Math.min(turn,diff(h,u.h)));
    if(directional&&!escape&&!counter&&!(s.manual&&u.id===0)&&t>=u.magic&&u.energy>29&&d<6.8&&d>1.08&&clear(u,v)&&Math.abs(diff(h,u.h))<.55){
      charge(u,v,lanes[Math.floor(rand()*3)]);return
    }
    if(!directional&&!escape&&!counter&&u.magic<t&&u.energy>33&&u.el!=='Water'&&clear(u,v)&&
      (u.el==='Earth'?d>2.05&&d<3.65&&(floor!=='Gate'||Math.abs(u.x)>2.2):u.el==='Fire'?d<2.12:d<1.6&&near.length>1)&&cast(u,v))return;
    const attackable=d<(counter?1.85:1.54)&&Math.abs(diff(h,u.h))<.38&&clear(u,v);
    const wait=order==='Counter'&&!counter&&t-u.hit>1&&t%3.2<1.65;
    const crowded=u.side&&rank>0&&others.some(o=>Math.abs(diff(A(v,o),A(v,u)))<.99&&(o.attack||D(o,v)<1.5));
    if(!(u.id===0&&s.manual&&(foes.some(o=>o.form?.target===0)||shots.some(q=>q.owner!==0&&D(q,u)<3)||u.lock>t))&&!crowded&&!escape&&attackable&&(enough||(counter&&u.energy>10))&&t>=u.cool&&!wait){
      const heavy=!counter&&rand()<(v.balance<48?.8:.35),fake=!counter&&rand()<.12;
      const wind=counter?.12:heavy?.63:fake?.24:.36;
      u.attack={heavy,fake,counter,reach:counter?1.97:heavy?1.84:1.65};u.attacks++;
      u.energy-=counter?8:fake?4:heavy?21:12;
      u.cool=t+wind+(heavy?1.2:.82)+(u.el==='Fire'?-.14:0);
      pose(u,counter?'Riposte':heavy?'Coil':'Probe',wind);return
    }
    // Score short steps for sight lines, exit space and exposure to the flank.
    if(t>=u.decision){
      u.decision=t+.14+(1-u.talent)*.1;
      let goal=v,range=order==='Contain'?2.25:1.21;
      if(flank||intercept){
        const leader=others[0],offset=intercept?Math.PI:rank===1?1.78:-1.78;
        goal=shift(v,A(v,leader)+offset,rank===2&&t%4<2?2.55:1.18);range=0;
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
        if(j!==16)score+=.08*u.sign*Math.sin(dir-h);
        if(score>best){best=score;u.dir=j===16?null:dir}
      }
      u.pose=reset?'Reset':wait?'Read':'Step';
    }
    {
      const speed=(u.el==='Air'?2.46:u.el==='Earth'?1.85:2.1)*(escape?1.33:1);
      const accel=u.dir==null?.4:.29;
      u.vx=(u.vx||0)*(1-accel)+(u.dir==null?0:Math.cos(u.dir)*speed*accel);
      u.vy=(u.vy||0)*(1-accel)+(u.dir==null?0:Math.sin(u.dir)*speed*accel);
      const d=Math.hypot(u.vx,u.vy)*dt;
      slide(u,Math.atan2(u.vy,u.vx),d);u.walk+=d*5
    }
  }
  function step(){
    if(s.result)return;
    s.time+=dt;
    for(let i=walls.length-1;i>=0;i--)if(walls[i].end<s.time)walls.splice(i,1);
    while(fx.length&&s.time-fx[0].t>.5)fx.shift();
    if(directional)projectiles();
    const living=units.filter(o=>o.hp);
    s.focus=living.filter(u=>u.side).sort((x,y)=>x.hp-y.hp)[0]?.id;
    for(const u of living)if(u.hp)think(u);
    for(const u of living)for(const v of living)if(u.hp&&v.hp&&u.id<v.id&&D(u,v)<.93){
      const h=A(u,v),d=(.93-D(u,v))*.51;slide(u,h+Math.PI,d);slide(v,h,d)
    }
    const left=[0,1].map(i=>units.reduce((n,u)=>n+(u.side===i?u.hp:0),0));
    if(!left[0]||!left[1])s.result=left[0]?'Squad wins':'Rivals win';
    else if(s.time>=60)s.result='Time • '+(left[0]/a===left[1]/b?'Draw':left[0]/a>left[1]/b?'Squad ahead':'Rivals ahead');
  }
  return s
}
if(typeof module!=='undefined')module.exports=sparring;
