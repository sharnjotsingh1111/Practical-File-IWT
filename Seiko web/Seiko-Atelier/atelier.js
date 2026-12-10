const $=id=>document.getElementById(id),clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v)),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const q=selector=>document.querySelector(selector),qa=selector=>[...document.querySelectorAll(selector)],asset=(w,n=0)=>'collection/'+w.ref+(n?'-'+n:'')+'.webp';
const photo=$('catalogPhoto'),collection=$('collection'),gallery=q('.gallery-sticky'),movement=$('movement'),macro=$('macro'),viewer=$('viewer'),indexDialog=$('indexDialog');
let current=-1,angle=0,lastPart=-1,frameId=0,plateAngle=-1;
function colors(el,w){el.style.setProperty('--glow',w.glow);el.style.setProperty('--base',w.base)}
function goToWatch(i){i=clamp(i,0,watches.length-1);const start=collection.offsetTop-q('header').offsetHeight,travel=collection.offsetHeight-gallery.offsetHeight;scrollTo({top:start+travel*(i+.32)/watches.length,behavior:'instant'});drawScroll()}
function btn(label,fn){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;return b}
watches.forEach((w,i)=>{
 const bar=btn('Jump to '+w.name,()=>goToWatch(i));$('rail').append(bar);
 const chip=btn(w.name,()=>goToWatch(i));chip.style.setProperty('--c',w.glow);q('.swatches').append(chip);
 const card=btn(w.name+' '+w.ref,()=>{indexDialog.close();goToWatch(i)});colors(card,w);
 const img=new Image();img.src=asset(w);img.alt='';img.loading='lazy';const label=document.createElement('span'),ref=document.createElement('small');label.textContent=w.name;ref.textContent=w.ref;card.append(img,label,ref);$('indexGrid').append(card);
});
function updateWatch(i){if(i===current)return;
 if(current>=0&&!reduce){const old=document.createElement('div');old.className='color-dissolve';const previous=watches[current];old.style.background='radial-gradient(ellipse at 73% 44%,'+previous.glow+','+previous.base+' 64%)';gallery.prepend(old);old.animate([{opacity:1},{opacity:0}],{duration:620,fill:'forwards'}).finished.then(()=>old.remove())}
 current=i;plateAngle=-1;const w=watches[i];colors(gallery,w);$('family').textContent=w.family+' / '+w.ref;$('model').textContent=w.name;$('story').textContent=w.story;$('cal').textContent=w.caliber;$('reserve').textContent='≈ '+w.reserve+' hours';photo.src=asset(w);photo.alt=w.name+' '+w.ref+' front view';$('modelNumber').textContent=String(i+1).padStart(2,'0')+' / 10';[...$('rail').children].forEach((e,k)=>e.setAttribute('aria-current',k===i));$('prev').disabled=i===0;$('next').disabled=i===9;if(!reduce&&gallery.getBoundingClientRect().bottom>0){q('.g-copy').animate([{opacity:.25,transform:'translateY(13px)'},{opacity:1,transform:'none'}],{duration:390});photo.animate([{opacity:.25},{opacity:1}],{duration:340})}}
