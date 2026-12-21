import React from 'react';

// 列表空数据与筛选无结果分别提供可执行下一步。
export default function UnslopEmptyState({ filtered, noun, onReset, onAdd }) {
  const action = filtered ? onReset : onAdd;
  return (
    <div className="unslop-empty" role="status">
      <p className="unslop-empty-title">{filtered ? `没有找到符合条件的${noun}` : `暂无${noun}`}</p>
      <p className="unslop-empty-description">
        {filtered
          ? '可以调整或清除筛选条件后重试'
          : onAdd
          ? `点击新增${noun}后将在这里展示`
          : '产生记录后将在这里展示'}
      </p>
      {action && (
        <button type="button" onClick={action} className="unslop-empty-action">
          {filtered ? '清除筛选' : `新增${noun}`}
        </button>
      )}
    </div>
  );
}
