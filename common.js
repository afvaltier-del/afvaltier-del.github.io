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
