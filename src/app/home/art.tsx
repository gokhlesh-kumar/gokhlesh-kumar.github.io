import type { CSSProperties } from "react";

const GOLD = "#ffbc09", ORANGE = "#ff6a00", RED = "#ff1f1f", MAGENTA = "#ff00b8", VIOLET = "#7a1cff", BONE = "#ece7e0";

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/* ---------- Carousel slides ---------- */

const DUSK: Record<string, string> = {
  route: `radial-gradient(60% 80% at 75% 20%, ${ORANGE}, transparent 70%), radial-gradient(70% 90% at 15% 90%, #7a1200, transparent 75%), #1c0500`,
  chat: `radial-gradient(55% 75% at 20% 25%, ${MAGENTA}, transparent 70%), radial-gradient(70% 90% at 90% 90%, #3a0a9c, transparent 75%), #12001c`,
  scan: `radial-gradient(60% 70% at 50% 110%, ${RED}, transparent 72%), radial-gradient(50% 60% at 90% 0%, #6b0050, transparent 75%), #140003`,
  face: `radial-gradient(50% 80% at 50% 50%, #5a14d6, transparent 72%), radial-gradient(50% 60% at 0% 100%, #a3004f, transparent 75%), #0b0018`,
  chart: `radial-gradient(55% 80% at 85% 85%, ${GOLD}, transparent 65%), radial-gradient(70% 90% at 20% 20%, #a32a00, transparent 75%), #1a0800`,
};

function Chip({ x, y, children }: { x: number; y: number; children: string }) {
  const w = children.length * 7.3 + 24;
  return (
    <g transform={`translate(${x} ${y})`} className="gk-chip">
      <rect x={-w / 2} y="-13" width={w} height="26" rx="13" />
      <text textAnchor="middle" y="4">{children}</text>
    </g>
  );
}

const ROUTE = "M70 320 C150 320 130 210 220 210 S300 300 380 270 S430 110 520 120 S580 90 610 70";
const FACE_WIDTHS = [40, 66, 80, 84, 82, 77, 68, 52, 28];
const FACE = FACE_WIDTHS.map((half, row) =>
  Array.from({ length: 7 }, (_, col) => {
    const t = (col / 6 - 0.5) * 2;
    const bend = row < 4 ? Math.abs(t) * (14 - row * 4) : -Math.abs(t) * (row - 4) * 5;
    return [340 + Math.sin((t * Math.PI) / 2) * half, 84 + row * 29 + bend];
  }),
);

