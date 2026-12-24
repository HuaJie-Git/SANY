import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  formatDateTimeRange,
  getHomeStatusMeta,
  getRegionSummary,
  getSimpleStatusMeta,
} from './homeOperationHelpers';

const STATUS_STYLE_MAP = {
  active: { text: 'text-[#157347]', dot: 'bg-[#16a34a]' },
  scheduled: { text: 'text-[#1668c7]', dot: 'bg-[#1668c7]' },
  expired: { text: 'text-[#9a5b13]', dot: 'bg-[#d97706]' },
  offline: { text: 'text-[#6b7487]', dot: 'bg-[#9ca3af]' },
  neutral: { text: 'text-[#4b5565]', dot: 'bg-[#cbd3df]' },
};

export function HomeStatusBadge({ item, simpleStatus }) {
  const meta = simpleStatus ? getSimpleStatusMeta(simpleStatus) : getHomeStatusMeta(item);
  const style = STATUS_STYLE_MAP[meta.tone] || STATUS_STYLE_MAP.neutral;
  return (
    <span
      className={`ops-status-badge inline-flex items-center gap-2 text-[12px] font-medium whitespace-nowrap ${style.text}`}
      title={meta.detail || meta.label}
    >
      <span className={`w-2 h-2 rounded-full shrink-0 ${style.dot}`} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function HomeRegionCell({ value }) {
  const summary = getRegionSummary(value);
  if (summary.isEmpty) {
    return (
      <span className="text-[12px] text-[#9a5b13] bg-[#fef8ee] px-2 py-1 rounded whitespace-nowrap" title={summary.fullText}>
        未设置
      </span>
    );
  }
  if (summary.isGlobal) {
    return (
      <span className="inline-block px-2 py-1 rounded text-[12px] font-medium bg-[#eef5fc] text-[#1668c7] whitespace-nowrap" title={summary.fullText}>
        全球通用
      </span>
    );
  }
  const isMulti = summary.codes.length > 1;
  return (
    <span
      className={`text-[12px] text-[#111827] whitespace-nowrap ${isMulti ? 'underline decoration-dotted decoration-gray-300 cursor-help' : ''}`}
      title={summary.fullText}
    >
      {summary.shortText}
    </span>
  );
}

export function HomeTimeRangeCell({ start, end, emptyText = '未设置' }) {
  const { empty, startText, endText } = formatDateTimeRange(start, end, emptyText);
  if (empty) {
    return <span className="text-[12px] text-[#6b7487] whitespace-nowrap">{startText}</span>;
  }
  return (
    <div className="ops-tabular text-[12px] leading-4 text-[#111827] whitespace-nowrap">
      <div>{startText}</div>
      <div className="text-[#6b7487] mt-1">至 {endText}</div>
    </div>
  );
}

/**
 * 通用操作确认框（Portal 渲染，支持键盘 Esc 与长标题展示）
 */
export function HomeConfirmDialog({
  open,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  danger = false,
  onConfirm,
  onCancel,
}) {
  const confirmBtnRef = useRef(null);
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevFocus = document.activeElement;
    const target = danger ? cancelBtnRef.current : confirmBtnRef.current;
    target?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') {
        prevFocus.focus();
      }
    };
  }, [open, danger, onCancel]);

  if (!open) return null;

  return createPortal(
    <div
      className="ops-dialog-root fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-4"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="home-confirm-title"
        aria-describedby="home-confirm-desc"
        className="ops-modal-surface bg-white rounded-lg border border-gray-200 w-full max-w-[440px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
          <h3 id="home-confirm-title" className="text-[16px] leading-6 font-semibold text-[#111827]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="关闭确认弹窗"
            className="ops-btn-transition w-8 h-8 inline-flex items-center justify-center text-[#6b7487] hover:text-[#111827] rounded-md hover:bg-gray-100"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div id="home-confirm-desc" className="px-6 py-5 text-[13px] leading-5 text-[#4b5565] break-words">
          {message}
        </div>
        <div className="px-6 py-3 bg-[#f3f6fa] border-t border-gray-200 flex items-center justify-end gap-2">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="ops-btn-transition h-8 px-4 border border-gray-300 rounded-md text-[13px] text-[#4b5565] bg-white hover:bg-gray-50"
          >
            {cancelText}
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            onClick={onConfirm}
            className={`ops-btn-transition h-8 px-4 rounded-md text-[13px] font-medium text-white ${
              danger
                ? 'bg-[#dc2626] hover:bg-[#b91c1c]'
                : 'bg-[#1668c7] hover:bg-[#1256a6]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * 固定右侧行操作列中的按钮组 + Portal "更多" 菜单
 */
export function HomeOperationRowActions({ primaryActions = [], moreActions = [], twoColumns = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, placeTop: false });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const updateMenuPosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = 152;
    const estimatedHeight = moreActions.length * 36 + 8;
    const placeTop = rect.bottom + estimatedHeight + 12 > window.innerHeight && rect.top > estimatedHeight + 12;
    const left = Math.max(8, Math.min(window.innerWidth - menuWidth - 8, rect.right - menuWidth));
    const top = placeTop ? rect.top - 4 : rect.bottom + 4;
    setMenuPos({ top, left, placeTop });
  }, [moreActions.length]);

  const closeMenu = useCallback((returnFocus = false) => {
    setMenuOpen(false);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const openMenu = useCallback(
    (focusIndex = 0) => {
      updateMenuPosition();
      setMenuOpen(true);
      requestAnimationFrame(() => {
        const items = menuRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)');
        if (!items || items.length === 0) return;
        const targetIndex = focusIndex < 0 ? items.length - 1 : Math.min(focusIndex, items.length - 1);
        items[targetIndex]?.focus();
      });
    },
    [updateMenuPosition]
  );

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handlePointerDown = (e) => {
      if (triggerRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) {
        return;
      }
      closeMenu(false);
    };
    const handleScrollOrResize = () => {
      closeMenu(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [menuOpen, closeMenu]);

  const handleTriggerKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (menuOpen) {
        closeMenu(true);
      } else {
        openMenu(0);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openMenu(-1);
    } else if (e.key === 'Escape' && menuOpen) {
      e.preventDefault();
      closeMenu(true);
    }
  };

  const handleMenuKeyDown = (e) => {
    const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') || []);
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement);

    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === 'Tab') {
      closeMenu(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const toneClassMap = {
    primary: 'text-[#1668c7] hover:text-[#1256a6]',
    warning: 'text-[#9a5b13] hover:text-[#7c480e]',
    success: 'text-[#157347] hover:text-[#0f5132]',
    danger: 'text-[#b91c1c] hover:text-[#991b1b]',
    default: 'text-[#4b5565] hover:text-[#111827]',
  };

  return (
    <div className={twoColumns ? "inline-grid grid-cols-[auto_auto] justify-items-start gap-x-6 gap-y-1 leading-5" : "inline-flex items-center gap-2 whitespace-nowrap"}>
      {primaryActions.map((act) => (
        <button
          key={act.key}
          type="button"
          disabled={act.disabled}
          onClick={act.onClick}
          className={`ops-btn-transition text-[12px] font-medium hover:underline disabled:opacity-40 disabled:no-underline ${
            toneClassMap[act.tone || 'primary']
          }`}
        >
          {act.label}
        </button>
      ))}

      {moreActions.length > 0 && (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => (menuOpen ? closeMenu(false) : openMenu(0))}
          onKeyDown={handleTriggerKeyDown}
          className="ops-btn-transition inline-flex items-center gap-1 text-[12px] text-[#4b5565] hover:text-[#1668c7] px-1 py-1 rounded hover:bg-gray-100"
        >
          <span>更多</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      )}

      {menuOpen &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            tabIndex={-1}
            onKeyDown={handleMenuKeyDown}
            style={{
              position: 'fixed',
              left: `${menuPos.left}px`,
              top: `${menuPos.top}px`,
              transform: menuPos.placeTop ? 'translateY(-100%)' : 'none',
            }}
            className="ops-dialog-root ops-modal-surface z-[110] min-w-[152px] bg-white border border-gray-200 rounded-md py-1"
          >
            {moreActions.map((act) => (
              <button
                key={act.key}
                type="button"
                role="menuitem"
                disabled={act.disabled}
                onClick={() => {
                  closeMenu(false);
                  act.onClick?.();
                }}
                className={`ops-btn-transition w-full text-start px-3 h-9 text-[12px] flex items-center justify-between hover:bg-[#f3f6fa] disabled:opacity-40 ${
                  act.tone === 'danger' ? 'text-[#b91c1c] hover:bg-red-50' : 'text-[#111827]'
                }`}
              >
                <span>{act.label}</span>
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}

/**
 * 移出主工作区页尾的右上角测试/演示辅助入口
 */
export function HomeTestToolsMenu({
  isSimulatedReadError,
  onToggleReadError,
  isSimulatedSaveError,
  onToggleSaveError,
  onResetDemoData,
  extraActions = [],
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const hasActiveSim = Boolean(isSimulatedReadError || isSimulatedSaveError);

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`ops-btn-transition h-8 px-3 rounded-md text-[12px] border inline-flex items-center gap-1 ${
          hasActiveSim
            ? 'border-amber-300 bg-[#fef8ee] text-[#9a5b13] font-medium'
            : 'border-gray-300 bg-white text-[#4b5565] hover:text-[#111827] hover:bg-gray-50'
        }`}
      >
        <span>{hasActiveSim ? '异常模拟中' : '测试辅助'}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="ops-modal-surface absolute end-0 mt-2 w-[224px] bg-white rounded-md border border-gray-200 py-1 z-40 text-[12px]">
          <div className="px-3 py-2 text-[12px] text-[#6b7487] border-b border-gray-100">
            原型状态测试入口
          </div>
          {onToggleReadError && (
            <button
              type="button"
              onClick={() => {
                onToggleReadError();
                setOpen(false);
              }}
              className="ops-btn-transition w-full text-start px-3 h-9 hover:bg-[#f3f6fa] flex items-center justify-between text-[#111827]"
            >
              <span>模拟读取异常</span>
              <span className={`text-[12px] ${isSimulatedReadError ? 'text-[#b91c1c] font-medium' : 'text-[#6b7487]'}`}>
                {isSimulatedReadError ? '开启' : '关闭'}
              </span>
            </button>
          )}
          {onToggleSaveError && (
            <button
              type="button"
              onClick={() => {
                onToggleSaveError();
                setOpen(false);
              }}
              className="ops-btn-transition w-full text-start px-3 h-9 hover:bg-[#f3f6fa] flex items-center justify-between text-[#111827]"
            >
              <span>模拟保存失败</span>
              <span className={`text-[12px] ${isSimulatedSaveError ? 'text-[#b91c1c] font-medium' : 'text-[#6b7487]'}`}>
                {isSimulatedSaveError ? '开启' : '关闭'}
              </span>
            </button>
          )}
          {onResetDemoData && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onResetDemoData();
              }}
              className="ops-btn-transition w-full text-start px-3 h-9 hover:bg-[#f3f6fa] flex items-center text-[#111827]"
            >
              重置当前模块数据
            </button>
          )}
          {extraActions.map((act) => (
            <button
              key={act.key}
              type="button"
              onClick={() => {
                setOpen(false);
                act.onClick?.();
              }}
              className="ops-btn-transition w-full text-start px-3 h-9 hover:bg-[#f3f6fa] flex items-center text-[#111827]"
            >
              {act.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * 统一分页面脚（全页仅在此处展示一次“共 N 条”）
 */
export function HomeOperationPagination({
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  return (
    <div className="ops-pagination flex items-center justify-between flex-wrap gap-3 mt-4 text-[13px] text-[#4b5565]">
      <div className="flex items-center gap-3">
        <span className="ops-tabular">共 {totalItems} 条</span>
        {totalItems > 0 && (
          <select
            aria-label="每页显示条数"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-8 px-2 border border-gray-300 rounded-md text-[12px] bg-white text-[#111827] focus:outline-none"
          >
            <option value={5}>5 条/页</option>
            <option value={10}>10 条/页</option>
            <option value={20}>20 条/页</option>
          </select>
        )}
      </div>

      {totalItems > 0 && (
        <div className="flex items-center gap-2 ops-tabular">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            className="ops-btn-transition h-8 px-3 border border-gray-300 bg-white rounded-md text-[12px] hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white"
          >
            上一页
          </button>
          <span className="h-8 px-3 inline-flex items-center bg-[#1668c7] text-white rounded-md text-[12px] font-medium">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            className="ops-btn-transition h-8 px-3 border border-gray-300 bg-white rounded-md text-[12px] hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
