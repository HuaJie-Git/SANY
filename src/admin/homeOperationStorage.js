import { effectiveTime as splashEffectiveTime } from './splashSchedule.js';
import { upgradeSample } from './splashAssets.js';
/**
 * 首页独立运营配置模块数据与状态管理层（R-004 国内平台参考、国区投放与多语言）
 * 模块：广告管理（开屏广告、首页轮播）、活动管理、优惠券管理（模板/发放/记录）、行业动态
 * 规则：各业务独立存储，多语言由后台配置，开屏广告按注册国区投放，其他模块沿用租户国区优先，到期自动计算下线
 */

// 13 种系统支持语言（R-004 用户确认，阿拉伯语包含 RTL 文本方向）
export const SUPPORTED_LANGUAGES = [
  { code: 'zh-CN', label: '中文 (简体)', dir: 'ltr', isDefault: true },
  { code: 'en-US', label: 'English (US)', dir: 'ltr' },
  { code: 'es-ES', label: 'Español (西班牙语)', dir: 'ltr' },
  { code: 'fr-FR', label: 'Français (法语)', dir: 'ltr' },
  { code: 'pt-PT', label: 'Português (葡萄牙语)', dir: 'ltr' },
  { code: 'ar-SA', label: 'العربية (阿拉伯语)', dir: 'rtl' },
  { code: 'th-TH', label: 'ไทย (泰语)', dir: 'ltr' },
  { code: 'de-DE', label: 'Deutsch (德语)', dir: 'ltr' },
  { code: 'it-IT', label: 'Italiano (意大利语)', dir: 'ltr' },
  { code: 'km-KH', label: 'ភាសាខ្មែរ (柬埔寨语)', dir: 'ltr' },
  { code: 'ru-RU', label: 'Русский (俄语)', dir: 'ltr' },
  { code: 'ko-KR', label: '한국어 (韩语)', dir: 'ltr' },
  { code: 'ms-MY', label: 'Bahasa Melayu (马来语)', dir: 'ltr' },
  { code: 'vi-VN', label: 'Tiếng Việt (越南语)', dir: 'ltr' },
];

// 投放国家/地区代码与币种（R-004 国区为投放条件）
export const TARGET_REGIONS = [
  { code: 'ALL', label: '全区通用 (全球投放)', currency: 'CNY', symbol: '¥' },
  { code: 'CN', label: '中国大陆 (CN)', currency: 'CNY', symbol: '¥' },
  { code: 'US', label: '美国 (US)', currency: 'USD', symbol: '$' },
  { code: 'DE', label: '德国 (DE)', currency: 'EUR', symbol: '€' },
  { code: 'SA', label: '沙特阿拉伯 (SA)', currency: 'SAR', symbol: '﷼' },
  { code: 'TH', label: '泰国 (TH)', currency: 'THB', symbol: '฿' },
  { code: 'VN', label: '越南 (VN)', currency: 'VND', symbol: '₫' },
  { code: 'RU', label: '俄罗斯 (RU)', currency: 'RUB', symbol: '₽' },
  { code: 'BR', label: '巴西 (BR)', currency: 'BRL', symbol: 'R$' },
];

export const HOME_MODULES = {
  banner: {
    key: 'banner',
    label: '首页轮播广告',
    path: 'banner',
    storageKey: 'sanvist_home_banner_items',
    appRegion: 'APP 首页「全部」Tab 焦点小卡轮播',
    isPlaceholder: false,
    guide: '对应 APP 首页“全部”Tab 顶部的焦点小卡轮播。当前 APP 小卡轮播仅指示点可轮播切换、未实现点击跳转，外链/站内跳转为产品设计建议。瀑布流底部横幅广告（我要询价/关闭反馈）为不同广告位。',
    heading: '轮播素材信息',
    newBtnText: '新建轮播广告',
  },
  splash: {
    key: 'splash',
    label: '启动开屏广告',
    path: 'banner',
    storageKey: 'sanvist_home_splash_items',
    appRegion: 'APP 启动全屏开屏（新增规划）',
    isPlaceholder: true,
    guide: '【新增产品设计 · APP 暂未实现】启动全屏开屏广告位，可配置全屏图、跳过倒计时、弹出频次、落地目标及多语言版本。当前 APP 仅有首页轮播小卡。',
    heading: '开屏广告配置',
    newBtnText: '新建开屏广告',
  },
  activity: {
    key: 'activity',
    label: '活动管理',
    path: 'activity',
    storageKey: 'sanvist_home_activity_items',
    appRegion: 'APP 首页「活动」Tab 卡片流',
    isPlaceholder: false,
    guide: '对应 APP 首页“活动”Tab 卡片流。展示封面、进行中/已结束状态、浏览量展示指标、标题及日期，点击进入活动详情页。APP 当前详情正文为静态介绍，更多业务功能待后续版本规划。',
    heading: '活动信息',
    newBtnText: '新建活动',
  },
  offer: {
    key: 'offer',
    label: '优惠券管理',
    path: 'offer',
    storageKey: 'sanvist_home_offer_items',
    appRegion: 'APP 首页「优惠(占位)」Tab',
    isPlaceholder: true,
    guide: '包含优惠券模板、派发计划（主动领取/定向发券）与发放记录。支持多币种与国区配置，模拟派发演示。',
    heading: '优惠券模板',
    newBtnText: '新建优惠券',
  },
  news: {
    key: 'news',
    label: '行业动态',
    path: 'news',
    storageKey: 'sanvist_home_news_items',
    appRegion: 'APP 首页「行业动态(占位)」Tab',
    isPlaceholder: true,
    guide: '【APP 占位模块 · 设计方案建议】APP 首页“行业动态”当前为占位 Tab，点击回落全部数据；此处按资讯文章卡片设计（封面、标题、正文及来源），浏览量为客户端展示指标，正文流转规则待业务确认。',
    heading: '文章信息',
    newBtnText: '新建行业动态',
  },
};

// 种子数据：所有图片路径均在 public 真实存在
const INITIAL_BANNER_ITEMS = [
  {
    id: 'banner_1',
    title: '三一重卡，运输主力，领跑新能源赛道',
    module: '轮播广告',
    moduleKey: 'banner',
    cover: '/images/机手社区/三一重卡/三一重卡_01.jpg',
    link: 'https://www.sanygroup.com/truck',
    start: '2026-11-01T09:00',
    end: '2026-12-30T23:59',
    sort: 10,
    status: '展示中',
    manualOffline: false,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: { destinationType: 'H5外链' },
    createdAt: '2026-11-01T08:00:00.000Z',
    updatedAt: '2026-11-01T08:00:00.000Z',
  },
  {
    id: 'banner_2',
    title: '三一设备冬季关爱服务周',
    module: '轮播广告',
    moduleKey: 'banner',
    cover: '/images/机手社区/三一起重机/三一起重机_03.jpg',
    link: 'https://www.sanygroup.com/winter-service',
    start: '2026-12-01T09:00',
    end: '2026-12-31T23:59',
    sort: 20,
    status: '待开始',
    manualOffline: false,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: { destinationType: 'H5外链' },
    createdAt: '2026-11-02T09:00:00.000Z',
    updatedAt: '2026-11-02T09:00:00.000Z',
  },
  {
    id: 'banner_3',
    title: '2026工程机械秋季全球交付仪式',
    module: '轮播广告',
    moduleKey: 'banner',
    cover: '/images/机手社区/挖掘机/挖掘机_03.jpg',
    link: 'https://www.sanygroup.com/delivery',
    start: '2026-09-01T09:00',
    end: '2026-10-15T23:59',
    sort: 30,
    status: '已下线',
    manualOffline: true,
    targetRegions: ['ALL'],
    targetRegion: 'ALL',
    extra: { destinationType: 'H5外链' },
    createdAt: '2026-09-01T08:00:00.000Z',
    updatedAt: '2026-10-15T23:59:00.000Z',
  },
  {
    id: 'banner_4',
    title: '全新一代电动起重机全球发布会预告',
    module: '轮播广告',
    moduleKey: 'banner',
    cover: '/images/机手社区/三一起重机/三一起重机_06.jpg',
    link: '',
    start: '',
    end: '',
    sort: 100,
    status: '草稿',
    manualOffline: false,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: { destinationType: 'H5外链' },
    createdAt: '2026-11-03T10:00:00.000Z',
    updatedAt: '2026-11-03T10:00:00.000Z',
  },
];

