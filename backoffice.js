/* AF Valtier : envoi réel des formulaires (contact, rendez-vous Bespoke, carnet d'atelier).
   Tout part vers un seul script Google Apps Script (gratuit) qui range dans le Google Sheet
   « Suivi client », envoie les mails automatiques et inscrit au carnet via Brevo.
   À remplir une fois le script déployé : l'URL de l'application web (se termine par /exec). */
window.AFV_ENDPOINT = "https://script.google.com/macros/s/AKfycbzn21RgTQSpATqc6ERtKMgaq-HqJb8oF8h4gVzXUOQMNqnMB_JQREYwg1Ma5e8FSi7IEg/exec";
window.AFV_CONTACT = "afvaltier@gmail.com"; /* adresse e-mail de la marque, affichée en cas de souci */

{
const $ = (s, r = document) => r.querySelector(s);
const ok = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const val = (id, r = document) => { const e = r.getElementById ? r.getElementById(id) : $("#" + id, r); return e ? e.value.trim() : ""; };

/* envoi : requête simple (text/plain) pour éviter toute vérification préalable du navigateur */
async function send(payload) {
  if (!window.AFV_ENDPOINT) throw new Error("off");
  payload.page = location.pathname.split("/").pop() || "index.html";
  payload.lang = document.documentElement.lang || "fr";
  const body = JSON.stringify(payload);
  try {
    const r = await fetch(window.AFV_ENDPOINT, { method: "POST", body, headers: { "Content-Type": "text/plain;charset=utf-8" } });
    const j = await r.json().catch(() => ({ ok: true }));
    if (j.ok === false) throw new Error(j.error || "refus");
    return j;
  } catch (e) {
    if (e.message !== "Failed to fetch") throw e;
    await fetch(window.AFV_ENDPOINT, { method: "POST", body, mode: "no-cors" }); /* réponse illisible : on suppose que c'est parti */
    return { ok: true };
  }
}
const fail = e => e.message === "off"
  ? "Formulaire pas encore branché." + (window.AFV_CONTACT ? " Écris-nous à " + window.AFV_CONTACT + "." : "")
  : "L'envoi n'a pas marché. Réessaie dans un instant" + (window.AFV_CONTACT ? " ou écris-nous à " + window.AFV_CONTACT : "") + ".";

/* piège à robots : champ invisible que seuls les robots remplissent */
function trap(f) {
  if (f.querySelector(".afv-hp")) return;
  const w = document.createElement("div");
  w.className = "afv-hp"; w.setAttribute("aria-hidden", "true");
  w.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden";
  w.innerHTML = '<label>Ne pas remplir<input type="text" name="site_web" tabindex="-1" autocomplete="off"></label>';
  f.appendChild(w);
}
const bot = f => { const h = f.querySelector(".afv-hp input"); return h && h.value; };

function wire(f, build, done) {
  if (!f) return;
  trap(f);
  f.addEventListener("submit", async e => {
    e.preventDefault(); e.stopImmediatePropagation();
    const out = f.querySelector("[role=status]");
    const say = t => { if (out) out.textContent = t; };
    const p = build(f);
    if (typeof p === "string") return say(p);
    if (bot(f)) return say("Merci.");
    const btn = f.querySelector("[type=submit]"); if (btn) btn.disabled = true;
    say("Envoi…");
    try { await send(p); say(done(p)); f.reset(); f.querySelectorAll("[aria-pressed=true]").forEach(b => b.setAttribute("aria-pressed", "false")); }
    catch (err) { say(fail(err)); }
    finally { if (btn) btn.disabled = false; }
  }, true);
}

/* carnet d'atelier (pied de page de toutes les pages) */
wire($("#nform"), f => {
  const m = val("nmail");
  if (!ok(m)) return "Il manque une adresse e-mail valide.";
  return { type: "carnet", email: m, source: "pied de page" };
}, () => "Presque fini : confirme ton inscription dans le mail qu'on vient de t'envoyer.");

/* contact (page contact) */
wire($("#form"), () => {
  const p = { type: "contact", prenom: val("cprenom"), nom: val("cnom"), email: val("cmail"), tel: val("ctel"), sujet: val("csujet"), message: val("cmsg") };
  if (!p.prenom || !ok(p.email) || !p.message) return "Merci d'indiquer ton prénom, un e-mail valide et ton message.";
  if (!$("#crgpd").checked) return "Coche la case pour qu'on puisse te répondre.";
  return p;
}, p => `Merci ${p.prenom}. Message bien reçu, tu vas recevoir un e-mail de confirmation.`);

/* contact (accueil) */
wire($("#cform"), () => {
  const p = { type: "contact", prenom: val("fprenom"), nom: val("fnom"), email: val("fmail"), sujet: val("fsujet"), message: val("fmsg"), carnet: $("#fnews") && $("#fnews").checked };
  if (!p.prenom || !ok(p.email) || !p.message) return "Merci d'indiquer ton prénom, un e-mail valide et ton message.";
  return p;
}, p => `Merci ${p.prenom}. Message bien reçu, tu vas recevoir un e-mail de confirmation.`);

/* rendez-vous Bespoke (page contact) */
{
  const f = $("#rdv form");
  wire(f, f => {
    const s = f.querySelector(".slots [aria-pressed=true]");
    const p = { type: "rdv", creneau: s ? s.textContent.trim() : "", prenom: val("rprenom"), nom: val("rnom"), email: val("rmail"), tel: val("rtel") };
    if (!p.creneau) return "Choisis d'abord un créneau.";
    if (!p.prenom || !p.nom || !ok(p.email) || !p.tel) return "Merci de remplir les quatre champs.";
    return p;
  }, p => `Merci ${p.prenom}. Demande reçue pour « ${p.creneau} », l'atelier te confirme le rendez-vous par e-mail.`);
}

/* rendez-vous Bespoke (configurateur) : son propre script valide et affiche le récapitulatif, on l'envoie ensuite */
{
  const f = $("#bform");
  if (f) {
    trap(f);
    f.addEventListener("submit", () => setTimeout(async () => {
      const p = { type: "bespoke", prenom: val("bFirst"), nom: val("bName"), email: val("bMail"), tel: val("bTel"), configuration: ($("#btext") || {}).textContent || "" };
      if (!p.prenom || !p.nom || !ok(p.email) || !p.tel || bot(f)) return;
      const note = $("#bout .note");
      const say = t => { if (note) note.textContent = t; };
      say("Envoi…");
      try { await send(p); say("Demande envoyée à l'atelier. Tu vas recevoir un e-mail de confirmation."); }
      catch (err) { say(fail(err) + " Tu peux aussi copier la demande ci-dessus."); }
    }));
  }
}
}
