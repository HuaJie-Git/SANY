import { markets, marketSummary } from './splashMarkets';
import { releaseOldImages } from './splashMedia';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useBlocker } from 'react-router-dom';
import {
  TARGET_REGIONS,
  getHomeModuleItems,
  splashEffectiveTime,
  saveHomeModuleItem,
  takeOfflineHomeModuleItem,
  publishHomeModuleItem,
  deleteHomeModuleItem,
  resetHomeModuleItems,
} from '../../admin/homeOperationStorage';
import { SplashDialog, SplashThumb } from './SplashDialog';
import HomeOperationDialog from './HomeOperationDialog';
import { HomeOperationPreviewModal } from './HomeOperationPreviewModal';
import {
  HomeConfirmDialog,
  HomeOperationPagination,
  HomeOperationRowActions,
  HomeRegionCell,
  HomeStatusBadge,
  HomeTestToolsMenu,
  HomeTimeRangeCell,
} from './HomeOperationShared';
import { REGION_NAME_MAP, matchesRegionFilter } from './homeOperationHelpers';
import UnslopEmptyState from './UnslopEmptyState';
import './unslop-operations.css';

function EmptyCoverThumb({ vertical = false }) {
  return (
    <div
      className={`${
        vertical ? 'w-8 h-12' : 'w-12 h-8'
      } rounded border border-gray-200 bg-[#f3f6fa] flex items-center justify-center text-[#6b7487] shrink-0`}
      aria-hidden="true"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="10.5" r="1.5" />
        <path d="M21 15l-5-4-4 3-3-2-6 5" />
      </svg>
    </div>
  );
}

/**
 * 首页运营通用工作区模块（广告、活动、行业动态共用）
 */
