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
const order=['top','about','news','events','gallery','contact','page-istoriya-orhanizatsiyi','page-uchasnyky-orhanizatsiyi','page-page-1793893457291','page-istoriya-stvorennya'];
const titles={
 uk:['Головна','Про нас','Новини','Події','Галерея','Контакти','Історія','Учасники','Відгуки','Заснування'],
 hr:['Početna','O nama','Novosti','Događaji','Galerija','Kontakt','Povijest','Članovi','Osvrti','Osnivanje'],
 en:['Home','About','News','Events','Gallery','Contact','History','Members','Reviews','Founding']
};
const strings={
 uk:{more:'Дізнатись більше',culture:'Культура',cultureDesc:'Зберігаємо і поширюємо українські традиції.',people:'Спільнота',peopleDesc:'Обʼєднуємо людей, друзів і нові ідеї.',dialog:'Діалог',dialogDesc:'Будуємо міст між Україною та Хорватією.',contactTitle:'Залишаймося на звʼязку',contactCopy:'Стежте за новинами спільноти, концертами й культурними подіями в Рієці.',fb:'Наша Facebook-спільнота',yt:'Наш YouTube-канал',eventsEyebrow:"БУДЬМО РАЗОМ",eventsHeading:"Найближчі події",eventsIntroEmpty:"Наразі анонсів немає на сайті. Коли з’являться підтверджені дати, ми оновимо цей розділ.",eventsDate:"ДАТА",eventsPlaceholderTitle1:"Подію ще не анонсовано",eventsPlaceholderDesc1:"Дата, місце та програма поки не вказані.",eventsPlaceholderTitle2:"Очікуємо нових подій",eventsPlaceholderDesc2:"Інформація з’явиться після офіційного оголошення.",eventsStatus:"Очікуємо анонсу"},
 hr:{more:'Saznajte više',culture:'Kultura',cultureDesc:'Čuvamo i širimo ukrajinsku tradiciju.',people:'Zajednica',peopleDesc:'Povezujemo ljude, prijatelje i ideje.',dialog:'Dijalog',dialogDesc:'Gradimo most između Ukrajine i Hrvatske.',contactTitle:'Ostanimo u kontaktu',contactCopy:'Pratite novosti, koncerte i kulturna događanja u Rijeci.',fb:'Naša Facebook zajednica',yt:'Naš YouTube kanal',eventsEyebrow:"BUDIMO ZAJEDNO",eventsHeading:"Nadolazeća događanja",eventsIntroEmpty:"Najave događanja još nisu objavljene na stranici. Ovaj odjeljak ažurirat ćemo kada datumi budu potvrđeni.",eventsDate:"DATUM",eventsPlaceholderTitle1:"Događaj još nije najavljen",eventsPlaceholderDesc1:"Datum, mjesto i program zasad nisu objavljeni.",eventsPlaceholderTitle2:"Čekamo nove najave",eventsPlaceholderDesc2:"Informacije će biti dodane nakon službene najave.",eventsStatus:"Najava uskoro"},
 en:{more:'Discover more',culture:'Culture',cultureDesc:'Preserving and sharing Ukrainian traditions.',people:'Community',peopleDesc:'Bringing together people, friends and ideas.',dialog:'Dialogue',dialogDesc:'Building bridges between Ukraine and Croatia.',contactTitle:'Stay in touch',contactCopy:'Follow our community, concerts and cultural events in Rijeka.',fb:'Our Facebook community',yt:'Our YouTube channel',eventsEyebrow:"LET’S GET TOGETHER",eventsHeading:"Upcoming events",eventsIntroEmpty:"No event announcements have been posted here yet. We’ll update this section when dates are confirmed.",eventsDate:"DATE",eventsPlaceholderTitle1:"No event announced yet",eventsPlaceholderDesc1:"The date, location and programme have not been published.",eventsPlaceholderTitle2:"More announcements to come",eventsPlaceholderDesc2:"Details will appear after an official announcement.",eventsStatus:"Awaiting announcement"},
};
const icons={
 culture:'<path d="M12 2.4v18.7M12 5.1c-1.7 2.6-2.1 5.7-2.1 8.4v4.2M12 5.1c1.7 2.6 2.1 5.7 2.1 8.4v4.2M7.1 5.6v7.1c0 2.7 2.1 4.6 4.9 5.9 2.8-1.3 4.9-3.2 4.9-5.9V5.6M4.7 8v5.3c0 3.9 2.4 6.9 7.3 8.1 4.9-1.2 7.3-4.2 7.3-8.1V8M8.4 12.5h7.2M9 20.6h6"/>',
 people:'<circle cx="9" cy="8" r="3"/><circle cx="18" cy="9" r="2"/><path d="M3 20v-2a6 6 0 0 1 12 0v2H3Zm13-8a5 5 0 0 1 5 5v3h-4"/>',
 dialog:'<path d="M20 11a8 8 0 0 1-8 8c-1.2 0-2.3-.25-3.4-.72L4 20l1.6-4.5A8 8 0 1 1 20 11Z"/><path d="M8 9h8m-8 4h5"/>'
};
const ico=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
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
// Real on-site contact section: primary nav must not unexpectedly open Facebook.
if(!main.querySelector('#contact')){
 const contact=document.createElement('section');contact.id='contact';contact.className='dn-proto-contact';
 contact.innerHTML='<div class="section-head"><div><div class="eyebrow">DNIPRO · RIJEKA</div><h2 data-proto-text="contactTitle"></h2></div><p data-proto-text="contactCopy"></p></div><div class="dn-proto-contact-actions"><a href="https://www.facebook.com/share/g/1DWaWAJCNk/" target="_blank" rel="noopener noreferrer" class="dn-proto-primary" data-proto-text="fb"></a><a href="https://www.youtube.com/@UKPDDnjiproRijeka" target="_blank" rel="noopener noreferrer" class="dn-proto-primary" data-proto-text="yt"></a></div>';
 main.appendChild(contact);
}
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
const pagesMenu=header.querySelector('.dn-nav-pages');
if(pagesMenu){
 const pagesSummary=pagesMenu.querySelector('.dn-nav-summary');
 let closeTimer=0;
 function closePages(){
  if(!pagesMenu.open||pagesMenu.classList.contains('is-closing'))return;
  pagesMenu.classList.add('is-closing');
  clearTimeout(closeTimer);
  closeTimer=setTimeout(()=>{pagesMenu.open=false;pagesMenu.classList.remove('is-closing');},280);
 }
 pagesSummary?.addEventListener('click',e=>{
  e.preventDefault();
  if(pagesMenu.open&&!pagesMenu.classList.contains('is-closing'))closePages();
  else {clearTimeout(closeTimer);pagesMenu.classList.remove('is-closing');pagesMenu.open=true;}
 });
 document.addEventListener('click',e=>{if(!pagesMenu.contains(e.target))closePages()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closePages()});
 // Capture clicks before older site handlers can stop propagation.
 // Closing always occurs even if a link is for the already-active page.
 pagesMenu.addEventListener('click',e=>{
  const link=e.target.closest('.dn-nav-menu a');
  if(!link)return;
  clearTimeout(closeTimer);
  pagesMenu.classList.add('is-closing');
  closeTimer=setTimeout(()=>{pagesMenu.open=false;pagesMenu.classList.remove('is-closing');},280);
 },true);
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
  const existing=document.querySelector('#dnNativeLanguageMenu [data-dn-native-lang="'+lang+'"]');
  if(existing)existing.click();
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
const updateThemeLabel=()=>{const b=settings.querySelector('.dn-proto-theme');if(!b)return;
 const dark=document.body.dataset.siteTheme==='dark';
 b.textContent=dark?'☀':'☾';b.setAttribute('aria-label',dark?'Перемкнути на світлу тему':'Перемкнути на темну тему');
};
new MutationObserver(updateThemeLabel).observe(document.body,{attributes:true,attributeFilter:['data-site-theme']});updateThemeLabel();
// Loader is the original loader, decorated entirely with CSS, no duplicate waiting overlay.
const slide=document.createElement('div');slide.className='dn-proto-slide';slide.setAttribute('aria-hidden','true');document.body.appendChild(slide);
const prefersReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const getLang=()=>site.dataset.dnActiveLang in titles?site.dataset.dnActiveLang:'uk';
function setLanguage(){
 const lang=getLang(),data=strings[lang];
 const l=settings.querySelector('[data-proto-lang-label]');if(l)l.innerHTML='<img class="dn-lang-flag" src="https://flagcdn.com/24x18/'+({uk:'ua',hr:'hr',en:'gb'})[lang]+'.png" width="24" height="18" alt="" aria-hidden="true"><span>'+({uk:'UA',hr:'HR',en:'EN'})[lang]+'</span>';
 const home=settings.querySelector('.dn-proto-home');if(home){const title=({uk:'На головну',hr:'Na početnu',en:'Back to home'})[lang];home.setAttribute('aria-label',title);home.setAttribute('title',title);}
 tabs.querySelectorAll('button').forEach((b,i)=>{b.textContent=titles[lang][i]});
 document.querySelectorAll('[data-proto-text]').forEach(el=>{const key=el.dataset.protoText;if(data[key])el.textContent=data[key]});
 const foundationTitle=site.querySelector('#page-istoriya-stvorennya .dn-foundation-title');
 if(foundationTitle){
  const titles={uk:'Історія створення товариства',hr:'Povijest osnivanja društva',en:'History of the society’s founding'};
  foundationTitle.textContent=titles[lang]||titles.uk;
  foundationTitle.lang=lang;
 }
 tabs.setAttribute('aria-label',lang==='en'?'Site navigation':lang==='hr'?'Navigacija web-mjesta':'Навігація сайтом');
}
new MutationObserver(setLanguage).observe(site,{attributes:true,attributeFilter:['data-dn-active-lang']});setLanguage();
let active='top',switching=false,navToken=0;
const currentFromLocation=()=>{const x=decodeURIComponent(location.hash||'').replace(/^#/,'');return order.includes(x)?x:'top'};
function selectTab(id,scroll=false){
 active=id;
 tabs.querySelectorAll('button').forEach(b=>{
  const is=b.dataset.protoNav===id;b.setAttribute('aria-current',is?'page':'false');
  if(is && scroll && innerWidth<1000)b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
 });
}
function pageNode(id){return id.startsWith('page-')?site.querySelector('#'+CSS.escape(id)):site.querySelector('#'+CSS.escape(id==='top'?'hero':id));}
function showContent(id){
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
 window.scrollTo({top,behavior:'instant'});
 return node;
}
function go(id, {instant=false,replace=false}={}){
 if(!order.includes(id))return;
 const old=active;
 if(id===old && !instant){if(id==='top')window.scrollTo({top:0,behavior:'smooth'});return;}
 const n=++navToken;
 const forward=order.indexOf(id)>=order.indexOf(old);
 const oldNode=pageNode(old);
 const reduced=prefersReduced();
 selectTab(id,true);
 switching=true;
 if(!reduced && !instant){
  slide.classList.remove('is-running','is-backward');void slide.offsetWidth;
  if(!forward)slide.classList.add('is-backward');slide.classList.add('is-running');
  if(oldNode?.isConnected){const oldVisual=oldNode.matches('.dn-team-page,.dn-reviews-page')?(oldNode.querySelector(':scope > .dn-team-shell,:scope > .dn-review-shell')||oldNode):oldNode;oldVisual.animate([{transform:'translate3d(0,0,0)',opacity:1},{transform:`translate3d(${forward?-24:24}px,0,0)`,opacity:.65}],{duration:180,easing:'ease-out'});}
 }
 const commit=()=>{
  if(n!==navToken)return;
  const node=showContent(id);
  if(!reduced && !instant && node?.isConnected){const visual=node.matches('.dn-team-page,.dn-reviews-page')?(node.querySelector(':scope > .dn-team-shell,:scope > .dn-review-shell')||node):node;visual.animate([{transform:`translate3d(${forward?52:-52}px,0,0)`,opacity:.64},{transform:'translate3d(0,0,0)',opacity:1}],{duration:540,easing:'cubic-bezier(.22,1,.36,1)'});}
  switching=false;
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
   const e=site.querySelector('#'+id);if(e&&e.getBoundingClientRect().top<=limit)choice=id;
  }
  const c=site.querySelector('#contact');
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
window.__dnProto={order,go,setLanguage,version:'reference-prototype-1'};
})();