import { modes, overlapNotice, dayRange } from "../../admin/splashSchedule";
import { releaseOldImages } from "./splashMedia";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  SUPPORTED_LANGUAGES,
  validatePublishItem,
  getHomeModuleItems,
} from "../../admin/homeOperationStorage";

import { SplashChoices } from "./SplashChoices";
import { markets, labelFor, marketName } from "./splashMarkets";
import "./splash.css";

import { cacheName, englishCode as EN, loopAnimation, readPortrait } from "../../admin/splashAssets";

const languages = SUPPORTED_LANGUAGES.toSorted((a,b) => Number(b.code === EN) - Number(a.code === EN));
const pages = { "/asset": "资产", "/profile": "我的", "/ai": "AI 助手" };
const durations = Array.from({ length: 10 }, (_, i) => i + 1);
function Options({ label, value, options, onChange, suffix = "" }) {
  return (
    <label>{label}
      <select value={value} onChange={ev => onChange(ev.target.value)}>
        {options.map(option => <option key={option} value={option}>{option}{suffix}</option>)}
      </select>
    </label>
  );
}
function initial(item) {
  const images = { ...item?.languages };
  if (item?.cover && !images["zh-CN"]) images["zh-CN"] = { cover: item.cover };
  const previous =
    item?.targetRegions ?? (item?.targetRegion ? [item.targetRegion] : []);
  // 沿用已保存的广告范围，旧版素材与国区的绑定不再参与选图。
  const saved = { ...item };
  delete saved.languageRegions;
  return {
    title: "",
    sort: 100,
    schedule: item ? "range" : "day",
    start: "",
    end: "",
    link: "",
    ...saved,
    languages: images,
    targetRegions: previous,
    extra: {
      frequency: "每日首次",
      displayDuration: 5,
      allowSkip: true,
      destinationType: "不跳转",
      ...item?.extra,
    },
  };
}
function Picture({ src, alt, onResult }) {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!src) return;
    let active = true, url;
    readPortrait(src).then(blob => {
      if (!active) return;
      url = blob && URL.createObjectURL(blob);
      setPreview({ src, url });
      onResult?.(src, !!url);
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src, onResult]);
  if (!src) return <span aria-label="未上传">—</span>;
  if (preview?.src !== src) return <span aria-label="加载中">…</span>;
  return preview.url ? <img src={preview.url} alt={alt} /> : <span title="图片失效">失效</span>;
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

  const zoom = useRef(null);
  const [expanded, expand] = useState(false);
  const globalScope = d.targetRegions.includes("ALL");
  const areas = globalScope
    ? markets
    : markets.filter((m) => d.targetRegions.includes(m.code));
  const [valid, setValid] = useState({});
  const record = useCallback((src, ok) => setValid(old => ({ ...old, [src]: ok })), []);
  const uploaded = languages.filter(({code}) => valid[d.languages[code]?.cover]).length;
  function selectRegions(codes) {
    change({
      targetRegions: codes || [],
      scopeMode: codes?.includes("ALL") ? "all" : "include",
      excludedRegions: [],
    });
  }
  const [error, warn] = useState("");
  const [busy, lock] = useState(false);
  const [dirty, mark] = useState(false);

  const dialog = useRef(null);
  const files = useRef(new Map());
  const e = d.extra,
    regions = d.targetRegions,
    target = e.destinationType;
  const english = d.languages[EN]?.cover;
  function field(key) {
    return { value: d[key], onChange: ev => change({ [key]: ev.target.value }) };
  }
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
  function edit() {
    onClose();
    onEdit(item);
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
      if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type))
        throw Error("请选择 JPG、PNG、WebP 或 GIF 图片");
      const header = new DataView(await file.slice(0, 21).arrayBuffer());
      const animated = file.type === "image/gif" ||
        (file.type === "image/webp" && header.byteLength >= 21 &&
          header.getUint32(12) === 0x56503858 && (header.getUint8(20) & 2));
      const limit = animated ? 10 : 5;
      if (file.size > limit * 1024 ** 2) throw Error("图片不能超过 " + limit + " MB");
      const bitmap = await createImageBitmap(file);
      const { width, height } = bitmap;
      bitmap.close();
      if (width >= height) throw Error("开屏需要竖图，请重新选择");
      const media = animated ? await loopAnimation(file) : file;
      const url = URL.createObjectURL(media);
      files.current.set(url, media);
      row(code, {
        cover: url,
        size: width + " × " + height,
      });
    } catch (err) {
      const old = initial(item).languages[code];
      row(code, {
        cover: old?.cover || "",
        size: old?.size || "",
      });
      warn(err.name === "Error" ? err.message : "无法读取图片，请重新选择");
    } finally {
      lock(false);
    }
  }
  function check() {
    if (d.schedule === "day" && !d.start) return "请选择投放日期";
    if (!regions.length) return "请至少选择一个投放国区";
    if (!english) return "请上传英文通用图";
    if (target === "站内页面" && !Object.hasOwn(pages, d.link))
      return "请选择可用的站内页面";
    if (target === "H5外链" && !URL.canParse(d.link))
      return "请输入有效的网页地址";
    return validatePublishItem(d, "splash").error;
  }
  const conflict = useRef(null);
  const [notice, setNotice] = useState("");
  async function save(draft, approved) {
    if (busy) return;
    const problem = !d.title.trim() ? "请填写广告名称" : !draft && check();
    if (problem) {
      warn(problem);
      return;
    }
    lock(true);
    const written = [];
    const current = () => item && getHomeModuleItems("splash").find(x => x.id === item.id);
    try {
      const versions = structuredClone(d.languages);
      if (!draft && !await readPortrait(english)) {
        record(english, false);
        warn("英文图片已失效，请重新上传");
        return;
      }
      if (!draft) {
        const result = overlapNotice(d, getHomeModuleItems("splash"));
        if (result && result !== approved) {
          setNotice(result);
          conflict.current.showModal();
          return;
        }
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
        if (item && current()?.updatedAt !== item.updatedAt)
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
      try {
        set(initial(current()));
      } catch {
        set(initial(item));
      }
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
      <dialog ref={conflict} className="sp-modal sp-conflict" aria-labelledby="sp-confirm-text">
        <strong id="sp-confirm-text">投放排期重叠，是否继续发布？</strong>
        <p>仅在重叠的国区和时段内，{notice}</p>
        <p>优先广告到期、下线或达到频次上限后，自动展示下一条符合条件的广告。</p>
        <footer>
          <button onClick={() => conflict.current.close()}>返回修改</button>
          <button className="sp-main" onClick={() => {
            conflict.current.close();
            save(false, notice);
          }}>继续发布</button>
        </footer>
      </dialog>
      <dialog ref={zoom} className="sp-zoom" onClick={() => zoom.current.close()}>
        <button aria-label="关闭大图">×</button>
        <img alt="查看开屏素材" />
      </dialog>
      <div className="sp-scroll">
        <fieldset disabled={readOnly || busy}>
          <h3>投放设置</h3>
          <div className="sp-pair">
            <label style={{ gridColumn: "1 / -1" }}>
              广告名称
              <input required maxLength={120} {...field("title")} />
            </label>
            <div className="col-span-full">
              <div className="sp-timing">
                <span>投放时间 <span className="sp-star">*</span></span>
                {Object.entries(modes).map(([value, name]) => (
                  <label key={value}>
                    <input type="radio" name="schedule" checked={d.schedule === value}
                      onChange={() => change({ schedule: value, start: "", end: "" })} />
                    {name}
                  </label>
                ))}
              </div>
              <div className="sp-rule">
                <details className="sp-time-help" onBlur={ev => {
                  if (!ev.currentTarget.contains(ev.relatedTarget)) ev.currentTarget.open = false;
                }} onKeyDown={ev => {
                  if (ev.key === "Escape" && ev.currentTarget.open) {
                    ev.preventDefault();
                    ev.currentTarget.open = false;
                  }
                }}>
                  <summary aria-label="查看排期重叠规则">?</summary>
                  <div>
                    <strong>同一国区排期重叠时</strong>
                    <p>指定日期 ＞ 日期区间 ＞ 永久有效</p>
                    <p>同类型先展示定向广告，再展示全球广告。同为定向或同为全球时，后生效的优先，同时生效则后发布的优先。</p>
                    <p>每次启动只展示一条，已达频次上限的自动跳过。</p>
                  </div>
                </details>
                {d.schedule === "permanent" ? "发布后持续展示，直至手动下线" :
                 d.schedule === "day" ? "按用户当地时间，所选日期全天展示，次日零点结束" :
                 "按用户当地时间生效，到达结束时间后停止展示"}
              </div>
            </div>
            {d.schedule === "day" && <input type="date" aria-label="投放日期"
              value={d.start.slice(0,10)} onChange={ev => change(dayRange(ev.target.value))} />}
            {d.schedule === "range" && ["start", "end"].map((key, i) => (
              <label key={key}>
                {i ? "结束时间" : "开始时间"}
                <input type="datetime-local" {...field(key)} />
              </label>
            ))}
          </div>
          <div className="sp-controls">
            <Options label="展示频次" value={e.frequency} options={["每日首次", "每次启动", "仅展示一次"]}
              onChange={frequency => extra({ frequency })} />
            <Options label="时长" value={e.displayDuration} options={durations} suffix=" 秒"
              onChange={duration => extra({ displayDuration: +duration })} />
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
            <Options label="统一跳转" value={target} options={["不跳转", "H5外链", "站内页面"]}
              onChange={destinationType => change({ extra: { ...e, destinationType }, link: "" })} />
            {target === "H5外链" && (
              <input type="url" aria-label="链接" placeholder="https://" {...field("link")} />
            )}
            {target === "站内页面" && (
              <select aria-label="目标页面" {...field("link")}>
                <option value="">选择页面</option>
                {Object.entries(pages).map(([k, x]) => (
                  <option key={k} value={k}>
                    {x}
                  </option>
                ))}
              </select>
            )}
          </div>
          <h3 className="sp-lang-title">
            投放国区 <span className="sp-star">*</span>
            {!expanded && <small className="sp-progress">已选 {areas.length} 个国区</small>}
          </h3>
          {readOnly ? (
            <p>
              {globalScope
                ? "全球"
                : areas.map(m => marketName(m.code)).join("、") || "未选择"}
            </p>
          ) : (
            <>
              <button
                type="button"
                className="sp-scope-button"
                aria-expanded={expanded}
                onClick={() => expand(!expanded)}
              >
                <span>
                  {globalScope
                    ? "全球"
                    : areas.length
                      ? areas
                          .slice(0, 6)
                          .map(m => marketName(m.code))
                          .join("、") + (areas.length > 6 ? " 等" : "")
                      : "选择国家或地区"}
                </span>
                <span aria-hidden="true">{expanded ? "⌃" : "⌄"}</span>
              </button>
              {expanded && (
                <SplashChoices areas={areas} onChange={selectRegions} />
              )}
            </>
          )}
          <div className="sp-assets">
            <h3>语言素材</h3>
            <small>已上传 {uploaded} 张</small>
          </div>
          <div className="sp-upload-spec">
            <span>竖图，建议比例 9:16</span>
            <span>静图 · JPG、PNG、WebP ≤ 5 MB</span>
            <span>动图 · GIF、WebP ≤ 10 MB</span>
          </div>
          <p className="sp-fallback">按 APP 语言展示，缺图时使用英文通用图。</p>
          <div className="sp-line sp-head">
            <span>语言</span>
            <span>开屏图片</span>
          </div>
          {languages.map(({ label, code }) => {
            const v = d.languages[code] || {};
            const fileId = "splash-file-" + code;
            const failed = valid[v.cover] === false;
            const action = failed ? "重新上传" : v.cover ? "更换" : "上传图片";
            return (
              <div key={code} className="sp-line">
                <span>
                  {labelFor(code)}
                  {code === EN && <span className="sp-star"> *</span>}
                </span>
                <div className="sp-material">
                  {v.cover && (
                    <button type="button" className="sp-thumb" title={v.size} aria-label={label + "放大查看"}
                      onClick={ev => {
                        const src = ev.currentTarget.querySelector("img")?.src;
                        if (!src) return;
                        zoom.current.querySelector("img").src = src;
                        zoom.current.showModal();
                      }}>
                      <Picture src={v.cover} alt={label} onResult={record} />
                    </button>
                  )}
                  {readOnly && !v.cover && (
                    <span>
                      {code === EN || !valid[english] ? "未上传" : "使用英文图"}
                    </span>
                  )}
                  {!readOnly && (
                    <button aria-label={labelFor(code) + action}
                      onClick={() => document.getElementById(fileId).click()}>
                      {action}
                    </button>
                  )}
                  <input hidden id={fileId} aria-label={label + "图片"} type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={ev => {
                      upload(code, ev.target.files[0]);
                      ev.target.value = "";
                    }}
                  />
                  {!readOnly && v.cover && (
                    <button onClick={() => row(code, { cover: "", size: "" })}>移除</button>
                  )}
                </div>
              </div>
            );
          })}
        </fieldset>
      </div>
      <footer>
        <span role="alert">{error}</span>
        <button disabled={busy} onClick={close}>{readOnly ? "关闭" : "取消"}</button>
        {!readOnly && <button disabled={busy} onClick={() => save(true)}>保存草稿</button>}
        <button className="sp-main" disabled={busy} onClick={readOnly ? edit : () => save(false)}>
          {readOnly ? "编辑" : validateOnOpen ? "确认发布" : "发布"}
        </button>
      </footer>
    </dialog>
  );
}
