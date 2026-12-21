/* Checky — lightbulb mascot (per mascot.md). One mascot only; inline SVG, no emoji.
   Full character for rendered sizes >= ~48px; compact mark (mascotMark) below that. */
(function(){
  'use strict';
  var CHECKY = {
    bulb: '#F4B740',
    rays: '#4F63E0',
    check: '#2F8F6F',
    ink: '#2B2238',
    cream: '#FFF8EC',
    white: '#FFFDF8',
    metal: '#B7B7C1',
    metalHi: '#EAE9EB',
    blush: '#FF8FA8',
    drop: '#CFE8FF'
  };
  var CHECKY_STATES = ['ready', 'curious', 'happy', 'confident', 'oops'];

  function eyeOpen(cx, cy, dx, dy){
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="7.4" ry="9" fill="' + CHECKY.white + '" stroke="' + CHECKY.ink + '" stroke-width="2.3"/>' +
      '<circle cx="' + (cx + dx) + '" cy="' + (cy + dy) + '" r="4" fill="' + CHECKY.ink + '"/>' +
      '<circle cx="' + (cx + dx - 1.3) + '" cy="' + (cy + dy - 1.7) + '" r="1.35" fill="#FFFFFF"/>';
  }
  function eyeArc(cx, cy){
    return '<path d="M' + (cx - 8) + ' ' + (cy + 1) + ' Q' + cx + ' ' + (cy - 10) + ' ' + (cx + 8) + ' ' + (cy + 1) + '" fill="none" stroke="' + CHECKY.ink + '" stroke-width="4" stroke-linecap="round"/>';
  }
  function face(state){
    var parts = [];
    var bw = 2.8;
    var blush = state === 'confident' ? 0 : state === 'curious' ? 0.34 : state === 'oops' ? 0.3 : 0.48;
    if(blush){
      parts.push('<ellipse cx="-30" cy="12" rx="6.5" ry="3.8" fill="' + CHECKY.blush + '" opacity="' + blush + '"/>');
      parts.push('<ellipse cx="30" cy="12" rx="6.5" ry="3.8" fill="' + CHECKY.blush + '" opacity="' + blush + '"/>');
    }
    var eyes = '', brows = '', mouth = '';
    if(state === 'ready'){
      eyes = eyeOpen(-16, -2, 0.4, 1.1) + eyeOpen(16, -2, 0.4, 1.1);
      mouth = '<path d="M-9 17 Q0 26 9 17" fill="none" stroke="' + CHECKY.ink + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
    } else if(state === 'curious'){
      eyes = eyeOpen(-16, -1, -2.2, -2) + eyeOpen(16, -1, -2.2, -2);
      brows = '<path d="M-25 -17 Q-17 -20 -9 -17 M7 -20 Q16 -26 25 -19" fill="none" stroke="' + CHECKY.ink + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
      mouth = '<ellipse cx="1" cy="20" rx="4" ry="5.2" fill="' + CHECKY.ink + '"/>';
    } else if(state === 'happy'){
      eyes = eyeArc(-16, -2) + eyeArc(16, -2);
      mouth = '<path d="M-12 14 Q0 30 12 14 Z" fill="' + CHECKY.ink + '"/>' +
        '<path d="M-5 22 Q0 26 5 22" fill="none" stroke="' + CHECKY.blush + '" stroke-width="3" stroke-linecap="round"/>';
    } else if(state === 'confident'){
      brows = '<path d="M-25 -17 Q-17 -22 -8 -16 M9 -14 Q17 -15 25 -12" fill="none" stroke="' + CHECKY.ink + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
      eyes = eyeOpen(-16, -1, 0.4, 0.8) + eyeOpen(16, -1, 0.4, 0.8);
      mouth = '<path d="M-9 18 Q1 25 12 15" fill="none" stroke="' + CHECKY.ink + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
    } else if(state === 'oops'){
      brows = '<path d="M-25 -13 Q-18 -20 -9 -17 M25 -13 Q18 -20 9 -17" fill="none" stroke="' + CHECKY.ink + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
      eyes = eyeOpen(-16, -1, 0, 1.4) + eyeOpen(16, -1, 0, 1.4);
      mouth = '<path d="M-7 22 Q0 17 7 22" fill="none" stroke="' + CHECKY.ink + '" stroke-width="' + bw + '" stroke-linecap="round"/>';
      parts.push('<path d="M31 -25 Q37 -15 33 -10 Q27 -6 26 -13 Q26 -18 31 -25 Z" fill="' + CHECKY.drop + '" stroke="' + CHECKY.ink + '" stroke-width="2" stroke-linejoin="round"/>');
    } else {
      return face('ready');
    }
    return '<g transform="translate(100 83) scale(1.02)">' + parts.join('') + eyes + brows + mouth + '</g>';
  }
  function rays(state){
    var d = 'M100 27 V14 M61 44 L52 34 M139 44 L148 34 M45 74 L34 71 M155 74 L166 71';
    if(state === 'curious') d = 'M100 27 V14 M61 44 L52 34 M139 44 L146 34 L154 33 M45 74 L34 71 M155 74 L166 71';
    if(state === 'oops') d = 'M100 29 V16 M61 46 L53 36 M139 46 L147 36 M45 77 L33 88 M155 77 L167 88';
    return '<path d="' + d + '" fill="none" stroke="' + CHECKY.rays + '" stroke-width="5.5" stroke-linecap="round"/>';
  }
  function badge(){
    return '<g transform="translate(100 164.5)">' +
      '<circle r="14" fill="' + CHECKY.cream + '" stroke="' + CHECKY.ink + '" stroke-width="2.4"/>' +
      '<path d="M-5.6 0.2 l3.8 4.2 l8 -8.9" fill="none" stroke="' + CHECKY.check + '" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>';
  }

  /** Full character for rendered sizes >= ~48px. */
  window.mascot = function(state, decorative){
    state = state || 'ready';
    if(CHECKY_STATES.indexOf(state) === -1) state = 'ready';
    var a11y = decorative ? ' aria-hidden="true"' : ' role="img" aria-label="Checky the CrossCheck mascot"';
    return '<svg class="mascot" viewBox="26 6 148 190" focusable="false"' + a11y + '>' +
      '<ellipse cx="100" cy="187" rx="38" ry="6" fill="' + CHECKY.ink + '" opacity=".13"/>' +
      rays(state) +
      '<rect x="79" y="148" width="42" height="32" rx="11" fill="' + CHECKY.metal + '" stroke="' + CHECKY.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M100 30 C128 30 148 52 148 80 C148 100 136 114 125 127 C121 133 120 138 119 143 H81 C80 138 79 133 75 127 C64 114 52 100 52 80 C52 52 72 30 100 30 Z" fill="' + CHECKY.bulb + '" stroke="' + CHECKY.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M68 70 Q73 51 92 43" fill="none" stroke="' + CHECKY.cream + '" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="109" cy="42" r="3" fill="' + CHECKY.cream + '" opacity=".7"/>' +
      face(state) +
      '<rect x="76" y="140" width="48" height="12" rx="6" fill="' + CHECKY.metalHi + '" stroke="' + CHECKY.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      badge() +
      '</svg>';
  };

  /** Compact bulb + check mark for slots under ~48px (topbar logo, favicon, tiny chips). */
  window.mascotMark = function(){
    return '<svg class="mascot mascot-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<path d="M32 8 V2 M18 11 L13 6 M46 11 L51 6 M10 25 L3 23 M54 25 L61 23" fill="none" stroke="' + CHECKY.rays + '" stroke-width="3.6" stroke-linecap="round"/>' +
      '<rect x="25" y="48" width="14" height="11" rx="4" fill="' + CHECKY.metal + '" stroke="' + CHECKY.ink + '" stroke-width="3.2"/>' +
      '<path d="M32 12 C40.5 12 47 18.5 47 27 C47 33.5 43 38 39.8 42.2 C38.8 43.8 38.4 45.2 38 47 H26 C25.6 45.2 25.2 43.8 24.2 42.2 C21 38 17 33.5 17 27 C17 18.5 23.5 12 32 12 Z" fill="' + CHECKY.bulb + '" stroke="' + CHECKY.ink + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M22 25 Q24 18 30 16" fill="none" stroke="' + CHECKY.cream + '" stroke-width="3" stroke-linecap="round" opacity=".75"/>' +
      '<rect x="24" y="45" width="16" height="4.5" rx="2.25" fill="' + CHECKY.metalHi + '" stroke="' + CHECKY.ink + '" stroke-width="2.8"/>' +
      '<circle cx="45" cy="45" r="12" fill="' + CHECKY.cream + '" stroke="' + CHECKY.ink + '" stroke-width="3.2"/>' +
      '<path d="M39.2 45.2 l3.6 3.7 l7.2 -7.8" fill="none" stroke="' + CHECKY.check + '" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  };
})();
