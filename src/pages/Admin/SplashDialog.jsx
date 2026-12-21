import { releaseOldImages } from "./splashMedia";
import { useState, useEffect, useRef } from "react";
import {
  SUPPORTED_LANGUAGES,
  TARGET_REGIONS,
  validatePublishItem,
  getHomeModuleItems,
} from "../../admin/homeOperationStorage";

import "./splash.css";

const EN = "en-US";
const languages = [
  SUPPORTED_LANGUAGES.find((l) => l.code === EN),
  ...SUPPORTED_LANGUAGES.filter((l) => l.code !== EN),
];
const cacheName = "sanvist-splash-v1";
const pages = { "/asset": "资产", "/profile": "我的", "/ai": "AI 助手" };
function initial(item) {
  const images = { ...item?.languages };
  if (item?.cover && !images["zh-CN"]) images["zh-CN"] = { cover: item.cover };
  return {
    title: "",
    sort: 100,
    start: "",
    end: "",
    link: "",
    ...item,
    languages: images,
    targetRegions: item
      ? (item.targetRegions ?? (item.targetRegion ? [item.targetRegion] : []))
      : ["ALL"],
    extra: {
      frequency: "每日首次",
      displayDuration: 5,
      allowSkip: true,
      destinationType: "不跳转",
      ...item?.extra,
    },
  };
}
function Picture({ src, alt }) {
  const [image, setImage] = useState("");
  useEffect(() => {
    let active = true,
      url;
    if (src?.startsWith("/splash-media/")) {
      caches
        .open(cacheName)
        .then((c) => c.match(src))
        .then((r) => r.blob())
        .then((blob) => {
          if (active) {
            url = URL.createObjectURL(blob);
            setImage(url);
          }
        })
        .catch(() => {
          if (active) setImage("");
        });
    } else setImage(src);
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);
  return image ? (
    <img src={image} alt={alt} onError={() => setImage("")} />
  ) : (
    <span>暂无图片</span>
  );
}
export function SplashThumb({ item }) {
  return (
    <span className="sp-thumb">
      <Picture src={item.languages?.[EN]?.cover || item.cover} alt="开屏" />
    </span>
  );
}
export function SplashDialog({ open, ...props }) {
  return open ? <Form {...props} /> : null;
}
function Form({
  item,
  onSave,
  onEdit,
  onClose,
  onDirtyChange,
  validateOnOpen,
}) {
  const readOnly = !onSave;
  const [d, set] = useState(() => initial(item));
  const [error, warn] = useState("");
  const [busy, lock] = useState(false);
  const [dirty, mark] = useState(false);

  const dialog = useRef(null);
  const files = useRef(new Map());
  const e = d.extra,
    regions = d.targetRegions,
    target = e.destinationType;
  const english = d.languages[EN]?.cover;
  function change(patch) {
    set((old) => ({ ...old, ...patch }));
    mark(true);
    onDirtyChange(true);
    warn("");
  }
  function extra(patch) {
    change({ extra: { ...e, ...patch } });
  }
  function row(code, patch) {
    change({
      languages: { ...d.languages, [code]: { ...d.languages[code], ...patch } },
    });
  }
  function close() {
    if (!busy) {
      if (!dirty || window.confirm("放弃未保存的修改？")) onClose();
    }
  }
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    const hide = () => el.close();
    return hide;
  }, []);
  useEffect(
    () => () => {
      for (const url of files.current.keys()) URL.revokeObjectURL(url);
    },
    [],
  );
  async function upload(code, file) {
    if (!file) return;
    lock(true);
    warn("");
    try {
      if (
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        file.size > 5242880
      )
        throw Error("请选择 5 MB 以内的 JPG、PNG 或 WebP 图片");
      const bitmap = await createImageBitmap(file);
      const { width, height } = bitmap;
      bitmap.close();
      if (width >= height) throw Error("开屏需要竖图，请重新选择");
      const url = URL.createObjectURL(file);
      files.current.set(url, file);
      row(code, {
        cover: url,
        fill: false,
        position: 50,
        size: width + " × " + height,
      });
    } catch (err) {
      const old = initial(item).languages[code];
      row(code, {
        cover: old?.cover || "",
        fill: old?.fill,
        position: old?.position,
        size: old?.size || "",
      });
      warn(err.name === "Error" ? err.message : "无法读取图片，请重新选择");
    } finally {
      lock(false);
    }
  }
  function check() {
    if (!Number.isInteger(+d.sort) || +d.sort < 1 || +d.sort > 9999)
      return "优先顺序须为 1 到 9999 的整数";
    if (!regions.length) return "请选择投放国区";
    if (!english) return "请上传英文通用图";
    if (target === "站内页面" && !Object.hasOwn(pages, d.link))
      return "请选择可用的站内页面";
    if (target === "H5外链" && !URL.canParse(d.link))
      return "请输入有效的网页地址";
    return validatePublishItem(d, "splash").error;
  }
  async function save(draft) {
    if (busy) return;
    const problem = !d.title.trim() ? "请填写广告名称" : !draft && check();
    if (problem) {
      warn(problem);
      return;
    }
    lock(true);
    const written = [];
    try {
      const versions = structuredClone(d.languages);
      if (
        !draft &&
        english.startsWith("/splash-media/") &&
        !(await (await caches.open(cacheName)).match(english))
      ) {
        warn("英文图片已失效，请重新上传");
        return;
      }
      for (const v of Object.values(versions)) {
        if (files.current.has(v.cover)) {
          const cache = await caches.open(cacheName);
          const key = "/splash-media/" + crypto.randomUUID();
          await cache.put(key, new Response(files.current.get(v.cover)));
          written.push(key);
          v.cover = key;
        }
      }
      const commit = async () => {
        if (
          item &&
          getHomeModuleItems("splash").find((x) => x.id === item.id)
            ?.updatedAt !== item.updatedAt
        )
          throw Error("记录已变更，请重新打开");
        await onSave(
          {
            ...d,
            title: d.title.trim(),
            languages: versions,
            cover: versions["zh-CN"]?.cover || "",
            targetRegion: regions[0] || "",
            link: d.link.trim(),
            extra: { ...e, displayDuration: Number(e.displayDuration) },
          },
          draft,
        );
      };
      if (navigator.locks)
        await navigator.locks.request("sanvist-splash-write", commit);
      else await commit();
      releaseOldImages(item);
      onClose();
    } catch (err) {
      for (const key of written)
        await caches
          .open(cacheName)
          .then((c) => c.delete(key))
          .catch(() => {});
      let saved = item;
      try {
        if (item)
          saved = getHomeModuleItems("splash").find((x) => x.id === item.id);
      } catch {
        saved = item;
      }
      set(initial(saved));
      mark(false);
      onDirtyChange(false);
      warn(
        err.message.includes("记录已变更")
          ? err.message
          : "保存失败，未保存的修改已撤销",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className="sp-modal"
      aria-label="启动开屏广告"
      onCancel={(ev) => {
        ev.preventDefault();
        close();
      }}
    >
      <header>
        <strong>{readOnly ? "查看" : item ? "编辑" : "新建"}开屏广告</strong>
        <button aria-label="关闭" onClick={close}>
          ×
        </button>
      </header>
      <div className="sp-scroll">
        <fieldset disabled={readOnly || busy}>
          <h3>投放设置</h3>
          <div className="sp-pair">
            <label>
              广告名称
              <input
                required
                maxLength={120}
                value={d.title}
                onChange={(ev) => change({ title: ev.target.value })}
              />
            </label>
            <label>
              优先顺序
              <input
                type="number"
                min="1"
                max="9999"
                value={d.sort}
                onChange={(ev) => change({ sort: ev.target.value })}
              />
            </label>
            {["start", "end"].map((key, i) => (
              <label key={key}>
                {i ? "结束时间" : "开始时间"}
                <input
                  type="datetime-local"
                  value={d[key]}
                  onChange={(ev) => change({ [key]: ev.target.value })}
                />
              </label>
            ))}
          </div>
          <div className="sp-regions">
            {TARGET_REGIONS.map(({ code, label }) => (
              <label key={code}>
                <input
                  type="checkbox"
                  checked={regions.includes(code)}
                  onChange={(ev) => {
                    change({
                      targetRegions: !ev.target.checked
                        ? regions.filter((x) => x !== code)
                        : code === "ALL"
                          ? ["ALL"]
                          : [...regions.filter((x) => x !== "ALL"), code],
                    });
                  }}
                />
                {code === "ALL" ? "全球" : label.split(" (")[0]}
              </label>
            ))}
          </div>
          <div className="sp-controls">
            <label>
              展示频次
              <select
                value={e.frequency}
                onChange={(ev) => extra({ frequency: ev.target.value })}
              >
                {["每日首次", "每次启动", "仅展示一次"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              时长
              <select
                value={e.displayDuration}
                onChange={(ev) => extra({ displayDuration: +ev.target.value })}
              >
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1} 秒
                  </option>
                ))}
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={e.allowSkip}
                onChange={(ev) => extra({ allowSkip: ev.target.checked })}
              />
              允许跳过
            </label>
          </div>
          <div className="sp-controls">
            <label>
              统一跳转
              <select
                value={target}
                onChange={(ev) =>
                  change({
                    extra: { ...e, destinationType: ev.target.value },
                    link: "",
                  })
                }
              >
                {["不跳转", "H5外链", "站内页面"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            {target === "H5外链" && (
              <input
                type="url"
                aria-label="链接"
                placeholder="https://"
                value={d.link}
                onChange={(ev) => change({ link: ev.target.value })}
              />
            )}
            {target === "站内页面" && (
              <select
                aria-label="目标页面"
                value={d.link}
                onChange={(ev) => change({ link: ev.target.value })}
              >
                <option value="">选择页面</option>
                {Object.entries(pages).map(([k, x]) => (
                  <option key={k} value={k}>
                    {x}
                  </option>
                ))}
              </select>
            )}
          </div>
          <h3>
            语言素材 <small>建议 9:16 竖图 · JPG / PNG / WebP ≤ 5 MB</small>
          </h3>
          <div className="sp-line sp-head">
            <span>语言</span>
            <span>标题</span>
            <span>开屏图片</span>
          </div>
          {languages.map(({ label, code, dir }) => {
            const v = d.languages[code] || {};
            return (
              <div key={code} className="sp-line">
                <span>{code === EN ? "英文（通用）" : label}</span>
                <input
                  dir={dir}
                  lang={code}
                  aria-label={label + "标题"}
                  value={v.title || ""}
                  maxLength={120}
                  onChange={(ev) => row(code, { title: ev.target.value })}
                />
                <div className="sp-material">
                  {v.cover && (
                    <span
                      className="sp-thumb"
                      title={v.size}
                      style={{
                        "--fit": v.fill ? "cover" : "contain",
                        "--position": (v.position ?? 50) + "%",
                      }}
                    >
                      <Picture src={v.cover} alt={label} />
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(ev) =>
                      ev.currentTarget.nextElementSibling.click()
                    }
                  >
                    {v.cover ? "更换" : "上传图片"}
                  </button>
                  <input
                    hidden
                    aria-label={label + "图片"}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(ev) => {
                      upload(code, ev.target.files[0]);
                      ev.target.value = "";
                    }}
                  />
                  {v.cover && (
                    <button
                      type="button"
                      onClick={() => {
                        row(code, { cover: "", size: "" });
                      }}
                    >
                      移除
                    </button>
                  )}
                  {v.cover && (
                    <div className="sp-adjust">
                      <label>
                        <input
                          type="checkbox"
                          checked={!!v.fill}
                          onChange={(ev) =>
                            row(code, { fill: ev.target.checked })
                          }
                        />
                        铺满屏幕
                      </label>
                      {v.fill && (
                        <input
                          type="range"
                          aria-label={label + "画面位置"}
                          min="0"
                          max="100"
                          value={v.position ?? 50}
                          onChange={(ev) =>
                            row(code, { position: +ev.target.value })
                          }
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </fieldset>
      </div>
      <footer>
        <span role="alert">{error}</span>
        {readOnly ? (
          <>
            <button onClick={onClose}>关闭</button>
            <button
              className="sp-main"
              onClick={() => {
                onClose();
                onEdit(item);
              }}
            >
              编辑
            </button>
          </>
        ) : (
          <>
            <button disabled={busy} onClick={close}>
              取消
            </button>
            <button disabled={busy} onClick={() => save(true)}>
              保存草稿
            </button>
            <button
              className="sp-main"
              disabled={busy}
              onClick={() => save(false)}
            >
              {validateOnOpen ? "确认发布" : "发布"}
            </button>
          </>
        )}
      </footer>
    </dialog>
  );
}
