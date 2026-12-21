import { isExpiredAutoOffline } from '../../admin/homeOperationStorage';

export const REGION_NAME_MAP = {
  ALL: { name: '全球通用', short: '全球' },
  CN: { name: '中国大陆 (CN)', short: '中国大陆' },
  US: { name: '美国 (US)', short: '美国' },
  DE: { name: '德国 (DE)', short: '德国' },
  SA: { name: '沙特阿拉伯 (SA)', short: '沙特' },
  TH: { name: '泰国 (TH)', short: '泰国' },
  VN: { name: '越南 (VN)', short: '越南' },
  RU: { name: '俄罗斯 (RU)', short: '俄罗斯' },
  BR: { name: '巴西 (BR)', short: '巴西' },
};

export function parseRegions(input) {
  if (!input) return [];
  if (typeof input === 'object' && !Array.isArray(input)) {
    if (Array.isArray(input.targetRegions) && input.targetRegions.length > 0) {
      return input.targetRegions.map((s) => String(s).trim().toUpperCase()).filter(Boolean);
    }
    if (typeof input.targetRegion === 'string' && input.targetRegion.trim()) {
      return input.targetRegion.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    }
    if (typeof input.country === 'string' && input.country.trim()) {
      return input.country.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    }
    return [];
  }
  if (Array.isArray(input)) {
    return input.map((s) => String(s).trim().toUpperCase()).filter(Boolean);
  }
  if (typeof input === 'string' && input.trim()) {
    return input.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
  }
  return [];
}

export function getRegionSummary(input) {
  const codes = parseRegions(input);
  if (codes.length === 0) {
    return {
      codes: [],
      isEmpty: true,
      isGlobal: false,
      shortText: '未设置',
      fullText: '未配置投放国区（APP 端按安全规则隐藏）',
    };
  }
  if (codes.includes('ALL')) {
    return {
      codes: ['ALL'],
      isEmpty: false,
      isGlobal: true,
      shortText: '全球通用',
      fullText: '全球通用（ALL）',
    };
  }
  if (codes.length === 1) {
    const info = REGION_NAME_MAP[codes[0]];
    const label = info ? info.name : codes[0];
    return {
      codes,
      isEmpty: false,
      isGlobal: false,
      shortText: label,
      fullText: label,
    };
  }
  const shortList = codes.map((c) => REGION_NAME_MAP[c]?.short || c).join('、');
  const fullList = codes.map((c) => REGION_NAME_MAP[c]?.name || c).join('，');
  return {
    codes,
    isEmpty: false,
    isGlobal: false,
    shortText: `多国 (${shortList})`,
    fullText: `多国投放：${fullList}`,
  };
}

export function getHomeStatusMeta(item) {
  if (!item) return { label: '草稿', tone: 'neutral', detail: '草稿未发布' };
  if (item.status === '草稿') {
    return { label: '草稿', tone: 'neutral', detail: '仅后台保存，APP 端不展示' };
  }
  if (item.status === '展示中') {
    return { label: '展示中', tone: 'active', detail: '已发布且在展示时间内' };
  }
  if (item.status === '待开始') {
    return { label: '待开始', tone: 'scheduled', detail: '已发布，等待到达开始时间' };
  }
  const autoExpired = isExpiredAutoOffline(item);
  if (autoExpired) {
    return { label: '已到期', tone: 'expired', detail: '已过展示结束时间，自动下线' };
  }
  return { label: '已下线', tone: 'offline', detail: '运营手动下线，可重新发布' };
}

export function getSimpleStatusMeta(status) {
  switch (status) {
    case '启用中':
    case '进行中':
    case '派发成功':
      return { label: status, tone: 'active' };
    case '已完成':
    case '累计领取中':
    case '已发布':
      return { label: status, tone: 'scheduled' };
    case '计划中':
    case '待开始':
      return { label: status, tone: 'scheduled' };
    case '已停用':
    case '已结束':
    case '已过期':
      return { label: status, tone: 'offline' };
    default:
      return { label: status || '未知', tone: 'neutral' };
  }
}

export function formatDateTimeRange(start, end, emptyText = '未设置') {
  if (!start && !end) {
    return { empty: true, startText: emptyText, endText: '' };
  }
  const fmt = (val) => (val ? String(val).replace('T', ' ').slice(0, 16) : '—');
  return {
    empty: false,
    startText: fmt(start),
    endText: fmt(end),
  };
}

export function formatCouponDiscount(tpl) {
  if (!tpl) return '—';
  if (tpl.type === '折扣券') {
    return `${Number((Number(tpl.discountValue || 0) / 10).toFixed(1))} 折`;
  }
  return `${tpl.currency || 'CNY'} ${tpl.discountValue ?? 0}`;
}

