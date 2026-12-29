// Arena spans 14 metres. Semi-Lagrangian advection + pressure projection.
// Four dye fields travel in the same incompressible velocity field.
class Currents {
 constructor(n=96,hz=30){
  this.n=n;this.hz=hz;this.scale=(n-3)/14;this.tick=0;
  const field=()=>new Float32Array(n*n);
  this.f=Array.from({length:6},field);this.spare=Array.from({length:6},field);
  this.div=field();this.p=field();this.q=field();this.steam=[];
 }
 cell(x,z){const n=this.n;return Math.min(n-2,Math.max(1,Math.round(x*this.scale+n/2)))+n*Math.min(n-2,Math.max(1,Math.round(z*this.scale+n/2)))}
 sample(x,z){
  const i=this.cell(x,z),[vx,vz,w,f,a,e]=this.f;
  return [vx[i],vz[i],Math.min(1,w[i]+f[i]+a[i]+e[i])]
 }
 splash(x,z,u,v,el,density,r=.45){
  const n=this.n,i=this.cell(x,z),a=i%n,b=i/n|0,R=Math.max(1,r*this.scale),k=1/(R*R);
  const [vx,vz]=this.f,d=this.f[el+2];
  for(let y=Math.max(1,b-Math.ceil(R));y<=Math.min(n-2,b+R);y++){
   for(let j=Math.max(1,a-Math.ceil(R));j<=Math.min(n-2,a+R);j++){
    const w=1-((j-a)**2+(y-b)**2)*k;if(w<=0)continue;
    const h=y*n+j;
    vx[h]=Math.max(-9,Math.min(9,vx[h]+u*w));
    vz[h]=Math.max(-9,Math.min(9,vz[h]+v*w));
    d[h]=Math.min(2,d[h]+w*density)
   }
  }
 }
 step(){
  const n=this.n,f=this.f,b=this.spare,g=this.scale/this.hz,end=n-1.01;
  const [u,v]=f,decay=[.955,.955,.972,.935,.923,.948];
  for(let y=1;y<n-1;y++)for(let x=1,i=y*n+1;x<n-1;x++,i++){
   const X=Math.max(.01,Math.min(end,x-u[i]*g)),Y=Math.max(.01,Math.min(end,y-v[i]*g));
   const a=X|0,c=Y|0,j=c*n+a,dx=X-a,dy=Y-c;
   for(let h=0;h<6;h++){
    const m=f[h];
    b[h][i]=decay[h]*((m[j]*(1-dx)+m[j+1]*dx)*(1-dy)+(m[j+n]*(1-dx)+m[j+n+1]*dx)*dy)
   }
  }
  const [U,V,w,fire]=b,div=this.div;
  let p=this.p,q=this.q;p.fill(0);
  for(let y=1;y<n-1;y++)for(let i=y*n+1;i<(y+1)*n-1;i++){
   div[i]=.5*(U[i+1]-U[i-1]+V[i+n]-V[i-n])
  }
  for(let k=0;k<8;k++){
   for(let y=1;y<n-1;y++)for(let i=y*n+1;i<(y+1)*n-1;i++)q[i]=(p[i-1]+p[i+1]+p[i-n]+p[i+n]-div[i])*.25;
   const tmp=p;p=q;q=tmp
  }
  for(let y=1;y<n-1;y++)for(let i=y*n+1;i<(y+1)*n-1;i++){
   U[i]-=.5*(p[i+1]-p[i-1]);V[i]-=.5*(p[i+n]-p[i-n]);
   const m=Math.min(w[i],fire[i]);
   if(m>.035&&this.steam.length<45&&(i+this.tick)%4===0)this.steam.push({x:(i%n-n/2)/this.scale,z:(y-n/2)/this.scale,t:this.tick});
   w[i]-=m;fire[i]-=m
  }
  this.tick++;this.steam=this.steam.filter(s=>this.tick-s.t<25);
  this.f=b;this.spare=f
 }
 pixels(buf){
  const [u,v,w,f,a,e]=this.f;
  for(let i=0,j=0;i<w.length;i++,j+=4){
   const d=w[i]+f[i]+a[i]+e[i];
   if(d<.012){buf[j+3]=0;continue}
   const edge=Math.min(65,(Math.abs(u[i])+Math.abs(v[i]))*10);
   buf[j]=(30*w[i]+255*f[i]+96*a[i]+229*e[i])/d+edge;
   buf[j+1]=(144*w[i]+67*f[i]+255*a[i]+148*e[i])/d+edge;
   buf[j+2]=(251*w[i]+18*f[i]+204*a[i]+47*e[i])/d+edge;
   buf[j+3]=Math.min(215,d*200)
  }
 }
}
if(typeof module!=='undefined')module.exports=Currents;