$('prev').onclick=()=>goToWatch(current-1);$('next').onclick=()=>goToWatch(current+1);
qa('.indexopen').forEach(b=>b.onclick=()=>indexDialog.showModal());qa('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());qa('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
function setAngle(n){angle=n;const w=watches[current];$('viewPic').src=asset(w,n);$('viewPic').alt=w.name+' '+w.angles[n];[...$('angles').children].forEach((e,k)=>e.setAttribute('aria-pressed',k===n))}
$('inspect').onclick=()=>{const w=watches[current];colors(viewer,w);$('viewRef').textContent=w.ref+'J1';$('viewName').textContent=w.name;$('official').href='https://www.seikowatches.com/'+w.region+'/products/'+w.line+'/'+w.ref.toLowerCase()+'j1';$('angles').replaceChildren();w.angles.forEach((name,i)=>{const b=btn(name,()=>setAngle(i));b.textContent=name;$('angles').append(b)});setAngle(0);viewer.showModal()};
let drag=null;const inspectPic=q('.inspectPic');inspectPic.onpointerdown=e=>{drag=[e.clientX,e.clientY];inspectPic.setPointerCapture(e.pointerId)};inspectPic.onpointermove=e=>{if(drag&&!reduce)$('viewPic').style.transform='rotateY('+clamp((e.clientX-drag[0])*.18,-20,20)+'deg) rotateX('+clamp((drag[1]-e.clientY)*.13,-12,12)+'deg)'};inspectPic.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag[0])>35){let total=watches[current].angles.length;setAngle((angle+(e.clientX>drag[0]?1:-1)+total)%total)}drag=null;$('viewPic').style.transform=''};inspectPic.onpointercancel=()=>{drag=null;$('viewPic').style.transform=''};
const details=[
 ['Mainspring barrel','A tightly coiled spring stores energy inside the barrel. As it unwinds, the toothed rim drives the first wheel.',68,28],
 ['The going train','Interlocking teeth transmit the barrel’s slow rotation across the movement, changing speed from one wheel to the next.',50,48],
 ['Balance wheel','The balance wheel swings back and forth against its hairspring. The escapement releases the train one step at a time.',30,69]
];
function setPart(i){const [name,note,x,y]=details[i];$('partName').textContent=name;$('partNote').textContent=note;qa('.parts button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));q('.macro-plate').style.transformOrigin=x+'% '+y+'%';if(!reduce)q('.macro-plate').style.transform='scale('+(i===0?1.12:i===1?1.3:1.52)+')'}
qa('.parts button').forEach((b,i)=>b.onclick=()=>setPart(i));setPart(0);
function drawScroll(){frameId=0;const hdr=q('header').offsetHeight,r=collection.getBoundingClientRect(),p=clamp((hdr-r.top)/(r.height-gallery.offsetHeight))*10,i=Math.min(9,Math.floor(p));if(!viewer.open)updateWatch(i);
 const w=watches[current],phase=clamp(p-i),turn=reduce||phase<.64?0:Math.min(w.angles.length-1,1+Math.floor((phase-.64)*5.5));
 if(turn!==plateAngle&&!viewer.open){plateAngle=turn;photo.src=asset(w,turn);photo.alt=w.name+' — '+w.angles[turn];if(!reduce)photo.animate([{opacity:.3},{opacity:1}],{duration:370})}
 
 if(!reduce){if(r.top<innerHeight&&r.bottom>hdr){const phase=p-i;photo.style.transform='rotateZ('+(-7+phase*12)+'deg) rotateY('+(-7+phase*14)+'deg) scale('+(.91+phase*.14)+')'}if(scrollY<innerHeight)q('.landscape').style.transform='translateY('+scrollY*.18+'px) scale('+(1.01+scrollY/innerHeight*.09)+')'}
 const m=movement.getBoundingClientRect(),mp=clamp((hdr-m.top)/(movement.offsetHeight-q('.mechanics').offsetHeight)),part=Math.min(2,Math.floor(mp*3));if(part!==lastPart){setPart(part);lastPart=part}
}
function schedule(){if(!frameId)frameId=requestAnimationFrame(drawScroll)}window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);drawScroll();
let synth,clockLoop,beat=0;const audioButton=$('audio');
function playTick(){if(!synth||synth.ctx.state!=='running'||document.hidden)return;const {ctx,noise,output}=synth,now=ctx.currentTime,odd=beat++%2;
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();source.buffer=noise;filter.type='bandpass';filter.frequency.value=odd?3100:2250;filter.Q.value=1.9;env.gain.setValueAtTime(.28,now);env.gain.exponentialRampToValueAtTime(.001,now+.032);source.connect(filter).connect(env).connect(output);source.start(now);source.stop(now+.034);
 [odd?1480:1270,odd?3050:2690].forEach((pitch,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(pitch,now);g.gain.setValueAtTime(i?.012:.035,now);g.gain.exponentialRampToValueAtTime(.0001,now+.055);o.connect(g).connect(output);o.start(now);o.stop(now+.06)})}
audioButton.onclick=async()=>{if(!synth){const ctx=new AudioContext(),noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.05),ctx.sampleRate),d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const output=ctx.createGain(),echo=ctx.createDelay(.15),feedback=ctx.createGain();output.gain.value=.5;echo.delayTime.value=.046;feedback.gain.value=.12;output.connect(ctx.destination);output.connect(echo).connect(feedback).connect(ctx.destination);synth={ctx,noise,output}}
 const on=audioButton.getAttribute('aria-pressed')!=='true';clearInterval(clockLoop);if(on){await synth.ctx.resume();playTick();clockLoop=setInterval(playTick,250)}else await synth.ctx.suspend();audioButton.setAttribute('aria-pressed',on);audioButton.setAttribute('aria-label',on?'Turn sound off':'Turn sound on');audioButton.querySelector('span').textContent=on?'Sound on':'Sound off'};
$('heroInspect').onclick=()=>{updateWatch(0);$('inspect').click()};
const livePhoto=$('livePhoto'),lc=livePhoto.getContext('2d'),clean=new Image();clean.src='alpinist-live.webp';
function localDial(){
 const now=new Date(),text=[now.getHours(),now.getMinutes(),now.getSeconds()].map(v=>String(v).padStart(2,'0')).join(':');$('localTime').textContent=text;
 const live=current===0&&plateAngle===0&&clean.complete&&clean.naturalWidth;livePhoto.hidden=!live;photo.style.visibility=live?'hidden':'visible';if(!live)return;
 livePhoto.style.transform=photo.style.transform;lc.setTransform(1,0,0,1,0,0);lc.clearRect(0,0,604,1102);lc.drawImage(clean,0,0);lc.setTransform(2,0,0,2,277.5,544);const seconds=now.getSeconds()+now.getMilliseconds()/1000,minutes=now.getMinutes()+seconds/60;
 function needle(turn,len,width,tail,lume){lc.save();lc.rotate(turn*Math.PI*2);lc.beginPath();lc.moveTo(0,-len);lc.lineTo(width,-len*.8);lc.lineTo(width*.6,tail);lc.lineTo(-width*.6,tail);lc.lineTo(-width,-len*.8);lc.closePath();lc.fillStyle='#e6c97e';lc.strokeStyle='#7a5e30';lc.lineWidth=.65;lc.fill();lc.stroke();if(lume){lc.fillStyle='#ecedcf';lc.fillRect(-width*.46,-len*.82,width*.92,len*.52)}lc.restore()}
 needle((now.getHours()+minutes/60)/12,60,4.2,5,true);needle(minutes/60,85,2.8,7,true);needle(seconds/60,90,1,19,false);lc.beginPath();lc.arc(0,0,3.4,0,Math.PI*2);lc.fillStyle='#e7c679';lc.fill();
}
setInterval(localDial,160);localDial();
