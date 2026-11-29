/* DNIPRO preview-only enhancement v1.2 */
(()=>{
'use strict';
const site=document.getElementById('publicSite'),hero=site?.querySelector('#hero');
if(!site||!hero)return;
const translations={uk:'Дізнатися більше',hr:'Saznajte više',en:'Discover more'};
function arrange(){
const content=hero.querySelector('.hero-content'),cta=content?.querySelector('.dn-proto-primary');
if(!content||!cta)return;
let row=content.querySelector('.dn-proto-cta-row');
if(!row){row=document.createElement('div');row.className='dn-proto-cta-row';cta.before(row);row.appendChild(cta)}
else if(cta.parentElement!==row)row.insertBefore(cta,row.firstChild);
const social=hero.querySelector('.dn-home-social');
if(social&&social.parentElement!==row){row.appendChild(social);social.dataset.protoVisible='1'}
const lang=site.dataset.dnActiveLang||'uk',label=cta.querySelector('[data-proto-text="more"]');
const word=translations[lang]||translations.uk;
if(label&&label.textContent!==word)label.textContent=word;
}
new MutationObserver(arrange).observe(hero,{childList:true,subtree:true});
new MutationObserver(arrange).observe(site,{attributes:true,attributeFilter:['data-dn-active-lang']});
arrange();requestAnimationFrame(arrange);window.addEventListener('load',arrange,{once:true});
})();