"use strict";
// Project a slowly precessing family of inclined ellipses. Adjacent tracks
// have slightly different inclinations so the lines open and meet in bands.
(() => {
  const canvas=document.getElementById("signals");
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  const {sin,cos,PI}=Math,TAU=2*PI;
  let w=0,h=0,narrow,accent,paper,highlight,dots;
  let frame=0,t=0,stamp=0,paused=true;
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(2,Math.max(devicePixelRatio,1.35),Math.sqrt(3100000/(w*h)));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    narrow=w/h<.88||w<701;
    // Lighter outer margins keep the bio, links and portrait unobstructed.
    function gradient(rgb,scale){
      const g=ctx.createLinearGradient(0,0,w,0);
      const stops=narrow?[[0,.84],[.09,.19],[.29,.075],[.72,.09],[.94,.24],[1,.88]]:
        [[0,.91],[.065,.38],[.14,.13],[.45,.08],[.523,.12],[.58,.56],[.64,.89],[.75,.53],[.88,.67],[1,1]];
      for(const [u,v] of stops)g.addColorStop(u,"rgba("+rgb+","+(v*scale)+")");
      return g;
    }
    paper=gradient("182,204,222",.46);
    highlight=gradient(accent,.93);
    dots=gradient("232,239,255",.93);
  }
  function node(x,y,bright){
    ctx.strokeStyle=bright?highlight:dots;
    ctx.fillStyle=ctx.strokeStyle;
    ctx.lineWidth=.85;
    ctx.beginPath();ctx.arc(x,y,bright?2.2:1.25,0,TAU);ctx.fill();
    if(!bright)return;
    ctx.beginPath();ctx.arc(x,y,7,0,TAU);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x+12,y);ctx.moveTo(x,y-12);ctx.lineTo(x,y+12);ctx.stroke();
  }
  function draw(){
    ctx.clearRect(0,0,w,h);
    const size=narrow?h*.75:Math.max(h*.89,w*.49);
    const x=w*(narrow?.77:.73),y=h*(narrow?.59:.57);
    const n=narrow?39:63;
    for(let i=0;i<=n;i++){
      const u=i/n,phase=u*PI*1.58+t*.138;
      const angle=-.55+.38*sin(phase)+.09*sin(t*.25);
      const rx=size*(.65+u*.54),ry=size*(.125+u*.19+.094*cos(phase));
      const cx=x+size*(.18*cos(phase)-.08),cy=y+size*.047*sin(phase*2);
      const key=i===Math.round(n*.24)||i===Math.round(n*.85);
      ctx.beginPath();
      ctx.ellipse(cx,cy,rx,ry,angle,0,TAU);
      ctx.lineWidth=key?1.22:i%9===0?1:.63;
      ctx.strokeStyle=key?highlight:paper;
      if(i%9===0&&!key)ctx.setLineDash([2,5]);
      ctx.stroke();
      ctx.setLineDash([]);
      if(i%6===0||key){
        const a=key?(i>n/2?2.87:-1.15)+t*.23:i*7.89+t*.05;
        const at=(arg,flag)=>{
          const dx=rx*cos(arg),dy=ry*sin(arg);
          const px=cx+dx*cos(angle)-dy*sin(angle),py=cy+dx*sin(angle)+dy*cos(angle);
          if(px>=-10&&py>=-10&&px<w+10&&py<h+10)node(px,py,flag);
        };
        at(a,key);at(a+PI,key);
        if(!key)for(let p=1;p<7;p++)at(a+p*TAU/7,false);
      }
    }
    // Isolated survey crosses sit well outside the reading column.
    ctx.strokeStyle=paper;ctx.lineWidth=1.05;
    ctx.beginPath();
    for(let j=0;j<9;j++)for(let i=0;i<16;i++){
      if((i*17+j*7)%5!==0)continue;
      const sx=(i+.5)*w/16,sy=(j+.55)*h/9;
      ctx.moveTo(sx-3,sy);ctx.lineTo(sx+3,sy);
      ctx.moveTo(sx,sy-3);ctx.lineTo(sx,sy+3);
    }
    ctx.stroke();
  }
  function tick(time){
    frame=0;
    if(!stamp||time-stamp>=32){
      if(stamp)t+=Math.min(time-stamp,100)*.001;
      stamp=time;draw();
    }
    if(!paused)frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=stamp=0;
    const view=window.aoiView();
    if(view.screen!=="contact"||document.hidden||view.covered)return;
    const hex=getComputedStyle(document.documentElement).getPropertyValue("--yellow").trim();
    const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)).join(",");
    if(accent!==rgb||canvas.clientWidth!==w||canvas.clientHeight!==h){
      accent=rgb;
      resize();
    }
    paused=view.paused;
    if(w&&h)frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(sync).observe(canvas);
  addEventListener("viewchange",sync);
  document.addEventListener("visibilitychange",sync);
  sync();
})();
