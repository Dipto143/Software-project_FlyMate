import { Box } from '@mui/material';

// Simplified dotted world map (56 × 26 grid) rendered as soft dots behind the hero.
const WORLD_MAP = [
  '.....................###................................',
  '...................######...............................',
  '.......#######.....######....###.........#########......',
  '..#############....######...######......###############.',
  '...##.###########..........#######....#################.',
  '........##########.........#######..################....',
  '........##########........########.###############......',
  '.........########.........#######.################......',
  '.........#######..........##.#.....###############......',
  '..........######..........######...############.........',
  '...........##............#########...##########.........',
  '.........................#########.....######...........',
  '.........................#########......#..##...........',
  '...............###........##########.......##..#........',
  '...............#####.........######.....................',
  '................#####........######.........#...........',
  '................######........####...........######.....',
  '................######........####..............##......',
  '................######........####.............####.....',
  '.................#####........####............#####.....',
  '.................####..........##.............######....',
  '.................###.............................##.....',
  '.................##.....................................',
  '................##......................................',
  '................##......................................',
  '........................................................',
];

const MAP_X = 318;
const MAP_Y = 128;
const MAP_STEP = 18;

const PINS = [
  { x: 1107, y: 336, label: 'DAC', dx: 10, dy: 5 },
  { x: 1180, y: 283, label: 'PEK', dx: 10, dy: 4 },
  { x: 854, y: 246, label: 'LHR', dx: -36, dy: -4 },
  { x: 647, y: 281, label: 'JFK', dx: -34, dy: 6 },
  { x: 1277, y: 523, label: 'SYD', dx: -10, dy: 20 },
];

const ROUTES = [
  { d: 'M -40 470 C 220 230, 600 150, 960 250 S 1330 430, 1500 330', color: '#2363EA', dash: '3 11', dur: '14s', delay: '0s' },
  { d: 'M 120 790 C 420 590, 760 560, 1080 640 S 1340 620, 1500 560', color: '#14B7A5', dash: '2 12', dur: '18s', delay: '-5s' },
  { d: 'M 280 40 C 560 180, 840 90, 1120 170', color: '#8C5BF4', dash: '2 10', dur: '16s', delay: '-9s' },
  { d: 'M 40 260 C 160 380, 240 560, 420 800', color: '#F97216', dash: '3 12', dur: '20s', delay: '-12s' },
];

const CLOUD_PATH = 'M 22 62 C 4 62, 0 44, 16 38 C 14 22, 36 14, 48 26 C 54 8, 82 6, 92 24 C 106 12, 132 20, 132 38 C 150 38, 158 56, 142 62 Z';

function Plane({ color, shadow }) {
  return (
    <g style={{ filter: `drop-shadow(0 5px 7px ${shadow})` }}>
      <path
        d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </g>
  );
}

