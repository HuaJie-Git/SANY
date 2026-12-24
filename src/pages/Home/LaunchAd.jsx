import { COUNTRY_OPTIONS } from '../Register/countries';
import { useEffect, useState } from "react";

const feed = new URL(import.meta.env.DEV
  ? (import.meta.env.VITE_SPLASH_FEED || "http://127.0.0.1:5175/splash-feed.html")
  : import.meta.env.BASE_URL + "admin/splash-feed.html", location.origin);
const targets = ["/asset", "/profile", "/ai"];
const countryMap = new Map([["中国大陆", "CN"], ["美国", "US"], ["俄罗斯", "RU"], ["巴西", "BR"]]);
for (const { code, name, region } of COUNTRY_OPTIONS) {
  countryMap.set(code, region);
  countryMap.set(name, region);
}
const read = key => JSON.parse(localStorage.getItem(key) || "{}");
function context() {
  const query = new URLSearchParams(location.search);
  const guest = localStorage.getItem("sanvist_experience_mode") === "1";
  const user = guest ? {} : read("sanvist_user_profile");
  const tenant = guest ? {} : read("sanvist_current_tenant");
  const country = user.countryCode || user.country || user.phoneCode || query.get("userRegion");
  const raw = guest ? "" : String(country || "").trim();
  const region = countryMap.get(raw) || (/^[a-z]{2}$/i.test(raw) ? raw.toUpperCase() : "");
  const language =
    query.get("adLanguage") ||
    localStorage.getItem("sanvist_app_language") ||
    navigator.language ||
    "en-US";
  const key = JSON.stringify([
    "splash",
    guest ? "guest" : user.id || user.phone || "default",
    tenant.id,
    region,
  ]);
  const log = read(key);
  const today = new Date().toDateString();
  const seen = Object.fromEntries(
    Object.entries(log)
      .filter(([, value]) => value === "once" || value === today)
      .map(([id, value]) => [id, value === "once" ? "仅展示一次" : "每日首次"]),
  );
  return { region, language, key, log, today, seen };
}
export default function LaunchAd({ onExit }) {
  const [ad, setAd] = useState(null);
  const [seconds, tick] = useState(0);
  useEffect(() => {
    let disposed = false,
      url,
      timer;
    const frame = document.createElement("iframe");
    frame.hidden = true;
    frame.src = feed.href;
    const done = () => {
      if (!disposed) onExit();
    };
    const timeout = setTimeout(done, 1500);
    async function receive(event) {
      if (
        disposed ||
        event.origin !== feed.origin ||
        event.source !== frame.contentWindow ||
        event.data?.type !== "splash-result"
      )
        return;
      const data = event.data.ad;
      if (!data) return done();
      try {
        const { id, extra } = data;
        const img = new Image();
        url = URL.createObjectURL(data.blob);
        img.src = url;
        await img.decode();
        const expires = data.end ? Date.parse(data.end) : Infinity;
        if (disposed || Date.now() >= expires) return done();
        const ctx = context();
        if (ctx.seen[id] && ctx.seen[id] === extra.frequency) return done();
        clearTimeout(timeout);
        const length = Math.min(
          10,
          Math.max(1, Number(extra.displayDuration) || 5),
        );
        tick(length);
        setAd({ ...data, url });
        const end = Math.min(expires, Date.now() + 1000 * length);
        timer = setInterval(() => {
          const left = Math.ceil((end - Date.now()) / 1000);
          if (left <= 0) done();
          else tick(left);
        }, 150);
        if (extra.frequency !== "每次启动") {
          ctx.log[id] = extra.frequency === "仅展示一次" ? "once" : ctx.today;
          localStorage.setItem(ctx.key, JSON.stringify(ctx.log));
        }
      } catch {
        done();
      }
    }
    frame.onload = () => {
      try {
        const { language, region, seen } = context();
        frame.contentWindow.postMessage(
          { type: "splash-request", language, region, seen },
          feed.origin,
        );
      } catch {
        done();
      }
    };
    window.addEventListener("message", receive);
    document.body.append(frame);
    return () => {
      disposed = true;
      clearTimeout(timeout);
      clearInterval(timer);
      window.removeEventListener("message", receive);
      frame.remove();
      if (url) URL.revokeObjectURL(url);
    };
  }, [onExit]);
  const web =
    ad?.extra.destinationType === "H5外链" && /^https?:\/\//i.test(ad.link);
  const internal =
    ad?.extra.destinationType === "站内页面" && targets.includes(ad.link);
  return (
    <div
      data-launch-ad=""
      className="absolute inset-0 z-[9999] grid place-items-center bg-white"
      dir={ad?.rtl ? "rtl" : "ltr"}
    >
      {ad ? (
        <>
          <img
            src={ad.url}
            alt={ad.title || "开屏广告"}
            className="absolute inset-0 w-full h-full bg-[#101722] object-contain object-center"
          />
          <button
            disabled={!ad.extra.allowSkip}
            onClick={() => onExit()}
            className="absolute end-6 top-10 bg-black/60 text-white px-4 h-10 rounded-full text-sm"
          >
            {ad.extra.allowSkip ? "跳过 · " : ""}
            {seconds}s
          </button>
          {(web || internal) && (
            <button
              className="absolute bottom-12 bg-black/60 text-white rounded-full px-10 py-3"
              onClick={() => {
                if (web) window.open(ad.link, "_blank", "noopener,noreferrer");
                onExit(internal ? ad.link.slice(1) : undefined);
              }}
            >
              查看详情
            </button>
          )}
        </>
      ) : (
        <strong className="text-2xl text-sky-600">SanVIST</strong>
      )}
    </div>
  );
}
