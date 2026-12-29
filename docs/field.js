"use strict";
// Shared camera, lighting and retained terrain for the two mechanical scenes.
(() => {
  const home=document.getElementById("home");
  const world=document.getElementById("world");
  const portrait=matchMedia("(max-width:700px),(max-aspect-ratio:4/5)");
  const flat=matchMedia("(orientation:landscape) and (max-height:510px)");
  let canvas=document.getElementById("terrain");
  let engine,failed=false,resizeTimer;
  let summit=true;
  const preference="mauris-chueng.landscape.v1";
  try{summit=localStorage.getItem(preference)!=="array"}catch{}
  const switcher=document.getElementById("change-scene");
  function describe(){
    const en=document.documentElement.lang==="en";
    const names=en?["Highland array","Summit observatory"]:["高地阵列","雪岭天文台"];
    const hint=(en?"Switch to ":"切换至")+names[+!summit];
    switcher.title=hint;
    switcher.setAttribute("aria-label",names[+summit]+(en?". ":"，")+hint);
    switcher.querySelector("span").textContent=names[+summit];
    world.dataset.place=summit?"summit":"array";
  }
  // Topographic bands are vector paths. Generate once, independent of WebGL.
  const etching=document.getElementById("etching");
  function line(d,weight){
    const path=document.createElementNS(etching.namespaceURI,"path");
    path.setAttribute("d",d);path.setAttribute("stroke-width",weight);
    etching.appendChild(path);
  }
  for(const [cx,cy,angle] of [[42,-57,.24],[-74,937,.8]]){
    for(let i=0;i<34;i++){
      let d="";
      for(let j=0;j<=176;j++){
        const a=j*Math.PI/88;
        const r=46+10.6*i+13*Math.sin(4*a+angle+.13*i)+8*Math.cos(7*a-.12*i)+3.9*Math.sin(15*a+i*.26)+1.3*Math.cos(30*a-.16*i);
        const x=cx+1.38*r*Math.cos(a)+.14*r*Math.sin(a),y=cy+r*Math.sin(a);
        d+=(j?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);
      }
      line(d+"Z",i%6===0?1.55:.8);
    }
  }
  function createScene(T,canvas,summit) {
    const gl=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});
    if(!gl)throw Error("WebGL 2 unavailable");
    const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
    renderer.setClearColor(0,0);
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.autoClear=false;
    const stage=new T.Scene();
    stage.fog=new T.Fog(0xe2e7ec,summit?28:15,summit?102:118);
    const camera=new T.PerspectiveCamera(42,1,.4,260);
    const id=summit?0:2,terrain=T.landscape(id);
    const rig=summit?T.observatory(terrain.height):T.array(terrain.height);
    const solid=new T.Group();
    solid.add(...terrain.layers,rig.group);
    const ao=T.ambient(solid,id,rig);
    const sky=new T.HemisphereLight(),key=new T.DirectionalLight(),rim=new T.DirectionalLight();
    T.sunPath(sky,key,rim,id,false);
    if(!summit){sky.intensity=1.47;rim.intensity=.86}
    key.castShadow=true;
    key.shadow.mapSize.set(2048,2048);
    key.shadow.bias=-.00025;key.shadow.normalBias=.009;key.shadow.radius=1.65;
    stage.add(solid,sky,key,rim);
    // The terrain, roads and buildings are static from this camera.
    // Keep their depth as well as colour, so distant drives can be occluded.
    const bed=new T.WebGLRenderTarget(1,1,{
      depthTexture:new T.DepthTexture(1,1),samples:Math.min(2,renderer.capabilities.maxSamples)
    });
    const paper=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,2);
    const material=new T.ShaderMaterial({
      uniforms:{base:{value:bed.texture},depth:{value:bed.depthTexture}},
      vertexShader:"varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader:`
        uniform sampler2D base,depth;
        varying vec2 p;
        void main(){
          vec4 c=texture2D(base,p);
          gl_FragDepth=texture2D(depth,p).x;
          float depthM=104./(260.-259.6*gl_FragDepth);
          float air=smoothstep(66.,190.,depthM);
          gl_FragColor=vec4(c.rgb/max(.001,c.a),c.a);
          #include <colorspace_fragment>
          gl_FragColor.rgb*=c.a;
          gl_FragColor*=1.-air*.94;
        }`
    });
    paper.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
    const moving=new T.Group();
    stage.add(moving);
    // Detach the driven assemblies only. Their original local transforms,
    // including the individual station scales, stay attached to their axes.
    solid.updateMatrixWorld(true);
    if(summit){
      moving.add(rig.roof.ring,rig.high,rig.west,rig.elevator,rig.coach.group);
    }else for(const u of rig.units){
      const g=new T.Group();
      g.position.copy(u.fixed.position);g.scale.copy(u.fixed.scale);
      g.add(u.pan);moving.add(g);
    }
    let stamp=0,seconds=summit?1.1:0,frame=0,paused=true,enabled=false,needsSurface=true,shadow=-10;
    let rw=0,rh=0;
    function size(w,h,dpr,narrow){
      const px=Math.round(w*dpr),py=Math.round(h*dpr);
      if(!px||!py||(rw===px&&rh===py))return;
      rw=px;rh=py;
      renderer.setSize(px,py,false);bed.setSize(px,py);
      material.uniforms.depth.value=bed.depthTexture;
      const aspect=w/h;
      const shift=summit?(narrow?.48:.727):(narrow?.501:.734);
      const span=summit?(narrow?Math.max(28,14.35/aspect):Math.max(18.75,26.3/aspect)):narrow?Math.max(23.9,12.35/aspect):Math.max(17.5,26.6/aspect);
      const center=summit?(narrow?(h<640?.61:.59):.518):narrow?(h<650?.59:.57):.505;
      const dist=summit?32.16:18.315,el=summit?.112:.083,yaw=summit?-.218:(narrow?.028:.155);
      const aim=summit?4.8:4.298;
      camera.position.set(dist*Math.cos(el)*Math.sin(yaw),dist*Math.sin(el)+aim,dist*Math.cos(el)*Math.cos(yaw));
      camera.lookAt(0,aim,0);
      const v=span*camera.near/dist,u=v*aspect;
      camera.projectionMatrix.makePerspective(-shift*u,(1-shift)*u,center*v,(center-1)*v,camera.near,camera.far);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      needsSurface=true;
    }
    function paint(now){
      frame=0;
      if(!enabled||!rw)return;
      if(!paused&&stamp&&now-stamp<1000/48-1){frame=requestAnimationFrame(paint);return}
      if(stamp&&!paused)seconds+=Math.min(.1,(now-stamp)/1000);
      stamp=now;
      try{
        if(summit)rig.update(seconds,1);
        else for(const [i,u] of rig.units.entries()){
          const phase=seconds-i*.19;
          const pan=.688+.265*Math.sin(phase*.245);
          const tilt=.744+.141*Math.sin(phase*.34+.24);
          u.pan.rotation.y=pan;
          u.tilt.rotation.z=tilt;
          if(u.drive)u.drive.rotation.z=T.rollerTurn(tilt);
        }
        if(needsSurface){
          solid.visible=true;moving.visible=false;
          renderer.shadowMap.needsUpdate=true;
          renderer.setRenderTarget(bed);renderer.clear();renderer.render(stage,camera);
          renderer.setRenderTarget(null);
          moving.visible=true;solid.visible=false;
          needsSurface=false;
          shadow=-10;
        }
        renderer.clear();
        renderer.render(paper,eye);
        if(seconds-shadow>.115){
          renderer.shadowMap.needsUpdate=true;
          shadow=seconds;
        }
        renderer.render(stage,camera);
      }catch(e){useFallback(e);return}
      if(!paused)frame=requestAnimationFrame(paint);
    }
    function activate(on,pause){
      enabled=on;paused=pause;stamp=0;
      cancelAnimationFrame(frame);frame=0;
      if(on)frame=requestAnimationFrame(paint);
    }
    canvas.addEventListener("webglcontextlost",useFallback,{once:true});
    function dispose(){
      activate(false,true);
      canvas.removeEventListener("webglcontextlost",useFallback);
      const resources=new Set();
      for(const root of [stage,paper])root.traverse(o=>{
        if(o.geometry)resources.add(o.geometry);
        if(o.material)resources.add(o.material);
      });
      for(const m of resources)m.dispose();
      key.shadow.dispose();bed.dispose();ao.dispose();
      renderer.dispose();renderer.forceContextLoss();
    }
    return {resize:size,activate,dispose};
  }

  function sync(){
    describe();
    const {paused,covered,screen}=window.aoiView();
    const active=screen==="home"&&!document.hidden&&!covered;
    home.classList.toggle("idle",!active);
    engine.activate(active,paused);
  }
  function size(){
    const w=home.clientWidth,h=home.clientHeight;
    if(!w||!h)return;
    const compact=portrait.matches&&!flat.matches;
    const dpr=Math.min(Math.max(devicePixelRatio,1.5),compact?2.6:2.1,Math.sqrt(3900000/(w*h)));
    engine.resize(w,h,dpr,compact);sync();
  }
  function useFallback(error){
    if(failed)return;
    failed=true;engine?.activate(false,true);
    console.warn("Using Canvas landscape",error);
    const fresh=canvas.cloneNode(false);
    canvas.replaceWith(fresh);canvas=fresh;
    engine=summit?window.createSummitFallback(canvas):window.createFallback(canvas);
    world.dataset.renderer="canvas";
    size();
  }
  function load(){
    failed=false;describe();
    try{
      engine=createScene(window.ArraySite,canvas,summit);
      world.dataset.renderer="webgl";
      size();
    }catch(e){useFallback(e)}
  }
  switcher.onclick=()=>{
    summit=!summit;
    try{localStorage.setItem(preference,summit?"summit":"array")}catch{}
    engine.activate(false,true);
    engine.dispose?.();
    const fresh=canvas.cloneNode(false);
    canvas.replaceWith(fresh);canvas=fresh;
    engine=null;
    load();
    if(!window.aoiView().paused)canvas.animate?.({opacity:[.16,1]},{duration:530,easing:"ease-out"});
  };
  load();
  document.addEventListener("visibilitychange",sync);
  addEventListener("viewchange",sync);
  function onResize(){clearTimeout(resizeTimer);resizeTimer=setTimeout(size,110)}
  new ResizeObserver(onResize).observe(home);
  window.addEventListener("resize",onResize);
})();
