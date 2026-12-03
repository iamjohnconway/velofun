'use client';
import { useEffect, useState } from 'react';
import { CAT_LABEL, PLACES, PRICE_LABEL, STATUS_LABEL, distance, fa, walkMinutes } from '@/lib/data';
import { actions, campusOf, useApp } from '@/lib/store';
import Model3D from '../map/Model3D';
import { IC, Icon, Pill, Seg, useToast } from '../ui';

const REVIEWS = [
  ['سارا · مهندسی کامپیوتر', 'بین دو کلاس بهترین گزینه‌ست؛ فقط ظهرها زود برو.'],
  ['علی · ریاضی', 'قیمتش با جیب دانشجو جوره و برخوردشون خوبه.'],
  ['نگار · پزشکی', 'برای قرار با دوستام همیشه همین‌جا رو انتخاب می‌کنم.'],
];

/** Full details of one place; opens over the current screen. */
export default function PlaceDetail({ id, onClose, showOnMap }) {
  const s = useApp();
  const p = PLACES.find((x) => x.id === id);
  const [tab, setTab] = useState('about');
  const [toast, showToast] = useToast();
  const campus = campusOf(s);

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onClose]);

  if (!p) return null;
  const m = distance(campus, p);
  const walk = walkMinutes(m);
  const saved = s.saved.includes(p.id);

  return (
    <section className="detail" role="dialog" aria-modal="true" aria-label={p.name}>
      <div className="detail-scroll">
        <div className={`detail-hero cat-bg-${p.cat}`}>
          <span className="hero-blob" aria-hidden="true" />
          <Model3D kind={p.cat} size={210} className="hero-model" />
          <span className="hero-tag">تصویر سه‌بعدی نمادین</span>
        </div>
        <div className="detail-body">
          <div className="chips">
            <Pill tone="warm">{CAT_LABEL[p.cat]}</Pill>
            {p.isNew && <Pill tone="ac">تازه</Pill>}
            <Pill tone={p.status === 'partner' ? 'ac' : p.status === 'unclaimed' ? 'dashed' : 'sec'} icon={p.status === 'verified' ? IC.check : undefined}>
              {STATUS_LABEL[p.status]}
            </Pill>
          </div>
          <h1>{p.name}</h1>
          <p className="muted">بابل · نشانی دقیق [نمونه]</p>

          <div className="facts">
            <div className="fact sq">
              <b>{fa(walk)} دقیقه</b>
              <small>پیاده از دانشگاه</small>
            </div>
            <div className="fact sq">
              <b>{PRICE_LABEL[p.price]}</b>
              <small>قیمت</small>
            </div>
            <div className="fact sq">
              <b>
                <Icon d={IC.star} size={14} stroke={0} fill="currentColor" className="gold" /> {fa(p.rating)}
              </b>
              <small>{fa(p.reviews)} نظر</small>
            </div>
          </div>

          <div className="busy-card sq">
            <div>
              <b>شلوغی الان</b>
              <small>{p.busy > 70 ? 'شلوغه؛ شاید منتظر میز بمونی' : p.busy > 40 ? 'معمولی' : 'خلوت و آروم'}</small>
            </div>
            <div className="busy-bars" aria-label={`شلوغی ${fa(p.busy)} درصد`}>
              {[30, 45, 60, 80, 95, 70, 50, 35].map((h, i) => (
                <i key={i} style={{ height: `${Math.round((h * (0.6 + p.busy / 250)))}%` }} className={i === 3 ? 'now' : ''} />
              ))}
            </div>
          </div>

          <p className="lead">{p.desc}</p>

          <Seg
            label="بخش‌ها"
            value={tab}
            onChange={setTab}
            items={[
              { id: 'about', label: 'درباره' },
              { id: 'hours', label: 'ساعت کاری' },
              { id: 'reviews', label: 'نظرها' },
            ]}
          />
          <div className="tab-body" key={tab}>
            {tab === 'about' && (
              <>
                <div className="chips wrap">
                  {(p.amen || []).map((a) => (
                    <span key={a} className="chip static">{a}</span>
                  ))}
                </div>
                <div className="fit-card sq">
                  <b>مناسب برای</b>
                  <span>
                    {[p.tags.includes('study') && 'درس خوندن', p.tags.includes('group') && 'جمع دوستانه', p.tags.includes('date') && 'قرار دونفره', p.tags.includes('solo') && 'تنهایی', p.tags.includes('night') && 'شب‌گردی']
                      .filter(Boolean)
                      .join('، ') || 'یه وقت آزاد کوتاه'}
                  </span>
                </div>
              </>
            )}
            {tab === 'hours' && (
              <ul className="rows sq">
                <li>
                  <span>شنبه تا چهارشنبه</span>
                  <b>{p.hours}</b>
                </li>
                <li>
                  <span>پنجشنبه</span>
                  <b>{p.hours}</b>
                </li>
                <li>
                  <span>جمعه</span>
                  <b>{p.hours === 'همیشه باز' ? p.hours : 'ساعت محدودتر [نمونه]'}</b>
                </li>
              </ul>
            )}
            {tab === 'reviews' && (
              <div className="reviews">
                {REVIEWS.map(([who, txt]) => (
                  <div key={who} className="review sq">
                    <b>{who}</b>
                    <p>{txt}</p>
                  </div>
                ))}
                <p className="demo-note">نظرها نمونه‌اند.</p>
              </div>
            )}
          </div>

          <div className="trust sq">
            <b>این اطلاعات چقدر مطمئنه؟</b>
            <p>
              {p.status === 'unclaimed'
                ? 'این اطلاعات از منابع عمومی جمع شده و هنوز صاحب کسب‌وکار تأییدش نکرده.'
                : p.status === 'partner'
                  ? 'همکار رسمی ولوفانه. همکاری تجاری روی ترتیب نمایش روی نقشه اثری نداره.'
                  : p.status === 'verified'
                    ? 'مالک هویتش رو تأیید کرده. این به معنی همکاری تجاری نیست.'
                    : 'اطلاعات عمومی شهری؛ ورود معمولاً رایگانه.'}
            </p>
            <button type="button" className="btn btn-soft btn-sm">گزارش اطلاعات نادرست</button>
          </div>
          <button type="button" className="btn btn-ghost wide" onClick={() => showOnMap(p.id)}>
            <Icon d={IC.map} size={17} stroke={2} /> نمایش روی نقشه
          </button>
        </div>
      </div>

      <div className="detail-top">
        <button type="button" className="icon-btn glass sq" onClick={onClose} aria-label="برگشت">
          <Icon d={IC.back} size={20} stroke={2} />
        </button>
        <div className="detail-top-r">
          <button
            type="button"
            className={`icon-btn glass sq ${saved ? 'on' : ''}`}
            aria-pressed={saved}
            aria-label="ذخیرهٔ مکان"
            onClick={() => {
              actions.toggleSaved(p.id);
              showToast(saved ? 'از ذخیره‌ها برداشته شد' : 'ذخیره شد');
            }}
          >
            <Icon d={IC.bookmark} size={19} stroke={2} fill={saved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className="icon-btn glass sq"
            aria-label="اشتراک‌گذاری"
            onClick={async () => {
              try {
                if (navigator.share) await navigator.share({ title: p.name, text: `${p.name} — ولوفان` });
                else showToast('لینک اشتراک در نسخهٔ نهایی');
              } catch {
                /* cancelled */
              }
            }}
          >
            <Icon d={IC.share} size={19} stroke={2} />
          </button>
        </div>
      </div>

      <button type="button" className="dir-pill" onClick={() => showOnMap(p.id, { route: true })}>
        <span className="dir-ico">
          <Icon d={IC.walk} size={18} stroke={2} />
        </span>
        <span>
          <small>مسیریابی</small>
          <b>{fa(walk)} دقیقه پیاده</b>
        </span>
        <Icon d={IC.chevL} size={16} stroke={2.4} />
      </button>
      {toast}
    </section>
  );
}