// Both modes use metres and seconds here. Their fixed ticks are 60 and 40 Hz.
Currents.moves=['Water whip','Fire-jet lunge','Vortex dash','Seismic slide'];
Currents.range=[4.45,1.66,1.96,3.15];
Currents.path=function(el,distance,sign,progress){
 const u=Math.min(1,Math.max(0,progress)),p=u*u*(3-2*u);
 const length=Math.max(0,Math.min([0,3.48,3.84,2.85][el],distance-(el===2?.48:1.05)));
 return [length*p,el===2?sign*(1.13*Math.sin(Math.PI*p)+.95*p):0]
};
Currents.clash=function(a,b){
 if(!!a.heavy===!!b.heavy){a.dead=b.dead=true;return a.heavy?'shock':'burst'}
 const win=a.heavy?a:b,lose=a.heavy?b:a;
 lose.dead=true;win.r*=.73;
 if('force'in win)win.force*=.64;else win.power*=.64;
 return 'pierce'
};
Currents.prototype.affinity=function(el,x,z){return Math.min(1,this.f[2+el][this.cell(x,z)])};
Currents.prototype.ice=function(x,z){
 this.patches=(this.patches||[]).filter(p=>p.end>this.tick);
 if(this.patches.some(p=>Math.hypot(p.x-x,p.z-z)<.72))return;
 this.patches.push({x,z,end:this.tick+this.hz*2.45});
 if(this.patches.length>45)this.patches.shift()
};
Currents.prototype.slippery=function(x,z){
 return this.patches?.some(p=>p.end>this.tick&&Math.hypot(p.x-x,p.z-z)<.68)
};
Currents.prototype.steamAt=function(x,z){
 for(let j=0;j<28;j++){
  const r=.18+.85*(j%7)/7;
  this.steam.push({x:x+r*Math.cos(j*2.4),y:z+r*Math.sin(j*2.4),t:this.tick})
 }
};
Currents.drawFloor=function(ctx,map,patches,radius){
 ctx.save();
 function ring(x,z,r,fill,color,width){
  ctx.beginPath();
  for(let j=0;j<=80;j++){
   const t=j*Math.PI/40;ctx.lineTo(...map(x+r*Math.cos(t),z+r*Math.sin(t),.018))
  }
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
 }
 for(const p of patches||[])ring(p.x,p.z,.68,'#70dfff33','#a4edff99',1.2);
 ring(0,0,radius,null,'#e9ad69aa',3);ring(0,0,radius-.42,null,'#f5c58044',1.4);
 ctx.restore()
};
// Short non-musical noise envelopes and pitch sweeps, shared by live matches.
Currents.sfx=function(ac,kind,heavy=false){
 if(!ac||ac.state!=='running')return;
 const t=ac.currentTime,level=heavy?.115:.063;
 const tone=(from,to,duration,amp)=>{
  const o=ac.createOscillator(),g=ac.createGain();
  o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
  g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+duration)
 };
 if(kind==='parry'){tone(1470,1350,.31,.065);tone(2650,2520,.19,.028);return}
 const swing=kind==='swing',burn=kind==='flame',guard=kind==='guard'||kind==='block';
 if(!swing&&!burn)tone(guard?330:heavy?146:196,guard?100:39,heavy?.24:.14,level*1.7);
 const len=burn?.29:swing?.19:.115,b=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate);
 const samples=b.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(burn&&Math.random()<.9?.07:1);
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
 src.buffer=b;filter.type='bandpass';filter.frequency.setValueAtTime(burn?3500:swing?460:1600,t);
 filter.frequency.exponentialRampToValueAtTime(swing?2800:220,t+len);
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(level*(burn?2:1),t+(swing?.063:.006));
 gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 src.connect(filter).connect(gain).connect(ac.destination);src.start(t)
};