const INITIAL_ACTIVITY_ITEMS = [
  {
    id: 'act_1',
    title: '三一机友俱乐部年度技能争霸赛',
    module: '活动',
    moduleKey: 'activity',
    cover: '/images/机手社区/泵车/泵车_04.jpg',
    link: 'https://www.sanygroup.com/club-competition',
    start: '2026-11-01T09:00',
    end: '2026-12-25T23:59',
    sort: 10,
    status: '展示中',
    manualOffline: false,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: {
      eventStart: '2026-11-15T09:00',
      eventEnd: '2026-12-20T18:00',
      views: 5000,
      bodyText: '全国机手技能比拼盛典，设置挖掘机精准作业、重卡节能驾驶等多个竞赛单元，报名参与即享定制礼品。',
    },
    createdAt: '2026-11-01T08:30:00.000Z',
    updatedAt: '2026-11-01T08:30:00.000Z',
  },
  {
    id: 'act_2',
    title: '零碳矿区·绿色智慧矿山设备体验沙龙',
    module: '活动',
    moduleKey: 'activity',
    cover: '/images/机手社区/矿卡/矿卡_03.jpg',
    link: 'https://www.sanygroup.com/green-mine',
    start: '2026-12-05T09:00',
    end: '2026-12-20T23:59',
    sort: 20,
    status: '待开始',
    manualOffline: false,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: {
      eventStart: '2026-12-10T14:00',
      eventEnd: '2026-12-12T17:00',
      views: 3200,
      bodyText: '邀请矿山企业客户实地试驾纯电动宽体车与大型电动挖掘机，探讨充换电一体化与零碳矿区降本方案。',
    },
    createdAt: '2026-11-02T10:00:00.000Z',
    updatedAt: '2026-11-02T10:00:00.000Z',
  },
  {
    id: 'act_3',
    title: '工程机械夏日清凉巡检季',
    module: '活动',
    moduleKey: 'activity',
    cover: '/images/机手社区/挖掘机/挖掘机_04.jpg',
    link: 'https://www.sanygroup.com/summer-inspection',
    start: '2026-07-01T09:00',
    end: '2026-08-31T23:59',
    sort: 50,
    status: '已下线',
    manualOffline: true,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: {
      eventStart: '2026-07-10T08:00',
      eventEnd: '2026-08-25T18:00',
      views: 1850,
      bodyText: '三一专业服务工程师为全国高温工况设备提供免费空调滤清器清洗与液压油温健康检查。',
    },
    createdAt: '2026-07-01T08:00:00.000Z',
    updatedAt: '2026-08-31T23:59:00.000Z',
  },
  {
    id: 'act_4',
    title: '2027春季新机品鉴订货会预备方案',
    module: '活动',
    moduleKey: 'activity',
    cover: '/images/机手社区/三一重卡/三一重卡_03.jpg',
    link: '',
    start: '',
    end: '',
    sort: 100,
    status: '草稿',
    manualOffline: false,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: {
      eventStart: '',
      eventEnd: '',
      views: 0,
      bodyText: '面向重点大客户的早鸟订购专场，具体优惠政策与活动细则待市场部确认后发布。',
    },
    createdAt: '2026-11-04T11:00:00.000Z',
    updatedAt: '2026-11-04T11:00:00.000Z',
  },
];

const INITIAL_OFFER_ITEMS = [
  {
    id: 'off_1',
    title: '三一设备冬季服务活动与配件特惠',
    module: '优惠',
    moduleKey: 'offer',
    cover: '/images/机手社区/三一起重机/三一起重机_03.jpg',
    link: 'https://www.sanygroup.com/winter-offer',
    start: '2026-11-01T09:00',
    end: '2026-12-31T23:59',
    sort: 10,
    status: '展示中',
    manualOffline: false,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: {
      offerSummary: '核心液压件与防冻保养套装限时88折特惠',
      views: 880,
      bodyText: '针对北方冬季施工设备，提供发动机防冻液、高品质润滑脂及滤清器保养套餐特价优惠。',
    },
    createdAt: '2026-11-01T09:10:00.000Z',
    updatedAt: '2026-11-01T09:10:00.000Z',
  },
  {
    id: 'off_2',
    title: '新能源纯电装载机专属充电桩安装补贴',
    module: '优惠',
    moduleKey: 'offer',
    cover: '/images/机手社区/矿卡/矿卡_03.jpg',
    link: 'https://www.sanygroup.com/loader-subsidy',
    start: '2026-11-15T09:00',
    end: '2027-01-15T23:59',
    sort: 20,
    status: '待开始',
    manualOffline: false,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: {
      offerSummary: '首台新能源装载机享最高15000元快充桩配建补贴',
      views: 650,
      bodyText: '限时申请，适用于认证签约企业客户，由当地授权服务中心上门勘测安装。',
    },
    createdAt: '2026-11-02T14:00:00.000Z',
    updatedAt: '2026-11-02T14:00:00.000Z',
  },
  {
    id: 'off_3',
    title: '老旧设备置换万元原厂易损件大礼包',
    module: '优惠',
    moduleKey: 'offer',
    cover: '/images/机手社区/挖掘机/挖掘机_03.jpg',
    link: 'https://www.sanygroup.com/trade-in',
    start: '2026-08-01T09:00',
    end: '2026-09-30T23:59',
    sort: 40,
    status: '已下线',
    manualOffline: true,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: {
      offerSummary: '置换国四新机赠送价值10000元原厂配件券',
      views: 1200,
      bodyText: '置换活动已于三季度末结束，后续置换政策请关注新季度通知。',
    },
    createdAt: '2026-08-01T08:00:00.000Z',
    updatedAt: '2026-09-30T23:59:00.000Z',
  },
  {
    id: 'off_4',
    title: '三一官方商城新认证车主首单立减金',
    module: '优惠',
    moduleKey: 'offer',
    cover: '/images/机手社区/泵车/泵车_04.jpg',
    link: '',
    start: '',
    end: '',
    sort: 100,
    status: '草稿',
    manualOffline: false,
    targetRegions: ['CN'],
    targetRegion: 'CN',
    extra: {
      offerSummary: '完成车主实名认证即送200元配件商城通用代金券（待确认）',
      views: 0,
      bodyText: '优惠券发放规则、有效期限及核销系统待业务侧进一步确认。',
    },
    createdAt: '2026-11-05T09:00:00.000Z',
    updatedAt: '2026-11-05T09:00:00.000Z',
  },
];

const INITIAL_NEWS_ITEMS = [
  {
    id: 'news_1',
    title: '越南电动重卡市场已全面从“观望”迈入“行动”',
    module: '行业动态',
    moduleKey: 'news',
    cover: '/images/机手社区/三一重卡/三一重卡_03.jpg',
    link: 'https://www.sanygroup.com/news/vietnam-trucks',
    start: '2026-11-01T09:00',
    end: '2026-12-30T23:59',
    sort: 10,
    status: '展示中',
    manualOffline: false,
    extra: {
      source: '三一国际',
      views: 1233,
      bodyText: '随着绿色物流发展加速，越南多处港口与工业园区正式批量引入三一电动重卡，实现单月减碳达千吨以上，为东南亚绿色物流提供成熟标杆。',
    },
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-11-01T09:00:00.000Z',
  },
  {
    id: 'news_2',
    title: '三一E6电动正面吊投入使用，助力绿色智慧港口升级',
    module: '行业动态',
    moduleKey: 'news',
    cover: '/images/机手社区/三一起重机/三一起重机_06.jpg',
    link: 'https://www.sanygroup.com/news/e6-crane',
    start: '2026-11-02T09:00',
    end: '2026-12-30T23:59',
    sort: 20,
    status: '展示中',
    manualOffline: false,
    extra: {
      source: '三一港机',
      views: 2450,
      bodyText: '全新一代E6纯电正面吊在沿海港口完成重载连续作业测试，单箱能耗下降60%，综合噪音与维护成本均优于传统燃油机型。',
    },
    createdAt: '2026-11-02T11:00:00.000Z',
    updatedAt: '2026-11-02T11:00:00.000Z',
  },
  {
    id: 'news_3',
    title: 'Bonjour！三一即将登台法国巴黎工程机械博览会Intermat',
    module: '行业动态',
    moduleKey: 'news',
    cover: '/images/机手社区/挖掘机/挖掘机_04.jpg',
    link: 'https://www.sanygroup.com/news/paris-expo',
    start: '2026-11-05T09:00',
    end: '2026-12-30T23:59',
    sort: 30,
    status: '展示中',
    manualOffline: false,
    extra: {
      source: '三一欧洲',
      views: 980,
      bodyText: '三一全系列欧五/欧六排放及全电驱动工程机械产品将在巴黎展出，向国际市场展示高端化、智能化、绿色化的制造力量。',
    },
    createdAt: '2026-11-05T10:00:00.000Z',
    updatedAt: '2026-11-05T10:00:00.000Z',
  },
  {
    id: 'news_4',
    title: '智慧矿山无人驾驶运输作业行业规范研讨在京举行',
    module: '行业动态',
    moduleKey: 'news',
    cover: '/images/机手社区/矿卡/矿卡_03.jpg',
    link: '',
    start: '',
    end: '',
    sort: 100,
    status: '草稿',
    manualOffline: false,
    extra: {
      source: '中国工程机械工业协会',
      views: 0,
      bodyText: '行业专家共同探讨无人驾驶宽体车道路协同与安全规程，推进技术规范与落地试验标准建设。',
    },
    createdAt: '2026-11-05T14:00:00.000Z',
    updatedAt: '2026-11-05T14:00:00.000Z',
  },
];

// 启动开屏广告种子数据（R-004 用户已确认新增广告位，全屏手机尺寸模拟）
export const INITIAL_SPLASH_ITEMS = [
  {
    id: 'splash_1',
    title: '三一集团 2026 全球数字化先锋季',
    module: '启动开屏广告',
    moduleKey: 'splash',
    cover: '/images/机手社区/挖掘机/挖掘机_03.jpg',
    link: 'https://www.sanygroup.com/digital-2026',
    start: '2026-11-01T00:00',
    end: '2026-12-31T23:59',
    sort: 10,
    status: '展示中',
    manualOffline: false,
    targetRegion: 'CN',
    extra: {
      destinationType: 'H5外链',
      displayDuration: 5,
      allowSkip: true,
      frequency: '每日首次',
    },
    languages: {
      'zh-CN': {
        title: '三一集团 2026 全球数字化先锋季',
        cover: '/images/机手社区/挖掘机/挖掘机_03.jpg',
        link: 'https://www.sanygroup.com/digital-2026',
      },
      'en-US': {
        title: 'SANY 2026 Global Digital Pioneer Season',
        cover: '/images/机手社区/挖掘机/挖掘机_03.jpg',
        link: 'https://www.sanygroup.com/en/digital-2026',
      },
      'ar-SA': {
        title: 'موسم ساني الرقمي العالمي 2026',
        cover: '/images/机手社区/挖掘机/挖掘机_03.jpg',
        link: 'https://www.sanygroup.com/ar',
      },
    },
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-01T00:00:00.000Z',
  },
  {
    id: 'splash_2',
    title: '全电化工程机械·零碳未来先锋品鉴',
    module: '启动开屏广告',
    moduleKey: 'splash',
    cover: '/images/机手社区/三一重卡/三一重卡_01.jpg',
    link: 'https://www.sanygroup.com/zero-carbon',
    start: '2026-12-01T09:00',
    end: '2026-12-25T23:59',
    sort: 20,
    status: '待开始',
    manualOffline: false,
    targetRegion: 'ALL',
    extra: {
      destinationType: 'H5外链',
      displayDuration: 3,
      allowSkip: true,
      frequency: '每次启动',
    },
    languages: {
      'zh-CN': {
        title: '全电化工程机械·零碳未来先锋品鉴',
        cover: '/images/机手社区/三一重卡/三一重卡_01.jpg',
        link: 'https://www.sanygroup.com/zero-carbon',
      },
    },
    createdAt: '2026-11-02T10:00:00.000Z',
    updatedAt: '2026-11-02T10:00:00.000Z',
  },
].map(upgradeSample);

