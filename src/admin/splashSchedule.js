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

export function priorityReason(a,b) {
  if ((a.schedule || 'range') !== (b.schedule || 'range')) return modes[a.schedule || 'range'] + '优先'
  if (globalScope(a) !== globalScope(b)) return '定向国区优先'
  if (effectiveTime(a) !== effectiveTime(b)) return '生效较晚'
  return published(a) !== published(b) ? '发布较晚' : '同级按列表顺序'
}

// 按排期边界切分，再合并竞争广告完全相同的国区。频次因用户而异，此处展示均可投放时的顺序。
export function scheduleImpact(ad, records, codes, now = Date.now()) {
  const others = records.filter(b => overlaps(ad,b) && end(b) > now)
  if (!others.length || end(ad) <= now) return []
  const points = [...new Set([start(ad),end(ad), ...others.flatMap(b =>
    [Math.max(start(ad),start(b)), Math.min(end(ad),end(b))])])].sort((a,b) => a-b)
  const scope = globalScope(ad) ? codes : regions(ad)
  const rows = []
  for (let i=1; i<points.length; i++) {
    const from = points[i-1], to = points[i]
    if (to <= now) continue
    const active = others.filter(b => start(b) <= from && end(b) >= to)
    const groups = new Map()
    for (const code of scope) {
      const contenders = active.filter(b => globalScope(b) || regions(b).includes(code))
      if (!contenders.length) continue
      const key = JSON.stringify(contenders.map(b => b.id))
      if (!groups.has(key)) groups.set(key, { from, to, countries: [], order: [ad,...contenders].sort(compareAds) })
      groups.get(key).countries.push(code)
    }
    rows.push(...groups.values())
  }
  return rows
}
