/* =====================================================================
   FIT DAILY — app logic
   No build step, no backend. Progress, swaps and logs are stored in the
   browser via localStorage — private to this device/browser.
   The plan lives in program-data.js (compact) and exercise-data.js (library).
   ===================================================================== */

(function(){
  "use strict";

  const STORAGE_KEY = 'fitProgress_v1';
  const DAYORDER_KEY = 'fitDayOrder_v1';
  const EXLOG_KEY = 'fitExerciseLog_v1';
  const HOLIDAY_KEY = 'fitHoliday_v1';
  const PROFILES_KEY = 'fitProfiles_v1';
  const ACTIVE_PROFILE_KEY = 'fitActiveProfile_v1';
  const OWN_KEY = 'fitOwn_v1';
  const SWAPEX_KEY = 'fitExSwaps_v1';
  const GUIDE_KEY = 'fitGuideSeen_v1';
  const EXTRA_KEY = 'fitExtra_v1';
  const BACKUP_KEY = 'fitLastBackup_v1';
  const BACKUP_SNOOZE_KEY = 'fitBackupSnooze_v1';
  const COACH_KEY = 'fitCoachDismiss_v1';
  const NEWLOOK_KEY = 'fitNewLook_v1';

  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  /* ---------------- profiles (device-local — each browser has its own list) ---------------- */
  function loadProfiles(){
    const list = Store.readList(PROFILES_KEY).filter(p => Store.isObj(p) && typeof p.id === 'string');
    list.forEach(p => { p.name = String(p.name || 'Me'); });
    if (list.length) return list;
    // The profile list is missing or damaged but there is training data here:
    // rebuild the list from it rather than showing an empty screen.
    const found = {};
    Store.keys().forEach(k => {
      const m = /^fit(?:Progress|ExerciseLog)_v1::(.+)$/.exec(k);
      if (m) found[m[1]] = true;
    });
    const ids = Object.keys(found);
    if (!ids.length) return [];
    // the plan starts on the earliest day anything was ticked or logged
    const rebuilt = ids.map((id, i) => {
      const dates = Object.keys(Store.readObj(nsKey(STORAGE_KEY, id)));
      Object.values(Store.readObj(nsKey(EXLOG_KEY, id))).forEach(l => { if (Array.isArray(l)) l.forEach(e => e && e.date && dates.push(e.date)); });
      return { id, name: ids.length === 1 ? 'My profile' : 'Profile ' + (i + 1), start: dates.sort()[0] || todayISO() };
    });
    saveProfiles(rebuilt);
    return rebuilt;
  }
  function saveProfiles(list){ return Store.writeJSON(PROFILES_KEY, list); }
  function getActiveProfileId(){
    try { return localStorage.getItem(ACTIVE_PROFILE_KEY); } catch(e){ return null; }
  }
  function setActiveProfileId(id){
    if (id) Store.write(ACTIVE_PROFILE_KEY, id); else Store.remove(ACTIVE_PROFILE_KEY);
  }
  function createProfile(name, start){
    const id = 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,7);
    const list = loadProfiles();
    list.push({ id, name, start: start || nextMonday(), createdAt: new Date().toISOString() });
    saveProfiles(list);
    return id;
  }
  function deleteProfile(id){
    saveProfiles(loadProfiles().filter(p => p.id !== id));
    [STORAGE_KEY, DAYORDER_KEY, EXLOG_KEY, HOLIDAY_KEY, OWN_KEY, SWAPEX_KEY, GUIDE_KEY, EXTRA_KEY, COACH_KEY, NEWLOOK_KEY, 'fitEatSettings_v1']
      .forEach(base => Store.remove(nsKey(base, id)));
    if (getActiveProfileId() === id) setActiveProfileId(null);
  }
  function avatarColor(name){
    const palette = ['#2DD4BF', '#FF6B35', '#8B93FF', '#F472B6', '#4ADE80', '#FBBF24'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    return palette[hash % palette.length];
  }
  // Namespaces a storage base-key to the active (or given) profile, so every
  // profile's progress/swaps/race-times live in completely separate keys.
  function nsKey(base, profileId){
    const pid = profileId || getActiveProfileId();
    return pid ? `${base}::${pid}` : base;
  }

  /* ---------------- date helpers (local time, no UTC drift) ---------------- */
  function pad(n){ return String(n).padStart(2,'0'); }
  function toISO(d){ return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
  function fromISO(s){ const [y,m,dd] = s.split('-').map(Number); return new Date(y, m-1, dd); }
  function todayISO(){ return toISO(new Date()); }
  function addDays(iso, n){ const d = fromISO(iso); d.setDate(d.getDate()+n); return toISO(d); }
  function fmtLong(iso){ return fromISO(iso).toLocaleDateString('en-GB', {weekday:'long', day:'numeric', month:'long'}); }
  function fmtShort(iso){ return fromISO(iso).toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'}); }

  /* ---------------- calendar: the plan laid out from this profile's start date ---------------- */
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  let CAL_WEEKS = [], DAY_INDEX = {}, FLAT_DATES = [], PROGRAM_START = '', PROGRAM_END = '';
  function nextMonday(){ return todayISO(); }   // new plans start today, so day 1 is whenever she begins
  function activeStart(){
    const p = loadProfiles().find(x => x.id === getActiveProfileId());
    return (p && /^\d{4}-\d{2}-\d{2}$/.test(p.start || '')) ? p.start : nextMonday();
  }
  function buildCalendar(start){
    CAL_WEEKS = []; DAY_INDEX = {}; FLAT_DATES = [];
    const sd = iso => fromISO(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    PROGRAM.weeks.forEach((w, wi) => {
      const days = w.days.map((d, di) => {
        const date = addDays(start, wi * 7 + di);
        return Object.assign({}, d, { date, dayName: DAY_NAMES[fromISO(date).getDay()], blocks: d.blocks.map(Exercises.resolve) });
      });
      const week = { weekNum: w.weekNum, phase: w.phase, days, dateRange: `${sd(days[0].date)} - ${sd(days[6].date)}` };
      CAL_WEEKS.push(week);
      days.forEach(d => { DAY_INDEX[d.date] = { week, day: d }; FLAT_DATES.push(d.date); });
    });
    PROGRAM_START = FLAT_DATES[0];
    PROGRAM_END = FLAT_DATES[FLAT_DATES.length - 1];
  }

  function clampISO(iso){
    if (iso < PROGRAM_START) return PROGRAM_START;
    if (iso > PROGRAM_END) return PROGRAM_END;
    return iso;
  }
  function weekOf(dateStr){ return DAY_INDEX[dateStr].week; }
  function posInWeek(dateStr){
    const week = weekOf(dateStr);
    return week.days.findIndex(d => d.date === dateStr);
  }
  function weekAllowsSwap(){ return true; }

  /* ---------------- persistence: progress ---------------- */
  function loadProgress(){ return Store.readObj(nsKey(STORAGE_KEY)); }
  function saveProgress(p){ return Store.writeJSON(nsKey(STORAGE_KEY), p); }
  function isChecked(date, idx){
    const p = loadProgress();
    return !!(p[date] && p[date][idx]);
  }
  function toggleChecked(date, idx){
    const p = loadProgress();
    if (!Store.isObj(p[date])) p[date] = {};
    p[date][idx] = !p[date][idx];
    return saveProgress(p);
  }
  /* ---------------- persistence: exercise swaps ---------------- */
  // { date: { blockIndex: exerciseId } } - the block count/order never changes, so ticks stay put.
  function loadExSwaps(){ return Store.readObj(nsKey(SWAPEX_KEY)); }
  function saveExSwaps(o){ return Store.writeJSON(nsKey(SWAPEX_KEY), o); }
  function setExSwap(dateStr, idx, exId){
    const o = loadExSwaps();
    if (!o[dateStr]) o[dateStr] = {};
    if (exId) o[dateStr][idx] = exId; else delete o[dateStr][idx];
    if (!Object.keys(o[dateStr]).length) delete o[dateStr];
    saveExSwaps(o);
  }

  /* ---------------- persistence: day-swap arrangement ---------------- */
  // Per week (keyed by that week's Monday date): a permutation of [0..6].
  // perm[i] = which ORIGINAL day-index's content is shown on calendar position i.
  function loadDayOrder(){ return Store.readObj(nsKey(DAYORDER_KEY)); }
  function saveDayOrder(o){ return Store.writeJSON(nsKey(DAYORDER_KEY), o); }
  function validOrder(o){ return Array.isArray(o) && o.length === 7 && [0,1,2,3,4,5,6].every(i => o.includes(i)); }
  function getWeekOrder(weekStartDate){
    const o = loadDayOrder()[weekStartDate];
    return validOrder(o) ? o : [0,1,2,3,4,5,6];
  }
  function setWeekOrder(weekStartDate, perm){
    const o = loadDayOrder();
    o[weekStartDate] = perm;
    return saveDayOrder(o);
  }

  // The planned content for a date after any moved sessions (before exercise swaps).
  function getBaseContentFor(dateStr){
    const week = weekOf(dateStr);
    const perm = getWeekOrder(week.days[0].date);
    const pos = posInWeek(dateStr);
    return week.days[perm[pos]];
  }
  // The content actually shown for a date: moved sessions + swapped exercises.
  function getContentFor(dateStr){
    const base = getBaseContentFor(dateStr);
    const sw = loadExSwaps()[dateStr];
    if (!sw) return base;
    return Object.assign({}, base, { blocks: base.blocks.map((b, i) => {
      if (!sw[i] || !b.ex || !EXLIB[sw[i]] || sw[i] === b.ex) return b;
      return Object.assign(Exercises.resolve({ ex: sw[i], grp: b.grp, tag: b.tag, rx: b.rx }), { swappedFrom: b.name, origEx: b.ex });
    }) });
  }
  /* ---------------- persistence: "did my own session" ---------------- */
  function loadOwn(){ return Store.readObj(nsKey(OWN_KEY)); }
  function saveOwn(o){ return Store.writeJSON(nsKey(OWN_KEY), o); }
  function ownSession(dateStr){ return loadOwn()[dateStr] || null; }
  function setOwnSession(dateStr, note){
    const o = loadOwn();
    if (note === null) delete o[dateStr]; else o[dateStr] = { note: note || '' };
    saveOwn(o);
  }
  function isSwapped(dateStr){
    const week = weekOf(dateStr);
    const perm = getWeekOrder(week.days[0].date);
    const pos = posInWeek(dateStr);
    return perm[pos] !== pos;
  }
  function performSwap(dateA, dateB){
    const week = weekOf(dateA);
    const weekStart = week.days[0].date;
    const posA = posInWeek(dateA);
    const posB = posInWeek(dateB);
    const before = { [dateA]: getContentFor(dateA), [dateB]: getContentFor(dateB) };
    moveLogs(before, dateA, dateB);
    const perm = getWeekOrder(weekStart).slice();
    const tmp = perm[posA]; perm[posA] = perm[posB]; perm[posB] = tmp;
    setWeekOrder(weekStart, perm);

    // completion state follows the content it belongs to
    const prog = loadProgress();
    const a = prog[dateA], b = prog[dateB];
    if (b === undefined) delete prog[dateA]; else prog[dateA] = b;
    if (a === undefined) delete prog[dateB]; else prog[dateB] = a;
    saveProgress(prog);
    const own = loadOwn();
    const oa = own[dateA], ob = own[dateB];
    if (ob === undefined) delete own[dateA]; else own[dateA] = ob;
    if (oa === undefined) delete own[dateB]; else own[dateB] = oa;
    saveOwn(own);
    const xs = loadExSwaps();
    const xa = xs[dateA], xb = xs[dateB];
    if (xb === undefined) delete xs[dateA]; else xs[dateA] = xb;
    if (xa === undefined) delete xs[dateB]; else xs[dateB] = xa;
    saveExSwaps(xs);
  }
  // Weights and times logged in a planned session move with it. Anything logged in
  // an added session stays put, because added sessions don't move.
  function moveLogs(before, dateA, dateB){
    const log = loadExerciseLog();
    const namesOn = d => new Set(before[d].blocks.filter(b => b.log).map(b => b.name));
    const extraOnly = (d, name) => extrasOn(d).some(x => extraBlocks(x).some(b => b.name === name)) &&
      !before[d].blocks.some((b, i) => b.name === name && isChecked(d, i));
    const a = namesOn(dateA), b = namesOn(dateB);
    let changed = false;
    Object.keys(log).forEach(name => {
      if (!Array.isArray(log[name])) return;
      const fromA = a.has(name) && !extraOnly(dateA, name), fromB = b.has(name) && !extraOnly(dateB, name);
      if (!fromA && !fromB) return;
      const onA = log[name].filter(e => e && e.date === dateA), onB = log[name].filter(e => e && e.date === dateB);
      // never drop an entry: if the destination already has its own, leave both where they are
      if (fromA && onA.length && (!onB.length || fromB)){ onA.forEach(e => { e.date = dateB; }); changed = true; }
      if (fromB && onB.length && (!onA.length || fromA)){ onB.forEach(e => { e.date = dateA; }); changed = true; }
    });
    if (changed) saveExerciseLog(log);
  }
  function resetWeekOrder(weekStart){
    // undo swaps one at a time so ticks travel back with their sessions
    const week = CAL_WEEKS.find(w => w.days[0].date === weekStart);
    for (let guard = 0; guard < 10; guard++){
      const perm = getWeekOrder(weekStart);
      const i = perm.findIndex((v, idx) => v !== idx);
      if (i < 0) break;
      const j = perm.indexOf(i);
      performSwap(week.days[i].date, week.days[j].date);
    }
  }

  /* ---------------- persistence: exercise history log ---------------- */
  // Keyed by exercise NAME (stable across the weeks it recurs), each an array
  // of {date, ...fields} entries, so "what did I do last time" is a simple
  // lookup regardless of which week/date that last occurrence was.
  function loadExerciseLog(){ return Store.readObj(nsKey(EXLOG_KEY)); }
  function saveExerciseLog(log){ return Store.writeJSON(nsKey(EXLOG_KEY), log); }
  function getExerciseHistory(name){
    const list = loadExerciseLog()[name];
    return (Array.isArray(list) ? list : []).filter(e => e && typeof e.date === 'string')
      .sort((a, b) => a.date < b.date ? -1 : (a.date > b.date ? 1 : 0));
  }
  function getEntryOn(name, dateStr){
    return getExerciseHistory(name).find(e => e.date === dateStr) || null;
  }
  function getMostRecentEntry(name, beforeDate){
    const hist = getExerciseHistory(name).filter(e => e.date < beforeDate);
    return hist.length ? hist[hist.length - 1] : null;
  }
  function putExerciseEntry(name, dateStr, entry){      // entry = null deletes it
    const log = loadExerciseLog();
    if (log[name] !== undefined && !Array.isArray(log[name])){
      if (!Store.write(Store.DAMAGED + name, JSON.stringify(log[name]))) return false;
      log[name] = [];
    }
    log[name] = (log[name] || []).filter(e => !(e && e.date === dateStr));
    if (entry) log[name].push(Object.assign({}, entry, { date: dateStr }));
    if (!log[name].length) delete log[name];
    return saveExerciseLog(log);
  }
  function formatEntryValue(field, entry){
    const v = entry ? entry[field.key] : null;
    if (!v) return null;
    if (isDuration(field)){ const secs = parseLooseTime(v); return secs ? TimeBox.format(secs) : v; }
    return `${v}${field.unit || ''}`;
  }

  /* ---------------- checking what's typed ---------------- */
  // [lowest, highest, what to say]. Anything outside is flagged, not saved.
  const LIMITS = {
    weight: [0.5, 500, 'Weight should be 0.5-500 kg'], reps: [1, 1000, 'Reps should be 1-1000'],
    distance: [0.05, 200, 'Distance should be 0.05-200 km'], rpe: [1, 10, 'Effort should be 1-10'],
  };
  function toNumber(v){
    const t = String(v === undefined || v === null ? '' : v).trim().replace(',', '.').replace(/\s*(kg|km|reps?|\/10)$/i, '');
    return /^\d*\.?\d+$|^\d+\.$/.test(t) ? parseFloat(t) : NaN;
  }
  // -> { value } to save, or { error } to show
  function checkField(key, typed){
    const t = typed.trim();
    if (!t) return { value: '' };
    const lim = LIMITS[key];
    if (!lim) return { value: t };
    const n = toNumber(t);
    if (!(n >= lim[0] && n <= lim[1])) return { error: lim[2] };
    return { value: String(Math.round(n * 100) / 100) };
  }

  /* ---------------- persistence: holiday mode ---------------- */
  // A day marked as holiday is excused: it's skipped in streak-breaking logic
  // and removed from the adherence denominator, instead of counting against you.
  function loadHolidays(){ return Store.readObj(nsKey(HOLIDAY_KEY)); }
  function saveHolidays(h){ return Store.writeJSON(nsKey(HOLIDAY_KEY), h); }
  function isHoliday(dateStr){
    return !!loadHolidays()[dateStr];
  }
  function getHolidayReason(dateStr){
    const h = loadHolidays()[dateStr];
    return h ? (h.reason || '') : '';
  }
  function setHoliday(dateStr, on, reason){
    const h = loadHolidays();
    if (on) h[dateStr] = { reason: reason || (h[dateStr] ? h[dateStr].reason : '') || '' };
    else delete h[dateStr];
    saveHolidays(h);
  }


  /* ---------------- persistence: added sessions ---------------- */
  // { date: [ { id, type, title, blocks, ticks:{i:true}, note, mins } ] }
  // Extras sit alongside the planned session and stay on the date they were added.
  // The planned session's own ticks, swaps and order are never touched.
  function loadExtras(){ return Store.readObj(nsKey(EXTRA_KEY)); }
  function saveExtras(o){ return Store.writeJSON(nsKey(EXTRA_KEY), o); }
  function extrasOn(dateStr){ const l = loadExtras()[dateStr]; return Array.isArray(l) ? l.filter(x => Store.isObj(x)) : []; }
  function addExtra(dateStr, extra){
    const o = loadExtras();
    if (!o[dateStr]) o[dateStr] = [];
    extra.id = 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
    extra.ticks = {};
    o[dateStr].push(extra);
    saveExtras(o);
    return extra.id;
  }
  function updateExtra(dateStr, id, change){
    const o = loadExtras();
    const x = (o[dateStr] || []).find(e => e.id === id);
    if (!x) return;
    change(x);
    return saveExtras(o);
  }
  function removeExtra(dateStr, id){
    const o = loadExtras();
    o[dateStr] = (o[dateStr] || []).filter(e => e.id !== id);
    if (!o[dateStr].length) delete o[dateStr];
    saveExtras(o);
  }
  // The blocks to show for an added session (own activities have none).
  function extraBlocks(x){
    return (x.blocks || []).map(b => {
      // keep every position (ticks are stored by position), even if an exercise ever goes
      if (b.ex && !EXLIB[b.ex]) return { name: 'Exercise no longer in the app', pattern: 'rest', prescription: '', detail: '' };
      const full = Exercises.resolve(b);
      return (b.orig && EXLIB[b.orig]) ? Object.assign(full, { swappedFrom: EXLIB[b.orig].name }) : full;
    });
  }
  function isExtraDone(x){
    if (x.type === 'own') return !!(x.ticks && x.ticks[0]);
    const blocks = extraBlocks(x);
    const idxs = blocks.map((b, i) => i).filter(i => !isNote(blocks[i]));
    return idxs.length > 0 && idxs.every(i => x.ticks && x.ticks[i]);
  }
  function doneExtras(dateStr){ return extrasOn(dateStr).filter(isExtraDone).length; }

  /* ---------------- block helpers ---------------- */
  function isNote(b){ return b.pattern === 'rest' && b.prescription === ''; }
  function checkableIndices(content){
    return content.blocks.map((b,i)=>i).filter(i => !isNote(content.blocks[i]));
  }
  function isDayComplete(dateStr){
    if (ownSession(dateStr)) return true;
    const content = getContentFor(dateStr);
    if (!content) return false;
    const idxs = checkableIndices(content);
    if (idxs.length === 0) return false;
    return idxs.every(i => isChecked(dateStr, i));
  }
  function dayCompletionPct(dateStr){
    if (ownSession(dateStr)) return 100;
    const content = getContentFor(dateStr);
    if (!content) return 0;
    const idxs = checkableIndices(content);
    if (idxs.length === 0) return 0;
    const done = idxs.filter(i => isChecked(dateStr, i)).length;
    return Math.round((done/idxs.length)*100);
  }
  function accentVar(sessionType){
    return { gym:'var(--gym)', run:'var(--run)', rest:'var(--rest)', class:'var(--class)' }[sessionType] || 'var(--gym)';
  }
  // Rest days and optional sessions never break a streak or count against you.
  function isNeutral(dateStr){
    const c = getContentFor(dateStr);
    return !!c && (c.sessionType === 'rest' || !!c.optional);
  }
  // Does this day count towards adherence (a planned, non-rest session)?
  function countsAsPlanned(dateStr){
    const c = getContentFor(dateStr);
    if (!c || c.sessionType === 'rest' || isHoliday(dateStr)) return false;
    return !c.optional || isDayComplete(dateStr);
  }

  /* ---------------- state ---------------- */
  let viewDate = todayISO();
  let currentTab = 'plan';
  let sheetOpener = null;
  // Which exercise card is open. undefined = the first one not done; null = none.
  let openSlot;

  /* ---------------- short messages ---------------- */
  function shortDay(iso){ return fromISO(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  let toastTimer = null;
  function toast(msg, opts){
    opts = opts || {};
    const el = document.getElementById('toast');
    el.className = 'toast' + (opts.bad ? ' is-bad' : '');
    el.innerHTML = `<span>${escapeHtml(msg)}</span>${opts.action ? `<button type="button" id="toastAct">${escapeHtml(opts.action)}</button>` : ''}`;
    el.hidden = false;
    if (opts.action) el.querySelector('#toastAct').addEventListener('click', () => { el.hidden = true; opts.run(); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, opts.ms || (opts.action ? 9000 : opts.bad ? 8000 : 3500));
  }
  Store.onFail(() => toast("That wasn't saved. This phone's storage for the app is full or blocked. Tap your initial at the top, then Back up to a file.", { bad: true }));
  Store.onDamage(() => toast("Some saved data couldn't be read. A copy has been kept. Restoring your latest backup should fix it.", { bad: true, ms: 15000 }));

  /* ---------------- anything still being typed ---------------- */
  // Each open log row registers a save here. It runs before the screen changes and
  // when the app is hidden or closed, always against the day the row was drawn for.
  const pending = new Set();
  function flushPending(){ [...pending].forEach(fn => { pending.delete(fn); try { fn(); } catch(e){} }); }
  function goTo(iso){ flushPending(); viewDate = clampISO(iso); ownEditing = false; openSlot = undefined; renderAll(); try { window.scrollTo(0, 0); } catch(e){} }

  /* ---------------- modules (Eat, Mobility, Progress) share these helpers ---------------- */
  const CTX = { nsKey, todayISO, fromISO, toISO, addDays, fmtShort, escapeHtml, getContentFor, loadExerciseLog, toast,
    readObj: base => Store.readObj(nsKey(base)), writeObj: (base, v) => Store.writeJSON(nsKey(base), v), openSheet: (t, m, h) => openSheet(t, m, h) };
  FuelUI.init(CTX);
  MobilityUI.init(CTX);
  ProgressUI.init(Object.assign({
    weeks: () => CAL_WEEKS, phases: PROGRAM.phases, isDayComplete, doneExtras, countsAsPlanned,
    history: getExerciseHistory, openProgress: (name, el) => openProgress(name, el),
  }, CTX));
  const T = str => str || '';

  /* ---------------- tabs ---------------- */
  const VIEWS = { plan: 'planView', fuel: 'fuelView', mobility: 'mobilityView', progress: 'progressView' };
  function showTab(name, opts){
    opts = opts || {};
    flushPending();
    currentTab = name;
    Object.keys(VIEWS).forEach(k => { document.getElementById(VIEWS[k]).hidden = (k !== name); });
    document.querySelectorAll('.tabbar .tab').forEach(b => {
      const on = b.getAttribute('data-tab') === name;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    updateToday();
    if (name === 'plan') renderAll();
    if (name === 'fuel') FuelUI.renderTab(document.getElementById('fuelView'));
    if (name === 'progress') ProgressUI.renderTab(document.getElementById('progressView'));
    if (name === 'mobility'){
      const pref = opts.routine || (opts.fromDay ? MobilityUI.routineForSession(getContentFor(viewDate).sessionType) : null);
      MobilityUI.renderTab(document.getElementById('mobilityView'), pref);
    }
    try { window.scrollTo(0, 0); } catch(e){}
    syncBack();
  }
  // A way back to today, whenever you're looking at another day.
  function updateToday(){ document.getElementById('todayBtn').hidden = currentTab !== 'plan' || viewDate === clampISO(todayISO()); }

  /* ---------------- bottom sheet (menu, routines, rearrange, progression) ---------------- */
  function openSheet(title, meta, html, opener){
    sheetOpener = opener || document.activeElement || null;
    document.getElementById('sheetTitle').textContent = title;
    document.getElementById('sheetMeta').textContent = meta || '';
    document.getElementById('sheetBody').innerHTML = html;
    document.getElementById('sheet').hidden = false;
    document.querySelector('.sheet-panel').scrollTop = 0;
    document.body.classList.add('sheet-open');
    document.getElementById('sheetCloseBtn').focus();
    syncBack();
  }
  function openRoutine(key, opener){
    const r = ROUTINES[key];
    if (!r) return;
    openSheet(r.name, `${r.duration} · ${r.when}`, MobilityUI.stepsHTML(key), opener);
  }
  function closeSheet(){
    const sheet = document.getElementById('sheet');
    if (sheet.hidden) return;
    sheet.hidden = true;
    document.body.classList.remove('sheet-open');
    if (sheetOpener && document.body.contains(sheetOpener)) sheetOpener.focus({ preventScroll: true });
    sheetOpener = null;
    syncBack();
  }

  /* ---------------- the phone's Back button ---------------- */
  // Back closes an open panel, then returns to Plan, then leaves the app. While
  // there's something to step back from, one extra history entry is kept in place.
  let guard = false, skipPop = false, backTimer = null;
  function canStepBack(){
    const profiles = !document.getElementById('profileScreen').hidden;
    return !document.getElementById('sheet').hidden || (profiles ? !!getActiveProfileId() : currentTab !== 'plan');
  }
  function syncBack(){
    clearTimeout(backTimer);
    backTimer = setTimeout(() => {
      if (skipPop) return;                    // still stepping back from last time; popstate will call again
      const want = canStepBack();
      if (want && !guard){ history.pushState({ fit: 1 }, ''); guard = true; }
      else if (!want && guard){ guard = false; skipPop = true; history.back(); }
    }, 30);
  }
  window.addEventListener('popstate', () => {
    if (skipPop){ skipPop = false; syncBack(); return; }
    guard = false;
    if (!document.getElementById('sheet').hidden) closeSheet();
    else if (!document.getElementById('profileScreen').hidden && getActiveProfileId()) enterApp();
    else if (currentTab !== 'plan') showTab('plan');
    syncBack();
  });

  /* ---------------- profile screen + boot flow ---------------- */
  function renderProfileList(){
    const list = document.getElementById('profileList');
    const profiles = loadProfiles();
    if (profiles.length === 0){
      list.innerHTML = `<p class="profile-empty">No profiles yet on this device — add your name below.</p>`;
    } else {
      list.innerHTML = profiles.map(p => `
        <div class="profile-card">
          <button class="profile-select" data-profile="${escapeHtml(p.id)}">
            <span class="profile-avatar" style="background:${avatarColor(p.name)}">${escapeHtml(p.name.slice(0,1).toUpperCase())}</span>
            <span class="profile-name">${escapeHtml(p.name)}<small>Plan starts ${fmtShort(p.start || nextMonday())}</small></span>
          </button>
          <button class="profile-delete" data-delete="${escapeHtml(p.id)}" aria-label="Delete ${escapeHtml(p.name)}'s profile">×</button>
        </div>
      `).join('');
    }
    list.querySelectorAll('[data-profile]').forEach(btn => {
      btn.addEventListener('click', () => {
        setActiveProfileId(btn.getAttribute('data-profile'));
        enterApp();
      });
    });
    list.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-delete');
        const p = profiles.find(x => x.id === id);
        if (window.confirm(`Delete ${p ? p.name : 'this'}'s profile and all their progress on this device? This can't be undone.`)){
          deleteProfile(id);
          renderProfileList();
        }
      });
    });
  }

  function showProfileScreen(){
    flushPending();
    RestUI.stop();
    document.getElementById('todayBtn').hidden = true;
    document.getElementById('mainApp').hidden = true;
    document.getElementById('profileScreen').hidden = false;
    renderProfileList();
    document.getElementById('newProfileName').value = '';
    const si = document.getElementById('newProfileStart');
    if (si) si.value = nextMonday();
    renderBackupAge();
    syncBack();
  }

  function enterApp(){
    document.getElementById('profileScreen').hidden = true;
    document.getElementById('mainApp').hidden = false;
    const active = loadProfiles().find(p => p.id === getActiveProfileId());
    const av = document.getElementById('switchProfileBtn');
    av.textContent = active ? active.name.slice(0, 1).toUpperCase() : '?';
    av.style.background = active ? avatarColor(active.name) : '';
    av.setAttribute('aria-label', `Profile: ${active ? active.name : ''}. Switch, back up or restore.`);
    buildCalendar(activeStart());
    shownToday = todayISO();
    viewDate = clampISO(shownToday);
    ownEditing = false; openSlot = undefined;
    closeSheet();
    const firstOpen = !Store.raw(nsKey(GUIDE_KEY));
    if (firstOpen){ Store.write(nsKey(GUIDE_KEY), '1'); Store.write(nsKey(NEWLOOK_KEY), '1'); }
    showTab('plan');
    if (firstOpen) openGuide(document.getElementById('menuBtn'));
  }

  function addProfileFromInput(){
    const input = document.getElementById('newProfileName');
    const name = input.value.trim();
    if (!name) return;
    const startInput = document.getElementById('newProfileStart');
    const start = startInput && /^\d{4}-\d{2}-\d{2}$/.test(startInput.value) ? startInput.value : nextMonday();
    const id = createProfile(name, start);
    setActiveProfileId(id);
    enterApp();
  }

  function boot(){
    const profiles = loadProfiles();
    const activeId = getActiveProfileId();
    if (activeId && profiles.some(p => p.id === activeId)){
      enterApp();
    } else if (profiles.length === 1){
      setActiveProfileId(profiles[0].id);
      enterApp();
    } else {
      showProfileScreen();
    }
  }

  /* ---------------- rendering: banner, week ---------------- */
  function renderBanner(){
    const el = document.getElementById('startBanner');
    const real = todayISO();
    if (real < PROGRAM_START){
      const days = Math.round((fromISO(PROGRAM_START) - fromISO(real)) / 86400000);
      el.innerHTML = `<div class="banner">Your plan starts <b>${fmtLong(PROGRAM_START)}</b> — <b>${days} day${days===1?'':'s'}</b> to go. You're previewing week ${weekOf(viewDate).weekNum}.</div>`;
    } else if (real > PROGRAM_END){
      el.innerHTML = `<div class="banner">You've finished all ${PROGRAM.weeks.length} weeks - brilliant! This is the final day of the plan.</div>`;
    } else {
      el.innerHTML = '';
    }
  }

  function isThisWeek(week){ const t = todayISO(); return week.days[0].date <= t && week.days[6].date >= t; }
  function renderWeekHead(){
    const week = weekOf(viewDate);
    const phase = PROGRAM.phases.find(p => p.weeks.includes(week.weekNum));
    const trainDays = week.days.filter(d => countsAsPlanned(d.date));
    const done = trainDays.filter(d => isDayComplete(d.date)).length;
    const extra = week.days.reduce((n, d) => n + doneExtras(d.date), 0);
    document.getElementById('phaseName').textContent = phase.name;
    document.getElementById('phaseWeek').innerHTML = `${isThisWeek(week) ? 'This week' : 'Week of ' + shortDay(week.days[0].date)} · week ${week.weekNum} of ${PROGRAM.weeks.length} · ${done} of ${trainDays.length} done${extra ? ` <span class="extra-line">+${extra} extra</span>` : ''}`;
    document.getElementById('prevWeekBtn').disabled = week.days[0].date <= PROGRAM_START;
    document.getElementById('nextWeekBtn').disabled = week.days[6].date >= PROGRAM_END;
  }

  function ringSVG(label, pct, holiday){
    const c = 2 * Math.PI * 16;
    return `<svg class="wd-svg" viewBox="0 0 38 38" aria-hidden="true">
      <circle class="r-base ${pct >= 100 ? 'is-full' : ''} ${holiday ? 'is-off' : ''}" cx="19" cy="19" r="16"/>
      ${pct > 0 && pct < 100 ? `<circle class="r-part" cx="19" cy="19" r="16" stroke-dasharray="${(c * pct / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 19 19)"/>` : ''}
      <text x="19" y="23.5" text-anchor="middle" class="${pct >= 100 && !holiday ? 'is-on' : ''}">${label}</text></svg>`;
  }
  // The little figure under each date says what kind of day it is.
  function dayIcon(c){
    if (c.sessionType === 'rest') return /easy/i.test(c.title) ? PICTOGRAMS.walk : '';
    if (c.sessionType === 'run') return PICTOGRAMS.run;
    if (c.sessionType === 'class') return PICTOGRAMS.burpee;
    if (/upper/i.test(c.title)) return PICTOGRAMS.press;
    return /legs/i.test(c.title) ? PICTOGRAMS.squat : PICTOGRAMS.curl;
  }
  function renderWeekRail(){
    const week = weekOf(viewDate);
    const rail = document.getElementById('weekRail');
    rail.innerHTML = '';
    const real = todayISO();
    week.days.forEach(slot => {
      const realDate = slot.date;                 // calendar date never moves
      const content = getContentFor(realDate);     // may be swapped-in content
      const onHoliday = isHoliday(realDate);
      const pct = onHoliday ? 0 : dayCompletionPct(realDate);
      const done = pct === 100;
      const extraCount = extrasOn(realDate).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `week-dot type-${content.sessionType} ${done?'done':''} ${pct>0&&!done?'partial':''} ${onHoliday?'holiday':''} ${content.optional?'is-optional':''} ${realDate===real?'is-today':''} ${realDate===viewDate?'is-viewing':''}`;
      if (extraCount) btn.classList.add('has-extra', doneExtras(realDate) === extraCount ? 'extra-done' : 'extra-open');
      btn.setAttribute('data-date', realDate);
      btn.innerHTML = `<span class="wd-letter">${slot.dayName.slice(0,3)}</span><span class="wd-ring">${ringSVG(fromISO(realDate).getDate(), pct, onHoliday)}</span><span class="wd-icon">${onHoliday ? '<span class="wd-hol">⛱</span>' : (dayIcon(content) || '')}</span>`;
      if (realDate === viewDate) btn.setAttribute('aria-current', 'date');
      btn.setAttribute('aria-label', `${slot.dayName} ${fmtShort(realDate)}: ${content.title}${realDate===real?' - today':''}${onHoliday?' - holiday mode':(done?' - complete':'')}${extraCount?' - has an added session':''}`);
      btn.addEventListener('click', () => goTo(realDate));
      rail.appendChild(btn);
    });
  }

  /* ---------------- instructions ---------------- */
  // Instructions are stored one per line. Lines that start "Label: ..." get
  // the label picked out so a session reads like a recipe.
  function detailRows(text){
    const t = T(text);
    if (!t) return [];
    // One instruction per line. Plan text written as sentences is split at
    // sentence ends and semicolons, so "Round 1: ... Round 2: ..." reads as steps.
    let rows = t.split('\n').filter(Boolean);
    if (rows.length === 1) rows = splitSentences(rows[0]);
    return rows;
  }
  function rowHTML(r){
    const m = /^([A-Z][A-Za-z0-9 -]{1,14}): (.*)$/.exec(r);
    return m ? `<b>${escapeHtml(m[1])}:</b> ${escapeHtml(m[2])}` : escapeHtml(r);
  }
  function detailHTML(text, cls){
    const rows = detailRows(text);
    if (!rows.length) return '';
    if (rows.length === 1 && !/^[A-Z][A-Za-z -]{1,14}: /.test(rows[0])) return `<div class="${cls || 'station-detail'}">${escapeHtml(rows[0])}</div>`;
    return `<ul class="${cls || 'station-detail'} steps">${rows.map(r => `<li>${rowHTML(r)}</li>`).join('')}</ul>`;
  }
  // The numbered cues on the open exercise: the first three, the rest one tap away.
  function cuesHTML(b){
    const rows = detailRows(b.detail);
    if (!rows.length) return '';
    return `<ol class="cues">${rows.map((r, i) => `<li class="${i > 2 ? 'is-more' : ''}"><i>${i + 1}</i><span>${rowHTML(r)}</span></li>`).join('')}</ol>
      ${rows.length > 3 ? `<button type="button" class="cue-more" data-more>All instructions (${rows.length})</button>` : ''}`;
  }

  function splitSentences(t){
    const safe = t.replace(/\b(e\.g|i\.e|vs|approx|incl|min|max)\.\s/gi, m => m.replace('. ', '.\u0000'));
    return safe.split(/(?<=[.;!?])\s+(?=[A-Z0-9~(])/).map(x => x.replace(/\u0000/g, ' ').replace(/;$/, '').trim()).filter(Boolean);
  }

  // Time fields: anything typed "time", shown as separate boxes.
  function isDuration(f){ return f.type === 'duration' || f.key === 'time'; }
  // Older entries were typed by hand ("1:55", "1.55", "155"). Read what we
  // can; anything unreadable is kept exactly as it was and shown alongside.
  function parseLooseTime(v){
    if (v === undefined || v === null || v === '') return null;
    let secs = TimeBox.parse(v);
    if (secs) return secs;
    const t = String(v).trim().toLowerCase().replace(/\s+/g, '');
    let m = /^(\d+)[.,m'](\d{1,2})s?"?$/.exec(t);                  // 1.55  1m55  1'55
    if (m) return (+m[1]) * 60 + (+m[2]);
    m = /^(\d+)s(ec)?$/.exec(t);                                       // 95s
    if (m) return +m[1];
    m = /^(\d{3,4})$/.exec(t);                                          // 155 -> 1:55
    if (m) return Math.floor(+m[1] / 100) * 60 + (+m[1] % 100);
    return null;
  }

  /* ---------------- the numbers on an exercise ---------------- */
  const STEP = { weight: 2.5, reps: 1, rpe: 1 };
  const unitOf = b => (b && b.ex && EXLIB[b.ex]) ? EXLIB[b.ex].unit : '';
  const hasField = (b, k) => !!(b.log && b.log.fields && b.log.fields.some(f => f.key === k));
  const hasPace = b => hasField(b, 'distance') && hasField(b, 'time');
  // Rest between sets, as the plan's own notes describe it.
  function restSecs(content, b){
    const u = unitOf(b);
    if (u !== 'reps' && u !== 'time') return 0;
    return content.sessionType === 'run' ? 20 : 30;
  }
  function fieldLabel(f){ return { weight: f.label, reps: 'reps (last set)', rpe: 'effort out of 10', distance: 'km', level: 'level / incline', cls: 'which class?' }[f.key] || f.label; }
  // Where a + or - starts from when a box is empty.
  function startAt(b, key, prev){
    if (prev && toNumber(prev[key]) > 0) return toNumber(prev[key]);
    if (key === 'reps') return parseInt(b.rx && b.rx.reps, 10) || 10;
    if (key === 'rpe') return 6;
    return 0;
  }
  // Walking and running show a pace, everything else on a machine an average speed.
  function paceValue(b, v){
    const km = v ? toNumber(v.distance) : NaN, secs = v ? parseLooseTime(v.time) : null;
    if (!(km > 0) || !secs) return null;
    return /tread|walk|run/i.test(b.name)
      ? { n: TimeBox.format(Math.round(secs / km)), u: '/km', label: 'Your pace' }
      : { n: (km / secs * 3600).toFixed(1), u: ' km/h', label: 'Average speed' };
  }
  function resultHTML(b, vals, prev){
    const now = paceValue(b, vals), last = paceValue(b, prev);
    if (!now && !last) return '';
    if (!now) return `<span>Last time<br><small>${escapeHtml(prev.distance)} km in ${escapeHtml(TimeBox.format(parseLooseTime(prev.time)))}</small></span><b>${last.n}<small>${last.u}</small></b>`;
    return `<span>${now.label}${last ? `<br><small>Last: ${last.n}${last.u}</small>` : ''}</span><b>${now.n}<small>${now.u}</small></b>`;
  }
  // One line for a finished or waiting exercise: what you logged, briefly.
  function summaryHTML(b, entry, prev){
    if (!entry) return '';
    const out = [];
    if (entry.weight){
      const d = prev && prev.weight ? Math.round((toNumber(entry.weight) - toNumber(prev.weight)) * 100) / 100 : 0;
      out.push(`${escapeHtml(entry.weight)} kg${d ? ` <em>${d > 0 ? '+' : ''}${d}</em>` : ''}`);
    }
    if (entry.distance) out.push(`${escapeHtml(entry.distance)} km`);
    if (entry.time){ const s = parseLooseTime(entry.time); out.push(s ? TimeBox.format(s) : escapeHtml(entry.time)); }
    if (entry.reps) out.push(`${escapeHtml(entry.reps)} reps`);
    if (entry.cls) out.push(escapeHtml(String(entry.cls).slice(0, 18)));
    if (entry.rpe) out.push(`effort ${escapeHtml(entry.rpe)}`);
    if (entry.level) out.push(`level ${escapeHtml(entry.level)}`);
    return out.slice(0, 2).join('<br>');
  }

  function logInputHTML(block, dateStr){
    if (!block.log || !block.log.fields || !block.log.fields.length) return '';
    const fields = block.log.fields;
    const prev = getMostRecentEntry(block.name, dateStr);
    const saved = getEntryOn(block.name, dateStr);
    const current = saved || {};
    const aria = f => escapeHtml(block.name + ' ' + f.label);
    // A weight is filled in for you (dimmed) from last time. It's only recorded
    // when you tap the big button, or change it.
    const prefill = !current.weight && hasField(block, 'weight') ? ((prev && prev.weight) || '') : '';
    const attr = (f, value, extra) => `class="log-input ${extra || ''}" data-logfield="${f.key}" type="text" inputmode="${f.inputmode || 'text'}" value="${escapeHtml(value)}" aria-label="${aria(f)}" autocomplete="off"`;

    const steppers = fields.filter(f => STEP[f.key]);
    const stepHTML = steppers.map(f => {
      const pre = f.key === 'weight' ? prefill : '';
      const val = current[f.key] !== undefined && current[f.key] !== '' ? current[f.key] : pre;
      return `<div class="stepper" data-step="${f.key}" data-start="${startAt(block, f.key, prev)}">
        <button type="button" data-inc="-1" aria-label="Less ${aria(f)}">−</button>
        <label><span class="st-val"><input ${attr(f, val, pre ? 'is-prefill' : '')} ${pre ? 'data-prefill="1"' : ''} placeholder="${escapeHtml((prev && prev[f.key]) || '–')}"></span>
          <span class="st-lab">${escapeHtml(fieldLabel(f))}${pre ? ' · not saved yet' : ''}</span></label>
        <button type="button" data-inc="1" aria-label="More ${aria(f)}">+</button>
      </div>`;
    }).join('');

    const tiles = fields.filter(f => !isDuration(f) && !steppers.includes(f)).map(f => `
      <label class="log-field ${f.key === 'cls' ? 'is-wide' : ''}">
        <input ${attr(f, current[f.key] || '')} placeholder="${escapeHtml((prev && prev[f.key]) || f.placeholder || '')}">
        <span class="log-field-label">${escapeHtml(fieldLabel(f))}</span>
      </label>`).join('');

    const hasDistance = fields.some(f => f.key === 'distance');
    const durations = fields.filter(isDuration).map(f => {
      const raw = current[f.key] || '';
      const secs = parseLooseTime(raw);
      const keepRaw = raw && !secs;
      return `
      <div class="log-duration"><span class="log-dur-label">${escapeHtml(f.label)}</span>${TimeBox.html(f.key, secs, { parts: hasDistance ? 'hms' : 'ms', label: block.name + ' ' + f.label })
        .replace('class="tbox', keepRaw ? `data-raw="${escapeHtml(raw)}" class="tbox` : 'class="tbox')}
        ${keepRaw ? `<span class="log-raw">Saved as "${escapeHtml(raw)}"</span>` : ''}</div>`;
    }).join('');
    const result = hasPace(block) ? resultHTML(block, current, prev) : '';

    return `<div class="log-row" data-logname="${escapeHtml(block.name)}">
      ${stepHTML}
      ${tiles ? `<span class="log-inputs">${tiles}</span>` : ''}
      ${durations}
      ${hasPace(block) ? `<div class="run-result" ${result ? '' : 'hidden'}>${result}</div>` : ''}
      <span class="log-foot"><span class="log-saved" aria-live="polite"></span><button class="log-clear" type="button" ${saved ? '' : 'hidden'}>Clear</button></span>
    </div>`;
  }

  /* ---------------- a session, exercise by exercise ---------------- */
  // The planned session and each added one are drawn the same way; only where
  // the ticks are kept differs.
  function planSession(day){
    return { key: 'plan', day, content: getContentFor(day), isDone: i => isChecked(day, i), flip: i => toggleChecked(day, i) };
  }
  function extraSession(x, day){
    return { key: x.id, day, content: { sessionType: x.type, blocks: extraBlocks(x) },
      isDone: i => { const y = extrasOn(day).find(e => e.id === x.id); return !!(y && y.ticks && y.ticks[i]); },
      flip: i => updateExtra(day, x.id, y => { if (!y.ticks) y.ticks = {}; y.ticks[i] = !y.ticks[i]; }) };
  }
  function nextOpen(s, after){
    const list = checkableIndices(s.content).filter(i => !s.isDone(i));
    const later = list.find(i => i > after);
    return later !== undefined ? later : (list[0] !== undefined ? list[0] : null);
  }
  function currentOpen(s){
    if (s.key === 'plan' && ownSession(s.day)) return null;
    if (openSlot === null) return null;
    if (openSlot !== undefined){
      const b = openSlot.key === s.key ? s.content.blocks[openSlot.idx] : null;
      return b && !isNote(b) ? openSlot.idx : null;
    }
    if (s.key !== 'plan' || s.day < clampISO(todayISO())) return null;    // past days stay folded
    return nextOpen(s, -1);
  }
  const videoURL = q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

  // "A1" and "A2" are done turn and turn about: say so on the card.
  function pairHint(content, b){
    const m = /^([A-D])[123]$/.exec(b.tag || '');
    if (!m) return '';
    const mates = content.blocks.filter(x => x !== b && x.tag && x.tag[0] === m[1] && /^[A-D][123]$/.test(x.tag));
    if (!mates.length) return '';
    return `<p class="ex-pair">⇄ ${mates.length > 1 ? 'Circuit' : 'Pair'} with <b>${mates.map(x => `${escapeHtml(x.tag)} ${escapeHtml(x.name)}`).join('</b> and <b>')}</b>: take turns, resting about ${restSecs(content, b) || 30} s.</p>`;
  }
  function nodeHTML(b, idx, checked){
    return `<button type="button" class="station-node" aria-label="Mark ${escapeHtml(b.name)} done" aria-pressed="${checked}" data-toggle="${idx}">${PICTOGRAMS[b.pattern] || PICTOGRAMS.core}<span class="p-check">✓</span></button>`;
  }
  function stationHTML(s, idx, open){
    const content = s.content, b = content.blocks[idx], dateStr = s.day;

    if (isNote(b)){
      return `
      <div class="station note">
        <div class="station-line"></div>
        <div class="station-node">${PICTOGRAMS['rest']}</div>
        <details class="station-body">
          <summary><span class="station-name">${escapeHtml(b.name)}</span></summary>
          ${detailHTML(b.detail)}
        </details>
      </div>`;
    }
    const checked = s.isDone(idx);
    const entry = b.log ? getEntryOn(b.name, dateStr) : null;
    const prev = b.log ? getMostRecentEntry(b.name, dateStr) : null;
    const tag = b.tag ? `<span class="station-tag">${escapeHtml(b.tag)}</span>` : '';

    if (idx !== open){
      return `
      <div class="station ${checked?'checked':''}" data-idx="${idx}">
        <div class="station-line"></div>
        ${nodeHTML(b, idx, checked)}
        <button type="button" class="station-row" data-open="${idx}" aria-expanded="false">
          <span class="sr-main"><span class="station-name">${tag}${escapeHtml(b.name)}</span><span class="sr-sub">${b.swappedFrom ? '⇄ ' : ''}${escapeHtml(T(b.prescription))}</span></span>
          <span class="sr-val">${summaryHTML(b, entry, prev)}</span>
        </button>
      </div>`;
    }

    const routine = MobilityUI.routineForBlock(b);
    const rest = restSecs(content, b);
    const next = nextOpen(s, idx);
    const more = next !== null && next !== idx;
    const hasLog = !!(b.log && b.log.fields && b.log.fields.length);
    const go = checked ? 'Save and close' : rest ? (hasLog ? 'Save and start rest' : 'Done, start rest') : more ? (hasLog ? 'Save and next' : 'Done, next') : (hasLog ? 'Save and finish' : 'Done');
    const lastText = prev ? b.log && b.log.fields.map(f => formatEntryValue(f, prev)).filter(Boolean).join(' / ') : '';
    const boxes = hasLog && !hasPace(b) ? `<div class="lasts is-one"><div>Last time<b>${lastText ? `${escapeHtml(lastText)}<small>${shortDay(prev.date)}</small>` : 'Nothing yet'}</b></div></div>` : '';
    const canSwap = b.ex && Exercises.alternatives(b.grp, b.ex, []).length;
    return `
      <div class="station is-open ${checked?'checked':''}" data-idx="${idx}">
        <div class="station-line"></div>
        ${nodeHTML(b, idx, checked)}
        <div class="station-body ex-card">
          <div class="ex-head"><button type="button" class="ex-title" data-open="${idx}" aria-expanded="true"><span class="station-name">${tag}${escapeHtml(b.name)}</span></button>${b.equip ? `<span class="equip equip-${b.equip}">${Exercises.EQUIP[b.equip] || ''}</span>` : ''}</div>
          ${b.prescription ? `<div class="station-prescription">${escapeHtml(T(b.prescription))}</div>` : ''}
          ${b.swappedFrom ? `<div class="swapped-note">⇄ Swapped from ${escapeHtml(b.swappedFrom)} <button type="button" class="undo-swap" data-unswap="${idx}">Undo swap</button></div>` : ''}
          ${pairHint(content, b)}
          ${cuesHTML(b)}
          ${b.cue ? `<div class="station-cue">${escapeHtml(T(b.cue))}</div>` : ''}
          ${boxes}
          ${logInputHTML(b, dateStr)}
          <button type="button" class="go-btn" data-save="${idx}">${go}</button>
          ${canSwap ? `<button type="button" class="swap-ex-btn" data-swapex="${idx}">⇄ Swap exercise</button>` : ''}
          <div class="ex-links">
            ${routine ? `<button type="button" class="ex-link" data-routine="${routine}">Show the moves</button>` : ''}
            ${b.videoQuery ? `<a class="ex-link" target="_blank" rel="noopener" href="${videoURL(b.videoQuery)}">Demo video ↗</a>` : ''}
            ${hasLog && getExerciseHistory(b.name).length >= 2 ? `<button type="button" class="ex-link" data-progress="${escapeHtml(b.name)}">Progress ›</button>` : ''}
            ${rest ? `<button type="button" class="ex-link" data-rest="${rest}">Rest timer ${TimeBox.format(rest)}</button>` : ''}
          </div>
        </div>
      </div>`;
  }

  function restBlockHTML(content, dateStr){
    const idx = 0;
    const b = content.blocks[0];
    const checked = isChecked(dateStr, idx);
    return `
      <div class="rest-block ${checked?'checked':''}">
        <button class="station-node" aria-label="Mark rest day taken" data-toggle="${idx}">
          ${PICTOGRAMS['rest']}
          <span class="p-check">✓</span>
        </button>
        <div class="station-body">
          <div class="station-name">${escapeHtml(b.name)}</div>
          ${detailHTML(b.detail)}
          <button class="routine-link" data-routine="offday">Rest-day reset · 12 min ›</button>
        </div>
      </div>`;
  }

  /* ---------------- rearrange-the-week sheet ---------------- */
  // Drag a session onto another day to swap them, or tap one then tap another.
  const TYPE_LABEL = { gym:'Strength', run:'Cardio', rest:'Rest', class:'Class' };
  let rrSelected = null;
  function rearrangeHTML(week){
    const real = todayISO();
    const order = getWeekOrder(week.days[0].date);
    const moved = order.some((v, i) => v !== i);
    return `
      <p class="rr-help">Drag a session onto another day to swap them - or tap one session, then tap the day you want it on.</p>
      <ol class="rr-list" id="rrList">${week.days.map((slot, i) => {
        const c = getContentFor(slot.date);
        const tag = TYPE_LABEL[c.sessionType] || '';
        const flags = [slot.date === real ? '<span class="rr-flag is-today">Today</span>' : '', slot.date === viewDate ? '<span class="rr-flag">Viewing</span>' : ''].join('');
        return `<li class="rr-row ${rrSelected === slot.date ? 'is-source' : ''} ${rrSelected && rrSelected !== slot.date ? 'is-droppable' : ''}" data-date="${slot.date}">
          <div class="rr-day"><b>${slot.dayName.slice(0,3)}</b><span>${fromISO(slot.date).getDate()} ${fromISO(slot.date).toLocaleDateString('en-GB', { month: 'short' })}</span>${flags}</div>
          <button class="rr-tile type-${c.sessionType} ${rrSelected === slot.date ? 'is-selected' : ''}" data-date="${slot.date}" aria-pressed="${rrSelected === slot.date}">
            <span class="rr-grip" aria-hidden="true">⠿</span>
            <span class="rr-tag">${tag}</span>
            <span class="rr-title">${escapeHtml(c.title)}</span>
            ${isDayComplete(slot.date) ? '<span class="rr-done" aria-label="done">✓</span>' : ''}
            ${isSwapped(slot.date) ? '<span class="rr-moved" title="Moved from its original day">⇄</span>' : ''}
          </button>
        </li>`;
      }).join('')}</ol>
      <p class="rr-status" id="rrStatus" role="status">${rrSelected ? `Now tap the day to swap <b>${escapeHtml(getContentFor(rrSelected).title)}</b> with.` : ''}</p>
      <div class="rr-actions">
        <button class="ghost-btn" id="rrReset" ${moved ? '' : 'disabled'}>Reset week</button>
        <button class="today-btn" id="rrDone">Done</button>
      </div>`;
  }
  function openRearrange(opener){
    rrSelected = null;
    const week = weekOf(viewDate);
    openSheet('Move sessions around', `Week ${week.weekNum} · ${week.dateRange}. Ticks and logs move with their session.`, rearrangeHTML(week), opener);
    wireRearrange(week);
  }
  function refreshRearrange(week, flash){
    document.getElementById('sheetBody').innerHTML = rearrangeHTML(week);
    wireRearrange(week);
    (flash || []).forEach(d => { const row = document.querySelector(`.rr-row[data-date="${d}"]`); if (row) row.classList.add('just-swapped'); });
    renderAll();
  }
  function doSwap(week, a, b){
    if (!a || !b || a === b) return;
    flushPending();
    performSwap(a, b);
    openSlot = undefined;
    rrSelected = null;
    refreshRearrange(week, [a, b]);
  }
  function wireRearrange(week){
    const body = document.getElementById('sheetBody');
    body.querySelector('#rrDone').addEventListener('click', closeSheet);
    body.querySelector('#rrReset').addEventListener('click', () => { resetWeekOrder(week.days[0].date); rrSelected = null; refreshRearrange(week); });
    body.querySelectorAll('.rr-row').forEach(row => row.addEventListener('click', e => {
      // tapping anywhere on a row (not the tile) when a session is picked = drop it here
      if (rrSelected && !e.target.closest('.rr-tile')) doSwap(week, rrSelected, row.getAttribute('data-date'));
    }));
    body.querySelectorAll('.rr-tile').forEach(tile => {
      let start = null, dragging = false, target = null;
      const rows = () => [...body.querySelectorAll('.rr-row')];
      tile.addEventListener('pointerdown', e => {
        if (e.button !== undefined && e.button !== 0) return;
        start = { x: e.clientX, y: e.clientY }; dragging = false; target = null;
        try { tile.setPointerCapture(e.pointerId); } catch(err){}
      });
      tile.addEventListener('pointermove', e => {
        if (!start) return;
        const dy = e.clientY - start.y;
        if (!dragging && Math.abs(dy) > 8){ dragging = true; tile.classList.add('is-dragging'); body.classList.add('rr-dragging'); }
        if (!dragging) return;
        e.preventDefault();
        tile.style.transform = `translateY(${dy}px)`;
        target = null;
        rows().forEach(r => {
          const rc = r.getBoundingClientRect();
          const over = e.clientY >= rc.top && e.clientY <= rc.bottom && r.getAttribute('data-date') !== tile.getAttribute('data-date');
          r.classList.toggle('is-target', over);
          if (over) target = r.getAttribute('data-date');
        });
      });
      const end = () => {
        if (!start) return;
        const wasDrag = dragging;
        start = null; dragging = false;
        tile.style.transform = '';
        tile.classList.remove('is-dragging'); body.classList.remove('rr-dragging');
        rows().forEach(r => r.classList.remove('is-target'));
        const me = tile.getAttribute('data-date');
        if (wasDrag){ if (target) doSwap(week, me, target); return; }
        // a tap: pick this session, or drop the picked one here
        if (rrSelected && rrSelected !== me) doSwap(week, rrSelected, me);
        else { rrSelected = rrSelected === me ? null : me; refreshRearrange(week); }
      };
      tile.addEventListener('pointerup', end);
      tile.addEventListener('pointercancel', () => { start = null; dragging = false; tile.style.transform = ''; tile.classList.remove('is-dragging'); body.classList.remove('rr-dragging'); });
      tile.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); start = { x: 0, y: 0 }; end(); } });
    });
  }

  /* ---------------- exercise progression ---------------- */
  // One small line chart per logged field (weight, time, power...) over time.
  function chartSVG(points, opts){
    const W = 320, H = 150, L = 46, R = 12, Tp = 14, B = 26;
    if (!points.length) return '';
    const vs = points.map(p => p.v);
    let lo = Math.min(...vs), hi = Math.max(...vs);
    if (hi - lo < 1e-9){ lo -= 1; hi += 1; }
    const padV = (hi - lo) * 0.15; lo -= padV; hi += padV;
    const X = i => points.length === 1 ? (L + (W - L - R) / 2) : L + i * (W - L - R) / (points.length - 1);
    const Y = v => Tp + (hi - v) / (hi - lo) * (H - Tp - B);
    const ticks = [hi - padV, (hi + lo) / 2, lo + padV];
    const grid = ticks.map(t => `<line class="ch-grid" x1="${L}" x2="${W - R}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}"/>
      <text class="ch-ylab" x="${L - 6}" y="${(Y(t) + 3.5).toFixed(1)}" text-anchor="end">${opts.fmt(t)}</text>`).join('');
    const path = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
    const dots = points.map((p, i) => `<g class="ch-pt" tabindex="0" data-tip="${escapeHtml(p.tip)}">
        <circle class="ch-hit" cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="14"/>
        <circle class="ch-dot" cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="4.5"/><title>${escapeHtml(p.tip)}</title></g>`).join('');
    const xl = points.length > 1
      ? `<text class="ch-xlab" x="${L}" y="${H - 6}" text-anchor="start">${points[0].x}</text><text class="ch-xlab" x="${W - R}" y="${H - 6}" text-anchor="end">${points[points.length - 1].x}</text>`
      : `<text class="ch-xlab" x="${X(0)}" y="${H - 6}" text-anchor="middle">${points[0].x}</text>`;
    return `<figure class="chart">
      <figcaption class="ch-title">${escapeHtml(opts.title)}<span>${escapeHtml(opts.caption || '')}</span></figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(opts.title)}">${grid}<path class="ch-line" d="${path}"/>${dots}${xl}</svg>
      <div class="ch-tip" aria-live="polite">Tap a point for details</div>
    </figure>`;
  }
  function fieldsForExercise(name){
    const e = Exercises.byName[name];
    return e ? Exercises.fields(e) : [];
  }
  function openProgress(name, opener){
    const hist = getExerciseHistory(name);
    const sd = iso => fromISO(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const charts = [], lines = [];
    fieldsForExercise(name).forEach(f => {
      const dur = isDuration(f);
      const pts = hist.map(e => ({ e, v: dur ? parseLooseTime(e[f.key]) : parseFloat(e[f.key]) })).filter(p => p.v > 0);
      if (!pts.length) return;
      const fmt = v => dur ? TimeBox.format(v) : `${Math.round(v * 10) / 10}${f.unit || ''}`;
      const lowerBetter = false;
      const first = pts[0].v, last = pts[pts.length - 1].v;
      if (pts.length > 1 && first !== last){
        const better = lowerBetter ? last < first : last > first;
        const diff = Math.abs(last - first);
        lines.push(`<b>${escapeHtml(f.label)}:</b> ${fmt(first)} → ${fmt(last)} (${dur ? TimeBox.format(diff) : (Math.round(diff * 10) / 10) + (f.unit || '')} ${lowerBetter ? (better ? 'faster' : 'slower') : (better ? 'up' : 'down')})`);
      }
      charts.push(chartSVG(pts.map(p => ({ x: sd(p.e.date), v: p.v, tip: `${sd(p.e.date)} · ${fieldsForExercise(name).map(g => formatEntryValue(g, p.e)).filter(Boolean).join(' / ')}` })),
        { title: f.label, caption: lowerBetter ? 'lower is faster' : (f.unit ? f.unit.trim() : ''), fmt }));
    });
    const html = `<p class="pg-verdict">${lines.length ? lines.join('<br>') : `${hist.length} sessions logged.`}</p>${charts.join('') || '<p class="pg-verdict">Nothing with numbers to chart yet.</p>'}`;
    openSheet(`Progress · ${name}`, `${hist.length} logged sessions`, html, opener);
    document.querySelectorAll('#sheetBody .chart').forEach(ch => ch.querySelectorAll('.ch-pt').forEach(pt => {
      const show = () => { ch.querySelectorAll('.ch-pt').forEach(x => x.classList.remove('is-on')); pt.classList.add('is-on'); ch.querySelector('.ch-tip').textContent = pt.getAttribute('data-tip'); };
      pt.addEventListener('click', show); pt.addEventListener('focus', show); pt.addEventListener('mouseenter', show);
    }));
  }

  /* ---------------- swap an exercise ---------------- */
  function openSwapExercise(idx, opener){
    flushPending();
    swapPicker(getContentFor(viewDate), idx, getBaseContentFor(viewDate).blocks[idx].ex, opener,
      pick => setExSwap(viewDate, idx, pick));
  }
  function openExtraSwap(extraId, idx, opener){
    flushPending();
    const x = extrasOn(viewDate).find(e => e.id === extraId);
    if (!x) return;
    const baseId = x.blocks[idx].orig || x.blocks[idx].ex;
    swapPicker({ blocks: extraBlocks(x) }, idx, baseId, opener, pick => updateExtra(viewDate, extraId, y => {
      const b = y.blocks[idx];
      if (pick){ if (!b.orig) b.orig = b.ex; b.ex = pick; }
      else if (b.orig){ b.ex = b.orig; delete b.orig; }
    }));
  }
  function swapPicker(content, idx, baseId, opener, apply){
    const b = content.blocks[idx];
    if (!b || !b.ex) return;
    const taken = content.blocks.filter((x, i) => i !== idx && x.ex).map(x => x.ex);
    const alts = Exercises.alternatives(b.grp, b.ex, taken);
    const rows = alts.map(a => {
      const pres = Exercises.resolve({ ex: a.e.id, grp: b.grp, rx: b.rx }).prescription;
      return `<button class="swap-opt" data-pick="${a.e.id}">
        <span class="swap-opt-name">${escapeHtml(a.e.name)}</span>
        <span class="swap-opt-meta"><span class="equip equip-${a.e.equip}">${Exercises.EQUIP[a.e.equip] || ''}</span>${a.similar ? '<span class="swap-opt-sim">Closest match</span>' : ''}${a.e.id === baseId ? '<span class="swap-opt-sim">Original</span>' : ''}<span class="swap-opt-rx">${escapeHtml(pres)}</span></span>
      </button>`;
    }).join('');
    openSheet('Swap exercise', `Instead of ${b.name}. Same sets and reps, same tick.`, `<div class="swap-list">${rows}</div>`, opener);
    document.querySelectorAll('#sheetBody [data-pick]').forEach(btn => btn.addEventListener('click', () => {
      const pick = btn.getAttribute('data-pick');
      apply(pick === baseId ? null : pick);
      closeSheet();
      renderAll();
    }));
  }

  function openGuide(opener){
    const html = GUIDE.sections.map(s => `<section class="guide-sec"><h3>${escapeHtml(s.h)}</h3><ul>${s.p.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></section>`).join('');
    openSheet(GUIDE.title, 'A two-minute read - reopen it any time from the ⋯ menu.', html, opener);
  }

  /* ---------------- "I did my own session" ---------------- */
  let ownEditing = false;
  function renderOwnUI(content){
    const slot = document.getElementById('ownSlot');
    const rail = document.getElementById('stationRail');
    if (content.sessionType === 'rest'){ slot.innerHTML = ''; rail.classList.remove('is-own'); return; }
    const own = ownSession(viewDate);
    rail.classList.toggle('is-own', !!own);
    if (own){
      slot.innerHTML = `<div class="own-banner"><span class="own-tick">✓</span><div><b>Own session - counted as done</b>${own.note ? `<span>${escapeHtml(own.note)}</span>` : ''}</div><button class="ghost-btn" id="ownUndo">Undo</button></div>`;
      slot.querySelector('#ownUndo').addEventListener('click', () => { setOwnSession(viewDate, null); renderAll(); });
    } else if (ownEditing){
      slot.innerHTML = `<div class="own-panel">
        <label for="ownNote">What did you do instead? <small>(optional)</small></label>
        <input id="ownNote" type="text" maxlength="100" placeholder="e.g. 45 min spin class, my usual leg day">
        <div class="own-actions"><button class="ghost-btn" id="ownCancel">Cancel</button><button class="today-btn solid" id="ownSave">Count today as done</button></div>
      </div>`;
      slot.querySelector('#ownCancel').addEventListener('click', () => { ownEditing = false; renderOwnUI(content); });
      slot.querySelector('#ownSave').addEventListener('click', () => { setOwnSession(viewDate, slot.querySelector('#ownNote').value.trim()); ownEditing = false; renderAll(); });
      slot.querySelector('#ownNote').focus();
    } else {
      slot.innerHTML = '';
    }
  }

  function renderHolidayUI(){
    const panel = document.getElementById('holidayPanel');
    const reasonInput = document.getElementById('holidayReasonInput');
    const on = isHoliday(viewDate);
    panel.hidden = !on;
    reasonInput.value = on ? getHolidayReason(viewDate) : '';
  }

  /* ---------------- the ⋯ menu ---------------- */
  function openMenu(opener){
    flushPending();
    const content = getContentFor(viewDate);
    const item = (id, icon, title, sub) => `<button type="button" class="menu-item" id="${id}"><i aria-hidden="true">${icon}</i><span><b>${title}</b><small>${sub}</small></span></button>`;
    const html = `<div class="menu">
      ${item('swapToggleBtn', '⇄', 'Move sessions around this week', 'Ticks and logs move with their session')}
      ${item('menuAdd', '+', 'Add a session', 'An extra workout, or your own activity')}
      ${item('holidayToggleBtn', '⛱', isHoliday(viewDate) ? 'Undo Holiday Mode' : 'Mark as Holiday Mode', isHoliday(viewDate) ? 'Count this day again' : 'Excuses this day')}
      ${content.sessionType !== 'rest' ? item('ownBtn', '✓', ownSession(viewDate) ? 'Undo my own session' : 'I did my own session instead', ownSession(viewDate) ? 'Go back to the planned one' : 'Counts this day as done') : ''}
      ${item('menuGuide', '?', 'How this works', 'Effort, weights and missed days')}
      ${item('menuBackup', '⤓', 'Back up to a file', backupAgeText())}
      ${item('menuSwitch', '☺', 'Switch profile', 'Restore a backup, see the app version')}
    </div>`;
    openSheet(fmtLong(viewDate), content.title, html, opener);
    const q = id => document.getElementById(id);
    const menu = () => q('menuBtn');
    q('swapToggleBtn').addEventListener('click', () => openRearrange(menu()));
    q('menuAdd').addEventListener('click', () => openAddSession(menu()));
    q('holidayToggleBtn').addEventListener('click', () => { setHoliday(viewDate, !isHoliday(viewDate), getHolidayReason(viewDate)); closeSheet(); renderAll(); });
    if (q('ownBtn')) q('ownBtn').addEventListener('click', () => {
      closeSheet();
      if (ownSession(viewDate)){ setOwnSession(viewDate, null); renderAll(); }
      else { ownEditing = true; openSlot = null; renderAll(); q('ownSlot').scrollIntoView({ block: 'center' }); q('ownNote').focus(); }
    });
    q('menuGuide').addEventListener('click', () => openGuide(menu()));
    q('menuBackup').addEventListener('click', () => { closeSheet(); downloadBackup(); renderBackupNudge(); });
    q('menuSwitch').addEventListener('click', () => { closeSheet(); showProfileScreen(); });
  }

  /* ---------------- the big card at the top of the day ---------------- */
  const TYPE_NAME = { gym:'Strength', run:'Cardio', rest:'Rest', class:'Class Day' };
  const stat = (big, unit, label) => `<div><b>${big}${unit ? ` <small>${unit}</small>` : ''}</b><span>${label}</span></div>`;
  function heroStats(content){
    const lib = content.blocks.filter(b => unitOf(b));
    const strength = lib.filter(b => ['reps', 'time'].includes(unitOf(b)));
    const cardioMins = lib.reduce((m, b) => {
      const u = unitOf(b), rx = b.rx || {};
      if (u === 'steady') return m + (rx.min || 0);
      if (u === 'interval') return m + Math.round(5 + rx.rounds * (rx.work + rx.rest) / 60);
      return u === 'tabata' ? m + 4 : m;
    }, 0);
    const cls = lib.find(b => unitOf(b) === 'class');
    const first = strength[0] && strength[0].rx;
    const out = [];
    if (content.sessionType === 'rest'){
      const b = content.blocks[0];
      return b && b.prescription ? `<div class="hero-stats">${stat(escapeHtml(b.prescription.replace(/\s*min$/, '')), 'min', 'easy movement')}</div>` : '';
    }
    if (cls && cls.rx && cls.rx.min) out.push(stat(cls.rx.min, 'min', 'class'));
    if (strength.length) out.push(stat(strength.length, '', strength.length === 1 ? 'exercise' : 'exercises'));
    if (content.sessionType === 'gym' && first && first.sets) out.push(stat(`${first.sets} × ${first.reps || first.secs + ' s'}`, '', 'to start'));
    if (cardioMins) out.push(stat(cardioMins, 'min', 'cardio'));
    return out.length ? `<div class="hero-stats">${out.join('')}</div>` : '';
  }
  function ringBig(done, total){
    const c = 2 * Math.PI * 26;
    return `<svg class="hero-ring" viewBox="0 0 62 62" role="img" aria-label="${done} of ${total} done"><circle cx="31" cy="31" r="26"/>${done ? `<circle class="is-on" cx="31" cy="31" r="26" stroke-dasharray="${(c * done / total).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 31 31)"/>` : ''}<text x="31" y="38" text-anchor="middle">${done}/${total}</text></svg>`;
  }
  function renderHero(content){
    const el = document.getElementById('hero');
    const type = content.sessionType, rest = type === 'rest';
    const idxs = checkableIndices(content);
    const done = ownSession(viewDate) ? idxs.length : idxs.filter(i => isChecked(viewDate, i)).length;
    const d = fromISO(viewDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    const compact = !rest && done > 0;
    const added = extrasOn(viewDate).length;
    const links = rest ? [] : [['gymWarmup', 'Warm-up moves'], ['cooldown', 'Cool-down']];

    el.className = `hero type-${type} ${compact ? 'is-compact' : ''}`;
    el.innerHTML = `
      ${!rest && idxs.length ? ringBig(done, idxs.length) : ''}
      <p class="hero-date" id="dhDate" data-date="${viewDate}">${d}${viewDate === todayISO() ? ' · Today' : ''}</p>
      <p class="chips"><span class="chip is-type">${TYPE_NAME[type]}</span>${rest ? '' : content.optional ? '<span class="chip is-optional">Bonus</span>' : '<span class="chip is-key">Main</span>'}${isSwapped(viewDate) ? '<span class="chip">⇄ Moved</span>' : ''}${isHoliday(viewDate) ? '<span class="chip is-hol">⛱ Holiday</span>' : ''}</p>
      <h1 class="session-title" id="sessionTitle">${escapeHtml(content.title)}</h1>
      ${content.subtitle && !compact ? `<p class="session-subtitle" id="sessionSubtitle">${escapeHtml(content.subtitle)}</p>` : ''}
      ${done && done === idxs.length && !rest ? '<p class="hero-done">✓ Session complete</p>' : ''}
      ${compact ? '' : heroStats(content)}
      ${links.length || added ? `<div class="hero-links">${links.map(([k, label]) => `<button type="button" class="routine-link pill" data-routine="${k}">${label} ›</button>`).join('')}${rest ? '' : '<button type="button" class="routine-link pill" data-open-guide="1">How hard? ›</button>'}${added ? `<button type="button" class="routine-link pill add-pill" data-goto-extra="1">${added} added ↓</button>` : ''}</div>` : ''}`;
    el.querySelectorAll('[data-routine]').forEach(btn => btn.addEventListener('click', () => openRoutine(btn.getAttribute('data-routine'), btn)));
    el.querySelectorAll('[data-open-guide]').forEach(btn => btn.addEventListener('click', () => openGuide(btn)));
    el.querySelectorAll('[data-goto-extra]').forEach(btn => btn.addEventListener('click', () => scrollToExtra()));
  }

  /* ---------------- missed sessions and breaks ---------------- */
  // A short note only: it never changes the plan.
  function profileStart(){ return clampISO(activeStart()); }
  function touched(d){
    if (ownSession(d)) return true;
    const p = loadProgress()[d];
    if (p && Object.values(p).some(Boolean)) return true;
    if (extrasOn(d).some(x => x.ticks && Object.values(x.ticks).some(Boolean))) return true;
    return Object.values(loadExerciseLog()).some(l => Array.isArray(l) && l.some(e => e && e.date === d));
  }
  function coachNote(){
    const real = todayISO();
    if (viewDate !== real || !DAY_INDEX[real]) return null;
    if (!Store.raw(nsKey(NEWLOOK_KEY))) return { key: 'look', title: 'New look, same plan', ok: 'Got it',
      body: 'Tap an exercise to open it. Moving sessions, holiday and "my own session" are now under the ⋯ button at the top. Your ticks and weights are all still here.' };
    if (isHoliday(real)) return null;
    const start = profileStart();
    const train = d => { if (!DAY_INDEX[d]) return false; const c = getContentFor(d); return c.sessionType !== 'rest' && !c.optional; };
    const dismissed = Store.raw(nsKey(COACH_KEY)) || '';
    // A week with nothing logged: ease back in. Shown until two sessions are done.
    let gapEnd = null;
    for (let back = 0; back <= 10 && !gapEnd; back++){
      const end = addDays(real, -back);
      const span = [1, 2, 3, 4, 5, 6, 7].map(n => addDays(end, -n));
      if (span.every(d => d >= start && !touched(d)) && span.filter(train).length >= 3) gapEnd = end;
    }
    if (gapEnd){
      let since = 0;
      for (let d = gapEnd; d < real; d = addDays(d, 1)) if (touched(d)) since++;
      const key = 'gap:' + gapEnd.slice(0, 7);
      if (since < 2 && dismissed !== key) return { key, tone: 'warn', title: 'Coming back after a week off?', ok: "I've been training",
        body: "Go gently for your next two sessions: a bit lighter, and it's fine to do one set fewer. Then carry on as normal. No need to make up what you missed." };
    }
    const week = weekOf(real);
    const missed = week.days.filter(d => d.date < real && d.date >= start && train(d.date) && !isHoliday(d.date) && !touched(d.date));
    if (!missed.length) return null;
    const key = 'missed:' + week.days[0].date + ':' + missed.length;
    if (dismissed === key) return null;
    const name = d => `${fromISO(d).toLocaleDateString('en-GB', { weekday: 'short' })} ${getContentFor(d).title}`;
    const spare = week.days.some(d => d.date >= real && getContentFor(d.date).sessionType === 'rest');
    return { key, title: `${missed.length === 1 ? name(missed[0].date) + " isn't" : missed.length + " sessions aren't"} ticked`, ok: 'Got it',
      body: spare ? "No need to double up. You can move a session onto a rest day from the ⋯ menu." : "No need to double up to catch up. Just carry on with the next one." };
  }
  function renderCoach(){
    const el = document.getElementById('coachNote');
    const note = coachNote();
    el.hidden = !note;
    if (!note){ el.innerHTML = ''; return; }
    el.className = 'coach ' + (note.tone === 'warn' ? 'is-warn' : '');
    el.innerHTML = `<div><b>${escapeHtml(note.title)}</b><p>${escapeHtml(note.body)}</p></div><button type="button" id="coachOk">${escapeHtml(note.ok)}</button>`;
    el.querySelector('#coachOk').addEventListener('click', () => {
      if (note.key === 'look') Store.write(nsKey(NEWLOOK_KEY), '1'); else Store.write(nsKey(COACH_KEY), note.key);
      renderCoach();
    });
  }

  /* ---------------- the day ---------------- */
  function renderDay(){
    const content = getContentFor(viewDate);    // swap-aware content
    const view = document.getElementById('planView');
    view.className = `view type-${content.sessionType}`;
    view.style.setProperty('--session-accent', accentVar(content.sessionType));
    document.getElementById('sessionCard').className = `session-card type-${content.sessionType}`;

    renderHero(content);

    const fuelSlot = document.getElementById('fuelToday');
    fuelSlot.innerHTML = FuelUI.todayCardHTML(viewDate);
    fuelSlot.querySelectorAll('[data-open-eat]').forEach(btn => btn.addEventListener('click', () => showTab('fuel')));

    const rail = document.getElementById('stationRail');
    const s = planSession(viewDate);
    if (content.sessionType === 'rest'){
      rail.innerHTML = restBlockHTML(content, viewDate);
    } else {
      const open = currentOpen(s);
      rail.innerHTML = content.blocks.map((b, i) => stationHTML(s, i, open)).join('');
    }
    wireSession(rail, s);
    renderOwnUI(content);
    renderExtras();
    renderHolidayUI();
  }

  function wireSession(root, s){
    const day = s.day;                           // everything here saves to the day it was drawn for
    root.querySelectorAll('[data-toggle]').forEach(el => el.addEventListener('click', () => {
      flushPending();
      const i = Number(el.getAttribute('data-toggle'));
      const wasOpen = currentOpen(s) === i;
      s.flip(i);
      if (wasOpen){ const n = nextOpen(s, i); openSlot = s.key === 'plan' ? undefined : (n === null ? null : { key: s.key, idx: n }); }
      renderAll();
    }));
    root.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', () => {
      flushPending();
      const i = Number(el.getAttribute('data-open'));
      openSlot = currentOpen(s) === i ? null : { key: s.key, idx: i };
      renderAll();
      revealOpen();
    }));
    root.querySelectorAll('[data-more]').forEach(btn => btn.addEventListener('click', () => { btn.previousElementSibling.classList.add('show-all'); btn.remove(); }));
    root.querySelectorAll('.log-row').forEach(row => {
      const i = Number(row.closest('.station').getAttribute('data-idx'));
      wireLogRow(row, day, s.content.blocks[i]);
    });
    root.querySelectorAll('[data-save]').forEach(btn => btn.addEventListener('click', () => saveAndNext(s, root, Number(btn.getAttribute('data-save')))));
    root.querySelectorAll('[data-rest]').forEach(btn => btn.addEventListener('click', () => RestUI.start(+btn.getAttribute('data-rest'))));
    root.querySelectorAll('[data-progress]').forEach(btn => btn.addEventListener('click', () => openProgress(btn.getAttribute('data-progress'), btn)));
    root.querySelectorAll('[data-routine]').forEach(btn => btn.addEventListener('click', () => openRoutine(btn.getAttribute('data-routine'), btn)));
    root.querySelectorAll('[data-swapex]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.getAttribute('data-swapex'));
      openSlot = { key: s.key, idx: i };
      if (s.key === 'plan') openSwapExercise(i, btn); else openExtraSwap(s.key, i, btn);
    }));
    root.querySelectorAll('[data-unswap]').forEach(btn => btn.addEventListener('click', () => {
      flushPending();
      const i = Number(btn.getAttribute('data-unswap'));
      openSlot = { key: s.key, idx: i };
      if (s.key === 'plan') setExSwap(day, i, null);
      else updateExtra(day, s.key, x => { const b = x.blocks[i]; if (b.orig){ b.ex = b.orig; delete b.orig; } });
      renderAll();
    }));
  }

  function revealOpen(){
    const card = document.querySelector('#planView .station.is-open');
    if (!card) return;
    const top = card.getBoundingClientRect().top;
    if (top < 8 || top > window.innerHeight * 0.45) window.scrollBy({ top: top - 72, behavior: 'smooth' });
  }

  function saveAndNext(s, root, idx){
    const row = root.querySelector(`.station[data-idx="${idx}"] .log-row`);
    if (row && !row._save()) return;                       // something needs fixing first
    const was = s.isDone(idx);
    if (!was && s.flip(idx) === false) return;
    const rest = was ? 0 : restSecs(s.content, s.content.blocks[idx]);
    const next = was ? null : nextOpen(s, idx);
    openSlot = next === null ? null : { key: s.key, idx: next };
    renderAll();
    if (next !== null) revealOpen();
    else if (!was){ toast('Session complete. Nice work.'); if (s.key === 'plan') window.scrollTo({ top: 0, behavior: 'smooth' }); }
    if (rest && next !== null && s.day === clampISO(todayISO())) RestUI.start(rest);
  }

  function say(el, msg, bad){
    if (!el) return;
    el.textContent = msg; el.classList.toggle('is-bad', !!bad);
    clearTimeout(el._t);
    if (msg && !bad) el._t = setTimeout(() => { el.textContent = ''; }, 1800);
  }
  // One exercise's boxes. Saves as you type (after a short pause), again when you
  // leave a box, and again if the app is closed. Something out of range is
  // flagged and left out; whatever was saved before stays. A dimmed, filled-in
  // value isn't recorded until you change it or tap the big button.
  function wireLogRow(row, day, block){
    const name = row.getAttribute('data-logname');
    const inputs = [...row.querySelectorAll('.log-input')], boxes = [...row.querySelectorAll('.tbox')];
    const status = row.querySelector('.log-saved'), clear = row.querySelector('.log-clear');
    const result = row.querySelector('.run-result');
    let timer = null, dead = false;
    const read = final => {
      const old = getEntryOn(name, day), keep = k => (old && old[k]) || '';
      const values = {}, errors = [];
      inputs.forEach(inp => {
        const k = inp.getAttribute('data-logfield');
        if (inp.hasAttribute('data-prefill')){ values[k] = keep(k); return; }
        if (inp.value.trim() === inp.defaultValue.trim()){ values[k] = inp.defaultValue.trim(); inp.classList.remove('is-bad'); return; }
        const c = checkField(k, inp.value);
        inp.classList.toggle('is-bad', !!c.error);
        if (c.error){ errors.push(c.error); values[k] = keep(k); }
        else { values[k] = c.value; if (final) inp.value = c.value; }
      });
      boxes.forEach(box => {
        const k = box.getAttribute('data-tbox');
        if (!TimeBox.valid(box)){ errors.push('Minutes and seconds only go up to 59'); values[k] = keep(k); return; }
        const secs = TimeBox.read(box);
        values[k] = secs ? TimeBox.format(secs) : (box.getAttribute('data-raw') || '');
      });
      return { old, values, errors };
    };
    const commit = final => {
      if (dead) return true;
      const { old, values, errors } = read(final);
      if (errors.length && !final) return false;              // still typing - wait before complaining
      const entry = Object.assign({}, old || {}, values);
      const filled = Object.keys(entry).some(k => k !== 'date' && entry[k] !== '' && entry[k] !== undefined);
      const same = old ? Object.keys(values).every(k => (old[k] || '') === values[k]) : !filled;
      let ok = true;
      if (!same){
        if (!filled && !final) return true;
        ok = putExerciseEntry(name, day, filled ? entry : null);
        if (ok) clear.hidden = !filled;
      }
      if (!ok) say(status, 'Not saved', true);
      else if (errors.length) say(status, errors[0] + '. Not saved.', true);
      else if (!same) say(status, filled ? 'Saved ✓' : 'Cleared');
      else if (status.classList.contains('is-bad')) say(status, '');
      return ok && !errors.length;
    };
    const live = () => {
      if (!result) return;
      const html = resultHTML(block, read(false).values, getMostRecentEntry(name, day));
      result.innerHTML = html; result.hidden = !html;
    };
    const finish = () => { clearTimeout(timer); pending.delete(finish); commit(true); };
    const edit = () => { live(); pending.add(finish); clearTimeout(timer); timer = setTimeout(() => commit(false), 600); };
    const confirm = inp => { if (inp.hasAttribute('data-prefill')){ inp.removeAttribute('data-prefill'); const shown = inp.value; inp.defaultValue = ''; inp.value = shown; inp.classList.remove('is-prefill'); const lab = inp.closest('label').querySelector('.st-lab'); if (lab) lab.textContent = lab.textContent.replace(' · not saved yet', ''); } };
    inputs.forEach(inp => { inp.addEventListener('input', () => { confirm(inp); edit(); }); inp.addEventListener('change', finish); });
    row.querySelectorAll('.stepper').forEach(st => {
      const inp = st.querySelector('.log-input'), key = st.getAttribute('data-step');
      st.querySelectorAll('[data-inc]').forEach(btn => btn.addEventListener('click', () => {
        const dir = +btn.getAttribute('data-inc');
        const now = toNumber(inp.value);
        if (isNaN(now) && inp.value.trim()){ say(status, 'Tap the number to edit it', true); return; }
        const step = key === 'weight' && (now < 20 || (now === 20 && dir < 0)) ? 1 : STEP[key];
        const lim = LIMITS[key];
        let v = isNaN(now) ? (+st.getAttribute('data-start') || step) : now + dir * step;
        v = Math.round(Math.min(lim[1], Math.max(lim[0], v)) * 100) / 100;
        confirm(inp);
        inp.value = String(v);
        edit();
      }));
    });
    TimeBox.wire(row, finish, edit);
    clear.addEventListener('click', () => {
      clearTimeout(timer); pending.delete(finish);
      const old = getEntryOn(name, day);
      dead = true;
      if (old && !putExerciseEntry(name, day, null)){ dead = false; return; }
      renderAll();
      if (old) toast(`${name} entry cleared.`, { action: 'Undo', run: () => { putExerciseEntry(name, day, old); renderAll(); } });
    });
    // the big button: the filled-in values count too
    row._save = () => {
      clearTimeout(timer); pending.delete(finish);
      inputs.forEach(confirm);
      return commit(true);
    };
  }

  /* ---------------- added sessions ---------------- */
  function extraSlot(){
    let el = document.getElementById('extraSlot');
    if (!el){
      el = document.createElement('div');
      el.id = 'extraSlot';
      document.getElementById('sessionCard').insertAdjacentElement('afterend', el);
    }
    return el;
  }
  function scrollToExtra(id){
    const el = id ? document.querySelector(`.extra-card[data-extra="${id}"]`) : document.querySelector('.extra-card');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const EXTRA_LABEL = { gym:'Strength', run:'Cardio', class:'Class Day', own:'Activity' };

  function extraCardHTML(x){
    const done = isExtraDone(x);
    const accent = x.type === 'own' ? 'var(--fluid)' : accentVar(x.type);
    let body;
    if (x.type === 'own'){
      body = `<button class="extra-own ${done ? 'is-done' : ''}" data-own-done="1" aria-pressed="${done}">${done ? '✓ Done' : 'Tap when done'}</button>`;
    } else {
      const s = extraSession(x, viewDate), open = currentOpen(s);
      body = `<div class="station-rail">${s.content.blocks.map((b, i) => stationHTML(s, i, open)).join('')}</div>`;
    }
    return `
      <section class="session-card extra-card type-${x.type === 'own' ? 'own' : x.type}" data-extra="${escapeHtml(x.id)}" style="--session-accent:${accent}">
        <div class="extra-head">
          <span class="session-tag extra-tag">+ Added · ${EXTRA_LABEL[x.type] || 'Session'}${done ? ' · ✓ Done' : ''}</span>
          <button class="extra-remove" data-remove="1">Remove</button>
        </div>
        <h2 class="session-title">${escapeHtml(x.title)}</h2>
        <p class="session-subtitle">${x.type === 'own' ? (x.mins ? `${escapeHtml(x.mins)} min` : 'Extra to your plan') : 'Extra to your plan - tap each one as you go.'}</p>
        ${body}
      </section>`;
  }

  function renderExtras(){
    const slot = extraSlot();
    const list = extrasOn(viewDate);
    slot.innerHTML = list.map(extraCardHTML).join('')
      + `<button type="button" class="own-btn add-more" id="addMoreBtn">+ Add ${list.length ? 'another' : 'a'} session</button>`;
    slot.querySelector('#addMoreBtn').addEventListener('click', e => openAddSession(e.currentTarget));

    const day = viewDate;
    slot.querySelectorAll('.extra-card').forEach(card => {
      const id = card.getAttribute('data-extra');
      const get = () => extrasOn(day).find(e => e.id === id);
      card.querySelectorAll('[data-own-done]').forEach(btn => btn.addEventListener('click', () => {
        flushPending();
        updateExtra(day, id, x => { if (!x.ticks) x.ticks = {}; x.ticks[0] = !x.ticks[0]; });
        renderAll();
      }));
      card.querySelector('[data-remove]').addEventListener('click', () => {
        flushPending();
        const x = get();
        const started = x && x.ticks && Object.values(x.ticks).some(v => v);
        if (started && !window.confirm(`Remove ${x.title}? Its ticks will be lost. Weights you logged are kept.`)) return;
        removeExtra(day, id);
        openSlot = undefined;
        renderAll();
      });
      const x = get();
      if (x && x.type !== 'own') wireSession(card, extraSession(x, day));
    });
  }

  // A compact copy of a planned session, so later plan moves or swaps don't change it.
  function copyBlocks(day){
    return day.blocks.filter(b => !isNote(b)).map(b => b.ex
      ? { ex: b.ex, grp: b.grp, tag: b.tag, rx: b.rx }
      : { name: b.name, pattern: b.pattern, prescription: b.prescription, detail: b.detail, cue: b.cue, routine: b.routine });
  }
  // The workouts she can add: this week's versions, so sets and reps match her stage.
  function addableDays(){
    return weekOf(viewDate).days.filter(d => d.sessionType !== 'rest');
  }

  function openAddSession(opener){
    flushPending();
    const content = getContentFor(viewDate);
    const days = addableDays();
    const day = viewDate;
    const rows = days.map((d, i) => {
      const moves = d.blocks.filter(b => b.ex).length;
      return `<button class="swap-opt" data-add="${i}">
        <span class="swap-opt-name">${escapeHtml(d.title)}</span>
        <span class="swap-opt-meta"><span class="swap-opt-rx">${escapeHtml(EXTRA_LABEL[d.sessionType] || '')} · ${moves} exercise${moves === 1 ? '' : 's'} + warm-up and cool-down</span></span>
      </button>`;
    }).join('');
    openSheet('Add a session', `Extra for ${fmtLong(day)}. ${content.sessionType === 'rest' ? 'This is a rest day in your plan.' : 'Your planned session stays as it is.'}`,
      `<div class="add-own">
        <label for="addOwnName">Something of your own</label>
        <input id="addOwnName" type="text" maxlength="60" placeholder="e.g. Walk, swim, spin class" autocomplete="off">
        <div class="add-own-row">
          <input id="addOwnMins" type="text" inputmode="numeric" maxlength="3" placeholder="Minutes (optional)" autocomplete="off" aria-label="Minutes (optional)">
          <button class="today-btn solid" id="addOwnBtn">Add</button>
        </div>
        <p class="add-err" id="addErr" role="alert"></p>
      </div>
      <h3 class="add-sub">Or a workout from your plan</h3>
      <div class="swap-list">${rows}</div>`, opener);
    const finish = extra => {
      const id = addExtra(day, extra);
      if (extra.type !== 'own'){
        const x = extrasOn(day).find(e => e.id === id);
        const first = x ? checkableIndices({ blocks: extraBlocks(x) })[0] : undefined;
        openSlot = first === undefined ? null : { key: id, idx: first };
      }
      sheetOpener = null;
      closeSheet();
      renderAll();
      scrollToExtra(id);
    };
    const body = document.getElementById('sheetBody');
    body.querySelectorAll('[data-add]').forEach(btn => btn.addEventListener('click', () => {
      const d = days[Number(btn.getAttribute('data-add'))];
      finish({ type: d.sessionType, title: d.title, blocks: copyBlocks(d) });
    }));
    const addOwn = () => {
      const name = body.querySelector('#addOwnName').value.trim();
      if (!name){ body.querySelector('#addErr').textContent = 'Type what you are doing first.'; body.querySelector('#addOwnName').focus(); return; }
      const mins = body.querySelector('#addOwnMins').value.replace(/\D/g, '');
      finish({ type: 'own', title: name, mins });
    };
    body.querySelector('#addOwnBtn').addEventListener('click', addOwn);
    body.querySelectorAll('.add-own input').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') addOwn(); }));
  }

  // Rest days, bonus sessions and holidays never count against you, and today
  // only counts once it's done.
  function renderFooter(){
    const real = todayISO();
    let cursor = real > PROGRAM_END ? PROGRAM_END : (real < PROGRAM_START ? null : real);
    let streak = 0;
    if (cursor){
      // a finished added session counts as training that day
      if (!isDayComplete(cursor) && !doneExtras(cursor) && !isHoliday(cursor) && !isNeutral(cursor)) cursor = addDays(cursor, -1);
      while (cursor >= PROGRAM_START && (isDayComplete(cursor) || doneExtras(cursor) || isHoliday(cursor) || isNeutral(cursor))){
        if (doneExtras(cursor) || (isDayComplete(cursor) && !isHoliday(cursor) && getContentFor(cursor).sessionType !== 'rest')) streak++;
        cursor = addDays(cursor, -1);
      }
    }
    document.getElementById('streakNum').textContent = streak;

    const through = real > PROGRAM_END ? PROGRAM_END : real;
    const totalDone = FLAT_DATES.filter(d => d <= through && isDayComplete(d) && getContentFor(d).sessionType !== 'rest').length;
    const extraDone = FLAT_DATES.filter(d => d <= through).reduce((n, d) => n + doneExtras(d), 0);
    document.getElementById('doneCount').textContent = totalDone + extraDone;

    const counted = real >= PROGRAM_START ? FLAT_DATES.filter(d => d <= through && countsAsPlanned(d) && (d < real || isDayComplete(d))) : [];
    const done = counted.filter(isDayComplete).length;
    document.getElementById('pctNum').textContent = counted.length ? Math.round(done / counted.length * 100) + '%' : '-';
    document.getElementById('statsNote').textContent = counted.length ? `${done} of ${counted.length} planned sessions done since ${fmtShort(profileStart())}` : '';
  }

  /* ---------------- backup reminder ---------------- */
  function lastBackup(){ const t = Store.raw(BACKUP_KEY); return t && !isNaN(new Date(t)) ? new Date(t) : null; }
  function backupAgeText(){ const b = lastBackup(); return b ? `Last backup: ${fmtShort(toISO(b))}` : 'No backup yet'; }
  function daysSince(d){ return Math.round((fromISO(todayISO()) - fromISO(toISO(d))) / 86400000); }
  function renderBackupAge(){
    const b = lastBackup();
    document.getElementById('backupAge').textContent = b ? `Last backup from this phone: ${fmtShort(toISO(b))}.` : 'No backup made from this phone yet.';
    document.getElementById('appVersion').textContent = `App version ${window.FIT_BUILD}`;
  }
  function renderBackupNudge(){
    const el = document.getElementById('backupNudge');
    const b = lastBackup(), snooze = Store.raw(BACKUP_SNOOZE_KEY) || '';
    const prog = loadProgress(), used = Object.keys(prog).filter(d => Store.isObj(prog[d]) && Object.values(prog[d]).some(Boolean)).length;
    const due = used >= 3 && snooze <= todayISO() && (!b || daysSince(b) >= 14);
    el.hidden = !due;
    if (!due) return;
    el.innerHTML = `<span><b>Back up your training</b>${b ? `Your last backup was ${daysSince(b)} days ago.` : 'Your log only lives on this phone.'} It takes one tap.</span>
      <button class="install-btn" id="bnGo">Back up</button><button class="install-x" id="bnLater" aria-label="Remind me in a week">×</button>`;
    el.querySelector('#bnGo').addEventListener('click', () => { downloadBackup(); renderBackupNudge(); });
    el.querySelector('#bnLater').addEventListener('click', () => { Store.write(BACKUP_SNOOZE_KEY, addDays(todayISO(), 7)); renderBackupNudge(); });
  }

  function renderAll(){
    flushPending();
    renderBackupNudge();
    renderBanner();
    renderWeekHead();
    renderWeekRail();
    renderCoach();
    renderDay();
    updateToday();
    renderFooter();
  }

  /* ---------------- events ---------------- */
  document.getElementById('prevWeekBtn').addEventListener('click', () => goTo(addDays(viewDate, -7)));
  document.getElementById('nextWeekBtn').addEventListener('click', () => goTo(addDays(viewDate, 7)));
  document.getElementById('menuBtn').addEventListener('click', e => openMenu(e.currentTarget));
  document.getElementById('todayBtn').addEventListener('click', () => goTo(todayISO()));

  // Left open overnight: move on to the new day. Never while something is being typed.
  let shownToday = todayISO();
  function checkNewDay(){
    const now = todayISO();
    if (now === shownToday || document.getElementById('mainApp').hidden) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '') && !document.hidden && document.hasFocus()) return;
    const wasToday = viewDate === clampISO(shownToday);
    flushPending();
    shownToday = now;
    if (wasToday){ if (!document.getElementById('sheet').hidden) closeSheet(); viewDate = clampISO(now); ownEditing = false; openSlot = undefined; }
    if (currentTab === 'plan') renderAll(); else showTab(currentTab);
  }
  setInterval(checkNewDay, 30000);
  window.addEventListener('focus', checkNewDay);
  window.addEventListener('pageshow', checkNewDay);
  window.addEventListener('pagehide', flushPending);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushPending();
    else { if (document.activeElement && document.activeElement.blur && todayISO() !== shownToday) document.activeElement.blur(); checkNewDay(); checkForUpdate(); }
  });
  document.getElementById('switchProfileBtn').addEventListener('click', () => {
    closeSheet();
    showProfileScreen();
  });
  document.getElementById('holidayReasonInput').addEventListener('input', (e) => {
    const day = viewDate, box = e.target;
    pending.forEach(fn => { if (fn.holiday) pending.delete(fn); });
    const text = box.value.trim();
    const save = () => { pending.delete(save); if (isHoliday(day)) setHoliday(day, true, text); };
    save.holiday = true;
    pending.add(save);
  });
  document.getElementById('holidayReasonInput').addEventListener('change', flushPending);
  document.querySelectorAll('.tabbar .tab').forEach(b => b.addEventListener('click', () => {
    const t = b.getAttribute('data-tab');
    showTab(t, t === 'mobility' ? { fromDay: true } : {});
  }));
  document.querySelectorAll('[data-sheet-close]').forEach(el => el.addEventListener('click', closeSheet));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  document.getElementById('addProfileBtn').addEventListener('click', addProfileFromInput);

  /* ---------------- backup & restore (every profile on this device) ---------------- */
  function dataStatus(msg, isError){
    const el = document.getElementById('dataStatus');
    el.textContent = msg;
    el.classList.toggle('is-error', !!isError);
  }
  function downloadBackup(){
    flushPending();
    try {
      const blob = new Blob([JSON.stringify(Store.collect(), null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `fit-daily-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      Store.write(BACKUP_KEY, new Date().toISOString());
      renderBackupAge();
      dataStatus('Backup made. Look in your downloads for fit-daily-backup-' + todayISO() + '.json.');
      toast('Backup made. It\'s in your downloads.');
    } catch(e){
      dataStatus('Could not create the backup file on this browser.', true);
      toast('Could not create the backup file on this browser.', { bad: true });
    }
  }
  function restoreFromText(text){
    const c = Store.check(text);
    if (c.error){ dataStatus(c.error, true); return false; }
    const names = c.profiles.map(p => p.name).join(', ');
    const when = c.obj.exportedAt && !isNaN(new Date(c.obj.exportedAt)) ? new Date(c.obj.exportedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'an unknown date';
    const size = `${c.days} day${c.days === 1 ? '' : 's'} ticked and ${c.logs} log entries`;
    if (!window.confirm(`Replace everything on this device with the backup from ${when}?\n\nIt holds ${names}: ${size}.`)){
      dataStatus('Restore cancelled. Nothing was changed.');
      return false;
    }
    const res = Store.replaceAll(c.obj.data);
    if (!res.ok){
      dataStatus(res.intact ? "The restore didn't fit in this browser's storage, so everything was put back as it was." : "The restore failed part-way. Keep your backup file and try again before using the app.", true);
      return false;
    }
    dataStatus(`Restored ${names}: ${size}.`);
    boot();
    toast(`Backup from ${when} restored: ${size}.`, { ms: 15000, action: 'Undo', run: () => {
      const back = Store.replaceAll(res.before);
      boot();
      toast(back.ok ? 'Restore undone. Everything is as it was before.' : "Couldn't undo the restore.", { bad: !back.ok });
    } });
    return true;
  }
  document.getElementById('backupBtn').addEventListener('click', downloadBackup);
  document.getElementById('restoreBtn').addEventListener('click', () => document.getElementById('restoreInput').click());
  document.getElementById('restoreInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { restoreFromText(String(reader.result)); e.target.value = ''; };
    reader.onerror = () => dataStatus('Could not read that file.', true);
    reader.readAsText(file);
  });

  /* ---------------- install to home screen + offline ---------------- */
  const INSTALL_DISMISSED_KEY = 'fitInstallDismissed_v1';
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    if (Store.raw(INSTALL_DISMISSED_KEY) !== '1') document.getElementById('installBanner').hidden = false;
  });
  window.addEventListener('appinstalled', () => { document.getElementById('installBanner').hidden = true; });
  document.getElementById('installBtn').addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    try { await installPrompt.userChoice; } catch(err){}
    installPrompt = null;
    document.getElementById('installBanner').hidden = true;
  });
  document.getElementById('installDismiss').addEventListener('click', () => {
    Store.write(INSTALL_DISMISSED_KEY, '1');
    document.getElementById('installBanner').hidden = true;
  });
  // The saved copy opens straight away. A new version downloads in the background,
  // is checked file by file, and then waits until "Update" is tapped.
  let swReg = null, reloading = false, lastCheck = 0;
  const build = window.FIT_BUILD;
  function askBuild(worker){
    return new Promise(res => {
      const ch = new MessageChannel();
      ch.port1.onmessage = e => res(e.data);
      setTimeout(() => res(null), 2000);
      worker.postMessage({ type: 'build' }, [ch.port2]);
    });
  }
  async function onWaiting(worker){
    if (!worker) return;
    if (await askBuild(worker) === build){ worker.postMessage({ type: 'activate' }); return; }   // same version as this page: just switch over
    const bar = document.getElementById('updateBar');
    bar.hidden = false;
    document.getElementById('updateBtn').onclick = () => {
      flushPending();
      reloading = true;
      worker.postMessage({ type: 'activate' });
      setTimeout(() => location.reload(), 4000);
    };
  }
  function checkForUpdate(){
    if (!swReg || Date.now() - lastCheck < 600000) return;
    lastCheck = Date.now();
    swReg.update().catch(() => {});
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) location.reload(); });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
        swReg = reg; lastCheck = Date.now();
        if (reg.waiting && navigator.serviceWorker.controller) onWaiting(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) onWaiting(w); });
        });
      }).catch(() => {});
    });
  }
  // Ask the browser not to clear this site's data when the phone runs low on space.
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch(e){}
  document.getElementById('newProfileName').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addProfileFromInput();
  });

  window.FIT_BOOT = boot;      // started by index.html once every file has been checked
})();

(window.FIT_FILES = window.FIT_FILES || {})['app'] = 'v5'; /* end fit v5 */
