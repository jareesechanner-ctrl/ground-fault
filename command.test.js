// Run in the browser console on the main menu with the simulation scripts loaded.
// All fixtures create independent games. No campaign data or active plan is changed.
(() => {
  const results = [];
  function check(ok, name) { if (!ok) throw Error(name); results.push(name); }
  function fixture(){
    const G = newGame(DATA.missions.find(m=>m.id==='dock'),{},521);
    G.jobsOff = true;
    return G;
  }
  const run = (G,n) => {for(let i=0;i<n;i++) step(G,1/30);};
  {
    const G=fixture(), o=G.ops[0], path=[[o.x,o.y],[o.x+2,o.y]];
    const origin=G.ops.map(m=>m.lvl);
    for(let i=0;i<7;i++) {
      if(!orderDualBend(G,o,path,false)) throw Error('Valid pair rejected');
      G.ops.forEach(m=>m.orders=[]);
    }
    check(G.synergy===0&&G.ops.every((m,i)=>m.lvl===origin[i]),'Planning grants no progression');
    G.ops=[o];
    check(!orderDualBend(G,o,path,false)&&!o.orders.length,'No partner leaves no queued bend');
  }
  {
    const G=fixture(),o=G.ops[0];
    o.bCd=20;
    orderBend(G,o,[[o.x,o.y],[o.x+2,o.y]],false);
    run(G,435);
    check(o.orders[0]?.k==='bend'&&o.orders[0].warned,'Long cooldown retains order and warns');
    o.bCd=0; run(G,15);
    check(!o.orders.length&&o.bCd>0,'Recovered operator executes');
  }
  {
    const G=fixture(); G.items[0].got=true;
    run(G,45);check(!G.over&&G.pickup>0,'Extraction requires two seconds');
    const o=G.ops[0],y=o.y;o.y=G.h-4.5;run(G,1);
    check(!G.pickup&&!G.over,'Breaking formation resets pickup');
    o.y=y;run(G,61);
    check(G.over==='won'&&G.extracted&&hostile(G).length,'Can win with hostiles left');
    check(review(G,null).win,'Debrief accepts extraction');
  }
  {
    const G=fixture();run(G,65);check(!G.over,'South road needs evidence');
    G.items[0].got=true;G.ops[0].down=true;run(G,65);
    check(!G.over,'No abandoning a downed operator');
  }
  {
    const G=fixture(); G.foes=[]; G.items[0].got=true;run(G,1);
    check(G.over==='won'&&!G.extracted,'Original clear still wins');
  }
  {
    const G=fixture(),[a,b]=G.ops;CommandDesk.tick(G);G.desk.stops=true;
    a.orders=[{k:'hold',c:'B'}];b.orders=[{k:'move'},{k:'hold',c:'B'}];
    CommandDesk.tick(G);check(!G.deskStop,'No early pause');
    b.orders.shift();CommandDesk.tick(G);check(!!G.deskStop,'Ready group pauses');
    G.deskStop=null;CommandDesk.tick(G);check(!G.deskStop,'Resume does not loop');
  }
  {
    const G=fixture(),o=G.ops[0];
    orderDualBend(G,o,[[o.x,o.y],[o.x+2,o.y]],false);
    const other=G.ops.find(m=>m!==o&&m.orders.some(q=>q.pair));
    other.orders.unshift({k:'hold',c:'A'});
    run(G,20);
    check(o.orders[0]?.pair&&G.synergy===0,'Dual waits for the other route');
    callCode(G,'A');run(G,12);
    check(o.bCd>0&&other.bCd>0&&!o.orders.length&&!other.orders.length,'Both partners cast together');
  }
  for(let i=0;i<3;i++){
    const G=fixture(),orders=DockPlans.draft(G,i);
    check(orders?.length===4 && G.ops.every(o=>!o.orders.length),'Preview preserves queues '+i);
    G.ops.forEach((o,j)=>o.orders=orders[j]);
    run(G,420);
    check(G.ops.every(o=>o.orders[0]?.k==='hold') && callCode(G,'A')===4,'All four stage on A '+i);
    run(G,90);
    const [west,wall,east]=[7,19,29].map(x=>at(G,x,24));
    check([!west.door&&!east.door,!wall.wall&&west.door&&east.door,east.door&&east.open&&!west.open][i],'Entry executed '+i);
  }
  {
    const G=fixture();
    G.ops.forEach(o=>o.chi=0);
    check(!DockPlans.draft(G,1),'Breach needs a canister');
    DockPlans.record(G);G.time=.1;DockPlans.record(G);
    G.over='won';DockPlans.record(G);G.time=1;DockPlans.record(G);
    check(G.dockTrack.samples.length===2 && G.dockTrack.samples[1].time===.1,'Replay ends on terminal frame');
  }
  return results;
})()
