import LaunchAd from './LaunchAd'
import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import PhoneFrame from '../../components/PhoneFrame/PhoneFrame';
import TopNav from '../../components/TopNav/TopNav';
import GuestTopNav from '../../components/TopNav/GuestTopNav';
import QuickAccess from '../../components/QuickAccess/QuickAccess';
import HomeNotices, { NoticeDetail } from './HomeNotices';
import RecentView from '../../components/RecentView/RecentView';
import MyTasksSummary from '../../components/MyTasks/MyTasksSummary';
import DeviceStartup from '../../components/DeviceStartup/DeviceStartup';
import DeviceStartupList from '../../components/DeviceStartupList/DeviceStartupList';
import AuditEvents from '../../components/AuditEvents/AuditEvents';
import ContentFeed from '../../components/ContentFeed/ContentFeed';
import BottomNav from '../../components/BottomNav/BottomNav';
import SearchPage from '../../components/SearchPage/SearchPage';
import { recordSearchHistoryEntry, resetUserSessionHistory } from '../../components/SearchPage/searchHistory';
import PartsOrder from '../PartsOrder/PartsOrder';
import ServiceRequest from '../ServiceRequest/ServiceRequest';
import DeviceMaintenance from '../DeviceMaintenance/DeviceMaintenance';
import Profile from '../Profile/Profile';
import PointsMall, { Vouchers, StarDetails, PrizeRedeem } from '../PointsMall/PointsMall';
import CouponDetail from '../PointsMall/CouponDetail';
import CouponReminder from '../../components/CouponReminder';
import Audit from '../Audit/Audit';
import Asset from '../Asset/Asset';
import AIAssistant from '../AIAssistant/AIAssistant';
import DeviceDetail from '../DeviceDetail/DeviceDetail';
import WorkConditionDetail from '../WorkConditionDetail/WorkConditionDetail';
import DataReport from '../DataReport/DataReport';
import DataAnalysis from '../DataAnalysis/DataAnalysis';
import RecentDetail from '../RecentDetail/RecentDetail';
import TaskList from '../TaskList/TaskList';
import TaskDetail from '../TaskList/TaskDetail';
import DivisionSwitcher from '../../components/DivisionSwitcher/DivisionSwitcher';
import AllApplications from '../AllApplications/AllApplications';
import MessageCenter from '../MessageCenter/MessageCenter';
import ProductCenter from '../ProductCenter/ProductCenter';
import Register from '../Register/Register';
import AuthPortal from '../AuthPortal/AuthPortal';
import Settings from '../Settings/Settings';
import QuickLogin from '../QuickLogin/QuickLogin';
import ServiceCenter from '../ServiceCenter/ServiceCenter';
import Survey from '../Survey/Survey';
import { CustomerVoice, InquiryForm } from '../../components/ExperienceMode/ExperienceMode';
import { trackLeadIntent } from '../../utils/tracking';
import { readApplicationOrder } from '../../data/appCatalog';
import { getMessageUnreadCount, MESSAGE_READ_STORAGE_KEY } from '../../data/messages';
import { ESC_EVENT_STORAGE_KEY, readEscEvent } from '../../data/escEvent';
import { GUEST_DEMO_DEVICES } from '../../data/guestDemoData';

const BUSINESS_SCOPES = [
  {
    id: 'sanvist',
    isGlobal: true,
    badge: 'SV',
    shortName: 'SanVIST',
    fullName: 'SanVIST 全部业务总览',
    machineTypes: ['跨事业部首页'],
    metrics: [
      { value: '256', label: '在线设备' },
      { value: '166', label: '今日开工' },
      { value: '14', label: '待处理' },
    ],
    operation: {
      title: '设备开机动态',
      actionLabel: '开机曲线',
      deviceName: 'SAC1300C8PHEVHUF',
      deviceImage: 'images/机手社区/挖掘机/挖掘机_02.jpg',
      primaryMetric: { value: '2.3h', label: '当日总工时' },
      secondaryMetric: { value: '1.0h', label: '怠速工时' },
      totalCount: 36,
    },
  },
  {
    id: 'heavy_machine',
    badge: '重机',
    shortName: '重型机械',
    fullName: '重型机械事业部',
    machineTypes: ['挖掘机', '装载机', '道路设备'],
    metrics: [
      { value: '128', label: '在线设备' },
      { value: '86', label: '今日开工' },
      { value: '4', label: '待处理' },
    ],
    quickItems: [
      { id: 'hm-1', name: '我要配件', icon: '配件', color: '#FF6B6B' },
      { id: 'hm-2', name: '我要召请', icon: '召请', color: '#4ECDC4' },
      { id: 'hm-3', name: '设备保养', icon: '保养', color: '#45B7D1' },
      { id: 'hm-4', name: '机群报表', icon: '报表', color: '#FFEAA7' },
      { id: 'hm-5', name: '全部应用', icon: '全部', color: '#AED6F1', isHalfHidden: true },
    ],
    operation: {
      title: '设备开机动态',
      actionLabel: '开机曲线',
      deviceName: 'SY365H · EXC-2026-018',
      deviceImage: 'images/机手社区/挖掘机/挖掘机_02.jpg',
      primaryMetric: { value: '7.6h', label: '当日总工时' },
      secondaryMetric: { value: '1.0h', label: '怠速工时' },
      totalCount: 36,
    },
  },
  {
    id: 'heavy_truck',
    badge: '重卡',
    shortName: '重型卡车',
    fullName: '重型卡车与新能源商用车辆事业部',
    machineTypes: ['牵引车', '自卸车', '新能源卡车'],
    metrics: [
      { value: '86', label: '在线设备' },
      { value: '62', label: '今日开工' },
      { value: '7', label: '待处理' },
    ],
    quickItems: [
      { id: 'ht-1', name: '车队总览', icon: '产品', color: '#96CEB4' },
      { id: 'ht-2', name: '行程轨迹', icon: '报表', color: '#FFEAA7' },
      { id: 'ht-3', name: '能耗分析', icon: '报表', color: '#F7DC6F' },
      { id: 'ht-4', name: '车辆维保', icon: '保养', color: '#45B7D1' },
      { id: 'ht-5', name: '全部应用', icon: '全部', color: '#AED6F1', isHalfHidden: true },
    ],
    operation: {
      title: '车辆运行动态',
      actionLabel: '行程曲线',
      deviceName: 'SANY 牵引车 · TRK-0086',
      deviceImage: 'images/审核/搅拌车.jpg',
      primaryMetric: { value: '326km', label: '当日里程' },
      secondaryMetric: { value: '28.6L', label: '当日油耗' },
      totalCount: 24,
    },
  },
  {
    id: 'crane',
    badge: '重起',
    shortName: '起重机械',
    fullName: '起重机械与大型吊装装备事业部',
    machineTypes: ['汽车起重机', '履带起重机', '塔式起重机'],
    metrics: [
      { value: '42', label: '在线设备' },
      { value: '18', label: '今日开工' },
      { value: '3', label: '待处理' },
    ],
    quickItems: [
      { id: 'cr-1', name: '起重作业', icon: '产品', color: '#96CEB4' },
      { id: 'cr-2', name: '吊装工况', icon: '报表', color: '#FFEAA7' },
      { id: 'cr-3', name: '风速监测', icon: '服务', color: '#F7DC6F' },
      { id: 'cr-4', name: '设备保养', icon: '保养', color: '#45B7D1' },
      { id: 'cr-5', name: '全部应用', icon: '全部', color: '#AED6F1', isHalfHidden: true },
    ],
    operation: {
      title: '吊装作业动态',
      actionLabel: '作业曲线',
      deviceName: 'SAC1300C8 · CRN-0042',
      deviceImage: 'images/优惠活动/三一起重机/三一起重机_08.jpg',
      primaryMetric: { value: '5.8h', label: '当日作业时长' },
      secondaryMetric: { value: '8.2m/s', label: '当前风速' },
      totalCount: 18,
    },
  },
];

const DIVISION_GUIDE_VERSION = '2026.08-division-switch-v1';
const ACCESSIBLE_SCOPE_SIGNATURE = BUSINESS_SCOPES.map((scope) => scope.id).join('|');

