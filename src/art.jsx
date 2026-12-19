import React from 'react'

// Isometric illustration. Local axes follow the same projection for buildings and roads.
const polygon = (x, y, w, d, h = 0) =>
  [
    [x, y - h],
    [x + w, y + w * 0.45 - h],
    [x + w - d, y + (w + d) * 0.45 - h],
    [x - d, y + d * 0.45 - h],
  ]
    .map((a) => a.join(','))
    .join(' ')
function Tower({ x, y, w = 28, d = 25, h = 54, glass = false, ribs = false }) {
  const col = glass
    ? ['var(--glass-top)', 'var(--glass-left)', 'var(--glass-right)']
    : ['var(--roof)', 'var(--wall)', 'var(--shade)']
  const n = Math.floor((h - 7) / 6)
  return (
    <g>
      <polygon points={polygon(x, y, w + 7, d + 7)} fill="#8bcbb9" opacity=".23" />
      <g transform={`matrix(1 .45 0 1 ${x - d} ${y + d * 0.45 - h})`}>
        <rect width={w} height={h} fill={col[1]} />
        {ribs
          ? Array.from({ length: Math.floor(w / 4) }, (_, i) => (
              <path
                key={i}
                d={`M${4 * i + 2} 3 v${h - 4}`}
                stroke="var(--edge)"
                opacity=".75"
                strokeWidth={2}
              />
            ))
          : Array.from({ length: n }, (_, i) => (
              <path
                key={i}
                d={`M2 ${6 * i + 6}h${w - 4}`}
                stroke={glass ? '#d4fff6' : '#8ac6bb'}
                strokeWidth="2.5"
                strokeDasharray={glass ? '' : '3 1.4'}
                opacity=".72"
              />
            ))}
      </g>
      <g transform={`matrix(1 -.45 0 1 ${x + w - d} ${y + (w + d) * 0.45 - h})`}>
        <rect width={d} height={h} fill={col[2]} />
        {Array.from({ length: n }, (_, i) => (
          <path
            key={i}
            d={`M1 ${6 * i + 6}h${d - 2}`}
            stroke={glass ? '#bcfff0' : '#83c0b4'}
            strokeWidth={ribs ? 1 : 2.5}
            strokeDasharray={glass ? '' : '3 1.4'}
            opacity=".58"
          />
        ))}
        <path d={`M0 0H${d}V${h}M0 0V${h}`} fill="none" stroke="var(--edge)" strokeWidth="1" opacity=".68" />
      </g>
      <polygon points={polygon(x, y, w, d, h)} fill={col[0]} stroke="var(--edge)" strokeWidth=".9" />
      <polygon
        points={polygon(x + (w - d) * 0.15, y + 0.07 * (w + d), w * 0.7, d * 0.7, h)}
        stroke={glass ? 'var(--edge)' : 'var(--roof)'}
        strokeWidth="1"
        fill={glass ? 'var(--glass-left)' : 'var(--roof)'}
      />
      <path
        d={`M${x - d} ${y + d * 0.45 - h}l${w} ${w * 0.45}l${d} ${-d * 0.45}`}
        stroke="var(--edge)"
        fill="none"
        strokeWidth="1.6"
      />
    </g>
  )
}
function Plate({ y, w, h, top, left, right }) {
  return (
    <g transform={`translate(337,${y}) scale(${w / 100},1)`}>
      <path
        d={`M-100 0v${h}q0 3 6 6l86 39q8 4 16 0l86-39q6-3 6-6V0Z`}
        fill={right}
        stroke="var(--edge)"
        strokeWidth="1.2"
      />
      <path d={`M-100 0v${h}q0 3 6 6l86 39q4 2 8 2v-${h}Z`} fill={left} />
      <path
        d="M-94-5l86-39q8-4 16 0l86 39q12 5 0 11L8 45q-8 4-16 0l-86-39q-12-6 0-11"
        fill={top}
        stroke="var(--edge)"
        strokeWidth="1.7"
      />
    </g>
  )
}
export function City() {
  return (
    <svg className="city" viewBox="0 0 660 214" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="surface" x2=".7" y2="1">
          <stop stopColor="#7de7c0" />
          <stop offset=".45" stopColor="#1ccd9b" />
          <stop offset="1" stopColor="#029f78" />
        </linearGradient>
        <linearGradient id="edge">
          <stop stopColor="#64efc9" />
          <stop offset="1" stopColor="#0cac89" />
        </linearGradient>
        <linearGradient id="glow" x2=".8" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#9decd9" />
        </linearGradient>
        <radialGradient id="shadow">
          <stop stopColor="#009a78" stopOpacity=".46" />
          <stop offset="1" stopColor="#00b683" stopOpacity="0" />
        </radialGradient>
        <pattern id="map" width="72" height="32.4" patternUnits="userSpaceOnUse">
          <path d="m0 0 72 32.4M0 32.4 72 0" stroke="var(--grid)" strokeWidth=".65" opacity=".48" />
        </pattern>
      </defs>
      <path d="M0 25h660v190H0Z" fill="url(#map)" />
      <ellipse cx="350" cy="139" rx="231" ry="88" fill="url(#shadow)" />
      {[
        [174, 89, 23, 17, 29],
        [202, 91, 24, 20, 57],
        [230, 86, 20, 20, 41],
        [407, 82, 24, 20, 46],
        [438, 84, 27, 24, 67],
        [482, 79, 21, 16, 32],
        [512, 100, 33, 32, 48],
        [550, 115, 24, 24, 32],
        [585, 113, 22, 16, 18],
      ].map(([x, y, w, d, h]) => (
        <g key={x} opacity=".63">
          <Tower {...{ x, y, w, d, h }} ribs />
        </g>
      ))}
      <g strokeLinejoin="round" strokeLinecap="round">
        {[
          'M17 160l135-61 77 35 68-31',
          'M106 213l144-65 114 51 109-49 83 37 66-30',
          'M53 191l95-43 37 17 65-30',
          'M246 227l67-31 62 28',
          'M381 108l70-32 83 38 89-40',
          'M410 113l82 37 79-36 74 34',
          'M317 125l-78-35-80 36-103-47',
        ].map((d, i) => (
          <g key={i}>
            <path d={d} stroke="var(--street)" strokeWidth="5" />
            <path
              d={d}
              stroke="#3fd2a6"
              strokeWidth={i % 2 ? 1.5 : 1}
              strokeDasharray={i === 1 ? '5 3' : undefined}
            />
          </g>
        ))}
      </g>
      <Tower x={143} y={132} w={40} d={22} h={30} />
      <Tower x={205} y={116} w={32} d={29} h={70} glass />
      <Tower x={240} y={105} w={23} d={23} h={43} ribs />
      <Tower x={457} y={109} w={38} d={31} h={94} glass ribs />
      <Tower x={492} y={121} w={26} d={26} h={54} />
      <Tower x={435} y={129} w={36} d={20} h={36} />
      <Plate y={137} w={108} h={9} top="#c7f8e9" left="#87d7c3" right="#45ba9f" />
      <Plate y={125} w={97} h={5} top="#98f4d8" left="#fff" right="#e6fff9" />
      <Plate y={111} w={93} h={9} top="url(#glow)" left="#63dbc2" right="#11a788" />
      <Plate y={85} w={88} h={18} top="url(#surface)" left="url(#edge)" right="#008867" />
      <path d="m260 85 77-35 77 35-77 35z" stroke="#92ffda" strokeWidth="1.5" />
      <text
        x="0"
        y="0"
        transform="matrix(1 .45 -.93 .46 335 96)"
        textAnchor="middle"
        fontFamily="Arial,sans-serif"
        fontWeight={900}
        fontSize="50"
        letterSpacing="-2"
        fill="white"
      >
        AI
      </text>
      <path
        d="m251 85v-26l86-39 86 39v26M251 59l86 39 86-39M337 98v21"
        stroke="#3cc59d"
        strokeDasharray="3 4"
        opacity=".52"
      />
      <Tower x={173} y={163} w={28} d={27} h={34} ribs />
      <Tower x={515} y={162} w={34} d={30} h={39} glass />
      <Tower x={555} y={170} w={21} d={21} h={33} ribs />
      {[
        [223, 165],
        [123, 163],
        [132, 168],
        [237, 171],
        [248, 167],
        [413, 181],
        [426, 176],
        [476, 163],
        [486, 158],
        [575, 146],
        [565, 141],
        [179, 122],
      ].map(([x, y], i) => (
        <g key={x}>
          <ellipse cx={x + 4} cy={y} rx="9" ry="3" fill="#3bba99" opacity=".25" />
          <path d={`M${x} ${y}v-12`} stroke="#177c6a" strokeWidth={1.4} />
          <ellipse cx={x} cy={y - 11} rx="5" ry={i % 2 ? 9 : 7} fill="url(#surface)" />
        </g>
      ))}
      {[
        [79, 132],
        [149, 99],
        [248, 138],
        [419, 159],
        [556, 187],
        [574, 116],
        [315, 195],
        [337, 20],
        [251, 59],
        [423, 59],
      ].map(([cx, cy]) => (
        <circle key={cx} {...{ cx, cy }} r={3.6} fill="#0bc190" stroke="var(--edge)" strokeWidth="1.6" />
      ))}
    </svg>
  )
}
