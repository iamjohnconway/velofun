'use client';
import { useEffect, useRef, useState } from 'react';
import { PLACES, SURPRISE, distance, fa, walkMinutes } from '@/lib/data';
import { actions, campusOf, useApp } from '@/lib/store';
import { CatTile, Confetti, IC, Icon, Pill, Switch, useToast } from '../ui';

const pad = (n) => String(n).padStart(2, '0');

function useCountdown(endHour) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const end = new Date(now);
  end.setHours(endHour, 0, 0, 0);
  let ms = end - now;
  if (ms < 0) ms += 24 * 3600 * 1000;
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  return [pad(h), pad(m), pad(sec)];
}

/** Deterministic barcode bars from the code text. */
function Barcode({ text }) {
  const bars = [];
  let x = 0;
  for (let i = 0; i < 46; i++) {
    const c = text.charCodeAt(i % text.length) + i * 7;
    const w = 1 + (c % 3);
    if (i % 2 === 0) bars.push(<rect key={i} x={x} y="0" width={w} height="40" rx="0.4" />);
    x += w + 1;
  }
  return (
    <svg className="barcode" viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" role="img" aria-label={`بارکد کد ${text}`}>
      {bars}
    </svg>
  );
}

/**
 * Today's surprise — a clearly labelled sponsored placement, one business a day.
 * Hold the button to reveal your personal code.
 */
