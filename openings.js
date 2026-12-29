// Dry Dock tactics board. Drafts operate on private queues, never on live units.
const DockPlans = (() => {
  const routes = [
    { name:'Split entry', label:'Two doors', copy:'Send two operators to each door. Kick both doors on A. You divide the defenders’ attention, but the pairs must fight apart.' },
    { name:'Break the centre', label:'Earth breach', copy:'Stack at the drywall. On A, the earth operator opens a third entrance and advances. Costs one canister and makes noise.' },
    { name:'Listen first', label:'East door', copy:'Gather at the east entrance. Your air operator listens through the door before A. Open quietly and keep the squad together.' }
  ];
  const eligible = G => G.m.id==='dock' && !G.auto && !G.m.camp && !G.m.sneak;
  function draft(G,index) {
    if (!eligible(G) || G.time || !routes[index]) return null;
    const crew=mine(G).filter(alive).map(o=>({...o,orders:[],arm:null}));
    if (crew.length!==4) return null;
    const shadow={...G,ops:crew};
    const earth=crew.find(o=>o.abil?.includes('breach') && o.chi>0 && !o.cold);
    const scout=crew.find(o=>o.id==='air' && !o.cold);
    const lead=index===1?earth:index===2?scout:crew[0];
    if(!lead)return null;
    const lineup=[lead,...crew.filter(o=>o!==lead)];
    const y=G.h-4;
    const doors=G.t.filter(t=>t.y===y&&t.door&&!t.lock).sort((a,b)=>a.x-b.x);
    if(doors.length!==2)return null;
    const centre=Math.floor(G.w/2);
    if(index===1&&at(G,centre,y).wall!=='drywall')return null;
    const run=RUN,jump=JUMP;
    try {
      for(const [i,o] of lineup.entries()){
        const lane=index===0?doors[i<2?0:1].x:index===1?centre:doors[1].x;
        const offset=[[0,1,-1,0],[0,-1,1,2],[0,-2,-1,1]][index][i];
        const x=lane+.5,z=y+.5;
        const move=(a,b)=>dist(planPos(o),{x:a,y:b})<.16 || orderMove(shadow,o,a,b,false,true);
        if(!move(x+offset,z+1))return null;
        o.orders.push({k:'look',x,y:z});
        if(index===2 && i===0)o.orders.push({k:'listen',x,y:z});
        o.orders.push({k:'hold',c:'A'});
        if(!offset){
          if(index===1) o.orders.push({k:'cast',a:'breach',x,y:z});
          else o.orders.push({k:index===0?'kick':'open',x,y:z});
          if(!move(x,z-2))return null;
        } else {
          o.orders.push({k:'look',x,y:z-2});
        }
      }
      return crew.map(o=>o.orders);
    } finally { RUN=run; JUMP=jump; }
  }
  function layout(G){
    return {w:G.w,h:G.h, tiles:G.t.map(t=>!t.known&&!t.seen?'fog':t.door?'door':t.wall==='drywall'?'thin':t.wall?'wall':t.floor==='road'?'road':t.obj?'box':'floor')};
  }
  function paint(canvas,map,units,orders,paths=[]){
    const g=canvas.getContext('2d'),u=canvas.width/map.w;
    g.setTransform(u,0,0,u,0,0);g.fillStyle='#081323';g.fillRect(0,0,map.w,map.h);
    const colour={fog:'#101e32',floor:'#1c3148',door:'#f5c578',wall:'#597088',thin:'#957868',road:'#213951',box:'#354d65'};
    map.tiles.forEach((k,i)=>{
      const x=i%map.w,y=Math.floor(i/map.w);
      g.fillStyle=colour[k];g.fillRect(x,y,.97,.97);
      if(k==='fog'||k==='thin'){g.strokeStyle='#ffffff2b';g.lineWidth=.045;g.beginPath();g.moveTo(x,y+1);g.lineTo(x+1,y);g.stroke()}
    });
    g.font='bold .85px system-ui';g.textAlign='center';g.fillStyle='#b7c9d9';g.fillText('UNSURVEYED',31,4.8);
    g.fillStyle='#a4d6f6';g.fillText('SOUTH ROAD',map.w/2,map.h-.3);
    for(const [i,m] of units.entries()){
      const [x,y,col,down]=m;
      g.strokeStyle=col;g.lineWidth=.17;g.lineJoin='round';g.beginPath();
      if(orders){
        g.moveTo(x,y);
        for(const q of orders[i]){
          if(q.k==='move')for(const p of q.path)g.lineTo(...p);
          if(q.k==='hold'){g.stroke();g.setLineDash([.26,.2]);}
          if(['kick','open','cast'].includes(q.k)){g.fillStyle='#ffe09a';g.fillRect(q.x-.48,q.y-.48,.96,.96)}
        }
      }else for(const p of paths)g.lineTo(p.units[i][0],p.units[i][1]);
      g.stroke();g.setLineDash([]);
      g.beginPath();g.arc(x,y,.72,0,2*Math.PI);g.fillStyle=down?'#ff6f65':col;g.fill();g.strokeStyle='#081323';g.lineWidth=.11;g.stroke();
      g.fillStyle='#061324';g.font='bold .91px system-ui';g.fillText(down?'×':String(i+1),x,y+.32);
    }
  }
  const positions=G=>mine(G).map(o=>[o.x,o.y,o.col||'#7cf',!alive(o),Math.ceil(100*o.hp/o.max)]);
  const dialog=document.createElement('dialog');
  dialog.id='dockDialog';document.body.append(dialog);
  const mapHTML='<div class="ddMap"><canvas width="936" height="672"></canvas><div class="ddKey"></div></div>';
  function key(node,people,units){
    node.replaceChildren(...people.map((o,i)=>{
      const span=document.createElement('span');span.style.color=units[i][2];
      span.textContent=(i+1)+' '+o.call+(units[i][3]?' ×':'');return span;
    }));
  }
  function show(G,apply){
    if(!eligible(G)||G.time||dialog.open)return;
    const initial=layout(G),units=positions(G);
    const plans=routes.map((r,i)=>draft(G,i));
    let index=plans.findIndex(Boolean);
    if(index<0)return;
    dialog.innerHTML='<div class="ddIntro"><small>PORT MERIDIAN &nbsp; / &nbsp; 02:10</small><h2>Dry Dock 9</h2><p>Grab the manifest in the northeast. Clear the dock or bring everyone back to the south road.</p></div>'+mapHTML+
      '<div class="ddChoices"></div><div class="ddFoot"><p>Play moves the crew into position. Tap A to release them.</p><button class="go"></button><button class="ddSkip">Keep my orders</button></div>';
    const choices=dialog.querySelector('.ddChoices'),submit=dialog.querySelector('.go');
    function choose(i){
      index=i;
      Array.from(choices.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
      paint(dialog.querySelector('canvas'),initial,units,plans[i]);
      submit.textContent=mine(G).some(o=>o.orders.length||o.arm)?'Replace orders':'Load orders';
    }
    routes.forEach((r,i)=>{
      const b=document.createElement('button');
      b.innerHTML='<small>0'+(i+1)+' &nbsp; '+r.label+'</small><b>'+r.name+'</b><span>'+(plans[i]?r.copy:'Required operator or resource unavailable.')+'</span>';
      b.disabled=!plans[i];b.onclick=()=>choose(i);choices.append(b);
    });
    key(dialog.querySelector('.ddKey'),mine(G),units);
    const skip=dialog.querySelector('.ddSkip');
    skip.textContent=mine(G).some(o=>o.orders.length||o.arm)?'Keep my orders':'Draw my own';
    skip.onclick=()=>dialog.close();
    submit.onclick=()=>{dialog.close();apply(plans[index],routes[index].name);};
    choose(index);dialog.showModal();dialog.scrollTop=0;
  }
  function record(G){
    if(!eligible(G))return;
    const log=G.dockTrack??={map:layout(G),samples:[],next:0,interval:.25};
    if(log.done || (G.time<log.next&&!G.over))return;
    log.done=!!G.over;
    if(log.samples.length>=1200){log.samples=log.samples.filter((_,i)=>i%2===0);log.interval*=2;}
    log.samples.push({time:G.time,units:positions(G),seen:hostile(G).filter(f=>f.seen>.5).map(f=>[f.x,f.y])});
    log.next=G.time+log.interval;
  }
  function replay(G,node){
    const log=G.dockTrack;if(!log?.samples.length)return;
    const list=log.samples,people=mine(G).map(o=>({call:o.call}));
    const block=document.createElement('section');block.className='ddReview';
    block.innerHTML='<header><b>Squad replay</b><time></time></header>'+mapHTML+'<div class="ddSeek"><button>Play</button><input aria-label="Replay position" type="range" min="0" value="0"></div><p>Red diamonds mark spotted enemies. Trails show the last six seconds on the opening map.</p>';
    const canvas=block.querySelector('canvas'),slider=block.querySelector('input'),button=block.querySelector('button');
    slider.max=list.length-1;
    function display(i){
      const sample=list[i];slider.value=i;
      block.querySelector('time').textContent=sample.time.toFixed(1)+'s / '+list.at(-1).time.toFixed(1)+'s';
      paint(canvas,log.map,sample.units,null,list.slice(Math.max(0,i-Math.ceil(6/log.interval)),i+1));
      const g=canvas.getContext('2d');
      for(const [x,y] of sample.seen){g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle='#ff5966';g.fillRect(-.44,-.44,.88,.88);g.restore()}
      key(block.querySelector('.ddKey'),people,sample.units);
    }
    let timer;
    function stop(){clearTimeout(timer);button.textContent='Play';timer=null}
    slider.oninput=()=>{stop();display(+slider.value)};
    button.onclick=()=>{
      if(timer)return stop();
      if(+slider.value===list.length-1)display(0);
      button.textContent='Pause';
      function next(){
        const i=+slider.value;
        if(i===list.length-1||!block.isConnected||!block.offsetWidth)return stop();
        timer=setTimeout(()=>{display(i+1);next()},(list[i+1].time-list[i].time)*1000);
      }
      next();
    };
    node.hidden=false;node.prepend(block);display(0);
  }
  return {eligible,draft,show,record,replay,dialog};
})();
