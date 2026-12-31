import { useEffect, useState } from 'react';
import PhoneFrame from '../../components/PhoneFrame/PhoneFrame';

const examples = [
  {
    id: 'maintenance', type: '系统维护', color: 'bg-sky-50 text-sky-700',
    summary: '12月31日 02:00–04:00 系统维护',
    title: '12月31日设备数据服务维护',
    published: '12月30日 10:00',
    sections: [
      ['影响范围', '维护期间，设备位置和工时数据将暂停更新。首页和设备详情仍可查看维护前的最后一次上报数据。'],
      ['维护结束后', '系统会自动同步维护期间的数据，无需重新绑定设备。请参考设备详情中的最后上报时间，确认数据已更新。'],
    ],
  },
  {
    id: 'incident', type: '故障通知', color: 'bg-amber-50 text-amber-800',
    title: '部分设备定位数据更新延迟',
    published: '12月30日 14:20',
    highlight: '正在处理', note: '12月30日 14:45 更新 · 北京时间',
    sections: [
      ['影响范围', '部分设备在地图和设备详情中显示的位置有延迟。请查看最后上报时间，确认定位数据的时效。'],
      ['处理进展', '技术团队正在排查定位数据同步问题。恢复时间确定后，我们会在这条公告中更新进展。'],
    ],
  },
  {
    id: 'release', type: '版本更新', color: 'bg-indigo-50 text-indigo-700',
    title: '新版支持查看电子围栏报警',
    published: '12月29日 09:00',
    highlight: 'SanVIST V3.5.0', note: '12月29日发布',
    sections: [
      ['更新内容', '现在可以按围栏查看报警记录，了解报警发生的时间和关联设备。'],
      ['如何查看', '打开「监控中心」中的「电子围栏」，找到目标围栏，点击报警数量即可查看记录。'],
    ],
  },
];

function NoticeHeadline({ notice, onClick, onPause }) {
  return (
    <button type="button" onClick={onClick}
      onMouseEnter={() => onPause(true)} onMouseLeave={() => onPause(false)}
      onFocus={() => onPause(true)} onBlur={() => onPause(false)}
      className="flex min-h-11 w-full items-center gap-2 bg-gradient-to-r from-[#edf7ff] via-white to-white px-3 text-start active:brightness-95">
      <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#0565ae]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 8h4v8H3a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Zm5.5 0L16 4a1 1 0 0 1 1.5.9v14.2a1 1 0 0 1-1.5.9l-7.5-4ZM4 17h3.5l1 3.2a1 1 0 0 1-1 1.3H6a1 1 0 0 1-1-.8Z" fill="#0986e6" />
          <path d="m20.5 8 1.5-1.5M21 12h2m-2.5 4 1.5 1.5" stroke="#0986e6" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        公告
      </span>
      <span className="h-3.5 w-px shrink-0 bg-[#cbddeb]" />
      <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-[#152236]">{notice.summary ?? notice.title}</span>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" className="-rotate-90 rtl:rotate-90">
        <path d="m3 6 5 5 5-5" fill="none" stroke="#60758a" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export default function HomeNotices({ inactive, onSelect, notices = examples }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = notices?.length ?? 0;

  useEffect(() => {
    if (inactive || paused || count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex(value => (value + 1) % count), 5000);
    return () => window.clearInterval(timer);
  }, [count, inactive, paused]);

  if (!count) return null;
  const current = notices[index % count];
  return (
    <section aria-label="首页公告" className="mx-3 mt-3 overflow-hidden rounded-[10px] bg-white shadow-[0_1px_4px_rgba(26,66,110,0.06)]">
      <NoticeHeadline notice={current} onClick={() => { setPaused(false); onSelect(current); }} onPause={setPaused} />
    </section>
  );
}

function MaintenanceTime() {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#eaf6ff] to-[#f1f7ff] px-4 py-4">
      <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-[#195f95]">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4m8-4v4" strokeLinecap="round" />
        </svg>
        12月31日 · 北京时间
      </div>
      <div dir="ltr" className="mt-2 flex items-center justify-between gap-3 text-[28px] font-semibold tabular-nums tracking-tight text-[#103a68]">
        <time>02:00</time>
        <div className="flex flex-1 flex-col items-center text-xs font-normal text-[#346993]">
          <span>预计 2 小时</span>
          <svg aria-hidden="true" className="mt-1 w-full" height="8" viewBox="0 0 100 8" preserveAspectRatio="none">
            <path d="M0 4H98L93 1M98 4L93 7" fill="none" stroke="#49a7e7" strokeWidth="1.5" />
          </svg>
        </div>
        <time>04:00</time>
      </div>
      <div className="flex justify-between text-xs text-[#436887]" dir="ltr"><span>开始维护</span><span>预计恢复</span></div>
    </div>
  );
}

export function NoticeDetail({ notice, onBack, onSelect }) {
  return (
    <PhoneFrame hideGradient statusBarTheme="dark" topNav={
      <header className="relative flex min-h-12 items-center justify-center border-b border-slate-100 bg-white px-14">
        <button type="button" autoFocus aria-label="返回首页" onClick={onBack} className="absolute start-2 grid h-11 w-11 place-items-center rounded-full text-slate-900 active:bg-slate-100">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rtl:rotate-180" aria-hidden="true">
            <path d="M15 4 7 12l8 8" />
          </svg>
        </button>
        <span className="text-[17px] font-semibold">公告详情</span>
      </header>
    }>
      <div className="min-h-full bg-[#f2f3f7] pb-8 text-[#152236] [overflow-wrap:anywhere]">
        <article className="bg-white px-5 pb-6 pt-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-md px-2 py-1 font-medium ${notice.color}`}>{notice.type}</span>
            <span className="text-slate-500">{notice.published} 发布</span>
          </div>
          <h1 className="mb-5 mt-3 text-[22px] font-semibold leading-snug">{notice.title}</h1>
          {notice.id === 'maintenance' ? <MaintenanceTime /> : (
            <div className={`rounded-2xl p-4 ${notice.color}`}>
              <strong className="text-xl">{notice.highlight}</strong>
              <p className="mt-1 text-sm">{notice.note}</p>
            </div>
          )}
          {notice.sections.map(([heading, text]) => (
            <section key={heading} className="mt-5">
              <h2 className="mb-1.5 text-base font-semibold">{heading}</h2>
              <p className="text-[15px] leading-[1.75] text-slate-600">{text}</p>
            </section>
          ))}
        </article>
        <nav aria-label="其他公告" className="mt-3 bg-white px-5 pb-2 pt-4">
          <h2 className="mb-1 font-semibold">其他公告</h2>
          {examples.filter(item => item.id !== notice.id).map(item => (
            <button type="button" className="flex min-h-14 w-full items-center gap-2 border-b border-slate-100 py-3 text-start text-sm last:border-0" key={item.id} onClick={() => onSelect(item)}>
              <span className={`max-w-[33%] shrink-0 rounded px-1.5 py-1 text-xs ${item.color}`}>{item.type}</span>
              <span className="flex-1">{item.title}</span>
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" className="rtl:rotate-180">
                <path d="m6 3 5 5-5 5" fill="none" stroke="#8291a5" strokeWidth="1.6" />
              </svg>
            </button>
          ))}
        </nav>
      </div>
    </PhoneFrame>
  );
}
