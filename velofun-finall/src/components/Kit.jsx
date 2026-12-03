'use client';
import { useEffect, useState } from 'react';
import { CATS, PALETTES } from '@/lib/data';
import { actions, useApp } from '@/lib/store';
import Model3D from './map/Model3D';
import { CatTile, IC, Icon, Pill, Seg, Switch } from './ui';

/** Design system page: palettes, accent, glass surfaces, controls, icons and 3D models. */
export default function Kit() {
  const s = useApp();
  const [seg, setSeg] = useState('a');
  const [sw, setSw] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.theme = s.theme;
    el.dataset.palette = s.palette;
    el.dataset.accent = s.accent;
  }, [s.theme, s.palette, s.accent]);
  if (!ready) return null;

  return (
    <main className="kit">
      <header className="page-head">
        <h1>سیستم دیزاین ولوفان</h1>
        <p>رنگ‌ها، سطح‌های شیشه‌ای، کنترل‌ها، آیکن‌ها و مدل‌های سه‌بعدی نقشه.</p>
      </header>

      <section className="kit-sec">
        <h3>پالت‌ها</h3>
        <div className="palettes">
          {PALETTES.map((p) => (
            <button key={p.id} type="button" className={`palette sq ${s.palette === p.id ? 'on' : ''}`} onClick={() => actions.setPalette(p.id)} aria-pressed={s.palette === p.id}>
              <span className="sw">
                {p.sw.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
              <b>{p.name}</b>
              <small>{p.note}</small>
            </button>
          ))}
        </div>
        <div className="kit-row">
          <Seg label="رنگ غالب" value={s.accent} onChange={actions.setAccent} items={[{ id: 'blue', label: 'آبی (پسر)' }, { id: 'pink', label: 'صورتی (دختر)' }]} />
          <Seg label="حالت" value={s.theme} onChange={actions.setTheme} items={[{ id: 'light', label: 'روشن', icon: IC.sun }, { id: 'dark', label: 'تیره', icon: IC.moon }]} />
        </div>
      </section>

      <section className="kit-sec">
        <h3>سطح شیشه‌ای و گوشهٔ squircle</h3>
        <div className="kit-glass-bg">
          <div className="glass sq kit-glass">
            <b>Liquid glass</b>
            <small>blur + saturate، لبهٔ براق، هایلایت بالایی</small>
          </div>
        </div>
      </section>

      <section className="kit-sec">
        <h3>دکمه‌ها و کنترل‌ها</h3>
        <div className="kit-wrap">
          <button type="button" className="btn btn-primary">اصلی</button>
          <button type="button" className="btn btn-soft">ثانویه</button>
          <button type="button" className="btn btn-ghost">متنی</button>
          <button type="button" className="btn btn-dark">تیره</button>
          <button type="button" className="icon-btn sq solid" aria-label="نمونه"><Icon d={IC.sliders} size={19} stroke={2} /></button>
          <Switch on={sw} onChange={setSw} label="نمونه" />
        </div>
        <Seg label="نمونه" value={seg} onChange={setSeg} items={[{ id: 'a', label: 'درباره' }, { id: 'b', label: 'ساعت کاری' }, { id: 'c', label: 'نظرها' }]} />
        <div className="kit-wrap">
          <Pill tone="ac">همکار رسمی</Pill>
          <Pill tone="sec" icon={IC.check}>مالکیت تأییدشده</Pill>
          <Pill tone="dashed">مالک ثبت نشده</Pill>
          <Pill tone="warm">تبلیغ</Pill>
          <span className="status st-pending">در انتظار تأیید ادمین</span>
        </div>
      </section>

      <section className="kit-sec">
        <h3>دسته‌ها</h3>
        <div className="kit-wrap">
          {CATS.map((c) => (
            <span key={c.id} className="kit-cat">
              <CatTile cat={c.id} size={52} />
              <small>{c.label}</small>
            </span>
          ))}
        </div>
      </section>

      <section className="kit-sec">
        <h3>مدل‌های سه‌بعدی نقشه (three.js)</h3>
        <div className="kit-wrap">
          {[...CATS.map((c) => c.id), 'campus'].map((k) => (
            <span key={k} className="kit-cat">
              <Model3D kind={k} size={110} />
              <small>{CATS.find((c) => c.id === k)?.label || 'دانشگاه'}</small>
            </span>
          ))}
        </div>
      </section>

      <section className="kit-sec">
        <h3>آیکن‌ها · شبکهٔ ۲۴، خط ۱٫۷۵</h3>
        <div className="kit-wrap">
          {Object.entries(IC)
            .filter(([, v]) => typeof v === 'string')
            .map(([k, d]) => (
              <span key={k} className="kit-icon sq" title={k}>
                <Icon d={d} size={22} />
              </span>
            ))}
        </div>
      </section>
      <p className="fine center">
        <a href="/">برگشت به برنامه</a>
      </p>
    </main>
  );
}