const SLIDES: Record<string, JSX.Element> = {
  route: (
    <>
      <g stroke={BONE} strokeOpacity=".13" fill="none">
        {[60, 130, 200, 270, 340].map((y) => <path key={y} d={`M0 ${y} C200 ${y - 40} 420 ${y + 45} 680 ${y - 10}`} />)}
        {[90, 210, 330, 450, 570].map((x) => <path key={x} d={`M${x} 0 C${x + 40} 140 ${x - 40} 260 ${x + 15} 400`} />)}
      </g>
      <path d={ROUTE} fill="none" stroke={BONE} strokeOpacity=".35" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
      <path d={ROUTE} fill="none" stroke={GOLD} strokeWidth="3" strokeLinecap="round" pathLength="1" className="gk-draw" />
      {[[70, 320], [220, 210], [380, 270], [520, 120], [610, 70]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill="#1c0500" stroke={BONE} strokeWidth="2" />
      ))}
      <g className="gk-driver" style={{ offsetPath: `path("${ROUTE}")` }}>
        <circle r="22" fill={GOLD} opacity=".25" />
        <circle r="10" fill={GOLD} />
      </g>
      <Chip x={110} y={355}>DEPOT</Chip>
      <Chip x={570} y={40}>DROP-OFF</Chip>
    </>
  ),
  chat: (
    <g className="gk-bubbles" fontFamily="Host Grotesk" fontSize="17">
      <g><rect x="150" y="70" width="250" height="50" rx="25" fill={BONE} /><text x="176" y="101" fill="#000">Gate is locked, any code?</text></g>
      <g><rect x="330" y="138" width="200" height="50" rx="25" fill="#000" stroke={MAGENTA} /><text x="356" y="169" fill={BONE}>Checking with them</text></g>
      <g><rect x="290" y="206" width="240" height="50" rx="25" fill="#000" stroke={MAGENTA} /><text x="316" y="237" fill={BONE}>Side entrance is open</text></g>
      <g><rect x="150" y="274" width="190" height="50" rx="25" fill={BONE} /><text x="176" y="305" fill="#000">Got it, delivered</text></g>
    </g>
  ),
  scan: (
    <>
      <g fill="none" stroke={BONE} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M130 285 V135 Q130 115 150 115 H420 L510 195 L560 210 Q572 214 572 228 V285 Z" />
        <path d="M430 135 V195 H508 M410 115 V285 M160 145 H385 V230 H160 Z" strokeOpacity=".55" />
        <circle cx="210" cy="288" r="34" fill="#140003" /><circle cx="490" cy="288" r="34" fill="#140003" />
        <circle cx="210" cy="288" r="14" strokeOpacity=".5" /><circle cx="490" cy="288" r="14" strokeOpacity=".5" />
      </g>
      {[[185, 158, 80, 52], [428, 206, 76, 50]].map(([x, y, w, h]) => (
        <path key={x} className="gk-target" fill="none" stroke={GOLD} strokeWidth="3"
          d={`M${x} ${y + 14} V${y} H${x + 14} M${x + w - 14} ${y} H${x + w} V${y + 14} M${x + w} ${y + h - 14} V${y + h} H${x + w - 14} M${x + 14} ${y + h} H${x} V${y + h - 14}`} />
      ))}
      <path d="M200 190 l14 -10 8 12 18 -14" stroke={GOLD} strokeWidth="2" fill="none" />
      <g className="gk-scanline"><rect x="100" width="500" height="60" y="-60" fill="url(#gk-scan)" /><rect x="100" width="500" height="2" fill={RED} /></g>
      <Chip x={225} y={88}>SCRATCH</Chip>
      <Chip x={590} y={180}>DENT</Chip>
      <defs><linearGradient id="gk-scan" x2="0" y2="1"><stop stopColor={RED} stopOpacity="0" /><stop offset="1" stopColor={RED} stopOpacity=".35" /></linearGradient></defs>
    </>
  ),
  face: (
    <>
      <g stroke={BONE} strokeOpacity=".3" fill="none">
        {FACE.map((row, i) => <polyline key={`r${i}`} points={row.map((p) => p.join()).join(" ")} />)}
        {FACE[0].map((_, col) => <polyline key={`c${col}`} points={FACE.map((row) => row[col].join()).join(" ")} />)}
      </g>
      <g fill="none" stroke={GOLD} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M288 178 Q305 164 322 178 Q305 189 288 178 Z M358 178 Q375 164 392 178 Q375 189 358 178 Z" />
        <path d="M284 158 Q304 146 324 156 M356 156 Q376 146 396 158 M340 180 L332 226 Q340 234 350 226 M314 258 Q340 250 366 258 Q340 280 314 258 Z" />
        <circle cx="305" cy="177" r="3" /><circle cx="375" cy="177" r="3" />
      </g>
      <g className="gk-mesh">
        {FACE.flat().map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill={i % 5 ? BONE : GOLD} style={{ animationDelay: `${(i % 11) * 0.18}s` }} />)}
      </g>
      <g fill="none" strokeWidth="3">
        <circle cx="340" cy="200" r="158" stroke={BONE} strokeOpacity=".15" />
        <circle cx="340" cy="200" r="158" stroke={GOLD} pathLength="1" strokeDasharray=".22 .78" className="gk-orbit" />
      </g>
      <Chip x={340} y={370}>VERIFIED</Chip>
    </>
  ),
  chart: (
    <>
      <g stroke={BONE} strokeOpacity=".2">{[90, 150, 210, 270, 330].map((y) => <path key={y} d={`M80 ${y} H600`} />)}</g>
      <g className="gk-bars" fill={BONE}>
        {[70, 110, 90, 150, 130, 185, 170, 215].map((h, i) => (
          <rect key={i} x={98 + i * 64} y={330 - h} width="26" height={h} rx="2" fillOpacity={0.18 + i * 0.06} style={{ animationDelay: `${i * 0.07}s` }} />
        ))}
      </g>
      <path d="M111 285 C170 250 200 262 239 236 S330 200 367 188 S460 150 495 138 S540 104 559 96" fill="none" stroke={GOLD} strokeWidth="3" pathLength="1" className="gk-draw" />
      <circle cx="559" cy="96" r="9" fill={GOLD} />
      <Chip x={470} y={76}>DELIVERIES</Chip>
    </>
  ),
};

