/* DNIPRO · Reference Edition · progressive enhancement over the existing public site.
   No editor, no API calls, and no changes to the production HTML. */
(()=>{
'use strict';
const site=document.getElementById('publicSite');
if(!site)return;
document.body.classList.add('dn-proto');
const header=site.querySelector(':scope > .site-header');
const main=site.querySelector(':scope > main');
if(!header||!main)return;


/* v41 - smooth the hero PHOTO'S container height when localized text wraps.
   Keep its original responsive auto-height after the wave finishes. */
const dnHeroFluidHeight=(()=>{
 const hero=site.querySelector('#hero');
 const inner=hero?.querySelector(':scope > .wrap');
 if(!hero||!inner)return {begin(){},changed(){},finish(){}};
 let active=false,done=false,frame=0,release=0,observer=null,target=0;
 const duration=680;
 const cancelRelease=()=>{if(release){clearTimeout(release);release=0}};
 const naturalHeight=()=>{
  const css=getComputedStyle(hero);
  const top=parseFloat(css.paddingTop)||0;
  const bottom=parseFloat(css.paddingBottom)||0;
  const minimum=parseFloat(css.minHeight)||0;
  // inner keeps an intrinsic height even when the outer hero is fixed.
  return Math.max(minimum,Math.ceil(inner.getBoundingClientRect().height+top+bottom));
 };
 const stop=()=>{
  cancelRelease();
  if(frame){cancelAnimationFrame(frame);frame=0}
  observer?.disconnect();observer=null;active=false;done=false;target=0;
  hero.classList.remove('dn-hero-fluid-height');
  hero.style.removeProperty('--dn-hero-fluid-height');
 };
 const scheduleRelease=()=>{
  if(!active||!done)return;
  cancelRelease();
  release=setTimeout(()=>{
   release=0;
   if(!active||!done)return;
   const finalHeight=naturalHeight();
   const visualHeight=hero.getBoundingClientRect().height;
   if(Math.abs(finalHeight-visualHeight)>1.25){
    if(Math.abs(finalHeight-target)>1){
     target=finalHeight;
     hero.style.setProperty('--dn-hero-fluid-height',target+'px');
    }
    scheduleRelease();return;
   }
   stop();
  },duration+100);
 };
 const adjust=()=>{
  if(!active)return;
  const next=naturalHeight();
  if(Math.abs(next-target)>.75){
   target=next;
   hero.style.setProperty('--dn-hero-fluid-height',target+'px');
  }
  if(done)scheduleRelease();
 };
 const schedule=()=>{
  if(!active||frame)return;
  frame=requestAnimationFrame(()=>{frame=0;adjust()});
 };
 const begin=()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!hero.getClientRects().length)return;
  cancelRelease();done=false;
  if(active)return;
  const initial=hero.getBoundingClientRect().height;
  if(initial<1)return;
  target=initial;
  hero.style.setProperty('--dn-hero-fluid-height',initial+'px');
  hero.classList.add('dn-hero-fluid-height');
  active=true;
  if(typeof ResizeObserver==='function'){
   observer=new ResizeObserver(schedule);
   observer.observe(inner);
  }
 };
 const finish=()=>{
  if(!active)return;
  done=true;schedule();scheduleRelease();
 };
 window.addEventListener('resize',()=>{
  // A new viewport width needs the natural mobile/desktop layout immediately.
  if(active)stop();
 },{passive:true});
 return {begin,changed:schedule,finish};
})();


/* v42: responsive layout morphing for every translated visible text control.
   Animate intrinsic dimensions, never transform/scale text or photos. Parent
   cards, grids and sections naturally flow with the changing child height. */
const dnLanguageLayoutMorph=(()=>{
 const records=new Map();
 const ease='cubic-bezier(.22,.76,.25,1)';
 const duration=680;
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function boxFor(el){
  if(!el?.isConnected||!site.contains(el))return null;
  const css=getComputedStyle(el);
  if(css.display==='none'||css.display==='contents'||css.visibility==='hidden')return null;
  if(css.display==='inline'){
   // Inline elements don't accept height. Use their existing clickable wrapper,
   // without ever touching the image-bearing brand/logo container.
   const control=el.closest('button,a:not(.brand),summary');
   if(control&&site.contains(control)&&!control.closest('.dn-proto-settings'))return control;
   return null;
  }
  return el;
 }
 function recover(box,record){
  try{record.animation.cancel()}catch(_){}
  if(record.overflow){
   box.style.setProperty('overflow',record.overflow,record.overflowPriority||'');
  }else box.style.removeProperty('overflow');
  if(records.get(box)===record)records.delete(box);
 }
 function morphBox(box,before,after){
  if(reduce()||!box?.isConnected)return;
  const deltaH=after.height-before.height,deltaW=after.width-before.width;
  const css=getComputedStyle(box);
  const style=css.display;
  const autoWidth=style.startsWith('inline-')||
   (box.matches('button,a,summary')&&css.flexGrow==='0'&&
    css.width!=='100%'&&!box.closest('.brand'));
  const useH=Math.abs(deltaH)>=1.5;
  // Do not animate the width of grid tracks, blocks or stretching cards:
  // their responsive width is controlled by the layout, not by their text.
  const useW=autoWidth&&Math.abs(deltaW)>=1.5;
  if(!useH&&!useW)return;
  const old=records.get(box);
  if(old)recover(box,old);
  const start={},end={};
  if(useH){start.height=before.height+'px';end.height=after.height+'px'}
  if(useW){start.width=before.width+'px';end.width=after.width+'px'}
  const overflow=box.style.getPropertyValue('overflow');
  const overflowPriority=box.style.getPropertyPriority('overflow');
  // Clip excess glyphs while the element grows/shrinks, not entire cards.
  box.style.setProperty('overflow','clip');
  let animation;
  try{animation=box.animate([start,end],{duration,easing:ease,fill:'both'});}
  catch(_){
   if(overflow)box.style.setProperty('overflow',overflow,overflowPriority||'');
   else box.style.removeProperty('overflow');
   return;
  }
  const record={animation,overflow,overflowPriority};
  records.set(box,record);
  animation.finished.then(()=>{
   if(records.get(box)===record)recover(box,record);
  }).catch(()=>{});
 }
 function around(el,update){
  if(reduce()||typeof update!=='function'){update?.();return}
  const box=boxFor(el);
  if(!box){update();return}
  const old=records.get(box);
  // Record the actual current animated size before interrupting it.
  const before=box.getBoundingClientRect();
  if(old)recover(box,old);
  update();
  const after=box.getBoundingClientRect();
  morphBox(box,before,after);
 }
 function finalize(update){
  if(typeof update!=='function')return;
  if(reduce()){update();return}
  // A handful of labels and translated fields are committed only once the
  // wave finishes. Animate those too, instead of snapping on its last frame.
  const boxes=new Map();
  const viewport=Math.max(1,innerHeight);
  for(const el of site.querySelectorAll('[data-dn-i18n],[data-proto-text],.dn-proto-tab,.dn-review-close-label,.dn-foundation-title')){
   if(boxes.size>=72)break;
   if(el.closest('[hidden],#dnLanguageStore'))continue;
   const box=boxFor(el);
   if(!box||records.has(box)||boxes.has(box))continue;
   const rect=box.getBoundingClientRect();
   if(rect.width<1||rect.height<1||rect.top>=viewport||rect.bottom<=0)continue;
   boxes.set(box,rect);
  }
  update();
  for(const [box,before] of boxes){
   if(box.isConnected)morphBox(box,before,box.getBoundingClientRect());
  }
 }
 function finish(){
  // Natural responsive CSS regains control after the last animated element.
  // Also clear no-longer-visible entries when navigation happens mid-wave.
  for(const [el,rec] of records){
   if(!el.isConnected||!el.getClientRects().length)recover(el,rec);
  }
 }
 window.addEventListener('resize',()=>{
  for(const [el,rec] of records)recover(el,rec);
 },{passive:true});
 return {around,finalize,finish};
})();

