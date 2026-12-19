import React from 'react'

const polar = (index, total, value, radius, cx, cy) => {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total
  const r = (radius * value) / 100
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)]
}
const points = (values, radius, cx, cy) =>
  values
    .map((v, i) =>
      polar(i, values.length, v, radius, cx, cy)
        .map((n) => n.toFixed(1))
        .join(','),
    )
    .join(' ')

export function Radar({ dims }) {
  const cx = 170,
    cy = 148,
    radius = 98
  const rings = [25, 50, 75, 100]
  const axes = dims.map((d, i) => {
    const [x, y] = polar(i, dims.length, 100, radius, cx, cy)
    const [lx, ly] = polar(i, dims.length, 100, radius + 26, cx, cy)
    const cos = Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / dims.length)
    const anchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end'
    return { d, x, y, lx, ly, anchor }
  })
  return (
    <svg className="radar" viewBox="0 0 340 296" role="img" aria-label="AI 成熟度五维雷达图">
      {rings.map((r) => (
        <polygon
          key={r}
          className="radarGrid"
          points={points(
            dims.map(() => r),
            radius,
            cx,
            cy,
          )}
        />
      ))}
      {axes.map(({ d, x, y }) => (
        <line key={d.key} className="radarAxis" x1={cx} y1={cy} x2={x} y2={y} />
      ))}
      <polygon
        className="radarTarget"
        points={points(
          dims.map((d) => d.target ?? d.score),
          radius,
          cx,
          cy,
        )}
      />
      <polygon
        className="radarNow"
        points={points(
          dims.map((d) => d.score),
          radius,
          cx,
          cy,
        )}
      />
      {dims.map((d, i) => {
        const [x, y] = polar(i, dims.length, d.score, radius, cx, cy)
        return <circle key={d.key} className="radarDot" cx={x} cy={y} r="3.4" />
      })}
      {axes.map(({ d, lx, ly, anchor }) => (
        <text key={d.key} className="radarLabel" x={lx} y={ly + 4} textAnchor={anchor}>
          {d.name}
          <tspan className="radarScore" x={lx} dy="15">
            {d.score}
          </tspan>
        </text>
      ))}
    </svg>
  )
}

export function DomainMeters({ domains }) {
  return (
    <div className="domainMeters">
      {domains.map((d) => (
        <div className="domainMeter" key={d.key}>
          <div className="domainMeterHead">
            <b>{d.name}</b>
            <span>{d.title}</span>
            <strong>{d.score}</strong>
          </div>
          <div className="meterTrack" aria-hidden="true">
            <i style={{ width: d.score + '%' }} />
          </div>
          <small>
            本次覆盖 {d.covered} 项 · 已识别 {d.identified} / {d.total} 项
          </small>
        </div>
      ))}
    </div>
  )
}

export function CostBar({ breakdown, money }) {
  const tones = ['tone0', 'tone1', 'tone2', 'tone3', 'tone4']
  return (
    <div className="costBar">
      <div className="costTrack" role="img" aria-label="试点投入结构">
        {breakdown.rows.map((row, i) => (
          <span
            key={row.name}
            className={tones[i % tones.length]}
            style={{ width: row.pct + '%' }}
            title={row.name + ' ' + row.days + ' 人天'}
          />
        ))}
      </div>
      <div className="costLegend">
        {breakdown.rows.map((row, i) => (
          <div key={row.name}>
            <i className={tones[i % tones.length]} />
            <span>{row.name}</span>
            <b>{row.days} 人天</b>
            <small>
              {row.pct}%　·　{money(row.cost)}
            </small>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ScenarioBars({ items }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <div className="scenarioBars">
      {items.map((item) => (
        <div key={item.label} className="scenarioBar">
          <span>{item.label}</span>
          <div className="meterTrack" aria-hidden="true">
            <i style={{ width: Math.round((item.value / max) * 100) + '%' }} />
          </div>
          <b>{item.text}</b>
        </div>
      ))}
    </div>
  )
}
