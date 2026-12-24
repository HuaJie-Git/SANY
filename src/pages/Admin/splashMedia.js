import { cacheName } from "../../admin/splashAssets";
import { getHomeModuleItems } from "../../admin/homeOperationStorage";

function images(item) {
  return Object.values(item?.languages || {})
    .map((v) => v.cover)
    .filter((src) => src?.startsWith("/splash-media/"));
}

// 只有记录成功保存或删除后才回收已无引用的旧图。
export async function releaseOldImages(previous) {
  if (!previous) return;
  try {
    const cache = await caches.open(cacheName);
    const keep = new Set(getHomeModuleItems("splash").flatMap(images));
    await Promise.all(
      images(previous)
        .filter((src) => !keep.has(src))
        .map((src) => cache.delete(src)),
    );
  } catch {
    // 缓存清理失败不改变已经保存的记录。
  }
}