const HomeOperationModule = ({
  moduleConfig,
  isNested = false,
  onDirtyStateChange,
}) => {
  const [items, setItems] = useState([]);
  const [filterQuery, setFilterQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterRegion, setFilterRegion] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [appliedStatus, setAppliedStatus] = useState('');
  const [appliedRegion, setAppliedRegion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [readError, setReadError] = useState(null);
  const [storageWarning, setStorageWarning] = useState('');
  const [localSimReadError, setLocalSimReadError] = useState(false);
  const [localSimSaveError, setLocalSimSaveError] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [dialogValidateOnOpen, setDialogValidateOnOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const isBannerModule = moduleConfig.key === 'banner' || moduleConfig.key === 'splash';
  const showTestTools = !isNested && !isBannerModule;
  const activeSimReadError = showTestTools && localSimReadError;
  const activeSimSaveError = showTestTools && localSimSaveError;
  const isActivityModule = moduleConfig.key === 'activity';
  const isNewsModule = moduleConfig.key === 'news';

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    onDirtyStateChange?.(Boolean(dialogOpen && isFormDirty));
  }, [dialogOpen, isFormDirty, onDirtyStateChange]);

  useEffect(() => {
    const handleStorageWarning = (e) => {
      if (e?.detail) setStorageWarning(e.detail);
    };
    window.addEventListener('sanvist_home_storage_warning', handleStorageWarning);
    return () => window.removeEventListener('sanvist_home_storage_warning', handleStorageWarning);
  }, []);

  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) => {
        const isRouteChanged =
          currentLocation.pathname !== nextLocation.pathname ||
          currentLocation.search !== nextLocation.search ||
          currentLocation.hash !== nextLocation.hash;
        return Boolean(dialogOpen && isFormDirty && isRouteChanged);
      },
      [dialogOpen, isFormDirty]
    )
  );

  useEffect(() => {
    if (!dialogOpen || !isFormDirty) return undefined;
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dialogOpen, isFormDirty]);

  const refresh = useCallback(() => {
    setIsLoading(true);
    try {
      if (activeSimReadError) {
        throw new Error('模拟读取异常，数据源暂时不可用');
      }
      const data = getHomeModuleItems(moduleConfig.key);
      setItems(data);
      setReadError(null);
    } catch (err) {
      setReadError(err.message || '数据读取失败');
    } finally {
      setTimeout(() => setIsLoading(false), 40);
    }
  }, [moduleConfig.key, activeSimReadError]);

  useEffect(() => {
    setFilterQuery('');
    setFilterStatus('');
    setFilterRegion('');
    setAppliedQuery('');
    setAppliedStatus('');
    setAppliedRegion('');
    setReadError(null);
    setCurrentPage(1);
  }, [moduleConfig.key]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (activeSimReadError) return;
      try {
        const data = getHomeModuleItems(moduleConfig.key);
        setItems(data);
        setReadError(null);
      } catch (err) {
        setReadError(err.message || '数据读取失败');
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [moduleConfig.key, activeSimReadError]);

  const handleSearch = (e) => {
    if (e?.preventDefault) e.preventDefault();
    setAppliedQuery(filterQuery.trim());
    setAppliedStatus(filterStatus);
    setAppliedRegion(filterRegion);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setFilterQuery('');
    setFilterStatus('');
    setFilterRegion('');
    setAppliedQuery('');
    setAppliedStatus('');
    setAppliedRegion('');
    setCurrentPage(1);
  };

  const handleRetry = () => {
    setLocalSimReadError(false);
    setReadError(null);
    setTimeout(() => {
      try {
        const data = getHomeModuleItems(moduleConfig.key);
        setItems(data);
        showToast('已重新加载数据');
      } catch (err) {
        setReadError(err.message || '数据读取失败');
      }
    }, 0);
  };

  const filteredItems = useMemo(() => {
    if (readError) return [];
    return items.filter((it) => {
      if (appliedQuery) {
        const q = appliedQuery.toLowerCase();
        const titleMatch = (it.title || '').toLowerCase().includes(q);
        const extraMatch =
          (it.extra?.source || '').toLowerCase().includes(q) ||
          (it.extra?.bodyText || '').toLowerCase().includes(q);
        if (!titleMatch && !extraMatch) return false;
      }
      if (appliedStatus && it.status !== appliedStatus) {
        return false;
      }
      if (appliedRegion && !matchesRegionFilter(it, appliedRegion)) {
        return false;
      }
      return true;
    });
  }, [items, appliedQuery, appliedStatus, appliedRegion, readError]);

  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (validCurrentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, validCurrentPage, pageSize]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setDialogValidateOnOpen(false);
    setIsFormDirty(false);
    setDialogOpen(true);
  };

  const handleOpenEdit = (item, validateImmediately = false) => {
    setEditingItem(item);
    setDialogValidateOnOpen(validateImmediately);
    setIsFormDirty(false);
    setDialogOpen(true);
  };

  const handleSave = async (formData, isDraft) => {
    if (activeSimSaveError) {
      throw new Error(isDraft ? '保存失败，请重试' : '发布失败，请重试');
    }
    saveHomeModuleItem(moduleConfig.key, formData, isDraft);
    setIsFormDirty(false);
    refresh();
    showToast(isDraft ? '草稿已保存' : '内容已发布');
  };

  const requestTakeOffline = (item) => {
    setConfirmState({
      title: '确认下线',
      message: `确定下线“${item.title}”吗？下线后 APP 端将停止展示该内容，原有配置仍保留。`,
      confirmText: '确认下线',
      danger: true,
      onConfirm: () => {
        setConfirmState(null);
        try {
          const ok = takeOfflineHomeModuleItem(moduleConfig.key, item.id);
          if (ok) {
            refresh();
            showToast(`已下线“${item.title}”`);
          } else {
            showToast('下线未成功，原数据已保留');
          }
        } catch {
          showToast('下线异常，原数据已保留');
        }
      },
    });
  };

  const handlePublish = (item) => {
    try {
      if (activeSimSaveError) {
        throw new Error('发布失败，请重试');
      }
      publishHomeModuleItem(moduleConfig.key, item.id);
      refresh();
      showToast(`已发布“${item.title}”`);
    } catch (err) {
      const msg = err.message || '发布校验失败';
      showToast(msg);
      if (!msg.includes('存储写入失败') && !msg.includes('发布失败，请重试')) {
        handleOpenEdit(item, true);
      }
    }
  };

  const requestDelete = (item) => {
    setConfirmState({
      title: '确认删除',
      message: `确定删除“${item.title}”吗？删除后无法恢复。`,
      confirmText: '确认删除',
      danger: true,
      onConfirm: () => {
        setConfirmState(null);
        try {
          const ok = deleteHomeModuleItem(moduleConfig.key, item.id);
          if (ok) {
            refresh();
            if (moduleConfig.key === 'splash') releaseOldImages(item);
            showToast(`已删除“${item.title}”`);
          } else {
            showToast('删除未成功，原数据已保留');
          }
        } catch {
          showToast('删除异常，原数据已保留');
        }
      },
    });
  };

  const requestResetDemoData = () => {
    setConfirmState({
      title: '重置演示数据',
      message: `确定将“${moduleConfig.label}”的数据恢复为初始演示数据吗`,
      confirmText: '确认重置',
      danger: true,
      onConfirm: () => {
        setConfirmState(null);
        resetHomeModuleItems(moduleConfig.key);
        setLocalSimReadError(false);
        refresh();
        handleReset();
        showToast(`已重置“${moduleConfig.label}”演示数据`);
      },
    });
  };

  const noun = isActivityModule ? '活动' : isNewsModule ? '行业动态' : moduleConfig.key === 'splash' ? '开屏广告' : '轮播广告';
  const searchLabel = isActivityModule ? '活动名称' : isNewsModule ? '资讯标题' : '广告名称';
  const searchPlaceholder = isActivityModule ? '搜索活动名称' : isNewsModule ? '搜索资讯标题' : '搜索广告名称';
  const toolbarNote = isBannerModule
    ? `当前广告位：${moduleConfig.label}`
    : isActivityModule
    ? '按排序权重升序展示'
    : '按排序权重升序展示 · 浏览量为只读指标';
  const hasFilters = Boolean(appliedQuery || appliedStatus || appliedRegion);
  const splash = moduleConfig.key === 'splash';
  const Editor = splash ? SplashDialog : HomeOperationDialog;
  const Preview = splash ? SplashDialog : HomeOperationPreviewModal;
  const colSpanCount = isBannerModule ? 6 : 7;

  return (
    <div className={`${isNested ? '' : 'p-6'} unslop-operations`}>
      {showTestTools && (
        <div className="flex items-center justify-between gap-4 mb-4">
          <h1>{moduleConfig.label}</h1>
          <HomeTestToolsMenu
            isSimulatedReadError={localSimReadError}
            onToggleReadError={() => setLocalSimReadError((prev) => !prev)}
            isSimulatedSaveError={localSimSaveError}
            onToggleSaveError={() => setLocalSimSaveError((prev) => !prev)}
            onResetDemoData={requestResetDemoData}
          />
        </div>
      )}

      {storageWarning && (
        <div role="status" className="mb-4 p-3 bg-[#fef8ee] border border-amber-200 rounded-md text-[#9a5b13] text-[13px] flex items-center justify-between gap-4">
          <span>{storageWarning}</span>
          <button
            type="button"
            onClick={() => setStorageWarning('')}
            className="text-[#9a5b13] hover:underline text-[12px] font-medium shrink-0"
          >
            知道了
          </button>
        </div>
      )}

      {activeSimSaveError && (
        <div role="status" className="mb-4 px-4 py-2 bg-[#fef8ee] border border-amber-200 rounded-md text-[#9a5b13] text-[12px]">
          异常模拟已开启：提交保存或发布将触发失败提示与重试状态
        </div>
      )}

      {/* 筛选栏 */}
      <form onSubmit={handleSearch} className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <label htmlFor={`filter-query-${moduleConfig.key}`} className="text-[13px] text-[#4b5565] whitespace-nowrap">
              {searchLabel}
            </label>
            <input
              id={`filter-query-${moduleConfig.key}`}
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-8 px-3 border border-gray-300 rounded-md text-[13px] w-[180px] focus:outline-none focus:border-[#1668c7]"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor={`filter-region-${moduleConfig.key}`} className="text-[13px] text-[#4b5565] whitespace-nowrap">
              投放国区
            </label>
            <select
              id={`filter-region-${moduleConfig.key}`}
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              className="h-8 px-3 border border-gray-300 rounded-md text-[13px] w-[144px] bg-white focus:outline-none focus:border-[#1668c7]"
            >
              <option value="">全部国区</option>
              {(splash ? [TARGET_REGIONS[0], ...markets] : TARGET_REGIONS).map((r) => (
                <option key={r.code} value={r.code}>
                  {REGION_NAME_MAP[r.code]?.name || r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 flex-1 min-w-[240px]">
            <div className="flex items-center gap-2">
              <label htmlFor={`filter-status-${moduleConfig.key}`} className="text-[13px] text-[#4b5565] whitespace-nowrap">
                状态
              </label>
              <select
                id={`filter-status-${moduleConfig.key}`}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-8 px-2 border border-gray-300 rounded-md text-[13px] w-[104px] bg-white focus:outline-none focus:border-[#1668c7]"
              >
                <option value="">全部状态</option>
                <option value="展示中">展示中</option>
                <option value="待开始">待开始</option>
                <option value="草稿">草稿</option>
                <option value="已下线">已下线</option>
              </select>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="ops-btn-transition h-8 px-4 border border-gray-300 rounded-md text-[13px] text-[#4b5565] bg-white hover:bg-gray-50"
              >
                重置
              </button>
              <button
                type="submit"
                className="ops-btn-transition h-8 px-4 bg-[#1668c7] text-white rounded-md text-[13px] font-medium hover:bg-[#1256a6]"
              >
                查询
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* 工具栏 */}
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="text-[12px] text-[#6b7487]">{toolbarNote}</div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="ops-btn-transition h-8 px-4 bg-[#1668c7] text-white rounded-md text-[13px] font-medium hover:bg-[#1256a6] inline-flex items-center gap-2 shrink-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>{moduleConfig.newBtnText || '新增'}</span>
        </button>
      </div>

      {/* 数据表格 */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-2xs">
        {readError ? (
          <div role="alert" className="py-12 px-4 text-center text-[#4b5565] text-[13px]">
            <p className="text-[#b91c1c] mb-4">{readError}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="ops-btn-transition h-8 px-4 bg-[#1668c7] text-white rounded-md text-[13px] font-medium hover:bg-[#1256a6]"
            >
              重试
            </button>
          </div>
        ) : isLoading ? (
          <div className="py-12 text-center text-[#6b7487] text-[13px]">
            正在加载数据
          </div>
        ) : (
          <div className="ops-table-scroll overflow-x-auto">
            <table
              className={`w-full table-fixed text-[13px] border-collapse ${
                isBannerModule ? 'min-w-[820px]' : isActivityModule ? 'min-w-[880px]' : 'min-w-[860px]'
              }`}
            >
              <thead>
                <tr className="border-b border-gray-200">
                  {isBannerModule && (
                    <>
                      <th className="px-3 py-3 text-start">素材与名称</th>
                      <th className="px-3 py-3 text-start w-[116px] whitespace-nowrap">投放国区</th>
                      <th className="px-3 py-3 text-start w-[152px] whitespace-nowrap">投放时段</th>
                      <th className="px-3 py-3 text-start w-[88px] whitespace-nowrap">状态</th>
                      {splash ? <th className="px-3 py-3 text-start w-[108px]">实际生效时间</th> : <th className="px-3 py-3 text-start w-[60px] whitespace-nowrap">顺序</th>}
                    </>
                  )}

                  {isActivityModule && (
                    <>
                      <th className="px-3 py-3 text-start">活动名称</th>
                      <th className="px-3 py-3 text-start w-[152px] whitespace-nowrap">举办时间</th>
                      <th className="px-3 py-3 text-start w-[152px] whitespace-nowrap">展示时间</th>
                      <th className="px-3 py-3 text-start w-[108px] whitespace-nowrap">投放国区</th>
                      <th className="px-3 py-3 text-start w-[84px] whitespace-nowrap">状态</th>
                      <th className="px-3 py-3 text-start w-[54px] whitespace-nowrap">排序</th>
                    </>
                  )}

                  {isNewsModule && (
                    <>
                      <th className="px-3 py-3 text-start">资讯标题</th>
                      <th className="px-3 py-3 text-start w-[112px] whitespace-nowrap">来源</th>
                      <th className="px-3 py-3 text-start w-[152px] whitespace-nowrap">发布时间</th>
                      <th className="px-3 py-3 text-start w-[108px] whitespace-nowrap">投放国区</th>
                      <th className="px-3 py-3 text-start w-[84px] whitespace-nowrap">状态</th>
                      <th className="px-3 py-3 text-start w-[54px] whitespace-nowrap">排序</th>
                    </>
                  )}

                  <th className="ops-sticky-col ops-sticky-header px-3 py-3 text-start w-[140px] whitespace-nowrap">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((item) => {
                  const canOffline = item.status === '展示中' || item.status === '待开始';
                  const primaryActions = [
                    {
                      key: 'edit',
                      label: '编辑',
                      tone: 'primary',
                      onClick: () => handleOpenEdit(item, false),
                    },
                    canOffline
                      ? {
                          key: 'offline',
                          label: '下线',
                          tone: 'warning',
                          onClick: () => requestTakeOffline(item),
                        }
                      : {
                          key: 'publish',
                          label: '发布',
                          tone: 'success',
                          onClick: () => splash ? handleOpenEdit(item, true) : handlePublish(item),
                        },
                  ];

                  const moreActions = [
                    {
                      key: 'preview',
                      label: splash ? '查看详情' : '详情与预览',
                      onClick: () => setPreviewItem(item),
                    },
                    {
                      key: 'delete',
                      label: '删除',
                      tone: 'danger',
                      onClick: () => requestDelete(item),
                    },
                  ];

                  return (
                    <tr key={item.id} className="border-b border-gray-100 last:border-b-0">
                      {isBannerModule && (
                        <>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {splash ? <SplashThumb item={item} /> : item.cover ? (
                                <img
                                  src={item.cover}
                                  alt={item.title}
                                  className={`${
                                    moduleConfig.key === 'splash' ? 'w-8 h-12' : 'w-12 h-8'
                                  } object-cover rounded border border-black/10 shrink-0`}
                                />
                              ) : (
                                <EmptyCoverThumb vertical={moduleConfig.key === 'splash'} />
                              )}
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                title={item.title}
                                className="flex-1 min-w-0 font-medium text-[#111827] hover:text-[#1668c7] truncate text-start"
                              >
                                {item.title}
                                {splash && <small className="block text-gray-500 font-normal truncate">{item.extra?.displayDuration || 5} 秒 · {item.extra?.frequency || '每日首次'} · {item.extra?.allowSkip === false ? '不可跳过' : '可跳过'}</small>}
                              </button>
                            </div>
                          </td>
                          <td className="px-3 py-3 overflow-hidden">
                            {splash ? <button className="block w-full text-start truncate hover:text-[#1668c7]" title={marketSummary(item)} onClick={() => setPreviewItem(item)}>{marketSummary(item)}</button> : <div className="truncate"><HomeRegionCell value={item} /></div>}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <HomeTimeRangeCell start={item.start} end={item.end} />
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <HomeStatusBadge item={item} />
                          </td>
                          <td className="px-3 py-3 ops-tabular text-[#4b5565] whitespace-nowrap">
                            {splash ? (splashEffectiveTime(item) && splashEffectiveTime(item) <= Date.now()
                              ? new Date(splashEffectiveTime(item)).toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' }).split(' ').map(part => <div key={part}>{part}</div>)
                              : '—') : item.sort}
                          </td>
                        </>
                      )}

                      {isActivityModule && (
                        <>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {item.cover ? (
                                <img
                                  src={item.cover}
                                  alt={item.title}
                                  className="w-12 h-8 object-cover rounded border border-black/10 shrink-0"
                                />
                              ) : (
                                <EmptyCoverThumb />
                              )}
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                title={item.title}
                                className="flex-1 min-w-0 font-medium text-[#111827] hover:text-[#1668c7] truncate text-start"
                              >
                                {item.title}
                              </button>
                            </div>
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <HomeTimeRangeCell start={item.extra?.eventStart} end={item.extra?.eventEnd} />
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <HomeTimeRangeCell start={item.start} end={item.end} />
                          </td>
                          <td className="px-3 py-3 overflow-hidden">
                            <div className="truncate"><HomeRegionCell value={item} /></div>
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <HomeStatusBadge item={item} />
                          </td>
                          <td className="px-3 py-3 ops-tabular text-[#4b5565] whitespace-nowrap">{item.sort}</td>
                        </>
                      )}

                      {isNewsModule && (
                        <>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {item.cover ? (
                                <img
                                  src={item.cover}
                                  alt={item.title}
                                  className="w-12 h-8 object-cover rounded border border-black/10 shrink-0"
                                />
                              ) : (
                                <EmptyCoverThumb />
                              )}
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                title={item.title}
                                className="flex-1 min-w-0 font-medium text-[#111827] hover:text-[#1668c7] truncate text-start"
                              >
                                {item.title}
                              </button>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-[#4b5565] truncate" title={item.extra?.source || '官方'}>
                            {item.extra?.source || '官方'}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <HomeTimeRangeCell start={item.start} end={item.end} />
                          </td>
                          <td className="px-3 py-3 overflow-hidden">
                            <div className="truncate"><HomeRegionCell value={item} /></div>
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <HomeStatusBadge item={item} />
                          </td>
                          <td className="px-3 py-3 ops-tabular text-[#4b5565] whitespace-nowrap">{item.sort}</td>
                        </>
                      )}

                      <td className="ops-sticky-col px-3 py-3 whitespace-nowrap">
                        <HomeOperationRowActions primaryActions={primaryActions} moreActions={moreActions} />
                      </td>
                    </tr>
                  );
                })}

                {paginatedItems.length === 0 && (
                  <tr>
                    <td colSpan={colSpanCount} className="px-4 py-8 text-center">
                      <UnslopEmptyState
                        filtered={hasFilters}
                        noun={noun}
                        onReset={handleReset}
                        onAdd={handleOpenAdd}
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!readError && !isLoading && (
        <HomeOperationPagination
          totalItems={totalItems}
          currentPage={validCurrentPage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
      )}

      <Editor
        open={dialogOpen}
        item={editingItem}
        moduleConfig={moduleConfig}
        validateOnOpen={dialogValidateOnOpen}
        onSave={handleSave}
        onClose={() => {
          setIsFormDirty(false);
          setDialogOpen(false);
        }}
        onDirtyChange={setIsFormDirty}
      />

      <Preview
        open={Boolean(previewItem)}
        item={previewItem}
        moduleConfig={moduleConfig}
        onEdit={(target) => handleOpenEdit(target, false)}
        onClose={() => setPreviewItem(null)}
      />

      <HomeConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmText={confirmState?.confirmText}
        danger={confirmState?.danger}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />

      <HomeConfirmDialog
        open={blocker.state === 'blocked'}
        title="离开当前编辑"
        message="当前表单有未保存的修改，离开后修改内容将丢失，确定离开吗"
        confirmText="确认离开"
        cancelText="留在此页"
        danger
        onConfirm={() => {
          setIsFormDirty(false);
          setDialogOpen(false);
          blocker.proceed();
        }}
        onCancel={() => blocker.reset()}
      />

      {toastMessage && (
        <div role="status" className="ops-dialog-root fixed top-14 left-1/2 -translate-x-1/2 z-[130] bg-[#111827] text-white px-4 py-2 rounded-md text-[13px] shadow-lg">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default HomeOperationModule;
