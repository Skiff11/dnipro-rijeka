/* Dnipro / Rijeka: footer social hub (non-invasive preview enhancement). */
(()=>{
'use strict';
const root=document.getElementById('publicSite');
const footer=root?.querySelector(':scope > footer.footer');
if(!root||!footer||footer.querySelector('#dn-social-feed'))return;
const facebookUrl='https://www.facebook.com/share/g/1DWaWAJCNk/';
const youtubeUrl='https://www.youtube.com/@UKPDDnjiproRijeka';
const translations={
 uk:{eyebrow:'ЗАЛИШАЙМОСЯ НА ЗВ’ЯЗКУ',head:'Ми в соцмережах',facebook:'Facebook · спільнота',youtube:'YouTube · канал',group:'Спільнота «Дніпро» — Рієка',groupNotice:'Це посилання веде на Facebook-групу. Facebook не дозволяє автоматично виводити її два останні дописи через офіційний віджет. Нові публікації можна переглянути безпосередньо в групі.',fbOpen:'Відкрити Facebook ↗',youtubeOpen:'Перейти на YouTube ↗',latest:'Останнє відео',waiting:'Очікуємо першого автоматичного оновлення з YouTube.',missing:'Останнє відео поки не вдалося отримати. Відкрийте канал, щоб побачити нові публікації.',updated:'Оновлено',play:'Відтворити останнє відео',pageFeed:'Публікації Facebook'},
 hr:{eyebrow:'OSTANIMO U KONTAKTU',head:'Pratite nas',facebook:'Facebook · zajednica',youtube:'YouTube · kanal',group:'Zajednica „Dnjipro” — Rijeka',groupNotice:'Ova poveznica vodi na Facebook grupu. Facebook ne dopušta automatski prikaz njezine dvije najnovije objave putem službenog dodatka. Najnovije objave dostupne su u grupi.',fbOpen:'Otvori Facebook ↗',youtubeOpen:'Posjeti YouTube ↗',latest:'Najnoviji video',waiting:'Čekamo prvu automatsku sinkronizaciju s YouTubeom.',missing:'Najnoviji video trenutačno nije dostupan. Otvorite kanal za nove objave.',updated:'Ažurirano',play:'Pokreni najnoviji video',pageFeed:'Objave na Facebooku'},
 en:{eyebrow:'STAY CONNECTED',head:'Follow our community',facebook:'Facebook · community',youtube:'YouTube · channel',group:'Dnipro — Rijeka community',groupNotice:'This link is a Facebook group. Meta does not offer an official way to automatically display its two newest posts on this website. Open the group to see its latest posts.',fbOpen:'Open Facebook ↗',youtubeOpen:'Visit YouTube ↗',latest:'Latest video',waiting:'Waiting for the first automatic YouTube refresh.',missing:'Could not fetch the latest video yet. Visit the channel to see new uploads.',updated:'Updated',play:'Play the latest video',pageFeed:'Facebook posts'}
};
const hub=document.createElement('section');
hub.id='dn-social-feed';
hub.setAttribute('aria-label','Соціальні мережі');
hub.innerHTML=`
 <header class="dn-social-head"><div><span class="dn-social-eyebrow" data-dn-social="eyebrow"></span><h2 data-dn-social="head"></h2></div></header>
 <div class="dn-social-grid">
  <article class="dn-social-card dn-social-card--fb">
   <div class="dn-social-cover">
    <span class="dn-social-brand" aria-hidden="true">f</span>
    <div class="dn-social-cover-text"><span class="dn-social-platform" data-dn-social="facebook"></span><h3 data-dn-social="group"></h3><div class="dn-social-handle">facebook.com · Dnjipro Rijeka</div></div>
   </div>
   <div class="dn-social-body"><div class="dn-social-fb-feed"></div><a class="dn-social-link" href="${facebookUrl}" target="_blank" rel="noopener noreferrer" data-dn-social="fbOpen"></a></div>
  </article>
  <article class="dn-social-card dn-social-card--yt">
   <div class="dn-social-cover">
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
footer.insertBefore(hub,footer.firstChild);
let data=null;
function language(){return ['uk','hr','en'].includes(root.dataset.dnActiveLang)?root.dataset.dnActiveLang:'uk'}
function emptyMessage(parent,message){
 parent.replaceChildren();
 const empty=document.createElement('div');empty.className='dn-social-empty';
 const symbol=document.createElement('div');symbol.textContent='◌';symbol.setAttribute('aria-hidden','true');symbol.style.fontSize='33px';
 const p=document.createElement('div');p.textContent=message;empty.append(symbol,p);parent.append(empty);
}
function render(){
 const l=language(),t=translations[l];
 hub.querySelectorAll('[data-dn-social]').forEach(el=>{const k=el.dataset.dnSocial;if(t[k])el.textContent=t[k]});
 hub.setAttribute('aria-label',t.head);
 const fb=hub.querySelector('.dn-social-fb-feed');
 if(data?.facebook?.type==='page' && /^https:\/\/(www\.)?facebook\.com\//.test(data.facebook.page_url||'')){
  if(!fb.querySelector('iframe')){
   fb.replaceChildren();
   const frame=document.createElement('iframe');frame.className='dn-social-fb-iframe';frame.title=t.pageFeed;
   const addr=data.facebook.page_url;frame.src='https://www.facebook.com/plugins/page.php?href='+encodeURIComponent(addr)+'&tabs=timeline&width=480&height=440&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=false';
   frame.loading='lazy';frame.setAttribute('allow','encrypted-media; clipboard-write; web-share');
   fb.append(frame);
  } else fb.querySelector('iframe').title=t.pageFeed;
 }else{
  if(fb.dataset.dnSocialLang!==l){emptyMessage(fb,t.groupNotice);fb.dataset.dnSocialLang=l;}
 }
 const title=hub.querySelector('.dn-social-yt-title'),brand=hub.querySelector('.dn-social-yt-brand');
 if(data?.youtube?.channel_title)title.textContent=data.youtube.channel_title;
 if(data?.youtube?.avatar_url && /^https:\/\//.test(data.youtube.avatar_url) && !brand.querySelector('img')){
  const img=document.createElement('img');img.alt='';img.loading='lazy';img.src=data.youtube.avatar_url;img.referrerPolicy='no-referrer';brand.replaceChildren(img);
 }
 const ybox=hub.querySelector('.dn-social-yt-feed'),v=data?.youtube?.video;
 const dateEl=hub.querySelector('.dn-social-lastcheck');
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
new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['data-dn-active-lang']});
render();
// Pages and browser caches are not authorities for live YouTube information.
// A scheduled workflow updates social-data.json; fetch this with cache disabled.
fetch('./social-data.json?socialsync='+Date.now(),{cache:'no-store'})
 .then(r=>{if(!r.ok)throw Error('Feed unavailable');return r.json()})
 .then(x=>{if(x && x.schema===1){data=x;render();}})
 .catch(()=>{data={youtube:{last_checked:'unavailable'}};render();});
})();