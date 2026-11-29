import { Award, BarChart3, Home, Sparkles, TrendingUp, Trophy, UserRound } from 'lucide-react'
import type { CSSProperties } from 'react'
import { demoPeople, heroVisual } from '../../content/ar'
import { Avatar } from '../../ui/Avatar'

type Point = readonly [number, number]
type Box = { w: number; h: number; top: number; bottom: number }

/** Chart box in user units; the SVG scales as one piece, so strokes never distort. */
const CHART = { w: 520, h: 184, top: 18, bottom: 12, max: 130, base: 172 } as const
const SPARK = { w: 120, h: 38, top: 4, bottom: 4 } as const

/** Catmull-Rom-ish smoothing: one cubic per segment through the horizontal midpoint. */
function smoothPath(points: Point[]): string {
  return points.reduce((path, point, index) => {
    if (index === 0) return `M${point[0]},${point[1]}`
    const previous = points[index - 1] ?? point
    const cx = (previous[0] + point[0]) / 2
    return `${path} C${cx},${previous[1]} ${cx},${point[1]} ${point[0]},${point[1]}`
  }, '')
}

function seriesPoints(values: readonly number[], max: number = CHART.max, box: Box = CHART): Point[] {
  const step = box.w / (values.length - 1)
  const span = box.h - box.top - box.bottom
  return values.map((value, index) => [index * step, box.top + (1 - value / max) * span])
}

