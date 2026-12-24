/* C's Fitness App - the Progress tab: where you are in the plan, sessions done
   each week, and weights going up. It only reads; it never changes anything. */
(function(){
  'use strict';
  let ctx = null;
  const esc = s => ctx.escapeHtml(s);
  const short = iso => ctx.fromISO(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  function weekIndex(){
    const weeks = ctx.weeks(), today = ctx.todayISO();
    let i = weeks.findIndex(w => w.days[6].date >= today);
    return i < 0 ? weeks.length - 1 : i;
  }
  function doneIn(week){
    const today = ctx.todayISO();
    return week.days.filter(d => d.date <= today).reduce((n, d) =>
      n + (d.sessionType !== 'rest' && ctx.isDayComplete(d.date) ? 1 : 0) + ctx.doneExtras(d.date), 0);
  }

  function whereHTML(){
    const weeks = ctx.weeks(), i = weekIndex(), num = weeks[i].weekNum;
    const phase = ctx.phases.find(p => p.weeks.includes(num));
    const started = ctx.todayISO() >= weeks[0].days[0].date;
    const bar = ctx.phases.map(p => {
      const first = Math.min(...p.weeks), last = Math.max(...p.weeks);
      const fill = !started || num < first ? 0 : num > last ? 100 : Math.round((num - first + 1) / p.weeks.length * 100);
      return `<i style="flex:${p.weeks.length}" title="${esc(p.name)}"><b style="width:${fill}%"></b></i>`;
    }).join('');
    return `<section class="panel"><h2>${esc(phase.name)}</h2>
      <p class="sb">${started ? `Week ${num} of ${weeks.length}` : `Starts ${short(weeks[0].days[0].date)}`}</p>
      <div class="phasebar" role="img" aria-label="Week ${num} of ${weeks.length}">${bar}</div>
      ${phase.focus ? `<p class="panel-note">${esc(phase.focus)}</p>` : ''}</section>`;
  }

  function weeksHTML(){
    const weeks = ctx.weeks(), now = weekIndex();
    const shown = weeks.slice(Math.max(0, now - 7), now + 1);
    const rows = shown.map((w, i) => ({
      done: doneIn(w), planned: w.days.filter(d => ctx.countsAsPlanned(d.date)).length,
      label: short(w.days[0].date), now: i === shown.length - 1,
    }));
    const top = Math.max(1, ...rows.map(r => Math.max(r.done, r.planned)));
    const usual = rows[rows.length - 1].planned;
    return `<section class="panel"><h2>Sessions each week</h2><p class="sb">The plan has ${usual} this week. Added sessions count too.</p>
      <ul class="vb">${rows.map(r => `<li class="${r.now ? 'is-now' : ''}" aria-label="Week of ${r.label}: ${r.done} sessions">
        <span class="vb-v">${r.done}</span><i style="height:${Math.round(r.done / top * 96) || 2}px"></i>
        <span class="vb-d">${r.now ? 'This week' : r.label}</span></li>`).join('')}</ul></section>`;
  }

  function liftsHTML(){
    const names = Object.keys(ctx.loadExerciseLog());
    const lifts = names.map(name => {
      const hist = ctx.history(name).filter(e => parseFloat(e.weight) > 0);
      return hist.length < 2 ? null : { name, first: parseFloat(hist[0].weight), last: parseFloat(hist[hist.length - 1].weight), date: hist[hist.length - 1].date };
    }).filter(Boolean).sort((a, b) => a.date < b.date ? 1 : -1);
    const rows = lifts.map(l => {
      const d = Math.round((l.last - l.first) * 100) / 100;
      return `<button type="button" class="lift" data-lift="${esc(l.name)}">
        <span><b>${esc(l.name)}</b><small>Started at ${l.first} kg · last ${short(l.date)}</small></span>
        <span class="lift-val"><b>${l.last} kg</b><small class="${d > 0 ? 'is-up' : ''}">${d > 0 ? '+' + d + ' kg' : d < 0 ? d + ' kg' : 'same'}</small></span></button>`;
    }).join('');
    return `<section class="panel"><h2>Weights going up</h2>
      ${lifts.length ? `<p class="sb">Tap one to see every entry.</p><div class="lifts">${rows}</div>` : '<p class="panel-note">Log a weight on two different days and it shows here.</p>'}</section>`;
  }

  window.ProgressUI = {
    init(c){ ctx = c; },
    renderTab(el){
      el.innerHTML = whereHTML() + weeksHTML() + liftsHTML();
      el.querySelectorAll('[data-lift]').forEach(b => b.addEventListener('click', () => ctx.openProgress(b.getAttribute('data-lift'), b)));
    },
  };
})();

(window.FIT_FILES = window.FIT_FILES || {})['progress'] = 'v5'; /* end fit v5 */
