'use client';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CATS, fa } from '@/lib/data';
import { actions, campusOf, useApp } from '@/lib/store';
import VeloMap from '../map/VeloMap';
import { Confetti, IC, Icon, Seg, Sheet, Switch, useToast } from '../ui';

const MISSIONS = [
  { id: 1, title: 'اولین کشف', desc: 'اولین مکانت رو پیدا کن.', st: 'done', pts: 20, have: 1, need: 1, icon: IC.pin, checks: [['اولین مکانت رو باز کردی', true]] },
  { id: 2, title: 'شهرگرد کوچولو', desc: 'سه مکان جدید کشف کن.', st: 'done', pts: 40, have: 3, need: 3, icon: IC.map, checks: [['کافه بلوط', true], ['پارک شهر', true], ['گیم‌نت پیکسل', true]] },
  { id: 3, title: 'کافه‌گرد', desc: 'سه کافهٔ متفاوت رو ذخیره کن.', st: 'open', pts: 60, have: 2, need: 3, icon: IC.cat.cafe, checks: [['کافه بلوط ذخیره شد', true], ['کافه نارنج ذخیره شد', true], ['یه کافهٔ دیگه ذخیره کن', false]] },
  { id: 4, title: 'کاشف مخفی', desc: 'یه جای کمتر شناخته‌شده رو به نقشه اضافه کن.', st: 'open', pts: 80, have: 0, need: 1, icon: IC.eye, checks: [['یه جای مخفی پیشنهاد بده', false]], spot: true },
  { id: 5, title: 'کاشف شهر', desc: 'پنج مکان جدید رو بررسی کن.', st: 'locked', pts: 100, have: 0, need: 5, icon: IC.compass, checks: [['پنج مکان جدید رو باز کن', false]], unlock: 'با تموم‌شدن «کاشف مخفی» باز می‌شه' },
];
const trailD = (n) =>
  Array.from({ length: n }, (_, i) => {
    const x = i % 2 ? 32 : 68;
    const y = 70 + i * 140;
    if (!i) return `M${x} ${y}`;
    const px = (i - 1) % 2 ? 32 : 68;
    return `C${px} ${y - 70} ${x} ${y - 70} ${x} ${y}`;
  }).join(' ');
const ST_LABEL = { done: 'تکمیل‌شده', open: 'در حال انجام', locked: 'قفل' };
const SPOT_LABEL = { pending: 'در انتظار تأیید ادمین', approved: 'تأیید شد', rejected: 'رد شد' };

