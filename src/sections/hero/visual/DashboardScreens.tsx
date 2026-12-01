import type { CSSProperties, ReactNode } from 'react'
import { heroVisual } from '../../../content/ar'
import { SCREEN_MS, useTween, wobble } from './useDashboardCycle'

const { dashboard } = heroVisual

/* ---------- Illustrative data (shapes only; text is mostly placeholder pills) ---------- */
const BARS = [30, 38, 34, 45, 42, 52, 50, 60, 58, 70, 78, 92] as const
const DEPTS = [92, 84, 77, 69, 61] as const
const TONES = ['coral', 'sky', 'lilac', 'yellow', 'green', 'purple'] as const
const ACTIVITY = [
  { id: 'a', tone: 0, ok: true, w: 62 },
  { id: 'b', tone: 1, ok: false, w: 48 },
  { id: 'c', tone: 2, ok: true, w: 70 },
  { id: 'd', tone: 3, ok: true, w: 54 },
  { id: 'e', tone: 4, ok: false, w: 66 },
] as const
const USERS = [
  { tone: 0, phone: '055 214 7781', date: '2026/11/02', active: true, w: 64 },
  { tone: 1, phone: '050 932 1140', date: '2026/11/03', active: true, w: 52 },
  { tone: 2, phone: '054 771 0623', date: '2026/11/05', active: false, w: 70 },
  { tone: 3, phone: '056 118 4402', date: '2026/11/08', active: true, w: 58 },
  { tone: 4, phone: '053 640 9917', date: '2026/11/11', active: true, w: 66 },
  { tone: 5, phone: '059 305 2286', date: '2026/11/14', active: false, w: 50 },
  { tone: 0, phone: '055 882 6034', date: '2026/11/17', active: true, w: 62 },
  { tone: 1, phone: '050 417 5519', date: '2026/11/20', active: true, w: 56 },
] as const
const PATHS = [
  { status: 'done', pct: 100, w: 72 },
  { status: 'progress', pct: 64, w: 58 },
  { status: 'progress', pct: 41, w: 66 },
  { status: 'late', pct: 18, w: 50 },
  { status: 'done', pct: 100, w: 62 },
  { status: 'progress', pct: 77, w: 70 },
  { status: 'late', pct: 26, w: 54 },
  { status: 'progress', pct: 52, w: 60 },
] as const
const SIDEBAR_ITEMS = 12
/** Sidebar row lit for each screen (overview, users, paths). */
const SIDEBAR_ACTIVE = [0, 1, 4] as const

type ScreenProps = { tick: number; loading: boolean; reduce: boolean }

const vars = (values: Record<string, string | number>) => values as CSSProperties

function Pill({ w, tone }: { w: number; tone?: 'dark' }) {
  return <i className={tone === 'dark' ? 'hvd-pill hvd-pill--dark' : 'hvd-pill'} style={vars({ '--w': `${w}%` })} />
}

function Dot({ tone }: { tone: number }) {
  return <i className={`hvd-dot hvd-dot--${TONES[tone % TONES.length]}`} />
}

/* ---------- Overview pieces ---------- */
function Kpi({ index, tick, reduce }: { index: number; tick: number; reduce: boolean }) {
  const kpi = dashboard.kpis[index]
  const isPct = 'unit' in kpi
  const target = isPct ? Math.min(96, Math.max(78, wobble(kpi.base, tick, index, 6))) : wobble(kpi.base, tick, index, 4)
  const value = useTween(target, 1100, reduce)
  return (
    <div className={isPct ? 'hvd-kpi hvd-kpi--accent' : 'hvd-kpi'} style={vars({ '--i': index })}>
      <span className="hvd-kpi__label">{kpi.label}</span>
      <b className="hvd-kpi__value" dir="ltr">
        {value.toLocaleString('en-US')}
        {isPct ? '%' : ''}
      </b>
      <span className="hvd-kpi__delta" dir="ltr">▲ {kpi.delta}</span>
    </div>
  )
}

function Gauge({ tick, reduce, grown }: { tick: number; reduce: boolean; grown: boolean }) {
  const hours = useTween(wobble(dashboard.gauge.base, tick, 7, 40), 1100, reduce)
  const pct = grown ? 0.62 + Math.sin(tick * 0.7) * 0.06 : 0
  return (
    <div className="hvd-panel hvd-gauge" style={vars({ '--i': 4 })}>
      <span className="hvd-panel__title">{dashboard.gauge.label}</span>
      <svg viewBox="0 0 132 74" aria-hidden="true">
        <path className="hvd-gauge__track" d="M12 68 A54 54 0 0 1 120 68" pathLength={1} />
        <path
          className="hvd-gauge__value"
          d="M12 68 A54 54 0 0 1 120 68"
          pathLength={1}
          style={{ strokeDashoffset: 1 - pct }}
        />
      </svg>
      <b className="hvd-gauge__num" dir="ltr">
        {hours.toLocaleString('en-US')}
      </b>
    </div>
  )
}

