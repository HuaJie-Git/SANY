import React, { useEffect, useRef } from 'react';
import { getLangRowStatus } from './homeOperationHelpers';

const VALID_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function ChevronIcon({ expanded }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={`ops-btn-transition shrink-0 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function CoverUploadControls({
  lang,
  coverLabel,
  coverValue,
  coverError,
  thumbClassName,
  compact = false,
  inputRef,
  onFileChange,
  onTriggerUpload,
  onRemoveCover,
  onClearError,
}) {
  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        tabIndex={-1}
        accept="image/png,image/jpeg,image/webp"
        aria-label={`上传 ${lang.label} ${coverLabel}`}
        onChange={onFileChange}
        className="sr-only"
      />

      <div className={`flex items-center ${compact ? 'gap-2' : 'gap-3'} flex-wrap`}>
        {coverValue && (
          <img
            src={coverValue}
            alt={`${lang.label} 配图预览`}
            className={`${thumbClassName} object-cover rounded border border-gray-200 bg-white shrink-0`}
          />
        )}
        <button
          type="button"
          onClick={onTriggerUpload}
          className="ops-btn-transition h-8 px-3 border border-gray-300 bg-white rounded-md text-[12px] text-[#111827] hover:bg-gray-50 whitespace-nowrap"
        >
          {coverError ? '重试上传' : coverValue ? '更换图片' : '上传图片'}
        </button>
        {coverValue && (
          <button
            type="button"
            onClick={onRemoveCover}
            className="ops-btn-transition h-8 px-3 border border-gray-300 bg-white rounded-md text-[12px] text-[#b91c1c] hover:bg-red-50 whitespace-nowrap"
          >
            清除图片
          </button>
        )}
      </div>

      {coverError && (
        <div
          role="alert"
          className={`flex items-center gap-3 flex-wrap text-[12px] text-[#b91c1c] ${compact ? 'mt-1.5' : 'mt-2'}`}
        >
          <span>{coverError}</span>
          <button
            type="button"
            onClick={onClearError}
            className="underline text-[#4b5565] hover:text-[#111827]"
          >
            清除错误
          </button>
        </div>
      )}
    </div>
  );
}

