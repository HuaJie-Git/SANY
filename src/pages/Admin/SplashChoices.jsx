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
  function batch(list, label) {
    const count = list.filter(m => selected.has(m.code)).length;
    return <input type="checkbox" aria-label={label} disabled={!list.length}
      ref={el => { if (el) el.indeterminate = count > 0 && count < list.length }}
      checked={!!count && count === list.length} onChange={ev => update(list, ev.target.checked)} />;
  }
  function activate(name) {
    search("");
    setGroup(name);
  }
  return (
    <section className="sp-manual" aria-label="投放国区">
      <div className="sp-tools">
        <label>{batch(markets, "全球")}全球</label>
        <input type="search" aria-label="搜索国区" placeholder="搜索国家、地区或代码"
          value={query} onChange={e => search(e.target.value)} />
        {q && <label>{batch(shown, "全选搜索结果")}搜索结果（{shown.length}）</label>}
        <button type="button" onClick={() => activate("已选")} aria-pressed={!q && group === "已选"}>
          已选（{selected.size}）
        </button>
      </div>
      <div className="sp-groups">
        {marketGroups.map(g => {
          const list = markets.filter(m => m.group === g);
          return <div className="flex items-center" key={g}>
            {batch(list, "全选" + g)}
            <button type="button" aria-pressed={!q && group === g} onClick={() => activate(g)}>
              {g} <span className="text-xs">{list.filter(m => selected.has(m.code)).length}/{list.length}</span>
            </button>
          </div>
        })}
      </div>
      <div className="sp-market-grid">
        {shown.map((m) => (
          <label key={m.code}>
            <input
              type="checkbox"
              checked={selected.has(m.code)}
              onChange={(e) => update([m], e.target.checked)}
            />
            <span>{m.label} <bdi className="text-xs text-slate-500">{m.code}</bdi></span>
          </label>
        ))}
        {!shown.length && <span>{q ? "未找到匹配国区" : "尚未选择国区"}</span>}
      </div>
    </section>
  );
}