// 优惠券模板种子数据（R-004 国内平台参考：券种、面额、门槛、适用范围、库存、有效期、国家与币种）
export const INITIAL_COUPON_TEMPLATES = [
  {
    id: 'coupon_tpl_1',
    name: '核心配件专享 88 折特惠券',
    type: '折扣券',
    discountValue: 88,
    minOrderValue: 500,
    country: 'CN',
    currency: 'CNY',
    scope: '易损配件及日常养护耗材',
    totalStock: 1000,
    claimedCount: 420,
    usedCount: 185,
    userLimit: 2,
    validityType: '固定时间段',
    validStart: '2026-11-01T00:00',
    validEnd: '2026-12-31T23:59',
    status: '启用中',
    targetRegion: 'CN',
    cover: '/images/机手社区/三一起重机/三一起重机_03.jpg',
    ruleDesc: '针对北方冬季施工设备，核心液压件、防冻液与滤清器套装限时 8.8 折特惠；单笔订单最高优惠 2000 元。',
    languages: {
      'zh-CN': {
        name: '核心配件专享 88 折特惠券',
        ruleDesc: '针对北方冬季施工设备，核心液压件、防冻液与滤清器套装限时 8.8 折特惠；单笔订单最高优惠 2000 元。',
      },
      'en-US': {
        name: 'Core Parts 12% OFF Discount Coupon',
        ruleDesc: 'Enjoy 12% off on genuine hydraulic parts, antifreeze, and filter maintenance packages.',
      },
      'ar-SA': {
        name: 'قسيمة خصم 12% لقطع الغيار الأصلية',
        ruleDesc: 'خصم 12% على قطع الغيار الهيدروليكية وحزم الصيانة.',
      },
    },
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-11-01T09:00:00.000Z',
  },
  {
    id: 'coupon_tpl_2',
    name: '新能源装载机充电桩建设 500 元立减券',
    type: '满减券',
    discountValue: 500,
    minOrderValue: 2000,
    country: 'CN',
    currency: 'CNY',
    scope: '快速充电桩及配电辅材',
    totalStock: 500,
    claimedCount: 160,
    usedCount: 52,
    userLimit: 1,
    validityType: '领取后有效天数',
    validDays: 30,
    status: '启用中',
    targetRegion: 'CN',
    cover: '/images/机手社区/矿卡/矿卡_03.jpg',
    ruleDesc: '认证签约企业客户专属，由当地授权服务中心上门勘测安装充电桩时抵扣配套辅材费。',
    languages: {
      'zh-CN': {
        name: '新能源装载机充电桩建设 500 元立减券',
        ruleDesc: '认证签约企业客户专属，由当地授权服务中心上门勘测安装充电桩时抵扣配套辅材费。',
      },
    },
    createdAt: '2026-11-02T10:00:00.000Z',
    updatedAt: '2026-11-02T10:00:00.000Z',
  },
  {
    id: 'coupon_tpl_3',
    name: '认证车主首单体验立减券',
    type: '满减券',
    discountValue: 200,
    minOrderValue: 300,
    country: 'CN',
    currency: 'CNY',
    scope: '官方商城全品类配件',
    totalStock: 2000,
    claimedCount: 890,
    usedCount: 430,
    userLimit: 2,
    validityType: '固定时间段',
    validStart: '2026-11-01T00:00',
    validEnd: '2027-01-31T23:59',
    status: '启用中',
    targetRegion: 'ALL',
    cover: '/images/机手社区/泵车/泵车_04.jpg',
    ruleDesc: '完成车主实名认证后即享，首单采购配件直接抵扣 200 元现金。',
    languages: {
      'zh-CN': {
        name: '认证车主首单体验立减券',
        ruleDesc: '完成车主实名认证后即享，首单采购配件直接抵扣 200 元现金。',
      },
      'en-US': {
        name: 'Verified Owner $30 Welcome Voucher',
        ruleDesc: '$30 off for newly verified equipment owners on first genuine parts order.',
      },
    },
    createdAt: '2026-11-03T11:00:00.000Z',
    updatedAt: '2026-11-03T11:00:00.000Z',
  },
];

// 优惠券派发计划种子
export const INITIAL_COUPON_PLANS = [
  {
    id: 'plan_1',
    templateId: 'coupon_tpl_1',
    templateName: '核心配件专享 88 折特惠券',
    distributionType: '用户主动领取(APP专区展示)',
    targetAudience: '全部注册用户',
    targetRegions: ['CN'],
    targetRegion: 'CN',
    startTime: '2026-11-01T00:00:00.000Z',
    endTime: '2026-12-31T23:59:59.000Z',
    grantAmount: 500,
    status: '进行中',
    createdAt: '2026-11-01T09:30:00.000Z',
  },
  {
    id: 'plan_2',
    templateId: 'coupon_tpl_2',
    templateName: '新能源装载机充电桩建设 500 元立减券',
    distributionType: '定向派发(指定人群)',
    targetAudience: '国区认证机手',
    targetRegions: ['CN'],
    targetRegion: 'CN',
    grantAmount: 200,
    status: '已完成',
    createdAt: '2026-11-02T14:20:00.000Z',
  },
  {
    id: 'plan_3',
    templateId: 'coupon_tpl_3',
    templateName: '认证车主首单体验立减券',
    distributionType: '用户主动领取(APP专区展示)',
    targetAudience: '全部注册用户',
    targetRegions: ['CN', 'US', 'SA'],
    targetRegion: 'CN,US,SA',
    startTime: '2026-11-01T00:00:00.000Z',
    endTime: '2026-12-31T23:59:59.000Z',
    grantAmount: 300,
    status: '进行中',
    createdAt: '2026-11-03T11:00:00.000Z',
  },
];

// 优惠券发放与领取记录种子
export const INITIAL_COUPON_LOGS = [
  {
    id: 'log_1',
    templateId: 'coupon_tpl_2',
    templateName: '新能源装载机充电桩建设 500 元立减券',
    distributionType: '定向派发(指定人群)',
    targetAudience: '国区认证机手 (首批)',
    targetRegion: 'CN',
    grantAmount: 200,
    operator: 'admin_ops01',
    grantTime: '2026-11-02 14:25:00',
    status: '派发成功',
    note: '系统模拟批量定向推送到用户卡包',
  },
  {
    id: 'log_2',
    templateId: 'coupon_tpl_1',
    templateName: '核心配件专享 88 折特惠券',
    distributionType: '用户主动领取(APP专区展示)',
    targetAudience: 'APP 优惠专区领券流',
    targetRegion: 'CN',
    grantAmount: 420,
    operator: '系统自动流转',
    grantTime: '2026-11-05 18:30:00',
    status: '累计领取中',
    note: 'APP 用户在优惠专区主动点击领取',
  },
];

const SEED_MAP = {
  banner: INITIAL_BANNER_ITEMS,
  splash: INITIAL_SPLASH_ITEMS,
  activity: INITIAL_ACTIVITY_ITEMS,
  offer: INITIAL_OFFER_ITEMS,
  news: INITIAL_NEWS_ITEMS,
};

/**
 * 已知旧种子素材失效路径映射
 * R-002 旧示例素材兼容：仅对明确识别到旧示例 ID 且封面恰好为旧失效路径替换为对应有效示例；
 * 自定义内容、已修改封面一律保留；存储失败需提示不可静默覆盖，且绝对避免重置数据。
 */
