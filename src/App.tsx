import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ChapterSeam } from './ChapterSeam'
import { prepareOpening, releaseTicket, splashIsOpen } from './startup'
import { useChapterPaging } from './useChapterPaging'
import { measureReading, type ReadingGeometry } from './readingGeometry'
import { chapters, market, marketRows, percent, ticketPrices, annual, weekday, weekTotal, lateWeek, cities, spaces, sources } from './data'
import hero from './assets/hero-stage.webp'
import arena from './assets/arena.webp'
import livehouse from './assets/livehouse.webp'
import nanjing from './assets/nanjing-1701.webp'
import fontTerms from './assets/HarmonyOS-Sans-LICENSE.txt?raw'
import { useVisibleCycle } from './useVisibleCycle'

gsap.registerPlugin(ScrollTrigger)
const fmt = (n: number, digits = 1) => n.toLocaleString('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits })
const prop = (name: string, value: string | number) => ({ [name]: value }) as CSSProperties
const pct = (x: number, y: number) => fmt(percent(x, y)) + '%'
const posterStats = [pct(market.large.revenue, market.large.revenue + market.small.revenue), pct(market.small.events, market.large.events + market.small.events)]

function Arrow({ direction = 'right' }: { direction?: 'right' | 'up' | 'down' | 'left' }) {
  return <svg className={'arrow arrow-' + direction} aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M3.5 12h16m-6.5-6.5 6.5 6.5-6.5 6.5" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"/></svg>
}
function Logo() {
  return <svg aria-hidden="true" viewBox="0 0 36 27" width="33" height="25"><path d="M0 1h36v8a5 5 0 0 0 0 10v7H0v-7A5 5 0 0 0 0 9z" fill="currentColor"/><path d="M25 4v19" stroke="var(--paper)" strokeWidth="1.5" strokeDasharray="2.5 2.5"/><path d="M8 15h9" stroke="var(--paper)" strokeWidth="1.5"/></svg>
}
function Bars({ count = 30 }: { count?: number }) {
  return <span className="barcode" aria-hidden="true">{Array.from({ length: count }, (_, i) => <i key={i} style={{ width: [1, 2, 1, 4, 2, 1, 3][(i * 3 + (i % 3)) % 7], opacity: i % 10 === 2 ? 0.45 : 1 }}/>)}</span>
}
function SourceNote({ children }: { children: ReactNode }) {
  return <p className="source-note"><span aria-hidden="true">※</span> {children}</p>
}
function Sample({ children }: { children?: ReactNode }) {
  return <SourceNote>原作业留存样本 · 秀动在售页面 · 2026 年 12 月 7 日快照。{children}</SourceNote>
}
function Chapter({ index, label, children, tone = '' }: { index: number, label: string, children: ReactNode, tone?: string }) {
  return <section id={chapters[index][0]} className={'chapter ' + tone} aria-labelledby={chapters[index][0] + '-heading'} tabIndex={-1}>
    <div className="chapter-shell">
      <div className="chapter-register">{String(index).padStart(2, '0')}<span/><b>{label}</b><i>FIELD NOTES / {String(index).padStart(2, '0')}</i></div>
      {children}
      <nav className="chapter-turn" aria-label={chapters[index][1] + '相邻章节'}>
        <a href={'#' + chapters[index - 1][0]}><Arrow direction="left"/><span>{chapters[index - 1][1]}</span></a>
        <span className="folio">{String(index).padStart(2, '0')} / 10</span>
        {index < 10 && <a className="chapter-next" href={'#' + chapters[index + 1][0]}><span>{chapters[index + 1][1]}</span><Arrow/></a>}
      </nav>
    </div>
  </section>
}
function Heading({ index, children, note }: { index: number, children: ReactNode, note?: ReactNode }) {
  return <div className="chapter-heading">
    <h2 id={chapters[index][0] + '-heading'}>{children}</h2>
    {note && <p>{note}</p>}
  </div>
}

function Hero({ motionOff }: { motionOff: boolean }) {
  return <section id="opening" className="hero" aria-labelledby="opening-heading" tabIndex={-1}>
    <div className="hero-inner">
      <div className="poster">
        <figure className="poster-photo">
          <div className="poster-window" onPointerMove={e => {
            if (motionOff || e.pointerType !== 'mouse') return
            const rect = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty('--light-x', (e.clientX - rect.left) + 'px')
            e.currentTarget.style.setProperty('--light-y', (e.clientY - rect.top) + 'px')
          }}>
            <img src={hero} width={1800} height={1095} alt="蓝色灯海前，穿橙色长外套的歌手手持麦克风" fetchPriority="high"/>
            <span className="photo-grid" aria-hidden="true"/>
            <span className="photo-light" aria-hidden="true"/>
          </div>
          <span className="photo-index">FIG. 00<span/>大型演出现场</span>
          <span className="photo-cross" aria-hidden="true">+</span>
        </figure>
        <div className="hero-copy">
          <p className="poster-kicker"><i/> 现场音乐 · 数据调查 <span>01 / 11</span></p>
          <h1 id="opening-heading" aria-label="票根以外">
            <span className="title-row" aria-hidden="true"><span>票</span><span>根</span></span>
            <span className="title-row lower" aria-hidden="true"><span>以</span><span>外</span><i/></span>
          </h1>
          <p className="hero-subtitle">一张票，通往两种现场</p>
          <p className="hero-deck">从万人看台到乐队面前。沿着一张票根，追踪现场音乐的钱、场次与人。</p>
        </div>
        <span className="photo-coordinate" aria-hidden="true">LIVE MUSIC IN CHINA &nbsp; / &nbsp; VOL. 01</span>
      </div>
      <div className="admit">
        <div className="admit-stat blue">
          <strong>{posterStats[0]}</strong><span><b>大型演出票房份额</b><small>2025 · 两类合计</small></span>
        </div>
        <div className="admit-stat rust">
          <strong>{posterStats[1]}</strong><span><b>中小型演出场次份额</b><small>2025 · 两类合计</small></span>
        </div>
        <a className="entry" href="#distribution"><span><b>开始阅读</b><small>ENTER THE SHOW</small></span><Arrow direction="down"/></a>
      </div>
      <div className="hero-footer"><span>票根序列 / CN · 2025–26</span><Bars count={27}/><span>一份关于现场音乐的视觉调查</span></div>
    </div>
  </section>
}

const modes = ['share', 'value', 'share'] as const
function Distribution({ motionOff }: { motionOff: boolean }) {
  const { value: mode, select, step, manual, triggerRef, armed } = useVisibleCycle(modes, motionOff)
  const valueStyle = manual || step > 0 ? 'chart-value-updated' : undefined
  return <Chapter index={1} label="结构 / DISTRIBUTION">
    <Heading index={1} note="大型演出集中了票房和人次。按场次计算，画面几乎反过来。以下每行以这两类演出的合计为 100%。">钱、场、人<span className="thin">，</span><br/>各有去处<span className="dot">。</span></Heading>
    <figure className="mixing-board" aria-label="票房、场次和观演人次的百分比构成">
      <div className="chart-head" ref={triggerRef}>
        <span>2025 年 · 两类演出构成</span>
        <div className="switch chart-cycle" role="group" aria-label="数据标签模式">
          <button aria-pressed={mode === 'share'} onClick={() => select('share')}>占比</button>
          <button aria-pressed={mode === 'value'} onClick={() => select('value')}>原值</button>
          {armed && <span className="chart-cycle-clock" key={step} aria-hidden="true"/>}
        </div>
      </div>
      <div className="mix-legend"><span className="blue"><i/>大型营业性演出</span><span className="rust"><i/>中小型现场音乐演出</span></div>
      {marketRows.map(({ name, unit, large, small, digits }) => {
        const share = percent(large, large + small)
        return <div className="mix-row" key={name} tabIndex={0} aria-label={`${name}，大型 ${fmt(large, digits)}${unit}，占 ${fmt(share)}%；中小型 ${fmt(small, digits)}${unit}，占 ${fmt(100 - share)}%`}>
          <b className="mix-name">{name}</b>
          <div className="mix-content">
            <div className="mix-values"><span className="blue"><span key={mode} className={valueStyle}>{mode === 'share' ? fmt(share) + '%' : fmt(large, digits) + ' ' + unit}</span></span><span className="rust"><span key={mode} className={valueStyle}>{mode === 'share' ? fmt(100 - share) + '%' : fmt(small, digits) + ' ' + unit}</span></span></div>
            <svg viewBox="0 0 1000 32" preserveAspectRatio="none" aria-hidden="true" className="mix-rail">
              <rect className="mix-base" width="1000" height="32"/>
              <g data-grow=""><rect className="fill-blue" width={share * 10} height="32"/><rect className="fill-rust" x={share * 10} width={(100 - share) * 10} height="32"/></g>
              <path d="M250 0v32m250-32v32m250-32v32" stroke="white" strokeOpacity=".48" strokeWidth="2"/>
            </svg>
          </div>
        </div>
      })}
      <div className="mix-axis" aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>
    </figure>
    <SourceNote>大型口径为 5000 人以上营业性演出。中小型为报告所列 5000 人以下现场音乐演出。两类合计用于本页比较。<a href="#notes">查看出处</a></SourceNote>
  </Chapter>
}

const budgets = [1, 2, 10] as const
const budgetCycle = [...budgets, budgets[0]] as const
const attendanceTicks = [0, 100, 200, 300, 400]
function Efficiency({ motionOff }: { motionOff: boolean }) {
  const { value: budget, select, step, manual, triggerRef, armed } = useVisibleCycle(budgetCycle, motionOff)
  const per = [market.large.attendance / market.large.revenue, market.small.attendance / market.small.revenue]
  return <Chapter index={2} label="换算 / ATTENDANCE" tone="warm">
    <Heading index={2} note="把两类演出的票房统一换算成同样金额，中小型演出每万元票房对应的观演人次约为大型演出的 2.9 倍。">同样的票房，<br/>对应多少人次<span className="dot">？</span></Heading>
    <div className="eff-layout">
      <div className="eff-callout"><span>中小型 ÷ 大型</span><strong>2.9<i>×</i></strong><span>观演人次之比</span></div>
      <figure className="density-chart" aria-label="固定票房对应的平均观演人次">
        <div className="chart-head" ref={triggerRef}>
          <span>换算票房金额</span>
          <div className="switch chart-cycle" aria-label="选择金额" role="group">
            {budgets.map(n => <button key={n} aria-pressed={budget === n} onClick={() => select(n)}>{n} 万</button>)}
            {armed && <span className="chart-cycle-clock" key={step} aria-hidden="true"/>}
          </div>
        </div>
        {per.map((v, i) => <div className={'density-row ' + (i ? 'rust' : 'blue')} key={i} tabIndex={0}>
          <div><b>{i ? '中小型' : '大型'}</b><strong><span key={budget} className={manual || step > 0 ? 'chart-value-updated' : undefined}>{fmt(v * budget)}</span> <small>人次</small></strong></div>
          <svg viewBox="0 0 480 38" preserveAspectRatio="none" aria-hidden="true">
            <defs><pattern id={'density-' + i} width="12" height="38" patternUnits="userSpaceOnUse"><path d="M2 0v38" stroke="currentColor" strokeWidth="3.8"/></pattern></defs>
            <path d="M0 37H480" stroke="currentColor" strokeOpacity=".3"/>
            <rect data-grow="" className="density-mark" width={v * budget / 400 * 480} height="38" style={{ width: (v * budget / 400 * 480) + 'px' }} fill={'url(#density-' + i + ')'} />
          </svg>
        </div>)}
        <div className="density-axis" aria-hidden="true">{attendanceTicks.map(n => <span key={n}>{n}</span>)}</div>
        <p className="sr-only" aria-live={manual ? 'polite' : 'off'}>{budget}万元票房对应大型{fmt(per[0] * budget)}人次，中小型{fmt(per[1] * budget)}人次。</p>
      </figure>
    </div>
    <SourceNote>计算式为观演人次 ÷ 票房（元）× 所选金额（元）。横轴固定为 0–400 人次，刻线长度随所选金额变化。</SourceNote>
  </Chapter>
}

function Prices() {
  const labels = ['大型演出 · 人均票价', '中小型演出 · 人均票价', 'Livehouse 样本 · 最低票档中位数']
  return <Chapter index={3} label="票面 / TICKET PRICE">
    <Heading index={3} note="票房除以观演人次，2025 年大型演出约为 748 元，中小型约为 261 元。在售样本中，最低票档的中位数为 100 元。">三种票面，<br/>两种统计口径<span className="dot">。</span></Heading>
    <figure className="price-figure" aria-label="大型与中小型演出的人均票价，以及 Livehouse 样本最低票档中位数">
      <div className="price-guide"><span>面额比例 / 元</span><span>¥ 0</span><span>¥ 750</span></div>
      {ticketPrices.map((price, i) => <div className={`price-row tone-${i}`} key={price} tabIndex={0}>
        <div className="price-name">{labels[i]}</div>
        <div className="price-meter">
          <div className="price-fill" style={prop('--value', (price / 750 * 100) + '%')} data-grow="" aria-hidden="true"/>
          <span className="price-amount"><small>¥</small>{price}</span>
        </div>
      </div>)}
      <figcaption><b>约 2.9 倍</b> <span>前两项人均票价之比。100 元一项采用在售样本，表示所见票档的入场门槛。</span></figcaption>
    </figure>
    <SourceNote>人均票价为公开票房 ÷ 观演人次并取整。样本的 100 元来自原作业汇总，缺少逐场票档明细。</SourceNote>
  </Chapter>
}

function Scale() {
  const largeAvg = market.large.attendance / market.large.events
  const smallAvg = market.small.attendance / market.small.events
  return <Chapter index={4} label="空间 / SCALE" tone="warm">
    <Heading index={4} note="以公开票房、人次和四舍五入的场次估算场均值。每场的量级，决定了两类演出完全不同的现场尺度。">一场，<br/>可以有多大<span className="dot">？</span></Heading>
    <figure className="scale-contact" aria-label="大型与中小型演出的照片及场均规模">
      <div className="scale-photo a"><img src={arena} width={1400} height={708} loading="lazy" alt="红色舞台灯照亮大型露天场馆和环绕看台"/><span>A / 看台</span></div>
      <div className="scale-photo b"><img src={livehouse} width={1400} height={788} loading="lazy" alt="紫色灯光下，小型舞台上的乐队与近处观众"/><span>B / 舞台前</span></div>
    </figure>
    <div className="scale-ledger">
      <div className="blue"><span>大型营业性演出</span><strong>约 {fmt(largeAvg / 1e4, 2)} <small>万人次 / 场</small></strong><p>约 {fmt(market.large.revenue / market.large.events, 0)} 万元 / 场 · 全年约 0.30 万场</p></div>
      <div className="rust"><span>中小型现场音乐演出</span><strong>约 {fmt(smallAvg, 0)} <small>人次 / 场</small></strong><p>约 {fmt(market.small.revenue / market.small.events, 2)} 万元 / 场 · 全年约 4.41 万场</p></div>
    </div>
    <SourceNote>场均值依据公开合计值估算。照片为原作业示意素材。</SourceNote>
  </Chapter>
}

function Time() {
  const series = annual.map(a => [a.year, Number(pct(a.revenue, a.nationalRevenue).slice(0, -1))] as const)
  return <Chapter index={5} label="趋势 / TIMELINE">
    <Heading index={5} note="把分母换成全国营业性演出票房总额，大型演出的份额在 2025 年全年达到 52.6%，在 2026 年上半年为 56.3%。">把镜头拉到<br/>全国票房大盘<span className="dot">。</span></Heading>
    <figure className="beam-figure" aria-label="大型营业性演出票房占全国营业性演出票房比例">
      <div className="chart-head"><span>大型营业性演出 / 全国营业性演出票房</span><span className="legend-direct">单位 %</span></div>
      <div className="beams">
        <div className="beam-axis" aria-hidden="true"><span>60</span><span>40</span><span>20</span><span>0</span></div>
        <div className="beam-grid" aria-hidden="true"/>
        <div className="beam-cells">
          {series.map(([year, val], i) => <div className={'beam-col beam-' + i} key={year} tabIndex={0} aria-label={year + '，' + val + '%'}>
            <div className="beam-mark" style={prop('--value', (val / 60 * 100) + '%')}>
              <svg data-rise="" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><path d="M0 100 26 0h48l26 100z" fill="currentColor" fillOpacity=".16"/><path d="M18 100 34 0h32l16 100z" fill="currentColor" fillOpacity=".40"/><path d="M39 100 46 0h8l7 100z" fill="currentColor"/><path d="M24 0h52" stroke="currentColor" strokeWidth="1"/></svg>
              <b>{val}<small>%</small></b>
            </div><span>{year === '2026 上半年' ? <><i>2026</i>{' '}<wbr/><i>上半年</i></> : year}</span>
          </div>)}
        </div>
      </div>
    </figure>
    <SourceNote>图中 2023–2025 为全年，虚线区为 2026 年上半年。半年与全年覆盖时段不同，不用于同比。原作业的 2019 年分子未能核到可比口径，未纳入序列。</SourceNote>
  </Chapter>
}

function Crowd() {
  const per = (a: typeof annual[number]) => a.revenue / a.attendance * 10000
  const vals = annual.map(a => [a.year, Math.round(per(a))] as const)
  const growth = [['观演人次', 18.81], ['票房', 9.49], ['人均票价', percent(per(annual[2]), per(annual[1])) - 100]] as const
  const points = vals.map(([, n], i) => [i * 100 / 3, 100 - (n - 600) / 250 * 100])
  const annualPath = 'M' + points.slice(0, 3).map(([x, y]) => x + ',' + y).join(' L')
  return <Chapter index={6} label="变动 / AUDIENCE" tone="warm">
    <Heading index={6} note="2025 年大型演出的观演人次和票房都在增长，人次增长得更快，摊到每人次的票房下降。下面两图分别展示价格和同比。">人次涨得<br/>比票房快<span className="dot">。</span></Heading>
    <div className="counterpoint">
      <figure className="price-trend" aria-label={'大型营业性演出人均票价，' + vals.map(([year, value]) => year + ' ' + value + ' 元').join('，')}>
        <div className="chart-head"><span>人均票价 / 元</span><span>大型营业性演出</span></div>
        <div className="trend-plot">
          <div className="trend-axis" aria-hidden="true"><span>850</span><span>725</span><span>600</span></div>
          <div className="trend-line">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs><clipPath id="trend-trace-window"><rect data-trace="" x="-4" y="-7" width="0" height="114"/></clipPath></defs>
              <path d={annualPath} className="trend-path trend-base" vectorEffect="non-scaling-stroke"/>
              <path d={'M' + points.slice(2).map(([x,y]) => x+','+y).join(' L')} className="trend-path dash-line" vectorEffect="non-scaling-stroke"/>
              <path d={annualPath} className="trend-path trend-draw" clipPath="url(#trend-trace-window)" vectorEffect="non-scaling-stroke"/>
            </svg>
            {points.map(([x,y], i) => <span key={i} className="trend-point" tabIndex={0} style={{ left: x+'%', top: y+'%' }}><b>{vals[i][1]}</b><i/><span className="sr-only"> 元，{vals[i][0]}</span></span>)}
            <div className="trend-years">{vals.map(([year]) => <span key={year}>{year}</span>)}</div>
          </div>
        </div>
      </figure>
      <figure className="growth" aria-label="2025 年相对 2024 年的同比变化">
        <div className="chart-head"><span>2025 年同比 / %</span><span>以 0 为中线</span></div>
        {growth.map(([name, val]) => <div className="growth-row" key={name} tabIndex={0}>
          <div><b>{name}</b><strong>{val > 0 ? '+' : '−'}{fmt(Math.abs(val), 2)}%</strong></div>
          <svg aria-hidden="true" viewBox="0 0 200 20" preserveAspectRatio="none"><line x1="0" x2="200" y1="10" y2="10"/><line x1="100" x2="100" y1="0" y2="20" className="zero"/><rect data-diverge="" x={val < 0 ? 100 + val * 5 : 100} y="3" width={Math.abs(val * 5)} height="14" className={val < 0 ? 'fill-neutral' : 'fill-blue'}/></svg>
        </div>)}
        <div className="growth-axis" aria-hidden="true"><span>−20%</span><span>0%</span><span>+20%</span></div>
      </figure>
    </div>
    <SourceNote>同比仅比较 2025 与 2024 全年。人均票价同比由未取整的票房及人次增长率推算。两个指标同时变化，无法据此判断票价变化的因果影响。</SourceNote>
  </Chapter>
}

function Week() {
  const [day, setDay] = useState<number | null>(null)
  const count = day === null ? lateWeek : weekday[day][1]
  const recordMax = Math.max(...weekday.map(([, n]) => n))
  const inner = 74
  const outer = 136
  const ring = (n: number) => inner + n / recordMax * (outer - inner)
  const sliceAngle = (i: number) => i * Math.PI * 2 / weekday.length - Math.PI / 2
  const point = (angle: number, radius: number) => [200 + Math.cos(angle) * radius, 200 + Math.sin(angle) * radius] as const
  return <Chapter index={7} label="节奏 / WEEKLY RHYTHM">
    <Heading index={7} note="在 480 场留存的 Livehouse 在售样本里，周四至周日合计 461 场。周六是最密集的一天。">一周的演出，<br/>集中在四天<span className="dot">。</span></Heading>
    <div className="record-layout">
      <figure className="week-record" aria-label="唱片图，七天场次从周一开始顺时针排列">
        <div className="chart-head"><span>唱片上的七天</span><span>内圈 0 · 外圈 {recordMax} 场</span></div>
        <div className="vinyl" aria-hidden="true">
          <svg viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="196" className="week-disc"/>
            <g className="vinyl-marks">
              {Array.from({ length: 28 }, (_, i) => <circle key={i} cx="200" cy="200" r={76 + i * 4.1} className="week-groove"/>)}
              <path d="M 54,115 A 168,168 0 0 1 134,44 M 346,285 A 168,168 0 0 1 266,356" className="week-reflection"/>
            </g>
            {[0, 50, 100, 150, recordMax].map(n => <circle key={n} cx="200" cy="200" r={ring(n)} className="week-ring"/>)}
            {weekday.map(([label, n], i) => {
              const angle = sliceAngle(i)
              const [x1, y1] = point(angle, inner)
              const [x2, y2] = point(angle, ring(n))
              const [xEnd, yEnd] = point(angle, outer)
              const [labelX, labelY] = point(angle, 162)
              const current = day === i
              const className = 'week-track' + (i >= 3 ? ' week-track-late' : '') + (current ? ' week-track-selected' : day === null ? '' : ' week-track-muted')
              return <g key={label} className={className}>
                <line x1={x1} y1={y1} x2={xEnd} y2={yEnd} className="week-slot"/>
                <line x1={x1} y1={y1} x2={x2} y2={y2} className="week-bar"/>
                <circle cx={x2} cy={y2} r="2" className="week-pin"/>
                {current && <rect x={labelX - 25} y={labelY - 23} width="50" height="46" rx="7" className="week-cue"/>}
                <text x={labelX} y={labelY - 3} className="week-track-day">{label}</text>
                <text x={labelX} y={labelY + 17} className="week-track-value">{n}</text>
              </g>
            })}
            <circle cx="200" cy="200" r="60" className="week-record-label"/>
            <circle cx="200" cy="200" r="52" className="week-record-label-ring"/>
          </svg>
          <div className="vinyl-text"><b>{day === null ? fmt(lateWeek / weekTotal * 100, 0) + '%' : count}</b><span>{day === null ? '周四至周日' : weekday[day][0] + ' / 场'}</span></div>
        </div>
        <figcaption className="week-key"><span>从周一顺时针读，刻槽越长，演出场次越多。</span><span><i aria-hidden="true"/>暖色为周四至周日</span></figcaption>
      </figure>
      <figure className="week-list" aria-label="按星期分组的在售演出场次">
        <div className="chart-head"><span>按星期查看 / 场</span><button className="text-control" aria-pressed={day === null} onClick={() => setDay(null)}>看四天合计 <span aria-hidden="true">↗</span></button></div>
        {weekday.map(([label, n], i) => <button key={label} className={'day-row ' + (i >= 3 ? 'day-late' : '')} aria-pressed={day === i} onClick={() => setDay(day === i ? null : i)}>
          <span>{label}</span><svg aria-hidden="true" viewBox="0 0 100 8" preserveAspectRatio="none"><rect className="guide" width="100" height="8"/><rect data-grow="" width={n / recordMax * 100} height="8"/></svg><b>{n}</b>
        </button>)}
        <figcaption aria-live="polite">{day === null ? '周四至周日' : weekday[day][0]} · {count} / {weekTotal} 场 · {pct(count, weekTotal)}</figcaption>
      </figure>
    </div>
    <Sample>在售范围不含当时未开票及售罄的演出，统计只描述这批样本。</Sample>
  </Chapter>
}

function Cities() {
  const topFive = cities.slice(0, 5).reduce((sum, [,n]) => sum + n, 0)
  const [activeCity, setActiveCity] = useState(0)
  const [name, n] = cities[activeCity]
  return <Chapter index={8} label="分布 / CITY SIGNALS" tone="warm">
    <Heading index={8} note="这批样本覆盖 38 个城市、78 个场馆。广州记录 101 场；广州、北京、郑州、武汉和长沙合计 242 场。">小场地的<br/>城市分布<span className="dot">。</span></Heading>
    <div className="city-layout">
      <div className="city-readout" aria-live="polite"><span>当前城市 / {name}</span><strong>{n}<small>场</small></strong><span>占全部样本 {pct(n, weekTotal)}</span><p>前五城合计 <b>{pct(topFive, weekTotal)}</b></p><Bars count={38}/></div>
      <figure className="city-list" aria-label="原作业样本中场次最多的十个城市">
        <div className="chart-head"><span>样本场次 / 前十城</span><span>单位 场</span></div>
        {cities.map(([city, total], i) => <button className="city-row" key={city} onClick={() => setActiveCity(i)} aria-pressed={i === activeCity}>
          <small>{String(i + 1).padStart(2, '0')}</small><span>{city}</span><svg aria-hidden="true" viewBox="0 0 100 8" preserveAspectRatio="none"><rect className="guide" width="100" height="8"/><rect data-grow="" width={total / 101 * 100} height="8"/></svg><b>{total}</b>
        </button>)}
      </figure>
    </div>
    <Sample>城市排行按样本场次。并列城市按原作业顺序列出。</Sample>
  </Chapter>
}

function Nanjing() {
  const total = spaces.reduce((sum, [,n]) => sum+n,0)
  return <Chapter index={9} label="近景 / 1701 MUSIC PARK">
    <Heading index={9} note="把视线缩到南京 1701 Music Park。原作业记录的 44 场已开票演出，分布在园区的四个空间。">一个园区，<br/>四个舞台<span className="dot">。</span></Heading>
    <div className="park-layout">
      <figure className="park-photo"><img src={nanjing} width={1400} height={788} loading="lazy" alt="数字屏和红色舞台灯映照观众剪影"/><figcaption>FIG. 09 / 南京 1701 · 原作业配图</figcaption></figure>
      <figure className="park-chart" aria-label="南京 1701 四个演出空间的样本场次">
        <div className="chart-head"><span>已开票分布 / {total} 场</span><span>柱高 = 场次</span></div>
        <div className="park-columns">{spaces.map(([name,n], i) => <div className="park-col" key={name} tabIndex={0}>
          <div className="park-house" style={prop('--value', n / 21 * 100 + '%')}><svg viewBox="0 0 100 100" preserveAspectRatio="none" data-rise="" aria-hidden="true"><path d={'M0 100V' + (i === 0 ? '13L48 1l52 12' : i === 1 ? '4h100' : i === 2 ? '18L50 0l50 18' : '5h100') + 'V100z'} fill="currentColor" opacity=".19"/><path d="M8 100V35h84v65M18 100V52h64v48M39 100V69h22v31" stroke="currentColor" strokeWidth="1.8" fill="none" vectorEffect="non-scaling-stroke"/></svg><strong>{n}</strong></div>
          <span>{name}</span>
        </div>)}</div>
      </figure>
    </div>
    <div className="park-receipt"><div><strong>¥128.7</strong><span>平均最低票档</span></div><div><strong>¥108</strong><span>最低票档中位数</span></div><div><strong>77%</strong><span>周四至周日</span></div></div>
    <SourceNote>南京 1701 数据为原作业单园区汇总。柱高按场次绘制，轮廓为示意。原稿未提供可复查的逐场清单。</SourceNote>
  </Chapter>
}

function Notes() {
  return <Chapter index={10} label="散场 / END NOTES" tone="warm">
    <div className="end-lead">
      <Heading index={10} note="沿着同一张票看过去，大型演出集中单场的人次和票房；中小型演出提供了更多场次。从全国大盘回到一周的在售日历，现场音乐呈现出两种不同的节奏。">走出场馆，<br/>再看这张票<span className="dot">。</span></Heading>
      <div className="end-photo"><img src={livehouse} width={1400} height={788} loading="lazy" alt="小型舞台前的观众剪影"/><Bars count={30}/><span>END OF SHOW / 10</span></div>
    </div>
    <div className="methods">
      <div><h3>数据从哪里来</h3><ol>{sources.map(s => <li key={s.url}><span>{s.label}</span><a href={s.url} target="_blank" rel="noreferrer">{s.name} <span aria-hidden="true">↗</span></a><small>{s.date}</small></li>)}</ol></div>
      <div className="method-side">
        <h3>怎样读这些数</h3>
        <details open><summary>全国统计与两类合计</summary><p>全国营业性演出大盘采用行业协会公布的口径，2025 年为 616.55 亿元。结构图按两类演出各自合计换算。大型演出全年约 0.30 万场，中小型约 4.41 万场，采用公开报告值。观演人次包含同一观众多次入场。</p></details>
        <details><summary>在售快照与单园区</summary><p>480 场、城市排行、各日分布和南京 1701 汇总沿用原作业。留存日期为 2026 年 12 月 7 日，未提供逐条页面与抽样框，无法独立还原。图中百分率按留存汇总计算。原稿的前五城占比更正为 242 ÷ 480 = 50.4%。</p></details>
        <details><summary>照片与字体许可</summary><p>照片沿用原作业内嵌素材。原作者集体标注 Unsplash、Pexels 和新浪娱乐，单张作者、原始链接与授权未注明。</p><pre className="font-terms" lang="en" tabIndex={0} aria-label="HarmonyOS Sans 完整许可">{fontTerms}</pre></details>
        <p className="font-credit">本网站使用 HarmonyOS Sans。<a href="https://developer.huawei.com/consumer/cn/design/resource/" target="_blank" rel="noreferrer">华为官方字体 ↗</a></p>
      </div>
    </div>
  </Chapter>
}

const HeroPage = memo(Hero)
const pages = [memo(Distribution), memo(Efficiency), memo(Prices), memo(Scale), memo(Time), memo(Crowd), memo(Week), memo(Cities), memo(Nanjing), memo(Notes)]

export function App() {
  const [active, setActive] = useState(0)
  const [pastHero, setPastHero] = useState(false)
  const [motionOff, setMotionOff] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [prefersReduced, setPrefersReduced] = useState(motionOff)
  const [pagingOn, setPagingOn] = useState(true)
  const [splashOpen, setSplashOpen] = useState(splashIsOpen)
  const app = useRef<HTMLDivElement>(null)
  const drawer = useRef<HTMLDialogElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const menuList = useRef<HTMLElement>(null)
  const ribbon = useRef<HTMLDivElement>(null)
  const layout = useRef<ReadingGeometry | null>(null)
  const motion = useRef(motionOff)
  const heroPlayed = useRef(false)
  const chapterPaging = pagingOn && !motionOff
  useChapterPaging(app, layout, !motionOff && !splashOpen, chapterPaging)
  useEffect(() => { motion.current = motionOff }, [motionOff])
  useEffect(() => {
    const finished = () => setSplashOpen(false)
    window.addEventListener('ticket:revealed', finished)
    if (app.current) void prepareOpening(app.current)
    return () => window.removeEventListener('ticket:revealed', finished)
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setMotionOff(media.matches)
      setPrefersReduced(media.matches)
      if (media.matches) releaseTicket()
    }
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    const strip = ribbon.current
    const item = strip?.children[active]
    if (!strip || !item || !window.matchMedia('(max-width: 650px)').matches) return
    const stripRect = strip.getBoundingClientRect(), itemRect = item.getBoundingClientRect()
    strip.scrollTo({ left: strip.scrollLeft + itemRect.left - stripRect.left - (stripRect.width - itemRect.width) / 2, behavior: motionOff ? 'instant' : 'smooth' })
  }, [active, motionOff])
  useEffect(() => {
    const root = app.current
    if (!root) return
    let requested = false, dirty = true, frame = 0, chapter = -1, afterHero = false, lift = -1
    const update = () => {
      requested = false
      if (dirty || !layout.current) { layout.current = measureReading(root); dirty = false }
      const { stops, max, height, mastBottom, footerTop } = layout.current
      const y = window.scrollY
      let index = 0
      const threshold = y + Math.min(height * .40, 400)
      for (let i = 1; i < stops.length && stops[i].top <= threshold; i++) index = i
      if (max - y < 8) index = 10
      if (index !== chapter) { chapter = index; setActive(index) }
      const passed = (stops[0]?.bottom ?? Infinity) - y <= mastBottom + 1
      if (passed !== afterHero) { afterHero = passed; setPastHero(passed) }
      const vv = window.visualViewport
      const viewportBottom = y + (vv ? vv.offsetTop + vv.height : height)
      const nextLift = Math.max(0, Math.ceil(viewportBottom - footerTop))
      if (nextLift !== lift) {
        lift = nextLift
        root.style.setProperty('--dock-lift', lift + 'px')
      }
      if (progress.current) progress.current.style.transform = 'scaleX(' + Math.min(1, Math.max(0, y / Math.max(1, max))) + ')'
    }
    const schedule = () => { if (!requested) { requested = true; frame = requestAnimationFrame(update) } }
    const invalidate = () => { dirty = true; schedule() }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', invalidate)
    const visualViewport = window.visualViewport
    visualViewport?.addEventListener('resize', invalidate)
    visualViewport?.addEventListener('scroll', schedule)
    document.fonts.addEventListener('loadingdone', invalidate)
    const observer = new ResizeObserver(invalidate)
    observer.observe(root)
    root.querySelectorAll('main section, .mast, .footer').forEach(el => observer.observe(el))
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', invalidate)
      visualViewport?.removeEventListener('resize', invalidate)
      visualViewport?.removeEventListener('scroll', schedule)
      document.fonts.removeEventListener('loadingdone', invalidate)
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  useEffect(() => {
    if (!app.current || motionOff || splashOpen || heroPlayed.current || (window.location.hash && window.location.hash !== '#opening')) return
    heroPlayed.current = true
    const short = window.matchMedia('(max-width: 720px)').matches
    const ctx = gsap.context(() => {
      gsap.from('.title-row > span', { y: short ? 30 : 72, opacity: .30, stagger: .075, duration: short ? .54 : .78, ease: 'power3.out' })
      gsap.fromTo('.poster-window', { '--tear': short ? '12%' : '20%' }, { '--tear': '0%', duration: short ? .62 : .95, ease: 'power3.out' })
    }, app.current)
    return () => ctx.revert()
  }, [motionOff, splashOpen])
  useEffect(() => {
    if (!app.current || motionOff) return
    const scope = app.current
    const short = window.matchMedia('(max-width: 720px)').matches
    const contexts: gsap.Context[] = []
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target: section } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(section)
        contexts.push(gsap.context(() => {
          const along = section.querySelectorAll('[data-grow]')
          const rise = section.querySelectorAll('[data-rise]')
          const diverge = section.querySelectorAll('[data-diverge]')
          const trace = section.querySelectorAll('[data-trace]')
          if (along.length) gsap.from(along, { scaleX: .12, transformOrigin: 'left center', duration: .78, stagger: .044, ease: 'power3.out', scrollTrigger: { trigger: along[0].closest('figure') || section, start: 'top 88%', once: true } })
          if (rise.length) gsap.from(rise, { scaleY: .10, transformOrigin: 'center bottom', duration: .72, stagger: .095, ease: 'power3.out', scrollTrigger: { trigger: rise[0].closest('figure') || section, start: 'top 88%', once: true } })
          if (diverge.length) gsap.from(diverge, { scaleX: 0, transformOrigin: (i) => i === 2 ? 'right center' : 'left center', duration: .70, stagger: .09, scrollTrigger: { trigger: diverge[0].closest('figure') || section, start: 'top 88%', once: true } })
          if (trace.length) gsap.to(trace, { attr: { width: 73 }, duration: .82, ease: 'power2.out', scrollTrigger: { trigger: trace[0].closest('figure') || section, start: 'top 88%', once: true } })
          if (!short && section.id === 'week') gsap.from('.vinyl-marks', { rotate: -23, transformOrigin: 'center', ease: 'power2.out', duration: .85, scrollTrigger: { trigger: '.vinyl', start: 'top 85%', once: true } })
        }, section))
      }
    }, { rootMargin: '72% 0px' })
    scope.querySelectorAll('.chapter').forEach(section => observer.observe(section))
    if (!short) contexts.push(gsap.context(() => {
      gsap.to('.poster-window img', { yPercent: 3, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '.poster', start: 'top top+=73', end: 'bottom top+=73', scrub: .32 } })
    }, scope))
    return () => { observer.disconnect(); contexts.forEach(context => context.revert()) }
  }, [motionOff])

  useEffect(() => {
    let ticket: gsap.core.Tween | undefined
    const move = (event?: HashChangeEvent) => {
      const hash = window.location.hash.slice(1)
      const el = chapters.some(([id]) => id === hash) ? document.getElementById(hash) : null
      if (!el) return
      el.focus({ preventScroll: true })
      ticket?.scrollTrigger?.kill()
      ticket?.kill()
      const stamp = el.querySelector('.chapter-register')
      if (event && stamp && !motion.current) {
        ticket = gsap.fromTo(stamp, { '--check': 0 }, {
          '--check': 1, ease: 'power2.inOut', duration: .74,
          scrollTrigger: { trigger: stamp, start: 'top 79%', end: 'bottom 10%', once: true },
        })
      }
    }
    const initial = window.location.hash.slice(1)
    if (initial && chapters.some(([id]) => id === initial)) {
      requestAnimationFrame(() => { document.getElementById(initial)?.scrollIntoView({ behavior: 'instant' }); move() })
    }
    window.addEventListener('hashchange', move)
    return () => {
      window.removeEventListener('hashchange', move)
      ticket?.scrollTrigger?.kill()
      ticket?.kill()
    }
  }, [])
  return <div ref={app} className={'site ' + (motionOff ? 'motion-off' : '')}>
    <a className="skip" href="#distribution">跳到数据正文</a>
    <header className="mast">
      <div className="mast-inner">
        <a href="#opening" className="brand" aria-label="票根以外，回到开场"><Logo/><span>票根以外<small>BEYOND THE TICKET</small></span></a>
        <div className="mast-edition"><i aria-hidden="true"/><b>从看台到舞台前</b><i aria-hidden="true"/></div>
        <div className="mast-controls">
          <button className="motion-toggle" disabled={prefersReduced} aria-pressed={motionOff} onClick={() => setMotionOff(x => !x)}><span className={motionOff ? 'off' : ''}/> <span>{motionOff ? '动效关' : '动效开'}</span></button>
          <button ref={menu} className="toc-button" aria-controls="toc" aria-haspopup="dialog" onClick={() => { drawer.current?.showModal(); menuList.current?.querySelector<HTMLElement>('[aria-current="location"]')?.focus() }}><i aria-hidden="true"/>目录</button>
        </div>
      </div>
      <div className="reading-track" aria-hidden="true"><div ref={progress}/></div>
    </header>
    <dialog id="toc" ref={drawer} className="toc" aria-labelledby="toc-title" onClick={e => { if (e.target === e.currentTarget) drawer.current?.close() }} onClose={() => menu.current?.focus({ preventScroll: true })}>
      <div className="toc-inner"><div className="toc-head"><div><small>INDEX / VOL. 01</small><h2 id="toc-title">检票口</h2></div><button onClick={() => drawer.current?.close()} aria-label="关闭目录">×</button></div>
        <div className="toc-settings">
          <button type="button" role="switch" aria-checked={chapterPaging} aria-label="按章翻页" disabled={motionOff} onClick={() => setPagingOn(v => !v)}><i aria-hidden="true"/>{chapterPaging ? '按章翻页' : '自由滚动'}</button>
        </div>
        <nav aria-label="章节目录" ref={menuList}>{chapters.map(([id, label, title], i) => <a key={id} href={'#' + id} aria-current={active === i ? 'location' : undefined} onClick={() => { drawer.current?.close(); requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true })) }}><span>{String(i).padStart(2, '0')}</span><b>{label}</b><span>{title}</span><Arrow/></a>)}</nav>
      </div>
    </dialog>
    <main>
      <HeroPage motionOff={motionOff}/>
      <nav className={'chapter-ribbon ' + (active > 0 ? 'ribbon-on' : '')} aria-label="阅读进度与章节导航">
        <span className="ribbon-title">章节 <b>{String(active).padStart(2, '0')}</b> / 10</span>
        <div ref={ribbon} className="ribbon-scroll">{chapters.map(([id, label], i) => <a key={id} href={'#' + id} aria-current={active === i ? 'location' : undefined}><span>{String(i).padStart(2, '0')}</span>{label}</a>)}</div>
      </nav>
      {active > 0 && <nav className="edge-index" aria-label="快速跳转章节"><span>{String(active).padStart(2, '0')}</span>{chapters.map(([id, label], i) => <a key={id} href={'#' + id} aria-current={active === i ? 'location' : undefined} aria-label={label}><i/><b>{label}</b></a>)}</nav>}
      {pages.map((Page, index) => <div className="chapter-spread" key={chapters[index + 1][0]}>
        <ChapterSeam index={index} motionOff={motionOff}/>
        <Page motionOff={motionOff}/>
      </div>)}
    </main>
    <footer className="footer"><span><Logo/> 票根以外</span><span>现场音乐数据可视化</span></footer>
    {pastHero && <aside className="return-dock" aria-label="浮动导航"><a href="#opening" aria-label="回到开场"><span className="dock-label">回到开场</span><span className="dock-icon"><Arrow direction="up"/></span></a></aside>}
  </div>
}
