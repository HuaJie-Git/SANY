export const cacheName = 'sanvist-splash-v1'
export const englishCode = 'en-US'

// 存储中保留相对站点的原始路径，只在读取时解析部署目录。
export function imageUrl(src) {
  return src?.startsWith('/images/') ? import.meta.env.BASE_URL + src.slice(1) : src
}

export async function readPortrait(src) {
  if (!/^(\/images\/|\/splash-media\/|data:image\/|blob:)/.test(src)) return null
  try {
    const response = src.startsWith('/splash-media/')
      ? await (await caches.open(cacheName)).match(src)
      : await fetch(imageUrl(src), { signal: AbortSignal.timeout(5000) })
    if (!response?.ok) return null
    const blob = await response.blob()
    const bitmap = await createImageBitmap(blob)
    const vertical = bitmap.height > bitmap.width
    bitmap.close()
    return vertical ? blob : null
  } catch {
    return null
  }
}

// 只更新两条历史示例的原始横图。已替换或主动移除的素材保持不变。
const samples = {
  splash_1: ['/images/机手社区/挖掘机/挖掘机_03.jpg', 'digital'],
  splash_2: ['/images/机手社区/三一重卡/三一重卡_01.jpg', 'electric'],
}
export function upgradeSample(item) {
  const pair = samples[item?.id]
  if (!Array.isArray(pair)) return item
  const [old, campaign] = pair
  const path = lang => '/images/splash-' + campaign + '-' + lang + '.jpg'
  const cover = path('zh')
  const languages = { ...item.languages }
  for (const [code, image] of Object.entries(languages)) {
    if (['zh-CN', 'en-US', 'ar-SA'].includes(code) && image?.cover === old) languages[code] = { ...image, cover: path(code.split('-')[0]) }
  }
  if (item.cover === old && !languages[englishCode]) languages[englishCode] = { cover: path('en') }
  return { ...item, languages, cover: item.cover === old ? cover : item.cover }
}

// 只调整播放次数，保留原始帧和帧间隔。
export async function loopAnimation(file) {
  const bytes = new Uint8Array(await file.arrayBuffer())
  const view = new DataView(bytes.buffer)
  if (file.type === 'image/webp') {
    for (let i = 12; i + 8 <= bytes.length;) {
      const size = view.getUint32(i + 4, true)
      if (i + 8 + size > bytes.length) break
      if (view.getUint32(i) === 0x414e494d && size === 6) {
        view.setUint16(i + 12, 0)
        return new Blob([bytes], { type: file.type })
      }
      i += 8 + size + (size % 2)
    }
  } else if (file.type === 'image/gif') {
    const start = 13 + (bytes[10] & 128 ? 6 << (bytes[10] & 7) : 0)
    for (let i = start; bytes[i] === 0x21;) {
      const name = String.fromCharCode(...bytes.subarray(i + 3, i + 14))
      if (bytes[i + 1] === 255 && ['NETSCAPE2.0', 'ANIMEXTS1.0'].includes(name) && bytes[i + 14] === 3) {
        view.setUint16(i + 16, 0)
        return new Blob([bytes], { type: file.type })
      }
      i += 2
      while (bytes[i]) i += 1 + bytes[i]
      i++
    }
    const loop = Uint8Array.of(33, 255, 11, ...new TextEncoder().encode('NETSCAPE2.0'), 3, 1, 0, 0, 0)
    return new Blob([bytes.subarray(0, start), loop, bytes.subarray(start)], { type: file.type })
  }
  return file
}
