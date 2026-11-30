(() => {
 'use strict';
 const body=document.body,chapters=[...document.querySelectorAll('[data-chapter]')],stages=chapters.map(el=>el.querySelector('.chapter-stage'));
 const controls=document.querySelector('.story-controls'),jumps=[...document.querySelectorAll('[data-jump]')];
 const toggle=document.getElementById('animation-toggle'),motionMedia=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.getElementById('scene-film'),ctx=canvas.getContext('2d',{alpha:true}),visual=document.getElementById('fresh-visual');
 const layers=[...document.querySelectorAll('.assembly-layer')],cubes=[...document.querySelectorAll('.service-cube')],paths=[...document.querySelectorAll('.connection-map path')];
 const rows=[...document.querySelectorAll('.test-row')],windows=[...document.querySelectorAll('.result-window')],tokens=[...document.querySelectorAll('.input-token')];
 const meters=[...document.querySelectorAll('.chapter-track i')],statuses=[...document.querySelectorAll('.chapter-status')];
 const state=chapters.map(()=>({target:0,p:0,visible:false}));
 let reduced=motionMedia.matches,paused=reduced,ready=false,image=null,frame=-1,raf=0,last=0,idle=0,active=0;
 const size=innerWidth<=700?400:640;let states=[];
 const clamp=v=>Math.max(0,Math.min(1,v));
 function measure(){
   const h=innerHeight;
   chapters.forEach((el,i)=>{const r=el.getBoundingClientRect();state[i].target=reduced?(i===2?1:.8):clamp(-r.top/Math.max(1,el.offsetHeight-stages[i].offsetHeight));state[i].visible=r.top<h&&r.bottom>0;});
   const next=chapters.findIndex(el=>{const r=el.getBoundingClientRect();return r.top<=h*.45&&r.bottom>h*.45;});
   if(next>=0)active=next;
   controls.classList.toggle('away',chapters[3].getBoundingClientRect().bottom<h*.25);
   jumps.forEach((el,i)=>{if(i===active)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});
   wake();
 }
 function draw(index){if(!ready||index===frame||!ctx)return;frame=index;ctx.clearRect(0,0,size,size);ctx.drawImage(image,(index%10)*size,Math.floor(index/10)*size,size,size,0,0,size,size);body.classList.add('film-ready');}
 function render(time){
   raf=0;if(document.hidden)return;
   const dt=Math.min(50,time-last||16);last=time;if(!paused)idle+=dt;
   const mobile=innerWidth<=700;
   let settling=false;
   state.forEach((s,i)=>{
     s.p+=(s.target-s.p)*(1-Math.exp(-dt/90));if(Math.abs(s.p-s.target)<.0002)s.p=s.target;else settling=true;
     if(!s.visible)return;
     const p=s.p;meters[i].style.transform=`scaleX(${p})`;
     if(i===0){
       const drift=paused||reduced?0:(1-Math.min(1,p*8))*(1-Math.cos(idle/1500))*1.5;
       draw(Math.min(59,Math.round(p*59+drift)));
       visual.style.transform=`translate(${Math.sin(p*Math.PI*2)*3}%,${-Math.sin(p*Math.PI)*2}%) rotate(${Math.sin(p*Math.PI*2)*3}deg)`;
       tokens.forEach((el,j)=>{const t=clamp((p-.15-j*.08)*2);el.style.transform=`translate(${[35,-25,20][j]*t}px,${[55,50,-45][j]*t}px) scale(${1-t*.32})`;el.style.opacity=1-t*.8;});
       statuses[i].textContent=p<.3?'ЗАДАЧА → КОНТЕКСТ':p<.75?'РАЗБИРАЕМ ВНУТРИ':'ПЕРЕХОДИМ К СБОРКЕ';
     }
     if(i===1){
       const t=clamp(p*1.35),spread=1-t,unit=mobile?.6:1;
       layers.forEach((el,j)=>{const y=([90,0,-90][j]*spread+[20,0,-20][j]*t)*unit;const x=[-75,70,-30][j]*spread*unit;el.style.transform=`translate(${x}px,${y}px) rotateX(${48+t*10}deg) rotateZ(${-28+[15,-12,8][j]*spread}deg) scale(${.92+t*.08})`;});
       cubes.forEach((el,j)=>{const side=j%2===0?-1:1;el.style.transform=`translate(${side*(1-t)*45*unit}px,${Math.sin(p*Math.PI)*(j<2?-25:25)*unit}px) rotate(${side*(12-t*7)}deg)`;});
       paths.forEach((el,j)=>el.style.strokeDashoffset=1000*(1-clamp((p-.08-j*.12)*1.8)));
       document.querySelector('.assembly-caption').style.opacity=clamp((p-.65)*4);
       statuses[i].textContent=p<.35?'ДАННЫЕ И СЕРВИСЫ':p<.75?'СОЕДИНЯЕМ СЛОИ':'СИСТЕМА СОБРАНА';
     }
     if(i===2){
       const done=p<.28?0:p<.65?1:p<.86?2:3;
       rows.forEach((el,j)=>{const enter=clamp((p-j*.12)*3);el.style.transform=`translateX(${(1-enter)*30}px)`;el.style.opacity=.45+enter*.55;el.classList.toggle('done',j<done);el.classList.toggle('checking',j===1&&p>.3&&p<.65);el.lastElementChild.textContent=j<done?'✓':j===1&&p>.3&&p<.65?'!':'•';});
       document.getElementById('test-count').textContent=`${done} / 3`;
       document.querySelector('.test-window').style.transform=`rotateY(${-15+p*21}deg) rotateX(${9-p*5}deg) rotateZ(${-6+p*9}deg)`;
       document.querySelector('.test-progress i').style.transform=`scaleX(${p})`;
       document.querySelector('.scan-light').style.transform=`translateY(${p*210}%)`;
       document.querySelector('.scan-light').style.opacity=p>.9?0:.7;
       const alert=clamp((p-.22)*8)*clamp((.7-p)*8);
       document.querySelector('.test-alert').style.opacity=alert;
       document.querySelector('.test-alert').style.transform=`translateY(${(1-alert)*35}px)`;
       const success=clamp((p-.76)*5);
       document.querySelector('.test-success').style.opacity=success;
       document.querySelector('.test-success').style.transform=`translateY(${(1-success)*40}px) scale(${.8+success*.2})`;
       statuses[i].textContent=p<.3?'ПРОГОН СЦЕНАРИЯ':p<.65?'НАШЛИ → ИСПРАВИЛИ':p<.86?'ПОВТОРНАЯ ПРОВЕРКА':'ГОТОВО К ЗАПУСКУ';
     }
     if(i===3){
       const fan=clamp(p*1.4),unit=mobile?.46:1,highlight=Math.min(2,Math.floor(p*3));
       windows.forEach((el,j)=>{const x=(j-1)*225*fan*unit,y=(j===1?-25:35)*fan*unit+(j-highlight)*-12*(1-fan);const rot=(j-1)*(7*fan+2);const scale=1-.45*fan;el.style.transform=`translate(${x}px,${y}px) rotate(${rot}deg) scale(${scale})`;el.style.zIndex=String(j===highlight?6:3-j);});
       statuses[i].textContent=p<.4?'ОТ ИДЕИ К ПРОДУКТУ':p<.8?'ПОПРОБУЙТЕ В ДЕЛЕ':'СЛЕДУЮЩАЯ ИДЕЯ — ВАША';
     }
   });
   if((!paused&&state.some(s=>s.visible))||settling)raf=requestAnimationFrame(render);
 }
 function wake(){if(!raf&&!document.hidden){last=0;raf=requestAnimationFrame(render);}}
 function loadSequence(){if(image||ready||!ctx)return;image=new Image();image.decoding='async';image.onload=async()=>{try{await image.decode();}catch{}canvas.width=canvas.height=size;ready=true;wake();};image.onerror=()=>{image=null;};image.src=`./images/fresh/sequence-${size===400?'mobile':'desktop'}.webp`;}
 function applyMotion(){body.classList.toggle('motion-paused',paused);body.classList.toggle('reduced',reduced);toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Включить движение':'Пауза движения';measure();}
 toggle.addEventListener('click',()=>{if(reduced){reduced=false;paused=false;body.classList.add('motion-opt-in');loadSequence();}else paused=!paused;applyMotion();});
 motionMedia.addEventListener('change',e=>{reduced=e.matches;paused=reduced;body.classList.remove('motion-opt-in');applyMotion();if(!reduced)loadSequence();});
 function reveal(hash){let node;try{node=document.querySelector(hash);}catch{return;}if(!node)return;for(let el=node;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;return node;}
 document.addEventListener('click',event=>{const a=event.target.closest('a[href^="#"]');if(a)reveal(a.getAttribute('href'));},true);
 addEventListener('hashchange',()=>{if(location.hash)reveal(location.hash);});
 if(location.hash){const node=reveal(location.hash);if(node)requestAnimationFrame(()=>node.scrollIntoView());}
 addEventListener('scroll',measure,{passive:true});addEventListener('resize',measure,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)measure();});
 applyMotion();if(!reduced)loadSequence();
 window.__freshInfo=()=>({chapter:active,progress:state.map(s=>+s.p.toFixed(3)),frame,ready,paused,reduced,frameSize:size,webglRequired:false,chapters:chapters.length});
})();
