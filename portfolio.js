(() => {
 const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,loader=$('#loader');let intro,failSafe,syncDock=null;
 const navEntry=typeof performance!=='undefined'&&performance.getEntriesByType?performance.getEntriesByType('navigation')[0]:null;
 const isBackNav=navEntry&&navEntry.type==='back_forward';
 const finePointer=matchMedia('(hover:hover) and (pointer:fine)').matches;

 /* Keep black-and-gold static icons for Google Search while restoring previous transparent icon in browser tabs */
 try{
  const cssLink=$('link[rel="stylesheet"][href*="portfolio.css"]');
  if(cssLink){
   $$('link[rel="icon"]').forEach(el=>el.remove());
   [['48x48','assets/favicon-tab-48.png?v=1'],['192x192','assets/favicon-tab-192.png?v=1']].forEach(([sz,relPath])=>{
    const l=document.createElement('link');
    l.rel='icon';l.type='image/png';l.sizes=sz;
    l.href=new URL(relPath,cssLink.href).href;
    document.head.appendChild(l);
   });
  }
 }catch{}

 function removeTransitionOverlays(){$$('.gallery-transition').forEach(el=>el.remove());}
 function finishIntro(){
  document.documentElement.classList.remove('intro-pending');
  clearTimeout(failSafe);
  if(intro){intro.kill();intro=null;}
  if(loader){
   if(window.gsap)gsap.killTweensOf(loader);
   loader.style.clipPath='';
   loader.classList.remove('active');
   loader.setAttribute('aria-hidden','true');
  }
  document.body.classList.remove('loading');
  if(loader&&loader.contains(document.activeElement))$('.brand')?.focus();
 }
 function resetPageState(){
  removeTransitionOverlays();
  document.documentElement.classList.remove('gallery-arrival','intro-pending');
  finishIntro();
  const main=$('main');
  if(main){if(window.gsap)gsap.killTweensOf(main);main.style.opacity='';main.style.transform='';}
  $$('.reveal-ready,.curtain-ready').forEach(el=>el.classList.add('is-visible'));
 }
 function runIntro(){
  if(!loader||reduce||!window.gsap||isBackNav||location.hash){finishIntro();return;}
  loader.classList.add('active');
  loader.removeAttribute('aria-hidden');
  document.body.classList.add('loading');
  gsap.set(loader,{clipPath:'inset(0% 0% 0% 0%)'});
  gsap.set('.piece',{opacity:0});
  gsap.set('.logo-build',{opacity:1,y:0});
  gsap.set('.load-rule>span',{width:'0%'});
  intro=gsap.timeline({onComplete:finishIntro});
  intro.fromTo('.piece-1',{y:28,opacity:0},{y:0,opacity:1,duration:.6,ease:'expo.out'},.25)
   .fromTo('.piece-2',{y:-28,opacity:0},{y:0,opacity:1,duration:.6,ease:'expo.out'},.5)
   .fromTo('.piece-3',{x:-35,opacity:0},{x:0,opacity:1,duration:.6,ease:'expo.out'},.8)
   .fromTo('.piece-4',{x:35,opacity:0},{x:0,opacity:1,duration:.6,ease:'expo.out'},1)
   .fromTo('.piece-5',{y:18,opacity:0},{y:0,opacity:1,duration:.6,ease:'expo.out'},1.3)
   .fromTo('.piece-6',{y:12,opacity:0},{y:0,opacity:1,duration:.5,ease:'expo.out'},1.6)
   .to('.load-rule>span',{width:'100%',duration:2.1,ease:'power2.inOut'},0)
   .to('.logo-build',{opacity:0,y:-12,duration:.4},2.35)
   .to(loader,{clipPath:'inset(0% 0% 100% 0%)',duration:.8,ease:'expo.inOut'},2.6);
  failSafe=setTimeout(finishIntro,6000);
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')finishIntro();});
 let seen=false;
 try{seen=sessionStorage.getItem('hn-intro-seen')==='1';sessionStorage.setItem('hn-intro-seen','1');}catch{}
 if(loader&&!seen&&!isBackNav&&!location.hash)runIntro();else finishIntro();

 /* Shiny cursor spotlight & top scroll meter (no grain overlay) */
 let prog=$('.scroll-progress');
 if(!prog){
  prog=document.createElement('div');prog.className='scroll-progress';prog.setAttribute('aria-hidden','true');
  document.body.prepend(prog);
  if(finePointer&&!reduce){
   const aura=document.createElement('div');aura.className='ambient-aura';aura.setAttribute('aria-hidden','true');
   prog.after(aura);
  }
 }

 /* Weighted smooth wheel scroll on desktop */
 if(finePointer&&!reduce){
  let targetY=scrollY,currentY=scrollY,wheelRaf=0,wheelActive=false;
  function maxScroll(){return Math.max(0,document.documentElement.scrollHeight-innerHeight);}
  function stepWheel(){
   const diff=targetY-currentY;
   if(Math.abs(diff)<0.4){
    currentY=targetY;
    window.scrollTo(0,currentY);
    wheelActive=false;wheelRaf=0;
    return;
   }
   currentY+=diff*0.12;
   window.scrollTo(0,currentY);
   wheelRaf=requestAnimationFrame(stepWheel);
  }
  window.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||document.querySelector('dialog[open]')||document.body.classList.contains('loading'))return;
   e.preventDefault();
   if(!wheelActive){currentY=scrollY;targetY=scrollY;wheelActive=true;}
   targetY=Math.max(0,Math.min(maxScroll(),targetY+e.deltaY));
   if(!wheelRaf)wheelRaf=requestAnimationFrame(stepWheel);
  },{passive:false});
  window.addEventListener('scroll',()=>{if(!wheelActive){currentY=scrollY;targetY=scrollY;}},{passive:true});
  $$('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
   if(wheelRaf){cancelAnimationFrame(wheelRaf);wheelRaf=0;}
   wheelActive=false;
  }));
 }

 /* Scroll progress & hero photo scroll parallax */
 let scrollTick=false;
 const heroImg=$('.hero-image'),heroCopy=$('.hero-copy');
 function updateScroll(){
  scrollTick=false;
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const ratio=Math.min(1,Math.max(0,scrollY/max));
  if(prog)prog.style.transform=`scaleX(${ratio.toFixed(4)})`;
  if(!reduce&&scrollY<innerHeight*1.25){
   const p=Math.min(1,Math.max(0,scrollY/Math.max(1,innerHeight)));
   if(heroImg)heroImg.style.transform=`scale(${(1.06+p*0.09).toFixed(3)}) translate3d(0,${(scrollY*0.16).toFixed(1)}px,0)`;
   if(heroCopy&&finePointer)heroCopy.style.transform=`translate3d(0,${(scrollY*-0.08).toFixed(1)}px,0)`;
  }
 }
 window.addEventListener('scroll',()=>{if(!scrollTick){scrollTick=true;requestAnimationFrame(updateScroll);}},{passive:true});
 updateScroll();

 /* Contextual cursor + shiny pointer aura + contact spotlight */
 const cursor=$('#cursor'),cursorTag=$('#cursor .cursor-tag');
 if(finePointer&&!reduce){
  document.addEventListener('pointermove',e=>{
   document.body.classList.add('cursor-ready','aura-ready');
   document.documentElement.style.setProperty('--ax',e.clientX+'px');
   document.documentElement.style.setProperty('--ay',e.clientY+'px');
   if(cursor)cursor.style.transform=`translate(${e.clientX-15}px,${e.clientY-15}px)`;
  },{passive:true});
  if(cursor){
   document.addEventListener('pointerover',e=>{
    const t=e.target;
    const interactive=t.closest('a,button,summary,input,textarea,select,.portfolio-photo img,.construction-gallery img');
    cursor.classList.toggle('hover',!!interactive);
    if(cursorTag){
     let tag='';
     if(t.closest('.portal'))tag='EXPLORE';
     else if(t.closest('.portfolio-cover'))tag='VIEW';
     else if(t.closest('.portfolio-photo img,.construction-gallery img'))tag='ZOOM +';
     else if(t.closest('.fixed-call'))tag='CALL';
     cursorTag.textContent=tag;
     cursor.classList.toggle('has-tag',!!tag);
    }
   });
   document.addEventListener('pointerleave',()=>{document.body.classList.remove('cursor-ready','aura-ready');cursor.classList.remove('hover','has-tag');});
  }
  const contactEl=$('#contact');
  if(contactEl){
   contactEl.addEventListener('pointermove',e=>{
    const r=contactEl.getBoundingClientRect();
    contactEl.style.setProperty('--cx',(e.clientX-r.left)+'px');
    contactEl.style.setProperty('--cy',(e.clientY-r.top)+'px');
   },{passive:true});
  }
 }

 /* Hero 3D parallax tilt + subtle living breath on the first photo */
 const heroEl=$('#hero'),heroWrap=$('.hero-image-wrap');
 if(heroEl&&heroWrap&&!reduce){
  if(finePointer){
   heroEl.addEventListener('pointermove',e=>{
    const r=heroEl.getBoundingClientRect();
    const dx=(e.clientX-r.left)/r.width-.5;
    const dy=(e.clientY-r.top)/r.height-.5;
    heroWrap.style.transform=`perspective(1400px) rotateY(${(dx*4.8).toFixed(2)}deg) rotateX(${(-dy*3.6).toFixed(2)}deg) translate3d(${(dx*-12).toFixed(1)}px,${(dy*-10).toFixed(1)}px,0)`;
   },{passive:true});
   heroEl.addEventListener('pointerleave',()=>{heroWrap.style.transform='';});
  }
 }

 /* Menu dialog */
 const menu=$('#site-menu'),toggle=$('.menu-toggle');
 if(menu&&toggle){
  toggle.addEventListener('click',()=>{
   menu.showModal();
   document.body.classList.add('menu-open');
   if(!reduce&&window.gsap)gsap.fromTo('.site-menu nav a',{y:26,opacity:0},{y:0,opacity:1,stagger:.055,duration:.45,ease:'power3.out'});
  });
  function closeMenu(){menu.close();document.body.classList.remove('menu-open');}
  $('.menu-close').addEventListener('click',closeMenu);
  menu.addEventListener('close',()=>document.body.classList.remove('menu-open'));
  menu.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',closeMenu));
 }

 /* Fixed call button visibility & pause offscreen hero shimmer */
 const hero=$('.hero'),call=$('.fixed-call');
 if(hero)new IntersectionObserver(([entry])=>{hero.classList.toggle('is-offscreen',!entry.isIntersecting);if(call)call.hidden=entry.isIntersecting;},{threshold:0}).observe(hero);

 /* Ribbon House walkthrough tabs + swipe */
 const roomIndex=$('.walk-index');
 if(roomIndex){
  const tabs=$$('.walk-tab',roomIndex);
  const scenes=tabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let activeRoom=0;
  function selectRoom(index,reveal){
   if(index===activeRoom&&reveal)return;
   activeRoom=index;
   tabs.forEach((tab,position)=>{
    const selected=position===index;
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex=selected?0:-1;
    scenes[position].hidden=!selected;
   });
   const frame=$('.walk-frame img',scenes[index]);
   frame.loading='eager';
   if(reveal&&!motion.matches){
    frame.getAnimations().forEach(animation=>animation.cancel());
    frame.animate([{clipPath:'inset(0 0 0 9%)',opacity:.55},{clipPath:'inset(0 0 0 0)',opacity:1}],{duration:460,easing:'cubic-bezier(.22,1,.36,1)'});
   }
  }
  roomIndex.setAttribute('role','tablist');
  tabs.forEach((tab,index)=>{
   tab.setAttribute('role','tab');
   scenes[index].setAttribute('role','tabpanel');
   scenes[index].setAttribute('aria-labelledby',tab.id);
   scenes[index].tabIndex=0;
   tab.addEventListener('click',()=>selectRoom(index,true));
   tab.addEventListener('keydown',event=>{
    const destinations={ArrowLeft:(index+tabs.length-1)%tabs.length,ArrowRight:(index+1)%tabs.length,ArrowUp:(index+tabs.length-1)%tabs.length,ArrowDown:(index+1)%tabs.length,Home:0,End:tabs.length-1};
    const destination=destinations[event.key];
    if(!Number.isInteger(destination))return;
    event.preventDefault();
    selectRoom(destination,true);
    tabs[destination].focus();
   });
  });
  const walkScenes=$('.walk-scenes');
  if(walkScenes){
   let dragX=null;
   walkScenes.addEventListener('pointerdown',e=>{if(e.button===0)dragX=e.clientX;},{passive:true});
   walkScenes.addEventListener('pointerup',e=>{
    if(dragX===null)return;
    const dx=e.clientX-dragX;dragX=null;
    if(Math.abs(dx)>44){
     const next=(activeRoom+(dx<0?1:-1)+tabs.length)%tabs.length;
     selectRoom(next,true);
    }
   },{passive:true});
  }
  selectRoom(0,false);
  roomIndex.hidden=false;
 }

 $$('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());

 /* Gallery-arrival entrance */
 if(document.documentElement.classList.contains('gallery-arrival')){
  try{sessionStorage.removeItem('hn-gallery-entry')}catch{}
  document.documentElement.classList.remove('gallery-arrival');
  if(!reduce&&window.gsap&&!isBackNav)gsap.fromTo('main',{opacity:0,y:32},{opacity:1,y:0,duration:.95,ease:'power3.out'});
 }

 /* Floating sectional dock */
 const dock=document.querySelector('.floating-dock');
 if(dock){
  const links=[...dock.querySelectorAll('a')],pill=dock.querySelector('.dock-indicator');
  let activeDockLink=null,dockPad=parseFloat(getComputedStyle(dock).paddingLeft)||7;
  function select(link,force){
   if(!link||(!force&&link===activeDockLink))return;
   activeDockLink=link;
   links.forEach(a=>a.removeAttribute('aria-current'));
   link.setAttribute('aria-current','location');
   pill.style.width=link.offsetWidth+'px';
   pill.style.transform=`translateX(${link.offsetLeft-dockPad}px)`;
  }
  select(links[0],true);
  const sections=links.map(a=>document.getElementById(a.dataset.section)).filter(Boolean);
  const visible=new Set();
  function track(){
   const readingLine=innerHeight*.4;let current=links[0];
   for(const section of sections){
    const r=section.getBoundingClientRect();
    if((visible.has(section)&&r.top<=readingLine&&r.bottom>0)||r.top<=readingLine)current=links.find(a=>a.dataset.section===section.id)||current;
   }
   select(current,false);
  }
  syncDock=()=>track();
  const sectionObserver=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)});track()},{rootMargin:'-10% 0px -50% 0px',threshold:[0,.1,.5,1]});
  sections.forEach(section=>sectionObserver.observe(section));
  links.forEach(a=>a.addEventListener('click',()=>select(a,false)));
  track();
  window.addEventListener('resize',()=>{dockPad=parseFloat(getComputedStyle(dock).paddingLeft)||7;select(activeDockLink||links[0],true);},{passive:true});
  document.fonts.ready.then(()=>{dockPad=parseFloat(getComputedStyle(dock).paddingLeft)||7;select(activeDockLink||links[0],true);});
 }

 /* Magnetic CTA + shiny radial hover on 4 planning cards + 3D portal cards */
 if(!reduce&&finePointer){
  if(window.gsap){
   $$('.magnetic').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.15,y:(e.clientY-r.top-r.height/2)*.2,duration:.4,ease:'power2.out'})});
    el.addEventListener('pointerleave',()=>gsap.to(el,{x:0,y:0,duration:.7,ease:'elastic.out(1,.4)'}));
   });
  }
  $$('.planning-grid article').forEach(card=>{
   card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect();
    card.style.setProperty('--mx',(e.clientX-r.left)+'px');
    card.style.setProperty('--my',(e.clientY-r.top)+'px');
   },{passive:true});
  });
  $$('.portal').forEach(portal=>{
   portal.addEventListener('pointermove',e=>{
    const r=portal.getBoundingClientRect();
    const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
    portal.style.setProperty('--px',(px*100).toFixed(1)+'%');
    portal.style.setProperty('--py',(py*100).toFixed(1)+'%');
    portal.style.transform=`perspective(1200px) rotateY(${((px-.5)*4.6).toFixed(2)}deg) rotateX(${((.5-py)*3.2).toFixed(2)}deg)`;
   },{passive:true});
   portal.addEventListener('pointerleave',()=>{portal.style.transform='';});
  });
 }

 /* Shutter curtain & baseline reveals (progressive, never stuck hidden) */
 const curtainTargets=$$('.portfolio-cover,.portfolio-photo,.walk-frame');
 const revealTargets=$$('.planning-grid article,.studio-main,.portfolio-copy,.next-project');
 if(!reduce&&!isBackNav&&'IntersectionObserver' in window){
  const co=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');co.unobserve(entry.target);}});
  },{threshold:0.08,rootMargin:'0px 0px -20px 0px'});
  curtainTargets.forEach(el=>{
   if(el.getBoundingClientRect().top<innerHeight*0.92)return;
   el.classList.add('curtain-ready');
   co.observe(el);
  });
  revealTargets.forEach((el,i)=>{
   if(el.getBoundingClientRect().top<innerHeight*0.92||el.closest('.planning-grid'))return;
   el.classList.add('reveal-ready');
   el.style.transitionDelay=((i%4)*55)+'ms';
   co.observe(el);
  });
 }

 /* 50+ Sites completed animated counter */
 const statEl=$('.completed-sites strong');
 if(statEl&&!reduce&&!isBackNav&&'IntersectionObserver' in window){
  const targetNum=parseInt(statEl.textContent,10)||50;
  let counted=false;
  const co=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting||counted)return;
   counted=true;co.disconnect();
   const start=performance.now(),dur=1100;
   function step(now){
    const p=Math.min(1,(now-start)/dur);
    const eased=1-Math.pow(1-p,3);
    statEl.textContent=Math.round(eased*targetNum)+'+';
    if(p<1)requestAnimationFrame(step);else statEl.textContent=targetNum+'+';
   }
   requestAnimationFrame(step);
  },{threshold:0.35});
  co.observe(statEl);
 }

 /* Fullscreen exhibition lightbox for project gallery photos */
 const galleryImgs=$$('.portfolio-photo img,.construction-gallery img');
 if(galleryImgs.length){
  const dlg=document.createElement('dialog');
  dlg.className='hn-lightbox';
  dlg.setAttribute('aria-label','Photograph viewer');
  dlg.innerHTML='<div class="lb-bar"><span class="lb-count"></span><button type="button" class="lb-close">Close ×</button></div><div class="lb-stage"><img alt=""></div><div class="lb-foot"><span class="lb-caption"></span><div class="lb-nav"><button type="button" class="lb-btn lb-prev" aria-label="Previous photograph">←</button><button type="button" class="lb-btn lb-next" aria-label="Next photograph">→</button></div></div>';
  document.body.append(dlg);
  const lbImg=$('.lb-stage img',dlg),lbCount=$('.lb-count',dlg),lbCap=$('.lb-caption',dlg);
  let lbIndex=0;
  function showSlide(idx){
   lbIndex=(idx+galleryImgs.length)%galleryImgs.length;
   const srcImg=galleryImgs[lbIndex];
   lbImg.src=srcImg.currentSrc||srcImg.src;
   lbImg.alt=srcImg.alt||'';
   const cap=srcImg.closest('figure')?.querySelector('figcaption')?.textContent||srcImg.alt||'';
   lbCap.textContent=cap;
   lbCount.textContent=String(lbIndex+1).padStart(2,'0')+' / '+String(galleryImgs.length).padStart(2,'0');
  }
  galleryImgs.forEach((img,idx)=>{
   img.tabIndex=0;
   img.addEventListener('click',()=>{showSlide(idx);dlg.showModal();});
   img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showSlide(idx);dlg.showModal();}});
  });
  $('.lb-close',dlg).addEventListener('click',()=>dlg.close());
  $('.lb-prev',dlg).addEventListener('click',()=>showSlide(lbIndex-1));
  $('.lb-next',dlg).addEventListener('click',()=>showSlide(lbIndex+1));
  dlg.addEventListener('click',e=>{if(e.target===dlg||e.target===$('.lb-stage',dlg))dlg.close();});
  dlg.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'){e.preventDefault();showSlide(lbIndex-1);}
   else if(e.key==='ArrowRight'){e.preventDefault();showSlide(lbIndex+1);}
  });
 }

 /* Back/Forward bfcache safety */
 window.addEventListener('pagehide',resetPageState);
 window.addEventListener('pageshow',e=>{
  removeTransitionOverlays();
  if(e.persisted||isBackNav){
   resetPageState();
   if(syncDock)requestAnimationFrame(syncDock);
  }
 });

 /* Spatial portal page transition */
 $$('.portal').forEach(link=>link.addEventListener('click',e=>{
  if(reduce||!window.gsap||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  resetPageState();
  const photo=link.querySelector('img'),r=photo.getBoundingClientRect(),overlay=document.createElement('div');
  overlay.className='gallery-transition';overlay.setAttribute('aria-hidden','true');
  const image=photo.cloneNode();image.removeAttribute('loading');overlay.append(image);document.body.append(overlay);
  gsap.set(overlay,{backgroundColor:'rgba(20,21,19,0)'});
  gsap.set(image,{left:r.left,top:r.top,width:r.width,height:r.height});
  let navigated=false;
  function go(){if(navigated)return;navigated=true;try{sessionStorage.setItem('hn-gallery-entry','1')}catch{}setTimeout(removeTransitionOverlays,1500);location.href=link.href}
  setTimeout(go,1600);
  gsap.timeline({onComplete:go}).to(overlay,{backgroundColor:'#141513',duration:.4},0).to(image,{left:0,top:0,width:innerWidth,height:innerHeight,duration:.8,ease:'power3.inOut'},0).to(image,{opacity:0,duration:.3},.7);
 }));
})();
