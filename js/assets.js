(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  function escapeXml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function svgDataUri(svgContent) {
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svgContent.trim());
  }

  function makeArtSvg({ bg1, bg2, accent, accent2, motif, title, subtitle, badge }) {
    const safeTitle = escapeXml(title);
    const safeSubtitle = escapeXml(subtitle);
    const safeBadge = escapeXml(badge);
    return svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="gBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="gGlow" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${bg2}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="gridPat" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${accent}" stroke-opacity="0.12" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="500" fill="url(#gBg)"/>
  <rect width="800" height="500" fill="url(#gridPat)"/>
  <rect width="800" height="500" fill="url(#gGlow)"/>
  <rect x="20" y="20" width="760" height="460" rx="22" fill="none" stroke="${accent}" stroke-opacity="0.32" stroke-width="2"/>
  <rect x="30" y="30" width="740" height="440" rx="16" fill="none" stroke="${accent2}" stroke-opacity="0.18" stroke-dasharray="8 8" stroke-width="1.5"/>
  ${motif}
  <g transform="translate(48, 392)">
    <rect width="704" height="64" rx="14" fill="rgba(9,8,20,0.72)" stroke="${accent}" stroke-opacity="0.4"/>
    <text x="22" y="30" fill="#F8FAFC" font-family="Segoe UI, system-ui, sans-serif" font-size="21" font-weight="800">${safeTitle}</text>
    <text x="22" y="50" fill="${accent2}" font-family="Segoe UI, system-ui, sans-serif" font-size="13" font-weight="700" letter-spacing="1.4">${safeSubtitle}</text>
    <rect x="520" y="16" width="164" height="32" rx="16" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.65"/>
    <text x="602" y="37" text-anchor="middle" fill="#FDE68A" font-family="Segoe UI, system-ui, sans-serif" font-size="12" font-weight="800">${safeBadge}</text>
  </g>
</svg>`);
  }

  KS.craftImages = {
    banarasi: makeArtSvg({
      bg1: '#230b2c',
      bg2: '#0f071a',
      accent: '#f59e0b',
      accent2: '#fde68a',
      title: 'Banarasi Zari Brocade',
      subtitle: 'VARANASI • PURE KATAN SILK & GOLD JARI',
      badge: 'GI TAG #99',
      motif: `
        <g transform="translate(400,210)" fill="none">
          <circle r="135" stroke="#f59e0b" stroke-opacity="0.45" stroke-width="2"/>
          <circle r="110" stroke="#fbbf24" stroke-opacity="0.6" stroke-width="2" stroke-dasharray="10 6"/>
          <circle r="80" stroke="#c084fc" stroke-opacity="0.65" stroke-width="2.5"/>
          <path d="M0,-125 C30,-75 30,-25 0,0 C-30,-25 -30,-75 0,-125 Z" fill="#f59e0b" fill-opacity="0.32" stroke="#fde68a" stroke-width="2"/>
          <path d="M0,125 C30,75 30,25 0,0 C-30,25 -30,75 0,125 Z" fill="#f59e0b" fill-opacity="0.32" stroke="#fde68a" stroke-width="2"/>
          <path d="M-125,0 C-75,-30 -25,-30 0,0 C-25,30 -75,30 -125,0 Z" fill="#9333ea" fill-opacity="0.38" stroke="#e9d5ff" stroke-width="2"/>
          <path d="M125,0 C75,-30 25,-30 0,0 C25,30 75,30 125,0 Z" fill="#9333ea" fill-opacity="0.38" stroke="#e9d5ff" stroke-width="2"/>
          <circle r="22" fill="#fbbf24" fill-opacity="0.8"/>
        </g>`
    }),
    dharmavaram: makeArtSvg({
      bg1: '#2e0e22',
      bg2: '#120818',
      accent: '#fb923c',
      accent2: '#fed7aa',
      title: 'Dharmavaram Temple Silk',
      subtitle: 'ANANTAPUR, AP • INTERLOCKED PALLU WEAVE',
      badge: 'GI TAG #214',
      motif: `
        <g transform="translate(400,205)">
          <polygon points="0,-130 115,90 -115,90" fill="#fb923c" fill-opacity="0.2" stroke="#fbbf24" stroke-width="3"/>
          <polygon points="0,-88 76,65 -76,65" fill="#9333ea" fill-opacity="0.3" stroke="#fed7aa" stroke-width="2"/>
          <path d="M-190,90 L-130,30 L-70,90 L-10,30 L50,90 L110,30 L170,90" fill="none" stroke="#fbbf24" stroke-width="3"/>
          <circle cx="0" cy="-15" r="24" fill="#fbbf24" fill-opacity="0.8"/>
        </g>`
    }),
    pochampally: makeArtSvg({
      bg1: '#141936',
      bg2: '#090b1a',
      accent: '#38bdf8',
      accent2: '#fde68a',
      title: 'Pochampally Double Ikat',
      subtitle: 'NALGONDA, TS • RESIST-DYED GEOMETRIC WEAVE',
      badge: 'GI TAG #4',
      motif: `
        <g transform="translate(400,205)">
          <polygon points="0,-125 125,0 0,125 -125,0" fill="#38bdf8" fill-opacity="0.18" stroke="#38bdf8" stroke-width="3"/>
          <polygon points="0,-85 85,0 0,85 -85,0" fill="#f59e0b" fill-opacity="0.25" stroke="#fde68a" stroke-width="2.5"/>
          <polygon points="0,-45 45,0 0,45 -45,0" fill="#9333ea" fill-opacity="0.55" stroke="#ffffff" stroke-width="2"/>
          <line x1="-180" y1="0" x2="180" y2="0" stroke="#38bdf8" stroke-opacity="0.4" stroke-dasharray="6 6" stroke-width="2"/>
        </g>`
    }),
    bluepottery: makeArtSvg({
      bg1: '#0c1c3d',
      bg2: '#080e24',
      accent: '#38bdf8',
      accent2: '#bae6fd',
      title: 'Jaipur Cobalt Blue Pottery',
      subtitle: 'JAIPUR, RJ • QUARTZ FRIT & TURKISH GLAZE',
      badge: 'GI TAG #144',
      motif: `
        <g transform="translate(400,208)">
          <path d="M-38,-115 L38,-115 L28,-85 C82,-55 98,20 62,92 L-62,92 C-98,20 -82,-55 -28,-85 Z" fill="#1d4ed8" fill-opacity="0.55" stroke="#7dd3fc" stroke-width="3"/>
          <ellipse cx="0" cy="-115" rx="38" ry="10" fill="#38bdf8" fill-opacity="0.4" stroke="#bae6fd" stroke-width="2"/>
          <circle cx="0" cy="8" r="38" fill="none" stroke="#bae6fd" stroke-width="2.5"/>
          <path d="M0,-28 C14,-6 14,20 0,44 C-14,20 -14,-6 0,-28 Z" fill="#fde68a" fill-opacity="0.75"/>
          <path d="M-36,8 C-14,-6 14,-6 36,8 C14,22 -14,22 -36,8 Z" fill="#38bdf8" fill-opacity="0.65"/>
        </g>`
    }),
    kondapalli: makeArtSvg({
      bg1: '#23160f',
      bg2: '#100a08',
      accent: '#f59e0b',
      accent2: '#fca5a5',
      title: 'Kondapalli Tella Poniki Toys',
      subtitle: 'KRISHNA HUB, AP • 23-STAGE CARVED WOODCRAFT',
      badge: 'GI TAG #78',
      motif: `
        <g transform="translate(400,210)">
          <rect x="-110" y="65" width="220" height="24" rx="10" fill="#d97706" fill-opacity="0.5" stroke="#fbbf24" stroke-width="2"/>
          <circle cx="0" cy="-58" r="34" fill="#fbbf24" fill-opacity="0.75" stroke="#fde68a" stroke-width="2.5"/>
          <path d="M-48,65 L-26,-20 L26,-20 L48,65 Z" fill="#ef4444" fill-opacity="0.6" stroke="#fca5a5" stroke-width="2.5"/>
          <path d="M-24,-92 L0,-122 L24,-92 Z" fill="#10b981" fill-opacity="0.75" stroke="#6ee7b7" stroke-width="2"/>
          <circle cx="-12" cy="-62" r="4" fill="#090814"/>
          <circle cx="12" cy="-62" r="4" fill="#090814"/>
        </g>`
    }),
    kalamkari: makeArtSvg({
      bg1: '#241812',
      bg2: '#110c0a',
      accent: '#f59e0b',
      accent2: '#6ee7b7',
      title: 'Srikalahasti Kalamkari Art',
      subtitle: 'CHITTOOR, AP • BAMBOO PEN & NATURAL MYROBALAN DYE',
      badge: 'GI TAG #47',
      motif: `
        <g transform="translate(400,208)" fill="none">
          <path d="M0,100 L0,-95" stroke="#fbbf24" stroke-width="4"/>
          <path d="M0,25 C-65,10 -95,-35 -75,-85 C-35,-65 -15,-25 0,25 Z" fill="#10b981" fill-opacity="0.35" stroke="#6ee7b7" stroke-width="2.5"/>
          <path d="M0,25 C65,10 95,-35 75,-85 C35,-65 15,-25 0,25 Z" fill="#f59e0b" fill-opacity="0.35" stroke="#fde68a" stroke-width="2.5"/>
          <circle cx="0" cy="-95" r="22" fill="#ef4444" fill-opacity="0.65" stroke="#fca5a5" stroke-width="2.5"/>
          <circle cx="-85" cy="-15" r="14" fill="#fbbf24" fill-opacity="0.6"/>
          <circle cx="85" cy="-15" r="14" fill="#fbbf24" fill-opacity="0.6"/>
        </g>`
    }),
    nirmal: makeArtSvg({
      bg1: '#1d1424',
      bg2: '#0d0914',
      accent: '#fbbf24',
      accent2: '#fde68a',
      title: 'Nirmal Gold-Leaf Paintings',
      subtitle: 'ADILABAD, TS • HERBAL LACQUER & GOLD DUST',
      badge: 'GI TAG #116',
      motif: `
        <g transform="translate(400,208)">
          <rect x="-120" y="-95" width="240" height="190" rx="14" fill="#151226" stroke="#fbbf24" stroke-width="3"/>
          <circle cx="-36" cy="-22" r="46" fill="#fbbf24" fill-opacity="0.28" stroke="#fde68a" stroke-width="2"/>
          <path d="M-95,70 Q0,-45 95,70 Z" fill="#9333ea" fill-opacity="0.45" stroke="#fbbf24" stroke-width="2"/>
          <circle cx="52" cy="-36" r="16" fill="#f59e0b" fill-opacity="0.85"/>
        </g>`
    }),
    bamboo: makeArtSvg({
      bg1: '#0f221b',
      bg2: '#08120f',
      accent: '#10b981',
      accent2: '#a7f3d0',
      title: 'Majuli Bamboo Craft & Weaving',
      subtitle: 'MAJULI, ASSAM • SPLIT-CANE INTERLACE',
      badge: 'GI CERTIFIED',
      motif: `
        <g transform="translate(400,208)">
          <path d="M-125,40 L0,-95 L125,40 Z" fill="#10b981" fill-opacity="0.22" stroke="#6ee7b7" stroke-width="3"/>
          <path d="M-95,40 L0,-60 L95,40" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
          <rect x="-125" y="40" width="250" height="22" rx="11" fill="#059669" fill-opacity="0.5" stroke="#a7f3d0" stroke-width="2"/>
          <line x1="-60" y1="-30" x2="60" y2="-30" stroke="#fde68a" stroke-width="2"/>
        </g>`
    }),
    madhubani: makeArtSvg({
      bg1: '#2b121c',
      bg2: '#120810',
      accent: '#f43f5e',
      accent2: '#fde68a',
      title: 'Madhubani Mithila Painting',
      subtitle: 'MITHILA, BIHAR • KACHNI & BHARNI NATURAL INK',
      badge: 'GI TAG #37',
      motif: `
        <g transform="translate(400,208)">
          <rect x="-135" y="-98" width="270" height="196" rx="12" fill="none" stroke="#fbbf24" stroke-width="3"/>
          <circle cx="0" cy="0" r="68" fill="#f43f5e" fill-opacity="0.25" stroke="#fda4af" stroke-width="2.5"/>
          <circle cx="0" cy="0" r="36" fill="#f59e0b" fill-opacity="0.45" stroke="#fde68a" stroke-width="2"/>
          <path d="M-68,0 L68,0 M0,-68 L0,68" stroke="#fde68a" stroke-width="2"/>
        </g>`
    }),
    channapatna: makeArtSvg({
      bg1: '#28170b',
      bg2: '#120b06',
      accent: '#fb923c',
      accent2: '#fde047',
      title: 'Channapatna Lacquer Woodcraft',
      subtitle: 'RAMANAGARA, KA • IVORY WOOD & VEGETABLE LAC',
      badge: 'GI TAG #23',
      motif: `
        <g transform="translate(400,208)">
          <rect x="-95" y="55" width="190" height="26" rx="13" fill="#ef4444" fill-opacity="0.7" stroke="#fca5a5" stroke-width="2"/>
          <rect x="-65" y="18" width="130" height="32" rx="16" fill="#f59e0b" fill-opacity="0.75" stroke="#fde68a" stroke-width="2"/>
          <rect x="-42" y="-18" width="84" height="30" rx="15" fill="#10b981" fill-opacity="0.75" stroke="#6ee7b7" stroke-width="2"/>
          <circle cx="0" cy="-56" r="32" fill="#fde047" fill-opacity="0.85" stroke="#ffffff" stroke-width="2"/>
        </g>`
    }),
    cuttack: makeArtSvg({
      bg1: '#151b2e',
      bg2: '#090c18',
      accent: '#e2e8f0',
      accent2: '#93c5fd',
      title: 'Cuttack Silver Tarakasi Filigree',
      subtitle: 'CUTTACK, ODISHA • 99% FINE SILVER WIRE LACE',
      badge: 'GI TAG #541',
      motif: `
        <g transform="translate(400,208)" fill="none">
          <circle r="102" stroke="#e2e8f0" stroke-width="2.5"/>
          <circle r="76" stroke="#93c5fd" stroke-dasharray="4 4" stroke-width="2"/>
          <path d="M0,-96 C38,-35 38,35 0,96 C-38,35 -38,-35 0,-96 Z" stroke="#f8fafc" stroke-width="2.5" fill="#93c5fd" fill-opacity="0.14"/>
          <path d="M-96,0 C-35,-38 35,-38 96,0 C35,38 -35,38 -96,0 Z" stroke="#f8fafc" stroke-width="2.5" fill="#c084fc" fill-opacity="0.14"/>
          <circle r="18" fill="#f8fafc" fill-opacity="0.85"/>
        </g>`
    }),
    rawSilk: makeArtSvg({
      bg1: '#23142e',
      bg2: '#0f0917',
      accent: '#fbbf24',
      accent2: '#e9d5ff',
      title: 'Pure Mulberry Silk Yarn',
      subtitle: 'SURAT TEXTILE DEPOT • GRADE-A REELING POOL',
      badge: 'RAW POOL',
      motif: `
        <g transform="translate(400,208)">
          <ellipse cx="0" cy="0" rx="110" ry="62" fill="#f59e0b" fill-opacity="0.28" stroke="#fde68a" stroke-width="3"/>
          <ellipse cx="0" cy="0" rx="76" ry="42" fill="none" stroke="#c084fc" stroke-width="2.5"/>
          <ellipse cx="0" cy="0" rx="42" ry="22" fill="#fbbf24" fill-opacity="0.5"/>
        </g>`
    }),
    rawIndigo: makeArtSvg({
      bg1: '#0e1b38',
      bg2: '#070b1a',
      accent: '#60a5fa',
      accent2: '#93c5fd',
      title: 'Natural Indigo Dye Vat',
      subtitle: 'SURAT COOP • ZERO-HEAVY-METAL BOTANICAL VAT',
      badge: 'RAW POOL',
      motif: `
        <g transform="translate(400,208)">
          <path d="M0,-95 C60,-15 80,35 55,78 C32,108 -32,108 -55,78 C-80,35 -60,-15 0,-95 Z" fill="#2563eb" fill-opacity="0.6" stroke="#93c5fd" stroke-width="3"/>
          <circle cx="-16" cy="24" r="14" fill="#bfdbfe" fill-opacity="0.5"/>
        </g>`
    }),
    rawWood: makeArtSvg({
      bg1: '#261a10',
      bg2: '#120c07',
      accent: '#d97706',
      accent2: '#fed7aa',
      title: 'Seasoned Ivory Woodblocks',
      subtitle: 'KARNATAKA FOREST POOL • CHANNAPATNA SAFE',
      badge: 'RAW POOL',
      motif: `
        <g transform="translate(400,208)">
          <rect x="-110" y="-58" width="220" height="116" rx="18" fill="#b45309" fill-opacity="0.45" stroke="#fbbf24" stroke-width="3"/>
          <ellipse cx="0" cy="0" rx="68" ry="34" fill="none" stroke="#fed7aa" stroke-width="2"/>
          <ellipse cx="0" cy="0" rx="34" ry="17" fill="none" stroke="#fde68a" stroke-width="2"/>
        </g>`
    })
  };

  KS.icons = {
    sparkle: (cls = '') => `<svg class="${cls}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M5 19l.7 1.8L7.5 21.5l-1.8.7L5 24l-.7-1.8L2.5 21.5l1.8-.7L5 19z"/></svg>`,
    bell: () => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    lock: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    shield: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    check: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    info: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    alert: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    eye: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    eyeOff: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
    cart: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
    upload: () => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
    award: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`,
    volume: () => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    send: () => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
    play: () => `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    refresh: () => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
    mic: () => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
    globe: () => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    user: () => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    edit: () => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    swap: () => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
    link: () => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`
  };
})(window);
