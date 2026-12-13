// The sprite atlas has four walking frames above four interaction poses.
(() => {
  "use strict";
  const root = document.documentElement, panel = document.querySelector("#echo-panel");
  const call = document.querySelector("#call-echo"), hud = document.querySelector("#hud-panel");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pet = document.createElement("button"), menu = document.createElement("div"), star = document.createElement("span");
  pet.id = "echo-walker";
  menu.id = "walk-menu";
  star.id = "walk-star";
  star.textContent = "✦";
  star.hidden = menu.hidden = true;
  pet.type = "button";
  pet.innerHTML = `<span class="walk-say" hidden></span>
    <span class="walk-aura" aria-hidden="true"></span>
    <span class="walk-flight"><canvas class="walk-art" width="384" height="524" aria-hidden="true"></canvas></span>
    <span class="walk-motes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>`;
  // Keep the cream fabric and skin tones intact when tinting the blue accents.
  pet.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    ${[["gpt",-76],["claude",157]].map(([name,degrees])=>`<filter id="pet-${name}" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -4 0 4 0 -0.13" result="blue"/>
      <feColorMatrix in="SourceGraphic" type="hueRotate" values="${degrees}" result="tint"/>
      <feComposite in="tint" in2="blue" operator="in" result="accent"/>
      <feComposite in="accent" in2="SourceGraphic" operator="atop"/>
    </filter>`).join("")}
  </defs></svg>`);
  document.body.append(pet,menu,star);
  const bubble = pet.firstElementChild;
  const copy = () => window.I18N[root.lang.startsWith("zh") ? "zh" : "en"].walker;
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const key = "deepidle_walk_mode";
  let mode = "roam";
  try { const value = localStorage.getItem(key); if (["stay","hide","roam"].includes(value)) mode = value; } catch {}
  let x, y, dest, drag, aiming=false, moving=false, width, height, last=0, next=0, frame, speech, happy, idle=0, targetTime=0;
  // Atlas coordinates are in original image pixels. Only the iris and lids need
  // tracking; the eyebrows, hair and lashes stay registered to the drawn face.
  const canvas = pet.querySelector("canvas"), ctx = canvas.getContext("2d");
  const awake = new Image(), sleeping = new Image();
  awake.src = "assets/characters/echo-awake.png";
  sleeping.src = "assets/characters/echo-moves.png";
  const eyes = [
    [[208,78],[229,75]], [[181,78],[202,75]], [[176,78],[197,75]], [[175,78],[196,75]],
    [[190,587],[218,584]], [[180,587],[207,584]], [[173,587],[200,582]], [[169,587],[197,581]]
  ];
  let blinkAt=performance.now()+2400, gaze=0, gazeY=0, lookX=0, lookY=0, seenAt=0;
  let lastPaint="", stride=0, greetingUntil=0, lastGreeting=-9000;
  function expression(sheet,ox,eye,closed,index,blush) {
    const [cx,cy]=eye;
    const rx=index<4?5.3:6.4;
    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(index===7?-.2:-.09);
    // A small eye movement, with the eyelids kept still.
    if(index===4){
      ctx.save();
      ctx.beginPath();ctx.ellipse(0,0,rx,5.5,0,0,Math.PI*2);ctx.clip();
      ctx.drawImage(sheet,ox+cx-9,cy-9,18,18,-9+gaze,-9+gazeY,18,18);
      ctx.restore();
    }
    if(closed>0){
      const low=closed*13-7;
      ctx.fillStyle="#ffe3ce";
      ctx.beginPath();ctx.ellipse(0,0,rx+1.8,7.9,0,0,Math.PI*2);ctx.clip();
      ctx.beginPath();ctx.moveTo(-10,-10);ctx.lineTo(10,-10);ctx.lineTo(rx+2,low-2);
      ctx.quadraticCurveTo(0,low-6+closed*10,-rx-2,low-2);ctx.fill();
      ctx.strokeStyle="#292034";ctx.lineWidth=2.4;
      ctx.beginPath();ctx.moveTo(-rx-1.5,low-2);ctx.quadraticCurveTo(0,low-6+closed*10,rx+1.5,low-2);ctx.stroke();
    }
    ctx.restore();
    if(blush>0){
      const tint=ctx.createRadialGradient(cx,cy+9,0,cx,cy+9,10);
      tint.addColorStop(0,"rgba(252,111,108,"+blush+")");tint.addColorStop(1,"rgba(252,111,108,0)");
      ctx.fillStyle=tint;ctx.fillRect(cx-10,cy,20,18);
    }
  }
  function paint() {
    if(pet.hidden || document.hidden || !awake.naturalWidth)return;
    const now=performance.now(), still=reduced.matches;
    const action=pet.dataset.pose;
    const joy=pet.classList.contains("delighted");
    const close=now-blinkAt;
    if(close>195)blinkAt=now+(Math.random()<.1?170:2500+Math.random()*4100);
    const lid=still || close<0 || close>=195?0:close<65?close/65:close<93?1:(195-close)/102;
    const aware=now-seenAt<2400 && !still;
    gaze+=((aware?lookX:0)-gaze)*.2;gazeY+=((aware?lookY:0)-gazeY)*.2;
    const idx=action==="lift"?5:joy&&pet.classList.contains("leaping")?7:
      action==="walk"?Math.floor(stride)%4:joy||now<greetingUntil?6:action==="nap"&&sleeping.naturalWidth?8:4;
    const blush=idx===4 && aware ? .24*Math.min(1,(2400-now+seenAt)/700):0;
    const signature=[idx,Math.round(lid*10),Math.round(gaze*6),Math.round(gazeY*6),Math.round(blush*30)].join("/");
    if(signature===lastPaint)return;
    lastPaint=signature;
    const sheet=idx===8?sleeping:awake, ox=idx===8?1152:idx%4*384, oy=idx<4?0:500;
    const h=idx<4?476:524;
    ctx.clearRect(0,0,384,524);
    ctx.save();
    if(idx<4) {
      ctx.translate([-12,2,12,10][idx],idx%2?0:3);
      ctx.scale(1.07,1.09);
    }
    ctx.drawImage(sheet,ox,oy,384,h,0,0,384,h);
    ctx.translate(0,-oy);
    if(idx<8)for(const eye of eyes[idx])expression(sheet,ox,eye,lid,idx,blush);
    ctx.restore();
  }
  awake.onload=paint;
  setInterval(paint,34);
  pet.addEventListener("pointerenter",()=>{
    const now=performance.now();
    if(!reduced.matches && !drag && mode!=="stay" && now-lastGreeting>12000) {
      lastGreeting=now;greetingUntil=now+850;
    }
  });
  const inChat = () => document.body.classList.contains("in-workspace");
  const bounds = (a,b) => ({x:clamp(a,width/2+4,innerWidth-width/2-4),y:clamp(b,height+6,innerHeight-5)});
  function pose(name) {
    if (pet.dataset.pose !== name) pet.dataset.pose = name;
  }
  function say(msg,ms=1900) {
    clearTimeout(speech);
    bubble.textContent = msg;
    bubble.hidden = false;
    bubble.style.left = clamp(x,79,innerWidth-79)-x+width/2+"px";
    speech = setTimeout(()=>bubble.hidden=true,ms);
  }
  function draw() {
    pet.style.transform = "translate3d("+Math.round(x-width/2)+"px,"+Math.round(y-height)+"px,0)";
    bubble.style.top = y-height<40 ? "95%" : "";
    bubble.style.bottom = y-height<40 ? "auto" : "";
    if(!menu.hidden) {
      menu.style.left = clamp(x-menu.offsetWidth/2,5,innerWidth-menu.offsetWidth-5)+"px";
      menu.style.top = clamp(y-height-menu.offsetHeight-5>0 ? y-height-menu.offsetHeight-5 : y+5,5,innerHeight-menu.offsetHeight-5)+"px";
    }
  }
  function resize() {
    if(pet.hidden) return;
    width=pet.offsetWidth; height=pet.offsetHeight;
    ({x,y}=bounds(x??innerWidth*.70,y??innerHeight-84));
    draw();
    if(dest) travel(dest.x,dest.y,!star.hidden);
  }
  function travel(a,b,fetch=false) {
    dest=bounds(a,b);
    if(fetch){
      star.hidden=false;
      star.style.left=dest.x+"px";
      star.style.top=dest.y-height*.4+"px";
    }
    pet.style.setProperty("--face",dest.x<x?-1:1);
    idle=0;
  }
  function safe(a,b) {
    const forbidden = "button,textarea,input,a,summary,dialog,.composer-card,.model-menu,.landing-hero,.approval-card,.topology-svg,.hud-header,.ws-header,.landing-header";
    for(const dx of [-.33,0,.33]) for(const dy of [.18,.55,.88]){
      if(document.elementFromPoint(a+width*dx,b-height*dy)?.closest(forbidden))return false;
    }
    return true;
  }
  function wander() {
    for(let i=0;i<18;i++) {
      const p=bounds(Math.random()*innerWidth, Math.random()*innerHeight);
      if(!inChat() && p.x>innerWidth*.66 && p.y>innerHeight*.22 && p.y<innerHeight*.65)continue;
      if(Math.hypot(p.x-x,p.y-y)>120 && safe(p.x,p.y)){travel(p.x,p.y);return;}
    }
  }
  function cheer(msg) {
    clearTimeout(happy);
    pet.classList.toggle("leaping",msg!==copy().pat);
    pet.classList.add("delighted");
    say(msg);
    happy=setTimeout(()=>pet.classList.remove("delighted","leaping"),1000);
    document.dispatchEvent(new CustomEvent("deepidle:spark",{detail:{element:pet}}));
  }
  function tick(now) {
    frame=0;
    if(pet.hidden||document.hidden||drag||!menu.hidden||aiming)return;
    const dt=Math.min(50,now-last)/1000;
    last=now;
    if(dest) {
      const dx=dest.x-x,dy=dest.y-y,d=Math.hypot(dx,dy);
      const step=reduced.matches?d:dt*(star.hidden?(mode==="follow"?235:145):305);
      if(d<=step+1) {
        ({x,y}=dest);dest=null;pose("idle");draw();
        if(!star.hidden) {star.hidden=true;cheer(copy().got);document.dispatchEvent(new CustomEvent("deepidle:tone",{detail:{index:3}}));}
        next=now+2400+Math.random()*3400;
        idle=now;
      } else {
        stride+=step/(height*.11);x+=dx*step/d;y+=dy*step/d;pose("walk");draw();
      }
    } else if(now>next && mode==="roam" && !reduced.matches && !pet.matches(":focus-visible")) {
      wander();next=now+2000;
    } else if(mode==="stay" && idle && now-idle>1400) pose("nap");
    if(dest || mode==="roam" && !reduced.matches || posePending()) frame=requestAnimationFrame(tick);
  }
  function posePending(){return mode==="stay" && idle && pet.dataset.pose!=="nap";}
  function wake(delay=1800) {
    idle=performance.now();next=idle+delay;pose("idle");
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function cancel() {
    dest=null; aiming=false; star.hidden=menu.hidden=bubble.hidden=true;
    root.classList.remove("echo-aim");
    pet.setAttribute("aria-expanded","false");
  }
  function sync() {
    const c=copy();
    pet.title=c.name;pet.setAttribute("aria-label",c.name);
    call.textContent=c.show;
    const hidden=mode==="hide"||panel.matches(":popover-open")||(inChat()&&hud.inert);
    if(hidden){cancel();drag=null;moving=false;}
    pet.hidden=hidden;
    if(!hidden){resize();wake();}
  }
  function setMode(value) {
    mode=value;
    try{localStorage.setItem(key,mode==="follow"?"roam":mode);}catch{}
    cancel();sync();
  }
  function options() {
    if(!menu.hidden){cancel();wake();return;}
    cancel();
    const c=copy();
    menu.replaceChildren();
    for(const name of ["roam","follow","stay","toss","games","hide"]){
      const btn=document.createElement("button");
      btn.textContent=c[name];btn.type="button";btn.dataset.walk=name;
      if(["roam","follow","stay"].includes(name))btn.setAttribute("aria-pressed",String(mode===name));
      menu.append(btn);
    }
    menu.hidden=false;pet.setAttribute("aria-expanded","true");draw();
    pose("idle");cheer(c.pat);bubble.hidden=true;
  }
  pet.setAttribute("aria-controls",menu.id);
  pet.addEventListener("pointerdown",e=>{
    if(e.button!==0)return;
    cancelDragClick=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:x,oy:y};
    pet.setPointerCapture(e.pointerId);
  });
  let cancelDragClick=false;
  pet.addEventListener("pointermove",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!moving&&Math.hypot(dx,dy)<5)return;
    if(!moving){cancel();pet.classList.remove("delighted","leaping");pose("lift");moving=true;say(copy().drag);}
    ({x,y}=bounds(drag.ox+dx,drag.oy+dy));draw();
  });
  function drop(e) {
    if(!drag)return;
    if(moving && e.type==="pointerup"){
      ({x,y}=bounds(drag.ox+e.clientX-drag.x,drag.oy+e.clientY-drag.y));
      draw();
    }
    drag=null;cancelDragClick=moving;
    if(moving) {
      moving=false;
      if(!reduced.matches)pet.querySelector(".walk-flight").animate([{translate:"0 -10px"},{translate:"0 3px",offset:.6},{translate:"0 0"}],{duration:320});
    }
    wake(3500);
  }
  pet.addEventListener("lostpointercapture",drop);
  pet.addEventListener("pointerup",drop);
  pet.addEventListener("click",e=>{
    if(cancelDragClick&&e.detail){cancelDragClick=false;return;}
    options();
    if(!e.detail&&!menu.hidden)menu.firstChild.focus();
  });
  menu.addEventListener("click",e=>{
    const action=e.target.dataset.walk;
    if(!action)return;
    cancel();
    if(action==="games")panel.showPopover();
    else if(action==="toss"){aiming=true;root.classList.add("echo-aim");say(copy().aim,8000);}
    else {setMode(action);if(action!=="hide")say(action==="stay"?copy().sleep:copy().chase);}
  });
  document.addEventListener("pointerdown",e=>{
    if(menu.contains(e.target)||pet.contains(e.target)||pet.hidden)return;
    if(aiming){
      cancel();
      if(!e.target.closest("button,a,input,textarea,summary,dialog,[role=button]")){
        travel(e.clientX,e.clientY+height*.4,true);wake();return;
      }
      wake();
    } else if(!menu.hidden){cancel();wake();}
    if(mode==="follow"&&e.pointerType==="touch"&&star.hidden){travel(e.clientX,e.clientY-24);wake();}
  },true);
  document.addEventListener("pointermove",e=>{
    if(pet.hidden||drag||!menu.hidden||aiming||!star.hidden||e.pointerType==="touch")return;
    const dx=e.clientX-x,dy=e.clientY-y+height*.55;
    if(performance.now()<targetTime)return;
    targetTime=performance.now()+48;
    seenAt=performance.now();
    lookX=clamp(dx/95,-1.9,1.9);
    lookY=clamp((e.clientY-y+height*.83)/170,-1,1);

    pet.style.setProperty("--tilt",clamp(dx/130,-1.5,1.5)+"deg");
    if(mode==="follow"&&!pet.contains(e.target)&&Math.hypot(dx,dy)>width*.9){
      travel(e.clientX+(e.clientX>innerWidth/2?-width*.78:width*.78),e.clientY+height*.55);wake();
    }
  },{passive:true});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&(aiming||!menu.hidden)){e.stopPropagation();cancel();wake();pet.focus();}
  },true);
  call.onclick=()=>{panel.hidePopover();x=innerWidth*.7;y=innerHeight-88;setMode("roam");say(copy().hello);};
  panel.addEventListener("toggle",sync);
  document.addEventListener("deepidle:round", e=>{
    if(e.detail.completed&&!pet.hidden&&!drag&&menu.hidden&&!aiming) cheer("✦ +3");
  });
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)wake();});
  window.addEventListener("resize",resize);
  reduced.addEventListener("change",()=>{cancel();wake();});
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:["lang"]});
  new MutationObserver(sync).observe(hud,{attributes:true,attributeFilter:["inert"]});
  let workspace=inChat();
  new MutationObserver(()=>{if(workspace!==inChat()){workspace=inChat();sync();}}).observe(document.body,{attributes:true,attributeFilter:["class"]});
  sync();
  if(!pet.hidden){greetingUntil=performance.now()+1400;say(copy().hello,2300);}
})();
