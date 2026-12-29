// Squad planning and a small after-action log. Never read undiscovered terrain.
const CommandDesk = (() => {
  const desk = document.querySelector('#desk'), reportBox = document.querySelector('#deskReport');
  const clock = t => Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0');
  const active = G => !G.auto && !G.m.sneak && !G.arena && !G.pitCmd && !G.m.dock && !G.m.tutorial && mine(G).length > 1;
  const dock = G => G.m.id === 'dock' && !G.m.camp;
  function state(G) {
    return G.desk ??= { events: [], fallen: new Set(), stops: false, ready: {}, links: 0 };
  }
  function sync(G) {
    return ['A','B','C'].map(c => {
      const holds = mine(G).filter(o => alive(o) && o.orders.some(q => q.k === 'hold' && q.c === c));
      const n = holds.filter(o => o.orders[0].k === 'hold' && o.orders[0].c === c).length;
      return { c, n, total: holds.length, ready: n >= 2 && n === holds.length };
    });
  }
  function tick(G) {
    if (!active(G)) return;
    DockPlans.record(G);
    const s = state(G);
    const add = msg => s.events.push([clock(G.time),msg]);
    if (!s.first && hostile(G).some(f => f.seen > .5)) { s.first = true; add('First visual contact'); }
    if (G.log.syncs > s.links) { s.links = G.log.syncs; add('Squad released together'); }
    if (dock(G) && !s.got && G.items.some(i => i.got && i.k === 'evidence')) {
      s.got = true; add('Manifest secured');
      if (!G.over) G.radio.push({who:team(G)[0]?.id,s:'Clear the dock or get everyone back to the south road.',t:G.time});
    }
    for (const o of mine(G)) if (o.down && !s.fallen.has(o)) {
      s.fallen.add(o); add(o.call + ' went down');
    }
    for (const q of sync(G)) {
      if (q.ready && !s.ready[q.c] && s.stops && !G.over) {
        G.deskStop = q.n + ' ready. Tap ' + q.c + ' to release together.';
      }
      s.ready[q.c] = q.ready;
    }
  }
  const name = {move:'Move',hold:'Hold',cast:'Cast',bend:'Bend',kick:'Breach',open:'Open',atk:'Attack',shield:'Shield',suppress:'Suppress',unlock:'Unlock',dash:'Dash',wait:'Wait'};
  function line(o) {
    if (!alive(o)) return ['Down','',true];
    const q = o.orders[0];
    if (!q) return [o.winded > 0 ? 'Winded' : 'Available','',o.winded > 0];
    if (o.waitT > 0) return q.pair ? ['Pair waiting','Linked',true] : ['Recovering',secs(o.waitT),true];
    let x=o.x, y=o.y, travel=0, gate='';
    for (const a of o.orders) {
      if (a.k === 'hold') { gate=a.c; break; }
      if (a.k !== 'move') break;
      for (const [u,v] of a.path) {
        travel+=Math.hypot(u-x,v-y)/(a.sprint===true ? DATA.rules.sprint : DATA.rules.walk);
        x=u; y=v;
      }
    }
    const title = q.k === 'bend' && q.pair ? 'Dual bend' : name[q.k] || q.k;
    return [title+(gate?' → '+gate:''),travel ? '≈ '+travel.toFixed(1)+'s' : q.k==='hold'?'Ready':o.orders.length+' queued',false];
  }
  let current;
  desk.innerHTML = '<button class="deskExpand" type="button" aria-expanded="false">Plan</button><header><span></span><time></time></header><strong></strong><div class="deskRows"></div><div class="deskCodes"></div><label><input type="checkbox"> Pause when a group is ready</label>';
  const routesButton = document.createElement('button');
  routesButton.id='dockOpenings';
  routesButton.textContent='Openings';
  desk.prepend(routesButton);
  const stop=desk.querySelector('input'),rows=desk.querySelector('.deskRows'),codes=desk.querySelector('.deskCodes');
  const expand = desk.querySelector('.deskExpand');
  function toggle(open) {
    desk.classList.toggle('expanded', open);
    expand.textContent = open ? 'Close' : 'Plan';
    expand.setAttribute('aria-expanded', String(open));
  }
  expand.onclick = () => {
    if (window.GF?.playing) GF.setPlay(false);
    toggle(!desk.classList.contains('expanded'));
  };
  stop.onchange=()=>{ if(current) state(current).stops=stop.checked; };
  desk.addEventListener('keydown',e=>e.stopPropagation());
  function draw(G,sel,playing) {
    desk.hidden=!active(G);
    routesButton.hidden=!DockPlans.eligible(G)||!!G.time||playing||mine(G).length!==4;
    if (desk.hidden) return;
    if (current!==G || (playing && desk.classList.contains('expanded'))) toggle(false);
    current=G;
    const s=state(G), crew=mine(G);
    stop.checked=s.stops;
    desk.classList.toggle('live',playing);
    desk.querySelector('header span').textContent=playing?'● Live orders':'◆ Planning';
    desk.querySelector('time').textContent=clock(G.time);
    const goal=desk.querySelector('strong');
    if (dock(G)) {
      const n=crew.filter(o=>alive(o)&&o.y>=G.h-3&&at(G,o.x,o.y).floor==='road').length;
      goal.textContent=G.extracted?'Squad extracted':!s.got?'Recover the manifest in the northeast':crew.some(o=>o.down)?'Revive the fallen or clear the dock':G.pickup>0?'Hold the road · '+Math.max(0,2-G.pickup).toFixed(1)+'s':'Clear the dock or regroup south · '+n+'/'+crew.length;
    } else goal.textContent=G.m.goal || G.m.name;
    const key=crew.map(o=>[o.call,o===sel,...line(o)].join('|')).join('/');
    if (rows.dataset.key!==key) {
      rows.dataset.key=key;
      rows.replaceChildren(...crew.map((o,i)=>{
        const b=document.createElement('button'),[action,info,warn]=line(o);
        b.type='button'; b.classList.toggle('selected',sel===o);
        b.classList.toggle('warn',!!warn); b.style.setProperty('--unit',o.col || '#8dd');
        for(const str of [o.call,action,info]){const el=document.createElement('span');el.textContent=str;b.append(el);}
        b.title='Select '+o.call+'. Movement estimates exclude terrain, combat and delays.';
        b.onclick=()=>{ toggle(false); document.querySelector('#cards [data-o="'+i+'"]')?.click(); };
        return b;
      }));
    }
    const list=sync(G).filter(q=>q.total);
    codes.textContent=list.length ? list.map(q=>q.c+'   '+q.n+'/'+q.total+' ready').join('   ·   ') : 'Queue Hold A on two routes to sync.';
  }
  function report(G) {
    const log=G.desk?.events;
    reportBox.hidden=!log?.length;
    reportBox.replaceChildren();
    DockPlans.replay(G,reportBox);
    if(!log?.length)return;
    for(const [at,entry] of [...log,[clock(G.time),G.extracted?'Squad extracted':G.over==='won'?'Objective complete':'Mission ended']]){
      const row=document.createElement('div'),time=document.createElement('time');
      time.textContent=at;row.append(time,entry);reportBox.append(row);
    }
  }
  return { draw,tick,report };
})();