export function normalizeValidityType(validityType) {
  if (validityType === '领取后有效天数' || validityType === '按领取天数') {
    return '领取后有效天数';
  }
  return '固定时间段';
}

export function formatCouponValidity(tpl) {
  if (!tpl) return '—';
  if (normalizeValidityType(tpl.validityType) === '固定时间段') {
    const s = tpl.validStart ? String(tpl.validStart).slice(0, 10) : '—';
    const e = tpl.validEnd ? String(tpl.validEnd).slice(0, 10) : '—';
    return `${s} 至 ${e}`;
  }
  return `领取后 ${tpl.validDays || 30} 天内有效`;
}

export function validateDestinationLink(destType, rawLink) {
  const link = (rawLink || '').trim();
  if (destType === 'H5外链') {
    if (!link) return '目标类型为“H5外链”时须填写跳转链接';
    if (!/^https?:\/\//i.test(link)) return 'H5外链须以 http:// 或 https:// 开头';
    return '';
  }
  if (destType === '站内页面') {
    if (!link) return '目标类型为“站内页面”时须填写页面路径（如 /topic）';
    if (!link.startsWith('/')) return '站内页面路径须以 / 开头（例如 /topic 或 /service）';
    return '';
  }
  if ((destType === '纯展示' || destType === '不跳转') && link) {
    return '纯展示模式下不能保留跳转链接';
  }
  return '';
}

export function matchesRegionFilter(item, filterCode) {
  if (!filterCode) return true;
  const regs = parseRegions(item);
  if (regs.length === 0) return false;
  if (filterCode === 'ALL') return regs.includes('ALL');
  return regs.includes(filterCode);
}

export function hasNonEmptyString(val) {
  return typeof val === 'string' ? val.trim().length > 0 : Boolean(val);
}

export function normalizeLanguageEntries(languagesMap, options = {}) {
  const { trimFields = [] } = options;
  const safeMap = languagesMap && typeof languagesMap === 'object' ? languagesMap : {};
  const next = {};

  Object.entries(safeMap).forEach(([code, entry]) => {
    if (!entry || typeof entry !== 'object') {
      next[code] = entry;
      return;
    }
    if (code === 'zh-CN') {
      next[code] = { ...entry };
      return;
    }
    const copy = { ...entry };
    trimFields.forEach((field) => {
      if (typeof copy[field] === 'string') {
        copy[field] = copy[field].trim();
      }
    });
    next[code] = copy;
  });

  return next;
}

/**
 * 与 homeOperationStorage.js 中 getEffectiveLanguageContent 判定对齐：
 * 配合表单预览与保存前的 trim 归一化，确保空白标题不会触发独立生效。
 */
export function getLangRowStatus(langData, options = {}) {
  const {
    titleField = 'title',
    extraFields = ['cover', 'bodyText'],
  } = options;
  const entry = langData && typeof langData === 'object' ? langData : {};
  const hasTitle = hasNonEmptyString(entry[titleField]);
  const filledExtras = extraFields.filter((field) => hasNonEmptyString(entry[field]));

  if (hasTitle) {
    return {
      code: 'filled',
      label: '已填标题',
      tone: 'active',
      usesFallback: false,
      hasTitle: true,
      filledExtras,
    };
  }

  if (filledExtras.length > 0) {
    return {
      code: 'partial_fallback',
      label: '缺标题，使用中文',
      tone: 'warning',
      usesFallback: true,
      hasTitle: false,
      filledExtras,
    };
  }

  return {
    code: 'fallback',
    label: '使用中文',
    tone: 'neutral',
    usesFallback: true,
    hasTitle: false,
    filledExtras: [],
  };
}

export function getLanguageListSummary(languagesMap, nonDefaultLangs, options = {}) {
  const safeMap = languagesMap && typeof languagesMap === 'object' ? languagesMap : {};
  const list = Array.isArray(nonDefaultLangs) ? nonDefaultLangs : [];
  let filledCount = 0;
  let partialFallbackCount = 0;
  let pureFallbackCount = 0;

  list.forEach((lang) => {
    const status = getLangRowStatus(safeMap[lang.code], options);
    if (status.code === 'filled') filledCount += 1;
    else if (status.code === 'partial_fallback') partialFallbackCount += 1;
    else pureFallbackCount += 1;
  });

  const totalCount = list.length;
  const fallbackCount = partialFallbackCount + pureFallbackCount;

  return {
    totalCount,
    filledCount,
    partialFallbackCount,
    pureFallbackCount,
    fallbackCount,
  };
}