/* v40: animate only text pixels, never the emblem or text/image containers. */
(function smoothLanguageWave(){
 const previous=window.dnPlayLanguageFx,oldStop=window.dnCancelLanguageWave;
 if(typeof previous!=='function')return;
 let task=null;
 const cancel=()=>{
  if(!task)return;
  task.timers.forEach(clearTimeout);
  task.animations.forEach(a=>{try{a.cancel()}catch(_){}});
  task=null;
 };
 window.dnCancelLanguageWave=root=>{
  if(root===site)cancel();
  else oldStop?.(root);
 };
 window.dnPlayLanguageFx=(root,lang,hooks)=>{
  if(root!==site)return previous(root,lang,hooks);
  cancel();
  const config=site.querySelector('#dnLanguageStore')?.dataset||{};
  const effect=config.dnLanguageTransition||'wave';
  if(effect==='instant'||matchMedia('(prefers-reduced-motion: reduce)').matches){
   hooks?.onComplete?.();return;
  }
  const duration=Math.max(350,Math.min(2200,Number(config.dnLanguageDuration)||1100));
  const out=Math.max(95,Math.min(205,duration*.17));
  const incoming=Math.max(150,Math.min(310,duration*.26));
  const stagger=Math.max(0,duration-out-incoming-36);
  const height=Math.max(1,innerHeight);
  const selector='[data-dn-i18n],[data-proto-text],.dn-proto-tabs button,h1,h2,h3,h4,h5,h6,p,a,span,strong,small,li,summary,button,figcaption,label,blockquote,.eyebrow,.tag';
  const skip='#dnLanguageStore,script,style,svg,#dnOceanLoader,.dn-foundation-article,.dn-language-floating,#dnNativeLanguageDock,.dn-proto-settings,.site-theme-toggle,.mobile-menu,textarea,input,select,[data-dn-no-translate]';
  const nodes=[];
  for(const el of root.querySelectorAll(selector)){
   if(!el.textContent?.trim()||el.closest(skip)||el.closest('[hidden]')||el.getAttribute('aria-hidden')==='true')continue;
   if(el.querySelector('img,svg,video,canvas,[data-dn-i18n],[data-proto-text],h1,h2,h3,h4,h5,h6,p,a,span,strong,small,li,summary,button,figcaption,label,blockquote'))continue;
   const r=el.getBoundingClientRect();
   if(r.width<1||r.height<1||r.bottom<=0||r.top>=height)continue;
   const style=getComputedStyle(el);
   if(style.display==='none'||style.visibility==='hidden')continue;
   nodes.push({el,y:Math.max(0,Math.min(1,(r.top+r.height*.5)/height))});
  }
  if(!nodes.length){hooks?.onComplete?.();return;}
  dnHeroFluidHeight.begin();
  const state={timers:[],animations:[]};task=state;
  const later=(fn,delay)=>state.timers.push(setTimeout(()=>{if(task===state)fn()},delay));
  const animate=(el,frames,options)=>{
   try{const a=el.animate(frames,options);state.animations.push(a);return a}catch(_){return null}
  };
  for(const {el,y} of nodes){
   const delay=effect==='wave'?y*stagger:effect==='rise'?(1-y)*stagger*.55:effect==='fade'?0:y*stagger*.14;
   later(()=>{
    if(!el.isConnected)return;
    const old=animate(el,[{opacity:1},{opacity:0}],{duration:out,easing:'ease-in',fill:'forwards'});
    later(()=>{
     if(!el.isConnected)return;
     try{
      dnLanguageLayoutMorph.around(el,()=>hooks?.onCross?.(el));
     }catch(err){console.warn('Language wave:',err)}
     dnHeroFluidHeight.changed();
     // Install the incoming animation before removing the opacity:0 hold.
     animate(el,[{opacity:0},{opacity:1}],{duration:incoming,easing:'cubic-bezier(.2,.75,.2,1)',fill:'both'});
     old?.cancel();
    },out);
   },delay);
  }
  later(()=>{
   try{dnLanguageLayoutMorph.finalize(()=>hooks?.onComplete?.())}finally{
    dnHeroFluidHeight.changed();
    dnHeroFluidHeight.finish();
    dnLanguageLayoutMorph.finish();
    if(task===state)cancel();
   }
  },duration+60);
 };
})();

/* v33: a single integrated review action, with an accessible collapse label. */
(function(){
 const labels={uk:'Згорнути звернення',hr:'Sažmi poruku',en:'Collapse message'};
 const summaries=site.querySelectorAll('#page-page-1793893457291 .dn-review-more > summary');
 summaries.forEach(summary=>{
  if(summary.querySelector('.dn-review-close-label'))return;
  const collapse=document.createElement('span');
  collapse.className='dn-review-close-label';
  const chevron=summary.querySelector('.dn-review-chevron');
  summary.insertBefore(collapse,chevron||null);
 });
 const localize=()=>{
  const lang=site.dataset.dnActiveLang||'uk';
  for(const node of site.querySelectorAll('#page-page-1793893457291 .dn-review-close-label'))node.textContent=labels[lang]||labels.uk;
 };
 new MutationObserver(localize).observe(site,{attributes:true,attributeFilter:['data-dn-active-lang']});
 localize();
})();


