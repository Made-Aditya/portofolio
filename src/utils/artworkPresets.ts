function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const ARTWORK_PRESETS = {
  creativeEditorial: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#F5E6CB"/>
      <circle cx="610" cy="150" r="110" fill="#E59A18" opacity="0.88"/>
      <path d="M80 470 Q240 240 430 370 T740 250 L740 600 L80 600 Z" fill="#1D5CE5" opacity="0.9"/>
      <path d="M0 510 Q220 350 470 460 T800 390 L800 600 L0 600 Z" fill="#E04D36"/>
      <path d="M130 160 C210 90, 320 220, 410 130" stroke="#221712" stroke-width="12" stroke-linecap="round" fill="none"/>
      <rect x="92" y="88" width="210" height="140" rx="14" fill="#FFF9F0" stroke="#221712" stroke-width="5"/>
      <circle cx="145" cy="145" r="24" fill="#E04D36"/>
      <rect x="185" y="126" width="84" height="14" rx="7" fill="#221712"/>
      <rect x="185" y="152" width="60" height="12" rx="6" fill="#15857A"/>
    </svg>
  `),
  creativePixelWorld: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" shape-rendering="crispEdges">
      <rect width="800" height="600" fill="#F3DFC1"/>
      <rect x="80" y="70" width="640" height="460" fill="#FFF8EC" stroke="#221712" stroke-width="8"/>
      <rect x="80" y="70" width="640" height="48" fill="#E04D36"/>
      <rect x="104" y="86" width="16" height="16" fill="#FFF8EC"/>
      <rect x="132" y="86" width="16" height="16" fill="#E59A18"/>
      <rect x="160" y="86" width="16" height="16" fill="#15857A"/>
      <rect x="220" y="190" width="120" height="120" fill="#1D5CE5"/>
      <rect x="340" y="150" width="120" height="160" fill="#E59A18"/>
      <rect x="460" y="220" width="120" height="90" fill="#15857A"/>
      <rect x="180" y="310" width="440" height="40" fill="#221712"/>
      <rect x="260" y="390" width="280" height="24" fill="#E04D36"/>
      <rect x="310" y="432" width="180" height="18" fill="#543E32"/>
    </svg>
  `),
  creativeBrushIdentity: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#EFE0C4"/>
      <rect x="70" y="65" width="660" height="470" rx="28" fill="#FFFDF8" stroke="#221712" stroke-width="4"/>
      <path d="M150 350 C230 160, 410 150, 510 310 C575 415, 650 260, 670 190" stroke="#E04D36" stroke-width="44" stroke-linecap="round" fill="none"/>
      <path d="M170 420 C300 320, 460 470, 640 340" stroke="#15857A" stroke-width="26" stroke-linecap="round" fill="none"/>
      <circle cx="240" cy="195" r="46" fill="#E59A18"/>
      <circle cx="565" cy="425" r="34" fill="#1D5CE5"/>
    </svg>
  `),
  creativePortrait: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" shape-rendering="crispEdges">
      <rect width="600" height="600" fill="#F5E6CB"/>
      <rect x="60" y="60" width="480" height="480" fill="#EAD5B0" stroke="#221712" stroke-width="8"/>
      <rect x="210" y="150" width="180" height="50" fill="#221712"/>
      <rect x="190" y="200" width="220" height="160" fill="#F2C29B"/>
      <rect x="235" y="250" width="32" height="32" fill="#221712"/>
      <rect x="333" y="250" width="32" height="32" fill="#221712"/>
      <rect x="270" y="315" width="60" height="16" fill="#E04D36"/>
      <rect x="150" y="360" width="300" height="180" fill="#E04D36"/>
      <rect x="230" y="360" width="140" height="180" fill="#FFF8EC"/>
    </svg>
  `),
  itCloudMesh: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#070C18"/>
      <g stroke="#1E3A5F" stroke-width="2" opacity="0.55">
        <line x1="0" y1="120" x2="800" y2="120"/><line x1="0" y1="240" x2="800" y2="240"/>
        <line x1="0" y1="360" x2="800" y2="360"/><line x1="0" y1="480" x2="800" y2="480"/>
        <line x1="160" y1="0" x2="160" y2="600"/><line x1="320" y1="0" x2="320" y2="600"/>
        <line x1="480" y1="0" x2="480" y2="600"/><line x1="640" y1="0" x2="640" y2="600"/>
      </g>
      <g stroke="#38BDF8" stroke-width="4" fill="none">
        <path d="M180 300 L380 170 L610 260 L430 430 Z"/>
        <line x1="380" y1="170" x2="430" y2="430" stroke="#6366F1"/>
      </g>
      <circle cx="180" cy="300" r="26" fill="#0D162B" stroke="#38BDF8" stroke-width="5"/>
      <circle cx="380" cy="170" r="32" fill="#0D162B" stroke="#22D3EE" stroke-width="5"/>
      <circle cx="610" cy="260" r="28" fill="#0D162B" stroke="#6366F1" stroke-width="5"/>
      <circle cx="430" cy="430" r="26" fill="#0D162B" stroke="#38BDF8" stroke-width="5"/>
    </svg>
  `),
  itObservability: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" shape-rendering="crispEdges">
      <rect width="800" height="600" fill="#080E1C"/>
      <rect x="64" y="64" width="672" height="472" fill="#0D162B" stroke="#38BDF8" stroke-width="4"/>
      <rect x="64" y="64" width="672" height="40" fill="#13203D"/>
      <rect x="88" y="78" width="12" height="12" fill="#38BDF8"/>
      <rect x="112" y="78" width="12" height="12" fill="#6366F1"/>
      <rect x="104" y="144" width="270" height="150" fill="#070C18" stroke="#1E3A5F" stroke-width="3"/>
      <rect x="128" y="236" width="28" height="40" fill="#38BDF8"/>
      <rect x="172" y="196" width="28" height="80" fill="#38BDF8"/>
      <rect x="216" y="172" width="28" height="104" fill="#6366F1"/>
      <rect x="260" y="210" width="28" height="66" fill="#22D3EE"/>
      <rect x="304" y="164" width="28" height="112" fill="#38BDF8"/>
      <rect x="410" y="144" width="286" height="150" fill="#070C18" stroke="#1E3A5F" stroke-width="3"/>
      <rect x="434" y="174" width="190" height="14" fill="#38BDF8"/>
      <rect x="434" y="206" width="230" height="14" fill="#6366F1"/>
      <rect x="434" y="238" width="150" height="14" fill="#22D3EE"/>
      <rect x="104" y="330" width="592" height="164" fill="#070C18" stroke="#1E3A5F" stroke-width="3"/>
      <polyline points="130,450 220,410 310,425 400,365 490,385 580,348 665,360" fill="none" stroke="#22D3EE" stroke-width="6"/>
    </svg>
  `),
  itZeroTrust: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#060A14"/>
      <rect x="90" y="80" width="620" height="440" rx="20" fill="#0C1528" stroke="#6366F1" stroke-width="4"/>
      <path d="M400 150 L530 205 L530 325 C530 405 400 455 400 455 C400 455 270 405 270 325 L270 205 Z" fill="#111F3B" stroke="#38BDF8" stroke-width="6"/>
      <rect x="366" y="268" width="68" height="58" rx="8" fill="#38BDF8"/>
      <path d="M380 268 V246 A20 20 0 0 1 420 246 V268" stroke="#EAF2FF" stroke-width="8" fill="none"/>
    </svg>
  `),
  itPortrait: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" shape-rendering="crispEdges">
      <rect width="600" height="600" fill="#070C18"/>
      <rect x="60" y="60" width="480" height="480" fill="#0D162B" stroke="#38BDF8" stroke-width="8"/>
      <rect x="190" y="145" width="220" height="60" fill="#1E293B"/>
      <rect x="170" y="205" width="20" height="90" fill="#38BDF8"/>
      <rect x="410" y="205" width="20" height="90" fill="#38BDF8"/>
      <rect x="190" y="205" width="220" height="155" fill="#D8A984"/>
      <rect x="220" y="248" width="64" height="36" fill="#070C18" stroke="#38BDF8" stroke-width="6"/>
      <rect x="316" y="248" width="64" height="36" fill="#070C18" stroke="#38BDF8" stroke-width="6"/>
      <rect x="284" y="260" width="32" height="8" fill="#38BDF8"/>
      <rect x="150" y="360" width="300" height="180" fill="#111D38"/>
      <rect x="250" y="390" width="100" height="150" fill="#38BDF8" opacity="0.25"/>
    </svg>
  `),
} as const;
