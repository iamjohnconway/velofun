'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PI } from './icons';

const NAV = {
  admin: {
    brand: ['ولوفان', 'پنل مدیریت'],
    items: [
      ['home', 'داشبورد', '/admin'],
      ['users', 'کاربرها', '/admin/users'],
      ['pin', 'مکان‌ها', '/admin/places'],
      ['shield', 'بررسی و تأیید', '/admin/review', '۷'],
      ['layers', 'محتوای اپ', '/admin/content'],
      ['store', 'کسب‌وکارها و درآمد', '/admin/business'],
    ],
  },
  biz: {
    brand: ['کافه کتاب دفتر', 'پنل کسب‌وکار ولوفان'],
    items: [
      ['home', 'داشبورد', '/business'],
      ['users', 'مشتری‌ها', '/business/customers'],
      ['gift', 'پیشنهادها و غافلگیری', '/business/offers'],
      ['chat', 'نظرها و پروفایل', '/business/reviews', '۳'],
    ],
  },
};
const THEME_KEY = 'velofun.panel.theme';

function I({ n, s = 19 }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PI[n]} />
    </svg>
  );
}

/**
 * Shared frame of the admin and business panels: side menu, top bar, light/dark theme.
 * The theme is kept in localStorage; it starts from the system setting.
 */
export default function PanelShell({ kind, route, h1, sub, who, children }) {
  const nav = NAV[kind];
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      setDark(saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch {}
  }, []);
  const toggle = () => {
    setDark((d) => {
      try {
        localStorage.setItem(THEME_KEY, d ? 'light' : 'dark');
      } catch {}
      return !d;
    });
  };

  // Segmented controls and filter chips in the sample screens: keep one "on" per group.
  const pick = (e) => {
    const b = e.target.closest('.seg button, .chip');
    if (!b || !b.parentElement || b.closest('.side')) return;
    const group = b.matches('.chip') ? b.parentElement.querySelectorAll(':scope > .chip') : b.parentElement.querySelectorAll(':scope > button');
    if (b.matches('.chip') && group.length < 2) return;
    group.forEach((x) => x.classList.toggle('on', x === b));
  };

  return (
    <div className={`vp ${dark ? 'dark' : 'light'}`} dir="rtl">
      <div className="vp-bg" />
      <div className="shell">
        <nav className={`side glass ${open ? 'open' : ''}`} aria-label="منوی اصلی">
          <div className="brand">
            <span className="logo">و</span>
            <span>
              <b>{nav.brand[0]}</b>
              <small>{nav.brand[1]}</small>
            </span>
            <button type="button" className="ibtn side-toggle" aria-expanded={open} aria-label="منو" onClick={() => setOpen((o) => !o)}>
              <I n="more" />
            </button>
          </div>
          {nav.items.map(([icon, label, href, n]) => (
            <Link key={href} className={`nav ${href === route ? 'on' : ''}`} href={href} aria-current={href === route ? 'page' : undefined} onClick={() => setOpen(false)}>
              <I n={icon} />
              {label}
              {n && <span className="n">{n}</span>}
            </Link>
          ))}
          <div className="nav-h">حساب</div>
          <a className="nav" href={kind === 'admin' ? '/business' : '/admin'}>
            <I n="store" />
            {kind === 'admin' ? 'نمای پنل کسب‌وکار' : 'نمای پنل ادمین'}
          </a>
          <a className="nav" href="/">
            <I n="logout" />
            برگشت به اپ
          </a>
        </nav>
        <main className="main" onClick={pick}>
          <header className="top">
            <div className="grow">
              <h1>{h1}</h1>
              <p>{sub}</p>
            </div>
            <label className="search">
              <I n="search" s={18} />
              <input type="search" placeholder="جستجو در ولوفان…" aria-label="جستجو" />
            </label>
            <button type="button" className="ibtn theme-btn" onClick={toggle} aria-label={dark ? 'تم روشن' : 'تم تیره'}>
              <span className="i-moon"><I n="moon" /></span>
              <span className="i-sun"><I n="sun" /></span>
            </button>
            <button type="button" className="ibtn" aria-label="اعلان‌ها">
              <I n="bell" />
              <span className="dotn" />
            </button>
            <span className="av s" aria-hidden="true">{who}</span>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
