import { useId } from 'react';

const artwork = {
  询价: <>
    <path d="M12 21v-6l-3-5-4 8 2 1-2 5H2a2 2 0 0 1-2-2l1-5L7 6q1-2 3-1l7 9 2-4h6l2 7h3v6H13z"/>
    <path fill="white" d="M20 12h3.5l1.5 5h-7z"/>
    <rect fill="#585c80" x="10" y="24" width="20" height="5" rx="2.5"/>
    <path stroke="white" strokeWidth="2" strokeLinecap="round" d="M14 26.5h.1m5.8 0h.1m5.8 0h.1"/>
  </>,
  召请: <>
    <path d="M3 23c0-7 4-12 11-13V7h-2V4h8v3h-2v3c7 1 11 6 11 13z"/>
    <path stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" d="M9 19q1-4 5-5"/>
    <rect x="1" y="25" width="30" height="4" rx="2" fill="#585c80"/>
  </>,
  配件: <>
    <rect x="3" y="4" width="24" height="24" rx="4"/>
    <path d="M8 10h14M8 15h8M8 20h5" stroke="white" strokeWidth="2.3" strokeLinecap="round"/>
    <path fill="#585c80" stroke="white" strokeWidth="1" d="M30 29l-3 2-5-6a6 6 0 1 1 6-7l-4-2-2 3 4 2 3-1-2 4z"/>
  </>,
  保养: <>
    <rect x="7" y="3" width="10" height="3" rx="1"/>
    <path d="M5 9q0-2 2-2h10l10 8v12q0 2-2 2H7q-2 0-2-2z"/>
    <path fill="white" d="M12 15q-6 9 0 9t0-9"/>
    <path stroke="white" strokeWidth="2.2" strokeLinecap="round" d="m17 11 6 5"/>
  </>,
  产品: <>
    <rect x="2" y="2" width="12" height="12" rx="5"/><rect x="17" y="2" width="12" height="12" rx="5"/><rect x="2" y="17" width="12" height="12" rx="5"/>
    <path d="M21 16h4v5h5v4h-5v5h-4v-5h-5v-4h5z"/>
  </>,
};

export default function HomeShortcutIcon({ name, fallback }) {
  const id = useId();
  if (!artwork[name]) return fallback;
  return (
    <svg aria-hidden="true" width="29" height="29" viewBox="0 0 32 32" fill={`url(#${id})`}>
      <defs>
        <linearGradient id={id} x2="0.25" y2="1">
          <stop stopColor="#ffbc65" /><stop offset="1" stopColor="#f4780a" />
        </linearGradient>
      </defs>
      {artwork[name]}
    </svg>
  );
}