export const OLD_SEED_INVALID_COVER_MAP = {
  banner_2: {
    invalidPaths: [
      '/images/机手社区/三一起重机/三一起重机_01.jpg',
      'images/机手社区/三一起重机/三一起重机_01.jpg',
      '/images/行业动态/三一起重机/三一起重机_01.jpg',
      'images/行业动态/三一起重机/三一起重机_01.jpg',
    ],
    validCover: '/images/机手社区/三一起重机/三一起重机_03.jpg',
  },
  banner_3: {
    invalidPaths: [
      '/images/机手社区/挖掘机/挖掘机_01.jpg',
      'images/机手社区/挖掘机/挖掘机_01.jpg',
      '/images/行业动态/挖掘机/挖掘机_01.jpg',
      'images/行业动态/挖掘机/挖掘机_01.jpg',
    ],
    validCover: '/images/机手社区/挖掘机/挖掘机_03.jpg',
  },
  act_1: {
    invalidPaths: [
      '/images/机手社区/泵车/泵车_01.jpg',
      'images/机手社区/泵车/泵车_01.jpg',
      '/images/行业动态/泵车/泵车_01.jpg',
      'images/行业动态/泵车/泵车_01.jpg',
    ],
    validCover: '/images/机手社区/泵车/泵车_04.jpg',
  },
  act_2: {
    invalidPaths: [
      '/images/机手社区/矿卡/矿卡_01.jpg',
      'images/机手社区/矿卡/矿卡_01.jpg',
      '/images/行业动态/矿卡/矿卡_01.jpg',
      'images/行业动态/矿卡/矿卡_01.jpg',
    ],
    validCover: '/images/机手社区/矿卡/矿卡_03.jpg',
  },
  act_3: {
    invalidPaths: [
      '/images/机手社区/挖掘机/挖掘机_02.jpg',
      'images/机手社区/挖掘机/挖掘机_02.jpg',
      '/images/行业动态/挖掘机/挖掘机_02.jpg',
      'images/行业动态/挖掘机/挖掘机_02.jpg',
    ],
    validCover: '/images/机手社区/挖掘机/挖掘机_04.jpg',
  },
  act_4: {
    invalidPaths: [
      '/images/机手社区/三一重卡/三一重卡_02.jpg',
      'images/机手社区/三一重卡/三一重卡_02.jpg',
      '/images/行业动态/三一重卡/三一重卡_02.jpg',
      'images/行业动态/三一重卡/三一重卡_02.jpg',
    ],
    validCover: '/images/机手社区/三一重卡/三一重卡_03.jpg',
  },
  off_1: {
    invalidPaths: [
      '/images/机手社区/三一起重机/三一起重机_02.jpg',
      'images/机手社区/三一起重机/三一起重机_02.jpg',
      '/images/行业动态/三一起重机/三一起重机_02.jpg',
      'images/行业动态/三一起重机/三一起重机_02.jpg',
    ],
    validCover: '/images/机手社区/三一起重机/三一起重机_03.jpg',
  },
  off_2: {
    invalidPaths: [
      '/images/机手社区/矿卡/矿卡_02.jpg',
      'images/机手社区/矿卡/矿卡_02.jpg',
      '/images/行业动态/矿卡/矿卡_02.jpg',
      'images/行业动态/矿卡/矿卡_02.jpg',
    ],
    validCover: '/images/机手社区/矿卡/矿卡_03.jpg',
  },
  off_4: {
    invalidPaths: [
      '/images/机手社区/泵车/泵车_02.jpg',
      'images/机手社区/泵车/泵车_02.jpg',
      '/images/行业动态/泵车/泵车_02.jpg',
      'images/行业动态/泵车/泵车_02.jpg',
    ],
    validCover: '/images/机手社区/泵车/泵车_04.jpg',
  },
  news_2: {
    invalidPaths: [
      '/images/机手社区/三一起重机/三一起重机_04.jpg',
      'images/机手社区/三一起重机/三一起重机_04.jpg',
      '/images/行业动态/三一起重机/三一起重机_04.jpg',
      'images/行业动态/三一起重机/三一起重机_04.jpg',
    ],
    validCover: '/images/机手社区/三一起重机/三一起重机_06.jpg',
  },
};

/**
 * 校验两个图片路径是否一致（忽略前导斜杠及 URI 编码差异）
 */
function isSameImagePath(pathA, pathB) {
  if (!pathA || !pathB) return false;
  const normalize = (p) => {
    try {
      p = decodeURIComponent(p);
    } catch {
      // ignore
    }
    return p.trim().replace(/^\/+/, '');
  };
  return normalize(pathA) === normalize(pathB);
}

/**
 * 无损迁移旧种子素材失效封面
 * 规则：
 * 1. 仅对明确识别到的旧示例 ID（如 banner_2、act_1、off_1 等）；
 * 2. 且封面恰好为已失效的历史种子图片路径；
 * 3. 替换为对应的有效示例图片，且完整保留条目的所有其他属性（标题、排期、排序、状态、扩展字段等）；
 * 4. 自定义条目（新新建的 ID）与已修改封面（非失效路径的自定义或真实图片）一律 100% 保留。
 */
export function migrateOldSeedCovers(items) {
  if (!Array.isArray(items)) {
    return { items: [], hasMigrated: false };
  }

  let hasMigrated = false;
  const migrated = items.map((item) => {
    if (!item || !item.id) return item;

    // 1. 明确识别旧示例 ID
    const rule = OLD_SEED_INVALID_COVER_MAP[item.id];
    if (!rule) {
      // 自定义内容或非已知旧示例 ID，一律原样保留
      return item;
    }

    // 2. 检查封面是否恰好为旧失效路径
    const isCoverBroken = rule.invalidPaths.some((brokenPath) =>
      isSameImagePath(brokenPath, item.cover)
    );

    if (isCoverBroken) {
      hasMigrated = true;
      // 3. 仅替换封面为对应有效示例，保留所有其他自定义内容与编辑修改
      return {
        ...item,
        cover: rule.validCover,
      };
    }

    // 封面已由用户修改或不匹配失效路径，一律保留
    return item;
  });

  return { items: migrated, hasMigrated };
}

/**
 * 根据当前时间和配置计算内容展示状态
 * STATE-001：展示到期状态根据当前时间计算，处理开始/结束边界并标注原型口径
 * 逻辑：
 * 1. 草稿始终保持草稿
 * 2. 手动下线（manualOffline）始终保持已下线，不自动反弹为展示中
 * 3. 发布中的内容：
 *    - 结束时间 <= 当前时间：自动下线
 *    - 开始时间 > 当前时间：待开始
 *    - 其余：展示中
 */
export function computeHomeItemStatus(item) {
  if (!item) return '草稿';
  if (item.status === '草稿') return '草稿';
  if (item.manualOffline) return '已下线';
  if (item.status === '已下线' && item.manualOffline !== false) return '已下线';

  const now = new Date();

  // 若结束时间已过，自动计算为已下线（到期自动下线）
  if (item.end) {
    const endDate = new Date(item.end);
    if (!isNaN(endDate.getTime()) && endDate <= now) {
      return '已下线';
    }
  }

  // 若开始时间未到，自动计算为待开始
  if (item.start) {
    const startDate = new Date(item.start);
    if (!isNaN(startDate.getTime()) && startDate > now) {
      return '待开始';
    }
  }

  // 开始时间已过且结束时间未到
  return '展示中';
}

/**
 * 检查内容是否因到期自动下线（非手动下线）
 */
export function isExpiredAutoOffline(item) {
  if (!item || !item.end) return false;
  if (item.status === '草稿') return false;
  if (item.manualOffline) return false;
  const now = new Date();
  const endDate = new Date(item.end);
  return !isNaN(endDate.getTime()) && endDate <= now;
}

/**
 * 完整校验发布合法性（R-002：联动校验目标类型与目标值，不跳转不保留矛盾失效链接，站内与外链分别校验）
 */
