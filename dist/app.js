const root=document.documentElement;
const $=s=>document.querySelector(s);
const isEN=()=>root.lang==='en';
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const popup=$('dialog');
const headings=()=>[...document.querySelectorAll('.prose[lang="'+root.lang+'"] h2')];
function refresh(){
 const switchLabel=isEN()?'Mudar para português':'Switch to English';
 $('#language').setAttribute('aria-label',switchLabel);
 $('#language').title=switchLabel;
 $('#theme').setAttribute('aria-label',isEN()?'Toggle theme':'Alternar tema');
 $('#theme').setAttribute('aria-pressed',root.dataset.theme==='dark');
 if(popup)$('#close').setAttribute('aria-label',isEN()?'Close':'Fechar');
}
function language(lang){
 if(root.lang===lang)return;
 const idx=headings().findIndex(h=>h.id===decodeURI(location.hash.slice(1)));
 const old=document.querySelector('.prose[lang="'+root.lang+'"]');
 const ratio=old?(scrollY-old.offsetTop)/old.offsetHeight:0;
 root.lang=lang;save('lang',isEN()?'en':'pt');refresh();
 if(popup)buildIndex();
 const target=headings()[idx];
 if(target)history.replaceState(null,'','#'+target.id);
 if(old&&ratio>0){
  const current=$('.prose[lang="'+root.lang+'"]');
  scrollTo(0,current.offsetTop+ratio*current.offsetHeight);
 }
}
$('#language').onclick=()=>language(isEN()?'pt-BR':'en');
let fading=0;
$('#theme').onclick=()=>{
 // While the colours change, keys and cards follow the page's slow fade instead of their own quick one.
 root.dataset.fading='';clearTimeout(fading);fading=setTimeout(()=>{delete root.dataset.fading},450);
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
 save('theme',root.dataset.theme);refresh();
};
const indexList=$('#toc-links');
let sections=[],links=[],selected=null,locked=null,queued=false;
function selectLink(link){
 if(selected===link)return;
 if(selected)selected.removeAttribute('aria-current');
 if(link)link.setAttribute('aria-current','location');
 selected=link;
}
function updateIndex(){
 queued=false;
 if(locked||!sections.length||!indexList.getClientRects().length)return;
 const bottom=scrollY+innerHeight>=root.scrollHeight-2;
 let n=bottom?sections.length-1:0;
 if(!bottom)sections.forEach((section,i)=>{
  if(section.getBoundingClientRect().top<=80)n=i;
 });
 selectLink(links[n]);
}
function queueIndex(){
 if(!queued){queued=true;requestAnimationFrame(updateIndex)}
}
function buildIndex(){
 locked=null;
 sections=headings();
 links=sections.map(section=>{
  const link=document.createElement('a');
  link.textContent=section.textContent;
  link.href='#'+section.id;
  link.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   locked=link;
   selectLink(link);
  };
  return link;
 });
 indexList.replaceChildren(...links.map(link=>{
  const li=document.createElement('li');
  li.append(link);
  return li;
 }));
 $('.toc').hidden=!links.length;
 queueIndex();
}
if(popup){
 if(location.hash.startsWith('#en-'))root.lang='en';
 if(location.hash.startsWith('#pt-'))root.lang='pt-BR';
 buildIndex();
 const unlock=()=>{locked=null;queueIndex()};
 for(const type of ['wheel','touchstart','pointerdown','popstate']){
  addEventListener(type,unlock,{passive:true});
 }
 addEventListener('keydown',e=>{
  if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Tab'].includes(e.key))unlock();
 });
 $('.back-top').addEventListener('click',unlock);
 addEventListener('scroll',queueIndex,{passive:true});
 addEventListener('resize',unlock);
 addEventListener('load',queueIndex);
 document.querySelectorAll('.prose img').forEach(img=>{
  img.tabIndex=0;img.setAttribute('role','button');
  img.onclick=()=>{
   $('dialog img').src=img.src;$('dialog img').alt=img.alt;
   popup.showModal();
  };
  img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}};
 });
 popup.onclick=()=>popup.close();
}
refresh();
