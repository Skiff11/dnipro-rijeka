/* Dnipro / Rijeka: footer social hub (non-invasive preview enhancement). */
(()=>{
'use strict';
const root=document.getElementById('publicSite');
const footer=root?.querySelector(':scope > footer.footer');
if(!root||!footer||footer.querySelector('#dn-social-feed'))return;
const facebookUrl='https://www.facebook.com/groups/611586899868948/';
const facebookGroupName='Фестивалі- конкурси "Дніпро"-Рієка(Хорватія)';
const youtubeUrl='https://www.youtube.com/@UKPDDnjiproRijeka';
const scriptBase=document.currentScript?.src||new URL('preview/social-panel.js',document.baseURI).href;
const socialLogoUrl=new URL('../assets/images/800bde911ee5bca5.webp',scriptBase).href;
const socialFeedUrl=new URL('social-data.json',scriptBase).href;
const facebookMessages={
 uk:{last:'Останній допис групи',cached:'Останній доступний допис',empty:'Найновіші публікації можна переглянути у Facebook. Автоматичне завантаження дописів поки не підключене.',unavailable:'Зараз не вдається завантажити публікації групи. Перегляньте їх у Facebook.',read:'Переглянути допис ↗',date:'Опубліковано',source:'Із відкритої Facebook-групи'},
 hr:{last:'Najnovija objava grupe',cached:'Posljednja dostupna objava',empty:'Najnovije objave dostupne su na Facebooku. Automatsko učitavanje još nije povezano.',unavailable:'Objave grupe trenutačno nisu dostupne. Pogledajte ih na Facebooku.',read:'Otvori objavu ↗',date:'Objavljeno',source:'Iz javne Facebook grupe'},
 en:{last:'Latest group post',cached:'Most recently available post',empty:'Recent posts are available in Facebook. Automatic group feed access has not been connected yet.',unavailable:'Group updates are temporarily unavailable. View them on Facebook.',read:'View post ↗',date:'Published',source:'From the public Facebook group'}
};
const translations={
 uk:{eyebrow:'ЗАЛИШАЙМОСЯ НА ЗВ’ЯЗКУ',head:'Ми в соцмережах',facebook:'Facebook · спільнота',youtube:'YouTube · канал',group:facebookGroupName,groupIntro:'Спільнота української культури в Рієці. Події, новини й спілкування — у нашій Facebook-групі.',groupType:'Група у Facebook',viewGroup:'Переглянути групу ↗',fbOpen:'Відкрити Facebook ↗',youtubeOpen:'Перейти на YouTube ↗',latest:'Останнє відео',waiting:'Очікуємо першого автоматичного оновлення з YouTube.',missing:'Останнє відео поки не вдалося отримати. Відкрийте канал, щоб побачити нові публікації.',updated:'Оновлено',play:'Відтворити останнє відео',pageFeed:'Публікації Facebook'},
 hr:{eyebrow:'OSTANIMO U KONTAKTU',head:'Pratite nas',facebook:'Facebook · zajednica',youtube:'YouTube · kanal',group:facebookGroupName,groupIntro:'Zajednica ukrajinske kulture u Rijeci. Događanja, novosti i razgovori nalaze se u našoj Facebook grupi.',groupType:'Facebook grupa',viewGroup:'Pogledaj grupu ↗',fbOpen:'Otvori Facebook ↗',youtubeOpen:'Posjeti YouTube ↗',latest:'Najnoviji video',waiting:'Čekamo prvu automatsku sinkronizaciju s YouTubeom.',missing:'Najnoviji video trenutačno nije dostupan. Otvorite kanal za nove objave.',updated:'Ažurirano',play:'Pokreni najnoviji video',pageFeed:'Objave na Facebooku'},
 en:{eyebrow:'STAY CONNECTED',head:'Follow our community',facebook:'Facebook · community',youtube:'YouTube · channel',group:facebookGroupName,groupIntro:'A community for Ukrainian culture in Rijeka. Find events, updates and conversations in our Facebook group.',groupType:'Facebook group',viewGroup:'View group ↗',fbOpen:'Open Facebook ↗',youtubeOpen:'Visit YouTube ↗',latest:'Latest video',waiting:'Waiting for the first automatic YouTube refresh.',missing:'Could not fetch the latest video yet. Visit the channel to see new uploads.',updated:'Updated',play:'Play the latest video',pageFeed:'Facebook posts'}
};
const hub=document.createElement('section');
hub.id='dn-social-feed';
hub.setAttribute('aria-label','Соціальні мережі');
hub.innerHTML=`
 <header class="dn-social-head"><div><span class="dn-social-eyebrow" data-dn-social="eyebrow"></span><h2 data-dn-social="head"></h2></div></header>
 <div class="dn-social-grid">
  <article class="dn-social-card dn-social-card--fb">
   <div class="dn-social-fb-profile">
    <a href="${facebookUrl}" target="_blank" rel="noopener noreferrer" class="dn-social-fb-cover" aria-label="Facebook">
     <span class="dn-social-fb-cover-symbol" aria-hidden="true">Facebook</span>
     <span class="dn-social-fb-cover-label">Facebook</span>
    </a>
    <div class="dn-social-fb-profile-info">
     <div class="dn-social-fb-avatar" aria-hidden="true"><img src="${socialLogoUrl}" width="70" height="70" alt="" loading="lazy" /></div>
     <span class="dn-social-fb-type" data-dn-social="groupType"></span>
     <h3 class="dn-social-fb-group-title" data-dn-social="group"></h3>
     <p class="dn-social-fb-intro" data-dn-social="groupIntro"></p>
    </div>
    <div class="dn-social-fb-latest" aria-live="polite"></div>
    <div class="dn-social-fb-footer">
     <a class="dn-social-link dn-social-fb-link" href="${facebookUrl}" target="_blank" rel="noopener noreferrer" data-dn-social="viewGroup"></a>
    </div>
   </div>
  </article>
  <article class="dn-social-card dn-social-card--yt">
   <div class="dn-social-cover">
    <span class="dn-social-yt-cover-word" aria-hidden="true">YouTube</span>
    <span class="dn-social-brand dn-social-yt-brand" aria-hidden="true">▶</span>
    <div class="dn-social-cover-text"><span class="dn-social-platform" data-dn-social="youtube"></span><h3 class="dn-social-yt-title">Дніпро — Рієка</h3><div class="dn-social-handle">@UKPDDnjiproRijeka</div></div>
   </div>
   <div class="dn-social-body">
    <div class="dn-social-meta"><strong data-dn-social="latest"></strong><time class="dn-social-lastcheck"></time></div>
    <div class="dn-social-yt-feed"></div>
    <a class="dn-social-link" href="${youtubeUrl}" target="_blank" rel="noopener noreferrer" data-dn-social="youtubeOpen"></a>
   </div>
  </article>
 </div>`;
// Reuse the social hub as the Contact navigation destination without
// adding another section or leaving an empty gap in the homepage.
if(!root.querySelector('#contact')){
 const target=document.createElement('span');
 target.id='contact';
 target.setAttribute('aria-hidden','true');
 target.style.cssText='position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none';
 hub.style.position='relative';
 hub.prepend(target);
}
footer.insertBefore(hub,footer.firstChild);

/* v46: live social cards in the new Contact subpage while preserving the
   original footer copy on Home. Both panels have independent video controls. */
const contactPage=root.querySelector('#page-contact[data-subpage="true"]');
const contactHub=contactPage?hub.cloneNode(true):null;
if(contactHub){
 contactHub.id='dn-social-feed-contact';
 contactHub.querySelector('#contact')?.remove();
 contactPage.querySelector('.dn-contact-page-content')?.append(contactHub);
}

/* The footer social hub stays on Home, not the other subpages. */
function syncSocialRoute(){
 // Only hide Home's footer after the native page change has committed.
 const route=root.dataset.dnActivePage||'home';
 const isSubpage=route.startsWith('page-');
 hub.hidden=isSubpage;
 hub.setAttribute('aria-hidden',String(isSubpage));
}
new MutationObserver(syncSocialRoute).observe(root,{attributes:true,attributeFilter:['data-dn-proto-page','data-dn-active-page']});
window.addEventListener('hashchange',syncSocialRoute);
window.addEventListener('popstate',syncSocialRoute);
syncSocialRoute();

let data=null;
function language(){return ['uk','hr','en'].includes(root.dataset.dnActiveLang)?root.dataset.dnActiveLang:'uk'}
function emptyMessage(parent,message){
 parent.replaceChildren();
 const empty=document.createElement('div');empty.className='dn-social-empty';
 const symbol=document.createElement('div');symbol.textContent='◌';symbol.setAttribute('aria-hidden','true');symbol.style.fontSize='33px';
 const p=document.createElement('div');p.textContent=message;empty.append(symbol,p);parent.append(empty);
}
function renderFacebook(lang,panel){
 const container=panel.querySelector('.dn-social-fb-latest');
 if(!container)return;
 const t=facebookMessages[lang],group=data?.facebook||{},post=group.last_post;
 container.replaceChildren();
 const validLink=post&&typeof post.url==='string'&&/^https:\/\/(?:[a-z0-9-]+\.)?facebook\.com\//i.test(post.url);
 if(!validLink){
  // A short, informative fallback, not a fake post or an oversized error box.
  const subtitle=document.createElement('p');subtitle.className='dn-social-fb-hint';
  subtitle.textContent=({uk:'Оголошення, зустрічі та нові дописи — у нашій Facebook-групі.',
    hr:'Najave, susreti i nove objave dostupni su u našoj Facebook grupi.',
    en:'Announcements, events and new posts are available in our Facebook group.'})[lang];
  container.append(subtitle);return;
 }
 const heading=document.createElement('div');heading.className='dn-social-fb-latest-heading';
 const title=document.createElement('strong');title.textContent=group.sync_status==='ok'?t.last:t.cached;
 const origin=document.createElement('span');origin.textContent=t.source;
 heading.append(title,origin);container.append(heading);
 const article=document.createElement('div');article.className='dn-social-fb-post';
 const meta=document.createElement('div');meta.className='dn-social-fb-post-meta';
 if(post.author_name&&typeof post.author_name==='string'&&!/^user_[a-z0-9]+$/i.test(post.author_name)){
  const author=document.createElement('strong');author.textContent=post.author_name;meta.append(author);
 }
 const rawDate=typeof post.published_at==='string'?Date.parse(post.published_at):NaN;
 if(Number.isFinite(rawDate)){
  const time=document.createElement('time');time.dateTime=post.published_at;
  time.textContent=t.date+': '+new Date(rawDate).toLocaleDateString(lang==='uk'?'uk-UA':lang==='hr'?'hr-HR':'en-GB',{day:'numeric',month:'long',year:'numeric'});
  meta.append(time);
 }
 if(meta.childNodes.length)article.append(meta);
 if(typeof post.text==='string'&&post.text.trim()){
  const p=document.createElement('p');p.className='dn-social-fb-post-text';
  const full=post.text.trim();p.textContent=full.length>370?full.slice(0,370).trimEnd()+'…':full;
  article.append(p);
 }
 if(typeof post.image_url==='string'&&/^https:\/\//.test(post.image_url)){
  const media=document.createElement('a');media.className='dn-social-fb-post-media';
  media.href=post.url;media.target='_blank';media.rel='noopener noreferrer';media.setAttribute('aria-label',t.read);
  const img=document.createElement('img');img.src=post.image_url;img.loading='lazy';img.alt='';
  img.addEventListener('error',()=>media.remove(),{once:true});
  media.append(img);article.append(media);
 }
 const open=document.createElement('a');open.className='dn-social-fb-post-link dn-social-link';
 open.href=post.url;open.target='_blank';open.rel='noopener noreferrer';open.textContent=t.read;
 article.append(open);container.append(article);
}
function renderPanel(panel,l,t){
 panel.querySelectorAll('[data-dn-social]').forEach(el=>{const k=el.dataset.dnSocial;if(t[k])el.textContent=t[k]});
 panel.setAttribute('aria-label',t.head);
 renderFacebook(l,panel);
 const title=panel.querySelector('.dn-social-yt-title'),brand=panel.querySelector('.dn-social-yt-brand');
 if(data?.youtube?.channel_title)title.textContent=data.youtube.channel_title;
 if(data?.youtube?.avatar_url && /^https:\/\//.test(data.youtube.avatar_url) && !brand.querySelector('img')){
  const img=document.createElement('img');img.alt='';img.loading='lazy';img.src=data.youtube.avatar_url;img.referrerPolicy='no-referrer';brand.replaceChildren(img);
 }
 const ybox=panel.querySelector('.dn-social-yt-feed'),v=data?.youtube?.video;
 const dateEl=panel.querySelector('.dn-social-lastcheck');
 if(data?.youtube?.last_success){
  try{dateEl.textContent=t.updated+': '+new Date(data.youtube.last_success).toLocaleDateString(l==='uk'?'uk-UA':l==='hr'?'hr-HR':'en-GB');dateEl.dateTime=data.youtube.last_success;}catch(_){dateEl.textContent=''}
 }else dateEl.textContent='';
 if(v && /^[a-zA-Z0-9_-]{11}$/.test(v.id)){
  if(ybox.dataset.videoId!==v.id){
   ybox.replaceChildren();
   const frame=document.createElement('div');frame.className='dn-social-video';
   const btn=document.createElement('button');btn.type='button';
   btn.setAttribute('aria-label',t.play);
   const thumb=document.createElement('img');thumb.loading='lazy';thumb.alt='';thumb.src='https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg';
   const play=document.createElement('span');play.className='dn-social-play';play.textContent='▶';
   btn.append(thumb,play);
   btn.addEventListener('click',()=>{
    const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1';iframe.title=v.title||t.latest;iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';iframe.allowFullscreen=true;frame.replaceChildren(iframe);
   });
   frame.append(btn);
   const h=document.createElement('h4');h.className='dn-social-video-title';h.textContent=v.title||t.latest;
   ybox.append(frame,h);ybox.dataset.videoId=v.id;
  }
  const playBtn=ybox.querySelector('.dn-social-video button');
  if(playBtn)playBtn.setAttribute('aria-label',t.play);
 }else if(ybox.dataset.dnSocialLang!==l){
  emptyMessage(ybox,data?.youtube?.last_checked?t.missing:t.waiting);
  ybox.dataset.dnSocialLang=l;
 }
}
function render(){
 const l=language(),t=translations[l];
 renderPanel(hub,l,t);
 if(contactHub)renderPanel(contactHub,l,t);
}
new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['data-dn-active-lang']});
render();
// Pages and browser caches are not authorities for live YouTube information.
// A scheduled workflow updates social-data.json; fetch this with cache disabled.
fetch(socialFeedUrl+'?socialsync='+Date.now(),{cache:'no-store'})
 .then(r=>{if(!r.ok)throw Error('Feed unavailable');return r.json()})
 .then(x=>{if(x && x.schema===1){data=x;render();}})
 .catch(()=>{data={youtube:{last_checked:'unavailable'}};render();});
})();