export function validatePublishItem(item, moduleKey) {
  if (!item) {
    return { valid: false, error: '发布失败：数据不存在' };
  }
  if (!item.title || !item.title.trim()) {
    return { valid: false, error: '发布失败：请先填写内容标题' };
  }
  if (moduleKey !== 'splash' || item.schedule !== 'permanent') {
    if (!item.start || !item.end) {
      return { valid: false, error: '发布失败：发布内容必须指定有效的展示开始和结束时间' };
    }

    const startDate = new Date(item.start);
    const endDate = new Date(item.end);
    const now = new Date();

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return { valid: false, error: '发布失败：展示时间格式无效，请重新选择' };
    }
    if (endDate <= startDate) {
      return { valid: false, error: '发布失败：展示结束时间须晚于开始时间' };
    }
    if (endDate <= now) {
      return { valid: false, error: '发布失败：展示结束时间已过期（早于当前时间），不可发布，请调整时间' };
    }
  }

  // 目标类型与链接联动分别校验（R-002）
  const link = (item.link || '').trim();
  const destType = item.extra?.destinationType;
  if (moduleKey === 'splash' && destType && destType !== '不跳转') {
    const webpage = /^https?:\/\//i.test(link) && URL.canParse(link);
    if (destType === '站内页面') {
      if (!['/asset', '/profile', '/ai'].includes(link))
        return { valid: false, error: '请输入有效的原生页面路径（/asset、/profile 或 /ai）' };
    } else if (destType === '小程序' || destType === 'H5离线包') {
      if (!webpage && !/^\/?[\w.-]+(?:\/[^\s\\]*)?(?:[?#][^\s]*)?$/.test(link))
        return { valid: false, error: '请输入有效的' + destType + '链接或页面路径' };
    } else if (!['web', 'H5外链'].includes(destType) || !webpage) {
      return { valid: false, error: '请输入有效的网页地址' };
    }
  } else if (destType === 'H5外链') {
    if (!link) {
      return { valid: false, error: '发布失败：目标类型为“H5外链”时须填写跳转链接' };
    }
    if (!/^https?:\/\//i.test(link)) {
      return { valid: false, error: '发布失败：H5外链须以 http:// 或 https:// 开头' };
    }
  } else if (destType === '不跳转') {
    if (link) {
      return { valid: false, error: '发布失败：目标类型为“不跳转”时不能保留跳转链接，请清空链接' };
    }
  } else if (destType === '站内页面') {
    if (!link) {
      return { valid: false, error: '发布失败：目标类型为“站内页面”时须填写页面路径（以 / 开头）' };
    }
    if (!link.startsWith('/')) {
      return { valid: false, error: '发布失败：站内页面路径须以 / 开头（例如 /topic 或 /service）' };
    }
  } else if (link && !/^https?:\/\//i.test(link) && !link.startsWith('/')) {
    return { valid: false, error: '发布失败：跳转链接格式不合法，须为 URL 或站内路径' };
  }

  // 活动时间单端缺失校验
  if (moduleKey === 'activity') {
    const evStart = item.extra?.eventStart;
    const evEnd = item.extra?.eventEnd;
    if (evStart && !evEnd) {
      return { valid: false, error: '发布失败：活动开始时间已填写，活动结束时间不可留空' };
    }
    if (!evStart && evEnd) {
      return { valid: false, error: '发布失败：活动结束时间已填写，活动开始时间不可留空' };
    }
    if (evStart && evEnd) {
      const eStart = new Date(evStart);
      const eEnd = new Date(evEnd);
      if (!isNaN(eStart.getTime()) && !isNaN(eEnd.getTime()) && eEnd <= eStart) {
        return { valid: false, error: '发布失败：活动结束时间须晚于活动开始时间' };
      }
    }
  }

  // 投放国区校验（R-004：发布至少须选择一个国区，全球必须显式点击 ALL，空/缺失不得发布）
  const targetArray = Array.isArray(item.targetRegions)
    ? item.targetRegions.filter(Boolean)
    : typeof item.targetRegion === 'string' && item.targetRegion.trim()
    ? item.targetRegion.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  if (targetArray.length === 0) {
    return { valid: false, error: '发布失败：请至少选择一个目标投放国区（如需全区投放请显式勾选“全部 / 全球通用”）' };
  }

  return { valid: true };
}

/**
 * 获取指定模块的内容列表（独立存储），并实时计算状态
 * 注意：不吞并异常；读取失败由调用端捕获并呈现错误与重试，避免静默覆盖
 */
export function getHomeModuleItems(moduleKey) {
  const config = HOME_MODULES[moduleKey];
  if (!config) throw new Error(`未知的模块：${moduleKey}`);

  const raw = localStorage.getItem(config.storageKey);
  if (raw === null) {
    const initial = JSON.parse(JSON.stringify(SEED_MAP[moduleKey] || []));
    try {
      localStorage.setItem(config.storageKey, JSON.stringify(initial));
    } catch {
      // ignore
    }
    const seeded = initial.map((it) => ({ ...it, status: computeHomeItemStatus(it) }));
    return moduleKey === 'splash'
      ? seeded.sort((a, b) => splashEffectiveTime(b) - splashEffectiveTime(a))
      : sortItems(seeded);
  }

  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error(`存储数据格式异常：${config.label} 数据非列表结构`);
  }

  // 无损兼容旧示例失效素材（R-002）：仅明确识别旧种子 ID 且封面恰为旧失效路径时无损替换
  const { items: migratedItems, hasMigrated } = migrateOldSeedCovers(parsed);

  if (hasMigrated) {
    try {
      localStorage.setItem(config.storageKey, JSON.stringify(migratedItems));
    } catch (err) {
      console.error(`旧示例素材兼容升级保存失败 (${config.storageKey}):`, err);
      // 存储失败需明确提示不可静默覆盖，且绝对避免重置数据
      const warnMsg = `旧示例素材兼容升级保存失败：本地存储受限（${err.message || '无法写入'}），已完整保留既有数据，避免静默覆盖与重置`;
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(
          new CustomEvent('sanvist_home_storage_warning', {
            detail: warnMsg,
          })
        );
      }
    }
  }

  // 状态实时计算：待开始到点转展示中，展示中到期自动转已下线
  const updatedItems = migratedItems.map((item) => ({
    ...item,
    status: computeHomeItemStatus(item),
  }));

  if (moduleKey === 'splash') {
    return updatedItems.map(upgradeSample).sort((a, b) => splashEffectiveTime(b) - splashEffectiveTime(a));
  }
  return sortItems(updatedItems);
}

/**
 * 列表排序规则（AC-001：排序反映在列表顺序并明确规则仅为方案建议）
 * 规则：数值越小越靠前 (1 < 10 < 100)；若排序相同，则按更新时间倒序
 */
export function sortItems(items) {
  return [...items].sort((a, b) => {
    const sortA = Number(a.sort) || 9999;
    const sortB = Number(b.sort) || 9999;
    if (sortA !== sortB) {
      return sortA - sortB;
    }
    const timeA = new Date(a.updatedAt || 0).getTime();
    const timeB = new Date(b.updatedAt || 0).getTime();
    return timeB - timeA;
  });
}

/**
 * 保存模块内容（新增或编辑）
 * 支持保存草稿或直接发布，捕获存储异常并保留输入
 */
export function saveHomeModuleItem(moduleKey, itemData, isDraft = false) {
  const config = HOME_MODULES[moduleKey];
  if (!config) throw new Error(`未知的模块：${moduleKey}`);

  const items = getHomeModuleItems(moduleKey);
  const nowIso = new Date().toISOString();

  let calculatedStatus = '草稿';
  let manualOffline = false;
  if (!isDraft) {
    calculatedStatus = computeHomeItemStatus({
      ...itemData,
      status: '发布中',
      manualOffline: false,
    });
  } else {
    calculatedStatus = '草稿';
    manualOffline = false;
  }

  const record = {
    ...itemData,
    id: itemData.id || `${moduleKey}_${Date.now()}`,
    module: config.label,
    moduleKey,
    sort: Number(itemData.sort) || 100,
    status: calculatedStatus,
    manualOffline,
    updatedAt: nowIso,
    createdAt: itemData.createdAt || nowIso,
  };

  let newItems;
  const existingIndex = items.findIndex((it) => it.id === record.id);
  if (moduleKey === 'splash') {
    const previous = items[existingIndex];
    const continuing = previous && ['待开始', '展示中'].includes(computeHomeItemStatus(previous));
    record.publishedAt = isDraft ? null : continuing
      ? previous.publishedAt || previous.createdAt || previous.start
      : nowIso;
  }
  if (existingIndex >= 0) {
    newItems = items.map((it) => (it.id === record.id ? record : it));
  } else {
    newItems = [record, ...items];
  }

  try {
    localStorage.setItem(config.storageKey, JSON.stringify(newItems));
    return record;
  } catch (err) {
    console.error(`Failed to save item to ${config.storageKey}:`, err);
    throw new Error('本地存储写入失败或空间不足，已保留表单输入');
  }
}

/**
 * 下线指定内容（记录手动下线标记）
 */
export function takeOfflineHomeModuleItem(moduleKey, itemId) {
  const config = HOME_MODULES[moduleKey];
  if (!config) return false;

  const items = getHomeModuleItems(moduleKey);
  const target = items.find((it) => it.id === itemId);
  if (!target) return false;

  const updated = items.map((it) => {
    if (it.id === itemId) {
      return {
        ...it,
        status: '已下线',
        manualOffline: true,
        updatedAt: new Date().toISOString(),
      };
    }
    return it;
  });

  try {
    localStorage.setItem(config.storageKey, JSON.stringify(updated));
    return true;
  } catch (err) {
    console.error(`Failed to update offline status:`, err);
    return false;
  }
}

/**
 * 发布指定内容（由草稿或已下线转为发布，执行完整合法性校验）
 */
export function publishHomeModuleItem(moduleKey, itemId) {
  const config = HOME_MODULES[moduleKey];
  if (!config) throw new Error(`未知的模块：${moduleKey}`);

  const items = getHomeModuleItems(moduleKey);
  const target = items.find((it) => it.id === itemId);
  if (!target) throw new Error('发布失败：未找到目标内容');

  // 严格执行发布校验：必填、时间、过期检查、联动及单端缺失
  const check = validatePublishItem(target, moduleKey);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const newStatus = computeHomeItemStatus({
    ...target,
    status: '发布中',
    manualOffline: false,
  });

  const updated = items.map((it) => {
    if (it.id === itemId) {
      return {
        ...it,
        status: newStatus,
        ...(moduleKey === 'splash' ? { publishedAt: new Date().toISOString() } : {}),
        manualOffline: false,
        updatedAt: new Date().toISOString(),
      };
    }
    return it;
  });

  try {
    localStorage.setItem(config.storageKey, JSON.stringify(updated));
    return target;
  } catch (err) {
    console.error(`Failed to publish item:`, err);
    throw new Error('发布失败：存储写入失败');
  }
}

/**
 * 删除指定内容
 */
export function deleteHomeModuleItem(moduleKey, itemId) {
  const config = HOME_MODULES[moduleKey];
  if (!config) return false;

  const items = getHomeModuleItems(moduleKey);
  const filtered = items.filter((it) => it.id !== itemId);

  try {
    localStorage.setItem(config.storageKey, JSON.stringify(filtered));
    return true;
  } catch (err) {
    console.error(`Failed to delete item:`, err);
    return false;
  }
}

/**
 * 重置模块数据为初始种子数据
 */
export function resetHomeModuleItems(moduleKey) {
  const config = HOME_MODULES[moduleKey];
  if (!config) return [];

  const initial = JSON.parse(JSON.stringify(SEED_MAP[moduleKey] || []));
  try {
    localStorage.setItem(config.storageKey, JSON.stringify(initial));
  } catch (err) {
    console.error(`Failed to reset items:`, err);
  }
  return sortItems(
    initial.map((it) => ({
      ...it,
      status: computeHomeItemStatus(it),
    }))
  );
}

/**
 * 校验国区编码是否为已识别有效国区（非空、非 UNKNOWN、非 ALL）
 */
export function isValidRegionCode(code) {
  if (!code || typeof code !== 'string') return false;
  const trimmed = code.trim().toUpperCase();
  if (!trimmed || trimmed === 'UNKNOWN' || trimmed === 'ALL') return false;
  return true;
}