export default function TravelBackground() {
  const dots = [];
  for (let r = 0; r < WORLD_MAP.length; r += 1) {
    const row = WORLD_MAP[r];
    for (let c = 0; c < row.length; c += 1) {
      if (row[c] === '#') {
        dots.push(
          <circle
            key={`${r}-${c}`}
            cx={MAP_X + c * MAP_STEP}
            cy={MAP_Y + r * MAP_STEP}
            r={(r + c) % 3 === 0 ? 2.6 : 2.1}
          />,
        );
      }
    }
  }

  return (
    <Box className="travel-bg" aria-hidden="true">
      {/* Soft animated colour orbs */}
      <span className="tb-orb tb-orb-1" />
      <span className="tb-orb tb-orb-2" />
      <span className="tb-orb tb-orb-3" />
      <span className="tb-orb tb-orb-4" />
      <span className="tb-sun" />

      {/* Drifting clouds */}
      <svg className="tb-cloud tb-cloud-1" viewBox="0 0 160 70"><path d={CLOUD_PATH} fill="#FFFFFF" /></svg>
      <svg className="tb-cloud tb-cloud-2" viewBox="0 0 160 70"><path d={CLOUD_PATH} fill="#FFFFFF" /></svg>
      <svg className="tb-cloud tb-cloud-3" viewBox="0 0 160 70"><path d={CLOUD_PATH} fill="#FFFFFF" /></svg>
      <svg className="tb-cloud tb-cloud-4" viewBox="0 0 160 70"><path d={CLOUD_PATH} fill="#FFFFFF" /></svg>
      <svg className="tb-cloud tb-cloud-5" viewBox="0 0 160 70"><path d={CLOUD_PATH} fill="#FFFFFF" /></svg>

      {/* Hot-air balloons */}
      <span className="tb-balloon tb-balloon-1">
        <svg viewBox="0 0 80 124">
          <defs>
            <linearGradient id="tb-balloon-grad-1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F97216" />
              <stop offset="55%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#8C5BF4" />
            </linearGradient>
          </defs>
          <path d="M40 4 C18 4 6 22 6 42 C6 62 24 78 34 92 L46 92 C56 78 74 62 74 42 C74 22 62 4 40 4 Z" fill="url(#tb-balloon-grad-1)" />
          <path d="M40 4 C31 18 30 62 37 92 M40 4 C49 18 50 62 43 92" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" fill="none" />
          <path d="M14 38 C24 30 56 30 66 38" stroke="#FFE08A" strokeWidth="3" fill="none" strokeOpacity="0.8" />
          <line x1="34" y1="92" x2="31" y2="102" stroke="#9A6A3A" strokeWidth="1.6" />
          <line x1="46" y1="92" x2="49" y2="102" stroke="#9A6A3A" strokeWidth="1.6" />
          <rect x="29" y="101" width="22" height="15" rx="4" fill="#B77A3E" />
          <rect x="29" y="101" width="22" height="5" rx="2.5" fill="#8A5A2B" />
        </svg>
      </span>
      <span className="tb-balloon tb-balloon-2">
        <svg viewBox="0 0 80 124">
          <defs>
            <linearGradient id="tb-balloon-grad-2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#14B7A5" />
              <stop offset="55%" stopColor="#2363EA" />
              <stop offset="100%" stopColor="#8C5BF4" />
            </linearGradient>
          </defs>
          <path d="M40 4 C18 4 6 22 6 42 C6 62 24 78 34 92 L46 92 C56 78 74 62 74 42 C74 22 62 4 40 4 Z" fill="url(#tb-balloon-grad-2)" />
          <path d="M40 4 C31 18 30 62 37 92 M40 4 C49 18 50 62 43 92" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="2" fill="none" />
          <path d="M14 38 C24 30 56 30 66 38" stroke="#B8FFF4" strokeWidth="3" fill="none" strokeOpacity="0.8" />
          <line x1="34" y1="92" x2="31" y2="102" stroke="#9A6A3A" strokeWidth="1.6" />
          <line x1="46" y1="92" x2="49" y2="102" stroke="#9A6A3A" strokeWidth="1.6" />
          <rect x="29" y="101" width="22" height="15" rx="4" fill="#B77A3E" />
          <rect x="29" y="101" width="22" height="5" rx="2.5" fill="#8A5A2B" />
        </svg>
      </span>

      {/* Animated world map, flight routes, planes, pins, birds */}
      <svg className="tb-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="tb-map-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2363EA" />
            <stop offset="55%" stopColor="#14B7A5" />
            <stop offset="100%" stopColor="#8C5BF4" />
          </linearGradient>
          <linearGradient id="tb-plane-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10254F" />
            <stop offset="55%" stopColor="#2363EA" />
            <stop offset="100%" stopColor="#8C5BF4" />
          </linearGradient>
        </defs>

        {/* Dotted world map */}
        <g fill="url(#tb-map-grad)" fillOpacity="0.34">{dots}</g>

        {/* Flight route arcs */}
        {ROUTES.map((r, i) => (
          <path
            key={i}
            className="tb-route"
            d={r.d}
            fill="none"
            stroke={r.color}
            strokeOpacity="0.55"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeDasharray={r.dash}
            style={{ animationDuration: r.dur, animationDelay: r.delay }}
          />
        ))}

        {/* City pins + labels */}
        {PINS.map((p) => (
          <g key={p.label}>
            <circle className="tb-pin-pulse" cx={p.x} cy={p.y} r="6" fill="none" stroke="#2363EA" strokeWidth="2" />
            <circle cx={p.x} cy={p.y} r="4.4" fill="#FFFFFF" stroke="#2363EA" strokeWidth="2.4" />
            <text x={p.x + p.dx} y={p.y + p.dy} className="tb-pin-label">{p.label}</text>
          </g>
        ))}

        {/* Plane 1 flying left → right along the top route */}
        <g className="tb-plane tb-plane-1">
          <animateMotion dur="26s" begin="-6s" repeatCount="indefinite" rotate="auto" path="M -40 470 C 220 230, 600 150, 960 250 S 1330 430, 1500 330" />
          <Plane color="url(#tb-plane-grad)" shadow="rgba(35,99,234,0.35)" />
        </g>

        {/* Plane 2 flying right → left along the teal route */}
        <g className="tb-plane tb-plane-2">
          <animateMotion dur="34s" begin="-14s" repeatCount="indefinite" rotate="auto" path="M 1500 560 C 1340 620, 1080 640, 760 560 S 420 590, 120 790" />
          <Plane color="#F97216" shadow="rgba(249,114,22,0.35)" />
        </g>

        {/* Birds */}
        <g className="tb-birds">
          <path d="M 0 0 q 7 -7 14 0 q 7 -7 14 0 M 40 -12 q 5 -5 10 0 q 5 -5 10 0 M 68 4 q 5 -5 10 0 q 5 -5 10 0" fill="none" stroke="#3B6FC4" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Twinkling sparkles */}
        {[[520, 120], [1320, 140], [760, 700], [140, 190], [1180, 760], [430, 640]].map(([x, y], i) => (
          <g key={i} className="tb-sparkle" transform={`translate(${x} ${y})`} style={{ animationDelay: `${i * 0.9}s` }}>
            <path d="M 0 -9 L 2.2 -2.2 L 9 0 L 2.2 2.2 L 0 9 L -2.2 2.2 L -9 0 L -2.2 -2.2 Z" fill="#F97216" fillOpacity="0.55" />
          </g>
        ))}
      </svg>

      {/* Slow rotating compass rose */}
      <span className="tb-compass">
        <svg viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#2363EA" strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="4 7" />
          <circle cx="60" cy="60" r="42" fill="none" stroke="#14B7A5" strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="2 8" />
          <path d="M60 12 L68 60 L60 108 L52 60 Z" fill="#2363EA" fillOpacity="0.38" />
          <path d="M12 60 L60 52 L108 60 L60 68 Z" fill="#8C5BF4" fillOpacity="0.30" />
          <circle cx="60" cy="60" r="5" fill="#2363EA" fillOpacity="0.6" />
        </svg>
      </span>
    </Box>
  );
}
