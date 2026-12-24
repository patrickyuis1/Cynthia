/* =====================================================================
   REST TIMER — the countdown that appears above the tabs between sets.
   ===================================================================== */
const RestUI = (function(){
  "use strict";
  let timer = null, end = 0;
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  function stop(){
    clearInterval(timer); timer = null;
    const el = document.getElementById('restBar');
    el.hidden = true; el.innerHTML = '';
  }
  function start(secs){
    stop();
    end = Date.now() + secs * 1000;
    const el = document.getElementById('restBar');
    el.innerHTML = `<span class="rest-label">Rest</span><b id="restLeft"></b><button type="button" id="restMore">+30 s</button><button type="button" id="restSkip">Skip</button>`;
    el.hidden = false;
    el.classList.remove('is-over');
    const draw = () => {
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left > 0){ el.querySelector('#restLeft').textContent = fmt(left); return; }
      if (!el.classList.contains('is-over')){
        el.classList.add('is-over');
        el.querySelector('#restLeft').textContent = 'Go';
        try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch(e){}
      }
      if (left < -20) stop();
    };
    draw();
    timer = setInterval(draw, 250);
    el.querySelector('#restSkip').addEventListener('click', stop);
    el.querySelector('#restMore').addEventListener('click', () => { end = Math.max(end, Date.now()) + 30000; el.classList.remove('is-over'); draw(); });
  }
  return { start, stop };
})();

(window.FIT_FILES = window.FIT_FILES || {})['rest'] = 'v5'; /* end fit v5 */