/**
 * 解析并规范化多选国区为数组（兼容新旧字段 targetRegions, targetRegion, country，且绝不扩大空范围）
 * @param {object|string|string[]} input - 业务条目、计划或国区配置
 * @returns {string[]} 规范化的大写国区代码数组，如 ['CN', 'US']，空范围返回 []
 */
export function parseTargetRegions(input) {
  if (!input) return [];

  // 1. 如果传入对象（条目或计划）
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

  // 2. 如果直接传入数组
  if (Array.isArray(input)) {
    return input.map((s) => String(s).trim().toUpperCase()).filter(Boolean);
  }

  // 3. 如果传入逗号分隔字符串
  if (typeof input === 'string' && input.trim()) {
    return input.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
  }

  return [];
}

/**
 * 国区投放与租户优先级评估器（R-004 规则与安全防扩散规范）：
 * 1. 租户国区优先：仅当租户国区有效识别时直接优先生效；
 * 2. 租户国区未识别/无效时，才回退用户资料国区，明确标为 [方案建议·待业务确认]；
 * 3. 租户与用户国区均未知时，仅显式配置全区通用(ALL)的内容可匹配；
 * 4. 防扩散保护：空/缺失目标国区不得静默匹配全球，必须显式点击全部(ALL)；旧数据未指定国区安全隐藏，不扩大投放范围。
 * @param {object|string|string[]} targetRegion - 内容配置的目标国区或条目对象
 * @param {string} tenantRegion - 当前登录租户国区
 * @param {string} userRegion - 用户资料国区
 */
export function evaluateRegionMatch(targetRegion, tenantRegion, userRegion) {
  const isTenantValid = isValidRegionCode(tenantRegion);
  const isUserValid = isValidRegionCode(userRegion);

  let effectiveRegion = 'UNKNOWN';
  let isConflict = false;
  let conflictNote = '';
  let fallbackToUser = false;

  if (isTenantValid) {
    effectiveRegion = tenantRegion.trim().toUpperCase();
    if (isUserValid && userRegion.trim().toUpperCase() !== effectiveRegion) {
      isConflict = true;
      conflictNote = `用户资料国区【${userRegion.trim().toUpperCase()}】与当前租户国区【${effectiveRegion}】不一致，按规则当前租户国区优先生效：【${effectiveRegion}】。`;
    } else {
      isConflict = false;
      conflictNote = `生效国区：【${effectiveRegion}】。`;
    }
  } else if (isUserValid) {
    // 未识别/无效租户国区才回退用户资料，明确该回退为待确认
    effectiveRegion = userRegion.trim().toUpperCase();
    fallbackToUser = true;
    isConflict = false;
    conflictNote = `租户国区未识别或无效，回退使用用户资料国区【${effectiveRegion}】[方案建议·待业务确认]。`;
  } else {
    // 均未知仅显式 ALL 可匹配。明确该回退为待确认。
    effectiveRegion = 'UNKNOWN';
    fallbackToUser = false;
    isConflict = false;
    conflictNote = '租户与用户资料国区均未识别（均未知），仅允许显式配置全区通用(ALL)的内容匹配展示 [方案建议·待业务确认]。';
  }

  // 规范化多选国区为数组（兼容新旧字段 targetRegions, targetRegion, country，空选择保留为 []，不静默补 ALL）
  const targetArray = parseTargetRegions(targetRegion);

  // 1. 空/缺失国区不得静默匹配全球，旧数据兼容不能扩大范围
  if (targetArray.length === 0) {
    return {
      effectiveRegion,
      isConflict,
      conflictNote,
      fallbackToUser,
      targetArray,
      matched: false,
      reason: '未配置任何有效投放国区（空或未选择），按安全保护原则不匹配任何国区（APP 隐藏）[方案建议·待业务确认]',
    };
  }

  // 2. 全球通用必须显式点击 ALL
  const isExplicitAll = targetArray.includes('ALL');
  if (isExplicitAll) {
    return {
      effectiveRegion,
      isConflict,
      conflictNote,
      fallbackToUser,
      targetArray,
      matched: true,
      reason: effectiveRegion === 'UNKNOWN'
        ? '显式配置全区通用投放（ALL），当前租户国区虽未知仍全区可见'
        : '显式配置全区通用投放（ALL），全球租户与用户均可见',
    };
  }

  // 3. 均未知仅显式 ALL 可匹配
  if (effectiveRegion === 'UNKNOWN') {
    return {
      effectiveRegion,
      isConflict,
      conflictNote,
      fallbackToUser,
      targetArray,
      matched: false,
      reason: '租户与用户国区均未知，且该内容未显式配置全区通用(ALL)，按安全原则隐藏 [方案建议·待业务确认]',
    };
  }

  // 4. 定向国区多选匹配校验
  const matched = targetArray.includes(effectiveRegion);
  const regionNames = targetArray.join(' / ');
  return {
    effectiveRegion,
    isConflict,
    conflictNote,
    fallbackToUser,
    targetArray,
    matched,
    reason: matched
      ? `符合目标投放国区【${regionNames}】（APP 正常展示）${fallbackToUser ? '（基于用户资料国区回退 [待确认]）' : ''}`
      : `投放限制为【${regionNames}】，与当前生效国区【${effectiveRegion}】不符（APP 将隐藏该内容）`,
  };
}

/**
 * 多语言内容提取辅助函数（支持 13 种语言与回退策略）
 * 缺失回退标明确标注：[方案建议·待业务确认]
 * @param {object} item - 业务条目
 * @param {string} langCode - 目标语言代码，如 'zh-CN', 'en-US', 'ar-SA'
 */
export function getEffectiveLanguageContent(item, langCode = 'zh-CN') {
  if (!item) return { content: {}, isFallback: false, fallbackNote: '', lang: 'zh-CN' };
  const languages = item.languages || {};

  // 若存在目标语言且包含有效标题/名称，优先使用
  if (languages[langCode] && (languages[langCode].title || languages[langCode].name)) {
    return {
      content: languages[langCode],
      isFallback: false,
      fallbackNote: '',
      lang: langCode,
    };
  }

  // 回退默认中文或条目顶层属性，并标注 [方案建议·待业务确认]
  const fallback = languages['zh-CN'] || {
    title: item.title || item.name || '',
    name: item.name || item.title || '',
    cover: item.cover || '',
    link: item.link || '',
    bodyText: item.extra?.bodyText || item.ruleDesc || '',
    source: item.extra?.source || '',
    offerSummary: item.extra?.offerSummary || '',
    ruleDesc: item.ruleDesc || item.extra?.bodyText || '',
  };

  const isFallback = langCode !== 'zh-CN';
  return {
    content: fallback,
    isFallback,
    fallbackNote: isFallback ? '该语种未配置独立文案，自动回退默认中文 (zh-CN) [方案建议·待业务确认]' : '',
    lang: 'zh-CN',
  };
}

/**
 * 优惠券管理体系（R-004 平台规范：券模板、派发计划与发放记录分离）
 * 单个持久对象原子保存，严格隔离旧 offer 键，保证幂等与库存余量校验
 */
const COUPON_BUNDLE_KEY = 'sanvist_home_coupon_bundle';
const COUPON_TPLS_KEY = 'sanvist_home_coupon_templates';
const COUPON_PLANS_KEY = 'sanvist_home_coupon_plans';
const COUPON_LOGS_KEY = 'sanvist_home_coupon_logs';

/**
 * 读取优惠券原子持久化 Bundle
 */
function loadCouponBundle() {
  const raw = localStorage.getItem(COUPON_BUNDLE_KEY);
  if (raw !== null) {
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      throw new Error(`优惠券存储数据已损坏(JSON解析失败)，已保留原数据未覆盖：${err.message || '格式错误'}`);
    }

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.templates) ||
      !Array.isArray(parsed.plans) ||
      !Array.isArray(parsed.logs)
    ) {
      throw new Error('优惠券存储数据结构不合法(缺少 templates/plans/logs 集合)，已保留原数据未覆盖');
    }

    // 严格保护现有 bundle：严禁任何 seed 注入、覆盖或回写
    // 旧 targetRegion 原样读取，缺时间按旧状态标待确认，已删除计划不复活
    return parsed;
  }

  // 严格隔离：仅全新空存储 (raw === null) 才进入迁移或初始化
  const oldTplsRaw = localStorage.getItem(COUPON_TPLS_KEY);
  const oldPlansRaw = localStorage.getItem(COUPON_PLANS_KEY);
  const oldLogsRaw = localStorage.getItem(COUPON_LOGS_KEY);

  const hasAnyOldKey = oldTplsRaw !== null || oldPlansRaw !== null || oldLogsRaw !== null;

  let initial = null;

  if (hasAnyOldKey) {
    // 任何旧键存在时：存在的键必须为合法数组，否则抛错且绝对不写 bundle，保留原旧键数据
    let migratedTpls = [];
    let migratedPlans = [];
    let migratedLogs = [];

    if (oldTplsRaw !== null) {
      let p;
      try {
        p = JSON.parse(oldTplsRaw);
      } catch (err) {
        throw new Error(`旧优惠券模板数据已损坏(JSON解析失败)，已保留原键未覆盖：${err.message || '格式错误'}`);
      }
      if (!Array.isArray(p)) {
        throw new Error('旧优惠券模板数据结构不合法(非数组)，已保留原键未覆盖');
      }
      migratedTpls = p;
    }

    if (oldPlansRaw !== null) {
      let p;
      try {
        p = JSON.parse(oldPlansRaw);
      } catch (err) {
        throw new Error(`旧派发计划数据已损坏(JSON解析失败)，已保留原键未覆盖：${err.message || '格式错误'}`);
      }
      if (!Array.isArray(p)) {
        throw new Error('旧派发计划数据结构不合法(非数组)，已保留原键未覆盖');
      }
      migratedPlans = p;
    }

    if (oldLogsRaw !== null) {
      let p;
      try {
        p = JSON.parse(oldLogsRaw);
      } catch (err) {
        throw new Error(`旧发放记录数据已损坏(JSON解析失败)，已保留原键未覆盖：${err.message || '格式错误'}`);
      }
      if (!Array.isArray(p)) {
        throw new Error('旧发放记录数据结构不合法(非数组)，已保留原键未覆盖');
      }
      migratedLogs = p;
    }

    // 缺失集合严格使用 []，绝不注入 INITIAL_* 示例（防止伪造计划或库存）
    initial = {
      templates: migratedTpls,
      plans: migratedPlans,
      logs: migratedLogs,
    };
  } else {
    // 只有全部旧键均不存在 (oldTplsRaw === null && oldPlansRaw === null && oldLogsRaw === null)
    // 才初始化独立演示种子
    initial = {
      templates: JSON.parse(JSON.stringify(INITIAL_COUPON_TEMPLATES)),
      plans: JSON.parse(JSON.stringify(INITIAL_COUPON_PLANS)),
      logs: JSON.parse(JSON.stringify(INITIAL_COUPON_LOGS)),
    };
  }

  try {
    // 保留原旧键，单次写入唯一真实持久化 bundle
    localStorage.setItem(COUPON_BUNDLE_KEY, JSON.stringify(initial));
  } catch (err) {
    console.error('Failed to initialize/migrate coupon bundle:', err);
    throw new Error(`初始化优惠券存储失败(本地存储不可写)：${err.message || '存储受限'}`);
  }

  return initial;
}

