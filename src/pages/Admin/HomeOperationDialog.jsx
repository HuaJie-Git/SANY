import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  SUPPORTED_LANGUAGES,
  TARGET_REGIONS,
  getCouponTemplates,
} from '../../admin/homeOperationStorage';
import { HomeConfirmDialog } from './HomeOperationShared';
import { HomeAppPreviewSimulator } from './HomeOperationPreviewModal';
import HomeOperationLangList from './HomeOperationLangList';
import {
  REGION_NAME_MAP,
  getLanguageListSummary,
  normalizeLanguageEntries,
  validateDestinationLink,
} from './homeOperationHelpers';

const NON_DEFAULT_LANGUAGES = SUPPORTED_LANGUAGES.filter((lang) => lang.code !== 'zh-CN');

/**
 * 首页运营新增/编辑弹窗（R-010 同页多语言编辑）
 */
const HomeOperationDialog = ({
  open,
  item,
  moduleConfig,
  validateOnOpen = false,
  onSave,
  onClose,
  onDirtyChange,
}) => {
  const isEdit = Boolean(item);
  const fileInputRef = useRef(null);
  const titleInputRef = useRef(null);
  const linkInputRef = useRef(null);
  const durationInputRef = useRef(null);
  const eventStartRef = useRef(null);
  const regionSectionRef = useRef(null);
  const startInputRef = useRef(null);
  const langSectionRef = useRef(null);
  const zhUploadSeqRef = useRef(0);
  const isMountedRef = useRef(true);

  const prevOpenRef = useRef(false);
  const currentEditingIdRef = useRef(null);

  const [showPreview, setShowPreview] = useState(false);
  const [expandedLangs, setExpandedLangs] = useState({});
  const [langErrors, setLangErrors] = useState({});
  const [simTenantRegion, setSimTenantRegion] = useState('CN');
  const [simUserRegion, setSimUserRegion] = useState('CN');
  const [simLanguage, setSimLanguage] = useState('zh-CN');
  const [simStatus, setSimStatus] = useState('auto');
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const couponTemplates = useMemo(() => {
    try {
      return getCouponTemplates();
    } catch {
      return [];
    }
  }, []);

  const initialDataRef = useRef({
    title: '',
    cover: '',
    link: '',
    start: '',
    end: '',
    sort: 100,
    targetRegions: ['ALL'],
    targetRegion: 'ALL',
    destinationType: 'H5外链',
    eventStart: '',
    eventEnd: '',
    bodyText: '',
    offerSummary: '',
    source: '',
    linkedCouponTemplateId: '',
    displayDuration: 5,
    allowSkip: true,
    frequency: '每日首次',
    languages: {},
  });

  const [formData, setFormData] = useState({ ...initialDataRef.current });
  const [errors, setErrors] = useState({});
  const [storageError, setStorageError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [submitSucceeded, setSubmitSucceeded] = useState(false);

  const lastSubmitIsDraftRef = useRef(false);
  const submitSucceededRef = useRef(false);

  const runValidation = useCallback(
    (data, isDraft) => {
      const newErrors = {};

      if (!data.title || !data.title.trim()) {
        newErrors.title = '请输入中文主标题（默认主文案必填）';
      }

      if (moduleConfig.key === 'splash') {
        const duration = Number(data.displayDuration);
        if (Number.isNaN(duration) || duration < 1 || duration > 10) {
          newErrors.displayDuration = '开屏展示时长须在 1 到 10 秒之间';
        }
      }

      if (!isDraft && (moduleConfig.key === 'banner' || moduleConfig.key === 'splash')) {
        const linkErr = validateDestinationLink(data.destinationType, data.link);
        if (linkErr) {
          newErrors.link = linkErr;
        }
      } else if (data.link && data.destinationType !== '纯展示' && data.destinationType !== '不跳转') {
        const linkErr = validateDestinationLink(data.destinationType, data.link);
        if (linkErr && (data.destinationType === 'H5外链' || data.destinationType === '站内页面')) {
          newErrors.link = linkErr;
        }
      }

      if (moduleConfig.key === 'activity') {
        const hasStart = Boolean(data.eventStart);
        const hasEnd = Boolean(data.eventEnd);
        if (!isDraft && hasStart !== hasEnd) {
          newErrors.eventTime = '活动举办时间须同时填写开始与结束时间，或均留空';
        } else if (hasStart && hasEnd && new Date(data.eventStart) >= new Date(data.eventEnd)) {
          newErrors.eventTime = '活动结束时间须晚于开始时间';
        }
      }

      if (!isDraft) {
        if (!data.targetRegions || data.targetRegions.length === 0) {
          newErrors.targetRegions = '请至少选择一个投放国区（全球投放请勾选“全球通用”）';
        }
        if (!data.start || !data.end) {
          newErrors.time = '发布内容必须填写展示开始与结束时间';
        } else {
          const startDate = new Date(data.start);
          const endDate = new Date(data.end);
          const now = new Date();
          if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
            newErrors.time = '请选择有效的时间格式';
          } else if (endDate <= startDate) {
            newErrors.time = '展示结束时间须晚于开始时间';
          } else if (endDate <= now) {
            newErrors.time = '展示结束时间已过期，请调整为晚于当前时间';
          }
        }
      } else if (data.start && data.end && new Date(data.end) <= new Date(data.start)) {
        newErrors.time = '展示结束时间须晚于开始时间';
      }

      return newErrors;
    },
    [moduleConfig.key]
  );

  const focusFirstError = useCallback((newErrors) => {
    const order = ['title', 'displayDuration', 'link', 'eventTime', 'targetRegions', 'time'];
    const firstKey = order.find((k) => newErrors[k]);
    if (!firstKey) return;

    if (firstKey === 'title') {
      requestAnimationFrame(() => {
        titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        titleInputRef.current?.focus();
      });
      return;
    }

    const refMap = {
      displayDuration: durationInputRef,
      link: linkInputRef,
      eventTime: eventStartRef,
      targetRegions: regionSectionRef,
      time: startInputRef,
    };
    const targetEl = refMap[firstKey]?.current;
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (typeof targetEl.focus === 'function') {
        targetEl.focus();
      }
    }
  }, []);

  useEffect(() => {
    if (open) {
      const isNewOpen = !prevOpenRef.current;
      const isDifferentItem = item?.id !== currentEditingIdRef.current;

      if (isNewOpen || isDifferentItem) {
        currentEditingIdRef.current = item?.id || null;
        const initialRegions = Array.isArray(item?.targetRegions) && item.targetRegions.length > 0
          ? item.targetRegions.map((s) => String(s).trim()).filter(Boolean)
          : typeof item?.targetRegion === 'string' && item.targetRegion.trim()
          ? item.targetRegion.split(',').map((s) => s.trim()).filter(Boolean)
          : [];
        const resolvedRegions = initialRegions.length > 0 ? initialRegions : item ? [] : ['ALL'];

        const rawDestType = item?.extra?.destinationType || 'H5外链';
        const initial = {
          title: item?.title || '',
          cover: item?.cover || '',
          link: item?.link || '',
          start: item?.start || '',
          end: item?.end || '',
          sort: item?.sort !== undefined ? item.sort : 100,
          targetRegions: resolvedRegions,
          targetRegion: resolvedRegions.join(','),
          destinationType: rawDestType === '不跳转' ? '纯展示' : rawDestType,
          eventStart: item?.extra?.eventStart || '',
          eventEnd: item?.extra?.eventEnd || '',
          bodyText: item?.extra?.bodyText || '',
          offerSummary: item?.extra?.offerSummary || '',
          source: item?.extra?.source || '',
          linkedCouponTemplateId: item?.extra?.linkedCouponTemplateId || '',
          displayDuration: item?.extra?.displayDuration || 5,
          allowSkip: item?.extra?.allowSkip !== undefined ? item.extra.allowSkip : true,
          frequency: item?.extra?.frequency || '每日首次',
          languages: item?.languages ? JSON.parse(JSON.stringify(item.languages)) : {},
        };

        initialDataRef.current = initial;
        setFormData(initial);
        setStorageError('');
        setIsDirty(false);
        setSubmitSucceeded(false);
        submitSucceededRef.current = false;
        setDiscardConfirmOpen(false);
        setExpandedLangs({});
        setSimLanguage('zh-CN');
        onDirtyChange?.(false);

        if (validateOnOpen) {
          const initErrs = runValidation(initial, false);
          setErrors(initErrs);
          setLangErrors({});
          requestAnimationFrame(() => focusFirstError(initErrs));
        } else {
          setErrors({});
          setLangErrors({});
        }
      }
    }
    prevOpenRef.current = open;
  }, [open, item, validateOnOpen, onDirtyChange, runValidation, focusFirstError]);

  const handleRequestClose = useCallback(() => {
    if (isDirty) {
      setDiscardConfirmOpen(true);
      return;
    }
    setIsDirty(false);
    onDirtyChange?.(false);
    onClose();
  }, [isDirty, onDirtyChange, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !discardConfirmOpen) {
        e.stopPropagation();
        handleRequestClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, discardConfirmOpen, handleRequestClose]);

  const updateField = useCallback(
    (field, value) => {
      setFormData((prev) => {
        const next = { ...prev, [field]: value };
        if (field === 'destinationType' && value === '纯展示') {
          next.link = '';
        }
        return next;
      });
      setIsDirty(true);
      onDirtyChange?.(true);
      setErrors((prev) => {
        if (!prev[field] && !(field === 'destinationType' && prev.link)) return prev;
        const next = { ...prev };
        delete next[field];
        if (field === 'destinationType') delete next.link;
        return next;
      });
    },
    [onDirtyChange]
  );

  const updateLanguageField = useCallback(
    (langCode, field, value) => {
      setFormData((prev) => {
        const existingLang = prev.languages?.[langCode] || {};
        return {
          ...prev,
          languages: {
            ...prev.languages,
            [langCode]: {
              ...existingLang,
              [field]: value,
            },
          },
        };
      });
      setIsDirty(true);
      onDirtyChange?.(true);
    },
    [onDirtyChange]
  );

  const handleSetLangCoverError = useCallback((langCode, msg) => {
    setLangErrors((prev) => {
      const cur = prev[langCode] || {};
      if (!msg) {
        if (!cur.cover) return prev;
        const nextRow = { ...cur };
        delete nextRow.cover;
        const next = { ...prev };
        if (Object.keys(nextRow).length === 0) delete next[langCode];
        else next[langCode] = nextRow;
        return next;
      }
      return {
        ...prev,
        [langCode]: { ...cur, cover: msg },
      };
    });
  }, []);

  const handleToggleRegion = (code) => {
    setFormData((prev) => {
      let nextRegions = [...(prev.targetRegions || [])];
      if (code === 'ALL') {
        nextRegions = ['ALL'];
      } else {
        nextRegions = nextRegions.filter((r) => r !== 'ALL');
        if (nextRegions.includes(code)) {
          nextRegions = nextRegions.filter((r) => r !== code);
        } else {
          nextRegions.push(code);
        }
      }
      return {
        ...prev,
        targetRegions: nextRegions,
        targetRegion: nextRegions.join(','),
      };
    });
    setIsDirty(true);
    onDirtyChange?.(true);
    setErrors((prev) => {
      if (!prev.targetRegions) return prev;
      const next = { ...prev };
      delete next.targetRegions;
      return next;
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (e.target) {
      e.target.value = '';
    }
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setErrors((prev) => ({ ...prev, cover: '仅支持 PNG / JPG / WEBP 图片格式' }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, cover: '图片大小不得超过 5MB' }));
      return;
    }

    const seq = (zhUploadSeqRef.current += 1);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (!isMountedRef.current || zhUploadSeqRef.current !== seq) return;
      const dataUrl = event.target?.result;
      if (typeof dataUrl === 'string' && dataUrl) {
        updateField('cover', dataUrl);
        setErrors((prev) => {
          const next = { ...prev };
          delete next.cover;
          return next;
        });
      } else {
        setErrors((prev) => ({ ...prev, cover: '图片读取失败，请重新选择' }));
      }
    };
    reader.onerror = () => {
      if (!isMountedRef.current || zhUploadSeqRef.current !== seq) return;
      setErrors((prev) => ({ ...prev, cover: '图片读取失败，请重新选择' }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveCover = () => {
    zhUploadSeqRef.current += 1;
    updateField('cover', '');
    setErrors((prev) => {
      if (!prev.cover) return prev;
      const next = { ...prev };
      delete next.cover;
      return next;
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (isDraft) => {
    if (isSubmitting || submitSucceededRef.current) return;
    setStorageError('');
    lastSubmitIsDraftRef.current = Boolean(isDraft);

    const nextErrors = runValidation(formData, isDraft);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanLink = formData.destinationType === '纯展示' ? '' : formData.link.trim();
      const extra = {};
      if (moduleConfig.key === 'banner') {
        extra.destinationType = formData.destinationType === '纯展示' ? '不跳转' : formData.destinationType;
      } else if (moduleConfig.key === 'splash') {
        extra.destinationType = formData.destinationType === '纯展示' ? '不跳转' : formData.destinationType;
        extra.displayDuration = Number(formData.displayDuration) || 5;
        extra.allowSkip = Boolean(formData.allowSkip);
        extra.frequency = formData.frequency || '每日首次';
      } else if (moduleConfig.key === 'activity') {
        extra.eventStart = formData.eventStart;
        extra.eventEnd = formData.eventEnd;
        extra.bodyText = formData.bodyText;
        extra.linkedCouponTemplateId = formData.linkedCouponTemplateId;
        if (item?.extra?.views !== undefined) extra.views = item.extra.views;
        else if (item?.views !== undefined) extra.views = item.views;
      } else if (moduleConfig.key === 'news') {
        extra.source = formData.source;
        extra.bodyText = formData.bodyText;
        if (item?.extra?.views !== undefined) extra.views = item.extra.views;
        else if (item?.views !== undefined) extra.views = item.views;
      }

      const languages = normalizeLanguageEntries(formData.languages, {
        trimFields: ['title'],
      });
      languages['zh-CN'] = {
        ...(formData.languages?.['zh-CN'] || {}),
        title: formData.title.trim(),
        cover: formData.cover,
        link: cleanLink,
        bodyText: formData.bodyText,
        source: formData.source,
        offerSummary: formData.offerSummary,
      };

      const payload = {
        id: item?.id,
        title: formData.title.trim(),
        cover: formData.cover,
        link: cleanLink,
        start: formData.start,
        end: formData.end,
        sort: Number(formData.sort) || 100,
        targetRegions: formData.targetRegions,
        targetRegion: formData.targetRegions.includes('ALL') ? 'ALL' : formData.targetRegions.join(','),
        languages,
        extra,
      };

      await onSave(payload, isDraft);
      submitSucceededRef.current = true;
      setSubmitSucceeded(true);
      setIsDirty(false);
      onDirtyChange?.(false);
      onClose();
    } catch {
      setStorageError(isDraft ? '保存失败，请重试' : '发布失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBannerOrSplash = moduleConfig.key === 'banner' || moduleConfig.key === 'splash';
  const isActivity = moduleConfig.key === 'activity';
  const isNews = moduleConfig.key === 'news';

  const langSummary = useMemo(
    () =>
      getLanguageListSummary(formData.languages, NON_DEFAULT_LANGUAGES, {
        titleField: 'title',
        extraFields: ['cover', ...(isActivity || isNews ? ['bodyText'] : [])],
      }),
    [formData.languages, isActivity, isNews]
  );

  const previewItemData = useMemo(() => {
    const cleanPreviewLink = formData.destinationType === '纯展示' ? '' : formData.link.trim();
    const normalizedLanguages = normalizeLanguageEntries(formData.languages, {
      trimFields: ['title'],
    });
    normalizedLanguages['zh-CN'] = {
      ...(normalizedLanguages['zh-CN'] || {}),
      title: formData.title.trim(),
      cover: formData.cover,
      link: cleanPreviewLink,
      bodyText: formData.bodyText,
      source: formData.source,
      offerSummary: formData.offerSummary,
    };
    return {
      ...formData,
      title: formData.title.trim(),
      link: cleanPreviewLink,
      languages: normalizedLanguages,
    };
  }, [formData]);

  if (!open) return null;

  const section1Title = isActivity
    ? '活动内容（简体中文）'
    : isNews
    ? '资讯内容（简体中文）'
    : '广告内容（简体中文）与跳转';

  const section3Title = isNews ? '发布与展示排期' : isActivity ? '首页展示排期与排序' : '投放排期与顺序';

  return (
    <div
      className="ops-dialog-root fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
      onClick={handleRequestClose}
    >
      <div
        className={`ops-modal-surface bg-white rounded-lg w-full flex flex-col my-auto border border-gray-200 transition-[opacity,transform] duration-150 ${
          showPreview ? 'max-w-[1160px] max-h-[92vh]' : 'ops-modal-adaptive max-h-[92vh]'
        }`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="home-op-dialog-title"
      >
        {/* 头部 */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-3 shrink-0">
          <h2 id="home-op-dialog-title" className="text-[16px] font-semibold text-[#111827] truncate">
            {isEdit ? '编辑' : '新建'}{moduleConfig.label}
          </h2>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              aria-expanded={showPreview}
              className={`ops-btn-transition h-8 px-3 rounded-md text-[12px] border inline-flex items-center gap-2 ${
                showPreview
                  ? 'bg-[#eef5fc] border-[#1668c7] text-[#1668c7] font-medium'
                  : 'bg-white border-gray-300 text-[#4b5565] hover:bg-gray-50'
              }`}
            >
              <span>{showPreview ? '收起预览' : 'APP 预览'}</span>
            </button>

            <button
              type="button"
              className="ops-btn-transition w-8 h-8 inline-flex items-center justify-center text-[#6b7487] hover:text-[#111827] rounded-md hover:bg-gray-100"
              onClick={handleRequestClose}
              aria-label="关闭弹窗"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* 主体 */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col md:flex-row">
          <div className="ops-form-scroll flex-1 min-w-0 min-h-0 p-4 sm:p-6 overflow-y-auto space-y-6 text-[13px]">
            {storageError && (
              <div role="alert" className="shrink-0 bg-red-50 border border-red-200 rounded-md p-3 text-[12px] text-[#b91c1c] flex items-center justify-between gap-3">
                <span>{storageError}（已保留当前输入）</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    className="ops-btn-transition h-8 px-3 bg-[#dc2626] hover:bg-[#b91c1c] text-white rounded-md text-[12px] font-medium"
                    onClick={() => handleSubmit(lastSubmitIsDraftRef.current)}
                  >
                    重试{lastSubmitIsDraftRef.current ? '保存' : '发布'}
                  </button>
                  <button
                    type="button"
                    className="text-[#4b5565] hover:text-[#111827] text-[12px] px-2"
                    onClick={() => setStorageError('')}
                  >
                    关闭
                  </button>
                </div>
              </div>
            )}

            <div className={`ops-form-top-grid ${showPreview ? '' : 'ops-form-top-grid--split'}`}>
              <div className="ops-form-top-col">
                {/* 分组 1 */}
                <section>
                  <h3 className="text-[14px] font-medium text-[#111827] border-s-2 border-[#1668c7] ps-3 mb-3">
                    {section1Title}
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="home-form-title" className="block text-[#111827] font-medium mb-1">
                        {isNews ? '资讯标题' : isActivity ? '活动名称' : '广告名称'}
                        <span className="text-[#dc2626] ms-1">*</span>
                      </label>
                      <input
                        id="home-form-title"
                        ref={titleInputRef}
                        type="text"
                        maxLength={120}
                        dir="ltr"
                        lang="zh-CN"
                        value={formData.title}
                        onChange={(e) => updateField('title', e.target.value)}
                        className={`w-full h-8 px-3 border rounded-md text-[13px] focus:outline-none ${
                          errors.title
                            ? 'border-[#dc2626] bg-red-50/30'
                            : 'border-gray-300 focus:border-[#1668c7]'
                        }`}
                      />
                      {errors.title && (
                        <p role="alert" className="text-[#b91c1c] text-[12px] mt-1">{errors.title}</p>
                      )}
                    </div>

                    {isNews && (
                      <div>
                        <label htmlFor="home-form-source" className="block text-[#111827] font-medium mb-1">
                          资讯来源
                        </label>
                        <input
                          id="home-form-source"
                          type="text"
                          value={formData.source}
                          onChange={(e) => updateField('source', e.target.value)}
                          placeholder="如 三一国际"
                          className="w-full h-8 px-3 border border-gray-300 rounded-md text-[13px] focus:outline-none focus:border-[#1668c7]"
                        />
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="home-form-cover" className="text-[#111827] font-medium">
                          {isNews ? '文章封面' : isActivity ? '活动封面' : '素材图片'}
                        </label>
                      </div>
                      <input
                        id="home-form-cover"
                        ref={fileInputRef}
                        type="file"
                        tabIndex={-1}
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageChange}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-3 flex-wrap">
                        {formData.cover && (
                          <img
                            src={formData.cover}
                            alt="封面缩略图"
                            className={`${
                              moduleConfig.key === 'splash' ? 'w-10 h-16' : 'w-20 h-12'
                            } object-cover rounded border border-black/10 shrink-0`}
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="ops-btn-transition h-8 px-3 border border-gray-300 bg-white rounded-md text-[12px] text-[#111827] hover:bg-gray-50"
                        >
                          {formData.cover ? '更换图片' : '上传图片'}
                        </button>
                        {formData.cover && (
                          <button
                            type="button"
                            onClick={handleRemoveCover}
                            className="ops-btn-transition h-8 px-3 border border-gray-300 bg-white rounded-md text-[12px] text-[#b91c1c] hover:bg-red-50"
                          >
                            清除图片
                          </button>
                        )}
                      </div>
                      {errors.cover && (
                        <p role="alert" className="text-[#b91c1c] text-[12px] mt-1">{errors.cover}</p>
                      )}
                      <p className="text-[#6b7487] text-[12px] mt-1">
                        {moduleConfig.key === 'splash'
                          ? '9:16 竖屏，PNG/JPG/WEBP ≤ 5MB'
                          : '16:9 横图，PNG/JPG/WEBP ≤ 5MB'}
                      </p>
                    </div>

                    {moduleConfig.key === 'splash' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-[#f3f6fa] rounded-md border border-gray-200">
                        <div>
                          <label htmlFor="home-form-duration" className="block text-[#111827] font-medium mb-1">
                            展示时长（秒）
                          </label>
                          <input
                            id="home-form-duration"
                            ref={durationInputRef}
                            type="number"
                            min={1}
                            max={10}
                            value={formData.displayDuration}
                            onChange={(e) => updateField('displayDuration', e.target.value)}
                            className="w-full h-8 px-3 border border-gray-300 rounded-md text-[13px] bg-white ops-tabular focus:outline-none focus:border-[#1668c7]"
                          />
                          {errors.displayDuration && (
                            <p role="alert" className="text-[#b91c1c] text-[12px] mt-1">{errors.displayDuration}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="home-form-frequency" className="block text-[#111827] font-medium mb-1">
                            展示频次
                          </label>
                          <select
                            id="home-form-frequency"
                            value={formData.frequency}
                            onChange={(e) => updateField('frequency', e.target.value)}
                            className="w-full h-8 px-3 border border-gray-300 rounded-md text-[13px] bg-white focus:outline-none focus:border-[#1668c7]"
                          >
                            <option value="每日首次">每日首次</option>
                            <option value="每次启动">每次启动</option>
                            <option value="仅展示一次">仅展示一次</option>
                          </select>
                        </div>

                        <div className="flex items-end pb-1">
                          <label className="flex items-center gap-2 cursor-pointer text-[13px] text-[#111827]">
                            <input
                              type="checkbox"
                              checked={formData.allowSkip}
                              onChange={(e) => updateField('allowSkip', e.target.checked)}
                              className="rounded border-gray-300 text-[#1668c7]"
                            />
                            <span>允许跳过</span>
                          </label>
                        </div>
                      </div>
                    )}

                    {isBannerOrSplash && (
                      <div
                        className={`grid grid-cols-1 ${
                          formData.destinationType !== '纯展示' || formData.link || errors.link
                            ? 'sm:grid-cols-2'
                            : ''
                        } gap-4`}
                      >
                        <div>
                          <label htmlFor="home-form-dest-type" className="block text-[#111827] font-medium mb-1">
                            落地目标类型
                          </label>
                          <select
                            id="home-form-dest-type"
                            value={formData.destinationType}
                            onChange={(e) => updateField('destinationType', e.target.value)}
                            className="w-full h-8 px-3 border border-gray-300 rounded-md text-[13px] bg-white focus:outline-none focus:border-[#1668c7]"
                          >
                            <option value="H5外链">H5 外链跳转</option>
                            <option value="站内页面">站内原生页面</option>
                            <option value="纯展示">纯展示（无跳转）</option>
                          </select>
                        </div>

                        {(formData.destinationType !== '纯展示' || formData.link || errors.link) && (
                          <div>
                            <label htmlFor="home-form-link" className="block text-[#111827] font-medium mb-1">
                              落地链接或路径
                            </label>
                            <input
                              id="home-form-link"
                              ref={linkInputRef}
                              type="text"
                              dir="ltr"
                              value={formData.link}
                              onChange={(e) => updateField('link', e.target.value)}
                              placeholder={
                                formData.destinationType === 'H5外链'
                                  ? 'https://example.com/promo'
                                  : formData.destinationType === '站内页面'
                                  ? '/topic'
                                  : ''
                              }
                              disabled={formData.destinationType === '纯展示'}
                              className={`w-full h-8 px-3 border rounded-md text-[13px] focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 ${
                                errors.link ? 'border-[#dc2626] bg-red-50/30' : 'border-gray-300 focus:border-[#1668c7]'
                              }`}
                            />
                            {errors.link && (
                              <p role="alert" className="text-[#b91c1c] text-[12px] mt-1">{errors.link}</p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {isActivity && (
                      <>
                        <div>
                          <label className="block text-[#111827] font-medium mb-1">
                            活动举办时间
                          </label>
                          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                            <input
                              ref={eventStartRef}
                              type="datetime-local"
                              aria-label="活动举办开始时间"
                              value={formData.eventStart}
                              onChange={(e) => {
                                updateField('eventStart', e.target.value);
                                setErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.eventTime;
                                  return next;
                                });
                              }}
                              className={`h-8 px-3 border rounded-md text-[13px] w-full sm:w-1/2 ops-tabular focus:outline-none ${
                                errors.eventTime ? 'border-[#dc2626] bg-red-50/30' : 'border-gray-300 focus:border-[#1668c7]'
                              }`}
                            />
                            <span className="text-[#6b7487]">至</span>
                            <input
                              type="datetime-local"
                              aria-label="活动举办结束时间"
                              value={formData.eventEnd}
                              onChange={(e) => {
                                updateField('eventEnd', e.target.value);
                                setErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.eventTime;
                                  return next;
                                });
                              }}
                              className={`h-8 px-3 border rounded-md text-[13px] w-full sm:w-1/2 ops-tabular focus:outline-none ${
                                errors.eventTime ? 'border-[#dc2626] bg-red-50/30' : 'border-gray-300 focus:border-[#1668c7]'
                              }`}
                            />
                          </div>
                          {errors.eventTime && (
                            <p role="alert" className="text-[#b91c1c] text-[12px] mt-1">{errors.eventTime}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="home-form-activity-body" className="block text-[#111827] font-medium mb-1">
                            活动详情说明
                          </label>
                          <textarea
                            id="home-form-activity-body"
                            rows={3}
                            dir="ltr"
                            lang="zh-CN"
                            value={formData.bodyText}
                            onChange={(e) => updateField('bodyText', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md text-[13px] focus:outline-none focus:border-[#1668c7]"
                          />
                        </div>

                        {couponTemplates.length > 0 && (
                          <div>
                            <label htmlFor="home-form-linked-coupon" className="block text-[#111827] font-medium mb-1">
                              关联优惠券
                            </label>
                            <select
                              id="home-form-linked-coupon"
                              value={formData.linkedCouponTemplateId}
                              onChange={(e) => updateField('linkedCouponTemplateId', e.target.value)}
                              className="w-full h-8 px-3 border border-gray-300 rounded-md text-[13px] bg-white focus:outline-none focus:border-[#1668c7]"
                            >
                              <option value="">不关联优惠券</option>
                              {couponTemplates.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name} ({t.type} {t.currency || 'CNY'} {t.discountValue})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </>
                    )}

                    {isNews && (
                      <div>
                        <label htmlFor="home-form-news-body" className="block text-[#111827] font-medium mb-1">
                          资讯正文
                        </label>
                        <textarea
                          id="home-form-news-body"
                          rows={4}
                          dir="ltr"
                          lang="zh-CN"
                          value={formData.bodyText}
                          onChange={(e) => updateField('bodyText', e.target.value)}
                          className="w-full p-3 border border-gray-300 rounded-md text-[13px] focus:outline-none focus:border-[#1668c7]"
                        />
                      </div>
                    )}
                  </div>
                </section>
              </div>

              <div className="ops-form-top-col">
                {/* 分组 2：投放国区 */}
                <section ref={regionSectionRef} tabIndex={-1} className="ops-top-section-divide ops-top-col-first focus:outline-none">
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <h3 className="text-[14px] font-medium text-[#111827] border-s-2 border-[#1668c7] ps-3">
                      投放国区条件 <span className="text-[#dc2626]">*</span>
                    </h3>
                    <span className="text-[12px] text-[#6b7487]">按租户国区优先匹配</span>
                  </div>

                  <div className="p-3 bg-[#f3f6fa] rounded-md border border-gray-200">
                    {TARGET_REGIONS.filter((region) => region.code === 'ALL').map((region) => {
                      const isChecked = formData.targetRegions.includes('ALL');
                      const label = REGION_NAME_MAP[region.code]?.name || region.label;
                      return (
                        <div key={region.code} className="pb-2 mb-2 border-b border-gray-200">
                          <label
                            className={`ops-btn-transition flex items-center gap-2 p-2 rounded cursor-pointer ${
                              isChecked ? 'bg-[#eef5fc] text-[#1668c7] font-medium' : 'hover:bg-white text-[#4b5565]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleRegion(region.code)}
                              className="rounded border-gray-300 text-[#1668c7]"
                            />
                            <span className="text-[12px]">{label}</span>
                          </label>
                        </div>
                      );
                    })}
                    <div className={`grid grid-cols-2 ${showPreview ? 'sm:grid-cols-3' : ''} gap-2`}>
                      {TARGET_REGIONS.filter((region) => region.code !== 'ALL').map((region) => {
                        const isChecked = formData.targetRegions.includes(region.code);
                        const label = REGION_NAME_MAP[region.code]?.name || region.label;
                        return (
                          <label
                            key={region.code}
                            className={`ops-btn-transition flex items-center gap-2 p-2 rounded cursor-pointer ${
                              isChecked ? 'bg-[#eef5fc] text-[#1668c7] font-medium' : 'hover:bg-white text-[#4b5565]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleRegion(region.code)}
                              className="rounded border-gray-300 text-[#1668c7]"
                            />
                            <span className="text-[12px] truncate">{label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  {errors.targetRegions && (
                    <p role="alert" className="text-[#b91c1c] text-[12px] mt-1">{errors.targetRegions}</p>
                  )}
                </section>
              </div>
            </div>

            {/* 分组 3：展示排期与排序 */}
            <section className="ops-top-section-divide">
              <h3 className="text-[14px] font-medium text-[#111827] border-s-2 border-[#1668c7] ps-3 mb-3">
                {section3Title}
              </h3>

              <div className={showPreview ? 'ops-schedule-row' : 'ops-schedule-row ops-schedule-row--wide'}>
                <div className="min-w-0">
                  <label className="block text-[#111827] font-medium mb-1">
                    {isNews ? '发布展示时段' : '首页展示时段'} <span className="text-[#dc2626]">*</span>
                    <span className="text-[#6b7487] font-normal text-[12px] ms-2">发布必填</span>
                  </label>
                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    <input
                      ref={startInputRef}
                      type="datetime-local"
                      aria-label="展示开始时间"
                      value={formData.start}
                      onChange={(e) => {
                        updateField('start', e.target.value);
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.time;
                          return next;
                        });
                      }}
                      className={`h-8 px-3 border rounded-md text-[13px] w-full sm:w-1/2 min-w-0 ops-tabular focus:outline-none ${
                        errors.time ? 'border-[#dc2626] bg-red-50/30' : 'border-gray-300 focus:border-[#1668c7]'
                      }`}
                    />
                    <span className="text-[#6b7487]">至</span>
                    <input
                      type="datetime-local"
                      aria-label="展示结束时间"
                      value={formData.end}
                      onChange={(e) => {
                        updateField('end', e.target.value);
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.time;
                          return next;
                        });
                      }}
                      className={`h-8 px-3 border rounded-md text-[13px] w-full sm:w-1/2 min-w-0 ops-tabular focus:outline-none ${
                        errors.time ? 'border-[#dc2626] bg-red-50/30' : 'border-gray-300 focus:border-[#1668c7]'
                      }`}
                    />
                  </div>
                  {errors.time && (
                    <p role="alert" className="text-[#b91c1c] text-[12px] mt-1">{errors.time}</p>
                  )}
                </div>

                <div className="min-w-0">
                  <label htmlFor="home-form-sort" className="block text-[#111827] font-medium mb-1">
                    展示顺序权重
                  </label>
                  <div className="flex items-center gap-3 flex-wrap">
                    <input
                      id="home-form-sort"
                      type="number"
                      min={1}
                      max={9999}
                      value={formData.sort}
                      onChange={(e) => updateField('sort', e.target.value)}
                      className="w-32 h-8 px-3 border border-gray-300 rounded-md text-[13px] ops-tabular focus:outline-none focus:border-[#1668c7]"
                    />
                    <span className="text-[#6b7487] text-[12px]">越小越靠前</span>
                  </div>
                </div>
              </div>
            </section>

            <div className="ops-lang-band">
              <HomeOperationLangList
                idPrefix="home-op"
                sectionRef={langSectionRef}
                languages={formData.languages}
                nonDefaultLangs={NON_DEFAULT_LANGUAGES}
                titleField="title"
                titleLabel={isNews ? '资讯标题' : isActivity ? '活动名称' : '广告名称'}
                titleMaxLength={120}
                showCover
                inlineCover={isBannerOrSplash}
                coverAspect={moduleConfig.key === 'splash' ? 'vertical' : 'landscape'}
                coverLabel={isNews ? '文章封面' : isActivity ? '活动封面' : '素材图片'}
                showBody={isActivity || isNews}
                bodyField="bodyText"
                bodyLabel={isNews ? '资讯正文' : '活动详情说明'}
                bodyRows={isNews ? 4 : 3}
                expandedLangs={expandedLangs}
                onExpandedLangsChange={setExpandedLangs}
                langErrors={langErrors}
                onChangeField={updateLanguageField}
                onSetCoverError={handleSetLangCoverError}
              />
            </div>
          </div>

          {/* 右侧折叠预览面板 */}
          {showPreview && (
            <aside className="w-full md:w-[360px] max-h-[36vh] md:max-h-none bg-[#f3f6fa] border-t md:border-t-0 md:border-s border-gray-200 p-4 overflow-y-auto shrink-0">
              <div className="text-[13px] font-medium text-[#111827] mb-3">APP 效果即时预览</div>
              <HomeAppPreviewSimulator
                moduleKey={moduleConfig.key}
                itemData={previewItemData}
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
            </aside>
          )}
        </div>

        {/* 底部操作条 */}
        <div className="px-6 py-3 border-t border-gray-200 bg-[#f3f6fa] flex items-center justify-between gap-3 flex-wrap shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                langSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                langSectionRef.current?.focus({ preventScroll: true });
              }}
              className="ops-btn-transition text-[12px] font-medium text-[#1668c7] hover:underline ops-tabular"
            >
              多语言 {langSummary.filledCount}/{langSummary.totalCount}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRequestClose}
              className="ops-btn-transition h-8 px-4 border border-gray-300 rounded-md text-[13px] text-[#4b5565] bg-white hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="button"
              disabled={isSubmitting || submitSucceeded}
              onClick={() => handleSubmit(true)}
              className="ops-btn-transition h-8 px-4 border border-[#1668c7] text-[#1668c7] bg-white rounded-md text-[13px] font-medium hover:bg-[#eef5fc] disabled:opacity-50"
            >
              保存草稿
            </button>
            <button
              type="button"
              disabled={isSubmitting || submitSucceeded}
              onClick={() => handleSubmit(false)}
              className="ops-btn-transition h-8 px-5 bg-[#1668c7] text-white rounded-md text-[13px] font-medium hover:bg-[#1256a6] disabled:opacity-50"
            >
              立即发布
            </button>
          </div>
        </div>
      </div>

      <HomeConfirmDialog
        open={discardConfirmOpen}
        title="放弃未保存修改"
        message="当前表单有未保存的编辑内容，退出后将不会保留，是否确认关闭"
        confirmText="放弃修改"
        cancelText="继续编辑"
        danger
        onConfirm={() => {
          setDiscardConfirmOpen(false);
          setIsDirty(false);
          onDirtyChange?.(false);
          onClose();
        }}
        onCancel={() => setDiscardConfirmOpen(false)}
      />
    </div>
  );
};

export default HomeOperationDialog;
