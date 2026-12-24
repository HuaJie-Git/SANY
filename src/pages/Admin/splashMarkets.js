// 按上线清单分组。重复名称及曾用名归到同一个国区。
const groups = {
  亚洲: "AF AM AZ BH BD BT BN KH CN CY GE HK IN ID IR IQ IL JP JO KZ KW KG LA LB MO MY MV MN MM NP KP OM PK PS PH QA SA SG KR LK SY TW TJ TH TL TR TM AE UZ VN YE",
  欧洲: "AD AL AT BY BE BA BG HR CZ DK EE FO FI FR DE GI GR JE VA HU IS IE IT XK LV LI LT LU MT MD MC ME NL NO PL PT RO RU SM RS SK SI ES SE CH UA GB",
  非洲: "DZ AO BJ BW BF BI CM CV CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG ML MR MU YT MA MZ NA NE NG RE RW SH ST SN SC SL SO ZA SS SD TZ TG TN UG EH ZM ZW",
  北美洲:
    "AI AG BS AW BB BZ BM CA KY CR CU DM DO SV GL GD GP GT HT HN JM MX MS AN NI PA PR PM KN LC VC TT TC US VG VI",
  南美洲: "AR BO BR CL CO EC FK GF GY PY PE SR UY VE",
  大洋洲:
    "AS AU CK FJ PF GU KI FM NC NR NZ NU NF MP PW PG PN WS SB TK TO TV VU WF",
  其他地区: "AQ IO TF CX GS UM BV",
};
const zh = new Intl.DisplayNames("zh-CN", { type: "region" });
const en = new Intl.DisplayNames("en", { type: "region" });
const names = {
  CN: "中国大陆",
  PS: "巴勒斯坦",
  RE: "留尼汪",
  UM: "美国本土外小岛屿",
  HK: "中国香港",
  MO: "中国澳门",
  TW: "中国台湾",
  AN: "荷属安的列斯",
  XK: "科索沃",
  CF: "中非共和国",
  CG: "刚果（布）",
  CD: "刚果民主共和国",
};
const aliases = {
  CF: "CAR",
  RU: "俄罗斯联邦",
  SZ: "斯威士兰",
  KR: "南韩",
  US: "USA",
  PS: "巴勒斯坦",
  CD: "刚果金",
  CG: "刚果布",
  TR: "Turkey",
  RE: "统一 Reunion",
  ID: "印尼",
  GB: "UK United Kingdom",
  AE: "阿联酋 UAE",
  UM: "小奥特兰群岛",
  GS: "南三维治岛",
  KP: "北朝鲜",
  RS: "塞尔维亚/Monten",
  ME: "塞尔维亚/Monten 黑山",
  PM: "St.Pier,Miquel.",
  CZ: "捷克共和国",
};
const languageNames = new Intl.DisplayNames("zh-CN", { type: "language" });
export function labelFor(code) {
  if (code === "en-US") return "英文（通用）";
  if (code === "zh-CN") return "简体中文";
  if (code === "km-KH") return "柬埔寨语";
  return languageNames.of(code.split("-")[0]);
}
export const markets = Object.entries(groups)
  .flatMap(([group, codes]) =>
    codes.split(" ").map((code) => {
      const label = names[code] || zh.of(code);
      return {
        code,
        group,
        label,
        search: [code, label, zh.of(code), en.of(code), aliases[code], group]
          .join(" ")
          .toLowerCase(),
      };
    }),
  )
  .sort((a, b) => a.label.localeCompare(b.label, "zh-CN"));
export const marketGroups = Object.keys(groups);
export function marketSummary(item) {
  const codes = item.excludedRegions?.length
    ? item.excludedRegions
    : (item.targetRegions ?? [item.targetRegion].filter(Boolean));
  if (codes.includes("ALL")) return "全球";
  if (!codes.length) return "未设置";
  return (
    (item.excludedRegions?.length ? "排除 " : "") +
    codes
      .map((code) => marketName(code))
      .join("、")
  );
}

export function marketName(code) {
  const market = markets.find(m => m.code === code)
  return market ? market.label + ' ' + code : code
}
