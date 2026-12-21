// Top bar as a tab bar. Buttons are plain labels inside the band; one key hangs out of the band, in a notch
// that the band's line draws around it, and holds the label of the page you are on. Going to another page
// slides the notch and the key over to that page's label; nothing is laid on top of the bar.
(()=>{
 const nav=document.querySelector('.navigation');
 if(!nav)return;
 const links=[...nav.querySelectorAll('.routes a')];
 const tools=[...nav.querySelectorAll('.preferences .press')].map(el=>({el,x:0,w:0}));
 const here=links.findIndex(a=>a.hasAttribute('aria-current'));
 if(here<0)return;
 const LINE=3,MARGIN=4,SHADOW=3,CORNER=5,FOOT=3,HANG=17,TIME=400,HOVER=340,SLIDE=500,STORE='nav:from';
 const OFF=MARGIN+LINE/2,RADIUS=CORNER+OFF;      // the line runs parallel to the key, so its corners share the key's centre
 const el=(tag,name,parent)=>{const e=document.createElement(tag);e.className=name;e.setAttribute('aria-hidden','true');parent?.append(e);return e};
 // The band and its line are built from plain boxes with rounded, bordered corners rather than a drawn path:
 // browsers smooth the edges of such boxes far better than they smooth arbitrary curves.
 // Around a notch: "top" is the band above it, "pocket" its ceiling and walls, "bend" the turn at each foot.
 const shape=el('span','shape'),key=el('span','key');
 const strips=[0,1,2].map(()=>el('span','band',shape));
 const pieces=[0,1].map(()=>({top:el('span','top',shape),pocket:el('span','pocket',shape),left:el('span','bend left',shape),right:el('span','bend right',shape)}));
 nav.prepend(shape,key);nav.classList.add('live');
 const n=v=>Math.round(v*100)/100;
 const mix=(a,b,t)=>a+(b-a)*t;
 const clamp=t=>Math.min(1,Math.max(0,t));
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 let spots=[],shift=[],width=0,band=0,drop=0,at=here,running=0,ox=0,oy=0,shadow=SHADOW;
 // Everything that stands still is laid on whole device pixels, whatever the screen's scale or the browser's
 // zoom: the line's thickness, its straight runs and the keys' edges. That is what keeps them crisp.
 const grid=(v,o)=>{const d=devicePixelRatio||1;return Math.round((o+v)*d)/d-o};
 const thick=()=>{const d=devicePixelRatio||1;return Math.max(1,Math.round(LINE*d))/d};
 const level=()=>{const t=thick();return{t,base:grid(band,oy)+t/2,top:grid(band+HANG-key.offsetHeight-OFF-LINE/2,oy)+t/2}};
 const wallL=(x,still)=>still?grid(x-OFF-LINE/2,ox)+thick()/2:x-OFF;
 const wallR=(x,still)=>still?grid(x+OFF-LINE/2,ox)+thick()/2:x+OFF;
 const place=(e,x,y,w,h)=>{const s=e.style;s.display='';s.left=n(x)+'px';s.top=n(y)+'px';s.width=n(w)+'px';s.height=n(h)+'px'};
 const hide=e=>{e.style.display='none'};

 // The band's line: straight, except where it climbs around the key, and around a button the pointer is on.
 // Each notch is given by the centre of its two walls (l, r) and of its ceiling (y).
 let cur={x:0,w:0},hint=null;                   // hint: the notch of the second key, while the pointer is on language or theme
 function paint(){
  const {t,base,top}=level(),half=t/2,FAR=80,SLACK=3;
  shape.style.setProperty('--line',t+'px');
  const notches=[{l:wallL(cur.x,!running),r:wallR(cur.x+cur.w,!running),y:top}];
  if(hint&&base-hint.y>.5)notches.push(hint);
  notches.sort((a,b)=>a.l-b.l);
  // The band hangs from the top of the window, a little in from its sides, with its two lower corners rounded.
  // Its sides are measured from the visible page, not from the bar's box, which also runs under a scrollbar.
  const small=width<=840,inset=small?8:14,x0=grid(inset-ox,ox),x1=grid(document.documentElement.clientWidth-inset-ox,ox),round=(small?10:14)+'px';
  strips[0].style.borderLeftWidth=strips[2].style.borderRightWidth=t+'px';
  strips[0].style.borderBottomLeftRadius=strips[2].style.borderBottomRightRadius=round;
  let from=x0;
  pieces.forEach((p,i)=>{
   const k=notches[i];
   if(!k){hide(p.top);hide(p.pocket);hide(p.left);hide(p.right);hide(strips[i]);return}
   const turn=Math.min(RADIUS,(base-k.y)/2),outer=turn+half,l=k.l-half-outer-SLACK,r=k.r+half+outer+SLACK;
   // The first strip's shadow leans right, so its end is tucked well under the bend.
   place(strips[i],from,-FAR,l+(i?1:4)-from,base+half+FAR);from=r-1;
   place(p.top,l-1,-FAR,r-l+2,Math.max(k.y+turn,Math.min(k.y+turn+2,base-half))+FAR);   // never down over the line beside a shallow notch
   place(p.pocket,k.l-half,k.y-half,k.r-k.l+t,base-turn-k.y+half);
   place(p.left,l,k.y+turn,k.l+half-l,base+half-k.y-turn);
   place(p.right,k.r-half,k.y+turn,r-k.r+half,base+half-k.y-turn);
   p.pocket.style.borderRadius=`${n(outer)}px ${n(outer)}px 0 0`;
   p.left.style.borderBottomRightRadius=p.right.style.borderBottomLeftRadius=n(Math.min(outer,FOOT+half))+'px';   // the feet turn tightly: a slot cut for the key
  });
  place(strips[2],from,-FAR,x1-from,base+half+FAR);
 }
 // Draws one frame: the key and its notch at x/w, each label between the band (0) and the key (1).
 // The key is solid ink, so a label on it takes the page's colour; it changes while it is faded out.
 function frame(x,w,down,fade){
  cur={x,w};paint();
  key.style.transform=`translateX(${n(x)}px)`;key.style.width=n(w)+'px';
  links.forEach((a,i)=>{shift[i]=drop*down[i];a.style.translate=down[i]?`0 ${n(shift[i])}px`:'';a.style.opacity=fade?n(fade[i]):'';a.style.color=down[i]>.5?'var(--bg)':''});
 }
 const rest=()=>frame(spots[at].x,spots[at].w,links.map((a,i)=>+(i===at)));
 function measure(){
  const box=nav.getBoundingClientRect();
  width=box.width;band=nav.clientHeight;ox=box.left;oy=box.top;
  shadow=Math.max(1,Math.round(SHADOW*(devicePixelRatio||1)))/(devicePixelRatio||1);nav.style.setProperty('--shadow',shadow+'px');
  spots=links.map(a=>{const r=a.getBoundingClientRect();const x=grid(r.left-box.left,ox);return{x,w:grid(r.right-box.left,ox)-x}});
  tools.forEach(t=>{const r=t.el.getBoundingClientRect();t.x=grid(r.left-box.left,ox);t.w=grid(r.right-box.left,ox)-t.x});
  const label=links[0].getBoundingClientRect(),k=key.getBoundingClientRect();
  drop=(k.top+k.height/2)-(label.top-(shift[0]||0)+label.height/2);     // from its place in the band to the centre of the key
  if(!running)rest();else paint();
 }
 // Moves the key from one label to another. The edge facing the way it is going sets off first and the other
 // follows, so the key and its notch stretch towards the new label and then gather themselves around it.
 // Each label steps a few pixels aside as it fades, and settles into its new place the same way: the one left
 // behind back in the band, the new one on the key. A faded label never has the line running through it.
 function slide(from,to){
  const id=++running,a=spots[from],b=spots[to],right=b.x>a.x,STEP=7;let start;
  const part=(p,t0,t1)=>ease(clamp((p-t0)/(t1-t0)));
  requestAnimationFrame(function step(now){
   if(id!==running)return;
   start??=now;
   const p=clamp((now-start)/TIME),lead=part(p,0,.74),trail=part(p,.26,1);
   const l=mix(a.x,b.x,right?trail:lead),r=mix(a.x+a.w,b.x+b.w,right?lead:trail);
   const down=[],fade=[];
   links.forEach((link,i)=>{
    if(i===from){const out=part(p,0,.24),back=part(p,.5,.86);
     down[i]=p<.4?1-out*STEP/drop:(1-back)*STEP/drop;fade[i]=p<.4?1-out:back}
    else if(i===to){const out=part(p,.06,.3),back=part(p,.56,.94);
     down[i]=p<.45?out*STEP/drop:1-(1-back)*STEP/drop;fade[i]=p<.45?1-out:back}
    else{down[i]=0;fade[i]=1}
   });
   frame(l,r-l,down,fade);
   if(p<1)requestAnimationFrame(step);else{running=0;at=to;rest()}
  });
 }

 // Language and theme share a second key. Under the pointer the bar opens a notch and that key drops into it
 // with the button's label; moving on to the other button slides the same key across, exactly like the page
 // links; leaving lets it rise back behind the line and the notch close.
 const second=key.cloneNode();
 second.classList.add('second');key.after(second);
 const part=(p,t0,t1)=>ease(clamp((p-t0)/(t1-t0)));
 const pop={open:0,goal:0,to:-1,from:-1,s:1,l:0,r:0,l0:0,r0:0,raf:0,last:0,timer:0};
 function hover(now){
  const dt=Math.max(0,Math.min(50,now-(pop.last||now)));pop.last=now;
  pop.open=pop.goal>pop.open?Math.min(1,pop.open+dt/HOVER):Math.max(0,pop.open-dt/HOVER);
  pop.s=Math.min(1,pop.s+dt/SLIDE);
  const e=ease(pop.open),t=tools[pop.to],p=pop.s,right=t.x>pop.l0,lead=part(p,0,.74),trail=part(p,.26,1),STEP=7;
  pop.l=mix(pop.l0,t.x,right?trail:lead);pop.r=mix(pop.r0,t.x+t.w,right?lead:trail);
  const {t:thickness,base,top}=level(),still=pop.s>=1&&pop.open===pop.goal;
  hint=e>.001?{l:wallL(pop.l,still),r:wallR(pop.r,still),y:mix(base,top,e)}:null;
  second.style.visibility=e>.001?'visible':'';
  second.style.transform=`translate(${n(pop.l)}px,${n(-(1-e)*drop)}px)`;second.style.width=n(pop.r-pop.l)+'px';
  // The key comes out from behind the line: only the part below the notch's ceiling shows. Its label turns
  // to the page's colour as the key comes to stand behind it.
  const height=second.offsetHeight,keyTop=band+HANG-height-(1-e)*drop,edge=hint?hint.y+thickness/2+MARGIN:keyTop+height;
  const cut=Math.max(0,Math.min(height,edge-keyTop)),cover=clamp((keyTop+height/2-edge)/10+.5);
  second.style.clipPath=cut>.01?`inset(${n(cut)}px 0 0 0)`:'';
  tools.forEach((tool,i)=>{
   let down=0,fade=1;
   if(i===pop.to){
    if(p<1&&pop.from>=0){const out=part(p,.06,.3),back=part(p,.56,.94);down=p<.45?out*STEP/drop:1-(1-back)*STEP/drop;fade=p<.45?1-out:back}
    else down=1;
   }else if(i===pop.from&&p<1){const out=part(p,0,.24),back=part(p,.5,.86);down=p<.4?1-out*STEP/drop:(1-back)*STEP/drop;fade=p<.4?1-out:back}
   tool.el.style.translate=down*e?`0 ${n(drop*e*down)}px`:'';tool.el.style.opacity=fade<1?n(fade):'';
   tool.el.style.color=down>.5&&cover>0?`color-mix(in srgb,var(--bg) ${n(cover*100)}%,var(--ink))`:'';
  });
  paint();
  if(pop.open!==pop.goal||pop.s<1)pop.raf=requestAnimationFrame(hover);
  else{pop.raf=0;pop.last=0;if(!pop.open){pop.to=pop.from=-1}}
 }
 const wake=()=>{if(!pop.raf)pop.raf=requestAnimationFrame(hover)};
 function enter(i){
  clearTimeout(pop.timer);
  if(pop.to<0||pop.open<=0){pop.to=i;pop.from=-1;pop.s=1;pop.l0=pop.l=tools[i].x;pop.r0=pop.r=tools[i].x+tools[i].w}
  else if(i!==pop.to){pop.from=pop.to;pop.to=i;pop.s=0;pop.l0=pop.l;pop.r0=pop.r}
  pop.goal=1;wake();
 }
 const leave=()=>{clearTimeout(pop.timer);pop.timer=setTimeout(()=>{pop.goal=0;wake()},90)};
 if(matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches)tools.forEach((t,i)=>{
  t.el.addEventListener('pointerenter',()=>enter(i));t.el.addEventListener('pointerleave',leave);
 });

 const watch=new ResizeObserver(measure);
 watch.observe(nav);links.forEach(a=>watch.observe(a));tools.forEach(t=>watch.observe(t.el));
 addEventListener('resize',measure);document.fonts?.ready.then(measure);measure();

 // The page changes at once; the bar is held still across the change and finishes the move on the new page.
 // Every way out of a page counts, not only the bar's own links: a card, the "Articles" tab on the home card,
 // the browser's back button. Each page leaves a note of which label held the key; the next one starts there.
 let from=-1;
 try{
  const [index,when]=(sessionStorage.getItem(STORE)??'').split(':').map(Number);
  sessionStorage.removeItem(STORE);
  if(Date.now()-when<4000)from=index;           // an old note means the visitor went elsewhere in between
 }catch{}
 if(from>=0&&from<links.length&&from!==here&&!matchMedia('(prefers-reduced-motion:reduce)').matches){at=from;rest();slide(from,here)}
 addEventListener('pagehide',()=>{try{sessionStorage.setItem(STORE,here+':'+Date.now())}catch{}});
 addEventListener('pageshow',e=>{if(e.persisted){running=0;at=here;rest()}});
})();