/**
 * 单个持久对象原子保存与失败恢复（以唯一 bundle 为真实写入，仅一次 setItem）
 */
function persistCouponBundle(bundle) {
  const bundleStr = JSON.stringify(bundle);

  try {
    // 仅一次 setItem 写入唯一真实 bundle，旧镜像键只读迁移不回写，绝无部分提交
    localStorage.setItem(COUPON_BUNDLE_KEY, bundleStr);
    return true;
  } catch (err) {
    console.error('Atomic write failed for coupon bundle:', err);
    throw new Error(`本地存储写入失败，未保存任何变更：${err.message || '存储受限'}`);
  }
}

/**
 * 获取优惠券模板列表（独立演示种子，严禁污染 sanvist_home_offer_items）
 */
export function getCouponTemplates() {
  return loadCouponBundle().templates;
}

/**
 * 保存优惠券模板
 */
export function saveCouponTemplate(templateData) {
  const bundle = loadCouponBundle();
  const nowIso = new Date().toISOString();

  // 支持多选国区（空选择保留为 []，不静默补 ALL）
  const targetRegions = Array.isArray(templateData.targetRegions)
    ? templateData.targetRegions.filter(Boolean)
    : typeof templateData.targetRegion === 'string' && templateData.targetRegion.trim()
    ? templateData.targetRegion.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const record = {
    ...templateData,
    id: templateData.id || `coupon_tpl_${Date.now()}`,
    name: (templateData.name || '').trim(),
    totalStock: Math.max(1, Number(templateData.totalStock) || 1),
    claimedCount: Math.max(0, Number(templateData.claimedCount) || 0),
    usedCount: Math.max(0, Number(templateData.usedCount) || 0),
    userLimit: Math.max(1, Number(templateData.userLimit) || 1),
    status: templateData.status || '启用中',
    currency: templateData.currency || 'CNY',
    country: targetRegions[0] || '',
    targetRegions,
    targetRegion: targetRegions.join(','),
    updatedAt: nowIso,
    createdAt: templateData.createdAt || nowIso,
  };

  const idx = bundle.templates.findIndex((t) => t.id === record.id);
  if (idx >= 0) {
    bundle.templates[idx] = record;
  } else {
    bundle.templates = [record, ...bundle.templates];
  }

  persistCouponBundle(bundle);
  return record;
}

/**
 * 切换优惠券模板启用/停用状态
 */
export function toggleCouponTemplateStatus(templateId) {
  const bundle = loadCouponBundle();
  bundle.templates = bundle.templates.map((t) => {
    if (t.id === templateId) {
      return {
        ...t,
        status: t.status === '启用中' ? '已停用' : '启用中',
        updatedAt: new Date().toISOString(),
      };
    }
    return t;
  });
  persistCouponBundle(bundle);
  return bundle.templates;
}

/**
 * 删除优惠券模板
 */
export function deleteCouponTemplate(templateId) {
  const bundle = loadCouponBundle();
  bundle.templates = bundle.templates.filter((t) => t.id !== templateId);
  persistCouponBundle(bundle);
  return true;
}

/**
 * 获取优惠券派发计划列表
 */
export function getCouponPlans() {
  return loadCouponBundle().plans;
}

/**
 * 保存派发计划（仅建计划，不扣减库存，未执行不得标已完成）
 */
export function saveCouponPlan(planData) {
  const bundle = loadCouponBundle();
  const nowIso = new Date().toISOString();

  // 规范解析国区（多选数组与兼容字符串）
  const parsedRegs = parseTargetRegions(planData);
  const targetRegionStr = planData.targetRegion || parsedRegs.join(',');

  const record = {
    ...planData,
    id: planData.id || `plan_${Date.now()}`,
    targetRegions: parsedRegs,
    targetRegion: targetRegionStr,
    startTime: planData.startTime || planData.planStart || null,
    endTime: planData.endTime || planData.planEnd || null,
    status: planData.status || (planData.distributionType?.includes('主动领取') ? '进行中' : '计划中'),
    createdAt: planData.createdAt || nowIso,
  };
  bundle.plans = [record, ...bundle.plans.filter((p) => p.id !== record.id)];
  persistCouponBundle(bundle);
  return record;
}

/**
 * 获取发放与领取记录日志
 */
export function getCouponLogs() {
  return loadCouponBundle().logs;
}

/**
 * 模拟立即定向派发（仅立即定向派发才扣减库存并写入流水；原子保存与幂等校验）
 */