export function HeroVisual({ priority = true }: { priority?: boolean } = {}) {
  const { dashboard, phone } = heroVisual
  const chartPoints = seriesPoints(dashboard.chart.series)
  const targetPoints = seriesPoints(dashboard.chart.goal, CHART.max)
  const linePath = smoothPath(chartPoints)
  const targetPath = smoothPath(targetPoints)
  const areaPath = `${linePath} L${CHART.w},${CHART.base} L0,${CHART.base} Z`
  const [endX, endY] = chartPoints[chartPoints.length - 1] ?? [CHART.w, CHART.top]

  const sparkPoints = seriesPoints(phone.spark, 60, SPARK)
  const sparkPath = smoothPath(sparkPoints)
  const sparkArea = `${sparkPath} L${SPARK.w},${SPARK.h - SPARK.bottom} L0,${SPARK.h - SPARK.bottom} Z`
  const topPeople = demoPeople.slice(0, 3)
  const topDelta = dashboard.kpis[0]?.delta ?? '+20%'
  const winKpi = dashboard.kpis[1] ?? dashboard.kpis[0]

  return (
    <figure className="hero-visual">
      <div className="hero-visual__stage">
        <div className="hero-visual__halo" aria-hidden="true" />
        <div className="hero-visual__grid" aria-hidden="true" />

        <div className="hero-visual__dash" aria-hidden="true">
          <div className="hv-dash">
            <div className="hv-dash__chrome">
              <span className="hv-dash__dots">
                <i />
                <i />
                <i />
              </span>
              <span className="hv-dash__url">ماستري · لوحة تحكم الشركة</span>
            </div>
            <header className="hv-dash__head">
              <span className="hv-dash__brand">
                <svg className="hv-dash__mark" viewBox="594.56 246.95 140.9 58.71" aria-hidden="true">
                  <use href="#ma-mark" />
                </svg>
                <span>{dashboard.title}</span>
              </span>
              <span className="hv-dash__meta">
                <span className="hv-dash__period">{dashboard.period}</span>
                <span className="hv-dash__live">
                  <i aria-hidden="true" />
                  {dashboard.live}
                </span>
              </span>
            </header>

            <div className="hv-kpis">
              {dashboard.kpis.map((kpi) => (
                <div className={`hv-kpi hv-kpi--${kpi.tone}`} key={kpi.key}>
                  <span className="hv-kpi__label">{kpi.label}</span>
                  <span className="hv-kpi__value">
                    {kpi.value}
                    <small>{kpi.unit}</small>
                  </span>
                  <span className="hv-kpi__delta">
                    <TrendingUp aria-hidden="true" />
                    <span dir="ltr">{kpi.delta}</span>
                  </span>
                </div>
              ))}
            </div>

            <div className="hv-dash__body">
              <div className="hv-panel hv-chart">
                <div className="hv-panel__head">
                  <span className="hv-panel__title">{dashboard.chart.title}</span>
                  <span className="hv-panel__sub">{dashboard.chart.sub}</span>
                </div>
                <svg
                  className="hv-chart__svg"
                  viewBox={`0 0 ${CHART.w} ${CHART.h}`}
                  role="presentation"
                  focusable="false"
                >
                  <defs>
                    <linearGradient id="hv-area-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" style={{ stopColor: 'var(--coral)', stopOpacity: 0.3 }} />
                      <stop offset="1" style={{ stopColor: 'var(--coral)', stopOpacity: 0 }} />
                    </linearGradient>
                  </defs>
                  {[0, 1, 2, 3].map((row) => {
                    const y = CHART.top + (row * (CHART.h - CHART.top - CHART.bottom)) / 3
                    return (
                      <line
                        key={row}
                        className="hv-chart__grid"
                        x1="0"
                        x2={CHART.w}
                        y1={y}
                        y2={y}
                      />
                    )
                  })}
                  <path className="hv-chart__area" d={areaPath} fill="url(#hv-area-fill)" />
                  <path className="hv-chart__target" d={targetPath} pathLength={1} />
                  <path className="hv-chart__line" d={linePath} pathLength={1} />
                  <line
                    className="hv-chart__cursor"
                    x1={endX}
                    x2={endX}
                    y1={endY + 10}
                    y2={CHART.base}
                  />
                  <circle className="hv-chart__pulse" cx={endX} cy={endY} r="9" />
                  <circle className="hv-chart__dot" cx={endX} cy={endY} r="4.5" />
                  <g className="hv-chart__tag" transform={`translate(${endX}, ${endY})`}>
                    <rect x="-62" y="10" width="56" height="22" rx="7" />
                    <text x="-34" y="25" textAnchor="middle" direction="ltr">
                      {topDelta}
                    </text>
                  </g>
                </svg>
                <div className="hv-chart__foot">
                  <span className="hv-chart__labels" dir="ltr" aria-hidden="true">
                    {dashboard.chart.labels.map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </span>
                  <ul className="hv-legend" aria-hidden="true">
                    <li>
                      <i className="is-actual" />
                      {dashboard.chart.actual}
                    </li>
                    <li>
                      <i className="is-target" />
                      {dashboard.chart.target}
                    </li>
                  </ul>
                </div>
              </div>

              <div className="hv-panel hv-gaps">
                <div className="hv-panel__head">
                  <span className="hv-panel__title">{dashboard.gaps.title}</span>
                  <span className="hv-panel__sub">{dashboard.gaps.sub}</span>
                </div>
                <ul className="hv-gaps__list">
                  {dashboard.gaps.items.map((item) => (
                    <li className="hv-gap" key={item.label}>
                      <span className="hv-gap__row">
                        <span>{item.label}</span>
                        <b>{item.value}%</b>
                      </span>
                      <span className="hv-gap__track">
                        <i style={{ '--v': `${item.value}%` } as CSSProperties} />
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="hv-gaps__coach">
                  <Sparkles aria-hidden="true" />
                  {dashboard.gaps.coach}
                </p>
              </div>
            </div>

            <footer className="hv-dash__foot">
              <span className="hv-dash__foot-label">{dashboard.top.label}</span>
              <span className="hv-avatars">
                {topPeople.map((person) => (
                  <Avatar key={person.id} initial={person.initial} tone={person.tone} size={22} />
                ))}
                <span className="hv-avatars__more">{dashboard.top.extra}</span>
              </span>
            </footer>
          </div>
        </div>

        <div className="hero-visual__team">
          <img
            src="/assets/hero/hero-sales-team.webp"
            alt={heroVisual.alt}
            width="1241"
            height="634"
            fetchPriority={priority ? 'high' : 'auto'}
            loading={priority ? undefined : 'lazy'}
            decoding="async"
          />
        </div>

        <div className="hero-visual__phone" aria-hidden="true">
          <div className="hv-phone">
            <div className="hv-phone__screen">
              <span className="hv-phone__island" aria-hidden="true" />
              <div className="hv-phone__status">
                <span dir="ltr">{phone.time}</span>
                <span className="hv-phone__signal">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <div className="hv-phone__body">
                <header className="hv-phone__head">
                  <span className="hv-phone__eyebrow">{phone.app}</span>
                  <b>{phone.title}</b>
                  <span className="hv-phone__avatar">
                    <UserRound aria-hidden="true" />
                  </span>
                </header>

                <div className="hv-phone__sales">
                  <span className="hv-phone__label">{phone.salesLabel}</span>
                  <b className="hv-phone__value">
                    <bdi dir="ltr">{phone.salesValue}</bdi>
                    <small>{phone.currency}</small>
                  </b>
                  <span className="hv-phone__delta">
                    <TrendingUp aria-hidden="true" />
                    <span dir="ltr">{phone.delta}</span>
                  </span>
                  <svg className="hv-spark" viewBox={`0 0 ${SPARK.w} ${SPARK.h}`} role="presentation" focusable="false">
                    <defs>
                      <linearGradient id="hv-spark-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" style={{ stopColor: 'var(--coral)', stopOpacity: 0.35 }} />
                        <stop offset="1" style={{ stopColor: 'var(--coral)', stopOpacity: 0 }} />
                      </linearGradient>
                    </defs>
                    <path className="hv-spark__area" d={sparkArea} fill="url(#hv-spark-fill)" />
                    <path className="hv-spark__line" d={sparkPath} pathLength={1} />
                  </svg>
                </div>

                <div className="hv-phone__goal">
                  <svg viewBox="0 0 46 46" role="presentation" focusable="false">
                    <circle className="hv-ring__track" cx="23" cy="23" r="19" pathLength={1} />
                    <circle
                      className="hv-ring__value"
                      cx="23"
                      cy="23"
                      r="19"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - phone.goalValue / 100}
                      transform="rotate(-90 23 23)"
                    />
                  </svg>
                  <span className="hv-phone__goal-text">
                    <small>{phone.goalLabel}</small>
                    <b>{phone.goalValue}%</b>
                  </span>
                </div>

                <ul className="hv-phone__metrics">
                  {phone.metrics.map((metric) => (
                    <li key={metric.label}>
                      <b>{metric.value}</b>
                      <span>{metric.label}</span>
                    </li>
                  ))}
                </ul>

                <div className="hv-phone__task">
                  <span className="hv-phone__task-icon">
                    <Sparkles aria-hidden="true" />
                  </span>
                  <span className="hv-phone__task-text">
                    <small>{phone.task.label}</small>
                    <b>{phone.task.title}</b>
                  </span>
                  <span className="hv-phone__task-meta">{phone.task.meta}</span>
                </div>
              </div>
              <nav className="hv-phone__nav">
                <Home className="is-active" aria-hidden="true" />
                <BarChart3 aria-hidden="true" />
                <Trophy aria-hidden="true" />
                <UserRound aria-hidden="true" />
              </nav>
            </div>
          </div>
        </div>

        <div className="hv-float hv-float--learners" aria-hidden="true">
          <span className="hv-float__avatars">
            {topPeople.map((person) => (
              <Avatar key={person.id} initial={person.initial} tone={person.tone} size={24} />
            ))}
            <span className="hv-float__more">{dashboard.top.extra}</span>
          </span>
          <span className="hv-float__copy">
            <b dir="ltr">+10,000</b>
            <span>مؤهل مع ماستري</span>
          </span>
        </div>

        <div className="hv-float hv-float--win" aria-hidden="true">
          <span className="hv-float__label">معدل إغلاق الصفقات</span>
          <span className="hv-float__figure">
            <b dir="ltr">
              {winKpi.value}
              {winKpi.unit}
            </b>
            <span className="hv-float__delta">
              <TrendingUp aria-hidden="true" />
              <span dir="ltr">{winKpi.delta}</span>
            </span>
          </span>
          <svg className="hv-float__spark" viewBox={`0 0 ${SPARK.w} ${SPARK.h}`} role="presentation" focusable="false">
            <path d={sparkPath} />
          </svg>
          <span className="hv-float__note">هذا الشهر</span>
        </div>

        <div className="hv-float hv-float--skills" aria-hidden="true">
          <span className="hv-float__label">تقدّم مهارات الفريق</span>
          <ul>
            {dashboard.gaps.items.map((item) => (
              <li key={item.label}>
                <span>{item.label}</span>
                <span className="hv-float__bar">
                  <i style={{ '--v': `${item.value}%` } as CSSProperties} />
                </span>
                <b dir="ltr">{item.value}%</b>
              </li>
            ))}
          </ul>
        </div>

        <div className="hv-float hv-float--cert" aria-hidden="true">
          <span className="hv-float__cert-icon">
            <Award aria-hidden="true" />
          </span>
          <span>شهادات معتمدة من CPD</span>
        </div>
      </div>

      <figcaption className="hero-visual__caption">
        <span aria-hidden="true" />
        {heroVisual.caption}
      </figcaption>
    </figure>
  )
}
