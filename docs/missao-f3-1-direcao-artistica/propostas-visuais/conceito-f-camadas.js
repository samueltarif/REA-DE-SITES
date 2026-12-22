// Camadas conceituais da Proposta D (F3.1 — representação vetorial/gradiente editável, não GLB definitivo)
window.renderJarSVG = function renderJarSVG({
  capLift = 0,
  capRot = 0,
  showThreads = false,
  gummySeed = 1,
  gummyFill = 1,
  waterSplash = true,
  labelZoom = false,
  reflection = true,
  idSuffix = '1',
} = {}) {
  const uid = idSuffix;
  const rows = [
    [130, 148, 22], [168, 144, 24], [206, 146, 23], [242, 150, 21],
    [138, 178, 24], [178, 176, 25], [218, 178, 23], [248, 184, 19],
    [146, 208, 22], [186, 206, 24], [224, 208, 21],
    [136, 338, 23], [174, 336, 24], [214, 338, 23], [246, 344, 20],
    [122, 370, 24], [160, 368, 25], [198, 368, 25], [238, 370, 24], [260, 378, 18],
    [126, 402, 23], [164, 404, 25], [204, 404, 24], [244, 402, 22],
  ];
  const visibleCount = Math.round(rows.length * gummyFill);
  const gummies = rows.slice(0, visibleCount).map(([cx, cy, r], i) => {
    const jx = cx + (((i * 7 + gummySeed * 13) % 9) - 4);
    const jy = cy + (((i * 11 + gummySeed * 5) % 7) - 3);
    return `<g opacity="0.93">
      <ellipse cx="${jx}" cy="${jy}" rx="${r}" ry="${(r * 0.86).toFixed(1)}" fill="url(#gum-${uid})"/>
      <ellipse cx="${jx - r * 0.28}" cy="${jy - r * 0.3}" rx="${(r * 0.26).toFixed(1)}" ry="${(r * 0.14).toFixed(1)}" fill="#FFD6E0" opacity="0.68"/>
      <circle cx="${jx + r * 0.22}" cy="${jy + r * 0.18}" r="1.4" fill="#FFF" opacity="0.55"/>
    </g>`;
  }).join('');

  const threads = showThreads ? `
    <g transform="translate(0,${(capLift * 0.15).toFixed(1)})">
      <path d="M114 96 H266 V126 H114 Z" fill="rgba(235,230,248,0.45)" stroke="rgba(255,255,255,0.85)" stroke-width="1.5"/>
      <path d="M114 104 Q190 112 266 102 M114 114 Q190 122 266 112" stroke="#B6BED1" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>` : '';

  const splash = waterSplash ? `
    <g opacity="0.88">
      <path d="M72 415 C28 360 12 265 44 205 C28 275 48 350 96 408 Z" fill="url(#wat-${uid})"/>
      <path d="M298 410 C358 320 364 170 282 95 C235 55 170 46 125 65 C195 40 288 70 330 145 C376 230 350 345 292 418 Z" fill="url(#wat-${uid})"/>
      <circle cx="315" cy="96" r="5" fill="url(#drop-${uid})"/><circle cx="348" cy="148" r="6.5" fill="url(#drop-${uid})"/>
      <circle cx="360" cy="245" r="4.5" fill="url(#drop-${uid})"/><circle cx="38" cy="235" r="5" fill="url(#drop-${uid})"/>
      <circle cx="62" cy="158" r="3.5" fill="url(#drop-${uid})"/>
    </g>` : '';

  const refl = reflection ? `
    <g transform="translate(0, 608) scale(1, -0.34)" opacity="0.30" filter="url(#blur-${uid})">
      <path d="M98 122 C84 165 92 215 118 260 C124 278 122 294 112 314 C84 358 78 408 102 436 C125 450 255 450 278 436 C302 408 296 358 268 314 C258 294 256 278 262 260 C288 215 296 165 282 122 Z" fill="url(#gum-${uid})"/>
      <path d="M116 232 Q190 252 264 232 L262 320 Q190 302 118 320 Z" fill="#B593DF"/>
    </g>` : '';

  const catSize = labelZoom ? 14 : 11.5;
  return `<svg viewBox="0 0 380 510" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;overflow:visible;">
    <defs>
      <linearGradient id="glass-${uid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.62"/>
        <stop offset="16%" stop-color="#EEE8FB" stop-opacity="0.16"/>
        <stop offset="52%" stop-color="#FFFFFF" stop-opacity="0.06"/>
        <stop offset="84%" stop-color="#DFD3F6" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.68"/>
      </linearGradient>
      <linearGradient id="chrome-${uid}" x1="0" y1="0" x2="1" y2="0.85">
        <stop offset="0%" stop-color="#F7F9FD"/><stop offset="18%" stop-color="#B0B8CC"/>
        <stop offset="38%" stop-color="#FFFFFF"/><stop offset="54%" stop-color="#352B4D"/>
        <stop offset="72%" stop-color="#E7ECF6"/><stop offset="90%" stop-color="#7B849E"/><stop offset="100%" stop-color="#EEF2FA"/>
      </linearGradient>
      <linearGradient id="lbl-${uid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#A687D4"/><stop offset="22%" stop-color="#D9C5F4"/>
        <stop offset="50%" stop-color="#F0E6FF"/><stop offset="78%" stop-color="#C6A9EB"/><stop offset="100%" stop-color="#8D6CBD"/>
      </linearGradient>
      <radialGradient id="gum-${uid}" cx="34%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#FF7F9B"/><stop offset="45%" stop-color="#CF103C"/><stop offset="100%" stop-color="#5E0419"/>
      </radialGradient>
      <linearGradient id="wat-${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/><stop offset="50%" stop-color="#C8BCEB" stop-opacity="0.62"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.88"/>
      </linearGradient>
      <radialGradient id="drop-${uid}" cx="32%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/><stop offset="65%" stop-color="#D7CBFA" stop-opacity="0.45"/><stop offset="100%" stop-color="#7959BA" stop-opacity="0.3"/>
      </radialGradient>
      <clipPath id="jarclip-${uid}">
        <path d="M98 122 C84 165 92 215 118 260 C124 278 122 294 112 314 C84 358 78 408 102 436 C125 450 255 450 278 436 C302 408 296 358 268 314 C258 294 256 278 262 260 C288 215 296 165 282 122 Z"/>
      </clipPath>
      <filter id="blur-${uid}"><feGaussianBlur stdDeviation="2.2"/></filter>
    </defs>
    ${refl}
    <ellipse cx="190" cy="450" rx="112" ry="15" fill="#2A1250" opacity="0.24" filter="url(#blur-${uid})"/>
    ${splash}
    ${threads}
    <g clip-path="url(#jarclip-${uid})">${gummies}</g>
    <path d="M98 122 C84 165 92 215 118 260 C124 278 122 294 112 314 C84 358 78 408 102 436 C125 450 255 450 278 436 C302 408 296 358 268 314 C258 294 256 278 262 260 C288 215 296 165 282 122 Z" fill="url(#glass-${uid})" stroke="rgba(255,255,255,0.88)" stroke-width="2.5"/>
    <path d="M104 424 Q190 442 276 424 C272 440 252 448 190 448 C128 448 108 440 104 424 Z" fill="rgba(255,255,255,0.52)" stroke="rgba(255,255,255,0.85)" stroke-width="1"/>
    <path d="M108 134 C98 175 104 205 122 246 M272 134 C282 175 276 205 258 246" stroke="rgba(255,255,255,0.72)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g>
      <path d="M115 232 Q190 251 265 232 L262 322 Q190 303 118 322 Z" fill="url(#lbl-${uid})" stroke="rgba(255,255,255,0.68)" stroke-width="1"/>
      <text x="190" y="279" text-anchor="middle" font-family="'Plus Jakarta Sans',sans-serif" font-style="italic" font-weight="800" font-size="33" fill="#2A0B5C" letter-spacing="-0.8">S. Tarif</text>
      <text x="190" y="298" text-anchor="middle" font-family="'Plus Jakarta Sans',sans-serif" font-weight="600" font-size="${catSize}" fill="#3D1A75">Vitaminas em Gomas</text>
    </g>
    <g transform="translate(0,${capLift}) rotate(${capRot},190,85)">
      <path d="M104 102 C104 54 140 34 190 34 C240 34 276 54 276 102 C276 113 266 119 190 119 C114 119 104 113 104 102 Z" fill="url(#chrome-${uid})" stroke="rgba(255,255,255,0.9)" stroke-width="1.4"/>
      <ellipse cx="164" cy="56" rx="44" ry="12" fill="#FFFFFF" opacity="0.65" transform="rotate(-12 164 56)"/>
      <path d="M108 106 Q190 116 272 106" stroke="#2D2345" stroke-width="1.6" opacity="0.55" fill="none"/>
    </g>
  </svg>`;
}
