/* Salderings-calculator in het essay: ongewijzigd overgenomen uit de oude site. */
(() => {
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const SAL_PROV = "eneco,Eneco,0.265,0.168,0.166,0.045,0.06|vattenfall,Vattenfall,0.248,0.078,0.085,0.025,0.055|essent,Essent,0.258,0.115,0.12,0.035,0.06|budget,Budget Energie,0.241,0.092,0.11,0.028,0.058|greenchoice,Greenchoice,0.255,0.14,0.142,0.038,0.06|mega,Mega,0.238,0.098,0.172,0.18,0.15|frank,Frank Energie,0.228,0,0.11,0,0.09|zonneplan,Zonneplan,0.222,0,0.118,0,0.095|tibber,Tibber,0.22,0,0.108,0,0.085|oxxio,Oxxio,0.268,0.18,0.115,0.045,0.055|engie,Engie,0.252,0.133,0.135,0.035,0.06|innova,Innova,0.232,0.133,0.11,0.09,0.059|delta,Delta,0.24,0.138,0.165,0.04,0.06|pure,Pure Energie,0.248,0.135,0.0995,0.04,0.06|anwb,ANWB Energie,0.251,0,0.0547,0,0.085|next,NextEnergy,0.243,0,0.101,0,0.092|energyzero,EnergyZero,0.232,0,0.105,0,0.09|vandebron,Vandebron,0.272,0.15,0.16,0.04,0.06|energiedirect,Energiedirect,0.238,0.135,0.15,0.04,0.06|unitedconsumers,United Consumers,0.266,0.128,0.112,0.04,0.06|coolblue,Coolblue Energie,0.255,0,0.09,0.03,0.055|powerpeers,Powerpeers,0.25,0.135,0.11,0.04,0.06"
  .split("|").reduce((a, r) => { const x = r.split(","); if (x.length === 7) a.push({ id:x[0], name:x[1], stroom:+x[2], tk26:+x[3], vg26:+x[4], tk27:+x[5], vg27:+x[6] }); return a; }, []);
function bindSalder(){
  const el = document.getElementById("sal"); if (!el) return;
  const st = { verbruik:3500, panelen:10, thuis:0.20, lev:"eneco" };
  const eur = n => (n < 0 ? "−" : "") + "€" + Math.round(Math.abs(n)).toLocaleString("nl-NL");
  el.innerHTML = `
    <div class="sal-h"><span>.probeer het zelf</span><a href="https://delightful-marshmallow-060092.netlify.app/" target="_blank" rel="noopener">volledige tool ↗</a></div>
    <div class="sal-f">
      <div class="sal-row"><label for="sal-v">jaarverbruik <output id="sal-vo"></output></label><input id="sal-v" type="range" min="1000" max="12000" step="100" value="${st.verbruik}"></div>
      <div class="sal-row"><label for="sal-p">zonnepanelen <output id="sal-po"></output></label><input id="sal-p" type="range" min="0" max="60" step="1" value="${st.panelen}"></div>
      <div class="sal-row"><div class="sal-lbl">wanneer ben je thuis?</div><div class="sal-seg" role="group" aria-label="Wanneer ben je thuis?">
        <button type="button" data-t="0.30" aria-pressed="false">overdag</button><button type="button" data-t="0.20" aria-pressed="true">wisselend</button><button type="button" data-t="0.15" aria-pressed="false">avond</button></div></div>
      <div class="sal-row"><label for="sal-l">energieleverancier</label><select id="sal-l">${SAL_PROV.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></div>
    </div>
    <div class="sal-out" aria-live="polite">
      <div><span>nu, mét salderen</span><b id="sal-nu"></b></div>
      <div><span>vanaf 2027</span><b id="sal-27"></b></div>
      <div class="sal-diff"><span id="sal-dl">extra per jaar</span><b id="sal-d"></b></div>
    </div>
    <p class="sal-note">Indicatie per jaar, inclusief €400 vaste kosten. Tarieven mei 2026, ~380 kWh per paneel.</p>`;
  const $ = id => el.querySelector("#" + id);
  const calc = () => {
    const p = SAL_PROV.find(x => x.id === st.lev) || SAL_PROV[0];
    const v = st.verbruik, opwek = st.panelen * 380, vast = 400;
    const zelf = Math.min(v * st.thuis, opwek), terug = opwek - zelf, afname = v - zelf;
    const nu = Math.max(0, v - opwek) * p.stroom + terug * p.tk26 - Math.max(0, opwek - v) * p.vg26 + vast;
    const n27 = afname * p.stroom + terug * p.tk27 - terug * p.vg27 + vast;
    $("sal-vo").textContent = v.toLocaleString("nl-NL") + " kWh";
    $("sal-po").textContent = st.panelen + " stuks";
    $("sal-nu").textContent = eur(nu); $("sal-27").textContent = eur(n27);
    const d = n27 - nu; $("sal-dl").textContent = d >= 0 ? "extra per jaar" : "voordeliger per jaar"; $("sal-d").textContent = (d >= 0 ? "+" : "") + eur(d);
  };
  $("sal-v").addEventListener("input", e => { st.verbruik = +e.target.value; calc(); });
  $("sal-p").addEventListener("input", e => { st.panelen = +e.target.value; calc(); });
  $("sal-l").addEventListener("change", e => { st.lev = e.target.value; calc(); });
  el.querySelectorAll(".sal-seg button").forEach(b => b.addEventListener("click", () => {
    el.querySelectorAll(".sal-seg button").forEach(x => x.setAttribute("aria-pressed", x === b)); st.thuis = +b.dataset.t; calc(); }));
  calc();
}
window.bindSalder = bindSalder;
})();
