/* AF Valtier : animations et interactions des pages intérieures */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

requestAnimationFrame(()=>document.body.classList.add("ready"));

/* grand logo du pied de page */
{const m=$("#mega");if(m)m.innerHTML=[..."AF VALTIER"].map((c,i)=>`<span style="transition-delay:${i*.05}s">${c===" "?"&nbsp;":c}</span>`).join("")}

/* révélations */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15,rootMargin:"0px 0px -5% 0px"});
$$(".rv,.lines,#mega,.phimg,.tl article").forEach(el=>io.observe(el));
const mio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.querySelectorAll(":scope>.mask").forEach(m=>m.classList.add("in"));mio.unobserve(e.target)}}),{threshold:.05});
[...new Set($$(".mask").map(m=>m.parentElement))].forEach(p=>mio.observe(p));

/* menu plein écran */
{const b=$("#mbtn"),m=$("#menu");if(b&&m){const set=o=>{m.classList.toggle("open",o);b.setAttribute("aria-expanded",o);m.setAttribute("aria-hidden",!o);document.body.classList.toggle("lock",o);b.querySelector("em").textContent=o?"Fermer":"Menu";const [a,c]=b.querySelectorAll(".burger i");a.style.transform=o?"translateY(5px) rotate(45deg)":"";c.style.transform=o?"translateY(-5px) rotate(-45deg)":"";c.style.width=o?"100%":"";$("#hd").classList.toggle("onDark",o)};
 b.addEventListener("click",()=>set(!m.classList.contains("open")));
 m.querySelectorAll("nav>a").forEach((a,i)=>{a.querySelector("span").style.transitionDelay=(.25+i*.06)+"s";a.querySelector("small").style.transitionDelay=(.35+i*.06)+"s";a.addEventListener("click",()=>set(false))});
 addEventListener("keydown",e=>{if(e.key==="Escape")set(false)})}}

/* curseur */
{const c=$("#cur");if(c&&matchMedia("(hover:hover)").matches){const lab=c.querySelector("span");let x=-100,y=-100,cx=x,cy=y;
 addEventListener("pointermove",e=>{x=e.clientX;y=e.clientY;const t=e.target.closest("[data-cur],a.post,.mcard");c.classList.toggle("big",!!t);if(t)lab.textContent=t.dataset.cur||"Voir";c.classList.toggle("light",!!e.target.closest("footer,#menu,.phero.dark,.cta-band"))});
 (function loop(){cx+=(x-cx)*.2;cy+=(y-cy)*.2;c.style.transform=`translate(${cx}px,${cy}px)`;requestAnimationFrame(loop)})()}}

/* boutons magnétiques */
$$(".cta,#top").forEach(b=>{b.addEventListener("pointermove",e=>{if(RM)return;const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.18}px ${(e.clientY-r.top-r.height/2)*.25}px`});b.addEventListener("pointerleave",()=>b.style.translate="")});

/* retour en haut */
{const t=$("#top");if(t)t.addEventListener("click",()=>scrollTo({top:0,behavior:"smooth"}))}

/* accordéons : un seul ouvert par groupe */
$$(".acc[data-one]").forEach(g=>g.addEventListener("toggle",e=>{if(e.target.open)g.querySelectorAll("details[open]").forEach(d=>d!==e.target&&(d.open=false))},true));

/* filtres (montres, journal, faq) */
$$("[data-filter]").forEach(grp=>{const tgt=$(grp.dataset.filter);grp.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;grp.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));const k=b.dataset.k;tgt.querySelectorAll("[data-tags]").forEach(el=>{const show=k==="tout"||el.dataset.tags.split(" ").includes(k);el.classList.toggle("hide",!show)})})});

/* sommaire actif (service, légal) */
{const links=$$(".toc a");if(links.length){const secs=links.map(a=>$(a.getAttribute("href")));const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id))}}),{rootMargin:"-30% 0px -60% 0px"});secs.forEach(s=>s&&so.observe(s))}}

/* formulaires de démo */
$$("form[data-demo]").forEach(f=>f.addEventListener("submit",e=>{e.preventDefault();const out=f.querySelector("[role=status]");if(out)out.textContent=f.dataset.demo;f.reset();f.querySelectorAll("[aria-pressed=true]").forEach(b=>b.setAttribute("aria-pressed","false"))}));

/* boutons à choix unique (créneaux, matière…) */
$$("[data-single]").forEach(g=>g.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));g.dispatchEvent(new CustomEvent("pick",{detail:b}))}));

/* boucle de défilement */
const hd=$("#hd"),prog=$("#prog"),tc=$("#tc"),topb=$("#top"),tl=$(".tl");let lastY=scrollY;
function frame(){const y=scrollY,H=document.documentElement.scrollHeight-innerHeight,p=H>0?y/H:0;
 if(prog)prog.style.transform=`scaleX(${p})`;
 if(hd){hd.classList.toggle("solid",y>40);hd.classList.toggle("hide",y>lastY&&y>400&&!$("#menu").classList.contains("open"));
  const dk=$$("[data-dark='1'],footer,.cta-band").some(s=>{const r=s.getBoundingClientRect();return r.top<40&&r.bottom>40});hd.classList.toggle("onDark",(dk&&y<=40)||$("#menu").classList.contains("open"))}
 lastY=y;
 if(tc)tc.style.strokeDashoffset=157*(1-p);if(topb)topb.classList.toggle("show",y>innerHeight*.8);
 if(tl){const r=tl.getBoundingClientRect(),k=clamp((innerHeight*.6-r.top)/r.height);tl.querySelector(".fill").style.height=k*100+"%"}
 if(!RM)$$(".mask.in .par").forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;el.style.translate=`0 ${(r.top+r.height/2-innerHeight/2)/innerHeight*-7}%`});
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
}
