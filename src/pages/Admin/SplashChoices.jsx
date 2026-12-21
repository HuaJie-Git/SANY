import { useState } from "react";
import { marketGroups, markets } from "./splashMarkets";

export function SplashChoices({ areas, onChange }) {
  const [group, setGroup] = useState(marketGroups[0]);
  const [query, search] = useState("");
  const selected = new Set(areas.map((m) => m.code));
  const q = query.trim().toLowerCase();
  const exact = markets.find((m) => m.code.toLowerCase() === q);
  const shown = q
    ? exact
      ? [exact]
      : markets.filter((m) => m.search.includes(q))
    : group === "已选"
      ? areas
      : markets.filter((m) => m.group === group);
  function update(list, checked) {
    const next = new Set(selected);
    for (const m of list)
      if (checked) next.add(m.code);
      else next.delete(m.code);
    onChange(
      next.size === markets.length ? ["ALL"] : next.size ? [...next] : null,
    );
  }
  const full = shown.length > 0 && shown.every((m) => selected.has(m.code));
  return (
    <section className="sp-manual" aria-label="投放国区">
      <div className="sp-tools">
        <input
          type="search"
          aria-label="搜索国区"
          placeholder="搜索国家、地区或代码"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {(q || group !== "已选") && (
          <button
            type="button"
            disabled={!shown.length}
            onClick={() => update(shown, !full)}
          >
            {full ? "取消全选" : "全选"}
            {q ? "搜索结果" : group}
          </button>
        )}
        <button
          type="button"
          disabled={selected.size === markets.length}
          onClick={() => update(markets, true)}
        >
          全选全球
        </button>
        <button
          type="button"
          disabled={!selected.size}
          onClick={() => onChange(null)}
        >
          清空
        </button>
      </div>
      <div className="sp-groups">
        {[...marketGroups, "已选"].map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={!q && group === g}
            onClick={() => {
              search("");
              setGroup(g);
            }}
          >
            {g}
            {g === "已选" ? " (" + areas.length + ")" : ""}
          </button>
        ))}
      </div>
      <div className="sp-market-grid">
        {shown.map((m) => (
          <label key={m.code}>
            <input
              type="checkbox"
              checked={selected.has(m.code)}
              onChange={(e) => update([m], e.target.checked)}
            />
            {m.label}
          </label>
        ))}
        {!shown.length && <span>{q ? "未找到匹配国区" : "尚未选择国区"}</span>}
      </div>
    </section>
  );
}
