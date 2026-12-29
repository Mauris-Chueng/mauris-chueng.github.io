// An offline, independent Canvas 2D projection of the array.
// Cache rocks, retaining walls and plinths. Only the moving instruments are redrawn.
(() => {
  "use strict";
  window.createFallback = canvas => {
    const ctx=canvas.getContext("2d"), plate=document.createElement("canvas");
    const {PI,sin,cos,hypot,sqrt}=Math, TAU=2*PI;
    const steel="#747f8b", ink="#27323f", white="#fafbf8", aluminium="#c5cdd3";
    let g=ctx,accent="",w=0,h=0,s=1,ratio=1,stations=[],dirty=true;
    let frame=0,last=0,time=0,active=false,paused=true;

    function gradient(x,y,u,v,...stops){
      const color=g.createLinearGradient(x,y,u,v);
      stops.forEach((c,i)=>color.addColorStop(i/(stops.length-1),c));
      return color;
    }
    function draw(color,points,width=0){
      g.beginPath();
      g.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
      if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke()}
      else{g.closePath();g.fillStyle=color;g.fill()}
    }
    function line(color,width,...points){draw(color,points,width)}
    function box(color,x,y,a,b){g.fillStyle=color;g.fillRect(x,y,a,b)}
    function oval(color,x,y,r,b=r){
      g.beginPath();g.ellipse(x,y,r,b,0,0,TAU);g.fillStyle=color;g.fill();
    }
    function pillar(x,y,a,b){
      box(gradient(x,y,x+a,y,steel,white,"#e6e8e5",aluminium,"#596372"),x,y,a,b);
      box(white,x,y,a,1);box(ink,x,y+b-1,a,1);
    }
    function relief(x,k){
      return .044*sin(x*10.1+k)+.024*sin(x*25.8+5*k)+.011*sin(x*45.7+9*k)+
        .006*sin(x*111.1+k)+.002*sin(x*328+2*k)+.0017*cos(x*602+k);
    }
    function massif(){
      for(let band=0;band<4;band++){
        const edge=[],base=.51+band*.058;
        for(let x=-2;x<=w+2;x+=2){
          const u=x/w;
          const y=base+(.84-band*.12)*relief(u*w/h,band*.71)-.08*u*u+.043*(1-u);
          edge.push([x,h*y]);
        }
        const tone=["#c1cbd188","#a6b2bc8f","#8d99a699","#6f7b8aaa"][band];
        draw(gradient(0,h*(base-.14),0,h*(base+.14),tone,"#e1e7eb","#f5f7f8"),
          [...edge,[w,h],[0,h]]);
        for(let i=5;i<edge.length;i+=5){
          const [x,y]=edge[i],light=edge[i-5][1]>y;
          draw(light?"#ffffff35":"#77879613",
            [edge[i-5],edge[i],[x-h*.06,h*(base+.087)]]);
        }
      }
      // Near strata taper toward the horizon. The instrument pads follow this bench.
      let previous;
      for(let row=0;row<30;row++){
        const t=row/29,m=row<4?.32:1;
        const edge=[];
        for(let x=-10;x<=w+10;x+=8){
          const u=x/w;
          const y=.626+.395*t+.089*u+m*(.043+.32*t)*relief(x/h*2.7,t*4.3);
          edge.push([x,y*h]);
        }
        if(previous)for(let i=1;i<edge.length;i++){
          const a=previous[i-1],b=previous[i],c=edge[i],d=edge[i-1];
          const v=Math.round(183+35*sin(1.7+row*.7)+27*Math.tanh((a[1]-b[1])*.46));
          draw("rgb("+[v,v+6,v+10]+")",[a,b,c,d]);
          draw(a[1]>b[1]?"#ffffff49":"#49596b2d",[a,b,d]);
        }
        if(row%3===0)draw("#5666744a",edge,.6);
        previous=edge;
      }
    }
    function annex(x,y,k){
      g.save();g.translate(x,y);g.scale(k,k);
      box(aluminium,0,-34,78,34);
      box(steel,57,-34,21,34);
      box(white,-3,-37,84,4);
      box(ink,2,-29,51,10);
      for(let i=0;i<7;i++)box(white,i*7+5,-29,1,10);
      box(ink,59,-21,13,21);box(accent,60,-20,11,4);
      box(steel,9,-49,30,12);box(white,9,-49,30,2);
      for(let i=0;i<8;i++)box(ink,11+i*3.4,-46,1.6,7);
      line(steel,1,[49,-37],[49,-90]);
      line(steel,.7,[25,-37],[49,-72],[70,-37]);
      box(accent,47,-87,4,8);g.restore();
    }
    function pedestal(){
      oval("#34435654",4,2,151,11);
      draw(steel,[[-111,0],[-90,-15],[73,-15],[118,0],[118,7],[-111,7]]);
      draw(white,[[-111,0],[-91,-16],[73,-16],[118,0]]);
      box(ink,-111,3,229,2);
      draw(gradient(-54,0,56,0,white,"#cfd6dc",steel),[[-64,-8],[-40,-88],[39,-88],[64,-8]]);
      draw("#526170",[[36,-86],[49,-86],[73,-8],[55,-8]]);
      box(ink,-34,-74,47,63);box(steel,-30,-70,39,59);box(white,-26,-66,32,55);
      box(accent,-25,-63,29,13);box(ink,-19,-57,14,2);
      for(let y=-73;y<-8;y+=5)box(steel,20,y,12,2);
      pillar(-59,-91,118,12);box(ink,-60,-92,120,4);
      for(let x=-54;x<59;x+=9)box(ink,x,-104,1,12);
      box(ink,-55,-104,111,1);
      pillar(-39,-116,78,24);box(accent,-39,-104,78,5);
      draw(ink,[[-35,-108],[-25,-158],[19,-163],[35,-108]]);
      line(aluminium,8,[-28,-111],[-17,-157],[13,-157],[28,-111]);
      line(steel,3,[54,-84],[101,-10]);line(ink,1,[54,-96],[101,-22]);
      for(let j=0;j<12;j++){
        const x=54+4*j,y=-85+j*6.2;
        box(white,x,y,6,1.6);if(j%3===0)box(ink,x,y-11,1,12);
      }
    }
    function reflector(index){
      const t=time-index*.43,angle=.785+.096*sin(t*.29)+.058*sin(t*.17);
      const a=cos(angle),b=sin(angle),face=.52+.095*sin(t*.23+.35),tilt=sqrt(1-face*face);
      const radius=158,focus=151,offset=58;
      // Orthographic projection of a paraboloid and its feed, in the pivot frame.
      function at(u,v,z){
        const d=face*v-tilt*(z+offset);
        return [b*u+a*d,-a*u+b*d-155];
      }
      function point(r,theta,z=0){return at(r*cos(theta),r*sin(theta),r*r/(4*focus)+z)}
      function circle(r,z=0,count=48){
        return Array.from({length:count+1},(_,i)=>point(r,TAU*i/count,z));
      }
      const rim=circle(radius),under=circle(radius,-7),hub=at(0,0,-50);
      draw(gradient(-20,-260,65,-99,"#d7e0e5",steel,ink),[under[0],...under.slice(1,25),hub]);
      for(let i=0;i<24;i++){
        const p=point(radius-5,(i+.5)*PI/24,-22);
        line(steel,2,under[i],p,under[i+1]);
        line(ink,2.5,p,hub);
        line(white,1,under[i],hub);
      }
      draw(ink,under);
      for(let i=0;i<24;i++)draw(i%10<2?accent:steel,[under[i],rim[i],rim[i+1],under[i+1]]);
      draw(gradient(-148,-295,37,-131,"#fefefc","#dde2e5","#a9b4c0","#e7ebee"),rim);
      for(let k=0;k<24;k++){
        const theta=k*TAU/24,ray=[];
        for(let j=1;j<=10;j++)ray.push(point(radius*j/10,theta));
        draw("#50647863",ray,.78);
        if(k%4===0)draw("#ffffff59",[ray[0],point(radius,theta),point(radius,theta+PI/12)]);
      }
      for(let i=1;i<8;i++)draw("#56657970",circle(radius*i/8),.68);
      draw("#414b59",rim,3.7);draw(white,rim,1.6);
      const stop=at(0,0,1),top=at(0,0,focus);
      oval(ink,...stop,18,14);oval(aluminium,...stop,13,10);oval(ink,...stop,7);
      for(let j=0;j<3;j++){
        const theta=TAU*j/3-.21;
        const p=point(143,theta-.09),q=point(143,theta+.09);
        line(ink,2.9,p,top,q);line(white,1,p,top,q);
        oval(steel,...p,3.5);oval(steel,...q,3.5);
      }
      g.save();g.translate(...top);g.rotate(angle);
      pillar(-9,-8,21,16);box(accent,-7,-8,5,16);
      box(ink,-10,-9,3,18);box(ink,10,-6,6,12);
      g.restore();
      line(ink,28,[0,-105],[3,-155]);
      line(aluminium,20,[0,-105],[3,-155]);
      oval(steel,3,-155,21);oval(white,3,-155,16);oval(ink,3,-155,10);oval(accent,3,-155,6);
    }
    function place(item,fn){
      g.save();g.translate(item.x,item.y);g.scale(item.k,item.k);g.globalAlpha=item.opacity;
      fn();g.restore();
    }
    function prepare(){
      g=plate.getContext("2d");
      g.setTransform(ratio,0,0,ratio,0,0);
      g.clearRect(0,0,w,h);
      massif();
      for(const item of stations)place(item,()=>{
        annex(87,1,.85);annex(144,3,.55);pedestal();
      });
      dirty=false;
    }
    function paint(){
      if(dirty)prepare();
      g=ctx;g.setTransform(1,0,0,1,0,0);
      g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(plate,0,0);
      g.setTransform(ratio,0,0,ratio,0,0);
      stations.forEach((item,i)=>place(item,()=>reflector(i)));
    }
    function render(now){
      frame=0;
      if(!active||!w||!h)return;
      if(!last||now-last>=1000/31||paused||dirty){
        if(last&&!paused)time+=Math.min(now-last,100)*.001;
        last=now;paint();
      }
      if(!paused)request();
    }
    function request(){if(active&&!frame)frame=requestAnimationFrame(render)}
    return {
      resize(width,height,dpr=1,compact=width/height<.87){
        if(!width||!height)return;
        w=width;h=height;
        ratio=Math.min(dpr,2.3,sqrt(3900000/(w*h)));
        plate.width=canvas.width=Math.round(w*ratio);
        plate.height=canvas.height=Math.round(h*ratio);
        s=compact?Math.min(h/975,w/355):Math.min(h/734,w/738);
        const unit=(x,y,k,opacity)=>({x:x*w+37*k*s,y:h*y,k:k*s,opacity});
        stations=compact?
          [unit(.10,.652,.32,.70),unit(.94,.696,.30,.78),unit(.59,.743,1,1)]:
          [unit(.351,.624,.21,.52),unit(.447,.643,.28,.69),unit(.537,.666,.49,.86),unit(.945,.692,.37,.83),unit(.75,.709,1,1)];
        dirty=true;request();
      },
      activate(on,reduce){
        active=!!on;paused=!!reduce;last=0;
        const color=getComputedStyle(document.documentElement).getPropertyValue("--yellow").trim()||"#ffeb00";
        if(accent!==color){accent=color;dirty=true}
        if(active)request();
        else{cancelAnimationFrame(frame);frame=0}
      }
    };
  };
})();
