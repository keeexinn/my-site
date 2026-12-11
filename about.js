(()=>{
const section=document.querySelector('#about'),badge=section.querySelector('.badge-drag');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let hoverX=0;
let x=0,y=0,vx=0,vy=0,dragging=false,pointer=null,lastX=0,lastY=0,lastTime=0,raf=0,lastFrame=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const limit=()=>Math.min(90,section.clientWidth*.07);
function paint(){badge.style.transform=`translate(${x}px,${y}px) rotate(${clamp(x*.085,-9,9)}deg)`}
function tick(now){const dt=Math.min((now-lastFrame)/16.667||1,2);lastFrame=now;vx=(vx-(x-hoverX)*.025*dt)*Math.pow(.87,dt);vy=(vy-y*.035*dt)*Math.pow(.84,dt);x=clamp(x+vx*dt,-limit(),limit());y=clamp(y+vy*dt,-20,28);paint();if(Math.abs(x-hoverX)+Math.abs(y)+Math.abs(vx)+Math.abs(vy)>.06)raf=requestAnimationFrame(tick);else{x=hoverX;y=vx=vy=0;raf=0;paint()}}
function settle(){cancelAnimationFrame(raf);if(reduced){x=y=vx=vy=0;paint();return}lastFrame=performance.now();raf=requestAnimationFrame(tick)}
badge.addEventListener('pointerdown',e=>{if(e.button!==0)return;cancelAnimationFrame(raf);hoverX=0;dragging=true;pointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;lastTime=e.timeStamp;vx=vy=0;badge.setPointerCapture(pointer);badge.classList.add('dragging')});
badge.addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==pointer)return;const dx=e.clientX-lastX,dy=e.clientY-lastY,dt=Math.max(8,e.timeStamp-lastTime);x=clamp(x+dx,-limit(),limit());y=clamp(y+dy*.3,-20,28);vx=clamp(dx/dt*16.667,-12,12);vy=clamp(dy/dt*5,-5,5);lastX=e.clientX;lastY=e.clientY;lastTime=e.timeStamp;paint()});
function end(e){if(!dragging||e.pointerId!==pointer)return;dragging=false;badge.classList.remove('dragging');if(e.type==='pointercancel')vx=vy=0;if(badge.hasPointerCapture(pointer))badge.releasePointerCapture(pointer);pointer=null;settle()}
badge.addEventListener('pointerup',end);badge.addEventListener('pointercancel',end);badge.addEventListener('lostpointercapture',e=>{if(dragging)end(e)});
badge.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','Escape','Enter',' '].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft'||e.key==='ArrowRight'){cancelAnimationFrame(raf);x=clamp(x+(e.key==='ArrowLeft'?-22:22),-limit(),limit());vx=0;paint();settle()}else{x=y=vx=vy=0;paint()}}});
addEventListener('resize',()=>{x=clamp(x,-limit(),limit());paint()});
section.addEventListener('pointermove',e=>{if(reduced||dragging||e.pointerType==='touch')return;const r=section.querySelector('.badge-stage').getBoundingClientRect();const dx=e.clientX-(r.left+r.width/2);const outsideX=Math.max(0,Math.abs(dx)-r.width/2),outsideY=Math.max(r.top-e.clientY,0,e.clientY-r.bottom);const proximity=Math.max(0,1-Math.hypot(outsideX,outsideY)/100);const next=clamp(dx/(r.width/2),-1,1)*12*proximity;if(Math.abs(next-hoverX)>.1){hoverX=next;if(!raf)settle()}});
section.addEventListener('pointerleave',()=>{hoverX=0;if(!dragging&&!reduced)settle()});
let arrivalPlayed=false;
const entry=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting&&e.intersectionRatio>=.22&&!arrivalPlayed){arrivalPlayed=true;section.classList.add('entered');if(!reduced&&!dragging){cancelAnimationFrame(raf);x=-48;y=-10;vx=5;vy=2;paint();settle()}}else if(!e.isIntersecting){arrivalPlayed=false;section.classList.remove('entered')}}},{threshold:[0,.22]});entry.observe(section);
})();
