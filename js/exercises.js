/* =====================================================================
   EXERCISES — turns the compact plan blocks ({ex, rx}) into full blocks
   (name, prescription, step-by-step detail, log fields) and finds
   swap-in alternatives for "Swap exercise". Library: exercise-data.js.
   ===================================================================== */
const Exercises = (function(){
  "use strict";
  const EQUIP = { machine: 'Machine', cable: 'Cable', db: 'Dumbbell', kb: 'Kettlebell', bw: 'Bodyweight', band: 'Band', cardio: 'Cardio machine', class: 'Class' };
  const byName = {};
  Object.keys(EXLIB).forEach(id => { byName[EXLIB[id].name] = EXLIB[id]; });

  function isLoaded(e){
    if (e.unit === 'reps') return ['machine', 'cable', 'db', 'kb'].includes(e.equip);
    if (e.unit === 'time') return ['db', 'kb'].includes(e.equip);
    return false;
  }

  function fields(e){
    const F = {
      weight: { key: 'weight', label: (e.equip === 'db' || e.equip === 'kb') ? 'kg each' : 'kg', unit: ' kg', inputmode: 'decimal', placeholder: 'kg' },
      reps: { key: 'reps', label: 'reps (last set)', unit: '', inputmode: 'numeric', placeholder: 'reps' },
      time: { key: 'time', label: 'Time', unit: '', type: 'duration' },
      distance: { key: 'distance', label: 'km', unit: ' km', inputmode: 'decimal', placeholder: 'km' },
      level: { key: 'level', label: 'level / incline', unit: '', inputmode: 'text', placeholder: 'e.g. 6' },
      rpe: { key: 'rpe', label: 'effort /10', unit: '/10', inputmode: 'numeric', placeholder: '1-10' },
      cls: { key: 'cls', label: 'which class?', unit: '', inputmode: 'text', placeholder: 'class name' },
    };
    let out;
    if (e.unit === 'reps') out = isLoaded(e) ? [F.weight, F.reps] : [F.reps];
    else if (e.unit === 'time') out = isLoaded(e) ? [F.weight, F.time] : [F.time];
    else if (e.unit === 'steady') out = [F.distance, F.level, F.time];
    else if (e.unit === 'interval') out = [F.level, F.rpe];
    else if (e.unit === 'tabata') out = [F.rpe];
    else out = [F.cls, F.rpe];
    return out;
  }

  function prescription(e, rx){
    rx = rx || {};
    if (e.unit === 'reps') return `${rx.sets} × ${rx.reps}${e.sfx || ''}`;
    if (e.unit === 'time') return `${rx.sets} × ${rx.secs} s${e.sfx || ''}`;
    if (e.unit === 'steady') return `${rx.min} min · effort ${rx.rpe}/10`;
    if (e.unit === 'interval'){
      const total = Math.round(5 + rx.rounds * (rx.work + rx.rest) / 60);
      return `${rx.rounds} × ${rx.work} s hard / ${rx.rest} s easy · about ${total} min`;
    }
    if (e.unit === 'tabata') return '8 rounds · 20 s on / 10 s off · 4 min';
    if (e.unit === 'class') return rx.min ? `about ${rx.min} min` : '';
    return '';
  }

  function detail(e, rx){
    const rows = [];
    if (e.unit === 'interval') rows.push(`Plan: ${rx.rounds} rounds of ${rx.work} seconds hard, then ${rx.rest} seconds easy.`);
    if (e.unit === 'steady') rows.push(`Effort: about ${rx.rpe} out of 10 - you can still talk in short sentences.`);
    e.steps.forEach(s => rows.push(s));
    if (e.unit === 'reps' && isLoaded(e)) rows.push('Weight: Choose a weight where the last 2 reps feel tough but your form stays clean.');
    if (e.unit === 'time' && isLoaded(e)) rows.push('Weight: Choose something you can carry tall with steady steps.');
    if (e.easy) rows.push(`Easier: ${e.easy}`);
    if (e.hard) rows.push(`Harder: ${e.hard}`);
    return rows.join('\n');
  }

  // compact block -> full block (custom blocks without "ex" pass through)
  function resolve(b){
    if (!b || !b.ex) return b;
    const e = EXLIB[b.ex];
    return {
      name: e.name, pattern: e.pattern, prescription: prescription(e, b.rx), detail: detail(e, b.rx),
      cue: e.cue, videoQuery: e.video, log: { fields: fields(e) },
      ex: b.ex, grp: b.grp, tag: b.tag, rx: b.rx, equip: e.equip,
    };
  }

  // Everything this slot could be swapped for, closest matches first.
  function alternatives(grp, currentId, takenIds){
    const cur = EXLIB[currentId];
    const taken = new Set(takenIds || []);
    return Object.keys(EXLIB).map(id => EXLIB[id])
      .filter(e => e.groups.includes(grp) && e.id !== currentId && !taken.has(e.id))
      .map(e => ({ e, similar: !!(cur && cur.sub && e.sub === cur.sub) }))
      .sort((a, b) => (a.similar === b.similar ? a.e.name.localeCompare(b.e.name) : (a.similar ? -1 : 1)));
  }

  return { EQUIP, byName, resolve, alternatives, fields, isLoaded };
})();

(window.FIT_FILES = window.FIT_FILES || {})['exercises'] = 'v5'; /* end fit v5 */
