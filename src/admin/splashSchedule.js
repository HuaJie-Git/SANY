export const modes = { day: '指定日期', range: '日期区间', permanent: '永久有效' }
const rank = { day: 3, range: 2, permanent: 1 }
const regions = ad => ad.targetRegions ?? [ad.targetRegion]
const globalScope = ad => regions(ad).includes('ALL')
const published = ad => Date.parse(ad.publishedAt || ad.createdAt) || 0
const start = ad => ad.schedule === 'permanent' ? -Infinity : Date.parse(ad.start)
const end = ad => ad.schedule === 'permanent' ? Infinity : Date.parse(ad.end)
const live = ad => !ad.manualOffline && ['展示中', '待开始'].includes(ad.status)

export function dayRange(day) {
  if (!day) return { start: '', end: '' }
  // 只做日历加法，起止均由用户设备按当地零点解析。
  const next = new Date(day + 'T00:00Z')
  next.setUTCDate(next.getUTCDate() + 1)
  return { start: day + 'T00:00', end: next.toISOString().slice(0, 16) }
}

export function effectiveTime(ad) {
  return ad.status === '草稿' ? 0 : Math.max(start(ad) || 0, published(ad))
}

export function overlaps(a, b) {
  return a.id !== b.id && live(b) && start(a) < end(b) && start(b) < end(a) &&
    (globalScope(a) || globalScope(b) || regions(a).some(code => regions(b).includes(code)))
}

export function selectAd(records, { region, seen = {} }, now = Date.now()) {
  return records.filter(ad =>
    live(ad) && start(ad) <= now && now < end(ad) &&
    (globalScope(ad) || (region && regions(ad).includes(region))) &&
    (!seen[ad.id] || seen[ad.id] !== ad.extra?.frequency)
  ).sort(compareAds)[0]
}

function compareAds(a,b) {
  return (rank[b.schedule] ?? rank.range) - (rank[a.schedule] ?? rank.range) ||
    Number(globalScope(a)) - Number(globalScope(b)) ||
    effectiveTime(b) - effectiveTime(a) || published(b) - published(a)
}

// 发布提示只说明重叠范围内的先后关系，个人频次在启动时核对。
export function overlapNotice(draft, records, now = Date.now()) {
  const others = records.filter(other => overlaps(draft, other) && end(other) > now)
  if (!others.length) return ''
  const previous = records.find(other => other.id === draft.id)
  const publishedAt = previous && live(previous)
    ? previous.publishedAt || previous.createdAt || previous.start
    : new Date(now).toISOString()
  const ad = { ...draft, status: '展示中', publishedAt }
  const order = others.map(other => compareAds(ad, other))
  if (order.every(n => n < 0)) return '本条广告将暂时代替原广告展示，原广告不会下线。'
  if (order.every(n => n > 0)) return '原广告仍优先展示，本条广告不会覆盖原广告。'
  return '按排期和投放范围择一展示，原广告不会下线。'
}
