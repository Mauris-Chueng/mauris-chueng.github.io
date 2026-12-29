"use strict";
// A (2, 3) trefoil tube in orthographic projection. Build the mesh once.
// The frame at a point has a horizontal normal and a perpendicular binormal.
(() => {
  const canvas=document.getElementById("knot");
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  const {PI,cos,sin,hypot}=Math, n=192,m=24;
  const mesh=[];
  for(let i=0;i<n;i++){
    const t=2*PI*i/n;
    const cx=sin(t)+2*sin(2*t),cy=cos(t)-2*cos(2*t),cz=-sin(3*t);
    const a=cos(t)+4*cos(2*t),b=-sin(t)+4*sin(2*t),c=-3*cos(3*t);
    const k=hypot(a,b),h=hypot(a,b,c);
    for(let j=0;j<m;j++){
      const u=2*PI*j/m;
      const dx=-b/k*cos(u)-a*c/(h*k)*sin(u);
      const dy=a/k*cos(u)-b*c/(h*k)*sin(u);
      const dz=k/h*sin(u);
      mesh.push({x:cx+.465*dx,y:cy+.465*dy,z:cz+.465*dz,dx,dy,dz});
    }
  }
  const faces=[];
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const at=(s,v)=>mesh[((i+s)%n)*m+(j+v)%m];
    faces.push({i,j,a:at(0,0),b:at(1,0),c:at(1,1),d:at(0,1),depth:0});
  }
  const visible=[];
  let accent,band;
  const palette=Array.from({length:101},(_,i)=>{
    const v=Math.round(40+2.1*i);
    return "rgb("+[v-4,v+1,v+Math.round(8-i*.04)]+")";
  });
  function paint(t){
    const edge=canvas.width;
    const pitch=.12+.24*sin(t*.34),spin=PI+.135*t,yaw=.32*cos(.27*t);
    const u=cos(pitch),v=sin(pitch),a=cos(spin),b=sin(spin),c=cos(yaw),d=sin(yaw);
    const r=edge/7.75;
    for(const p of mesh){
      const x=c*p.x+d*p.z,z=c*p.z-d*p.x,y=p.y*u-z*v;
      p.X=edge/2+r*(a*x-b*y);p.Y=edge/2+r*(b*x+a*y);p.Z=z*u+p.y*v;
      const nx=c*p.dx+d*p.dz,nz=c*p.dz-d*p.dx,ny=p.dy*u-nz*v;
      p.front=nz*u+p.dy*v;
      p.light=(.46+.46*(-.34*(a*nx-b*ny)-.67*(b*nx+a*ny)+.63*p.front))*100;
    }
    visible.length=0;
    for(const face of faces){
      const {a,b,c,d}=face;
      if(a.front+b.front+c.front+d.front<-.04)continue;
      face.depth=a.Z+b.Z+c.Z+d.Z;
      visible.push(face);
    }
    visible.sort((x,y)=>x.depth-y.depth);
    ctx.clearRect(0,0,edge,edge);
    ctx.lineJoin="round";
    for(const {a,b,c,d,i,j} of visible){
      const marked=(i+39)%64<12;
      const shade=Math.max(0,Math.min(100,Math.round((a.light+c.light)/2)));
      const color=marked?band[shade]:palette[shade];
      ctx.beginPath();ctx.moveTo(a.X,a.Y);ctx.lineTo(b.X,b.Y);ctx.lineTo(c.X,c.Y);ctx.lineTo(d.X,d.Y);ctx.closePath();
      ctx.fillStyle=color;ctx.fill();
      ctx.lineWidth=1.4;ctx.strokeStyle=color;ctx.stroke();
      if(i%3===0||j%2===0||a.front<.12){
        ctx.beginPath();ctx.moveTo(b.X,b.Y);
        if(j%2===0||a.front<.12)ctx.lineTo(a.X,a.Y);else ctx.moveTo(a.X,a.Y);
        if(i%3===0)ctx.lineTo(d.X,d.Y);
        ctx.strokeStyle=marked?"#1b272d42":"#14202a8a";ctx.lineWidth=edge/780;ctx.stroke();
      }
    }
  }
  let frame=0,elapsed=0,last=0,paused=true;
  function tick(now){
    if(!last||now-last>=32){
      if(last)elapsed+=Math.min(now-last,100)*.001;
      last=now;paint(elapsed);
    }
    if(!paused)frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    const view=window.aoiView();
    if(view.screen!=="awards"||document.hidden||view.covered)return;
    const size=Math.min(1280,Math.round(canvas.clientWidth*Math.max(1.65,devicePixelRatio)));
    if(size!==canvas.width)canvas.width=canvas.height=size;
    accent=getComputedStyle(document.documentElement).getPropertyValue("--yellow").trim();
    const rgb=accent.match(/[0-9a-f]{2}/gi).map(hex=>parseInt(hex,16));
    band=palette.map((_,i)=>"rgb("+rgb.map(value=>Math.round(value*(.67+.0033*i)))+")");
    paused=view.paused;
    frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(sync).observe(canvas);
  addEventListener("viewchange",sync);
  document.addEventListener("visibilitychange",sync);
  sync();
})();
