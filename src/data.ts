export const chapters = [
  ['opening', '开场', '一张票，两种现场'],
  ['distribution', '份额', '钱、场、人'],
  ['efficiency', '人次', '每万元票房'],
  ['prices', '票价', '三种票面'],
  ['scale', '规模', '一场有多大'],
  ['time', '时间', '大盘里的份额'],
  ['crowd', '人潮', '票价与人次'],
  ['week', '星期', '演出都在哪几天'],
  ['cities', '城市', '样本场次排行'],
  ['nanjing', '园区', '南京 1701'],
  ['notes', '散场', '结论与出处'],
] as const

export const market = {
  large: { name: '大型营业性演出', revenue: 324.48, events: 0.30, attendance: 4338.58 },
  small: { name: '中小型现场音乐演出', revenue: 23.15, events: 4.41, attendance: 886.73 },
  nationalRevenue: 616.55,
}

export const percent = (a: number, b: number) => a / b * 100
export const marketRows = [
  { name: '票房', unit: '亿元', large: market.large.revenue, small: market.small.revenue, digits: 2 },
  { name: '场次', unit: '万场', large: market.large.events, small: market.small.events, digits: 2 },
  { name: '观演人次', unit: '万人次', large: market.large.attendance, small: market.small.attendance, digits: 2 },
]
export const ticketPrices = [748, 261, 100] as const
export const annual = [
  { year: '2023', revenue: 177.96, attendance: 2789.41, nationalRevenue: 502.32 },
  { year: '2024', revenue: 296.36, attendance: 3651.82, nationalRevenue: 579.54 },
  { year: '2025', revenue: market.large.revenue, attendance: market.large.attendance, nationalRevenue: market.nationalRevenue },
  { year: '2026 上半年', revenue: 171.11, attendance: 2328.28, nationalRevenue: 304.08 },
] as const
export const weekday = [
  ['周一', 2], ['周二', 6], ['周三', 11], ['周四', 88], ['周五', 128], ['周六', 175], ['周日', 70],
] as const
export const weekTotal = weekday.reduce((sum, [, n]) => sum + n, 0)
export const lateWeek = weekday.slice(3).reduce((sum, [, n]) => sum + n, 0)
export const cities = [
  ['广州', 101], ['北京', 48], ['郑州', 32], ['武汉', 32], ['长沙', 29],
  ['深圳', 22], ['上海', 19], ['南昌', 19], ['石家庄', 15], ['无锡', 14],
] as const
export const spaces = [['主舞台', 21], ['Livehouse Max', 10], ['文化客厅', 10], ['蛋吧', 3]] as const

export const sources = [
  { label: '联合报告 · 2025 年现场音乐', name: '中国演出行业协会 × 灯塔专业版，《格局升维，生态延展——2025 现场音乐演出市场分析报告》', url: 'https://www.fxbaogao.com/detail/5380530', date: '2026 年 4 月发布 · 市场概览第 2 页 · 公开报告镜像' },
  { label: '协会统计 · 2025 年全年', name: '杨凌示范区文化和旅游体育局转载，中国演出行业协会发布的 2025 年全国演出市场简报', url: 'https://wltyj.yangling.gov.cn/dtyw/mtkwl/2011972027096596481.html', date: '全国营业性演出及大型演出的票房、场次、人次' },
  { label: '媒体报道 · 2025 年中小型', name: '中国新闻网，2025 年全国大型演唱会票房达 295.58 亿元，同比增长 13.7%', url: 'https://www.chinanews.com.cn/cj/2026/04-23/10609457.shtml', date: '2026 年 4 月 23 日 · 报道引述同一联合报告' },
  { label: '行业统计 · 2026 年上半年', name: '央广网，中国演出行业协会发布上半年演出市场数据', url: 'https://travel.cnr.cn/dj/20260727/t20260727_527732109.shtml', date: '全国营业性演出与大型演出的半年统计' },
  { label: '市场大盘 · 2023–2024 年', name: '中国演出行业协会，2023 年全国演出市场发展简报', url: 'https://www.artsc.gov.cn/portal/article/index/id/12075.html', date: '2023 年全国营业性演出票房分母' },
  { label: '市场大盘 · 2024 年', name: '杭州网转载中国演出行业协会 2024 年全国演出市场简报', url: 'https://news.hangzhou.com.cn/jjxw/content/2025-01/18/content_8844093.htm', date: '2024 年全国营业性演出票房分母' },
]
