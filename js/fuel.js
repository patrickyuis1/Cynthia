/* =====================================================================
   EAT — everyday eating guide (fuel-data.js). Optional body weight is
   saved per profile and turned into a daily protein range.
   ===================================================================== */
const FuelUI = (function(){
  "use strict";
  const SETTINGS_KEY = 'fitEatSettings_v1';
  let ctx = null;

  function init(c){ ctx = c; }
  function settings(){ return ctx.readObj(SETTINGS_KEY); }
  function saveSettings(s){ ctx.writeObj(SETTINGS_KEY, s); }
  function weight(){
    const w = parseFloat(settings().weight);
    return (w >= 35 && w <= 200) ? w : null;
  }

  // One-line tip on training days, with a link to the Eat tab.
  function todayCardHTML(dateISO){
    const c = ctx.getContentFor(dateISO);
    if (!c || c.sessionType === 'rest') return '';
    const tip = EAT.tips[ctx.fromISO(dateISO).getDay()];
    return `<div class="eat-today"><span class="eat-today-ic" aria-hidden="true">🥗</span><span>${ctx.escapeHtml(tip)}</span><button class="eat-today-link" data-open-eat="1">Eating guide ›</button></div>`;
  }

  function proteinHTML(){
    const w = weight();
    const range = w ? `<div class="eat-result"><b>${Math.round(w * 1.4)}-${Math.round(w * 1.8)} g</b> protein a day <span>(about 1.4-1.8 g per kg)</span></div>`
                    : `<div class="eat-result is-empty">Add your weight to see a daily protein range.</div>`;
    return `<div class="eat-calc">
      <label for="eatWeight">Your weight (optional)</label>
      <div class="eat-calc-row"><input id="eatWeight" type="text" inputmode="decimal" placeholder="kg" value="${w || ''}" autocomplete="off"><span>kg</span></div>
      ${range}</div>`;
  }

  function renderTab(el){
    el.innerHTML = `
      <div class="view-head">
        <div class="eyebrow">Eat</div>
        <h1 class="view-title">Eating to feel good and train well</h1>
        <p class="view-sub">Simple habits - no counting, no banned foods.</p>
      </div>
      ${EAT.sections.map((s, i) => `
        <section class="routine-card eat-card">
          <h2 class="routine-name">${ctx.escapeHtml(s.title)}</h2>
          ${s.title === 'Protein' ? proteinHTML() : ''}
          <ul class="eat-list">${s.body.map(b => {
            const m = /^([A-Z][A-Za-z -]{1,14}): (.*)$/.exec(b);
            return m ? `<li><b>${ctx.escapeHtml(m[1])}:</b> ${ctx.escapeHtml(m[2])}</li>` : `<li>${ctx.escapeHtml(b)}</li>`;
          }).join('')}</ul>
        </section>`).join('')}`;
    const inp = el.querySelector('#eatWeight');
    if (inp) inp.addEventListener('change', () => {
      const typed = inp.value.replace(',', '.').trim();
      if (typed && !(/^\d+(\.\d+)?$/.test(typed) && +typed >= 35 && +typed <= 200)){ ctx.toast('Weight should be 35-200 kg. Not saved.', { bad: true }); inp.value = weight() || ''; return; }
      const s = settings(); s.weight = typed; saveSettings(s);
      renderTab(el);
    });
  }

  return { init, todayCardHTML, renderTab, select(){}, raceWindowFor(){ return null; } };
})();

(window.FIT_FILES = window.FIT_FILES || {})['fuel'] = 'v5'; /* end fit v5 */