export function SlideArt({ name }: { name: string }) {
  return (
    <div className="gk-slide-art" style={{ background: DUSK[name] }} aria-hidden>
      <svg viewBox="0 0 680 400" preserveAspectRatio="xMidYMid slice">{SLIDES[name]}</svg>
    </div>
  );
}

/* ---------- Coin ---------- */

function CoinFace({ id, from, to, center, ring }: { id: string; from: string; to: string; center: string; ring: string }) {
  return (
    <svg viewBox="0 0 400 400">
      <defs>
        <linearGradient id={`${id}-fill`} x2="1" y2="1"><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>
        <path id={`${id}-ring`} d="M200 200 m-152 0 a152 152 0 1 1 304 0 a152 152 0 1 1 -304 0" />
      </defs>
      <circle cx="200" cy="200" r="199" fill={`url(#${id}-fill)`} />
      <g fill="none" stroke="#120008" strokeOpacity=".8">
        <circle cx="200" cy="200" r="186" strokeWidth="3" /><circle cx="200" cy="200" r="126" strokeWidth="2" />
        {Array.from({ length: 48 }, (_, i) => (
          <path key={i} d="M200 82 V96" strokeWidth="2" transform={`rotate(${i * 7.5} 200 200)`} />
        ))}
      </g>
      <text className="gk-coin-ring"><textPath href={`#${id}-ring`} textLength="940">{ring}</textPath></text>
      <text className="gk-coin-center" x="200" y="205" textAnchor="middle" dominantBaseline="middle">{center}</text>
    </svg>
  );
}

export function Coin() {
  return (
    <div className="gk-coin" aria-hidden>
      <div className="gk-coin-spin">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className="gk-coin-edge" style={{ transform: `translateZ(calc(var(--u) * ${(i - 6.5) * 0.24}))` }} />
        ))}
        <div className="gk-coin-face"><CoinFace id="front" from={ORANGE} to={MAGENTA} center="GK" ring="FAST • FLUID • ALIVE • FAST • FLUID • ALIVE •" /></div>
        <div className="gk-coin-face is-back"><CoinFace id="back" from={VIOLET} to={MAGENTA} center="RN" ring="ANDROID • IOS • ANDROID • IOS • ANDROID • IOS •" /></div>
      </div>
    </div>
  );
}

/* ---------- Arches ---------- */

const ARCHES = Array.from({ length: 13 }, (_, i) => {
  const s = Math.pow(0.76, i);
  const w = 640 * s, base = 560 + 330 * s, spring = 560 - 120 * s;
  return { i, d: `M${800 - w} ${base} V${spring} A${w} ${w * 0.86} 0 0 1 ${800 + w} ${spring} V${base}`, w, s };
});

export function Arches() {
  const hue = (i: number) => [VIOLET, "#8d12e6", "#b30bc8", "#d6068f", "#ee0f5c", "#fb1c33", "#ff3a17", "#ff5a08"][Math.min(7, Math.floor(i * 0.62))];
  return (
    <svg className="gk-arches" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <defs>
        <radialGradient id="gk-core"><stop stopColor="#ff7a1a" /><stop offset=".25" stopColor={RED} stopOpacity=".7" /><stop offset="1" stopColor={RED} stopOpacity="0" /></radialGradient>
        <filter id="gk-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      {ARCHES.map(({ i, d, s }) => (
        <g key={i} fill="none" stroke={hue(i)}>
          <path d={d} fill="#000" fillOpacity=".55" strokeWidth={66 * s} strokeOpacity={0.05 + i * 0.012} />
          <path d={d} strokeWidth={26 * s} strokeOpacity=".3" filter="url(#gk-soft)" />
          <path d={d} strokeWidth={Math.max(1, 3.5 * s)} strokeOpacity={0.35 + i * 0.045} />
          <path d={d} strokeWidth={Math.max(0.6, 1.5 * s)} strokeOpacity=".35" strokeDasharray={`${3 * s} ${9 * s}`} transform={`translate(800 560) scale(.955) translate(-800 -560)`} />
        </g>
      ))}
      <circle cx="800" cy="545" r="300" fill="url(#gk-core)" className="gk-core" />
    </svg>
  );
}

/* ---------- Seal ---------- */

