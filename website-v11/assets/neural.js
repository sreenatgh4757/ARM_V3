(function(){
"use strict";
const HOLD=1.35,BURST=2.5,END=HOLD+BURST,TAU=Math.PI*2;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const P=(x,y)=>({x,y});
function cubic(a,b,c,d,t){const u=1-t,A=u*u*u,B=3*u*u*t,C=3*u*t*t,D=t*t*t;return P(a.x*A+b.x*B+c.x*C+d.x*D,a.y*A+b.y*B+c.y*C+d.y*D)}
function seeded(seed){return()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function phase(t){return t<HOLD?"brain":t<END?"burst":"signals"}
function layout(w,h,points,aspect=1.5){const mobile=w<560,cx=w*.5,cy=h*.48,bw=Math.min(w*(mobile?.79:.43),h*.66*aspect);return {root:P(cx,cy),brain:{x:cx-bw/2,y:cy-bw/aspect/2,w:bw,h:bw/aspect},targets:points||[P(cx,h*.16),P(w*(mobile?.2:.18),h*.77),P(w*(mobile?.8:.82),h*.77)]}}
function seek(t,dt,active=true){return active?t+clamp(dt,0,.08):t}
if(typeof module==="object"&&module.exports){module.exports={HOLD,BURST,END,phase,layout,cubic,seek,seeded};return}
const stage=document.getElementById("neural-experience"),canvas=document.getElementById("neural-canvas"),image=document.getElementById("neural-brain-image"),replay=document.getElementById("neural-replay"),motion=document.getElementById("neural-motion");
if(!stage||!canvas||!image||!replay||!motion)return;
const ctx=canvas.getContext("2d");if(!ctx)return;
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
let elapsed=reduced.matches?END+1:0,paused=reduced.matches,visible=false,ready=false,frame=0,last=0,W=0,H=0,scene,displayPhase="",imageOK=false;
const labels=[stage.querySelector(".neural-ai"),stage.querySelector(".neural-software"),stage.querySelector(".neural-automation")],rand=seeded(345981);
const particles=Array.from({length:370},(_,i)=>{const a=rand()*TAU,r=Math.sqrt(rand());return {u:.5+Math.cos(a)*r*.43,v:.49+Math.sin(a)*r*.39,direction:i%3,delay:rand()*.26,swirl:(rand()-.5)*1.5,size:.6+rand()*1.7,brightness:.35+rand()*.65}});
const tiles=[];
for(let iy=0;iy<14;iy++)for(let ix=0;ix<21;ix++){const u=(ix+.5)/21,v=(iy+.5)/14,group=v<.36?0:u<.5?1:2;tiles.push({ix,iy,u,v,direction:rand()<.75?group:Math.floor(rand()*3),delay:rand()*.22,spin:(rand()-.5)*1.4,swirl:(rand()-.5)*1.2})}
function anchors(){if(labels.some(x=>!x))return null;return labels.map((label,i)=>P(label.offsetLeft,i===0?label.offsetTop+label.offsetHeight+23:label.offsetTop-26))}
function resize(){
 const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;
 W=box.width;H=box.height;const dpr=Math.min(window.devicePixelRatio||1,2);
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 scene=layout(W,H,anchors(),imageOK?image.naturalWidth/image.naturalHeight:1.5);
 // Eight independent organic strands converge on each of three endpoints.
 scene.branches=scene.targets.map((target,k)=>{const root=scene.root,dx=target.x-root.x,dy=target.y-root.y,dist=Math.hypot(dx,dy)||1,nx=-dy/dist,ny=dx/dist;
 return Array.from({length:8},(_,j)=>{const offset=(j-3.5)*Math.min(12,dist*.065),bend=(k===1?-1:1)*Math.min(42,dist*.18),a=j*TAU/8;
 return {a:P(root.x+nx*offset*.10,root.y+ny*offset*.10),b:P(root.x+dx*.31+nx*(bend+offset),root.y+dy*.31+ny*(bend+offset)),c:P(root.x+dx*.74+nx*(-bend*.22+offset*.67),root.y+dy*.74+ny*(-bend*.22+offset*.67)),d:P(target.x+Math.cos(a)*5,target.y+Math.sin(a)*5),speed:.43+j*.025,offset:j*.191+k*.21}})});
 render(elapsed);
}
const blue=a=>"rgba(62,156,255,"+a+")",ice=a=>"rgba(178,225,255,"+a+")";
function dot(p,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.fill()}
function halo(p,r,a){const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,blue(a));g.addColorStop(.32,blue(a*.4));g.addColorStop(1,blue(0));ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,r*2,r*2)}
function line(a,b,c,width=1){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
function ring(p,r,c,width=1){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.stroke()}
function pathPoint(path,t){return cubic(path.a,path.b,path.c,path.d,t)}
function trace(path,a,progress=1){ctx.strokeStyle=blue(a);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(path.a.x,path.a.y);if(progress===1)ctx.bezierCurveTo(path.b.x,path.b.y,path.c.x,path.c.y,path.d.x,path.d.y);else for(let j=1;j<=18;j++){const p=pathPoint(path,j*progress/18);ctx.lineTo(p.x,p.y)}ctx.stroke()}
function particleStart(p){const b=scene.brain;return P(b.x+p.u*b.w,b.y+p.v*b.h)}
function fallbackBrain(){const r=scene.root;halo(r,Math.min(scene.brain.w,scene.brain.h)*.69,.2);for(let i=0;i<particles.length;i++){const p=particles[i],a=particleStart(p);if(i%3===0){const b=particleStart(particles[(i+5)%particles.length]);if(Math.hypot(b.x-a.x,b.y-a.y)<52)line(a,b,blue(.27),.6)}dot(a,p.size,ice(p.brightness*.8))}}
function drawBrain(t){const b=scene.brain;halo(scene.root,Math.min(b.w,b.h)*.72,.12+.025*Math.sin(t*3.8));if(imageOK){const s=1+.014*Math.sin(t*2.5);ctx.drawImage(image,b.x-b.w*(s-1)/2,b.y-b.h*(s-1)/2,b.w*s,b.h*s);for(let i=0;i<particles.length;i+=13){const v=.25+.19*Math.sin(t*4+i*1.7);dot(particleStart(particles[i]),.6+v,ice(v))}}else fallbackBrain()}
function burstPosition(start,dest,p,swirl){const dx=dest.x-start.x,dy=dest.y-start.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;return cubic(start,P(start.x+dx*.15+nx*swirl*len*.32,start.y+dy*.12+ny*swirl*len*.32),P(dest.x-dx*.26-nx*swirl*len*.12,dest.y-dy*.26-ny*swirl*len*.12),dest,p)}
function drawBurst(t){
 const r=scene.root,b=scene.brain,f=clamp((t-HOLD)/BURST);
 // The image itself splits into tiny moving fragments, not just a cross-fade.
 if(imageOK){const sw=image.naturalWidth/21,sh=image.naturalHeight/14,dw=b.w/21,dh=b.h/14;for(const tile of tiles){
 const p=clamp((f-tile.delay*.45)/(1-tile.delay*.45)),a=burstPosition(P(b.x+tile.u*b.w,b.y+tile.v*b.h),scene.targets[tile.direction],smooth(0,1,p),tile.swirl),alpha=1-smooth(.08,.67,p),size=1-.67*smooth(0,.8,p);
 if(alpha<.014)continue;ctx.save();ctx.globalAlpha=alpha;ctx.translate(a.x,a.y);ctx.rotate(tile.spin*p);ctx.drawImage(image,tile.ix*sw,tile.iy*sh,sw,sh,-dw*size/2,-dh*size/2,dw*size+.25,dh*size+.25);ctx.restore()
 }}else if(f<.45){ctx.save();ctx.globalAlpha=1-smooth(0,.45,f);fallbackBrain();ctx.restore()}
 halo(r,36+Math.min(42,f*100),.30*(1-smooth(.12,.55,f)));
 for(const item of particles){const p=clamp((f-item.delay)/(1-item.delay)),travel=smooth(0,1,p),fade=smooth(0,.16,p)*(1-smooth(.83,1,p));if(fade<=.008)continue;
 const start=particleStart(item),dest=scene.targets[item.direction],a=burstPosition(start,dest,travel,item.swirl),prev=burstPosition(start,dest,Math.max(0,travel-.035),item.swirl);
 line(prev,a,blue(fade*.54),item.size*.7);dot(a,item.size*lerp(1,.70,p),ice(fade*item.brightness))}
}
function drawNetwork(t,amount){
 if(amount<=0)return;const r=scene.root,loop=Math.max(0,t-END);ctx.save();ctx.globalAlpha=amount;
 halo(r,48,.23);ring(r,12,blue(.5),.8);dot(r,4.5,"#e9f6ff");dot(r,2.7,"#fff");
 scene.branches.forEach((strands,k)=>{
 const target=scene.targets[k],grown=smooth(0,.7,amount);
 for(let j=0;j<strands.length;j++){const path=strands[j];trace(path,j===3?.65:.16+j*.018,grown);if(grown<.99)continue;
 [0.31,0.63,0.83].forEach((u,i)=>{if((j+i)%3!==0)return;const p=pathPoint(path,u);dot(p,1.1,ice(.48));const off=P(p.x+Math.sin(j*2+i)*12,p.y+Math.cos(j+i*3)*10);line(p,off,blue(.24),.6);dot(off,.85,blue(.42))});
 for(let n=0;n<2;n++){const u=(loop*path.speed+path.offset+n*.51)%1,a=Math.min(1,u*8,(1-u)*10),head=pathPoint(path,u);
 for(let m=6;m>=1;m--){line(pathPoint(path,clamp(u-m*.012)),pathPoint(path,clamp(u-(m-1)*.012)),ice(a*(7-m)/7*.75),1.2)}
 if(j%3===0)halo(head,9,a*.21);dot(head,j===3?2.6:1.65,ice(a*.96))}
 }
 const reveal=smooth(.38,1,amount);if(reveal>.01){ctx.save();ctx.globalAlpha=amount*reveal;const wave=(loop*.75+k*.19)%1;
 halo(target,34,.22+.14*(1-wave));ring(target,12,blue(.76),1.2);ring(target,15+wave*14,blue((1-wave)*.54),.8);ring(target,9,ice(.42),.8);dot(target,4.8,"#c7ecff");dot(target,2.6,"#fff");
 for(let i=0;i<8;i++){const a=i*TAU/8;line(P(target.x+Math.cos(a)*16,target.y+Math.sin(a)*16),P(target.x+Math.cos(a)*20,target.y+Math.sin(a)*20),blue(.46),.65)}ctx.restore()}
 });ctx.restore();
}
function render(t){if(!scene||!ready)return;ctx.clearRect(0,0,W,H);const p=phase(t);if(displayPhase!==p){stage.dataset.phase=p;displayPhase=p}
 if(p==="brain"){drawBrain(t);return}if(p==="burst"){const f=clamp((t-HOLD)/BURST);drawNetwork(t,smooth(.12,.88,f));drawBurst(t);return}drawNetwork(t,1)}
function syncControls(){motion.textContent=paused?"Play signals ▷":"Pause signals Ⅱ";motion.setAttribute("aria-pressed",String(paused))}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0}
function tick(now){frame=0;if(!ready||paused||!visible||document.hidden)return;if(last)elapsed=seek(elapsed,(now-last)/1000);last=now;render(elapsed);frame=requestAnimationFrame(tick)}
function start(){if(ready&&!paused&&visible&&!document.hidden&&!frame){last=0;frame=requestAnimationFrame(tick)}}
function reveal(){if(ready)return;imageOK=image.complete&&image.naturalWidth>0;ready=true;stage.classList.add("canvas-ready");replay.hidden=false;motion.hidden=false;resize();syncControls();start()}
if(image.complete)reveal();else{image.addEventListener("load",reveal,{once:true});image.addEventListener("error",reveal,{once:true})}
if("ResizeObserver" in window)new ResizeObserver(resize).observe(stage);else window.addEventListener("resize",resize);
if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.20);visible?start():stop()},{threshold:[0,.2]}).observe(stage);
else{visible=true;start()}
document.addEventListener("visibilitychange",()=>{document.hidden?stop():start()});
replay.addEventListener("click",()=>{stop();elapsed=0;paused=false;render(elapsed);syncControls();start()});
motion.addEventListener("click",()=>{paused=!paused;syncControls();paused?stop():start()});
reduced.addEventListener?.("change",e=>{if(e.matches){stop();paused=true;elapsed=END+1;render(elapsed);syncControls()}});
})();