/* Header consistency: mirror the Founding page banner without losing text. */
for(const entry of [
 ['#page-page-1793893457291','.dn-review-banner','.dn-review-description','.dn-review-count'],
 ['#page-uchasnyky-orhanizatsiyi','.dn-team-banner','.dn-team-description','.dn-team-count'],
 ['#page-istoriya-orhanizatsiyi','.dn-history-banner',null,null]
]){
 const page=site.querySelector(entry[0]);
 const banner=page?.querySelector(entry[1]);
 if(!banner)continue;
 const extra=entry[2]?banner.querySelector(entry[2]):null;
 if(extra){extra.classList.add('dn-proto-banner-note');banner.insertAdjacentElement('afterend',extra);}
 if(entry[3])banner.querySelector(entry[3])?.remove();
}

/* Gallery subpage is renamed, while the original permanent hash stays valid. */
const galleryPageLabels={
 uk:{title:'Галерея організації',link:'Переглянути галерею ↗'},
 hr:{title:'Galerija udruge',link:'Pogledaj galeriju ↗'},
 en:{title:'Organization gallery',link:'View gallery ↗'}
};
const galleryPageNodes=[
 ['#page-istoriya-orhanizatsiyi .dn-history-heading','title'],
 ['.dn-nav-menu a[href="#page-istoriya-orhanizatsiyi"]','title'],
 ['#news [data-text="newsTitle1"]','title'],
 ['#news [data-text="newsLink1"]','link'],
 ['.dn-hero-subpage-link[href="#page-istoriya-orhanizatsiyi"]','title']
].flatMap(([selector,key])=>Array.from(site.querySelectorAll(selector),node=>({node,key})));
for(const {node} of galleryPageNodes){
 for(const attr of ['data-dn-i18n','data-dn-i18n-original','data-dn-i18n-base-html'])node.removeAttribute(attr);
 node.classList.add('notranslate');node.setAttribute('translate','no');
}
function updateGalleryPageLabels(lang){
 const words=galleryPageLabels[lang]||galleryPageLabels.uk;
 for(const {node,key} of galleryPageNodes){if(node.textContent!==words[key])node.textContent=words[key];node.lang=lang}
}

/* Foundation back links originally used CSS-controlled locale spans.
   One authoritative label prevents the Croatian or English text from surviving UA. */
const foundationBackLabels=[...site.querySelectorAll('#page-istoriya-stvorennya a[href="#top"]')]
 .filter(link=>link.querySelector('[data-dn-foundation-ui]'))
 .map(link=>{
  const label=document.createElement('span');
  label.className='dn-foundation-back-label';
  label.textContent='← На головну';
  link.replaceChildren(label);
  return label;
 });
const localizedBackLabels=[
 ...site.querySelectorAll('.dn-review-back-label,.dn-team-back-label,.dn-history-back-label'),
 ...foundationBackLabels
];
for(const label of localizedBackLabels){
 label.removeAttribute('data-dn-i18n');
 label.removeAttribute('data-dn-i18n-original');
 label.removeAttribute('data-dn-i18n-base-html');
 label.classList.add('notranslate');
 label.setAttribute('translate','no');
}