export function grantCouponManual({
  templateId,
  distributionType = '定向派发(指定人群)',
  targetAudience = '指定人群',
  targetRegion = 'CN',
  grantAmount,
  operator = 'admin_ops',
  requestId,
}) {
  const bundle = loadCouponBundle();

  // 1. 幂等校验
  if (requestId && bundle.logs.some((l) => l.requestId === requestId)) {
    const existingLog = bundle.logs.find((l) => l.requestId === requestId);
    const existingTpl = bundle.templates.find((t) => t.id === templateId);
    return { success: true, idempotent: true, log: existingLog, updatedTemplate: existingTpl };
  }

  // 2. 模板校验
  const idx = bundle.templates.findIndex((t) => t.id === templateId);
  if (idx < 0) {
    throw new Error('选中的优惠券模板不存在或已被删除');
  }
  const tpl = bundle.templates[idx];

  // 3. 状态校验
  if (tpl.status === '已停用') {
    throw new Error('该优惠券模板处于已停用状态，不可发起派发');
  }

  // 4. 用户上限校验
  const userLimit = Number(tpl.userLimit) || 1;
  if (userLimit < 1) {
    throw new Error('优惠券限领规则异常，每人限领须至少为 1 张');
  }

  // 5. 数量校验
  const amount = Number(grantAmount);
  if (!amount || amount <= 0 || !Number.isInteger(amount)) {
    throw new Error('派发数量须为大于 0 的整数');
  }

  // 6. 库存余量校验
  const remaining = tpl.totalStock - tpl.claimedCount;
  if (amount > remaining) {
    throw new Error(`库存不足：该券当前仅剩 ${remaining} 张可用库存，无法派发 ${amount} 张`);
  }

  // 7. 国区匹配校验（空/缺失不得静默匹配全球）
  const tplRegions = Array.isArray(tpl.targetRegions)
    ? tpl.targetRegions.filter(Boolean)
    : typeof tpl.targetRegion === 'string' && tpl.targetRegion.trim()
    ? tpl.targetRegion.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  if (tplRegions.length === 0) {
    throw new Error('该优惠券未配置有效适用国区（空或未选择），按安全保护原则禁止发起派发');
  }
  if (targetRegion && targetRegion !== 'ALL' && !tplRegions.includes('ALL') && !tplRegions.includes(targetRegion)) {
    throw new Error(`受众国区【${targetRegion}】不在该券允许投放的国区范围【${tplRegions.join('/')}】内`);
  }

  // 8. 内存原子更新
  const updatedTpl = {
    ...tpl,
    claimedCount: tpl.claimedCount + amount,
    updatedAt: new Date().toISOString(),
  };
  bundle.templates[idx] = updatedTpl;

  const newLog = {
    id: `log_${Date.now()}`,
    requestId: requestId || `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    templateId,
    templateName: tpl.name,
    distributionType,
    targetAudience,
    targetRegion,
    grantAmount: amount,
    operator,
    grantTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
    status: '派发成功',
    note: '模拟定向派发完成，扣减演示库存并写入流水',
  };
  bundle.logs = [newLog, ...bundle.logs];

  // 9. 单个持久对象原子保存与错误恢复
  persistCouponBundle(bundle);

  return { success: true, log: newLog, updatedTemplate: updatedTpl };
}

/**
 * R-005 终端用户优惠券卡包体验（本地会话模拟，不污染生产种子）
 */
const USER_COUPONS_STORAGE_KEY = 'sanvist_home_my_coupons_demo';

export const INITIAL_USER_COUPONS_DEMO = [
  {
    id: 'uc_demo_1',
    templateId: 'coupon_tpl_3',
    templateName: '认证车主首单体验立减券',
    type: '满减券',
    discountValue: 200,
    minOrderValue: 300,
    currency: 'CNY',
    scope: '官方商城全品类配件',
    validityType: '固定时间段',
    validEnd: '2027-01-31T23:59',
    status: '可用',
    claimedAt: '2026-11-04 10:00:00',
  },
  {
    id: 'uc_demo_2',
    templateId: 'coupon_tpl_2',
    templateName: '新能源装载机充电桩建设 500 元立减券',
    type: '满减券',
    discountValue: 500,
    minOrderValue: 2000,
    currency: 'CNY',
    scope: '快速充电桩及配电辅材',
    validityType: '领取后有效天数',
    validDays: 30,
    status: '已使用',
    claimedAt: '2026-11-02 14:30:00',
    usedAt: '2026-11-03 16:45:00',
  },
  {
    id: 'uc_demo_3',
    templateId: 'coupon_tpl_past_early_bird',
    templateName: '往期配件换新 50 元早鸟券',
    type: '满减券',
    discountValue: 50,
    minOrderValue: 200,
    currency: 'CNY',
    scope: '易损耗材保养件',
    validityType: '固定时间段',
    validEnd: '2026-10-31T23:59',
    status: '已过期',
    claimedAt: '2026-10-15 09:00:00',
  },
];

/**
 * 获取当前用户的优惠券卡包
 */
export function getMyCouponsDemo() {
  const raw = localStorage.getItem(USER_COUPONS_STORAGE_KEY);
  if (raw !== null) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // ignore
    }
  }
  const initial = JSON.parse(JSON.stringify(INITIAL_USER_COUPONS_DEMO));
  try {
    localStorage.setItem(USER_COUPONS_STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // ignore
  }
  return initial;
}

/**
 * 模拟用户在优惠专区点击领取优惠券
 */
export function claimCouponDemo(templateId, {
  planId,
  userStatus = '已登录(认证车主)',
  tenantRegion = 'CN',
  userRegion = 'CN',
  stockOverride = 'normal', // 'normal' | 'out_of_stock' | 'limit_reached'
} = {}) {
  // 1. 登录状态校验
  if (userStatus === '游客(未登录)') {
    return {
      success: false,
      reason: 'NOT_LOGGED_IN',
      message: '请先登录个人账户后再领取优惠券 [方案建议·待业务确认]',
    };
  }

  // 2. 模拟库存异常模式
  if (stockOverride === 'out_of_stock') {
    return {
      success: false,
      reason: 'OUT_OF_STOCK',
      message: '该优惠券已被抢光，手慢了请关注下一轮活动 [方案建议·待业务确认]',
    };
  }

  let bundle;
  try {
    bundle = loadCouponBundle();
  } catch (err) {
    return {
      success: false,
      reason: 'STORAGE_ERROR',
      message: err.message || '优惠券存储读取失败',
    };
  }
  const tpl = bundle.templates.find((t) => t.id === templateId);
  if (!tpl) {
    return {
      success: false,
      reason: 'NOT_FOUND',
      message: '该优惠券模板不存在或已被下线',
    };
  }

  // 3. 模板状态校验（草稿、停用不可领）
  if (tpl.status === '草稿') {
    return {
      success: false,
      reason: 'DRAFT',
      message: '该优惠券处于草稿状态未正式发布，终端不可领取',
    };
  }
  if (tpl.status === '已停用' || tpl.status === '已下线') {
    return {
      success: false,
      reason: 'DISABLED',
      message: '该优惠券已暂停派发或已下线，暂不可领取',
    };
  }

  // 4. 模板有效期时间校验（固定时间段：未开始 / 已结束）
  if (tpl.validityType === '固定时间段') {
    const now = new Date();
    if (tpl.validStart && new Date(tpl.validStart) > now) {
      return {
        success: false,
        reason: 'NOT_STARTED',
        message: '该优惠券活动尚未开始，暂不可领取',
      };
    }
    if (tpl.validEnd && new Date(tpl.validEnd) < now) {
      return {
        success: false,
        reason: 'ENDED',
        message: '该优惠券活动已到期结束，无法领取',
      };
    }
  }

  // 5. 模板国区匹配校验（租户优先，兼容新旧字段且不扩大空范围）
  const tplRegionEval = evaluateRegionMatch(tpl, tenantRegion, userRegion);
  if (!tplRegionEval.matched) {
    return {
      success: false,
      reason: 'REGION_MISMATCH',
      message: `该优惠券适用国区不符（当前生效国区【${tplRegionEval.effectiveRegion}】），无法领取 [方案建议·待业务确认]`,
    };
  }

  // 6. 主动领券计划校验（受众允许主动领取、进行中状态、计划时间与计划国区必须命中）
  const matchingPlans = (bundle.plans || []).filter((p) => {
    if (planId && p.id !== planId) return false;
    if (p.templateId !== templateId) return false;
    const isPublicClaim =
      p.distributionType &&
      (p.distributionType.includes('用户主动领取') || p.distributionType.includes('APP专区展示'));
    if (!isPublicClaim) return false;
    const isStatusActive = p.status === '进行中' || p.status === '启用中' || p.status === '已发布';
    if (!isStatusActive) return false;

    // 计划起止时间校验（新配置校验先后时间；无时间旧数据按既有状态兼容通过）
    const now = new Date();
    const planStart = p.startTime || p.planStart;
    const planEnd = p.endTime || p.planEnd;
    if (planStart && new Date(planStart) > now) return false;
    if (planEnd && new Date(planEnd) < now) return false;

    // 计划国区必须命中当前生效国区
    const planRegionEval = evaluateRegionMatch(p, tenantRegion, userRegion);
    return planRegionEval.matched;
  });

  if (matchingPlans.length === 0) {
    return {
      success: false,
      reason: 'NO_ACTIVE_CLAIM_PLAN',
      message: '未找到在当前国区生效的主动领券计划（计划未开始、已结束、已下线、国区不符或非主动领取），终端不可领取 [方案建议·待业务确认]',
    };
  }

  // 7. 真实库存检查
  const remaining = tpl.totalStock - tpl.claimedCount;
  if (remaining <= 0) {
    return {
      success: false,
      reason: 'OUT_OF_STOCK',
      message: '该优惠券库存已抢光',
    };
  }

  // 8. 每人限领检查
  const myCoupons = getMyCouponsDemo();
  const userClaimedCount = myCoupons.filter((c) => c.templateId === templateId).length;
  const userLimit = Number(tpl.userLimit) || 1;

  if (stockOverride === 'limit_reached' || userClaimedCount >= userLimit) {
    return {
      success: false,
      reason: 'LIMIT_REACHED',
      message: `您已达到该优惠券的限领上限（每人限领 ${userLimit} 张）`,
    };
  }

  // 9. 生成并存入终端用户卡包（严格隔离后台正式模板、库存与计划）
  const newCoupon = {
    id: `uc_${Date.now()}`,
    templateId: tpl.id,
    templateName: tpl.name,
    type: tpl.type,
    discountValue: tpl.discountValue,
    minOrderValue: tpl.minOrderValue,
    currency: tpl.currency,
    scope: tpl.scope,
    validityType: tpl.validityType,
    validEnd: tpl.validEnd,
    validDays: tpl.validDays,
    status: '可用',
    claimedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
  };

  const updatedCoupons = [newCoupon, ...myCoupons];
  try {
    localStorage.setItem(USER_COUPONS_STORAGE_KEY, JSON.stringify(updatedCoupons));
  } catch (err) {
    console.error('Failed to save claimed coupon:', err);
    return {
      success: false,
      reason: 'STORAGE_FAILED',
      message: `本地存储写入失败（${err.message || '写入受限'}），优惠券未存入卡包，请重试`,
    };
  }

  return {
    success: true,
    userCoupon: newCoupon,
    message: '🎉 领取成功！优惠券已存入「我的优惠券」卡包',
  };
}

/**
 * 模拟用户在我的优惠券中立即使用/核销
 */
export function redeemCouponDemo(userCouponId) {
  const coupons = getMyCouponsDemo();
  const target = coupons.find((c) => c.id === userCouponId);
  if (!target) {
    return { success: false, message: '未找到该优惠券' };
  }
  if (target.status !== '可用') {
    return { success: false, message: `该优惠券处于【${target.status}】状态，不可重复核销` };
  }

  const updated = coupons.map((c) => {
    if (c.id === userCouponId) {
      return {
        ...c,
        status: '已使用',
        usedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      };
    }
    return c;
  });

  try {
    localStorage.setItem(USER_COUPONS_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to update used coupon:', err);
    return {
      success: false,
      reason: 'STORAGE_FAILED',
      message: `本地存储写入失败（${err.message || '写入受限'}），卡包状态未变更，请重试`,
    };
  }

  return {
    success: true,
    message: '✅ [原型体验·模拟核销] 优惠券已在演示环境中标记为已使用，未发起真实采购抵扣',
  };
}

/**
 * 重置我的优惠券卡包为初始示例
 */
export function resetMyCouponsDemo() {
  const initial = JSON.parse(JSON.stringify(INITIAL_USER_COUPONS_DEMO));
  try {
    localStorage.setItem(USER_COUPONS_STORAGE_KEY, JSON.stringify(initial));
  } catch (err) {
    console.error('Failed to reset my coupons demo:', err);
  }
  return initial;
}

export const useCouponDemo = redeemCouponDemo;


// 开屏广告取发布和排期开始两者中较晚的时间，编辑素材不重置发布时间。
export { splashEffectiveTime };