/** Adventure: level, missions on a winding trail, rewards, and "add a hidden spot". */
export default function Adventure({ openMap }) {
  const s = useApp();
  const [sel, setSel] = useState(null);
  const [adding, setAdding] = useState(false);
  const [view, setView] = useState('path');
  const [burst, setBurst] = useState(0);
  const missions = MISSIONS.map((m) => (m.spot && s.spots.length ? { ...m, have: 1, st: 'done', checks: [['یه جای مخفی پیشنهاد دادی', true]] } : m));
  const cur = sel !== null ? missions[sel] : null;

  const pick = (i) => {
    if (missions[i].st === 'done') setBurst((b) => b + 1);
    setSel(i);
  };

  return (
    <div className="page adventure">
      <header className="page-head">
        <h1>ماجراجویی</h1>
        <p>هر کشف، یه قدم جلوتر.</p>
      </header>

      <div className="level-card sq">
        <div className="ring" style={{ '--p': 0.6 }} role="img" aria-label="۲۴۰ از ۴۰۰ امتیاز">
          <b>{fa(240)}</b>
        </div>
        <div className="level-txt">
          <small>سطح فعلی</small>
          <b>کاشف شهر</b>
          <span className="meter">
            <i style={{ width: '60%' }} />
          </span>
          <small>۱۶۰ امتیاز تا «شهرشناس»</small>
        </div>
      </div>

      <button type="button" className="spot-cta sq" onClick={() => setAdding(true)}>
        <span className="spot-ico">
          <Icon d={IC.eye} size={24} stroke={1.8} />
        </span>
        <span className="spot-txt">
          <b>یه جای مخفی پیدا کردی؟</b>
          <small>به نقشه اضافه‌ش کن؛ بعد از تأیید ادمین، ۸۰ امتیاز مال توئه.</small>
        </span>
        <Icon d={IC.plus} size={20} stroke={2.2} />
      </button>

      {s.spots.length > 0 && (
        <section className="my-spots">
          <h3>پیشنهادهای من</h3>
          <ul className="rows sq">
            {s.spots.map((sp) => (
              <li key={sp.id}>
                <span>
                  <b>{sp.name}</b>
                  <small>{CATS.find((c) => c.id === sp.cat)?.label || 'مکان'}</small>
                </span>
                <span className={`status st-${sp.status}`}>{SPOT_LABEL[sp.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Seg
        label="نمایش مأموریت‌ها"
        value={view}
        onChange={setView}
        items={[
          { id: 'path', label: 'مسیر' },
          { id: 'list', label: 'فهرست' },
        ]}
      />

      {view === 'path' ? (
        <div className="trail sq" style={{ '--n': missions.length }}>
          <div className="chapter">
            <span>
              <small>فصل ۱</small>
              <b>اطراف دانشگاه</b>
            </span>
            <span className="chapter-dots" aria-label={`${fa(missions.filter((m) => m.st === 'done').length)} از ${fa(missions.length)} مأموریت`}>
              {missions.map((m) => (
                <i key={m.id} className={m.st === 'done' ? 'on' : ''} />
              ))}
            </span>
          </div>
          <svg className="trail-line" viewBox={`0 0 100 ${missions.length * 140}`} preserveAspectRatio="none" aria-hidden="true">
            <path className="trail-dots" d={trailD(missions.length)} vectorEffect="non-scaling-stroke" />
            <path className="trail-done" d={trailD(missions.length)} pathLength="1" vectorEffect="non-scaling-stroke" style={{ '--done': missions.filter((m) => m.st === 'done').length / (missions.length - 1) }} />
          </svg>
          {missions.map((m, i) => (
            <div key={m.id} className={`node-wrap ${i % 2 ? 'left' : 'right'}`} style={{ top: 70 + i * 140 + 56 }}>
              <button type="button" className={`node st-${m.st} ${sel === i ? 'on' : ''}`} onClick={() => pick(i)} aria-label={`${m.title} — ${ST_LABEL[m.st]}`} style={{ animationDelay: `${0.2 + i * 0.1}s` }}>
                <Icon d={m.icon} size={28} stroke={1.7} />
                {m.st === 'done' && (
                  <span className="node-badge ok">
                    <Icon d={IC.check} size={11} stroke={3.2} />
                  </span>
                )}
                {m.st === 'locked' && (
                  <span className="node-badge">
                    <Icon d={IC.lock} size={11} stroke={2.4} />
                  </span>
                )}
                {sel === i && m.st === 'done' && <Confetti key={burst} n={12} dist={60} />}
                {i === missions.findIndex((x) => x.st === 'open') && <span className="here">تو اینجایی</span>}
              </button>
              <span className="node-txt">
                <b>{m.title}</b>
                <small>
                  +{fa(m.pts)} · {fa(m.have)} از {fa(m.need)}
                </small>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <ul className="rows sq mission-list">
          {missions.map((m, i) => (
            <li key={m.id}>
              <button type="button" onClick={() => pick(i)}>
                <span className={`mini-node st-${m.st}`}>
                  <Icon d={m.icon} size={20} stroke={1.8} />
                </span>
                <span>
                  <b>{m.title}</b>
                  <small>{m.st === 'locked' ? m.unlock : `${fa(m.have)} از ${fa(m.need)} · +${fa(m.pts)} امتیاز`}</small>
                </span>
                <span className={`status st-${m.st}`}>{ST_LABEL[m.st]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <section className="rewards sq">
        <div className="rewards-head">
          <b>جایزه‌ها</b>
          <small>۲ از ۴ گرفته شده</small>
        </div>
        <div className="rewards-row">
          {[
            ['نشان', IC.star, true],
            ['کارت', IC.map, true],
            ['غافلگیری', IC.gift, false],
            ['تجربه', IC.compass, false],
          ].map(([l, ic, got]) => (
            <div key={l} className={`reward ${got ? '' : 'locked'}`}>
              <span className="reward-ico">
                <Icon d={ic} size={24} stroke={1.7} />
              </span>
              <b>{l}</b>
              <small>{got ? 'گرفتی' : 'قفل'}</small>
            </div>
          ))}
        </div>
        <p className="fine">امتیازها ارزش پولی ندارن. فقط کشف واقعی حساب می‌شه.</p>
      </section>

      {cur && (
        <Sheet
          modal
          key={cur.id}
          stops={[0.5, 0.86]}
          onClose={() => setSel(null)}
          label={cur.title}
          header={
            <div className="ms-head">
              <span className={`mini-node big st-${cur.st}`}>
                <Icon d={cur.icon} size={26} stroke={1.7} />
              </span>
              <span>
                <small>
                  {ST_LABEL[cur.st]} · +{fa(cur.pts)} امتیاز
                </small>
                <b>{cur.title}</b>
              </span>
            </div>
          }
        >
          <p className="lead">{cur.desc}</p>
          {cur.st === 'locked' && (
            <p className="lock-note sq">
              <Icon d={IC.lock} size={16} stroke={2} /> {cur.unlock}
            </p>
          )}
          <div className="prog">
            <span>پیشرفت</span>
            <b>
              {fa(cur.have)} از {fa(cur.need)}
            </b>
          </div>
          <div className="prog-bars">
            {Array.from({ length: cur.need }, (_, k) => (
              <i key={k} className={k < cur.have ? 'on' : ''} style={{ animationDelay: `${0.15 + k * 0.1}s` }} />
            ))}
          </div>
          <ul className="rows sq">
            {cur.checks.map(([t, ok]) => (
              <li key={t}>
                <span className={`tick ${ok ? 'on' : ''}`}>{ok && <Icon d={IC.check} size={12} stroke={3} />}</span>
                <span className={ok ? 'muted' : ''}>{t}</span>
              </li>
            ))}
          </ul>
          {cur.spot && cur.st !== 'done' ? (
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => {
                setSel(null);
                setAdding(true);
              }}
            >
              اضافه کردن جای مخفی
            </button>
          ) : cur.st === 'locked' ? (
            <button type="button" className="btn btn-dark btn-lg" onClick={() => setSel(3)}>
              برو سراغ «کاشف مخفی»
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-lg" onClick={openMap}>
              {cur.st === 'done' ? 'یه کشف دیگه' : 'بریم سراغ نقشه'}
            </button>
          )}
        </Sheet>
      )}

      {adding && createPortal(<AddSpot onClose={() => setAdding(false)} />, document.querySelector('.phone') || document.body)}
    </div>
  );
}

/** Suggest a lesser-known spot: pick it on the map, describe it, send it for admin review. */
function AddSpot({ onClose }) {
  const s = useApp();
  const campus = campusOf(s);
  const [step, setStep] = useState('map');
  const [pos, setPos] = useState(null);
  const mapApi = useRef(null);
  const [name, setName] = useState('');
  const [cat, setCat] = useState('cafe');
  const [phone, setPhone] = useState('');
  const [desc, setDesc] = useState('');
  const [free, setFree] = useState(false);
  const [toast, showToast] = useToast();
  const ok = name.trim().length >= 2;

  return (
    <section className="addspot" role="dialog" aria-modal="true" aria-label="اضافه کردن جای مخفی">
      <div className="addspot-top">
        <button type="button" className="icon-btn glass sq" onClick={step === 'form' ? () => setStep('map') : onClose} aria-label={step === 'form' ? 'برگشت به نقشه' : 'بستن'}>
          <Icon d={step === 'form' ? IC.back : IC.close} size={19} stroke={2} />
        </button>
        <span className="addspot-steps" aria-label={step === 'map' ? 'مرحلهٔ ۱ از ۲' : 'مرحلهٔ ۲ از ۲'}>
          <i className="on" />
          <i className={step !== 'map' ? 'on' : ''} />
        </span>
      </div>

      {step === 'map' && (
        <>
          <div className="addspot-map">
            <VeloMap ref={mapApi} places={[]} campus={{ ...campus, short: 'دانشگاه' }} pickMode themeKey={`${s.theme}-${s.palette}`} />
            <span className="pick-pin" aria-hidden="true">
              <Icon d={IC.pin} size={40} stroke={1.6} />
            </span>
          </div>
          <div className="addspot-panel glass sq">
            <b>نقشه رو بکش تا پین روی اون جای مخفی بشینه</b>
            <small>با دو انگشت زوم کن تا دقیق‌تر بشه.</small>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => {
                setPos(mapApi.current?.center() || campus);
                setStep('form');
              }}
            >
              تأیید مکان
            </button>
          </div>
        </>
      )}

      {step === 'form' && (
        <form
          className="addspot-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!ok) return;
            actions.addSpot({ name: name.trim(), cat, phone: phone.trim(), desc: desc.trim(), free, ...pos });
            setStep('done');
          }}
        >
          <h2>این جا رو معرفی کن</h2>
          <p className="muted">
            مکان انتخاب شد <bdi dir="ltr">({pos && `${fa(pos.lat.toFixed(4))}، ${fa(pos.lng.toFixed(4))}`})</bdi>
            <button type="button" className="link-btn" onClick={() => setStep('map')}>
              تغییر
            </button>
          </p>
          <label className="field">
            <span>اسم مکان *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً کافهٔ کوچیک پشت بازار" required />
          </label>
          <div className="field">
            <span>دسته</span>
            <div className="chips wrap">
              {CATS.map((c) => (
                <button key={c.id} type="button" aria-pressed={cat === c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>
                  <Icon d={IC.cat[c.id]} size={14} stroke={2} /> {c.label}
                </button>
              ))}
            </div>
          </div>
          <label className="field">
            <span>شمارهٔ تماس (اختیاری)</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" dir="ltr" placeholder="011 xxxx xxxx" />
          </label>
          <label className="field">
            <span>توضیحات بیشتر (اختیاری)</span>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} placeholder="چی‌ش خاصه؟ چه ساعتی بریم؟ چطور پیداش کنیم؟" />
          </label>
          <div className="field-row">
            <span>ورودش رایگانه</span>
            <Switch on={free} onChange={setFree} label="ورود رایگان" />
          </div>
          <p className="fine">پیشنهادت قبل از نمایش روی نقشه توسط ادمین بررسی می‌شه.</p>
          <button type="submit" className="btn btn-primary btn-lg" disabled={!ok} onClick={() => !ok && showToast('اسم مکان رو بنویس')}>
            ارسال برای تأیید
          </button>
        </form>
      )}

      {step === 'done' && (
        <div className="addspot-done">
          <span className="done-mark">
            <Confetti n={18} dist={140} />
            <Icon d={IC.check} size={40} stroke={2.6} />
          </span>
          <h2>ممنون! فرستاده شد</h2>
          <p>«{name}» در انتظار تأیید ادمینه. وضعیتش رو توی «پیشنهادهای من» می‌بینی.</p>
          <span className="status st-pending">در انتظار تأیید ادمین</span>
          <button type="button" className="btn btn-primary btn-lg" onClick={onClose}>
            باشه
          </button>
        </div>
      )}
      {toast}
    </section>
  );
}
