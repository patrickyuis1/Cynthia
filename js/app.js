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

  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  /* ---------------- profiles (device-local — each browser has its own list) ---------------- */
  function loadProfiles(){
    try { return JSON.parse(localStorage.getItem(PROFILES_KEY)) || []; }
    catch(e){ return []; }
  }
  function saveProfiles(list){
    try { localStorage.setItem(PROFILES_KEY, JSON.stringify(list)); } catch(e){}
  }
  function getActiveProfileId(){
    try { return localStorage.getItem(ACTIVE_PROFILE_KEY); } catch(e){ return null; }
  }
  function setActiveProfileId(id){
    try { localStorage.setItem(ACTIVE_PROFILE_KEY, id); } catch(e){}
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
    [STORAGE_KEY, DAYORDER_KEY, EXLOG_KEY, HOLIDAY_KEY, OWN_KEY, SWAPEX_KEY, GUIDE_KEY, EXTRA_KEY, 'fitEatSettings_v1'].forEach(base => {
      try { localStorage.removeItem(nsKey(base, id)); } catch(e){}
    });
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
  function loadProgress(){
    try { return JSON.parse(localStorage.getItem(nsKey(STORAGE_KEY))) || {}; }
    catch(e){ return {}; }
  }
  function saveProgress(p){
    try { localStorage.setItem(nsKey(STORAGE_KEY), JSON.stringify(p)); } catch(e){ /* storage unavailable */ }
  }
  function isChecked(date, idx){
    const p = loadProgress();
    return !!(p[date] && p[date][idx]);
  }
  function toggleChecked(date, idx){
    const p = loadProgress();
    if (!p[date]) p[date] = {};
    p[date][idx] = !p[date][idx];
    saveProgress(p);
  }
  /* ---------------- persistence: exercise swaps ---------------- */
  // { date: { blockIndex: exerciseId } } - the block count/order never changes, so ticks stay put.
  function loadExSwaps(){
    try { return JSON.parse(localStorage.getItem(nsKey(SWAPEX_KEY))) || {}; }
    catch(e){ return {}; }
  }
  function saveExSwaps(o){
    try { localStorage.setItem(nsKey(SWAPEX_KEY), JSON.stringify(o)); } catch(e){}
  }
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
  function loadDayOrder(){
    try { return JSON.parse(localStorage.getItem(nsKey(DAYORDER_KEY))) || {}; }
    catch(e){ return {}; }
  }
  function saveDayOrder(o){
    try { localStorage.setItem(nsKey(DAYORDER_KEY), JSON.stringify(o)); } catch(e){}
  }
  function getWeekOrder(weekStartDate){
    const o = loadDayOrder();
    return o[weekStartDate] || [0,1,2,3,4,5,6];
  }
  function setWeekOrder(weekStartDate, perm){
    const o = loadDayOrder();
    o[weekStartDate] = perm;
    saveDayOrder(o);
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
  function loadOwn(){
    try { return JSON.parse(localStorage.getItem(nsKey(OWN_KEY))) || {}; }
    catch(e){ return {}; }
  }
  function saveOwn(o){
    try { localStorage.setItem(nsKey(OWN_KEY), JSON.stringify(o)); } catch(e){}
  }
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
  function loadExerciseLog(){
    try { return JSON.parse(localStorage.getItem(nsKey(EXLOG_KEY))) || {}; }
    catch(e){ return {}; }
  }
  function saveExerciseLog(log){
    try { localStorage.setItem(nsKey(EXLOG_KEY), JSON.stringify(log)); } catch(e){}
  }
  function getExerciseHistory(name){
    const log = loadExerciseLog();
    return (log[name] || []).slice().sort((a, b) => a.date < b.date ? -1 : (a.date > b.date ? 1 : 0));
  }
  function getEntryOn(name, dateStr){
    return getExerciseHistory(name).find(e => e.date === dateStr) || null;
  }
  function getMostRecentEntry(name, beforeDate){
    const hist = getExerciseHistory(name).filter(e => e.date < beforeDate);
    return hist.length ? hist[hist.length - 1] : null;
  }
  function saveExerciseEntry(name, dateStr, values){
    const log = loadExerciseLog();
    if (!log[name]) log[name] = [];
    log[name] = log[name].filter(e => e.date !== dateStr);
    log[name].push({ date: dateStr, ...values });
    saveExerciseLog(log);
  }
  function formatEntryValue(field, entry){
    const v = entry ? entry[field.key] : null;
    if (!v) return null;
    if (isDuration(field)){ const secs = parseLooseTime(v); return secs ? TimeBox.format(secs) : v; }
    return `${v}${field.unit || ''}`;
  }

  /* ---------------- persistence: holiday mode ---------------- */
  // A day marked as holiday is excused: it's skipped in streak-breaking logic
  // and removed from the adherence denominator, instead of counting against you.
  function loadHolidays(){
    try { return JSON.parse(localStorage.getItem(nsKey(HOLIDAY_KEY))) || {}; }
    catch(e){ return {}; }
  }
  function saveHolidays(h){
    try { localStorage.setItem(nsKey(HOLIDAY_KEY), JSON.stringify(h)); } catch(e){}
  }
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
  function loadExtras(){
    try { return JSON.parse(localStorage.getItem(nsKey(EXTRA_KEY))) || {}; }
    catch(e){ return {}; }
  }
  function saveExtras(o){
    try { localStorage.setItem(nsKey(EXTRA_KEY), JSON.stringify(o)); } catch(e){}
  }
  function extrasOn(dateStr){ return loadExtras()[dateStr] || []; }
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
    saveExtras(o);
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
  let swapPanelOpen = false;
  let currentTab = 'plan';
  let sheetOpener = null;

  /* ---------------- modules (Fuel, Mobility) share these helpers ---------------- */
  const CTX = { nsKey, todayISO, fromISO, toISO, addDays, fmtShort, escapeHtml, getContentFor, loadExerciseLog, openSheet: (t, m, h) => openSheet(t, m, h) };
  FuelUI.init(CTX);
  MobilityUI.init(CTX);
  const T = str => str || '';

  /* ---------------- tabs ---------------- */
  const VIEWS = { plan: 'planView', fuel: 'fuelView', mobility: 'mobilityView' };
  function showTab(name, opts){
    opts = opts || {};
    currentTab = name;
    Object.keys(VIEWS).forEach(k => { document.getElementById(VIEWS[k]).hidden = (k !== name); });
    document.querySelectorAll('.tabbar .tab').forEach(b => {
      const on = b.getAttribute('data-tab') === name;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    document.getElementById('todayBtn').hidden = (name !== 'plan');
    if (name === 'plan') renderAll();
    if (name === 'fuel') FuelUI.renderTab(document.getElementById('fuelView'));
    if (name === 'mobility'){
      const pref = opts.routine || (opts.fromDay ? MobilityUI.routineForSession(getContentFor(viewDate).sessionType) : null);
      MobilityUI.renderTab(document.getElementById('mobilityView'), pref);
    }
    try { window.scrollTo(0, 0); } catch(e){}
  }

  /* ---------------- bottom sheet (routines, rearrange, progression) ---------------- */
  function openSheet(title, meta, html, opener){
    sheetOpener = opener || document.activeElement || null;
    document.getElementById('sheetTitle').textContent = title;
    document.getElementById('sheetMeta').textContent = meta || '';
    document.getElementById('sheetBody').innerHTML = html;
    document.getElementById('sheet').hidden = false;
    document.body.classList.add('sheet-open');
    document.getElementById('sheetCloseBtn').focus();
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
    if (sheetOpener && document.body.contains(sheetOpener)) sheetOpener.focus();
    sheetOpener = null;
  }

  /* ---------------- profile screen + boot flow ---------------- */
  function renderProfileList(){
    const list = document.getElementById('profileList');
    const profiles = loadProfiles();
    if (profiles.length === 0){
      list.innerHTML = `<p class="profile-empty">No profiles yet on this device — add your name below.</p>`;
    } else {
      list.innerHTML = profiles.map(p => `
        <div class="profile-card">
          <button class="profile-select" data-profile="${p.id}">
            <span class="profile-avatar" style="background:${avatarColor(p.name)}">${escapeHtml(p.name.slice(0,1).toUpperCase())}</span>
            <span class="profile-name">${escapeHtml(p.name)}<small>Plan starts ${fmtShort(p.start || nextMonday())}</small></span>
          </button>
          <button class="profile-delete" data-delete="${p.id}" aria-label="Delete ${escapeHtml(p.name)}'s profile">×</button>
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
    document.getElementById('mainApp').hidden = true;
    document.getElementById('profileScreen').hidden = false;
    renderProfileList();
    document.getElementById('newProfileName').value = '';
    const si = document.getElementById('newProfileStart');
    if (si) si.value = nextMonday();
  }

  function enterApp(){
    document.getElementById('profileScreen').hidden = true;
    document.getElementById('mainApp').hidden = false;
    const profiles = loadProfiles();
    const active = profiles.find(p => p.id === getActiveProfileId());
    document.getElementById('activeProfileName').textContent = active ? active.name : '';
    buildCalendar(activeStart());
    viewDate = clampISO(todayISO());
    swapPanelOpen = false; ownEditing = false;
    closeSheet();
    showTab('plan');
    let seen = null;
    try { seen = localStorage.getItem(nsKey(GUIDE_KEY)); } catch(e){}
    if (!seen){
      try { localStorage.setItem(nsKey(GUIDE_KEY), '1'); } catch(e){}
      openGuide(document.getElementById('guideBtn'));
    }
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

  /* ---------------- rendering ---------------- */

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

  function renderPhaseCard(){
    const week = weekOf(viewDate);
    const phaseObj = PROGRAM.phases.find(p => p.weeks.includes(week.weekNum));
    const weekPosInPhase = phaseObj.weeks.indexOf(week.weekNum) + 1;

    document.getElementById('phaseName').textContent = phaseObj.name;
    document.getElementById('phaseWeek').textContent = `Week ${week.weekNum} / ${PROGRAM.weeks.length} · Phase wk ${weekPosInPhase}/${phaseObj.weeks.length}`;

    const flatIdx = FLAT_DATES.indexOf(viewDate);
    const pct = ((flatIdx+1) / FLAT_DATES.length) * 100;
    document.getElementById('phaseBarFill').style.width = pct.toFixed(1) + '%';

    document.getElementById('raceCountdown').textContent = phaseObj.focus;

    // This week: training days done vs planned (rest days don't count).
    const trainDays = week.days.filter(d => countsAsPlanned(d.date));
    const doneDays = trainDays.filter(d => isDayComplete(d.date)).length;
    const extra = week.days.reduce((n, d) => n + doneExtras(d.date), 0);
    document.getElementById('adherenceStat').innerHTML = `This week: ${doneDays} / ${trainDays.length} sessions${extra ? `<span class="extra-line">+${extra} extra</span>` : ''}`;
  }

  function renderWeekRail(){
    const week = weekOf(viewDate);
    const rail = document.getElementById('weekRail');
    rail.innerHTML = '';
    const real = todayISO();
    week.days.forEach(slot => {
      const realDate = slot.date;                 // calendar date never moves
      const content = getContentFor(realDate);     // may be swapped-in content
      const pct = dayCompletionPct(realDate);
      const done = pct === 100;
      const partial = pct > 0 && pct < 100;
      const onHoliday = isHoliday(realDate);
      const btn = document.createElement('button');
      btn.className = `week-dot type-${content.sessionType} ${done?'done':''} ${partial?'partial':''} ${onHoliday?'holiday':''} ${content.optional?'is-optional':''} ${realDate===real?'is-today':''} ${realDate===viewDate?'is-viewing':''}`;
      if (partial) btn.style.setProperty('--pct', pct + '%');
      btn.innerHTML = `<span class="wd-letter">${slot.dayName.slice(0,3)}</span><span class="wd-ring">${onHoliday ? '⛱' : fromISO(realDate).getDate()}</span><span class="wd-flag">${realDate===real ? 'Today' : ''}</span>`;
      const extraCount = extrasOn(realDate).length;
      if (extraCount) btn.classList.add('has-extra', doneExtras(realDate) === extraCount ? 'extra-done' : 'extra-open');
      if (realDate === viewDate) btn.setAttribute('aria-current', 'date');
      btn.setAttribute('aria-label', `${slot.dayName} ${fmtShort(realDate)}${onHoliday?' - holiday mode':(done?' - complete':'')}${extraCount?' - has an added session':''}`);
      btn.addEventListener('click', () => { viewDate = realDate; swapPanelOpen = false; ownEditing = false; renderAll(); });
      rail.appendChild(btn);
    });
  }

  // Instructions are stored one per line. Lines that start "Label: ..." get
  // the label picked out so a session reads like a recipe.
  function detailHTML(text, cls){
    const t = T(text);
    if (!t) return '';
    // One instruction per line. Plan text written as sentences is split at
    // sentence ends and semicolons, so "Round 1: ... Round 2: ..." reads as steps.
    let rows = t.split('\n').filter(Boolean);
    if (rows.length === 1) rows = splitSentences(rows[0]);
    if (rows.length === 1 && !/^[A-Z][A-Za-z -]{1,14}: /.test(rows[0])) return `<div class="${cls || 'station-detail'}">${escapeHtml(rows[0])}</div>`;
    return `<ul class="${cls || 'station-detail'} steps">${rows.map(r => {
      const m = /^([A-Z][A-Za-z0-9 -]{1,14}): (.*)$/.exec(r);
      return m ? `<li><b>${escapeHtml(m[1])}:</b> ${escapeHtml(m[2])}</li>` : `<li>${escapeHtml(r)}</li>`;
    }).join('')}</ul>`;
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

  function logInputHTML(block, dateStr){
    if (!block.log || !block.log.fields || !block.log.fields.length) return '';
    const fields = block.log.fields;
    const prev = getMostRecentEntry(block.name, dateStr);
    const current = getEntryOn(block.name, dateStr) || {};

    const prevParts = fields.map(f => formatEntryValue(f, prev)).filter(Boolean);
    const prevText = prevParts.length
      ? `Last: <b>${escapeHtml(prevParts.join(' / '))}</b> (${fmtShort(prev.date)})`
      : 'No previous log yet';

    const inputs = fields.filter(f => !isDuration(f)).map(f => `
      <span class="log-field">
        <input class="log-input" data-logfield="${f.key}" type="text" inputmode="${f.inputmode || 'text'}"
               placeholder="${escapeHtml(f.placeholder || '')}" value="${escapeHtml(current[f.key] || '')}">
        <span class="log-field-label">${escapeHtml(f.label)}</span>
      </span>`).join('');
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
    const histCount = getExerciseHistory(block.name).length;

    return `<div class="log-row" data-logname="${escapeHtml(block.name)}">
      <span class="log-prev">${prevText}</span>
      ${inputs ? `<span class="log-inputs">${inputs}</span>` : ''}
      ${durations}
      <span class="log-foot"><span class="log-saved" aria-live="polite"></span>${histCount >= 2 ? `<button class="log-progress" data-progress="${escapeHtml(block.name)}">Progress ›</button>` : ''}</span>
    </div>`;
  }

  function stationHTML(content, dateStr, idx, ticked){
    const b = content.blocks[idx];
    const checked = ticked === undefined ? isChecked(dateStr, idx) : !!ticked;

    if (isNote(b)){
      return `
      <div class="station note">
        <div class="station-line"></div>
        <div class="station-node">${PICTOGRAMS['rest']}</div>
        <div class="station-body">
          <div class="station-name">${b.name}</div>
          ${detailHTML(b.detail)}
        </div>
      </div>`;
    }

    const videoLink = b.videoQuery
      ? `<a class="station-video" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(b.videoQuery)}">Demo video ↗</a>`
      : '';

    return `
      <div class="station ${checked?'checked':''}" data-idx="${idx}">
        <div class="station-line"></div>
        <button class="station-node" aria-label="Mark ${b.name} done" data-toggle="${idx}">
          ${PICTOGRAMS[b.pattern] || PICTOGRAMS['core']}
          <span class="p-check">✓</span>
        </button>
        <div class="station-body">
          <div class="station-name">${b.tag ? `<span class="station-tag">${escapeHtml(b.tag)}</span>` : ''}${b.name}${b.equip ? `<span class="equip equip-${b.equip}">${Exercises.EQUIP[b.equip] || ''}</span>` : ''}</div>
          ${b.prescription ? `<div class="station-prescription">${T(b.prescription)}</div>` : ''}
          ${b.swappedFrom ? `<div class="swapped-note">⇄ Swapped from ${escapeHtml(b.swappedFrom)} <button class="undo-swap" data-unswap="${idx}">Undo</button></div>` : ''}
          ${detailHTML(b.detail)}
          ${b.cue ? `<div class="station-cue">${escapeHtml(T(b.cue))}</div>` : ''}
          <div class="station-actions">${videoLink}${b.ex && Exercises.alternatives(b.grp, b.ex, []).length ? `<button class="swap-ex-btn" data-swapex="${idx}">⇄ Swap exercise</button>` : ''}</div>
          ${MobilityUI.routineForBlock(b) ? `<button class="routine-link" data-routine="${MobilityUI.routineForBlock(b)}">Show the moves ›</button>` : ''}
          ${logInputHTML(b, dateStr)}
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
          <div class="station-name">${b.name}</div>
          ${detailHTML(b.detail)}
          <button class="routine-link" data-routine="offday">Rest-day reset · 12 min ›</button>
        </div>
      </div>`;
  }

  function renderSwapUI(){
    const btn = document.getElementById('swapToggleBtn');
    document.getElementById('swapPanel').hidden = true;
    document.getElementById('swapLockedNote').hidden = true;
    btn.hidden = false;
    btn.textContent = '⇄ Move sessions around this week';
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
    performSwap(a, b);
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
      const lowerBetter = dur && f.key === 'time';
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
    swapPicker(getContentFor(viewDate), idx, getBaseContentFor(viewDate).blocks[idx].ex, opener,
      pick => setExSwap(viewDate, idx, pick));
  }
  function openExtraSwap(extraId, idx, opener){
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
    openSheet(GUIDE.title, 'A two-minute read - reopen it any time from the Guide button.', html, opener);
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
      slot.innerHTML = `<div class="own-banner"><span class="own-tick">✓</span><div><b>Own session - counted as done</b>${own.note ? `<span>${escapeHtml(own.note)}</span>` : ''}</div><button class="ac-change" id="ownUndo">Undo</button></div>`;
      slot.querySelector('#ownUndo').addEventListener('click', () => { setOwnSession(viewDate, null); renderAll(); });
    } else if (ownEditing){
      slot.innerHTML = `<div class="own-panel">
        <label for="ownNote">What did you do instead? <small>(optional)</small></label>
        <input id="ownNote" type="text" maxlength="100" placeholder="e.g. 45 min spin class, my usual leg day">
        <div class="own-actions"><button class="ghost-btn" id="ownCancel">Cancel</button><button class="today-btn" id="ownSave">Count today as done</button></div>
      </div>`;
      slot.querySelector('#ownCancel').addEventListener('click', () => { ownEditing = false; renderOwnUI(content); });
      slot.querySelector('#ownSave').addEventListener('click', () => { setOwnSession(viewDate, slot.querySelector('#ownNote').value.trim()); ownEditing = false; renderAll(); });
      slot.querySelector('#ownNote').focus();
    } else {
      slot.innerHTML = `<button class="own-btn" id="ownBtn">Doing my own session today instead</button>`;
      slot.querySelector('#ownBtn').addEventListener('click', () => { ownEditing = true; renderOwnUI(content); });
    }
  }

  function renderHolidayUI(){
    const content = getContentFor(viewDate);
    const row = document.getElementById('holidayRow');
    const btn = document.getElementById('holidayToggleBtn');
    const panel = document.getElementById('holidayPanel');
    const reasonInput = document.getElementById('holidayReasonInput');

    row.hidden = false;
    const onHoliday = isHoliday(viewDate);
    btn.textContent = onHoliday ? '✕ Undo Holiday Mode' : '🏖 Mark as Holiday Mode';
    btn.classList.toggle('active', onHoliday);
    panel.hidden = !onHoliday;
    reasonInput.value = onHoliday ? getHolidayReason(viewDate) : '';
  }

  // Save whatever is typed into the log boxes under this exercise name and date.
  function wireLogs(scope){
    scope.querySelectorAll('.log-row').forEach(row => {
      const name = row.getAttribute('data-logname');
      const inputs = row.querySelectorAll('.log-input');
      const save = () => {
        const values = {};
        inputs.forEach(i2 => { values[i2.getAttribute('data-logfield')] = i2.value.trim(); });
        row.querySelectorAll('.tbox').forEach(box => {
          const secs = TimeBox.read(box);
          const raw = box.getAttribute('data-raw');
          values[box.getAttribute('data-tbox')] = secs ? TimeBox.format(secs) : (raw || '');
        });
        if (Object.values(values).some(v => v)){
          saveExerciseEntry(name, viewDate, values);
          syncTwinLogs(row);
          const ok = row.querySelector('.log-saved');
          if (ok){ ok.textContent = 'Saved ✓'; clearTimeout(ok._t); ok._t = setTimeout(() => { ok.textContent = ''; }, 1600); }
        }
      };
      inputs.forEach(inp => inp.addEventListener('change', save));
      TimeBox.wire(row, save);
    });
  }
  // The same exercise can be on screen twice (planned + added session). Both
  // share one log entry, so copy the values across to stop one blanking the other.
  function syncTwinLogs(row){
    const name = row.getAttribute('data-logname');
    const mine = row.querySelectorAll('.log-input, .tb-in');
    document.querySelectorAll('#planView .log-row').forEach(other => {
      if (other === row || other.getAttribute('data-logname') !== name) return;
      other.querySelectorAll('.log-input, .tb-in').forEach((el, i) => { if (mine[i]) el.value = mine[i].value; });
    });
  }

  function renderDay(){
    const slot = DAY_INDEX[viewDate].day;       // fixed calendar info (weekday name)
    const content = getContentFor(viewDate);    // swap-aware content

    document.getElementById('dhName').textContent = slot.dayName;
    document.getElementById('dhDate').textContent = fmtShort(viewDate);

    document.getElementById('prevDayBtn').disabled = viewDate <= PROGRAM_START;
    document.getElementById('nextDayBtn').disabled = viewDate >= PROGRAM_END;

    const card = document.getElementById('sessionCard');
    card.className = `session-card type-${content.sessionType}`;
    card.style.setProperty('--session-accent', accentVar(content.sessionType));

    document.getElementById('sessionTag').className = `session-tag type-${content.sessionType}`;
    document.getElementById('sessionTag').textContent =
      ({ gym:'Strength', run:'Cardio', rest:'Rest', class:'Class Day' }[content.sessionType]) + (content.optional && content.sessionType !== 'rest' ? ' · Bonus' : '');
    document.getElementById('swappedBadge').hidden = !isSwapped(viewDate);
    document.getElementById('sessionTitle').textContent = content.title;
    document.getElementById('sessionSubtitle').textContent = content.subtitle || '';

    const links = document.getElementById('sessionLinks');
    const added = extrasOn(viewDate).length;
    links.innerHTML = (content.sessionType === 'rest' ? '' : `<button class="routine-link pill" data-open-guide="1">How hard? Effort guide ›</button>`)
      + `<button class="routine-link pill add-pill" data-add-session="1">+ Add a session</button>`
      + (added ? `<button class="routine-link pill add-pill" data-goto-extra="1">${added} added ↓</button>` : '');

    const fuelSlot = document.getElementById('fuelToday');
    fuelSlot.innerHTML = FuelUI.todayCardHTML(viewDate);

    const rail = document.getElementById('stationRail');
    if (content.sessionType === 'rest'){
      rail.innerHTML = restBlockHTML(content, viewDate);
    } else {
      rail.innerHTML = content.blocks.map((b,i) => stationHTML(content, viewDate, i)).join('');
    }

    rail.querySelectorAll('[data-toggle]').forEach(elm => {
      elm.addEventListener('click', () => {
        const idx = Number(elm.getAttribute('data-toggle'));
        toggleChecked(viewDate, idx);
        renderAll();
      });
    });
    wireLogs(rail);
    rail.querySelectorAll('[data-progress]').forEach(btn => btn.addEventListener('click', () => openProgress(btn.getAttribute('data-progress'), btn)));
    rail.querySelectorAll('[data-swapex]').forEach(btn => btn.addEventListener('click', () => openSwapExercise(Number(btn.getAttribute('data-swapex')), btn)));
    rail.querySelectorAll('[data-unswap]').forEach(btn => btn.addEventListener('click', () => { setExSwap(viewDate, Number(btn.getAttribute('data-unswap')), null); renderAll(); }));
    links.querySelectorAll('[data-open-guide]').forEach(btn => btn.addEventListener('click', () => openGuide(btn)));
    [rail, links].forEach(scope => scope.querySelectorAll('[data-routine]').forEach(btn => {
      btn.addEventListener('click', () => openRoutine(btn.getAttribute('data-routine'), btn));
    }));
    fuelSlot.querySelectorAll('[data-open-eat]').forEach(btn => btn.addEventListener('click', () => showTab('fuel')));

    links.querySelectorAll('[data-add-session]').forEach(btn => btn.addEventListener('click', () => openAddSession(btn)));
    links.querySelectorAll('[data-goto-extra]').forEach(btn => btn.addEventListener('click', () => scrollToExtra()));

    renderOwnUI(content);
    renderExtras();
    renderSwapUI();
    renderHolidayUI();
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
      const content = { blocks: extraBlocks(x) };
      body = `<div class="station-rail">${content.blocks.map((b, i) => stationHTML(content, viewDate, i, x.ticks && x.ticks[i])).join('')}</div>`;
    }
    return `
      <section class="session-card extra-card type-${x.type === 'own' ? 'own' : x.type}" data-extra="${x.id}" style="--session-accent:${accent}">
        <div class="extra-head">
          <span class="session-tag extra-tag">+ Added · ${EXTRA_LABEL[x.type] || 'Session'}${done ? ' · ✓ Done' : ''}</span>
          <button class="extra-remove" data-remove="1">Remove</button>
        </div>
        <h2 class="session-title">${escapeHtml(x.title)}</h2>
        <p class="session-subtitle">${x.type === 'own' ? (x.mins ? `${escapeHtml(x.mins)} min` : 'Extra to your plan') : 'Extra to your plan - tick each one as you go.'}</p>
        ${body}
      </section>`;
  }

  function renderExtras(){
    const slot = extraSlot();
    const list = extrasOn(viewDate);
    slot.innerHTML = list.map(extraCardHTML).join('')
      + (list.length ? `<button class="own-btn add-more" id="addMoreBtn">+ Add another session</button>` : `<button class="own-btn add-more" id="addMoreBtn">+ Add a session</button>`);
    slot.querySelector('#addMoreBtn').addEventListener('click', e => openAddSession(e.currentTarget));

    slot.querySelectorAll('.extra-card').forEach(card => {
      const id = card.getAttribute('data-extra');
      const get = () => extrasOn(viewDate).find(e => e.id === id);
      card.querySelectorAll('[data-toggle], [data-own-done]').forEach(btn => btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-toggle') || 0);
        updateExtra(viewDate, id, x => { if (!x.ticks) x.ticks = {}; x.ticks[i] = !x.ticks[i]; });
        renderAll();
      }));
      card.querySelector('[data-remove]').addEventListener('click', () => {
        const x = get();
        const started = x && x.ticks && Object.values(x.ticks).some(v => v);
        if (started && !window.confirm(`Remove ${x.title}? Its ticks will be lost. Weights you logged are kept.`)) return;
        removeExtra(viewDate, id);
        renderAll();
      });
      wireLogs(card);
      card.querySelectorAll('[data-progress]').forEach(btn => btn.addEventListener('click', () => openProgress(btn.getAttribute('data-progress'), btn)));
      card.querySelectorAll('[data-routine]').forEach(btn => btn.addEventListener('click', () => openRoutine(btn.getAttribute('data-routine'), btn)));
      card.querySelectorAll('[data-swapex]').forEach(btn => btn.addEventListener('click', () => openExtraSwap(id, Number(btn.getAttribute('data-swapex')), btn)));
      card.querySelectorAll('[data-unswap]').forEach(btn => btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-unswap'));
        updateExtra(viewDate, id, x => { const b = x.blocks[i]; if (b.orig){ b.ex = b.orig; delete b.orig; } });
        renderAll();
      }));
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
    const content = getContentFor(viewDate);
    const days = addableDays();
    const rows = days.map((d, i) => {
      const moves = d.blocks.filter(b => b.ex).length;
      return `<button class="swap-opt" data-add="${i}">
        <span class="swap-opt-name">${escapeHtml(d.title)}</span>
        <span class="swap-opt-meta"><span class="swap-opt-rx">${escapeHtml(EXTRA_LABEL[d.sessionType] || '')} · ${moves} exercise${moves === 1 ? '' : 's'} + warm-up and cool-down</span></span>
      </button>`;
    }).join('');
    openSheet('Add a session', `Extra for ${fmtLong(viewDate)}. ${content.sessionType === 'rest' ? 'This is a rest day in your plan.' : 'Your planned session stays as it is.'}`,
      `<div class="add-own">
        <label for="addOwnName">Something of your own</label>
        <input id="addOwnName" type="text" maxlength="60" placeholder="e.g. Walk, swim, spin class" autocomplete="off">
        <div class="add-own-row">
          <input id="addOwnMins" type="text" inputmode="numeric" maxlength="3" placeholder="Minutes (optional)" autocomplete="off" aria-label="Minutes (optional)">
          <button class="today-btn" id="addOwnBtn">Add</button>
        </div>
        <p class="add-err" id="addErr" role="alert"></p>
      </div>
      <h3 class="add-sub">Or a workout from your plan</h3>
      <div class="swap-list">${rows}</div>`, opener);
    const finish = extra => {
      const id = addExtra(viewDate, extra);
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

    if (real >= PROGRAM_START){
      const elapsed = FLAT_DATES.filter(d => d <= through && countsAsPlanned(d));
      const done = elapsed.filter(d => isDayComplete(d)).length;
      const pct = elapsed.length ? Math.round((done / elapsed.length) * 100) : 0;
      document.getElementById('pctNum').textContent = pct + '%';
    } else {
      document.getElementById('pctNum').textContent = '—';
    }
  }

  function renderAll(){
    renderBanner();
    renderPhaseCard();
    renderWeekRail();
    renderDay();
    renderFooter();
  }

  /* ---------------- events ---------------- */
  document.getElementById('prevDayBtn').addEventListener('click', () => {
    viewDate = clampISO(addDays(viewDate, -1));
    swapPanelOpen = false; ownEditing = false;
    renderAll();
  });
  document.getElementById('nextDayBtn').addEventListener('click', () => {
    viewDate = clampISO(addDays(viewDate, 1));
    swapPanelOpen = false; ownEditing = false;
    renderAll();
  });
  document.getElementById('todayBtn').addEventListener('click', () => {
    viewDate = clampISO(todayISO());
    swapPanelOpen = false; ownEditing = false;
    renderAll();
  });
  document.getElementById('swapToggleBtn').addEventListener('click', (e) => openRearrange(e.currentTarget));
  document.getElementById('guideBtn').addEventListener('click', (e) => openGuide(e.currentTarget));
  document.getElementById('switchProfileBtn').addEventListener('click', () => {
    closeSheet();
    showProfileScreen();
  });
  document.getElementById('holidayToggleBtn').addEventListener('click', () => {
    setHoliday(viewDate, !isHoliday(viewDate), getHolidayReason(viewDate));
    renderAll();
  });
  document.getElementById('holidayReasonInput').addEventListener('change', (e) => {
    if (isHoliday(viewDate)) setHoliday(viewDate, true, e.target.value.trim());
  });
  document.querySelectorAll('.tabbar .tab').forEach(b => b.addEventListener('click', () => {
    const t = b.getAttribute('data-tab');
    showTab(t, t === 'mobility' ? { fromDay: true } : {});
  }));
  document.querySelectorAll('[data-sheet-close]').forEach(el => el.addEventListener('click', closeSheet));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  document.getElementById('addProfileBtn').addEventListener('click', addProfileFromInput);

  /* ---------------- backup & restore (every profile on this device) ---------------- */
  const BACKUP_APP = 'fit-daily';
  function dataStatus(msg, isError){
    const el = document.getElementById('dataStatus');
    el.textContent = msg;
    el.classList.toggle('is-error', !!isError);
  }
  function collectBackup(){
    const data = {};
    for (let i = 0; i < localStorage.length; i++){
      const k = localStorage.key(i);
      if (k && k.startsWith('fit')) data[k] = localStorage.getItem(k);
    }
    return { app: BACKUP_APP, version: 1, exportedAt: new Date().toISOString(), data };
  }
  function downloadBackup(){
    try {
      const blob = new Blob([JSON.stringify(collectBackup(), null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `fit-daily-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      dataStatus('Backup saved - look in your downloads for fit-daily-backup-' + todayISO() + '.json.');
    } catch(e){
      dataStatus('Could not create the backup file on this browser.', true);
    }
  }
  function parseBackup(text){
    let obj;
    try { obj = JSON.parse(text); } catch(e){ return { error: "That file isn't a C's Fitness App backup (it isn't valid JSON)." }; }
    if (!obj || obj.app !== BACKUP_APP || !obj.data || typeof obj.data !== 'object') return { error: "That file isn't a C's Fitness App backup." };
    const keys = Object.keys(obj.data);
    if (!keys.length || keys.some(k => !k.startsWith('fit') || typeof obj.data[k] !== 'string')) return { error: 'That backup file looks damaged - nothing was changed.' };
    let profiles = [];
    try { profiles = JSON.parse(obj.data[PROFILES_KEY] || '[]'); } catch(e){ return { error: 'That backup file looks damaged - nothing was changed.' }; }
    if (!Array.isArray(profiles)) return { error: 'That backup file looks damaged - nothing was changed.' };
    return { obj, profiles };
  }
  function restoreFromText(text){
    const parsed = parseBackup(text);
    if (parsed.error){ dataStatus(parsed.error, true); return false; }
    const names = parsed.profiles.map(p => p.name).join(', ') || 'no profiles';
    const when = parsed.obj.exportedAt ? new Date(parsed.obj.exportedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'an unknown date';
    if (!window.confirm(`Replace everything on this device with the backup from ${when}? Profiles in it: ${names}.`)) {
      dataStatus('Restore cancelled - nothing was changed.');
      return false;
    }
    const existing = [];
    for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k && k.startsWith('fit')) existing.push(k); }
    try {
      existing.forEach(k => localStorage.removeItem(k));
      Object.entries(parsed.obj.data).forEach(([k, v]) => localStorage.setItem(k, v));
    } catch(e){
      dataStatus('This browser would not save the restored data (storage full or blocked).', true);
      return false;
    }
    dataStatus(`Restored ${parsed.profiles.length} profile${parsed.profiles.length === 1 ? '' : 's'}: ${names}.`);
    boot();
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
    let dismissed = false;
    try { dismissed = localStorage.getItem(INSTALL_DISMISSED_KEY) === '1'; } catch(err){}
    if (!dismissed) document.getElementById('installBanner').hidden = false;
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
    try { localStorage.setItem(INSTALL_DISMISSED_KEY, '1'); } catch(err){}
    document.getElementById('installBanner').hidden = true;
  });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }
  document.getElementById('newProfileName').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addProfileFromInput();
  });

  boot();
})();