const order=['top','about','news','events','gallery','contact','page-istoriya-orhanizatsiyi','page-uchasnyky-orhanizatsiyi','page-page-1793893457291','page-istoriya-stvorennya'];
const titles={
 uk:['Головна','Про нас','Новини','Події','Галерея','Контакти','Галерея організації','Учасники','Відгуки','Заснування'],
 hr:['Početna','O nama','Novosti','Događaji','Galerija','Kontakt','Galerija udruge','Članovi','Osvrti','Osnivanje'],
 en:['Home','About','News','Events','Gallery','Contact','Organization gallery','Members','Reviews','Founding']
};
const strings={
 uk:{more:'Дізнатись більше',culture:'Культура',cultureDesc:'Зберігаємо і поширюємо українські традиції.',people:'Спільнота',peopleDesc:'Обʼєднуємо людей, друзів і нові ідеї.',dialog:'Діалог',dialogDesc:'Будуємо міст між Україною та Хорватією.',galleryArchive:'Переглянути галерею організації',contactTitle:'Залишаймося на звʼязку',contactCopy:'Стежте за новинами спільноти, концертами й культурними подіями в Рієці.',fb:'Наша Facebook-спільнота',yt:'Наш YouTube-канал',eventsEyebrow:"БУДЬМО РАЗОМ",eventsHeading:"Найближчі події",eventsIntroEmpty:"Наразі анонсів немає на сайті. Коли з’являться підтверджені дати, ми оновимо цей розділ.",eventsDate:"ДАТА",eventsPlaceholderTitle1:"Подію ще не анонсовано",eventsPlaceholderDesc1:"Дата, місце та програма поки не вказані.",eventsPlaceholderTitle2:"Очікуємо нових подій",eventsPlaceholderDesc2:"Інформація з’явиться після офіційного оголошення.",eventsStatus:"Очікуємо анонсу"},
 hr:{more:'Saznajte više',culture:'Kultura',cultureDesc:'Čuvamo i širimo ukrajinsku tradiciju.',people:'Zajednica',peopleDesc:'Povezujemo ljude, prijatelje i ideje.',dialog:'Dijalog',dialogDesc:'Gradimo most između Ukrajine i Hrvatske.',galleryArchive:'Pogledaj galeriju udruge',contactTitle:'Ostanimo u kontaktu',contactCopy:'Pratite novosti, koncerte i kulturna događanja u Rijeci.',fb:'Naša Facebook zajednica',yt:'Naš YouTube kanal',eventsEyebrow:"BUDIMO ZAJEDNO",eventsHeading:"Nadolazeća događanja",eventsIntroEmpty:"Najave događanja još nisu objavljene na stranici. Ovaj odjeljak ažurirat ćemo kada datumi budu potvrđeni.",eventsDate:"DATUM",eventsPlaceholderTitle1:"Događaj još nije najavljen",eventsPlaceholderDesc1:"Datum, mjesto i program zasad nisu objavljeni.",eventsPlaceholderTitle2:"Čekamo nove najave",eventsPlaceholderDesc2:"Informacije će biti dodane nakon službene najave.",eventsStatus:"Najava uskoro"},
 en:{more:'Discover more',culture:'Culture',cultureDesc:'Preserving and sharing Ukrainian traditions.',people:'Community',peopleDesc:'Bringing together people, friends and ideas.',dialog:'Dialogue',dialogDesc:'Building bridges between Ukraine and Croatia.',galleryArchive:'Explore the organization gallery',contactTitle:'Stay in touch',contactCopy:'Follow our community, concerts and cultural events in Rijeka.',fb:'Our Facebook community',yt:'Our YouTube channel',eventsEyebrow:"LET’S GET TOGETHER",eventsHeading:"Upcoming events",eventsIntroEmpty:"No event announcements have been posted here yet. We’ll update this section when dates are confirmed.",eventsDate:"DATE",eventsPlaceholderTitle1:"No event announced yet",eventsPlaceholderDesc1:"The date, location and programme have not been published.",eventsPlaceholderTitle2:"More announcements to come",eventsPlaceholderDesc2:"Details will appear after an official announcement.",eventsStatus:"Awaiting announcement"},
};
const icons={
 culture:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M223 17L217 20L212 27L205 51L204 92L208 153L205 200L191 250L181 272L173 281L162 277L155 270L152 261L155 249L162 242L175 238L157 112L152 93L140 73L127 61L97 45L93 47L94 355L99 357L163 357L169 375L181 395L196 411L220 428L226 428L238 420L263 397L272 384L283 357L352 355L352 47L349 45L318 61L303 76L292 96L270 238L282 241L290 248L293 255L293 264L285 276L278 280L270 280L252 243L241 202L238 176L241 54L237 34L231 23ZM223 29L230 43L233 69L229 141L229 172L232 202L245 251L259 281L266 289L283 287L292 282L300 272L302 265L301 249L292 237L280 231L299 105L311 81L328 65L343 58L343 347L275 349L268 371L258 388L239 408L224 419L208 409L189 390L177 370L170 349L104 348L102 346L102 58L104 57L113 62L129 75L139 88L146 104L165 231L155 236L147 244L143 258L144 267L148 276L155 283L165 288L176 290L185 284L197 260L207 231L214 200L216 135L213 61L216 41ZM267 349L231 348L228 350L228 406L233 406L253 383L264 362ZM254 357L251 368L237 388L236 359L238 357ZM178 349L184 368L196 388L212 405L218 405L218 350L215 348ZM191 357L209 358L208 387L199 376ZM187 301L180 318L179 337L183 340L217 339L218 324L212 312L196 301ZM193 310L204 317L208 323L209 331L188 330L188 323ZM258 300L255 299L247 302L234 311L227 326L228 339L263 340L266 338L265 315ZM252 309L256 317L258 330L237 331L236 328L240 319ZM333 264L313 264L308 277L295 292L269 301L274 321L274 338L331 339L334 337ZM324 272L325 330L284 331L280 307L293 303L305 296L313 287L319 273ZM113 264L112 338L171 338L176 300L160 297L148 290L138 278L134 265L130 263ZM121 272L125 271L132 286L142 297L166 307L163 329L161 331L122 331L120 329ZM223 205L217 217L204 263L193 284L193 289L210 298L222 310L238 296L253 288L253 284L243 267L236 249L225 206ZM223 237L234 270L242 284L223 297L204 284L212 269ZM113 74L111 75L111 252L116 255L131 256L139 239L156 225L138 103L125 85ZM121 95L126 101L132 116L146 211L146 220L133 231L125 247L120 246ZM332 73L313 94L307 105L290 214L290 226L304 236L310 246L311 253L315 256L334 253L334 74ZM325 95L326 244L324 247L320 247L313 232L299 220L314 114L317 105Z"/>',
 people:'<circle cx="9" cy="8" r="3"/><circle cx="18" cy="9" r="2"/><path d="M3 20v-2a6 6 0 0 1 12 0v2H3Zm13-8a5 5 0 0 1 5 5v3h-4"/>',
 dialog:'<path d="M20 11a8 8 0 0 1-8 8c-1.2 0-2.3-.25-3.4-.72L4 20l1.6-4.5A8 8 0 1 1 20 11Z"/><path d="M8 9h8m-8 4h5"/>'
};
const ico=name=>`<svg viewBox="${name==='culture'?'72 0 303 447':'0 0 24 24'}" aria-hidden="true">${icons[name]}</svg>`;
const hero=site.querySelector('#hero');
const content=hero?.querySelector('.hero-content');
if(content && !content.querySelector('.dn-proto-primary')){
 const cta=document.createElement('button');cta.type='button';cta.className='dn-proto-primary';cta.dataset.protoNav='about';cta.innerHTML='<span data-proto-text="more">Дізнатись більше</span><span aria-hidden="true">→</span>';content.appendChild(cta);
 const holder=hero.querySelector(':scope > .wrap');
 if(holder){
  const features=document.createElement('div');features.className='dn-proto-features';
  for(const [key,route] of [['culture','page-istoriya-stvorennya'],['people','page-uchasnyky-orhanizatsiyi'],['dialog','page-page-1793893457291']]){
   const b=document.createElement('button');b.type='button';b.dataset.protoNav=route;b.className='dn-proto-feature';
   b.innerHTML=`<span class="dn-proto-feature-icon">${ico(key)}</span><span><strong data-proto-text="${key}"></strong><small data-proto-text="${key}Desc"></small></span><span class="dn-proto-feature-arrow" aria-hidden="true">›</span>`;features.appendChild(b);
  }
  holder.appendChild(features);
 }
}
// The old duplicate contact banner was removed. The Contact tab now scrolls
// directly to the existing Facebook / YouTube social hub in the footer.
// Top tabs are always accessible on mobile. On desktop the original header nav stays visible.
const tabs=document.createElement('nav');tabs.className='dn-proto-tabs notranslate';tabs.setAttribute('aria-label','Навігація сайтом');tabs.setAttribute('translate','no');
for(let i=0;i<order.length;i++){
 const b=document.createElement('button');b.type='button';b.className='dn-proto-tab';b.dataset.protoNav=order[i];b.setAttribute('aria-current','false');b.textContent=titles.uk[i];tabs.appendChild(b);
}
header.appendChild(tabs);
// Independent glass controls: the original site's language widget moves itself
// back to <body>, so trigger its existing buttons instead of relocating it.
const settings=document.createElement('div');settings.className='dn-proto-settings';
settings.innerHTML=`<button type="button" class="dn-proto-home" aria-label="На головну" title="На головну" data-proto-home="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7"/><path d="M5.5 9v11h13V9"/><path d="M9.5 20v-6.5h5V20"/></svg></button><div class="dn-proto-language"><button type="button" class="dn-proto-language-trigger" aria-label="Мова сайту" aria-haspopup="true" aria-expanded="false"><span data-proto-lang-label><img class="dn-lang-flag" src="https://flagcdn.com/24x18/ua.png" width="24" height="18" alt="" aria-hidden="true"><span>UA</span></span></button><div class="dn-proto-language-pop" role="group" aria-label="Виберіть мову"><button type="button" data-proto-lang="uk"><img class="dn-lang-flag" src="https://flagcdn.com/24x18/ua.png" width="24" height="18" alt="" aria-hidden="true"> Українська</button><button type="button" data-proto-lang="hr"><img class="dn-lang-flag" src="https://flagcdn.com/24x18/hr.png" width="24" height="18" alt="" aria-hidden="true"> Hrvatski</button><button type="button" data-proto-lang="en"><img class="dn-lang-flag" src="https://flagcdn.com/24x18/gb.png" width="24" height="18" alt="" aria-hidden="true"> English</button></div></div><button type="button" class="dn-proto-theme" aria-label="Перемкнути тему">☾</button>`;
header.querySelector('.nav')?.appendChild(settings);
// The source site's language abbreviations are UA, HR, EN; UK is only the internal locale key.
// Animate the native Pages details menu before actually removing its open attribute.
// Close Pages reliably even when legacy hash/router listeners intercept links.
let dismissPagesMenu=()=>{};
const pagesMenu=header.querySelector('.dn-nav-pages');
if(pagesMenu){
 const pagesSummary=pagesMenu.querySelector('.dn-nav-summary');
 let closeTimer=0;
 const finishPagesClose=()=>{
  clearTimeout(closeTimer);
  pagesMenu.open=false;
  pagesMenu.classList.remove('is-closing');
  pagesSummary?.setAttribute('aria-expanded','false');
 };
 function closePages(){
  clearTimeout(closeTimer);
  if(!pagesMenu.open){finishPagesClose();return;}
  pagesMenu.classList.add('is-closing');
  pagesSummary?.setAttribute('aria-expanded','false');
  closeTimer=setTimeout(finishPagesClose,280);
 }
 dismissPagesMenu=closePages;
 pagesSummary?.setAttribute('aria-expanded',pagesMenu.open?'true':'false');
 pagesSummary?.addEventListener('click',e=>{
  e.preventDefault();
  e.stopPropagation();
  if(pagesMenu.open&&!pagesMenu.classList.contains('is-closing'))closePages();
  else {
   clearTimeout(closeTimer);
   pagesMenu.classList.remove('is-closing');
   pagesMenu.open=true;
   pagesSummary.setAttribute('aria-expanded','true');
  }
 });
 // Route directly from menu links, then close; do not rely on native <details>
 // click bubbling, which is intercepted by the original exported site.
 pagesMenu.querySelectorAll('.dn-nav-menu a').forEach(link=>{
  link.addEventListener('click',e=>{
   const hash=link.getAttribute('href')||'';
   if(hash.startsWith('#')&&order.includes(hash.slice(1))){
    e.preventDefault();
    e.stopImmediatePropagation();
    const page=hash.slice(1);
    closePages();
    go(page);
   }else closePages();
  },true);
 });
 document.addEventListener('click',e=>{if(!pagesMenu.contains(e.target))closePages()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closePages()});
 window.addEventListener('hashchange',closePages);
 window.addEventListener('popstate',closePages);
}
const languageControl=settings.querySelector('.dn-proto-language');
const languageTrigger=settings.querySelector('.dn-proto-language-trigger');
function closeLanguageMenu(){languageControl.classList.remove('is-open');languageTrigger.setAttribute('aria-expanded','false');}
settings.addEventListener('click',e=>{
 if(e.target.closest('.dn-proto-language-trigger')){
  const isOpen=languageControl.classList.toggle('is-open');languageTrigger.setAttribute('aria-expanded',String(isOpen));return;
 }
 if(e.target.closest('.dn-proto-home')){go('top');return;}
 const b=e.target.closest('[data-proto-lang]');
 if(b){
  const lang=b.dataset.protoLang;
  closeLanguageMenu();
  paintLangBadge(lang);
  const existing=document.querySelector('#dnNativeLanguageMenu [data-dn-native-lang="'+lang+'"]');
  if(existing)existing.click();
  else if(typeof window.dnAutoTranslateSwitch==='function')window.dnAutoTranslateSwitch(lang);
  else {try{localStorage.setItem('dnLanguageSelected',lang)}catch(_){}}
 }
 if(e.target.closest('.dn-proto-theme')){
  // Change the existing theme variables directly. The legacy floating button's
  // click animation performs layout work and can jump the scroll position.
  const y=window.scrollY;
  const dark=document.body.dataset.siteTheme==='dark';
  const next=dark?'light':'dark';
  document.body.dataset.siteTheme=next;
  try{localStorage.setItem('dnSiteTheme',next);localStorage.setItem('dnProtoThemeOverride',next)}catch(_){}
  requestAnimationFrame(()=>{if(Math.abs(window.scrollY-y)>3)window.scrollTo({top:y,behavior:'instant'});});
 }
});
document.addEventListener('click',e=>{if(!settings.contains(e.target))closeLanguageMenu()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLanguageMenu()});
const updateThemeLabel=()=>{
 const dark=document.body.dataset.siteTheme==='dark';
 const b=settings.querySelector('.dn-proto-theme');
 if(b){
  b.textContent=dark?'☀':'☾';
  b.setAttribute('aria-label',dark?'Перемкнути на світлу тему':'Перемкнути на темну тему');
 }
 const themeColor=document.querySelector('meta[name="theme-color"]');
 if(themeColor)themeColor.content=dark?'#0b1a32':'#f4f8ff';
 document.documentElement.style.colorScheme=dark?'dark':'light';
};
new MutationObserver(updateThemeLabel).observe(document.body,{attributes:true,attributeFilter:['data-site-theme']});updateThemeLabel();
// Loader is the original loader, decorated entirely with CSS, no duplicate waiting overlay.
const slide=document.createElement('div');slide.className='dn-proto-slide';slide.setAttribute('aria-hidden','true');document.body.appendChild(slide);
const prefersReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Change only flag attributes: replacing innerHTML reset the flag image for a frame. */
const flagCodes={uk:'ua',hr:'hr',en:'gb'},flagNames={uk:'UA',hr:'HR',en:'EN'};
for(const code of Object.values(flagCodes)){const prefetch=new Image();prefetch.decoding='async';prefetch.src='https://flagcdn.com/24x18/'+code+'.png';}
function paintLangBadge(lang){
 const label=settings.querySelector('[data-proto-lang-label]');
 if(!label||!flagNames[lang])return;
 const src='https://flagcdn.com/24x18/'+flagCodes[lang]+'.png';
 const img=label.querySelector('img'),name=label.querySelector('span');
 if(img&&name){
  if(img.getAttribute('src')!==src)img.setAttribute('src',src);
  if(name.textContent!==flagNames[lang])name.textContent=flagNames[lang];
 }else{
  const image=document.createElement('img');
  image.className='dn-lang-flag';image.src=src;image.width=24;image.height=18;
  image.alt='';image.setAttribute('aria-hidden','true');
  const text=document.createElement('span');text.textContent=flagNames[lang];
  label.replaceChildren(image,text);
 }
}
const getLang=()=>site.dataset.dnActiveLang in titles?site.dataset.dnActiveLang:'uk';
function setLanguage(){
 const lang=getLang(),data=strings[lang];
 // While the wave travels, text is updated individually at its crossing.
 // Don't change every header, card and navigation label at the first tick.
 const waving=site.dataset.dnLanguageWave==='active';
 if(!waving)updateGalleryPageLabels(lang);
 const backLabel=({uk:'← На головну',hr:'← Na početnu',en:'← Back to home'})[lang];
 if(!waving)localizedBackLabels.forEach(node=>{if(node.textContent!==backLabel)node.textContent=backLabel;});
 const l=settings.querySelector('[data-proto-lang-label]');
 if(l&&!waving)paintLangBadge(lang);
 const home=settings.querySelector('.dn-proto-home');if(home){const title=({uk:'На головну',hr:'Na početnu',en:'Back to home'})[lang];home.setAttribute('aria-label',title);home.setAttribute('title',title);}
 if(!waving){
  tabs.querySelectorAll('button').forEach((b,i)=>{b.textContent=titles[lang][i]});
  document.querySelectorAll('[data-proto-text]').forEach(el=>{const key=el.dataset.protoText;if(data[key])el.textContent=data[key]});
 }
 const foundationTitle=site.querySelector('#page-istoriya-stvorennya .dn-foundation-title');
 if(foundationTitle&&!waving){
  const heading={uk:'Історія створення товариства',hr:'Povijest osnivanja društva',en:'History of the society’s founding'};
  foundationTitle.textContent=heading[lang]||heading.uk;
  foundationTitle.lang=lang;
 }
 tabs.setAttribute('aria-label',lang==='en'?'Site navigation':lang==='hr'?'Navigacija web-mjesta':'Навігація сайтом');
}
window.dnProtoWaveTranslateCross=(el,lang)=>{
 if(!el?.isConnected||!site.contains(el)||!strings[lang])return;
 const data=strings[lang];
 if(el.matches('[data-proto-text]')){
  const key=el.dataset.protoText;if(data[key])el.textContent=data[key];
 }
 if(el.matches('.dn-proto-tabs button')){
  const at=order.indexOf(el.dataset.protoNav);
  if(at>=0)el.textContent=titles[lang][at];
 }
 for(const {node,key} of galleryPageNodes){
  if(node===el){const word=(galleryPageLabels[lang]||galleryPageLabels.uk)[key];node.textContent=word;node.lang=lang;}
 }
 if(localizedBackLabels.includes(el))
  el.textContent=({uk:'← На головну',hr:'← Na početnu',en:'← Back to home'})[lang];
 const title=site.querySelector('#page-istoriya-stvorennya .dn-foundation-title');
 if(el===title){
  el.textContent=({uk:'Історія створення товариства',hr:'Povijest osnivanja društva',en:'History of the society’s founding'})[lang];
  el.lang=lang;
 }
 const flag=settings.querySelector('[data-proto-lang-label]');
 if(flag&&(el===flag||flag.contains(el)||el.contains(flag)))paintLangBadge(lang);
};
window.dnProtoWaveFinalize=()=>setLanguage();
new MutationObserver(setLanguage).observe(site,{attributes:true,attributeFilter:['data-dn-active-lang']});setLanguage();
let active='top',switching=false,navToken=0;
const currentFromLocation=()=>{const x=decodeURIComponent(location.hash||'').replace(/^#/,'');return order.includes(x)?x:'top'};
function selectTab(id,scroll=false){
 active=id;
 site.dataset.dnProtoPage=id;
 tabs.querySelectorAll('button').forEach(b=>{
  const is=b.dataset.protoNav===id;b.setAttribute('aria-current',is?'page':'false');
  if(is&&scroll&&innerWidth<1000){
   // Only scroll the horizontal tab strip, never the vertical document.
   const view=tabs.getBoundingClientRect(),item=b.getBoundingClientRect();
   if(item.left<view.left+24||item.right>view.right-24){
    const left=tabs.scrollLeft+(item.left-view.left)-(view.width-item.width)/2;
    tabs.scrollTo({left:Math.max(0,left),behavior:prefersReduced()?'auto':'smooth'});
   }
  }
 });
}
function contactNode(){
 // Resolve at navigation time because social-panel.js creates this after app.js.
 // The legacy #contact marker is a 1px invisible span, never animate it.
 return site.querySelector('#dn-social-feed')||
  site.querySelector('#contact')||site.querySelector('footer.footer');
}
function pageNode(id){
 if(id==='contact')return contactNode();
 return id.startsWith('page-')?site.querySelector('#'+CSS.escape(id)):
  site.querySelector('#'+CSS.escape(id==='top'?'hero':id));
}
function showContent(id,{instant=false,contactMove=false}={}){
 const hash='#'+(id==='top'?'top':id);
 history.pushState(null,'',hash);
 window.dispatchEvent(new Event('hashchange'));
 const node=pageNode(id);
 // For ordinary sections we keep the long homepage intact, just navigate to the section.
 const h=Math.max(80,Math.ceil(header.getBoundingClientRect().height));
 let top=0;
 if(id.startsWith('page-'))top=Math.max(0,window.scrollY+((node?.getBoundingClientRect().top||0)-h-10));
 else if(id==='top')top=0;
 else if(node)top=Math.max(0,window.scrollY+node.getBoundingClientRect().top-h-12);
 // Let the nearby Gallery/Contact sections ease into place in a single scroll.
 // For distant jumps retain the existing quick wave transition.
 const nearbyContact=contactMove&&!instant &&
  Math.abs(top-window.scrollY)<Math.max(820,innerHeight*2.15);
 window.scrollTo({top,behavior:nearbyContact&&!prefersReduced()?'smooth':'instant'});
 return node;
}
function go(id, {instant=false,replace=false}={}){
 dismissPagesMenu();
 if(!order.includes(id))return;
 const old=active;
 if(id===old && !instant){if(id==='top')window.scrollTo({top:0,behavior:'smooth'});return;}
 const n=++navToken;
 const forward=order.indexOf(id)>=order.indexOf(old);
 const oldNode=pageNode(old);
 const reduced=prefersReduced();
 selectTab(id,true);
 switching=true;
 const contactMove=id==='contact'||old==='contact';
 if(!reduced && !instant){
  slide.classList.remove('is-running','is-backward');void slide.offsetWidth;
  if(!forward)slide.classList.add('is-backward');slide.classList.add('is-running');
  // Avoid re-rasterizing large galleries, iframes and embedded social cards.
  if(!contactMove&&oldNode?.isConnected){
   const oldVisual=oldNode.matches('.dn-team-page,.dn-reviews-page')?
    (oldNode.querySelector(':scope > .dn-team-shell,:scope > .dn-review-shell')||oldNode):oldNode;
   oldVisual.animate([{transform:'translate3d(0,0,0)',opacity:1},
    {transform:`translate3d(${forward?-24:24}px,0,0)`,opacity:.65}],{duration:180,easing:'ease-out'});
  }
 }
 const commit=()=>{
  if(n!==navToken)return;
  if(!reduced && !instant)window.dispatchEvent(new Event('dn:page-navigation-start'));
  const node=showContent(id,{instant,contactMove});
  if(!reduced&&!instant&&!contactMove&&node?.isConnected){
   const visual=node.matches('.dn-team-page,.dn-reviews-page')?
    (node.querySelector(':scope > .dn-team-shell,:scope > .dn-review-shell')||node):node;
   visual.animate([{transform:`translate3d(${forward?52:-52}px,0,0)`,opacity:.64},
    {transform:'translate3d(0,0,0)',opacity:1}],{duration:540,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  // Keep scroll spy and repeat swipes paused during the contact scroll.
  if(contactMove&&!reduced&&!instant){
   setTimeout(()=>{if(n===navToken)switching=false},850);
  }else switching=false;
  if(replace)history.replaceState(null,'','#'+id);
 };
 if(reduced||instant)commit();else setTimeout(commit,145);
}
window.dnProtoNavigate=go;
const savedHash=currentFromLocation();selectTab(savedHash,false);
// Page router may initialize asynchronously; defer first position fix until it finishes.
if(savedHash!=='top')requestAnimationFrame(()=>requestAnimationFrame(()=>go(savedHash,{instant:true,replace:true})));
tabs.addEventListener('click',e=>{const b=e.target.closest('button[data-proto-nav]');if(b)go(b.dataset.protoNav)});
site.addEventListener('click',e=>{const b=e.target.closest('button[data-proto-nav]');if(b&&!b.closest('.dn-proto-tabs'))go(b.dataset.protoNav)});
site.addEventListener('click',e=>{
 const link=e.target.closest('#gallery .dn-gallery-archive-link');
 if(!link)return;
 e.preventDefault();
 go('page-istoriya-orhanizatsiyi');
});
// The footer pill returns to the top of the *viewed tab*, not the homepage.
// It intentionally does not edit the URL, hash, or active navigation item.
function scrollCurrentTabTop(){
 const id=active;
 const node=pageNode(id);
 if(!node){return;}
 const offset=Math.max(58,Math.ceil(header.getBoundingClientRect().height))+12;
 const target=id==='top'?0:Math.max(0,Math.round(window.scrollY+node.getBoundingClientRect().top-offset));
 window.scrollTo({top:target,behavior:prefersReduced()?'auto':'smooth'});
}
site.addEventListener('click',e=>{
 const button=e.target.closest('button[data-proto-scroll-top="current-tab"]');
 if(!button)return;
 e.preventDefault();
 e.stopPropagation();
 scrollCurrentTabTop();
},true);

const navLink=site.querySelector('.navlinks > a[href^="https://www.facebook.com"]');if(navLink)navLink.setAttribute('href','#contact');
window.addEventListener('popstate',()=>go(currentFromLocation(),{instant:true,replace:true}));
// Existing links navigated by another script still keep the mobile tab in sync.
window.addEventListener('hashchange',()=>{
 if(switching)return;
 const id=currentFromLocation();if(id!==active)selectTab(id,true);
});
// Update selected tab when the visitor manually scrolls the main page.
let scrollFrame=0;
window.addEventListener('scroll',()=>{
 if(switching||active.startsWith('page-')||scrollFrame)return;
 scrollFrame=requestAnimationFrame(()=>{
  scrollFrame=0;
  if(site.dataset.dnActivePage?.startsWith('page-'))return;
  const limit=header.getBoundingClientRect().bottom+58;
  let choice='top';
  for(const id of ['about','news','events','gallery','contact']){
   const e=id==='contact'?contactNode():site.querySelector('#'+id);
   if(e&&e.getBoundingClientRect().top<=limit)choice=id;
  }
  const c=contactNode();
  if(c && (c.getBoundingClientRect().top<=limit+12 || (location.hash==='#contact' && c.getBoundingClientRect().top<innerHeight-45)))choice='contact';
  if(choice!==active)selectTab(choice,false);
 });
},{passive:true});
// Natural horizontal page-swipe navigation for phones and touch devices.
// Attach to the whole public site: subpages live outside <main> in this export.
// Ignore horizontal carousels, links and controls; don't block vertical scroll.
let swipeStart=null, lastSwipeAt=0;
const swipeEnabled=()=>window.innerWidth<=900 &&
  (window.matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints>0);
const swipeBlocked=e=>{
  const target=e.target instanceof Element?e.target:null;
  if(!target||target.closest('a,button,summary,input,textarea,select,dialog,[role="button"],[role="slider"],.dn-proto-tabs,.gallery-grid,.dn-nav-menu,.dn-nav-pages,.dn-history-gallery,.dn-history-photo-grid,.dn-lb-stage,[data-independent-field],[contenteditable="true"]'))return true;
  for(let p=target;p&&p!==site;p=p.parentElement){
    if(p.scrollWidth>p.clientWidth+16){
      const x=getComputedStyle(p).overflowX;
      if(x==='auto'||x==='scroll')return true;
    }
  }
  return false;
};
site.addEventListener('touchstart',e=>{
  swipeStart=null;
  if(!swipeEnabled()||switching||e.touches.length!==1||swipeBlocked(e))return;
  const t=e.touches[0];
  // Reserve the browser's own edge-back gesture on iOS/Android.
  if(t.clientX<20||t.clientX>innerWidth-20)return;
  swipeStart={x:t.clientX,y:t.clientY,at:Date.now(),id:active,aborted:false};
},{passive:true,capture:true});
site.addEventListener('touchmove',e=>{
  if(!swipeStart||e.touches.length!==1)return;
  const t=e.touches[0],dx=Math.abs(t.clientX-swipeStart.x),dy=Math.abs(t.clientY-swipeStart.y);
  if(dy>22&&dy>dx*1.15)swipeStart.aborted=true;
},{passive:true,capture:true});
site.addEventListener('touchend',e=>{
  if(!swipeStart)return;
  const s=swipeStart;swipeStart=null;
  if(s.aborted||!swipeEnabled()||switching||e.changedTouches.length!==1)return;
  const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;
  if(Math.abs(dx)<84||Math.abs(dx)<Math.abs(dy)*1.65||Date.now()-s.at>1200||Date.now()-lastSwipeAt<280)return;
  const n=order.indexOf(s.id)+(dx<0?1:-1);
  if(n<0||n>=order.length)return;
  lastSwipeAt=Date.now();
  go(order[n]);
},{passive:true,capture:true});
site.addEventListener('touchcancel',()=>{swipeStart=null},{passive:true,capture:true});
// Hint for maintainers: no touch-action:none or preventDefault; page retains normal vertical scrolling.
// Default to the device theme for this NEW prototype, independently of any
// preference stored by the previously published site. A manual prototype
// choice overrides the OS; changing the OS otherwise updates the preview.
const deviceMode=matchMedia('(prefers-color-scheme: dark)');
function prototypeThemePreference(){
 try{const v=localStorage.getItem('dnProtoThemeOverride');return v==='dark'||v==='light'?v:null}catch(_){return null}
}
function followSystem(e){
 if(prototypeThemePreference())return;
 document.body.dataset.siteTheme=e.matches?'dark':'light';
}
const manualTheme=prototypeThemePreference();
if(manualTheme)document.body.dataset.siteTheme=manualTheme;
else followSystem(deviceMode);
deviceMode.addEventListener?.('change',followSystem);

/* v44 - a once-per-update swipe tutorial for phones; never moves real pages. */
(function installSwipeCoach(){
 const key='dnSwipeCoachSeen_20261130_v44';
 const eligible=()=>innerWidth<=900&&(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0);
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!eligible())return;
 try{if(localStorage.getItem(key)==='yes')return}catch(_){if(window.__dnSwipeCoachShown)return}
 const copy={
  uk:{eyebrow:'ШВИДКА НАВІГАЦІЯ',title:'Гортайте сторінку жестом',
   description:'Проведіть пальцем ліворуч або праворуч, щоб швидко переходити між розділами. Усе для вашої зручності.',
   done:'Зрозуміло',close:'Закрити підказку'},
  hr:{eyebrow:'BRZA NAVIGACIJA',title:'Istražite stranicu pokretom',
   description:'Prijeđite prstom ulijevo ili udesno za brzi prijelaz između odjeljaka. Sve za vašu udobnost.',
   done:'Razumijem',close:'Zatvori savjet'},
  en:{eyebrow:'QUICK NAVIGATION',title:'Swipe to explore',
   description:'Swipe left or right to move quickly between sections. Designed to make exploring easier.',
   done:'Got it',close:'Close hint'}
 };
 let readyTimer=0,autoTimer=0,watcher=null,guide=null,launched=false;
 const cleanObserver=()=>{watcher?.disconnect();watcher=null};
 function close(){
  if(!guide)return;
  clearTimeout(autoTimer);
  guide.classList.add('is-leaving');
  guide.setAttribute('aria-hidden','true');
  const old=guide;guide=null;
  setTimeout(()=>old.remove(),reduced()?60:520);
 }
 function show(){
  if(launched||!eligible()||document.hidden)return;
  if(document.getElementById('editor')?.classList.contains('open'))return;
  launched=true;window.__dnSwipeCoachShown=true;
  try{localStorage.setItem(key,'yes')}catch(_){}
  const lang=getLang(),t=copy[lang]||copy.uk;
  guide=document.createElement('section');
  guide.className='dn-swipe-coach notranslate';
  guide.setAttribute('translate','no');
  guide.setAttribute('role','dialog');
  guide.setAttribute('aria-modal','true');
  guide.setAttribute('aria-label',t.title);
  guide.innerHTML=
    '<div class="dn-swipe-coach-panel">'+
      '<button type="button" class="dn-swipe-coach-close" aria-label="'+t.close+'">×</button>'+
      '<div class="dn-swipe-coach-demonstration" aria-hidden="true">'+
        '<div class="dn-swipe-coach-orbit"></div>'+
        '<div class="dn-swipe-coach-rail">'+
          '<span>'+titles[lang][0]+'</span><span>'+titles[lang][1]+'</span><span>'+titles[lang][2]+'</span>'+
        '</div>'+
        '<div class="dn-swipe-coach-line"><span>‹</span><span>›</span></div>'+
        '<div class="dn-swipe-coach-hand">'+
          '<svg viewBox="0 0 56 76" width="80" height="108" focusable="false">'+
            '<defs><linearGradient id="dnSwipeSkin" x1="0" x2="1" y1="0" y2="1">'+
              '<stop offset="0" stop-color="#fff7ee"/><stop offset="1" stop-color="#e8c6ab"/>'+
            '</linearGradient></defs>'+
            '<path d="M20 38V13a5 5 0 0 1 10 0v23-13a5 5 0 0 1 10 0v15-8a5 5 0 0 1 10 0v17c0 15-9 25-24 25h-5c-8 0-13-4-17-11L1 50c-2-6 5-10 9-5l10 12Z"'+
              ' fill="url(#dnSwipeSkin)" stroke="#b67e63" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>'+
            '<path d="M30 39V29M40 40V35" fill="none" stroke="#cf9e81" stroke-width="1.3" stroke-linecap="round"/>'+
          '</svg>'+
        '</div><div class="dn-swipe-coach-touch"></div>'+
      '</div>'+
      '<div class="dn-swipe-coach-text">'+
        '<span class="dn-swipe-coach-kicker">'+t.eyebrow+'</span>'+
        '<h2>'+t.title+'</h2><p>'+t.description+'</p>'+
        '<button type="button" class="dn-swipe-coach-done">'+t.done+'</button>'+
      '</div>'+
    '</div>';
  // Visitors may try the gesture immediately: dismiss and apply that swipe.
  let touch=null;
  guide.addEventListener('pointerdown',event=>{
   if(event.pointerType!=='touch'&&event.pointerType!=='pen')return;
   touch={x:event.clientX,y:event.clientY};
  },{passive:true});
  guide.addEventListener('pointerup',event=>{
   if(!touch)return;
   const dx=event.clientX-touch.x,dy=event.clientY-touch.y;
   touch=null;
   if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.6)return;
   const next=order.indexOf(active)+(dx<0?1:-1);
   close();
   if(next>=0&&next<order.length)go(order[next]);
  },{passive:true});
  guide.addEventListener('pointercancel',()=>{touch=null},{passive:true});
  guide.addEventListener('click',event=>{
   if(event.target===guide||event.target.closest('.dn-swipe-coach-close,.dn-swipe-coach-done'))close();
  });
  guide.addEventListener('keydown',event=>{
   if(event.key==='Escape'){event.preventDefault();close()}
  });
  document.body.appendChild(guide);
  requestAnimationFrame(()=>guide?.classList.add('is-visible'));
  guide.querySelector('.dn-swipe-coach-done')?.focus({preventScroll:true});
  autoTimer=setTimeout(close,reduced()?4600:7450);
 }
 function afterLoading(){
  if(launched||readyTimer)return;
  cleanObserver();
  // The existing ocean loader fades away over ~1 second.
  readyTimer=setTimeout(()=>{readyTimer=0;show()},1180);
 }
 function check(){if(document.body.classList.contains('dn-loader-complete'))afterLoading()}
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&!launched&&!guide&&document.body.classList.contains('dn-loader-complete')){
   afterLoading();
  }
 });
 if(document.body.classList.contains('dn-loader-complete'))afterLoading();
 else{
  watcher=new MutationObserver(check);
  watcher.observe(document.body,{attributes:true,attributeFilter:['class']});
  window.addEventListener('pageshow',check,{once:true});
 }
})();

window.__dnProto={order,go,setLanguage,version:'reference-prototype-1'};
})();