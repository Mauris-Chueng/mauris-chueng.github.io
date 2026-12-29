"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const all=s=>Array.from(document.querySelectorAll(s));
  const strings={
    copyMail:["复制邮箱","Copy email address"],citation:["复制引文","Copy citation"],
    copied:["已复制","Copied"],manual:["请手动复制下方文字","Copy the selected text below"],
    pause:["暂停动画","Pause animation"],resume:["继续动画","Resume animation"],
    appearance:["外观设置","Appearance"],close:["关闭","Close"],
    motionLabel:["开启动画","Enable motion"],
    color:["强调色","Accent colour"],font:["标题字体","Title typeface"],grid:["显示制图辅助线","Map guides"],
    save:["设置仅保存在当前浏览器中。","These preferences stay in this browser."],
    reset:["恢复默认","Reset"],done:["完成","Done"],yellow:["信号黄","Yellow"],blue:["冰川蓝","Blue"],mint:["薄荷绿","Mint"],orange:["日落橙","Orange"],
    wide:["宽体","Wide"],plain:["无衬线体","Sans serif"],serif:["衬线体","Serif"]
  };
  const key="mauris-chueng.appearance.v1";
  let memory={};
  try{memory=JSON.parse(localStorage.getItem(key))||{}}catch{}
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const initial={lang:1,paused:reduce.matches,color:"yellow",font:"wide",grid:true};
  let state={...initial,...memory};
  state.lang=state.lang===0?0:1;
  if(reduce.matches&&!state.motionChoice)state.paused=true;
  const t=k=>strings[k][state.lang];
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
  function label(btn,text){
    btn.setAttribute("aria-label",text);btn.title=text;
  }
  function el(tag){return document.createElement(tag)}
  function icon(id){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    use.setAttribute("href","#"+id);
    svg.append(use);svg.setAttribute("aria-hidden","true");
    return svg;
  }
  function pressed(btn,on){btn.setAttribute("aria-pressed",on?"true":"false")}
  function notify(msg){
    const node=$("notice");node.textContent=msg;
    clearTimeout(notify.timer);
    notify.timer=setTimeout(()=>node.textContent="",2600);
  }
  async function copy(text,btn){
    try{
      await navigator.clipboard.writeText(text);
    }catch{
      const box=el("textarea");
      box.readOnly=true;box.value=text;box.style.cssText="position:fixed;left:0;bottom:0;opacity:0";
      document.body.append(box);box.select();
      let ok=false;
      try{ok=document.execCommand("copy")}catch{}
      box.remove();btn.focus({preventScroll:true});
      if(!ok){window.prompt(t("manual"),text);return}
    }
    notify(t("copied"));
  }
  function options(id,kind,values){
    $(id).replaceChildren(...values.map(value=>{
      const b=el("button");b.dataset[kind]=value;label(b,t(value));
      if(kind==="color")b.append(icon("check"));else b.textContent="Aa";
      b.onclick=()=>{state[kind]=value;applyStyle();save()};
      return b;
    }));
  }
  function applyStyle(){
    const root=document.documentElement;
    root.dataset.color=state.color;root.dataset.font=state.font;
    root.classList.toggle("no-grid",!state.grid);$("grid").checked=state.grid;
    for(const btn of all("#colors button, #fonts button"))pressed(btn,btn.dataset.color===state.color||btn.dataset.font===state.font);
  }

  const panel=$("panel");
  function refreshMotion(){
    $("enable-motion").checked=!state.paused;
    const button=$("motion");
    label(button,t(state.paused?"resume":"pause"));
    document.documentElement.classList.toggle("paused",state.paused);
    button.querySelector("use").setAttribute("href",state.paused?"#play":"#pause");
    window.dispatchEvent(new Event("viewchange"));
  }
  function nav(oldLink,newLink){
    if(!oldLink||state.paused)return;
    const from=oldLink.getBoundingClientRect(),to=newLink.getBoundingClientRect();
    if(!to.width)return;
    newLink.style.setProperty("--from-x",(from.left-to.left)+"px");
    newLink.style.setProperty("--from-width",from.width/to.width);
  }
  // English is the author's original text. Keep it in the document for crawlers
  // and for reading the publications with scripting disabled.
  const translations=all("[data-zh]").map(node=>[node,node.textContent]);
  const papers=all("#papers article");
  // Use one selected category, including when its publication queue is empty.
  const tabs=all('.counts [role="tab"]');
  const panels=tabs.map(tab=>$(tab.getAttribute("aria-controls")));
  let shelf=0;
  function selectShelf(next,focus=false){
    const dir=Math.sign(next-shelf);
    $("papers").style.setProperty("--paper-shift",dir*16+"px");
    tabs.forEach((tab,i)=>{
      const on=i===next;
      tab.setAttribute("aria-selected",String(on));
      tab.tabIndex=on?0:-1;
      panels[i].inert=!on;
    });
    shelf=next;
    if(focus)tabs[next].focus({preventScroll:true});
  }
  tabs.forEach((tab,i)=>{
    tab.querySelector("b").textContent=String(panels[i].querySelectorAll("article").length).padStart(2,"0");
    tab.onclick=()=>selectShelf(i);
    tab.onkeydown=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      const target={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(target===undefined)return;
      e.preventDefault();selectShelf(target,true);
    };
  });
  if($("view-published"))$("view-published").onclick=()=>selectShelf(0,true);
  selectShelf(0);
  function render(){
    document.documentElement.lang=state.lang?"en":"zh-CN";
    document.title=state.lang?"Mauris Chueng's Homepage":"张子恒 · Mauris Chueng";
    document.querySelector("nav").setAttribute("aria-label",state.lang?"Sections":"章节");
    $("lang").textContent=state.lang?"EN / 中":"中 / EN";
    label($("lang"),state.lang?"切换至中文":"Switch to English");
    label($("close"),t("close"));label($("custom"),t("appearance"));
    for(const [node,en] of translations)node.textContent=state.lang?en:node.dataset.zh;
    for(const item of all("[data-ui]"))item.textContent=t(item.dataset.ui);
    $("mail-copy").hidden=false;
    label($("mail-copy"),t("copyMail"));
    $("mail-copy").onclick=()=>copy($("email").getAttribute("href").slice(7),$("mail-copy"));
    papers.forEach(paper=>{
      const btn=paper.querySelector("button");
      const a=paper.querySelector("h3 a");
      btn.hidden=false;
      label(btn,t("citation")+" · "+a.textContent);
      const citation=paper.dataset.citation||paper.querySelector(".authors").textContent+". "+a.textContent+". Manuscript. "+a.href;
      btn.onclick=()=>copy(citation,btn);
    });
    options("colors","color",["yellow","blue","mint","orange"]);
    options("fonts","font",["wide","plain","serif"]);
    applyStyle();refreshMotion();
  }
  $("custom").onclick=()=>{panel.showModal();refreshMotion()};
  $("close").onclick=$("done").onclick=()=>panel.close();
  panel.onclose=refreshMotion;
  panel.onclick=e=>{
    const r=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close();
  };
  $("grid").onchange=e=>{state.grid=e.target.checked;applyStyle();save()};
  $("reset").onclick=()=>{state={...initial,lang:state.lang};render();save()};
  $("lang").onclick=()=>{state.lang=1-state.lang;render();save()};
  function setMotion(on){
    state.paused=!on;state.motionChoice=true;refreshMotion();save();
  }
  $("motion").onclick=()=>setMotion(state.paused);
  $("enable-motion").onchange=e=>setMotion(e.target.checked);
  reduce.addEventListener("change",e=>{state.paused=e.matches;refreshMotion()});
  window.aoiView=()=>({paused:state.paused,covered:panel.open,screen:document.body.dataset.screen});
  render();

  // Each chapter owns its reading position. Wheel, swipe, keys and links
  // all change one active chapter. No second scroll or timed input lock.
  const screens=all(".screen"),links=all("nav a"),bar=document.querySelector("header");
  const aliases={"#page-top":"#home","#profile":"#contact","#research":"#publications"};
  const indexFromHash=()=>Math.max(0,screens.findIndex(s=>"#"+s.id===(aliases[location.hash]||location.hash)));
  let active=-1,lastTurn=-Infinity;
  function updateBar(){
    bar.classList.toggle("scrolled",screens[active].scrollTop>2);
  }
  function show(index,source="step"){
    const next=screens[index],prev=screens[active];
    if(!next)return;
    if(index===active){
      if(source==="link")next.scrollTo({top:0,behavior:state.paused?"instant":"smooth"});
      return;
    }
    const direction=index>active?1:-1;
    const moveFocus=prev?.contains(document.activeElement);
    nav(links[active],links[index]);
    if(prev){
      prev.style.setProperty("--offset",(-direction*28)+"px");
      prev.classList.remove("current");
      prev.inert=true;
      links[active].removeAttribute("aria-current");
    }
    const now=performance.now();
    next.classList.toggle("quick",now-lastTurn<450);
    lastTurn=now;
    active=index;
    next.style.setProperty("--offset",(direction*32)+"px");
    next.inert=false;
    next.classList.add("current");
    links[index].setAttribute("aria-current","location");
    document.body.dataset.screen=next.id;
    // Backward gestures land at the bottom of a long article. Menu links
    // always open its heading. No adjustment is needed on a single screen.
    next.scrollTop=source==="step"&&direction<0?next.scrollHeight:0;
    updateBar();
    if(moveFocus)next.focus({preventScroll:true});
    if(source!=="history"){
      const hash="#"+next.id;
      if(location.hash!==hash){
        try{history[source==="link"?"pushState":"replaceState"](null,"",hash)}catch{location.hash=hash}
      }
    }
    window.dispatchEvent(new Event("viewchange"));
  }
  for(const s of screens){
    s.inert=true;
    s.tabIndex=-1;
    s.addEventListener("scroll",()=>{if(s===screens[active])updateBar()},{passive:true});
  }
  for(const a of all('a[href^="#"]')){
    const index=screens.findIndex(s=>"#"+s.id===a.hash);
    if(index<0)continue;
    a.addEventListener("click",e=>{
      if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      show(index,"link");
    });
  }
  addEventListener("hashchange",()=>show(indexFromHash(),"history"));
  addEventListener("resize",updateBar);
  links.forEach(a=>a.removeAttribute("aria-current"));
  show(indexFromHash(),"history");

  function atEdge(s,dir){
    if(s===screens[0]||s.scrollHeight-s.clientHeight<=8)return true;
    return dir>0?s.scrollHeight-s.clientHeight-s.scrollTop<=2:s.scrollTop<=2;
  }
  // Group inertial tails only. Reversal, a fresh impulse, or continuing
  // deliberate wheel notches can advance without waiting for a timeout.
  let last=0,lastStep=-Infinity,delta=0,total=0,spent=false;
  addEventListener("wheel",e=>{
    if(panel.open||window.visualViewport?.scale>1||e.ctrlKey||e.shiftKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    const screen=screens[active],now=performance.now();
    const y=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1);
    const dir=Math.sign(y),size=Math.abs(y),gap=now-last,age=now-lastStep;
    const reverse=dir!==Math.sign(delta);
    const impulse=size>=18&&size>Math.abs(delta)*1.65;
    const sustained=size>=30&&size>=Math.abs(delta)*.96;
    if(reverse||gap>120||age>205&&(gap>65||impulse)||age>440&&sustained){
      total=0;
      spent=false;
    }
    delta=y;last=now;
    if(spent){e.preventDefault();return}
    if(!atEdge(screen,dir)){
      total=0;
      if(!screen.contains(e.target)){
        e.preventDefault();
        screen.scrollBy({top:y});
      }
      return;
    }
    e.preventDefault();
    total+=size;
    if(total<16)return;
    spent=true;
    lastStep=now;
    show(active+dir);
  },{passive:false});
  document.addEventListener("keydown",e=>{
    if(panel.open||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
    if(e.key===" "&&e.target.closest("a,button,input"))return;
    const screen=screens[active];
    const dir={ArrowDown:1,PageDown:1," ":1,ArrowUp:-1,PageUp:-1}[e.key];
    const end={Home:0,End:screens.length-1}[e.key];
    if(!dir&&end===undefined)return;
    e.preventDefault();
    if(dir&&!atEdge(screen,dir)){
      const distance=e.key.startsWith("Arrow")?64:screen.clientHeight*.8;
      screen.scrollBy({top:dir*distance,behavior:state.paused?"instant":"smooth"});
    }else if(!e.repeat)show(end??active+dir,end===undefined?"step":"link");
  });

  // Ignore pinch and horizontal gestures. Long sections scroll natively.
  let touch=null;
  document.addEventListener("touchstart",e=>{
    touch=null;
    if(e.touches.length!==1||panel.open||window.visualViewport?.scale>1)return;
    const p=e.touches[0],s=screens[active];
    touch={x:p.clientX,y:p.clientY,index:active,up:atEdge(s,-1),down:atEdge(s,1)};
  },{passive:true});
  document.addEventListener("touchcancel",()=>{touch=null},{passive:true});
  document.addEventListener("touchend",e=>{
    const start=touch;
    touch=null;
    if(!start||start.index!==active||panel.open||e.touches.length||window.visualViewport?.scale>1)return;
    const p=e.changedTouches[0],dx=start.x-p.clientX,dy=start.y-p.clientY;
    if(Math.abs(dy)>Math.max(48,Math.abs(dx)*1.35)&&(dy>0?start.down:start.up))show(active+Math.sign(dy));
  },{passive:true});
  // A small spin lattice marks the publication section.
  const lattice=$("lattice");
  for(let j=0;j<4;j++)for(let i=0;i<14;i++){
    const s=document.createElementNS("http://www.w3.org/2000/svg","path");
    const flip=(i*7+j*11+i*j*5)%13>5;
    const x=10+i*20,y=11+j*17;
    s.setAttribute("d","M"+(x-4)+" "+(y+(flip?4:-4))+"l8 "+(flip?-8:8));
    s.setAttribute("stroke",flip?"currentColor":"#98a1a8");s.setAttribute("stroke-width",flip?"2":"1.6");
    lattice.append(s);
  }
})();
