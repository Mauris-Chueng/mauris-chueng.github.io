// Canvas 2D version of the summit. Cache the snowfields, station, and truss.
// Only the split dome, cup rotor, and train are drawn on moving frames.
(() => {
  "use strict";
  window.createSummitFallback = canvas => {
    const ctx=canvas.getContext("2d"),plate=document.createElement("canvas");
    const {sin,cos,sqrt,PI,min,max}=Math,turn=PI*2;
    const jet="#23303d",iron="#556170",zinc="#a6b2bc",ice="#dfe6e9",snow="#fafcfb";
    let g=ctx,w=0,h=0,ratio=1,s=1,ox=0,oy=0,accent="",dirty=true;
    let time=0,frame=0,last=null,paused=true,active=false;

    function grad(x,y,u,v,...colors){
      const a=g.createLinearGradient(x,y,u,v);
      colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));
      return a;
    }
    const rect=(c,x,y,b,d)=>{g.fillStyle=c;g.fillRect(x,y,b,d)};
    function path(c,points,l=0){
      g.beginPath();g.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
      if(l){g.lineWidth=l;g.strokeStyle=c;g.stroke()}
      else{g.closePath();g.fillStyle=c;g.fill()}
    }
    const line=(c,l,...points)=>path(c,points,l);
    function ellipse(c,x,y,r,d){
      g.beginPath();g.ellipse(x,y,r,d,0,0,turn);g.fillStyle=c;g.fill();
    }
    function local(){
      g.setTransform(ratio*s,0,0,ratio*s,ox*ratio,oy*ratio);
      g.lineJoin="round";
    }
    function terrain(){
      // Sharp ridgelines with alternating windward snow and shaded rock facets.
      let seed=423;
      const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const left=-ox/s-48,right=(w-ox)/s+48;
      for(let k=0;k<3;k++){
        const ridge=[],level=-40+k*66,j=k*7;
        for(let x=left;x<right+30;x+=8+10*rnd()){
          const y=level+37*cos(x*.015+j)+18*sin(x*.033+3*j)+7*sin(x*.137)+rnd()*13;
          ridge.push([x,y]);
        }
        path(grad(0,level-57,0,level+105,["#cdd8df","#afbfc9","#8495aa"][k],snow),
          [...ridge,[right,level+225],[left,level+225]]);
        for(let i=1;i<ridge.length;i++){
          const a=ridge[i-1],b=ridge[i];
          const c=[b[0]-35+17*sin(i*.74),b[1]+34+rnd()*63];
          const m=[a[0]-13,a[1]+25];
          path(a[1]>b[1]?"#ffffffba":"#53647921",[a,b,c,m]);
          path("#fbfdff6c",[a,b,[m[0]+5,m[1]-9]]);
        }
      }
      const edge=[];
      for(let x=left;x<right+33;x+=9+rnd()*17){
        const y=81+.56*max(0,-153-x)-.45*max(0,x-197)+rnd()*14;
        edge.push([x,y]);
      }
      path(grad(0,60,0,310,iron,zinc,ice),[...edge,[right,900],[left,900]]);
      for(let i=1;i<edge.length;i++){
        const a=edge[i-1],b=edge[i],m=[a[0]-34,a[1]+47+rnd()*48];
        path(rnd()>.42?"#eff4f6":"#d2dce2",[a,b,m]);
        path("#73839683",[b,m,[b[0]-11,b[1]+126]]);
        path(snow,[a,b,[a[0]-16,a[1]+18+rnd()*16]]);
      }
    }
    function mast(){
      g.save();g.translate(156,0);
      for(let i=0;i<9;i++){
        const y=-155+24*i,u=6+i*1.7,v=u+1.7;
        line(iron,1.8,[-u,y],[v,y+24],[-v,y+24],[u,y]);
        line(zinc,1,[0,y],[v,y+24],[0,y+24],[u,y]);
      }
      for(const f of [-1,1]){
        line(iron,4,[f*6,-155],[f*22,61]);
        line(snow,1.1,[f*6-1,-155],[f*22-1,61]);
        line("#6e7f9066",.8,[0,-141],[f*118,59]);
      }
      for(const y of [-151,-106,-54,18]){
        rect(iron,-25,y,50,5);rect(ice,-25,y,50,2);
        for(let i=-24;i<=24;i+=8)rect(iron,i,y-8,1,8);
        rect(y===-106?accent:iron,-25,y-9,50,1.6);
      }
      rect(iron,-1,-217,2,65);rect(iron,-12,-172,24,3);
      rect(accent,-2,-214,4,8);
      for(const x of [-12,10])rect(zinc,x,-187,3,23);
      rect(ice,-23,-141,6,21);rect(iron,-18,-141,2,21);
      rect(ice,18,-134,6,26);rect(iron,23,-134,2,26);
      for(const y of [-99,-76]){
        ellipse(iron,14,y,10,11);ellipse(ice,12.5,y-1,9,10);
        ellipse(zinc,10,y-2,6,7);rect(jet,9,y-3,3,3);
      }
      g.restore();
    }
    function block(x,y,b,d){
      rect(grad(x,y,x,y+d,"#aab5bf",ice,snow),x,y,b,d);
      path(iron,[[x+b,y],[x+b+18,y-8],[x+b+18,y+d-8],[x+b,y+d]]);
      path(snow,[[x-3,y],[x+15,y-8],[x+b+20,y-8],[x+b+3,y]]);
      rect(iron,x-2,y,b+6,4);rect(snow,x-4,y-3,b+8,4);
      rect(jet,x+4,y+9,b-8,11);
      for(let i=10;i<b-4;i+=8)rect(zinc,x+i,y+9,1.3,11);
      for(let i=3;i<b-1;i+=17)rect("#68798c4d",x+i,y+21,.8,d-21);
      rect(iron,x,y+d-6,b,4);rect(accent,x+5,y+23,b*.44,3);
    }
    function platform(){
      mast();
      block(-210,27,71,71);block(25,-11,89,89);block(106,27,88,56);
      block(-152,13,214,85);
      for(let i=0;i<3;i++){
        const x=18+i*33;
        rect(iron,x,-26,25,12);rect(snow,x,-28,25,3);
        for(let q=1;q<24;q+=4)rect(zinc,x+q,-24,2,7);
      }
      rect(iron,99,-88,2,62);rect(zinc,97,-66,6,24);
      rect(jet,94,-33,12,9);rect(accent,95,-32,10,3);
      line(iron,1,[84,-22],[100,-58],[121,20]);
      for(let i=0;i<2;i++){
        const x=-129+i*45;
        rect(iron,x,50,34,42);rect(zinc,x+2,52,30,39);
        for(let k=0;k<8;k++)rect(iron,x+2,55+4*k,30,1);
      }
      rect(iron,-20,48,27,41);rect(jet,-17,51,21,36);rect(accent,-17,51,21,6);
      for(let i=-150;i<64;i+=14)rect(iron,i,74,1,17);
      rect(iron,-150,75,216,1.6);rect(iron,-150,81,216,1);
      rect(iron,-171,92,259,15);rect(snow,-173,89,263,6);
      rect(jet,-166,104,249,4);
      for(let x=-162;x<85;x+=31)rect(zinc,x,96,16,6);
      // Circular drum with a wraparound observation gallery.
      g.save();g.translate(-37,-70);
      rect(grad(-88,0,88,0,zinc,snow,ice,"#85929e",iron),-87,0,174,83);
      ellipse(iron,0,81,91,9);
      for(let y=8;y<82;y+=15){
        rect(grad(-92,0,92,0,iron,ice,zinc,iron),-92,y,184,4);
        rect("#ffffffa9",-85,y,113,1);
      }
      rect(jet,-89,16,178,19);
      for(let j=-10;j<=10;j++){
        const a=j*.155;
        rect(ice,88*sin(a)-1,16,1.5+cos(a),19);
      }
      rect(accent,-66,41,63,5);
      rect(iron,-73,52,28,26);rect(ice,-71,54,24,22);
      for(let i=0;i<5;i++)rect(zinc,-69,57+i*4,20,2);
      rect(jet,-96,-3,192,7);rect(snow,-99,-6,198,4);
      g.restore();
    }
    function viaduct(){
      for(let x=-208;x>-ox/s-70;x-=78){
        path(grad(x-8,0,x+16,0,iron,snow,zinc,iron),[[x-8,157],[x+8,157],[x+14,341],[x-14,341]]);
        rect(iron,x-17,154,34,14);rect(zinc,x-20,155,40,6);
        rect(iron,x-2,100,2,49);rect(iron,x-3,100,14,2);
      }
      const x=-ox/s-2;
      rect(iron,x,150,-110-x,13);rect(snow,x,150,-110-x,4);
      rect(jet,x,147,-110-x,3);rect(accent,x,156,-110-x,1.8);
      rect(iron,x,104,-110-x,1);
      block(-150,113,95,47);rect(jet,-150,117,27,33);
      rect(accent,-150,117,27,4);
    }
    function dome(){
      g.save();g.translate(-37,-76);
      const r=91,az=.34*sin(time*.19)-.14;
      const open=min(1,max(0,.51+.69*cos(time*.275-.88)));
      const split=.012+.391*open*open*(3-2*open);
      function seam(angle){
        const p=[[0,-r]];
        for(let j=1;j<=26;j++){
          const t=j*PI/52;
          p.push([r*sin(angle)*sin(t),-r*cos(t)]);
        }
        return p;
      }
      function shell(a,b){
        return [...seam(a),...seam(b).reverse()];
      }
      const coat=grad(-90,-90,78,-14,"#b3c1cc",snow,"#f5f7f7","#b6c2ce","#75808e");
      path(coat,shell(-PI/2,PI/2));
      for(let j=-8;j<=8;j++){
        const a=az+j*.218;
        if(Math.abs(a)>1.56)continue;
        path("#58697973",seam(a),.8);
        path("#ffffffaa",seam(a+.013),.94);
      }
      for(const y of [-74,-48,-26,-9]){
        const x=sqrt(r*r-y*y);
        line("#747f8d86",.85,[-x,y],[x,y]);
      }
      const a=az-split,b=az+split;
      path(grad(0,-91,0,0,iron,jet,"#111923"),shell(a,b));
      g.save();g.clip();
      g.translate(63*sin(az),-14);
      g.rotate(az*.71);
      rect(iron,-13,-36,26,51);
      rect(grad(-21,0,21,0,zinc,snow,iron),-21,-30,42,20);
      rect(accent,-21,-25,42,4);
      ellipse(jet,0,-28,23,19);ellipse(zinc,0,-29,21,17);
      ellipse(jet,0,-29,19,16);
      ellipse(grad(0,-41,6,-15,"#131f30","#345c79","#0b1722"),0,-29,16,13);
      ellipse("#dbeaffae",-6,-35,5,1.4);
      g.restore();
      for(const [side,v] of [[-1,a],[1,b]]){
        path(iron,seam(v),4);path(snow,seam(v+side*.033),2.7);
        const x=r*sin(v);
        rect(iron,x-6,-7,12,7);rect(accent,x-5,-6,10,3);
      }
      g.restore();
      // A three-cup anemometer on the annex.
      for(let i=0;i<3;i++){
        const a=1.67*time+i*turn/3,x=100+16*cos(a),y=-87+5*sin(a);
        line(jet,1.5,[100,-87],[x,y]);ellipse(iron,x,y,3.6,3.2);
        ellipse(accent,x-.8,y-1,2,1.2);
      }
    }
    function coach(){
      const u=(time+5)%20,f=min(1,max(0,min(u,20-u)/7.52));
      const x=-657+526*f*f*(3-2*f);
      g.save();
      g.beginPath();g.rect(-ox/s-5,98,ox/s-118,56);g.clip();
      g.translate(x,146);
      for(let j=0;j<2;j++){
        g.save();g.translate(-77*j,0);
        rect(jet,-76,-8,76,5);
        for(const q of [-63,-13])ellipse(jet,q,-2,3,3);
        path(iron,[[-75,-5],[-74,-23],[-69,-26],[-9,-26],[-1,-19],[0,-5]]);
        rect(snow,-74,-23,70,16);rect(accent,-74,-13,73,6);
        rect(ice,-62,-29,43,3);
        for(let q=-71;q<-5;q+=10)rect(jet,q,-21,8,7);
        rect(iron,-32,-22,7,15);rect(zinc,-31,-21,5,13);
        g.restore();
      }
      g.restore();
    }
    function paint(){
      if(dirty){
        g=plate.getContext("2d");
        g.setTransform(1,0,0,1,0,0);
        g.clearRect(0,0,plate.width,plate.height);
        local();terrain();platform();viaduct();
        dirty=false;
      }
      g=ctx;g.setTransform(1,0,0,1,0,0);
      g.clearRect(0,0,canvas.width,canvas.height);
      g.drawImage(plate,0,0);
      local();dome();coach();
    }
    function request(){if(active&&!frame)frame=requestAnimationFrame(tick)}
    function tick(now){
      frame=0;
      if(!active||!w||!h)return;
      if(last===null||now-last>=32||paused||dirty){
        if(!paused&&last!==null)time+=min(100,now-last)*.001;
        last=now;paint();
      }
      if(!paused)request();
    }
    return {
      resize(width,height,dpr=1,compact=width/height<.88){
        if(!width||!height)return;
        w=width;h=height;
        ratio=min(dpr,2.4,sqrt(3900000/(w*h)));
        plate.width=canvas.width=Math.round(w*ratio);
        plate.height=canvas.height=Math.round(h*ratio);
        ox=w*(compact?.57:.75);oy=h*(compact?.576:.515);
        s=compact?min(h/1005,w/455):min(h/695,w/1024);
        dirty=true;request();
      },
      activate(on,reduce){
        active=on;paused=reduce;last=null;
        const next=getComputedStyle(document.documentElement).getPropertyValue("--yellow").trim()||"#ffeb00";
        if(next!==accent){accent=next;dirty=true}
        if(active)request();
        else{cancelAnimationFrame(frame);frame=0}
      }
    };
  };
})();