export default function Surprise({ active, openPlace, showOnMap }) {
  const s = useApp();
  const venue = PLACES.find((p) => p.id === SURPRISE.venue);
  const campus = campusOf(s);
  const walk = walkMinutes(distance(campus, venue));
  const [hh, mm, ss] = useCountdown(SURPRISE.endsHour);
  const [hold, setHold] = useState(0);
  const [open, setOpen] = useState(false);
  const [tomorrow, setTomorrow] = useState(true);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [toast, showToast] = useToast();
  const raf = useRef();
  const start = useRef(0);
  const dateFa = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const press = () => {
    if (open) return;
    start.current = performance.now();
    const tick = () => {
      const v = Math.min(1, (performance.now() - start.current) / 1100);
      setHold(v);
      if (v >= 1) {
        setOpen(true);
        navigator.vibrate?.(30);
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const release = () => {
    cancelAnimationFrame(raf.current);
    if (!open) setHold(0);
  };
  const onKey = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !open) {
      e.preventDefault();
      setOpen(true);
    }
  };

  return (
    <div className="page surprise" key={active ? 'on' : 'off'}>
      <header className="page-head row">
        <div>
          <small className="eyebrow">غافلگیری امروز · {dateFa}</small>
          <h1>غافلگیری</h1>
        </div>
        <Pill tone="warm">پیشنهاد ویژه · تبلیغ</Pill>
      </header>

      <article
        className={`ticket ${open ? 'is-open' : ''}`}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -6, y: ((e.clientX - r.left) / r.width - 0.5) * 8 });
        }}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        style={{ '--rx': `${tilt.x}deg`, '--ry': `${tilt.y}deg` }}
        aria-label="کارت غافلگیری امروز"
      >
        <span className="ticket-sheen" aria-hidden="true" />
        <div className="ticket-top">
          <button type="button" className="ticket-venue" onClick={() => openPlace(venue.id)}>
            <CatTile cat={venue.cat} size={40} />
            <span>
              <b>{venue.name}</b>
              <small>{fa(walk)} دقیقه پیاده · باز تا ۲۳</small>
            </span>
          </button>
          <span className="ticket-live">
            <i /> زنده
          </span>
        </div>
        <h2
          className={`ticket-title ${open ? '' : 'is-hidden'}`}
          style={{ '--p': hold }}
          onPointerDown={press}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={open ? undefined : 'پیشنهاد مخفی؛ انگشتت رو روش نگه دار تا باز بشه'}
        >
          {SURPRISE.title}
        </h2>
        <p className="ticket-sub">{SURPRISE.sub}</p>

        <div className="ticket-stats">
          <div className="countdown" aria-label={`${fa(hh)} ساعت و ${fa(mm)} دقیقه مانده`}>
            {[
              [hh, 'ساعت'],
              [mm, 'دقیقه'],
              [ss, 'ثانیه'],
            ].map(([v, l]) => (
              <span key={l} className="cd-box">
                <b>{fa(v)}</b>
                <small>{l}</small>
              </span>
            ))}
          </div>
          <div className="capacity">
            <div className="cap-row">
              <span>ظرفیت امروز</span>
              <b>
                {fa(SURPRISE.used + (open ? 1 : 0))} از {fa(SURPRISE.capacity)}
              </b>
            </div>
            <span className="meter light">
              <i style={{ width: `${SURPRISE.used + (open ? 1 : 0)}%` }} />
            </span>
          </div>
        </div>

        <div className="perf" aria-hidden="true" />

        {!open ? (
          <button
            type="button"
            className="hold-btn"
            onPointerDown={press}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onKeyDown={onKey}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="نگه دار تا کد امروزت باز شه"
          >
            <span className="hold-ring" style={{ '--p': hold }} aria-hidden="true">
              <Icon d={IC.lock} size={18} stroke={2} />
            </span>
            <span className="hold-txt">
              <b>{hold > 0 ? 'نگه دار…' : 'نگه دار تا باز شه'}</b>
              <small>کد شخصی امروزت</small>
            </span>
            <span className="hold-fill" style={{ transform: `scaleX(${hold})` }} aria-hidden="true" />
          </button>
        ) : (
          <div className="reveal">
            <Confetti n={22} dist={170} />
            <small>کد تو</small>
            <b className="code" dir="ltr">
              {SURPRISE.code}
            </b>
            <Barcode text={SURPRISE.code} />
            <div className="row-btns two">
              <button
                type="button"
                className="btn btn-light"
                onClick={async () => {
                  try {
                    await navigator.clipboard?.writeText(SURPRISE.code);
                  } catch {
                    /* ignore */
                  }
                  showToast('کد کپی شد');
                }}
              >
                کپی کد
              </button>
              <button type="button" className="btn btn-accent" onClick={() => showOnMap(venue.id, { route: true })}>
                مسیریابی
              </button>
            </div>
          </div>
        )}
      </article>

      <section className="sx-section">
        <h3>شرایط استفاده</h3>
        <ul className="rows sq">
          {SURPRISE.conds.map((c) => (
            <li key={c}>
              <Icon d={IC.check} size={15} stroke={2.6} className="ok" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="sx-section">
        <h3>چطور کار می‌کنه</h3>
        <ol className="steps">
          {SURPRISE.steps.map(([t, d], i) => (
            <li key={t} className="sq">
              <span className="step-n">{fa(i + 1)}</span>
              <span>
                <b>{t}</b>
                <small>{d}</small>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="sx-section">
        <h3>دربارهٔ مکان</h3>
        <div className="venue-card sq">
          <div className="venue-top">
            <CatTile cat={venue.cat} size={52} />
            <div>
              <b>{venue.name}</b>
              <small>
                {fa(walk)} دقیقه پیاده · <Icon d={IC.star} size={11} stroke={0} fill="currentColor" className="gold" /> {fa(venue.rating)} · {venue.hours}
              </small>
            </div>
          </div>
          <p>{venue.desc}</p>
          <div className="row-btns two">
            <button type="button" className="btn btn-soft" onClick={() => openPlace(venue.id)}>
              جزئیات مکان
            </button>
            <button
              type="button"
              className={`btn btn-soft ${s.saved.includes(venue.id) ? 'on' : ''}`}
              onClick={() => {
                actions.toggleSaved(venue.id);
                showToast(s.saved.includes(venue.id) ? 'از ذخیره‌ها برداشته شد' : 'ذخیره شد');
              }}
            >
              {s.saved.includes(venue.id) ? 'ذخیره شده' : 'ذخیره'}
            </button>
          </div>
        </div>
      </section>

      <section className="sx-section">
        <div className="tomorrow sq">
          <div className="tomorrow-blur" aria-hidden="true">
            <b>؟؟؟ رایگان</b>
            <small>یه جای تازه در شعاع ۱ کیلومتری</small>
          </div>
          <div className="tomorrow-txt">
            <b>غافلگیری فردا</b>
            <small>ساعت ۱۰ صبح باز می‌شه</small>
          </div>
          <Switch on={tomorrow} onChange={setTomorrow} label="خبرم کن" />
        </div>
      </section>

      <section className="sx-section">
        <h3>غافلگیری‌های قبلی</h3>
        <div className="past-strip">
          {SURPRISE.past.map((p) => (
            <div key={p.title} className="past-card sq">
              <small>{p.day}</small>
              <b>{p.title}</b>
              <span>{p.venue}</span>
              <span className="meter">
                <i style={{ width: `${p.used}%` }} />
              </span>
              <small>{p.used >= 100 ? 'ظرفیت پر شد' : `${fa(p.used)}٪ استفاده شد`}</small>
            </div>
          ))}
        </div>
      </section>

      <p className="fine">هر روز فقط یک کسب‌وکار. پیشنهاد تبلیغاتیه و روی ترتیب نمایش نقشه اثری نداره. اطلاعات نمونه‌اند.</p>
      {toast}
    </div>
  );
}