export default function HomeOperationLangList({
  idPrefix = 'ops',
  sectionRef = null,
  languages = {},
  nonDefaultLangs = [],
  titleField = 'title',
  titleLabel = '标题',
  titleMaxLength = undefined,
  showCover = false,
  inlineCover = false,
  coverAspect = 'landscape',
  coverLabel = '独立配图',
  showBody = false,
  bodyField = 'bodyText',
  bodyLabel = '正文说明',
  bodyRows = 3,
  bodyPlaceholder = '',
  expandedLangs = {},
  onExpandedLangsChange,
  langErrors = {},
  onChangeField,
  onSetCoverError,
}) {
  const fileInputRefs = useRef({});
  const uploadSeqRef = useRef({});
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isInlineCover = Boolean(showCover && inlineCover);
  const extraFields = [
    ...(showCover ? ['cover'] : []),
    ...(showBody ? [bodyField] : []),
  ];

  const allExpanded =
    !isInlineCover &&
    nonDefaultLangs.length > 0 &&
    nonDefaultLangs.every((lang) => Boolean(expandedLangs[lang.code]));

  const handleToggleAll = () => {
    if (!onExpandedLangsChange || isInlineCover) return;
    if (allExpanded) {
      onExpandedLangsChange({});
      return;
    }
    const next = {};
    nonDefaultLangs.forEach((lang) => {
      next[lang.code] = true;
    });
    onExpandedLangsChange(next);
  };

  const handleToggleRow = (langCode) => {
    if (!onExpandedLangsChange || isInlineCover) return;
    onExpandedLangsChange((prev) => ({
      ...prev,
      [langCode]: !prev?.[langCode],
    }));
  };

  const handleFileChange = (langCode, event) => {
    const file = event.target.files?.[0];
    if (event.target) {
      event.target.value = '';
    }
    if (!file) return;

    if (!VALID_IMAGE_TYPES.has(file.type)) {
      onSetCoverError?.(langCode, '仅支持 PNG / JPG / WEBP 图片格式');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      onSetCoverError?.(langCode, '图片大小不得超过 5MB');
      return;
    }

    const nextSeq = (uploadSeqRef.current[langCode] || 0) + 1;
    uploadSeqRef.current[langCode] = nextSeq;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      if (!mountedRef.current || uploadSeqRef.current[langCode] !== nextSeq) {
        return;
      }
      const dataUrl = loadEvent.target?.result;
      if (typeof dataUrl === 'string' && dataUrl) {
        onChangeField?.(langCode, 'cover', dataUrl);
        onSetCoverError?.(langCode, '');
      } else {
        onSetCoverError?.(langCode, '图片读取失败，请重新选择');
      }
    };
    reader.onerror = () => {
      if (!mountedRef.current || uploadSeqRef.current[langCode] !== nextSeq) {
        return;
      }
      onSetCoverError?.(langCode, '图片读取失败，请重新选择');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveCover = (langCode) => {
    uploadSeqRef.current[langCode] = (uploadSeqRef.current[langCode] || 0) + 1;
    onChangeField?.(langCode, 'cover', '');
    onSetCoverError?.(langCode, '');
    if (fileInputRefs.current[langCode]) {
      fileInputRefs.current[langCode].value = '';
    }
  };

  const shortTitleHeader = titleField === 'name' ? '券名' : '标题';
  const showDetailSection = showCover || showBody;
  const inlineThumbClass = coverAspect === 'vertical' ? 'w-8 h-12' : 'w-16 h-9';

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-label="其他语言版本清单"
      className="ops-lang-section focus:outline-none"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-[13px] font-medium text-[#111827]">
              其他语言版本
            </h4>
            <span className="text-[12px] text-[#6b7487]">
              留空沿用中文
            </span>
          </div>
        </div>

        {!isInlineCover && (
          <button
            type="button"
            onClick={handleToggleAll}
            className="ops-btn-transition h-8 px-3 border border-gray-300 bg-white rounded-md text-[12px] font-medium text-[#4b5565] hover:bg-gray-50 shrink-0"
          >
            {allExpanded ? '收起全部' : '展开全部'}
          </button>
        )}
      </div>

      <div className="ops-lang-list mt-2">
        <div
          className={`ops-lang-grid ops-lang-table-head ${
            isInlineCover ? 'ops-lang-grid--inline-cover ops-lang-table-head--inline-cover' : ''
          }`}
          aria-hidden="true"
        >
          <div className="ops-col-lang">语言</div>
          <div className="ops-col-title">{shortTitleHeader}</div>
          {isInlineCover ? (
            <div className="ops-col-cover">{coverLabel}</div>
          ) : (
            <div className="ops-col-action">详情</div>
          )}
        </div>

        {nonDefaultLangs.map((lang) => {
          const langData = languages?.[lang.code] || {};
          const rowStatus = getLangRowStatus(langData, { titleField, extraFields });
          const rowErr = langErrors?.[lang.code] || {};
          const isExpanded = !isInlineCover && Boolean(expandedLangs[lang.code]);
          const hasRowError = Boolean(rowErr.cover);
          const panelId = `${idPrefix}-lang-panel-${lang.code}`;
          const titleInputId = `${idPrefix}-lang-title-${lang.code}`;
          const bodyInputId = `${idPrefix}-lang-body-${lang.code}`;
          const hasFilledExtras = rowStatus.filledExtras.length > 0;
          const rowStateClass = hasRowError
            ? 'ops-lang-row-error'
            : rowStatus.code === 'partial_fallback'
              ? 'ops-lang-row-warning'
              : '';

          return (
            <div
              key={lang.code}
              data-lang-code={lang.code}
              className={`ops-lang-row ${rowStateClass}`}
            >
              <div
                className={`ops-lang-grid ops-lang-row-main ${
                  isInlineCover ? 'ops-lang-grid--inline-cover' : ''
                }`}
              >
                <div className="ops-col-lang">
                  <label
                    htmlFor={titleInputId}
                    className="block text-[12px] font-medium text-[#111827] leading-5 break-words"
                  >
                    {lang.label}
                  </label>
                </div>

                <div className="ops-col-title">
                  <input
                    id={titleInputId}
                    type="text"
                    maxLength={titleMaxLength}
                    dir={lang.dir || 'ltr'}
                    lang={lang.code}
                    value={langData[titleField] || ''}
                    onChange={(e) => onChangeField?.(lang.code, titleField, e.target.value)}
                    aria-label={`${lang.label}${titleLabel}`}
                    className={`ops-rtl-scope w-full h-8 px-3 border rounded text-[13px] bg-white focus:outline-none focus:border-[#1668c7] ${
                      rowStatus.usesFallback ? 'border-gray-200' : 'border-gray-300'
                    }`}
                  />
                </div>

                {isInlineCover ? (
                  <div className="ops-col-cover">
                    <CoverUploadControls
                      lang={lang}
                      coverLabel={coverLabel}
                      coverValue={langData.cover}
                      coverError={rowErr.cover}
                      thumbClassName={inlineThumbClass}
                      compact
                      inputRef={(el) => {
                        fileInputRefs.current[lang.code] = el;
                      }}
                      onFileChange={(e) => handleFileChange(lang.code, e)}
                      onTriggerUpload={() => fileInputRefs.current[lang.code]?.click()}
                      onRemoveCover={() => handleRemoveCover(lang.code)}
                      onClearError={() => onSetCoverError?.(lang.code, '')}
                    />
                    {rowStatus.code === 'partial_fallback' && (
                      <div className="mt-1.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded border border-[#f2d0a7] bg-[#fdf3e7] text-[#9a5b13] text-[12px] font-medium leading-4 whitespace-nowrap">
                          缺{shortTitleHeader}，仍用中文
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="ops-col-action flex items-center gap-2 shrink-0">
                    {hasRowError ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded border border-[#fca5a5] bg-[#fef2f2] text-[#b91c1c] text-[12px] font-medium leading-4 whitespace-nowrap">
                        图片有误
                      </span>
                    ) : rowStatus.code === 'partial_fallback' ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded border border-[#f2d0a7] bg-[#fdf3e7] text-[#9a5b13] text-[12px] font-medium leading-4 whitespace-nowrap">
                        缺{shortTitleHeader}，仍用中文
                      </span>
                    ) : null}

                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      aria-label={`${lang.label}${isExpanded ? '收起细节' : '展开细节'}`}
                      title={hasFilledExtras && !isExpanded ? '已配置独立细节' : undefined}
                      onClick={() => handleToggleRow(lang.code)}
                      className={`ops-btn-transition inline-flex items-center justify-center gap-1 h-8 px-2 border rounded text-[12px] whitespace-nowrap ${
                        hasRowError
                          ? 'bg-white border-[#fca5a5] text-[#b91c1c] hover:bg-red-50'
                          : hasFilledExtras && !isExpanded
                            ? 'bg-[#eef5fc] border-[#bfdbfe] text-[#1668c7] hover:bg-blue-100'
                            : 'bg-white border-gray-300 text-[#4b5565] hover:bg-gray-50'
                      }`}
                    >
                      {hasFilledExtras && !isExpanded && !hasRowError && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1668c7] shrink-0" aria-hidden="true" />
                      )}
                      <ChevronIcon expanded={isExpanded} />
                    </button>
                  </div>
                )}
              </div>

              {!isInlineCover && !isExpanded && hasRowError && (
                <p role="alert" className="px-3 pb-2 text-[#b91c1c] text-[12px]">
                  {rowErr.cover}
                </p>
              )}

              {isExpanded && (
                <div
                  id={panelId}
                  className="border-t border-gray-200 bg-[#f8fafc] p-3 space-y-3"
                >
                  {showCover && (
                    <div>
                      <span className="block text-[12px] font-medium text-[#111827] mb-1">
                        {coverLabel}
                      </span>
                      <CoverUploadControls
                        lang={lang}
                        coverLabel={coverLabel}
                        coverValue={langData.cover}
                        coverError={rowErr.cover}
                        thumbClassName="w-24 h-14"
                        inputRef={(el) => {
                          fileInputRefs.current[lang.code] = el;
                        }}
                        onFileChange={(e) => handleFileChange(lang.code, e)}
                        onTriggerUpload={() => fileInputRefs.current[lang.code]?.click()}
                        onRemoveCover={() => handleRemoveCover(lang.code)}
                        onClearError={() => onSetCoverError?.(lang.code, '')}
                      />
                    </div>
                  )}

                  {showBody && (
                    <div>
                      <label
                        htmlFor={bodyInputId}
                        className="block text-[12px] font-medium text-[#111827] mb-1"
                      >
                        {bodyLabel}
                      </label>
                      <textarea
                        id={bodyInputId}
                        rows={bodyRows}
                        dir={lang.dir || 'ltr'}
                        lang={lang.code}
                        value={langData[bodyField] || ''}
                        onChange={(e) => onChangeField?.(lang.code, bodyField, e.target.value)}
                        aria-label={`${lang.label}${bodyLabel}`}
                        placeholder={bodyPlaceholder || undefined}
                        className="ops-rtl-scope w-full p-3 border border-gray-300 rounded-md text-[13px] bg-white focus:outline-none focus:border-[#1668c7]"
                      />
                    </div>
                  )}

                  {!showDetailSection && (
                    <div className="text-[12px] text-[#6b7487]">
                      当前纯展示模式下无可编辑附加项
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
