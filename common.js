/* AF Valtier : éléments communs à toutes les pages (langue, cookies, lettre, page active) */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* message éphémère */
let tt;
window.afToast=msg=>{const t=$("#toast");if(!t)return;t.textContent=msg;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2800)};

/* sélecteur de langue */
{const w=$(".lang"),b=$("#langb");if(w&&b){
 b.addEventListener("click",e=>{e.stopPropagation();const o=!w.classList.contains("open");w.classList.toggle("open",o);b.setAttribute("aria-expanded",o)});
 addEventListener("click",()=>{w.classList.remove("open");b.setAttribute("aria-expanded","false")});
 $$("#lmenu button").forEach(x=>x.addEventListener("click",()=>{if(x.dataset.l==="EN")afToast("La version anglaise arrive bientôt.")}));}}

/* bandeau cookies */
{const c=$("#cookie");if(c){
 const show=o=>{c.classList.toggle("on",o);c.setAttribute("aria-hidden",!o)};
 if(!store.get("afv-cookie"))setTimeout(()=>show(true),2600);
 $("#ck0").addEventListener("click",()=>{store.set("afv-cookie","refus");show(false)});
 $("#ck1").addEventListener("click",()=>{store.set("afv-cookie","ok");show(false)});
 const o=$("#cookieopen");if(o)o.addEventListener("click",()=>show(true));}}

/* lettre du pied de page (démo) */
{const f=$("#nform");if(f)f.addEventListener("submit",e=>{e.preventDefault();const v=$("#nmail").value.trim();$("#nsent").textContent=/.+@.+\..+/.test(v)?"Merci. Démo : aucune adresse n'est enregistrée pour l'instant.":"Il manque une adresse e-mail valide.";if(/.+@.+\..+/.test(v))f.reset()})}

/* lien de la page courante */
{const here=location.pathname.split("/").pop()||"index.html";$$(".hnav a").forEach(a=>{if(a.getAttribute("href")===here)a.setAttribute("aria-current","page")})}
}

/* ===================== VERSION TÉLÉPHONE ===================== */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const home=!!$("#hero");
/* barre d'action en bas d'écran */
{const b=document.createElement("nav");b.className="mbar";b.setAttribute("aria-label","Actions rapides");
 b.innerHTML=`<a href="contact.html">Contact</a><a href="${home?"#config":"index.html#config"}">Configurer <svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></a>`;
 document.body.appendChild(b);
 const foot=$("footer");let fv=false;
 if(foot)new IntersectionObserver(es=>{fv=es[0].isIntersecting;tick()}).observe(foot);
 const tick=()=>b.classList.toggle("on",scrollY>innerHeight*.6&&!fv);
 addEventListener("scroll",tick,{passive:true});tick()}
/* configurateur sur téléphone : une carte qui ouvre la page plein écran au lieu de la fenêtre intégrée */
{const f=$("#cframe");if(f){const c=document.createElement("a");c.className="cfgcard";c.href="configurateur.html";
 c.innerHTML=`<img src="img/navy-alu.webp" alt="" loading="lazy"><div><b>Configurateur SEMIORKA</b><p>Boîtier, cadran, SplitBolt, bracelet et gravure, en plein écran.</p><span class="cta fill">Ouvrir <svg viewBox="0 0 24 24" width="14" height="14"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span></div>`;
 f.after(c)}}
/* pied de page : rubriques repliables sur téléphone */
{const mq=matchMedia("(max-width:700px)");$$("footer .cols>div").forEach((d,i)=>{const h=d.querySelector("h4");if(!h)return;h.setAttribute("role","button");h.tabIndex=0;
 const t=()=>{if(!mq.matches)return;d.classList.toggle("open");h.setAttribute("aria-expanded",d.classList.contains("open"))};
 h.addEventListener("click",t);h.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();t()}})})}
/* le film : pas de vidéo en lecture automatique sur téléphone si l'utilisateur économise ses données */
{const v=$("#fbg");if(v&&navigator.connection&&navigator.connection.saveData){v.removeAttribute("autoplay");v.pause()}}
}
