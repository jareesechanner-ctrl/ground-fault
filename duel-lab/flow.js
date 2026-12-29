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