function BarChart({ tick, grown }: { tick: number; grown: boolean }) {
  return (
    <div className="hvd-panel hvd-chart" style={vars({ '--i': 5 })}>
      <div className="hvd-panel__head">
        <span className="hvd-panel__title">{dashboard.chart.label}</span>
        <span className="hvd-badge" dir="ltr">▲ {dashboard.chart.badge}</span>
      </div>
      <div className="hvd-chart__bars" dir="ltr">
        {BARS.map((base, index) => {
          const value = grown ? Math.max(8, Math.min(100, wobble(base, tick, index, 7))) : 6
          const tone = index === BARS.length - 1 ? 'is-accent' : index === BARS.length - 2 ? 'is-soft' : ''
          return <i key={index} className={tone} style={vars({ '--h': `${value}%`, '--i': index })} />
        })}
      </div>
      <div className="hvd-chart__ticks" dir="ltr">
        {dashboard.chart.ticks.map((tickLabel) => (
          <span key={tickLabel}>{tickLabel}</span>
        ))}
      </div>
    </div>
  )
}

function Departments({ tick, grown, compact }: { tick: number; grown: boolean; compact?: boolean }) {
  return (
    <div className="hvd-panel hvd-depts" style={vars({ '--i': 6 })}>
      <span className="hvd-panel__title">{dashboard.departments.label}</span>
      <ul>
        {DEPTS.slice(0, compact ? 3 : DEPTS.length).map((base, index) => (
          <li key={index} style={vars({ '--o': 1 - index * 0.12 })}>
            <span>{dashboard.departments.items[index]}</span>
            <span className="hvd-depts__track">
              <i style={vars({ '--v': `${grown ? Math.min(98, wobble(base, tick, index + 3, 3)) : 0}%` })} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Activity({ tick }: { tick: number }) {
  const rows = [0, 1, 2].map((offset) => ACTIVITY[(tick + offset) % ACTIVITY.length] ?? ACTIVITY[0])
  return (
    <div className="hvd-panel hvd-activity" style={vars({ '--i': 7 })}>
      <span className="hvd-panel__title">{dashboard.activity.label}</span>
      <ul>
        {rows.map((row, index) => (
          <li key={`${row.id}-${tick}`} style={vars({ '--i': index })}>
            <Dot tone={row.tone} />
            <Pill w={row.w} />
            <span className={row.ok ? 'hvd-status is-ok' : 'hvd-status is-bad'}>
              {row.ok ? dashboard.activity.done : dashboard.activity.late}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Skeleton({ count, className }: { count: number; className: string }) {
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span className="hvd-skel" key={index} style={vars({ '--i': index })} />
      ))}
    </div>
  )
}

/* ---------- Screens ---------- */
function OverviewScreen({ tick, loading, reduce }: ScreenProps) {
  const grown = !loading
  if (loading) {
    return (
      <div className="hvd-overview">
        <Skeleton count={4} className="hvd-kpis" />
        <Skeleton count={2} className="hvd-row hvd-row--chart" />
        <Skeleton count={2} className="hvd-row hvd-row--lists" />
      </div>
    )
  }
  return (
    <div className="hvd-overview is-ready">
      <div className="hvd-kpis">
        {dashboard.kpis.map((kpi, index) => (
          <Kpi key={kpi.key} index={index} tick={tick} reduce={reduce} />
        ))}
      </div>
      <div className="hvd-row hvd-row--chart">
        <Gauge tick={tick} reduce={reduce} grown={grown} />
        <BarChart tick={tick} grown={grown} />
      </div>
      <div className="hvd-row hvd-row--lists">
        <Departments tick={tick} grown={grown} />
        <Activity tick={tick} />
      </div>
    </div>
  )
}

function UsersScreen({ compact }: { compact?: boolean }) {
  return (
    <div className="hvd-table">
      <div className="hvd-table__title">
        <b>{dashboard.users.label}</b>
        <span className="hvd-chip" dir="ltr">
          {USERS.length * 34}
        </span>
      </div>
      {USERS.map((user, index) => (
        <div className="hvd-trow" key={index} style={vars({ '--i': index })}>
          <Dot tone={user.tone} />
          <span className="hvd-trow__main">
            <Pill w={user.w} tone="dark" />
            {compact ? null : <Pill w={user.w - 18} />}
          </span>
          {compact ? null : (
            <span className="hvd-trow__phone" dir="ltr">
              {user.phone}
            </span>
          )}
          {user.active ? (
            <span className="hvd-toggle" title={dashboard.users.active}>
              <i />
            </span>
          ) : (
            <span className="hvd-pending">
              <i className="hvd-pending__spin" />
              {compact ? null : dashboard.users.pending}
            </span>
          )}
          {compact ? null : (
            <span className="hvd-trow__date" dir="ltr">
              {user.date}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function PathsScreen({ compact }: { compact?: boolean }) {
  return (
    <div className="hvd-table">
      <div className="hvd-table__title">
        <b>{dashboard.paths.label}</b>
        <span className="hvd-chip" dir="ltr">
          {PATHS.length}
        </span>
      </div>
      {PATHS.map((path, index) => (
        <div className="hvd-trow" key={index} style={vars({ '--i': index })}>
          <span className="hvd-trow__icon" />
          <span className="hvd-trow__main">
            <Pill w={path.w} tone="dark" />
            <span className="hvd-progress">
              <i style={vars({ '--v': `${path.pct}%` })} />
            </span>
          </span>
          <span className={`hvd-status is-${path.status}`}>{dashboard.paths.statuses[path.status]}</span>
          {compact ? null : (
            <span className="hvd-trow__date" dir="ltr">
              {path.pct}%
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

/** One screen layer; the active one cross-fades in and slowly auto-scrolls its content. */
function Layer({ index, screen, scroll, children }: { index: number; screen: number; scroll: number; children: ReactNode }) {
  const active = index === screen
  return (
    <div
      className={active ? 'hvd-screen is-active' : 'hvd-screen'}
      aria-hidden={active ? undefined : true}
      style={vars({ '--scroll': `${-scroll}px`, '--dur': `${SCREEN_MS[index] ?? 9000}ms` })}
    >
      <div className="hvd-screen__scroll">{children}</div>
    </div>
  )
}

type DashProps = { screen: number; tick: number; loading: boolean; reduce: boolean }

/** 840×540 laptop window on the 1000×660 dashboard canvas. */
export function LaptopDashboard({ screen, tick, loading, reduce }: DashProps) {
  const activeItem = SIDEBAR_ACTIVE[screen] ?? 0
  return (
    <div className="hvd-laptop">
      <div className="hvd-laptop__bar">
        <span className="hvd-laptop__lights" dir="ltr">
          <i />
          <i />
          <i />
        </span>
        <span className="hvd-laptop__url">🔒 {dashboard.url}</span>
      </div>
      <div className="hvd-laptop__body">
        <aside className="hvd-side">
          <span className="hvd-side__brand">
            <svg viewBox="0 0 140.9 58.71" aria-hidden="true">
              <use href="#ma-mark" />
            </svg>
            <span className="hvd-side__plus">+</span>
          </span>
          {Array.from({ length: SIDEBAR_ITEMS }, (_, index) => (
            <span className={index === activeItem ? 'hvd-side__item is-active' : 'hvd-side__item'} key={index}>
              <i className="hvd-side__icon" />
              <i className="hvd-side__label" style={vars({ '--w': `${48 + ((index * 23) % 40)}%` })} />
            </span>
          ))}
        </aside>
        <div className="hvd-main">
          <div className="hvd-top">
            <b className="hvd-top__title">{dashboard.screens[screen]}</b>
            <span className="hvd-top__search" />
            <span className="hvd-top__bell">
              <i />
            </span>
            <span className="hvd-top__avatar" />
          </div>
          <div className="hvd-viewport">
            <Layer index={0} screen={screen} scroll={70}>
              <OverviewScreen tick={tick} loading={loading} reduce={reduce} />
            </Layer>
            <Layer index={1} screen={screen} scroll={60}>
              <UsersScreen />
            </Layer>
            <Layer index={2} screen={screen} scroll={60}>
              <PathsScreen />
            </Layer>
          </div>
        </div>
      </div>
    </div>
  )
}

/** 250×500 phone: the same three screens, compact, in step with the laptop. */
export function PhoneDashboard({ screen, tick, loading, reduce }: DashProps) {
  const grown = !loading
  return (
    <div className="hvd-phone">
      <div className="hvd-phone__screen">
        <span className="hvd-phone__notch" />
        <div className="hvd-phone__head">
          <b>{dashboard.screens[screen]}</b>
          <span className="hvd-top__avatar" />
        </div>
        <div className="hvd-viewport hvd-viewport--phone">
          <Layer index={0} screen={screen} scroll={120}>
            {loading ? (
              <Skeleton count={4} className="hvd-kpis hvd-kpis--phone" />
            ) : (
              <div className="hvd-overview is-ready">
                <div className="hvd-kpis hvd-kpis--phone">
                  {dashboard.kpis.map((kpi, index) => (
                    <Kpi key={kpi.key} index={index} tick={tick} reduce={reduce} />
                  ))}
                </div>
                <BarChart tick={tick} grown={grown} />
                <Departments tick={tick} grown={grown} compact />
              </div>
            )}
          </Layer>
          <Layer index={1} screen={screen} scroll={150}>
            <UsersScreen compact />
          </Layer>
          <Layer index={2} screen={screen} scroll={150}>
            <PathsScreen compact />
          </Layer>
        </div>
      </div>
    </div>
  )
}
