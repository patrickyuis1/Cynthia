/* Extra pictograms for C's Fitness App: bike, push-up, biceps curl. Same style as pictograms.js. */
(function(){
  PICTOGRAMS.bike = svgWrap('bike', `
    <circle class="p-head" cx="60" cy="18" r="8"/>
    <line x1="58" y1="26" x2="44" y2="54"/>
    <line x1="56" y1="32" x2="72" y2="46"/>
    <line x1="44" y1="54" x2="62" y2="58"/>
    <g class="p-leg"><line x1="62" y1="58" x2="56" y2="84"/><line x1="56" y1="84" x2="62" y2="96"/></g>
    <line class="p-prop" x1="40" y1="54" x2="40" y2="100"/><line class="p-prop" x1="72" y1="46" x2="72" y2="100"/>
    <line class="p-floor" x1="20" y1="104" x2="90" y2="104"/>`,
    `${BASE_CSS}
     .pictogram--bike .p-prop, .pictogram--bike .p-floor{ stroke-width:3; opacity:.35; }
     .pictogram--bike .p-leg{ animation: bk 1.1s linear infinite; transform-origin: 62px 58px; }
     @keyframes bk{ 0%{ transform:rotate(-20deg); } 50%{ transform:rotate(20deg); } 100%{ transform:rotate(-20deg); } }
    `);
  PICTOGRAMS.pushup = svgWrap('pushup', `
    <g class="p-rig">
      <circle class="p-head" cx="22" cy="46" r="8"/>
      <line x1="30" y1="52" x2="82" y2="74"/>
      <line class="p-arm" x1="34" y1="54" x2="34" y2="90"/>
    </g>
    <line class="p-floor" x1="6" y1="94" x2="96" y2="94"/>`,
    `${BASE_CSS}
     .pictogram--pushup .p-floor{ stroke-width:3; opacity:.35; }
     .pictogram--pushup .p-rig{ animation: pu 1.7s ease-in-out infinite; transform-origin: 82px 74px; }
     @keyframes pu{ 0%,100%{ transform:rotate(0deg); } 50%{ transform:rotate(10deg); } }
    `);
  PICTOGRAMS.curl = svgWrap('curl', `
    <g class="p-rig">
      <circle class="p-head" cx="50" cy="16" r="8"/>
      <line x1="50" y1="24" x2="50" y2="58"/>
      <line x1="50" y1="58" x2="43" y2="102"/><line x1="50" y1="58" x2="57" y2="102"/>
      <line x1="50" y1="30" x2="42" y2="52"/>
      <g class="p-fore"><line x1="42" y1="52" x2="42" y2="76"/></g>
    </g>`,
    `${BASE_CSS}
     .pictogram--curl .p-fore{ animation: cu 1.7s ease-in-out infinite; transform-origin: 42px 52px; }
     @keyframes cu{ 0%,100%{ transform:rotate(0deg); } 50%{ transform:rotate(-140deg); } }
    `);
})();

(window.FIT_FILES = window.FIT_FILES || {})['pictograms-fit'] = 'v5'; /* end fit v5 */
