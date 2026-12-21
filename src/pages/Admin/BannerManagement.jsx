import React, { useState, useCallback } from 'react';
import HomeOperationModule from './HomeOperationModule';
import { HOME_MODULES } from '../../admin/homeOperationStorage';
import { HomeConfirmDialog } from './HomeOperationShared';
import './unslop-operations.css';

const PLACEMENTS = [
  { key: 'banner', label: '首页轮播广告' },
  { key: 'splash', label: '启动开屏广告' },
];

/**
 * 广告管理页面（R-009）
 * 广告位页签确定当前上下文；切换广告位时保护未保存弹窗修改
 */
const BannerManagement = () => {
  const [activePlacement, setActivePlacement] = useState('banner');
  const [isChildDirty, setIsChildDirty] = useState(false);
  const [pendingPlacement, setPendingPlacement] = useState(null);

  const currentConfig = HOME_MODULES[activePlacement];

  const handleRequestSwitch = (targetKey) => {
    if (targetKey === activePlacement) return;
    if (isChildDirty) {
      setPendingPlacement(targetKey);
      return;
    }
    setActivePlacement(targetKey);
  };

  const handleConfirmSwitch = useCallback(() => {
    if (!pendingPlacement) return;
    setIsChildDirty(false);
    setActivePlacement(pendingPlacement);
    setPendingPlacement(null);
  }, [pendingPlacement]);

  return (
    <div className="p-6 unslop-operations">
      <div className="mb-4">
        <h1>广告管理</h1>
      </div>

      {/* 广告位页签 */}
      <div
        role="tablist"
        aria-label="广告位切换"
        className="flex items-center gap-6 border-b border-gray-200 mb-4 text-[14px]"
      >
        {PLACEMENTS.map((tab) => {
          const isActive = activePlacement === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleRequestSwitch(tab.key)}
              className={`ops-btn-transition pb-3 font-medium border-b-2 whitespace-nowrap ${
                isActive
                  ? 'border-[#1668c7] text-[#1668c7]'
                  : 'border-transparent text-[#4b5565] hover:text-[#111827]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <HomeOperationModule
        key={activePlacement}
        moduleConfig={currentConfig}
        isNested={true}
        onDirtyStateChange={setIsChildDirty}
      />

      <HomeConfirmDialog
        open={Boolean(pendingPlacement)}
        title="切换广告位"
        message="当前编辑窗口有未保存修改，切换广告位将放弃当前更改，是否继续"
        confirmText="放弃并切换"
        cancelText="继续编辑"
        danger
        onConfirm={handleConfirmSwitch}
        onCancel={() => setPendingPlacement(null)}
      />
    </div>
  );
};

export default BannerManagement;