export function Seal() {
  return (
    <svg className="gk-seal" viewBox="0 0 400 480" aria-hidden>
      <defs>
        <path id="gk-seal-top" d="M42 240 A158 198 0 0 1 358 240" />
        <path id="gk-seal-bottom" d="M26 240 A174 214 0 0 0 374 240" />
      </defs>
      <g fill="none" stroke="currentColor">
        <ellipse cx="200" cy="240" rx="198" ry="238" strokeWidth="1.5" /><ellipse cx="200" cy="240" rx="140" ry="178" />
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} strokeWidth="1.5" transform={`rotate(${i * 20} 200 240)`} d="M200 240 C178 196 178 158 200 128 C222 158 222 196 200 240" />
        ))}
        <circle cx="200" cy="240" r="58" fill="#150604" strokeWidth="2" />
      </g>
      <g fill="currentColor" className="gk-seal-text">
        <text><textPath href="#gk-seal-top" startOffset="50%" textAnchor="middle">BUILT &amp; SHIPPED</textPath></text>
        <text><textPath href="#gk-seal-bottom" startOffset="50%" textAnchor="middle">ANDROID &amp; IOS</textPath></text>
        <text x="200" y="244" textAnchor="middle" dominantBaseline="middle" className="gk-seal-mono">GK</text>
        <text x="200" y="98" textAnchor="middle" className="gk-seal-small">SINCE 2023</text>
        <text x="200" y="394" textAnchor="middle" className="gk-seal-small">IN PRODUCTION</text>
      </g>
    </svg>
  );
}

/* ---------- Exploded phone ---------- */

const LAYERS = [
  { name: "Native modules", from: VIOLET, to: "#3c0a9c" },
  { name: "Real-time sync", from: "#c40fd6", to: VIOLET },
  { name: "State", from: RED, to: MAGENTA },
  { name: "Interface", from: GOLD, to: ORANGE },
];

const LAYER_ART = [
  <g key="n" stroke="#000" strokeOpacity=".6" strokeWidth="3" fill="none">
    <rect x="60" y="130" width="120" height="120" rx="8" /><rect x="88" y="158" width="64" height="64" />
    {[80, 105, 130, 155].map((x) => <path key={x} d={`M${x} 130 V70 M${x} 250 V410`} />)}
    {[150, 180, 210, 235].map((y) => <path key={y} d={`M60 ${y} H20 M180 ${y} H220`} />)}
  </g>,
  <g key="r" stroke="#000" strokeOpacity=".6" strokeWidth="3" fill="none">
    {[24, 54, 84, 114].map((r) => <circle key={r} cx="120" cy="240" r={r} />)}<path d="M120 240 L200 160" /><circle cx="120" cy="240" r="7" fill="#000" />
  </g>,
  <g key="s" stroke="#000" strokeOpacity=".6" strokeWidth="3" fill="none">
    <path d="M120 110 L60 220 M120 110 L180 220 M60 220 L40 350 M60 220 L110 350 M180 220 L190 350" />
    {[[120, 110], [60, 220], [180, 220], [40, 350], [110, 350], [190, 350]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="17" fill="#000" fillOpacity=".35" />)}
  </g>,
  <g key="u" fill="#000" fillOpacity=".72">
    <rect x="22" y="62" width="130" height="16" rx="8" /><rect x="22" y="100" width="196" height="170" rx="14" />
    <path d="M40 240 C90 230 80 160 130 170 S170 130 200 124" fill="none" stroke={GOLD} strokeWidth="5" /><circle cx="200" cy="124" r="9" fill={GOLD} fillOpacity="1" />
    <rect x="22" y="288" width="92" height="66" rx="12" /><rect x="126" y="288" width="92" height="66" rx="12" /><rect x="22" y="400" width="196" height="50" rx="25" />
  </g>,
];

