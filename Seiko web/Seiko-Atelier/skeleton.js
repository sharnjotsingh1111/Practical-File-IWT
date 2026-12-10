const TAU=Math.PI*2;
function circle(c,x,y,r,fill,stroke,width=1){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function gradient(c,x,y,r,stops){let g=c.createLinearGradient(x-r,y-r,x+r,y+r);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
const gold=['#594022','#efd092','#97642b','#f6d9a0','#594126'],steel=['#333537','#e3ded0','#676967','#c7c3b5','#464745'];
function hands(c,time,size=1){let sec=time.s+time.ms/1000,min=time.m+sec/60,h=time.h+min/60;c.save();c.scale(size,size);function hand(angle,len,w,colors){c.save();c.rotate(angle);c.shadowColor='#000a';c.shadowBlur=4;c.shadowOffsetY=2;c.beginPath();c.moveTo(0,-len);c.lineTo(w,-len*.61);c.lineTo(w*.58,12);c.lineTo(-w*.58,12);c.lineTo(-w,-len*.61);c.closePath();c.fillStyle=gradient(c,0,0,w,colors);c.fill();c.shadowBlur=0;c.shadowOffsetY=0;c.strokeStyle='#523b24';c.lineWidth=1.3;c.stroke();c.restore()}
hand(h*TAU/12,109,7,gold);hand(min*TAU/60,158,5,gold);c.rotate(sec*TAU/60);c.fillStyle='#ecc178';c.fillRect(-1.5,-173,3,207);circle(c,0,0,7,'#e9ca89','#513c28',2);c.restore()}
function piece(parent,w,h,transform,style,cls=''){const e=document.createElement('div');e.className='piece '+cls;e.style.cssText='width:'+w+'px;height:'+h+'px;margin-left:'+(-w/2)+'px;margin-top:'+(-h/2)+'px;transform:'+transform+';'+style;parent.append(e);return e}
function watch(stage,silver){let group=document.createElement('div');group.className='assembly';stage.append(group);const n=64,r=150;
for(let i=0;i<n;i++){let a=i*TAU/n,y=-Math.cos(a)*202,z=-92+Math.sin(a)*91,dy=Math.sin(a)*202,dz=Math.cos(a)*91,rad=Math.atan2(dz,dy),len=Math.hypot(dy,dz)*TAU/n+1.5,lum=.48+.5*(1+Math.sin(a+.2))/2;let belt=piece(group,74,len,'translate3d(0,'+y+'px,'+z+'px) rotateX('+rad+'rad)','background:linear-gradient(90deg,#130d08,#ffffff15 14%,transparent 48%,#06040366),url(leather.webp) center/78px 48px;border-left:3px double #806044;border-right:3px double #806044;filter:brightness('+lum+');backface-visibility:visible','link')}
for(let side of [-1,1])for(let end of [-1,1])piece(group,18,56,'translate3d('+side*46+'px,'+end*146+'px,0) rotateZ('+(-side*end*12)+'deg)','border-radius:5px;background:linear-gradient(90deg,'+(silver?steel:gold).join(',')+');backface-visibility:visible','lug');
for(let i=0;i<n;i++){let a=i*360/n;piece(group,Math.PI*2*r/n+1,34,'rotateZ('+a+'deg) translateY(-'+r+'px) rotateX(90deg)','background:linear-gradient(to bottom,'+(silver?steel:gold).join(',')+');backface-visibility:visible','casewall')}
let face=piece(group,300,300,'translateZ(17px)','background:'+(silver?'#c7c6bd':'#b99b6b url(dial.webp) center/cover'),'disc'),back=piece(group,300,300,'translateZ(-17px) rotateY(180deg)','background:#ada593;border:6px double #ac9875','disc');
piece(group,23,39,'translate3d(156px,0,0)','background:repeating-linear-gradient(0deg,#6d5940 0px,#dfcfae 2px,#5b4b39 4px);border-radius:5px;backface-visibility:visible');
function canvas(e){const a=document.createElement('canvas');a.className='faceCanvas';a.width=a.height=480;e.append(a);return a.getContext('2d')}return {group,front:canvas(face),back:canvas(back),silver}}
const hero=watch($('heroSpace'),false);
hero.back.canvas.parentNode.style.backgroundImage='url(macro.webp)';
function paint(c,fn){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.setTransform(1,0,0,1,c.canvas.width/2,c.canvas.height/2);fn(c)}
let rx=-3,ry=-8,active=false,start=null;const scene=$('showcase');
function setRotation(on){active=on;scene.classList.toggle('rotating',on);$('rotateText').textContent=on?'Reset view':'Drag to rotate';if(!on){rx=-3;ry=-8}rotateModel()}
function rotateModel(){hero.group.style.transform='rotateX('+rx+'deg) rotateY('+ry+'deg) rotateZ(16deg)'}
$('rotate').onclick=()=>setRotation(!active);scene.onpointerdown=e=>{start=[e.clientX,e.clientY,rx,ry];scene.setPointerCapture(e.pointerId)};scene.onpointermove=e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];if(Math.hypot(dx,dy)<4&&!active)return;setRotation(true);rx=start[2]-dy*.5;ry=start[3]+dx*.5;rotateModel()};scene.onpointerup=scene.onpointercancel=()=>start=null;scene.onkeydown=e=>{if(e.key==='Home'){setRotation(false);return}if(!e.key.startsWith('Arrow'))return;e.preventDefault();setRotation(true);ry+=(e.key==='ArrowRight'?12:e.key==='ArrowLeft'?-12:0);rx+=(e.key==='ArrowUp'?12:e.key==='ArrowDown'?-12:0);rotateModel()};

const pc=$('photoHands').getContext('2d');pc.canvas.width=pc.canvas.height=920;
let zone,visible=false,previous=0,lastSecond=-1,worldParts;
function zoneChange(){zone=new Intl.DateTimeFormat('en-GB',{timeZone:$('city').value||undefined,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});lastSecond=-1}
$('city').onchange=zoneChange;zoneChange();
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe($('world'));
function worldClock(t){requestAnimationFrame(worldClock);if(!visible||t-previous<50)return;previous=t;const date=new Date();
if(date.getSeconds()!==lastSecond){lastSecond=date.getSeconds();const value=zone.format(date);$('worldTime').textContent=value;worldParts=value.split(':').map(Number)}
const [h,m,s]=worldParts,time={h,m,s,ms:date.getMilliseconds()};
if(active)paint(hero.front,c=>hands(c,time));else{pc.setTransform(1,0,0,1,0,0);pc.clearRect(0,0,920,920);pc.translate(454,430);pc.rotate(.28);hands(pc,time,1.47)}}
requestAnimationFrame(worldClock);