const Home = () => {
  const [notice, setNotice] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [showPublishPage, setShowPublishPage] = useState(false);
  const [showDeviceStartupList, setShowDeviceStartupList] = useState(false);
  const [showSearchPage, setShowSearchPage] = useState(false);
  const [showRegisterPage, setShowRegisterPage] = useState(false);
  const [showAuthPortal, setShowAuthPortal] = useState(false);
  const [showSettingsPage, setShowSettingsPage] = useState(false);
  const [showQuickLogin, setShowQuickLogin] = useState(false);
  const [openSearchWithScanner, setOpenSearchWithScanner] = useState(false);
  const [currentPage, setCurrentPage] = useState(null); // 当前显示的功能页面
  const [pageHistory, setPageHistory] = useState([]); // 页面导航栈历史
  const [selectedDevice, setSelectedDevice] = useState(null); // 选中的设备详情
  const [selectedWorkCondition, setSelectedWorkCondition] = useState(null); // 资产工况详情
  const [dataReportDevice, setDataReportDevice] = useState(null); // 数据报表设备
  const [dataAnalysisDevice, setDataAnalysisDevice] = useState(null); // 数据分析设备
  const [showRecentList, setShowRecentList] = useState(false); // 是否显示最近查看列表
  const [showAllApplications, setShowAllApplications] = useState(false);
  const [showMessageCenter, setShowMessageCenter] = useState(false);
  const [orderedApplications, setOrderedApplications] = useState(() => readApplicationOrder());
  const [messageUnreadCount, setMessageUnreadCount] = useState(() => getMessageUnreadCount());
  const [escEvent, setEscEvent] = useState(() => readEscEvent());
  const [navigationSource, setNavigationSource] = useState(null);
  const [pageContext, setPageContext] = useState(null);
  const [assetNavigationContext, setAssetNavigationContext] = useState(null);
  const [auditNavigationContext, setAuditNavigationContext] = useState(null);
  const [searchSession, setSearchSession] = useState(() => ({
    searchText: '',
    activeTab: window.localStorage.getItem('sanvist_experience_mode') === '1' ? '产品中心' : '资产',
  }));
  const [auditInitialTab, setAuditInitialTab] = useState('exception'); // 审核页面初始Tab
  const [auditSearchQuery, setAuditSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false); // 是否滚动到一定位置
  const [userRole, setUserRole] = useState(null); // 用户角色，null表示未填写
  const [showTaskList, setShowTaskList] = useState(false); // 是否显示任务列表
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCommunityPublishEligible, setIsCommunityPublishEligible] = useState(false); // 页面资格
  const [isCommunityPublishViewportActive, setIsCommunityPublishViewportActive] = useState(false); // 滚动视口激活
  // 每次进入首页先回到 SanVIST 总览；事业部切换仅在当前使用会话内生效。
  const [currentDivisionId, setCurrentDivisionId] = useState('sanvist');
  const [showDivisionSwitcher, setShowDivisionSwitcher] = useState(false);
  const [launching, setLaunching] = useState(true)
  const finishLaunch = useCallback((tab) => {
    setLaunching(false)
    if (tab) setActiveTab(tab)
  }, [])
  const [experienceMode, setExperienceMode] = useState(() => window.localStorage.getItem('sanvist_experience_mode') === '1');
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [showCustomerVoice, setShowCustomerVoice] = useState(false);
  const [inquiryContext, setInquiryContext] = useState(null);
  const [isSwitchingDivision, setIsSwitchingDivision] = useState(false);
  const [divisionToast, setDivisionToast] = useState('');
  const [showDivisionCoachmark, setShowDivisionCoachmark] = useState(() => (
    window.localStorage.getItem('sanvist_division_guide_version') !== DIVISION_GUIDE_VERSION
    || window.localStorage.getItem('sanvist_accessible_scope_signature') !== ACCESSIBLE_SCOPE_SIGNATURE
  ));
  const contentRef = useRef(null); // 内容区域ref
  const contentFeedRef = useRef(null); // ContentFeed ref
  const savedHomeScrollTopRef = useRef(0); // 记录进入搜索/详情前的滚动位置 (R-GUEST-HDR-002, STATE-SRCH-RETURN)
  const isRestoringScrollRef = useRef(false);
  const restoreScrollTimersRef = useRef([]);
  const experienceToastTimerRef = useRef(null);

  const restoreHomeScroll = useCallback((targetTop) => {
    const top = typeof targetTop === 'number' ? targetTop : (savedHomeScrollTopRef.current || 0);
    savedHomeScrollTopRef.current = top;
    isRestoringScrollRef.current = true;

    restoreScrollTimersRef.current.forEach((id) => {
      clearTimeout(id);
      cancelAnimationFrame(id);
    });
    restoreScrollTimersRef.current = [];

    const applyScroll = () => {
      if (contentRef.current) {
        contentRef.current.scrollTop = top;
      }
    };

    // 0ms 同步应用
    applyScroll();

    // 双重 requestAnimationFrame：在浏览器下一帧绘制前强力校准
    const rAF1 = requestAnimationFrame(() => {
      applyScroll();
      const rAF2 = requestAnimationFrame(applyScroll);
      restoreScrollTimersRef.current.push(rAF2);
    });
    restoreScrollTimersRef.current.push(rAF1);

    // 覆盖典型重排窗口（16ms、30ms、50ms、80ms、100ms、120ms、160ms、200ms）
    const delays = [16, 30, 50, 80, 100, 120, 160, 200];
    delays.forEach((delay) => {
      const timer = window.setTimeout(applyScroll, delay);
      restoreScrollTimersRef.current.push(timer);
    });

    // 恢复窗口结束后解除锁定，允许后续正常记录滚动
    const unlockTimer = window.setTimeout(() => {
      applyScroll();
      isRestoringScrollRef.current = false;
    }, 240);
    restoreScrollTimersRef.current.push(unlockTimer);
  }, []);

  // 卸载时清理定时器
  useEffect(() => {
    return () => {
      restoreScrollTimersRef.current.forEach((id) => {
        clearTimeout(id);
        cancelAnimationFrame(id);
      });
      restoreScrollTimersRef.current = [];
    };
  }, []);

  // 监听 showSearchPage 从 true 变为 false，同步在挂载阶段复位滚动位置
  const prevShowSearchPageRef = useRef(showSearchPage);
  useLayoutEffect(() => {
    if (prevShowSearchPageRef.current && !showSearchPage) {
      restoreHomeScroll(savedHomeScrollTopRef.current);
    }
    prevShowSearchPageRef.current = showSearchPage;
  }, [showSearchPage, restoreHomeScroll]);

  const currentDivision = BUSINESS_SCOPES.find((division) => division.id === currentDivisionId) || BUSINESS_SCOPES[0];

  const showExperienceModeToast = () => {
    if (experienceToastTimerRef.current) return;
    setDivisionToast('切换成游客模式');
    experienceToastTimerRef.current = window.setTimeout(() => {
      setDivisionToast('');
      experienceToastTimerRef.current = null;
    }, 1800);
  };

  const enterExperienceMode = () => {
    setExperienceMode(true);
    setSearchSession((prev) => ({ ...prev, activeTab: '产品中心' }));
    window.localStorage.setItem('sanvist_experience_mode', '1');
    setShowDivisionSwitcher(false);
    showExperienceModeToast();
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGuestTabFromAuthPortal = (tab, { showToastIfAlreadyGuest = false } = {}) => {
    if (tab === 'profile') return;
    if (!experienceMode) {
      enterExperienceMode();
    } else if (showToastIfAlreadyGuest) {
      showExperienceModeToast();
    }
    setShowAuthPortal(false);
    setSelectedDevice(null);
    setActiveTab(tab);
    setAssetNavigationContext(null);
    setAuditNavigationContext(null);
    setNavigationSource(null);
    setPageContext(null);
    window.setTimeout(() => {
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, 0);
  };

  const handleAuthPortalNavigateTab = (tab) => {
    openGuestTabFromAuthPortal(tab, { showToastIfAlreadyGuest: false });
  };

  const handleLogout = () => {
    resetUserSessionHistory();
    setSearchSession((prev) => ({ ...prev, activeTab: '资产' }));
    setShowSettingsPage(false);
    setShowAuthPortal(false);
    setShowRegisterPage(false);
    setShowLoginPrompt(false);
    setExperienceMode(false);
    window.localStorage.removeItem('sanvist_experience_mode');
    setSelectedDevice(null);
    setActiveTab('home');
    setAssetNavigationContext(null);
    setAuditNavigationContext(null);
    setNavigationSource(null);
    setPageContext(null);
    setShowQuickLogin(true);
  };

  const handleQuickLoginAccount = () => {
    setShowQuickLogin(false);
    handleLogin('login');
  };

  const handleQuickLoginGuest = () => {
    setShowQuickLogin(false);
    enterExperienceMode();
    setActiveTab('home');
  };

  const handleQuickLoginOther = () => {
    setShowQuickLogin(false);
    setShowAuthPortal(true);
  };
  const handleLogin = (action = 'login') => {
    if (action === 'prompt') {
      setShowLoginPrompt(true);
      return;
    }
    if (action === 'register') {
      setShowLoginPrompt(false);
      setShowAuthPortal(false);
      setShowRegisterPage(true);
      return;
    }
    if (action === 'portal') {
      setShowLoginPrompt(false);
      setShowAuthPortal(true);
      return;
    }
    resetUserSessionHistory();
    setSearchSession((prev) => ({ ...prev, activeTab: '资产' }));
    setShowLoginPrompt(false);
    setShowSearchPage(false);
    setShowRegisterPage(false);
    setShowAuthPortal(false);
    setShowQuickLogin(false);
    setExperienceMode(false);
    window.localStorage.removeItem('sanvist_experience_mode');
    setDivisionToast('已登录，已切换至标准环境');
    window.setTimeout(() => setDivisionToast(''), 1800);
  };

  const handleRegisterSuccess = (formData) => {
    resetUserSessionHistory();
    setShowRegisterPage(false);
    setShowAuthPortal(false);
    setExperienceMode(false);
    window.localStorage.removeItem('sanvist_experience_mode');
    if (formData?.phone) {
      try {
        const countryName = formData.country === '+86' ? '中国' : (formData.country || '中国');
        const phoneCode = formData.country?.startsWith('+') ? formData.country : '+86';
        window.localStorage.setItem('sanvist_user_profile', JSON.stringify({
          phone: formData.phone,
          phoneNumber: formData.phone,
          country: countryName,
          phoneCode,
          role: formData.role,
          company: formData.company,
        }));
      } catch {}
    }
    const roleDesc = formData?.role ? `（${formData.role}）` : '';
    setDivisionToast(`注册成功${roleDesc}，已自动登录`);
    window.setTimeout(() => setDivisionToast(''), 2000);
  };
  const toggleExperienceMode = () => {
    resetUserSessionHistory();
    if (experienceMode) {
      setExperienceMode(false);
      window.localStorage.removeItem('sanvist_experience_mode');
      setShowDivisionSwitcher(false);
      setDivisionToast('已退出游客模式');
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => setDivisionToast(''), 1800);
      return;
    }
    enterExperienceMode();
  };
  const requireLogin = () => setShowLoginPrompt(true);
  const openInquiry = (source, context = {}) => {
    trackLeadIntent.inquiryFormOpen(source, context);
    setInquiryContext({
      source,
      experienceMode,
      ...context,
    });
  };
  useEffect(() => {
    const syncEscEvent = (event) => {
      if (event.key === ESC_EVENT_STORAGE_KEY) setEscEvent(readEscEvent());
      if (event.key === MESSAGE_READ_STORAGE_KEY) setMessageUnreadCount(getMessageUnreadCount());
    };
    window.addEventListener('storage', syncEscEvent);
    return () => window.removeEventListener('storage', syncEscEvent);
  }, []);

  const rememberDivisionGuide = () => {
    window.localStorage.setItem('sanvist_division_guide_version', DIVISION_GUIDE_VERSION);
    window.localStorage.setItem('sanvist_accessible_scope_signature', ACCESSIBLE_SCOPE_SIGNATURE);
  };

  const handleSearchClick = () => {
    if (contentRef.current) {
      savedHomeScrollTopRef.current = contentRef.current.scrollTop;
    }
    setOpenSearchWithScanner(false);
    setShowSearchPage(true);
  };

  const handleNotificationClick = () => {
    if (experienceMode) {
      requireLogin();
      return;
    }
    setShowMessageCenter(true);
  };

  const handleMoreClick = () => {
    setShowAllApplications(true);
  };

  const handleScanClick = () => {
    if (experienceMode) {
      requireLogin('扫码功能登录后可使用');
      return;
    }
    setOpenSearchWithScanner(true);
    setShowSearchPage(true);
  };

  const handleOpenDivisionSwitcher = () => {
    rememberDivisionGuide();
    setShowDivisionCoachmark(false);
    setShowDivisionSwitcher(true);
  };

  const handleDivisionSelect = (division) => {
    if (division.id === currentDivisionId) {
      setShowDivisionSwitcher(false);
      return;
    }
    setIsSwitchingDivision(true);
    window.setTimeout(() => {
      setCurrentDivisionId(division.id);
      setShowDivisionSwitcher(false);
      setIsSwitchingDivision(false);
      setDivisionToast(`已切换至${division.shortName}`);
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => setDivisionToast(''), 1800);
    }, 520);
  };

  // 监听滚动事件并保持进入前滚动位置最新，恢复期间不被中间重排污染
  const handleScroll = (e) => {
    const currentScrollTop = e ? e.currentTarget.scrollTop : (contentRef.current?.scrollTop ?? 0);
    if (!isRestoringScrollRef.current) {
      savedHomeScrollTopRef.current = currentScrollTop;
    }
    // 当滚动超过1200px（约第三屏）时，显示回顶部按钮
    setIsScrolled(currentScrollTop > 1200);
  };

  useEffect(() => {
    const contentElement = contentRef.current;
    if (contentElement) {
      contentElement.addEventListener('scroll', handleScroll, { passive: true });
      return () => contentElement.removeEventListener('scroll', handleScroll);
    }
  }, [showSearchPage]);

  // 回到顶部
  const scrollToTop = () => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // 发布按钮点击 - 委托给ContentFeed处理权限检查
  const handlePublishClick = () => {
    contentFeedRef.current?.handlePublishClick();
  };

  // 审核事件分类点击 - 跳转到审核页面对应Tab
  const handleAuditCategoryClick = (categoryName) => {
    setAuditInitialTab(categoryName);
    setAuditNavigationContext(null);
    setNavigationSource(null);
    setActiveTab('audit');
  };

  const handleTabChange = (tab) => {
    if (experienceMode && tab === 'ai') {
      requireLogin();
      return;
    }
    setSelectedDevice(null);
    setActiveTab(tab);
    setAssetNavigationContext(null);
    setAuditNavigationContext(null);
    setNavigationSource(null);
    setPageContext(null);
  };

  const hideSourceSurface = (source) => {
    if (source === 'search') setShowSearchPage(false);
    if (source === 'messages') setShowMessageCenter(false);
    if (source === 'allApps') setShowAllApplications(false);
    if (source === 'recentList') setShowRecentList(false);
  };

  const restoreNavigationSource = () => {
    const source = navigationSource;
    setNavigationSource(null);
    setPageContext(null);
    if (source === 'search') setShowSearchPage(true);
    if (source === 'messages') setShowMessageCenter(true);
    if (source === 'allApps') setShowAllApplications(true);
    if (source === 'recentList') setShowRecentList(true);
  };

  const normalizeDevice = (item = {}) => ({
    ...item,
    id: item.id || item.code || 'search-device',
    name: item.name || '三一平地机',
    code: item.code || 'SV-DEVICE-001',
    image: item.image || 'images/asset-models/sany_grader.jpg',
    status: item.status || 'online',
    statusText: item.statusText || '工作',
    statusColor: item.statusColor || 'text-green-500',
    reportScope: item.reportScope,
  });

  const openHomeSection = (section) => {
    setActiveTab('home');
    setShowRecentList(false);
    setNavigationSource(null);
    window.setTimeout(() => {
      contentRef.current?.querySelector(`[data-home-section="${section}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  // 待确认展示的搜索历史记录暂存（等待目标页面真正成功挂载后才执行持久化写入）
  const pendingSearchHistoryRef = useRef(null);

  const confirmSearchHistoryArrival = (targetKey = null, itemOrContext = null) => {
    const pending = pendingSearchHistoryRef.current;
    if (!pending) return;

    // 校验 1：目标页面标识严格匹配，避免无关页面挂载误记
    if (pending.target && targetKey && pending.target !== targetKey) {
      return;
    }

    // 校验 2：校验待写入资源与当前目标页实际成功展示对象匹配
    if (itemOrContext) {
      // 2a. 上下文筛选匹配（如品牌、设备类型、设备分组等）
      if (pending.context?.kind && itemOrContext.kind) {
        if (
          pending.context.kind !== itemOrContext.kind ||
          (pending.context.value && itemOrContext.value && pending.context.value !== itemOrContext.value)
        ) {
          return;
        }
      }

      // 2b. 实体对象标识匹配（如资产详情、配件、产品型号等）
      const pendingItem = pending.item;
      const currentItem = itemOrContext.item || itemOrContext;
      if (pendingItem && currentItem && typeof currentItem === 'object') {
        const getIdentifier = (obj) =>
          obj.code || obj.id || obj.model || obj.name || obj.displayName || null;
        const pendingKey = getIdentifier(pendingItem);
        const currentKey = getIdentifier(currentItem);
        if (pendingKey && currentKey && pendingKey !== currentKey) {
          return;
        }
      }
    }

    const { tab, item } = pending;
    if (tab && item) {
      recordSearchHistoryEntry(tab, item, experienceMode);
    }
    pendingSearchHistoryRef.current = null;
  };

  const cancelPendingSearchHistory = () => {
    pendingSearchHistoryRef.current = null;
  };

  const handleBusinessNavigate = (incomingAction, source = null) => {
    const action = typeof incomingAction === 'string' ? { target: incomingAction } : incomingAction;
    if (!action?.target) return;
    const LOGIN_REQUIRED_TARGETS = [
      'service',
      'parts',
      'maintenance',
      'usageReport',
      'check',
      'inspection',
      'fleet',
      'usedEquipment',
      'boomCalc',
      'bindDevice',
    ];
    // 游客公开配件浏览权限严格限制在本次授权的搜索路径；首页快捷功能、全部应用等其他入口保留原登录拦截规则
    const isGuestAuthorizedSearchAccess = experienceMode && source === 'search' && (action.target === 'parts' || action.target === 'productCenter');
    if (experienceMode && LOGIN_REQUIRED_TARGETS.includes(action.target) && !isGuestAuthorizedSearchAccess) {
      pendingSearchHistoryRef.current = null;
      requireLogin();
      return;
    }
    hideSourceSurface(source);
    setNavigationSource(source);
    setPageContext(action.context ? { ...action.context, source } : (source ? { source } : null));

    // 仅暂存待确认的搜索历史，不在此刻同步调用 recordSearchHistoryEntry，等待目标页成功挂载回调
    if (source === 'search' && action.recordSearchHistory) {
      pendingSearchHistoryRef.current = {
        target: action.target,
        tab: action.recordSearchHistory.tab,
        item: action.recordSearchHistory.item,
        context: action.context || null,
      };
    } else {
      pendingSearchHistoryRef.current = null;
    }

    switch (action.target) {
      case 'allApps':
        setNavigationSource(null);
        setPageContext(null);
        setShowAllApplications(true);
        break;
      case 'messageCenter':
        setShowMessageCenter(true);
        break;
      case 'assetList':
        setCurrentPage(null);
        setAssetNavigationContext(action.context || null);
        setActiveTab('asset');
        break;
      case 'auditList':
        setAuditInitialTab(action.context?.initialTab || '设备异常');
        setCurrentPage(null);
        setAuditNavigationContext(action.context || null);
        setActiveTab('audit');
        break;
      case 'assetDetail':
        setSelectedWorkCondition(normalizeDevice(action.item || action.context));
        break;
      case 'usageReport':
        setDataReportDevice(normalizeDevice(action.item || (experienceMode ? GUEST_DEMO_DEVICES[0] : {
          name: '三一平地机',
          code: 'SanVIST 机群',
        })));
        break;
      case 'parts':
      case 'productCenter':
      case 'service':
      case 'maintenance':
      case 'serviceCenter':
      case 'survey':
      case 'couponDetail':
      case 'vouchers':
        setCurrentPage(action.target);
        break;
      case 'taskList':
        setShowTaskList(true);
        break;
      case 'startupList':
        setShowDeviceStartupList(true);
        break;
      case 'scanner':
        setOpenSearchWithScanner(true);
        setShowSearchPage(true);
        break;
      case 'ai':
        if (experienceMode) {
          requireLogin();
          break;
        }
        setNavigationSource(null);
        setActiveTab('ai');
        break;
      case 'feedback':
        setShowCustomerVoice(true);
        break;
      case 'inquiry':
        openInquiry('homepage_quick_access');
        break;
      case 'profile':
        setNavigationSource(null);
        setActiveTab('profile');
        break;
      case 'content':
        openHomeSection('content');
        break;
      case 'selfService':
        setNavigationSource(null);
        setDivisionToast('自助服务演示：请选择常见问题或服务网点');
        window.setTimeout(() => setDivisionToast(''), 1800);
        break;
      default:
        pendingSearchHistoryRef.current = null;
        setNavigationSource(null);
        break;
    }
  };

  const handleRecentNavigate = (item, source = null) => {
    if (!item) return;
    if (item.type === 'asset') {
      handleBusinessNavigate({ target: 'assetDetail', item }, source);
    } else if (item.type === 'audit') {
      handleBusinessNavigate({ target: 'auditList', context: { kind: 'audit', item, initialTab: '设备异常', label: `${item.name} · ${item.code}` } }, source);
    } else if (item.type === 'accessory') {
      handleBusinessNavigate({ target: 'parts', context: { query: item.name, item } }, source);
    } else if (item.type === 'activity') {
      openHomeSection('content');
    }
  };

  const navigateToPage = (target, context = null) => {
    const actualTarget = typeof target === 'object' && target?.target ? target.target : target;
    const actualContext = typeof target === 'object'
      ? (target.context || (target.couponId ? { couponId: target.couponId } : context))
      : context;
    if (currentPage) {
      setPageHistory((prev) => [...prev, { page: currentPage, context: pageContext }]);
    }
    setCurrentPage(actualTarget);
    setPageContext(actualContext);
  };

  const handlePageBack = () => {
    if (pageHistory.length > 0) {
      const prev = pageHistory[pageHistory.length - 1];
      setPageHistory((prevStack) => prevStack.slice(0, -1));
      setCurrentPage(prev.page);
      setPageContext(prev.context);
    } else {
      closeCurrentPage();
    }
  };

  const closeCurrentPage = () => {
    setPageHistory([]);
    setCurrentPage(null);
    restoreNavigationSource();
  };

  if (showCustomerVoice) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
      >
        <CustomerVoice
          onBack={() => setShowCustomerVoice(false)}
          onRequireLogin={requireLogin}
          onInquiry={(context) => {
            setShowCustomerVoice(false);
            openInquiry('customer_voice_inquiry', context);
          }}
        />
      </PhoneFrame>
    );
  }

  if (inquiryContext) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
      >
        <InquiryForm
          context={inquiryContext}
          onBack={() => setInquiryContext(null)}
          onSubmit={(context) => {
            trackLeadIntent.inquirySubmit(context?.source, context);
            setDivisionToast('提交成功');
            window.setTimeout(() => setDivisionToast(''), 2500);
          }}
        />
      </PhoneFrame>
    );
  }

  if (showAllApplications) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
      >
        <AllApplications
          onBack={() => {
            setShowAllApplications(false);
            restoreNavigationSource();
          }}
          onNavigate={(action) => {
            handleBusinessNavigate(action, 'allApps');
          }}
          onOrderChange={setOrderedApplications}
        />
      </PhoneFrame>
    );
  }

  if (showMessageCenter) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
      >
        <MessageCenter
          demoMode={experienceMode}
          onRequireLogin={requireLogin}
          onBack={() => {
            setShowMessageCenter(false);
            restoreNavigationSource();
          }}
          onNavigate={(action) => handleBusinessNavigate(action, 'messages')}
          onUnreadChange={setMessageUnreadCount}
        />
      </PhoneFrame>
    );
  }

  if (selectedTask) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
      >
        <TaskDetail task={selectedTask} demoMode={experienceMode} onBack={() => setSelectedTask(null)} onRequireLogin={requireLogin} />
      </PhoneFrame>
    );
  }

  // 如果显示任务列表页 - 禁用渐变背景
  if (showTaskList) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
      >
        <TaskList
          demoMode={experienceMode}
          onBack={() => {
            setShowTaskList(false);
            restoreNavigationSource();
          }}
          onTaskClick={(task) => {
            if (experienceMode) {
              requireLogin();
              return;
            }
            setSelectedTask(task);
          }}
          onRequireLogin={requireLogin}
        />
      </PhoneFrame>
    );
  }

  // 如果显示最近查看列表详情页 - 禁用渐变背景
  if (showRecentList) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showServiceRail={experienceMode}
        onFeedback={() => setShowCustomerVoice(true)}
        onInquiry={() => openInquiry('recent_detail_service_rail')}
      >
        <RecentDetail
          onBack={() => {
            setShowRecentList(false);
            restoreNavigationSource();
          }}
          onDeviceClick={(device) => {
            setShowRecentList(false);
            setSelectedWorkCondition(device);
          }}
          demoMode={experienceMode}
        />
      </PhoneFrame>
    );
  }

  // 如果显示数据分析页 - 禁用渐变背景
  if (dataAnalysisDevice) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showServiceRail={experienceMode}
        onFeedback={() => setShowCustomerVoice(true)}
        onInquiry={() => openInquiry('data_analysis_service_rail', { model: dataAnalysisDevice?.name })}
      >
        <DataAnalysis
          device={dataAnalysisDevice}
          onBack={() => {
            setDataAnalysisDevice(null);
            if (!selectedWorkCondition) restoreNavigationSource();
          }}
        />
      </PhoneFrame>
    );
  }

  if (dataReportDevice) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showServiceRail={experienceMode}
        onFeedback={() => setShowCustomerVoice(true)}
        onInquiry={() => openInquiry('data_report_service_rail', { model: dataReportDevice?.name })}
      >
        <DataReport
          device={dataReportDevice}
          onBack={() => {
            setDataReportDevice(null);
            if (!selectedWorkCondition) restoreNavigationSource();
          }}
        />
      </PhoneFrame>
    );
  }

  // 如果显示资产工况详情页 - 禁用渐变背景和底部导航
  if (selectedWorkCondition) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showServiceRail={experienceMode}
        onFeedback={() => setShowCustomerVoice(true)}
        onInquiry={() => openInquiry('device_detail_service_rail', { model: selectedWorkCondition?.name })}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
      >
        <WorkConditionDetail
          device={selectedWorkCondition}
          escEvent={selectedWorkCondition?.code === escEvent.serialNumber ? escEvent : null}
          backLabel={currentPage === 'assetList' ? '返回资产列表' : navigationSource === 'search' ? '返回全域搜索' : '返回'}
          onBack={() => {
            cancelPendingSearchHistory();
            setSelectedWorkCondition(null);
            if (currentPage !== 'assetList') restoreNavigationSource();
          }}
          onMountSuccess={(device) => confirmSearchHistoryArrival('assetDetail', device || selectedWorkCondition)}
          onNavigate={(page) => {
            if (page === 'dataReport') setDataReportDevice(selectedWorkCondition);
            if (page === 'dataAnalysis') setDataAnalysisDevice(selectedWorkCondition);
          }}
          demoMode={experienceMode}
          onRequireLogin={requireLogin}
        />
      </PhoneFrame>
    );
  }

  // 如果显示审核设备详情页 - 禁用渐变背景
  if (selectedDevice) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={
          <BottomNav activeTab="audit" onTabChange={handleTabChange} showProfileDot={!userRole} demoMode={experienceMode} />
        }
        hideGradient={true}
        headerBackground="#FFFFFF"
        statusBarTheme="dark"
        statusTime={experienceMode ? '2:08' : '9:41'}
        batteryPercent={experienceMode ? '72' : undefined}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
      >
        <DeviceDetail
          device={selectedDevice}
          demoMode={experienceMode}
          onRequireLogin={requireLogin}
          onBack={() => {
            setSelectedDevice(null);
            if (currentPage !== 'auditList') restoreNavigationSource();
          }}
        />
      </PhoneFrame>
    );
  }

  // 如果显示搜索页，隐藏顶部导航栏和底部导航栏
  if (showSearchPage) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
      >
        <SearchPage
          guestMode={experienceMode}
          initialScannerOpen={openSearchWithScanner}
          initialState={searchSession}
          onStateChange={setSearchSession}
          onNavigate={(action) => handleBusinessNavigate(action, 'search')}
          onOpenDevice={(device) => {
            setShowSearchPage(false);
            setSelectedDevice(device);
          }}
          onRequireLogin={(tip) => {
            setShowSearchPage(false);
            if (tip) {
              setDivisionToast(tip);
              window.setTimeout(() => setDivisionToast(''), 1800);
            }
            requireLogin();
          }}
          onOpenAsset={() => {
            setOpenSearchWithScanner(false);
            if (experienceMode) {
              setShowSearchPage(false);
              requireLogin();
              return;
            }
            handleBusinessNavigate({ target: 'assetList', context: { label: '扫码识别资产' } }, 'search');
          }}
          onClose={() => {
            cancelPendingSearchHistory();
            setShowSearchPage(false);
            setOpenSearchWithScanner(false);
            restoreNavigationSource();
            restoreHomeScroll(savedHomeScrollTopRef.current);
          }}
        />
      </PhoneFrame>
    );
  }

  // 如果显示注册页，隐藏顶部导航栏和底部导航栏
  if (showRegisterPage) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
      >
        <Register
          onClose={() => setShowRegisterPage(false)}
          onLogin={() => {
            setShowRegisterPage(false);
            setShowAuthPortal(true);
          }}
          onRegisterSuccess={handleRegisterSuccess}
        />
      </PhoneFrame>
    );
  }

  // 如果显示设置页，隐藏顶部导航栏和底部导航栏
  if (showSettingsPage) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime="12:49"
        batteryPercent="80"
        showLoginPrompt={false}
      >
        <Settings
          onBack={() => setShowSettingsPage(false)}
          onLogout={experienceMode ? undefined : handleLogout}
        />
      </PhoneFrame>
    );
  }

  if (showQuickLogin) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime="16:25"
        batteryPercent="99"
        showLoginPrompt={false}
      >
        <QuickLogin
          onLoginAccount={handleQuickLoginAccount}
          onBrowseGuest={handleQuickLoginGuest}
          onOtherLogin={handleQuickLoginOther}
        />
      </PhoneFrame>
    );
  }

  // 如果显示账号登录/注册中转页，隐藏顶部导航栏和底部导航栏
  if (showAuthPortal) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={true}
        statusBarTheme="dark"
        statusTime="12:47"
        batteryPercent="80"
        showLoginPrompt={false}
      >
        <AuthPortal
          onLogin={() => handleLogin('login')}
          onRegister={() => {
            setShowAuthPortal(false);
            setShowRegisterPage(true);
          }}
          onOpenSettings={() => setShowSettingsPage(true)}
          onNavigateTab={handleAuthPortalNavigateTab}
        />
      </PhoneFrame>
    );
  }

  // 如果显示设备开机动态列表页，隐藏顶部导航栏和底部导航栏
  if (showDeviceStartupList) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
      >
        <DeviceStartupList
          demoMode={experienceMode}
          onDeviceClick={(device) => {
            setShowDeviceStartupList(false);
            setSelectedWorkCondition(device);
          }}
          onBack={() => {
            setShowDeviceStartupList(false);
            restoreNavigationSource();
          }}
        />
      </PhoneFrame>
    );
  }

  // 如果显示发布页面，隐藏顶部导航栏和底部导航栏
  if (showPublishPage) {
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
      >
        <ContentFeed
          showPublishPage={showPublishPage}
          setShowPublishPage={setShowPublishPage}
          demoMode={experienceMode}
          onRequireLogin={requireLogin}
        />
      </PhoneFrame>
    );
  }

  // 如果显示功能页面
  if (currentPage) {
    const activePageKey = typeof currentPage === 'object' && currentPage?.target ? currentPage.target : currentPage;
    const activeContext = typeof currentPage === 'object' && currentPage?.context ? { ...currentPage.context, ...pageContext } : pageContext;
    const renderPage = () => {
      switch (activePageKey) {
        case 'pointsMall':
          return <PointsMall onBack={handlePageBack} onNavigate={navigateToPage} />;
        case 'starDetails':
          return <StarDetails onBack={handlePageBack} onNavigate={navigateToPage} />;
        case 'prizeRedeem':
          return <PrizeRedeem onBack={handlePageBack} onNavigate={navigateToPage} />;
        case 'vouchers':
          return <Vouchers onBack={handlePageBack} onNavigate={navigateToPage} onRequireLogin={requireLogin} />;
        case 'couponDetail':
          return <CouponDetail couponId={activeContext?.couponId || pageContext?.couponId} onBack={handlePageBack} onRequireLogin={requireLogin} />;
        case 'parts':
          return (
            <PartsOrder
              onBack={() => {
                cancelPendingSearchHistory();
                closeCurrentPage();
              }}
              initialQuery={pageContext?.query}
              initialItem={pageContext?.item}
              demoMode={experienceMode}
              onRequireLogin={requireLogin}
              onMountSuccess={(item) => confirmSearchHistoryArrival('parts', item || pageContext?.item)}
            />
          );
        case 'productCenter':
          return (
            <ProductCenter
              onBack={() => {
                cancelPendingSearchHistory();
                closeCurrentPage();
              }}
              initialItem={pageContext?.item}
              demoMode={experienceMode}
              onRequireLogin={requireLogin}
              onMountSuccess={(item) => confirmSearchHistoryArrival('productCenter', item || pageContext?.item)}
            />
          );
        case 'serviceCenter':
          return <ServiceCenter onBack={closeCurrentPage} onInquiry={() => openInquiry('service_center')} />;
        case 'survey':
          return <Survey onBack={closeCurrentPage} />;
        case 'service':
          return <ServiceRequest onBack={closeCurrentPage} />;
        case 'maintenance':
          return <DeviceMaintenance onBack={closeCurrentPage} />;
        default:
          return null;
      }
    };

    const isDarkHeader = activePageKey === 'serviceCenter';
    return (
      <PhoneFrame
        topNav={null}
        bottomNav={null}
        hideGradient={!isDarkHeader}
        headerBackground={isDarkHeader ? '#353A47' : undefined}
        statusBarTheme={isDarkHeader ? 'light' : 'dark'}
        statusTime={experienceMode ? '7:46' : '9:41'}
        batteryPercent={experienceMode ? '75' : undefined}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
      >
        {renderPage()}
      </PhoneFrame>
    );
  }

  // 如果切换到"AI助手"页面
  if (activeTab === 'ai') {
    return (
      <PhoneFrame
        experienceMode={experienceMode}
        showFeedback={experienceMode}
        onFeedback={() => setShowCustomerVoice(true)}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
        topNav={
          <div className="h-[60px] px-4 flex items-center justify-between">
            {/* 返回按钮 */}
            <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            {/* 标题 */}
            <div className="text-white text-lg font-medium">AI助手</div>
            {/* 历史记录图标 */}
            <button className="w-8 h-8 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </button>
          </div>
        }
        bottomNav={null}
      >
        <AIAssistant onBack={() => setActiveTab('home')} />
      </PhoneFrame>
    );
  }

  // 如果切换到"资产"页面
  if (activeTab === 'asset') {
    return (
      <PhoneFrame
        hideGradient={true}
        headerBackground="#FFFFFF"
        statusBarTheme="dark"
        experienceMode={experienceMode}
        showFeedback={experienceMode}
        showServiceRail={experienceMode}
        onFeedback={() => setShowCustomerVoice(true)}
        onInquiry={() => openInquiry('asset_service_rail')}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
        overlay={divisionToast ? (
          <div className="absolute bottom-24 left-1/2 z-[100] -translate-x-1/2 max-w-[80%] rounded-full bg-black/75 px-4 py-2 text-[12px] text-white whitespace-normal break-words text-center pointer-events-none" dir="auto">{divisionToast}</div>
        ) : null}
        topNav={
          <div className="h-[60px] px-4 flex items-center justify-between">
            {/* 绑定设备或返回搜索按钮 - 左边 */}
            {navigationSource === 'search' ? (
              <button
                type="button"
                onClick={restoreNavigationSource}
                className="flex items-center px-3 py-1.5 border border-gray-300 rounded-full text-xs font-medium text-gray-700 bg-white active:bg-gray-100"
                aria-label="返回全域搜索"
              >
                <svg className="w-3.5 h-3.5 mr-1 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/>
                </svg>
                返回搜索
              </button>
            ) : (
              <button onClick={experienceMode ? requireLogin : undefined} className="flex items-center px-3 py-1.5 border border-[#1D232B] rounded-full text-xs text-[#1D232B]">
                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
                </svg>
                绑定设备
              </button>
            )}
            {/* 地图按钮 - 右边（用户提供的地图SVG） */}
            <button
              type="button"
              onClick={() => {
                setDivisionToast('地图模式已打开');
                window.setTimeout(() => setDivisionToast(''), 1800);
              }}
              className="w-8 h-8 flex items-center justify-center bg-[#F3F4F8] rounded-full"
              aria-label="地图模式"
            >
              <svg width="18" height="18" viewBox="0 0 1024 1024" fill="#1D232B">
                <path d="M85.333333 469.717333C85.333333 451.829333 99.658667 437.333333 117.333333 437.333333s32 14.506667 32 32.384V786.133333c0 5.962667 4.778667 10.794667 10.666667 10.794667a10.56 10.56 0 0 0 5.045333-1.28l154.848-84.021333a73.898667 73.898667 0 0 1 72.853334 1.290666l252.544 148.842667a10.56 10.56 0 0 0 10.122666 0.341333l213.333334-107.264c3.626667-1.824 5.92-5.568 5.92-9.664V469.717333C874.666667 451.829333 888.992 437.333333 906.666667 437.333333s32 14.506667 32 32.384V745.173333c0 28.682667-16.053333 54.890667-41.44 67.658667l-213.333334 107.264a73.898667 73.898667 0 0 1-70.805333-2.378667L360.533333 768.896a10.56 10.56 0 0 1-10.410666-0.192l-154.848 84.032a73.973333 73.973333 0 0 1-35.285334 8.96c-41.237333 0-74.666667-33.813333-74.666666-75.552V469.717333z m672-132.266666c0 87.808-73.173333 192.917333-217.056 320.288a42.666667 42.666667 0 0 1-56.554666 0C339.829333 530.378667 266.666667 425.258667 266.666667 337.450667 266.666667 203.968 376.64 96 512 96s245.333333 107.968 245.333333 241.450667z m-426.666666 0c0 61.514667 59.712 149.557333 181.333333 259.701333 121.621333-110.144 181.333333-198.186667 181.333333-259.701333C693.333333 239.584 612.277333 160 512 160s-181.333333 79.573333-181.333333 177.450667zM512 405.333333a64 64 0 1 1 0-128 64 64 0 0 1 0 128z"/>
              </svg>
            </button>
          </div>
        }
        bottomNav={
          <BottomNav activeTab={activeTab} onTabChange={handleTabChange} showProfileDot={!userRole} demoMode={experienceMode} />
        }
      >
        <Asset
          demoMode={experienceMode}
          navigationContext={assetNavigationContext}
          onMountSuccess={(ctx) => confirmSearchHistoryArrival('assetList', ctx || assetNavigationContext)}
          onDeviceClick={(device) => setSelectedWorkCondition(device)}
          onUnavailable={(device) => {
            setDivisionToast(`${device.displayName || device.name}详情即将补充`);
            window.setTimeout(() => setDivisionToast(''), 1800);
          }}
          onRequireLogin={requireLogin}
        />
      </PhoneFrame>
    );
  }

  // 如果切换到"审核"页面
  if (activeTab === 'audit') {
    return (
      <PhoneFrame
        experienceMode={experienceMode}
        showFeedback={experienceMode}
        showServiceRail={experienceMode}
        onFeedback={() => setShowCustomerVoice(true)}
        onInquiry={() => openInquiry('audit_service_rail')}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
        overlay={divisionToast ? (
          <div className="absolute bottom-24 left-1/2 z-[100] -translate-x-1/2 max-w-[80%] rounded-full bg-black/75 px-4 py-2 text-[12px] text-white whitespace-normal break-words text-center pointer-events-none" dir="auto">{divisionToast}</div>
        ) : null}
        hideGradient={true}
        headerBackground="#FFFFFF"
        statusBarTheme="dark"
        statusTime={experienceMode ? '2:08' : '9:41'}
        batteryPercent={experienceMode ? '72' : undefined}
        topNav={
          <div className="h-[48px] px-4 flex items-center bg-white border-b border-gray-100/60">
            {/* 搜索框和筛选图标在一起 */}
            <div className="flex-1 h-[36px] bg-[#F2F3F5] rounded-full flex items-center px-3.5">
              {/* 搜索图标 */}
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-2 text-gray-400 flex-shrink-0">
                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M11 11L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              {/* 搜索输入框 */}
              <input
                type="text"
                value={auditSearchQuery}
                onChange={(event) => setAuditSearchQuery(event.target.value)}
                placeholder="设备编号/昵称/车牌号"
                className="flex-1 bg-transparent text-gray-800 text-[13px] placeholder-gray-400 focus:outline-none"
              />
              {/* 筛选图标 - 在搜索框内部右侧 */}
              <button
                type="button"
                onClick={() => {
                  if (experienceMode) {
                    requireLogin();
                    return;
                  }
                  setDivisionToast('可按异常类型、状态与时间筛选');
                  window.setTimeout(() => setDivisionToast(''), 1800);
                }}
                aria-label="审核筛选"
                className="relative p-1 flex-shrink-0 cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#666666" strokeWidth="2">
                  <path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
                </svg>
                <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-[#EA3D4B] rounded-full" />
              </button>
            </div>
          </div>
        }
        bottomNav={
          <BottomNav activeTab={activeTab} onTabChange={handleTabChange} showProfileDot={!userRole} demoMode={experienceMode} />
        }
      >
        <Audit
          key={auditInitialTab}
          demoMode={experienceMode}
          searchQuery={auditSearchQuery}
          onRequireLogin={requireLogin}
          onDeviceClick={(device) => {
            if (experienceMode) {
              requireLogin();
              return;
            }
            setSelectedDevice(device);
          }}
          initialTab={auditInitialTab}
          navigationContext={auditNavigationContext}
        />
      </PhoneFrame>
    );
  }

  // 如果切换到"我的"页面
  if (activeTab === 'profile') {
    if (experienceMode) {
      return (
        <PhoneFrame
          topNav={null}
          bottomNav={null}
          hideGradient={true}
          statusBarTheme="dark"
          statusTime="12:47"
          batteryPercent="80"
          showLoginPrompt={false}
        >
          <AuthPortal
            onLogin={() => handleLogin('login')}
            onRegister={() => {
              setShowRegisterPage(true);
            }}
            onOpenSettings={() => setShowSettingsPage(true)}
            onNavigateTab={handleAuthPortalNavigateTab}
          />
        </PhoneFrame>
      );
    }

    return (
      <PhoneFrame
        experienceMode={experienceMode}
        showFeedback={experienceMode}
        showServiceRail={experienceMode}
        onFeedback={() => setShowCustomerVoice(true)}
        onInquiry={() => openInquiry('profile_service_rail')}
        showLoginPrompt={showLoginPrompt}
        onCloseLogin={() => setShowLoginPrompt(false)}
        onLogin={handleLogin}
        headerBackground="#F3F4F8"
        statusBarTheme="dark"
        topNav={
          <div className="h-[60px] px-4 py-2 flex items-center">
            {/* 用户头像 */}
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mr-2.5 relative shadow-xs border border-gray-200/80">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1D232B" strokeWidth="1.5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full flex items-center justify-center border border-white">
                <svg width="7" height="7" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
            </div>

            {/* 用户名和身份 */}
            <div className="flex-1">
              <div className="text-base font-bold text-[#1D232B]">{experienceMode ? '游客' : '三一'}</div>
              <div className="inline-block px-2 py-0.5 bg-black/5 rounded-full text-[10px] text-[#8D929C] mt-0.5">{experienceMode ? '游客模式' : '个体户'}</div>
            </div>

            {/* 右上角图标 */}
            <div className="flex items-center gap-2">
              {/* 客服图标 */}
              <button type="button" onClick={() => setShowCustomerVoice(true)} className="w-7 h-7 flex items-center justify-center bg-black/5 rounded-full hover:bg-black/10 transition-colors" aria-label="在线客服">
                <svg width="16" height="16" viewBox="0 0 1024 1024" fill="#1D232B">
                  <path d="M448 917.376C448 917.333333 576 917.333333 576 917.333333c0.085333 0 0-42.709333 0-42.709333C576 874.666667 448 874.666667 448 874.666667c-0.085333 0 0 42.709333 0 42.709333z m371.349333-173.034667C809.6 745.877333 799.573333 746.666667 789.333333 746.666667a21.333333 21.333333 0 0 1-21.333333-21.333334V384a21.333333 21.333333 0 0 1 21.333333-21.333333 191.146667 191.146667 0 0 1 92.373334 23.637333C828.202667 234.517333 681.045333 128 511.296 128 341.290667 128 193.749333 234.816 140.458667 387.328A191.125333 191.125333 0 0 1 234.666667 362.666667a21.333333 21.333333 0 0 1 21.333333 21.333333v341.333333a21.333333 21.333333 0 0 1-21.333333 21.333334 192 192 0 0 1-148.906667-313.216 21.269333 21.269333 0 0 1 0.042667-8.682667C127.36 228.288 304.469333 85.333333 511.274667 85.333333c209.706667 0 388.544 146.944 427.008 347.093334l0.213333 1.344A191.210667 191.210667 0 0 1 981.333333 554.666667c0 70.4-37.909333 131.968-94.421333 165.397333-57.642667 100.693333-154.752 174.762667-268.778667 204.074667A42.517333 42.517333 0 0 1 576 960h-128c-23.573333 0-42.666667-19.157333-42.666667-42.624v-42.752c0-23.552 18.922667-42.624 42.666667-42.624h128c23.573333 0 42.666667 19.157333 42.666667 42.624v5.141333a392.810667 392.810667 0 0 0 200.682666-135.424zM85.333333 554.666667c0.298667 133.589333 128 148.949333 128 148.949333V406.144s-128.298667 14.933333-128 148.522667z m853.333334 0c0.298667-133.589333-128-148.522667-128-148.522667v297.472s127.701333-15.36 128-148.949333z"/>
                </svg>
              </button>
              {/* 设置图标 */}
              <button type="button" onClick={experienceMode ? requireLogin : () => setShowSettingsPage(true)} className="w-7 h-7 flex items-center justify-center bg-black/5 rounded-full hover:bg-black/10 transition-colors" aria-label="设置">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1D232B" strokeWidth="2">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
              </button>
            </div>
          </div>
        }
        bottomNav={
          <BottomNav activeTab={activeTab} onTabChange={handleTabChange} showProfileDot={!userRole} demoMode={experienceMode} />
        }
      >
        <CouponReminder onNavigate={(action) => handleBusinessNavigate(action, 'reminder')} />
        <Profile
          userRole={userRole}
          demoMode={experienceMode}
          onRoleConfirm={(role) => setUserRole(role)}
          onFeedback={() => setShowCustomerVoice(true)}
          onRequireLogin={requireLogin}
          onNavigate={(target) => {
            if (target === 'pointsMall' || target === 'vouchers' || target === 'starDetails' || target === 'prizeRedeem') {
              navigateToPage(target);
              return;
            }
            if (target === 'auditList') handleBusinessNavigate({ target: 'auditList' });
            if (target === 'usageReport') handleBusinessNavigate({ target: 'usageReport', item: experienceMode ? GUEST_DEMO_DEVICES[0] : undefined });
            if (target === 'content') openHomeSection('content');
            if (target === 'selfService') {
              setDivisionToast('自助服务演示：请选择常见问题或服务网点');
              window.setTimeout(() => setDivisionToast(''), 1800);
            }
          }}
        />
      </PhoneFrame>
    );
  }

  return (
    <>
      {notice && (
        <NoticeDetail key={notice.id} notice={notice} onSelect={setNotice} onBack={() => setNotice(null)} />
      )}
      <div hidden={Boolean(notice)}>
    <PhoneFrame
      experienceMode={experienceMode}
      showExperienceNotice={experienceMode && !showDivisionSwitcher}
      headerBackground="linear-gradient(135deg, #09BFE2 0%, #009FFF 100%)"
      statusBarTheme="dark"
      statusTime={experienceMode ? '7:46' : '9:41'}
      showStatusProfile={experienceMode}
      batteryPercent={experienceMode ? '75' : undefined}
      contentRoundedTop
      showFeedback={experienceMode}
      onFeedback={() => setShowCustomerVoice(true)}
      showServiceRail={experienceMode}
      onInquiry={() => openInquiry('homepage_service_rail')}
      showLoginPrompt={showLoginPrompt}
      onCloseLogin={() => setShowLoginPrompt(false)}
      onLogin={handleLogin}
      overlay={
        launching ? <LaunchAd onExit={finishLaunch} /> : showDivisionSwitcher ? (
          <DivisionSwitcher
            divisions={BUSINESS_SCOPES}
            currentDivision={currentDivision}
            onSelect={handleDivisionSelect}
            onClose={() => !isSwitchingDivision && setShowDivisionSwitcher(false)}
            isSwitching={isSwitchingDivision}
            experienceMode={experienceMode}
            onToggleExperience={toggleExperienceMode}
          />
        ) : null
      }
      topNav={
        experienceMode ? (
          <GuestTopNav
            onLoginClick={() => setShowAuthPortal(true)}
            onSearchClick={handleSearchClick}
            onScanClick={handleScanClick}
            onNotificationClick={handleNotificationClick}
            onAddClick={requireLogin}
            notificationCount={messageUnreadCount}
          />
        ) : (
          <TopNav
            onSearchClick={handleSearchClick}
            onNotificationClick={handleNotificationClick}
            onMoreClick={handleMoreClick}
            onScanClick={handleScanClick}
            currentDivision={currentDivision}
            hasMultipleDivisions={BUSINESS_SCOPES.length > 1}
            onDivisionClick={handleOpenDivisionSwitcher}
            showDivisionCoachmark={showDivisionCoachmark}
            onDismissDivisionCoachmark={() => {
              rememberDivisionGuide();
              setShowDivisionCoachmark(false);
            }}
            notificationCount={messageUnreadCount}
          />
        )
      }
      bottomNav={
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} isScrolled={isScrolled} onScrollToTop={scrollToTop} showProfileDot={!userRole} demoMode={experienceMode} />
      }
      floatingButton={
        // 发布按钮：底部导航在 home + 非发布流程 + ContentFeed 上报社区可发布
        activeTab === 'home' && !showPublishPage && isCommunityPublishEligible && isCommunityPublishViewportActive ? (
          <div
            className="w-[56px] h-[56px] bg-[#009EF0] rounded-full flex items-center justify-center shadow-lg cursor-pointer active:scale-95 transition-transform"
            onClick={experienceMode ? requireLogin : handlePublishClick}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 5V19" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M5 12H19" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        ) : null
      }
    >
      <>
        <CouponReminder onNavigate={(action) => handleBusinessNavigate(action, 'reminder')} />
        {/* 中间内容区域 - 可滚动 */}
        <div
          ref={contentRef}
          data-scroll-container
          onScroll={handleScroll}
          className="bg-bg-gray h-full overflow-y-auto [overflow-anchor:none]"
          style={{ overflowAnchor: 'none' }}
        >
          <HomeNotices onSelect={setNotice} inactive={Boolean(notice)} />
          {/* 快捷功能入口 */}
          <QuickAccess
            onGraySurface
            key={currentDivision.id}
            onNavigate={(action) => handleBusinessNavigate(action)}
            primaryItems={currentDivision.isGlobal ? null : currentDivision.quickItems}
            applications={orderedApplications}
            showInquiryShortcut={experienceMode}
            demoMode={experienceMode}
            onRequireLogin={requireLogin}
            onUnavailable={(item) => {
              setDivisionToast(`${item.name}的游客权限待确认`);
              window.setTimeout(() => setDivisionToast(''), 1800);
            }}
          />

        {/* 最近查看 */}
        <RecentView demoMode={experienceMode} onNavigate={(type, item) => {
          if (type === 'recentList') {
            setShowRecentList(true);
          } else if (type === 'recentCard') {
            handleRecentNavigate(item);
          }
        }} />

        {/* 我的任务 */}
        <MyTasksSummary
          tenantType="enterprise"
          demoMode={experienceMode}
          onTaskListClick={() => setShowTaskList(true)}
          onTaskClick={(task) => {
            if (experienceMode) {
              requireLogin();
              return;
            }
            setSelectedTask(task);
          }}
        />

        {/* 设备开机动态 */}
          <DeviceStartup
            demoMode={experienceMode}
            onShowList={() => setShowDeviceStartupList(true)}
            onDeviceClick={() => setSelectedWorkCondition(experienceMode ? (GUEST_DEMO_DEVICES.find((d) => d.code === 'SY014CF0113D8') || GUEST_DEMO_DEVICES[0]) : normalizeDevice({
              name: '三一平地机',
              code: 'SAC1300C8PHEVHUF',
              image: 'images/机手社区/挖掘机/挖掘机_02.jpg',
            }))}
            {...(experienceMode ? {
              deviceName: '挖掘机 · SY014CF0113D8',
              deviceImage: 'images/审核/挖掘机.jpg',
              primaryMetric: { value: '0.01h', label: '当日总工时' },
              secondaryMetric: { value: '0.15L', label: '当日总能耗' },
              totalCount: 3,
              location: '中国',
              reportTime: '2026-09-23 08:30 (UTC+8)',
            } : currentDivision.operation)}
          />

        {/* 审核事件 */}
        <AuditEvents demoMode={experienceMode} onRequireLogin={requireLogin} onCategoryClick={handleAuditCategoryClick} />

        {/* 内容信息流 */}
          <div data-home-section="content">
            <ContentFeed
              ref={contentFeedRef}
              showPublishPage={showPublishPage}
              setShowPublishPage={setShowPublishPage}
              setIsCommunityPublishEligible={setIsCommunityPublishEligible}
              setIsCommunityPublishViewportActive={setIsCommunityPublishViewportActive}
              onInquiry={(context) => openInquiry('homepage_ad_banner', context)}
              demoMode={experienceMode}
              onRequireLogin={requireLogin}
            />
          </div>
        </div>
        {divisionToast && <div className="absolute bottom-24 left-1/2 z-[100] -translate-x-1/2 max-w-[80%] rounded-full bg-black/75 px-4 py-2 text-[12px] text-white whitespace-normal break-words text-center pointer-events-none" dir="auto">{divisionToast}</div>}
      </>
    </PhoneFrame>
      </div>
    </>
  );
};

export default Home;
