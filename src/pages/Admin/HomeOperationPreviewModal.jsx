import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  SUPPORTED_LANGUAGES,
  TARGET_REGIONS,
  evaluateRegionMatch,
  getEffectiveLanguageContent,
  getCouponTemplates,
} from '../../admin/homeOperationStorage';
import { HomeRegionCell, HomeStatusBadge, HomeTimeRangeCell } from './HomeOperationShared';

function parseValidDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * APP 手机端效果预览模拟器（只读演示，遵守 RTL 排版、文字隔离及等宽数字规范）
 */
export function HomeAppPreviewSimulator({
  moduleKey,
  itemData,
  simTenantRegion,
  onChangeTenantRegion,
  simUserRegion,
  onChangeUserRegion,
  simLanguage,
  onChangeLanguage,
  simStatus,
  onChangeStatus,
  compact = false,
}) {
  const [viewMode, setViewMode] = useState('card');
  const [interceptHint, setInterceptHint] = useState('');

  useEffect(() => {
    setViewMode('card');
    setInterceptHint('');
  }, [moduleKey, itemData?.id]);

  const couponTemplates = useMemo(() => {
    try {
      return getCouponTemplates();
    } catch {
      return [];
    }
  }, []);

  const linkedCoupon = useMemo(() => {
    const id = itemData?.linkedCouponTemplateId || itemData?.extra?.linkedCouponTemplateId;
    if (!id) return null;
    return couponTemplates.find((t) => t.id === id) || null;
  }, [couponTemplates, itemData]);

  const statusState = useMemo(() => {
    if (simStatus === 'draft') return { status: '草稿', isBeforeDisplayStart: false };
    if (simStatus === 'ongoing') return { status: '展示中', isBeforeDisplayStart: false };
    if (simStatus === 'warmup') return { status: '待开始', isBeforeDisplayStart: false };
    if (simStatus === 'ended') return { status: '已结束', isBeforeDisplayStart: false };
    if (simStatus === 'offline') return { status: '已下线', isBeforeDisplayStart: false };
    if (itemData?.status === '草稿') return { status: '草稿', isBeforeDisplayStart: false };
    if (itemData?.status === '已下线') return { status: '已下线', isBeforeDisplayStart: false };
    const now = new Date();
    const startDate = parseValidDate(itemData?.start);
    if (startDate && startDate > now) return { status: '待开始', isBeforeDisplayStart: true };
    const endDate = parseValidDate(itemData?.end);
    if (endDate && endDate <= now) return { status: '已结束', isBeforeDisplayStart: false };
    if (moduleKey === 'activity') {
      const evStart = parseValidDate(itemData?.eventStart || itemData?.extra?.eventStart);
      if (evStart && evStart > now) return { status: '待开始', isBeforeDisplayStart: false };
      const evEnd = parseValidDate(itemData?.eventEnd || itemData?.extra?.eventEnd);
      if (evEnd && evEnd <= now) return { status: '已结束', isBeforeDisplayStart: false };
    }
    return { status: '展示中', isBeforeDisplayStart: false };
  }, [simStatus, itemData, moduleKey]);

  const effectiveStatus = statusState.status;
  const isBeforeDisplayStart = statusState.isBeforeDisplayStart;

  const regionEval = evaluateRegionMatch(itemData?.targetRegions || itemData, simTenantRegion, simUserRegion);

  const normalizedForLang = {
    ...itemData,
    languages: {
      ...(itemData?.languages || {}),
      'zh-CN': {
        title: itemData?.title || '',
        cover: itemData?.cover || '',
        link: itemData?.link || '',
        bodyText: itemData?.bodyText ?? itemData?.extra?.bodyText ?? '',
        source: itemData?.source ?? itemData?.extra?.source ?? '',
        offerSummary: itemData?.offerSummary ?? itemData?.extra?.offerSummary ?? '',
      },
    },
  };

  const effectiveLangObj = getEffectiveLanguageContent(normalizedForLang, simLanguage);
  const content = effectiveLangObj.content || {};
  const isFallback = effectiveLangObj.isFallback;
  const isRTL = SUPPORTED_LANGUAGES.find((l) => l.code === simLanguage)?.dir === 'rtl';

  const title = content.title || itemData?.title || '未填写标题';
  const cover = content.cover || itemData?.cover || '';
  const bodyText = content.bodyText || itemData?.bodyText || itemData?.extra?.bodyText || '';
  const source = content.source || itemData?.source || itemData?.extra?.source || '';
  const isAdModule = moduleKey === 'banner' || moduleKey === 'splash';
  const destType = itemData?.destinationType || itemData?.extra?.destinationType || 'H5外链';
  const link = isAdModule ? (itemData?.link || '') : (content.link || itemData?.link || '');
  const displayDuration = itemData?.displayDuration || itemData?.extra?.displayDuration || 5;
  const allowSkip = itemData?.allowSkip !== undefined ? itemData.allowSkip : itemData?.extra?.allowSkip !== false;
  const eventStart = itemData?.eventStart || itemData?.extra?.eventStart || '';
  const eventEnd = itemData?.eventEnd || itemData?.extra?.eventEnd || '';
  const views = itemData?.extra?.views ?? itemData?.views ?? 0;

  const isHiddenWarmup =
    effectiveStatus === '待开始' &&
    (moduleKey !== 'activity' || (simStatus === 'auto' && isBeforeDisplayStart));

  const isUnavailable =
    !regionEval.matched ||
    effectiveStatus === '草稿' ||
    effectiveStatus === '已下线' ||
    effectiveStatus === '已结束' ||
    isHiddenWarmup;

  useEffect(() => {
    setInterceptHint('');
  }, [isUnavailable, simStatus, simTenantRegion, simUserRegion, simLanguage, destType, link]);

  const handlePreviewClick = () => {
    if (moduleKey === 'activity' || moduleKey === 'news') {
      setViewMode('detail');
      setInterceptHint('');
      return;
    }
    if (destType === '纯展示' || destType === '不跳转') {
      setInterceptHint('纯展示模式，点击无跳转');
      return;
    }
    if (!link) {
      setInterceptHint('尚未填写落地链接或站内路径');
      return;
    }
    if (destType === '站内页面') {
      setInterceptHint(`站内路由预览：${link}`);
      return;
    }
    setInterceptHint(`已拦截外部链接跳转：${link}`);
  };

  const regionStatusText = regionEval.matched
    ? regionEval.targetArray?.includes('ALL')
      ? '显式配置全区通用投放（ALL），国区匹配'
      : `符合目标投放国区【${(regionEval.targetArray || []).join(' / ')}】，国区匹配${
          regionEval.fallbackToUser ? '（基于用户资料国区回退 [待确认]）' : ''
        }`
    : regionEval.reason;

  return (
    <div className="flex flex-col gap-3">
      {/* 模拟条件控制 */}
      <div className={`p-3 bg-white rounded-md border border-gray-200 grid ${compact ? 'grid-cols-1 gap-2' : 'grid-cols-2 sm:grid-cols-4 gap-3'} text-[12px]`}>
        <div>
          <label className="block text-[#4b5565] mb-1">租户国区（优先）</label>
          <select
            value={simTenantRegion}
            onChange={(e) => onChangeTenantRegion(e.target.value)}
            className="w-full h-8 px-2 text-[12px] border border-gray-300 rounded-md bg-white text-[#111827] focus:outline-none"
          >
            {TARGET_REGIONS.filter((r) => r.code !== 'ALL').map((r) => (
              <option key={r.code} value={r.code}>{r.code} · {r.label.split(' ')[0]}</option>
            ))}
            <option value="UNKNOWN">未识别 (UNKNOWN)</option>
          </select>
        </div>

        <div>
          <label className="block text-[#4b5565] mb-1">用户资料国区</label>
          <select
            value={simUserRegion}
            onChange={(e) => onChangeUserRegion(e.target.value)}
            className="w-full h-8 px-2 text-[12px] border border-gray-300 rounded-md bg-white text-[#111827] focus:outline-none"
          >
            {TARGET_REGIONS.filter((r) => r.code !== 'ALL').map((r) => (
              <option key={r.code} value={r.code}>{r.code} · {r.label.split(' ')[0]}</option>
            ))}
            <option value="UNKNOWN">未登记 (UNKNOWN)</option>
          </select>
        </div>

        <div>
          <label className="block text-[#4b5565] mb-1">APP 语言</label>
          <select
            value={simLanguage}
            onChange={(e) => onChangeLanguage(e.target.value)}
            className="w-full h-8 px-2 text-[12px] border border-gray-300 rounded-md bg-white text-[#111827] focus:outline-none"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[#4b5565] mb-1">状态场景</label>
          <select
            value={simStatus}
            onChange={(e) => onChangeStatus(e.target.value)}
            className="w-full h-8 px-2 text-[12px] border border-gray-300 rounded-md bg-white text-[#111827] focus:outline-none"
          >
            <option value="auto">按当前时间计算</option>
            <option value="ongoing">展示中</option>
            <option value="warmup">待开始</option>
            <option value="ended">已结束</option>
            <option value="offline">已下线</option>
            <option value="draft">草稿</option>
          </select>
        </div>
      </div>

      {/* 匹配结果说明 */}
      <div className="px-3 py-2 rounded-md border border-gray-200 bg-white text-[12px] text-[#4b5565] leading-relaxed">
        <div>{regionEval.conflictNote}</div>
        <div className={regionEval.matched ? 'text-[#157347] mt-1' : 'text-[#9a5b13] mt-1'}>
          {regionStatusText}
        </div>
      </div>

      {/* 手机端模拟视图 */}
      <div className="flex justify-center">
        <div className="w-[296px] bg-white rounded-2xl border-4 border-[#111827] shadow-sm p-3 flex flex-col">
          <div className="flex items-center justify-between text-[11px] text-[#6b7487] mb-2 px-1 ops-tabular">
            <span>9:41</span>
            <span>{effectiveStatus}</span>
          </div>

          {isUnavailable ? (
            <div className="p-4 my-4 bg-[#fef8ee] border border-amber-200 rounded-lg text-[#9a5b13] text-center text-[12px] space-y-2">
              <div className="font-medium">APP 端当前不展示该内容</div>
              <div className="leading-relaxed">
                {!regionEval.matched
                  ? `生效国区（${regionEval.effectiveRegion}）不在投放范围内`
                  : `当前内容处于“${effectiveStatus}”状态`}
              </div>
              {viewMode === 'detail' && (
                <button
                  type="button"
                  onClick={() => setViewMode('card')}
                  className="h-8 px-3 rounded-md border border-amber-300 bg-white text-[#9a5b13] text-[12px]"
                >
                  返回列表卡片
                </button>
              )}
            </div>
          ) : viewMode === 'detail' && (moduleKey === 'activity' || moduleKey === 'news') ? (
            <div
              dir={isRTL ? 'rtl' : 'ltr'}
              lang={isRTL ? 'ar' : undefined}
              className="ops-rtl-scope border border-gray-200 rounded-lg bg-white overflow-hidden text-[12px]"
            >
              <div className="px-3 py-2 border-b border-gray-200 flex items-center justify-between gap-2 bg-[#f3f6fa]">
                <button
                  type="button"
                  onClick={() => setViewMode('card')}
                  className="inline-flex items-center gap-1 text-[12px] text-[#1668c7] hover:underline"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="ops-icon-directional" aria-hidden="true">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                  <span>返回列表</span>
                </button>
                <span className="text-[11px] text-[#6b7487]">
                  {moduleKey === 'activity' ? '活动详情' : '资讯详情'}
                </span>
              </div>
              {cover ? (
                <img src={cover} alt={title} className="w-full h-32 object-cover" />
              ) : (
                <div className="w-full h-24 bg-[#f3f6fa] flex items-center justify-center text-[#6b7487] text-[12px]">
                  暂无封面
                </div>
              )}
              <div className="p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#6b7487] ops-tabular">
                  <span><bdi>{moduleKey === 'activity' ? effectiveStatus : (source || '官方发布')}</bdi></span>
                  <span>浏览 <bdi dir="ltr">{views}</bdi></span>
                </div>
                <h4 className="font-semibold text-[14px] text-[#111827] leading-snug break-words">
                  <bdi>{title}</bdi>
                </h4>
                {isFallback && simLanguage !== 'zh-CN' && (
                  <p className="text-[11px] text-[#6b7487]">未配置该语言版本，回退展示中文</p>
                )}
                {moduleKey === 'activity' && (eventStart || eventEnd) && (
                  <div className="text-[11px] text-[#4b5565] ops-tabular">
                    举办时间：<bdi dir="ltr">{eventStart ? eventStart.replace('T', ' ').slice(0, 16) : '—'}</bdi> 至 <bdi dir="ltr">{eventEnd ? eventEnd.replace('T', ' ').slice(0, 16) : '—'}</bdi>
                  </div>
                )}
                <p className="text-[13px] text-[#4b5565] leading-relaxed whitespace-pre-wrap break-words">
                  <bdi>{bodyText || '暂无正文内容'}</bdi>
                </p>
                {moduleKey === 'activity' && linkedCoupon && (
                  <div className="p-2 rounded-md bg-[#eef5fc] border border-blue-200 text-[11px] text-[#1668c7]">
                    关联优惠券：<bdi>{linkedCoupon.name}</bdi>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div dir={isRTL ? 'rtl' : 'ltr'} lang={isRTL ? 'ar' : undefined} className="ops-rtl-scope">
              {moduleKey === 'splash' ? (
                <div className="relative rounded-lg overflow-hidden border border-gray-200 bg-[#111827]">
                  {cover ? (
                    <img src={cover} alt={title} className="w-full h-64 object-cover opacity-90" />
                  ) : (
                    <div className="w-full h-64 bg-[#1f2937] flex items-center justify-center text-gray-300 text-[12px]">
                      开屏素材预览
                    </div>
                  )}
                  {allowSkip && (
                    <span className="absolute top-2 end-2 px-2 py-1 rounded-full bg-black/60 text-white text-[11px] ops-tabular">
                      跳过 <bdi dir="ltr">{displayDuration}s</bdi>
                    </span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
                    <div className="text-[13px] font-medium line-clamp-2 break-words">
                      <bdi>{title}</bdi>
                    </div>
                    <button
                      type="button"
                      onClick={handlePreviewClick}
                      className="mt-2 w-full h-8 rounded-md bg-white text-[#111827] text-[12px] font-medium hover:bg-gray-100"
                    >
                      查看落地效果
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handlePreviewClick}
                  className="w-full text-start border border-gray-200 rounded-lg overflow-hidden bg-white shadow-2xs hover:border-[#1668c7] ops-btn-transition"
                >
                  <div className="relative">
                    {cover ? (
                      <img src={cover} alt={title} className="w-full h-28 object-cover" />
                    ) : (
                      <div className="w-full h-24 bg-[#f3f6fa] flex items-center justify-center text-[#6b7487] text-[12px]">
                        暂无封面图
                      </div>
                    )}
                    {moduleKey === 'banner' && (
                      <span className="absolute top-2 start-2 px-2 py-0.5 rounded bg-black/60 text-white text-[11px]">
                        轮播
                      </span>
                    )}
                    {moduleKey === 'activity' && (
                      <span className="absolute top-2 start-2 px-2 py-0.5 rounded bg-[#1668c7] text-white text-[11px]">
                        {effectiveStatus}
                      </span>
                    )}
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="font-medium text-[13px] text-[#111827] line-clamp-2 break-words">
                      <bdi>{title}</bdi>
                    </div>
                    {isFallback && simLanguage !== 'zh-CN' && (
                      <div className="text-[11px] text-[#6b7487]">未配置该语言，回退展示中文</div>
                    )}
                    {moduleKey === 'activity' && (
                      <div className="flex items-center justify-between text-[11px] text-[#6b7487] ops-tabular">
                        <span><bdi dir="ltr">{eventStart ? eventStart.slice(0, 10) : '待定日期'}</bdi></span>
                        <span>浏览 <bdi dir="ltr">{views}</bdi></span>
                      </div>
                    )}
                    {moduleKey === 'news' && (
                      <div className="flex items-center justify-between text-[11px] text-[#6b7487] ops-tabular">
                        <span><bdi>{source || '官方'}</bdi></span>
                        <span>浏览 <bdi dir="ltr">{views}</bdi></span>
                      </div>
                    )}
                    {moduleKey === 'banner' && (
                      <div className="text-[11px] text-[#6b7487]">
                        {destType === '纯展示' || destType === '不跳转' ? '仅轮播展示' : `点击预览（${destType}）`}
                      </div>
                    )}
                  </div>
                </button>
              )}
            </div>
          )}

          {!isUnavailable && interceptHint && (
            <div role="status" className="mt-2 p-2 rounded-md bg-[#eef5fc] text-[#1668c7] text-[11px] break-all">
              {interceptHint}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 列表行“详情与预览”只读弹窗
 */
export function HomeOperationPreviewModal({ open, item, moduleConfig, onEdit, onClose }) {
  const [simTenantRegion, setSimTenantRegion] = useState('CN');
  const [simUserRegion, setSimUserRegion] = useState('CN');
  const [simLanguage, setSimLanguage] = useState('zh-CN');
  const [simStatus, setSimStatus] = useState('auto');

  useEffect(() => {
    if (!open) return undefined;
    setSimLanguage('zh-CN');
    setSimStatus('auto');
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open || !item) return null;

  const configuredLangs = SUPPORTED_LANGUAGES.filter(
    (l) => l.code === 'zh-CN' || item.languages?.[l.code]?.title || item.languages?.[l.code]?.bodyText
  );

  return createPortal(
    <div className="ops-dialog-root fixed inset-0 z-[105] flex items-center justify-center bg-black/45 p-4 overflow-y-auto" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="home-detail-preview-title"
        className="ops-modal-surface bg-white rounded-lg border border-gray-200 w-full max-w-[920px] max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0">
          <h2 id="home-detail-preview-title" className="text-[16px] font-semibold text-[#111827] truncate">
            {moduleConfig.label}详情与预览
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(item);
                }}
                className="ops-btn-transition h-8 px-3 border border-[#1668c7] text-[#1668c7] rounded-md text-[12px] font-medium hover:bg-[#eef5fc]"
              >
                去编辑
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭详情与预览"
              className="ops-btn-transition w-8 h-8 inline-flex items-center justify-center text-[#6b7487] hover:text-[#111827] rounded-md hover:bg-gray-100"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 text-[13px]">
          {/* 左侧完整信息 */}
          <div className="space-y-4 min-w-0">
            <div>
              <div className="text-[12px] text-[#6b7487] mb-1">完整标题（中文主文案）</div>
              <div className="text-[14px] font-medium text-[#111827] break-words leading-snug">{item.title}</div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-[#f3f6fa] rounded-md border border-gray-200">
              <div>
                <div className="text-[12px] text-[#6b7487] mb-1">当前状态</div>
                <HomeStatusBadge item={item} />
              </div>
              <div>
                <div className="text-[12px] text-[#6b7487] mb-1">排序权重</div>
                <div className="ops-tabular font-medium text-[#111827]">{item.sort ?? 100}</div>
              </div>
              <div>
                <div className="text-[12px] text-[#6b7487] mb-1">投放国区</div>
                <HomeRegionCell value={item} />
              </div>
              <div>
                <div className="text-[12px] text-[#6b7487] mb-1">展示时段</div>
                <HomeTimeRangeCell start={item.start} end={item.end} />
              </div>
            </div>

            {moduleConfig.key === 'activity' && (
              <div>
                <div className="text-[12px] text-[#6b7487] mb-1">活动举办时间</div>
                <HomeTimeRangeCell start={item.extra?.eventStart} end={item.extra?.eventEnd} />
              </div>
            )}

            {(moduleConfig.key === 'banner' || moduleConfig.key === 'splash') && (
              <div className="space-y-1">
                <div className="text-[12px] text-[#6b7487]">落地目标</div>
                <div className="text-[#111827] break-all">
                  {item.extra?.destinationType || 'H5外链'}：{item.link || '无跳转链接'}
                </div>
              </div>
            )}

            {moduleConfig.key === 'news' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[12px] text-[#6b7487] mb-1">资讯来源</div>
                  <div className="text-[#111827] break-words">{item.extra?.source || '官方'}</div>
                </div>
                <div>
                  <div className="text-[12px] text-[#6b7487] mb-1">客户端浏览量（只读）</div>
                  <div className="ops-tabular text-[#111827]">{item.extra?.views ?? 0}</div>
                </div>
              </div>
            )}

            {item.extra?.bodyText && (
              <div>
                <div className="text-[12px] text-[#6b7487] mb-1">完整正文说明</div>
                <div className="p-3 bg-[#f3f6fa] border border-gray-200 rounded-md text-[#4b5565] leading-relaxed whitespace-pre-wrap break-words max-h-44 overflow-y-auto">
                  {item.extra.bodyText}
                </div>
              </div>
            )}

            <div>
              <div className="text-[12px] text-[#6b7487] mb-2">已配置语言版本（{configuredLangs.length}）</div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {configuredLangs.map((lang) => {
                  const langContent = lang.code === 'zh-CN' ? item : item.languages?.[lang.code];
                  return (
                    <div key={lang.code} className="p-2 rounded-md border border-gray-200 bg-white text-[12px]">
                      <div className="text-[12px] text-[#6b7487] mb-1">{lang.label}</div>
                      <div
                        dir={lang.dir}
                        lang={lang.dir === 'rtl' ? 'ar' : undefined}
                        className="ops-rtl-scope text-[#111827] break-words"
                      >
                        <bdi>{langContent?.title || '—'}</bdi>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 右侧 APP 交互模拟器 */}
          <div className="bg-[#f3f6fa] p-4 rounded-lg border border-gray-200">
            <div className="text-[13px] font-medium text-[#111827] mb-3">APP 用户侧交互预览（只读）</div>
            <HomeAppPreviewSimulator
              moduleKey={moduleConfig.key}
              itemData={item}
              simTenantRegion={simTenantRegion}
              onChangeTenantRegion={setSimTenantRegion}
              simUserRegion={simUserRegion}
              onChangeUserRegion={setSimUserRegion}
              simLanguage={simLanguage}
              onChangeLanguage={setSimLanguage}
              simStatus={simStatus}
              onChangeStatus={setSimStatus}
              compact
            />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