export function Phone() {
  return (
    <div className="gk-phone" aria-hidden>
      <div className="gk-phone-tilt">
        {LAYERS.map((layer, i) => (
          <div key={layer.name} className="gk-layer" style={{ "--i": i - 1.5 } as CSSProperties}>
            <svg viewBox="0 0 240 490">
              <defs><linearGradient id={`layer${i}`} x2="1" y2="1"><stop stopColor={layer.from} /><stop offset="1" stopColor={layer.to} /></linearGradient></defs>
              <rect x="2" y="2" width="236" height="486" rx="34" fill={`url(#layer${i})`} stroke="#000" strokeWidth="3" />
              {LAYER_ART[i]}
              {i === 3 && <rect x="86" y="16" width="68" height="18" rx="9" fill="#000" />}
            </svg>
            <span>{layer.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Research bloom ---------- */

const BLOOM = (() => {
  const rand = seeded(42);
  return Array.from({ length: 150 }, (_, i) => {
    const a = (i / 150) * Math.PI * 2;
    const wave = Math.sin(a * 5) * 38 + Math.sin(a * 11 + 1) * 22 + rand() * 46;
    const r0 = 92 + Math.sin(a * 3) * 10, r1 = 190 + wave;
    const at = (r: number) => `${(300 + Math.cos(a) * r).toFixed(1)} ${(300 + Math.sin(a) * r).toFixed(1)}`;
    return { d: `M${at(r0)} L${at(r1)}`, tip: at(r1 + 9).split(" "), i };
  });
})();

export function Bloom() {
  const stops = [GOLD, ORANGE, RED, MAGENTA, VIOLET, MAGENTA, RED, ORANGE];
  return (
    <svg className="gk-bloom" viewBox="0 0 600 600" aria-hidden>
      <g className="gk-bloom-spin">
        {BLOOM.map(({ d, tip, i }) => {
          const color = stops[Math.floor((i / 150) * stops.length)];
          return (
            <g key={i}>
              <path d={d} stroke={color} strokeWidth="3.5" strokeLinecap="round" />
              <circle cx={tip[0]} cy={tip[1]} r="2" fill={color} />
            </g>
          );
        })}
      </g>
      <g className="gk-bloom-spin is-reverse" fill="none" stroke={BONE} strokeOpacity=".35">
        <circle cx="300" cy="300" r="78" strokeDasharray="2 7" /><circle cx="300" cy="300" r="62" strokeDasharray="30 12" />
      </g>
    </svg>
  );
}

/* ---------- Playground cards ---------- */

function cube(x: number, y: number, h: number, color: string, key: string) {
  const w = 34, k = 18;
  return (
    <g key={key} stroke="#000" strokeWidth="1">
      <path d={`M${x} ${y - h} l${w} ${k} l${-w} ${k} l${-w} ${-k} z`} fill={color} />
      <path d={`M${x - w} ${y - h + k} l${w} ${k} v${h} l${-w} ${-k} z`} fill={color} style={{ filter: "brightness(.62)" }} />
      <path d={`M${x + w} ${y - h + k} l${-w} ${k} v${h} l${w} ${-k} z`} fill={color} style={{ filter: "brightness(.36)" }} />
    </g>
  );
}

const TOWN = [[18, 60, 24], [24, 14, 90], [120, 20, 16], [40, 20, 54]].flatMap((row, r) =>
  (r === 3 ? [...row, 30] : row).map((h, c) => ({ r, c, h })),
);

const FRACTAL = (() => {
  const rand = seeded(7);
  const corners = Array.from({ length: 5 }, (_, i) => [200 + Math.sin((i * Math.PI * 2) / 5) * 140, 160 - Math.cos((i * Math.PI * 2) / 5) * 140]);
  const paths = ["", "", "", "", ""];
  let x = 200, y = 160, last = 0;
  for (let i = 0; i < 5200; i++) {
    let next = Math.floor(rand() * 5);
    if (next === last) next = (next + 1) % 5;
    last = next;
    x = (x + corners[next][0]) / 2;
    y = (y + corners[next][1]) / 2;
    if (i > 20) paths[next] += `M${x.toFixed(1)} ${y.toFixed(1)}h1.2v1.2h-1.2z`;
  }
  return paths;
})();

const NODES = [[200, 50], [120, 125], [285, 120], [70, 215], [165, 215], [245, 210], [335, 205], [125, 285], [290, 285]];
const EDGES = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [4, 7], [5, 8]];

const CARDS: Record<string, JSX.Element> = {
  town: <>{TOWN.map(({ r, c, h }) => cube(200 + (c - r) * 36, 120 + (c + r) * 19, h, [VIOLET, MAGENTA, RED, ORANGE, GOLD][(r * 2 + c) % 5], `${r}${c}`))}</>,
  fractal: <>{FRACTAL.map((d, i) => <path key={i} d={d} fill={[GOLD, ORANGE, RED, MAGENTA, VIOLET][i]} />)}</>,
  graph: (
    <>
      {EDGES.map(([a, b], i) => <path key={i} d={`M${NODES[a].join(" ")} L${NODES[b].join(" ")}`} stroke={i % 2 ? MAGENTA : ORANGE} strokeWidth="2" pathLength="1" className="gk-draw" />)}
      {NODES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i ? 13 : 18} fill="#000" stroke={[GOLD, ORANGE, RED, MAGENTA, VIOLET][i % 5]} strokeWidth="3" />)}
    </>
  ),
};

export function CardArt({ name }: { name: string }) {
  return <svg className="gk-card-art" viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" aria-hidden>{CARDS[name]}</svg>;
}
