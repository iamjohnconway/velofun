'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AI_PACKS, CAT_LABEL, PLACES, PRICE_LABEL, WHY, distance, fa, scorePlace, walkMinutes } from '@/lib/data';
import { CatTile, IC, Icon } from '../ui';

/** Icon-only assistant button that feels alive (ring, breath, waves, orbiting dot). */
export function AiButton({ onClick }) {
  return (
    <button type="button" className="ai-btn" onClick={onClick} aria-label="دستیار هوشمند ولوفان">
      <span className="ai-glow" aria-hidden="true" />
      <span className="ai-wave" aria-hidden="true" />
      <span className="ai-wave w2" aria-hidden="true" />
      <span className="ai-ring" aria-hidden="true" />
      <span className="ai-face" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id="aiG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--ac)" />
              <stop offset="1" stopColor="#B48CF0" />
            </linearGradient>
          </defs>
          <path d={IC.sparkle} fill="url(#aiG)" />
        </svg>
      </span>
      <span className="ai-orbit" aria-hidden="true">
        <i />
      </span>
    </button>
  );
}

let lastPack = -1;
function pickPack() {
  let i = Math.floor(Math.random() * AI_PACKS.length);
  if (i === lastPack) i = (i + 1) % AI_PACKS.length;
  lastPack = i;
  return AI_PACKS[i];
}

/**
 * Centred assistant: a different question pack (with a different, playful tone)
 * every time it opens; five quick questions, then a pick with reasons.
 */
export default function AiDialog({ campus, onClose, onShow }) {
  const pack = useMemo(pickPack, []);
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState({});
  const [alt, setAlt] = useState(0);
  const [thinking, setThinking] = useState(false);
  const bodyRef = useRef(null);
  // keep the newest question in view
  useEffect(() => {
    const el = bodyRef.current;
    if (el) requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }));
  }, [step, thinking]);
  const timer = useRef();
  const qs = pack.q;
  const done = step >= qs.length;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onClose]);

  const think = (ms) => {
    setThinking(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setThinking(false), ms);
  };

  const answer = (k, v) => {
    const next = { ...ans, [k]: v };
    setAns(next);
    setStep((x) => x + 1);
    if (step + 1 >= qs.length) think(1200);
  };

  const ranked = useMemo(() => {
    if (!done) return [];
    return PLACES.map((p) => {
      const m = distance(campus, p);
      const r = scorePlace(p, ans, m);
      return { ...r, m };
    })
      .filter((x) => x.sc > -50)
      .sort((a, b) => b.sc - a.sc);
  }, [done, ans, campus]);
  const best = ranked.length ? ranked[alt % ranked.length] : null;
  const labelOf = (q) => q.o.find((o) => o[0] === ans[q.k])?.[1] || '';

  return (
    <div className="ai-layer" role="dialog" aria-modal="true" aria-label="دستیار ولوفان">
      <div className="ai-scrim" onClick={onClose} />
      <div className="ai-card sq">
        <header className="ai-head">
          <span className="ai-mini" aria-hidden="true">
            <Icon d={IC.sparkle} size={17} stroke={0} fill="currentColor" />
          </span>
          <div className="ai-head-txt">
            <b>
              دستیار ولوفان <span className="beta">آزمایشی</span>
            </b>
            <small>{pack.title}</small>
            <span className="ai-steps" aria-label={`${fa(Math.min(step, qs.length))} از ${fa(qs.length)} سؤال`}>
              {qs.map((_, i) => (
                <i key={i} className={i < step ? 'done' : i === step ? 'cur' : ''} />
              ))}
            </span>
          </div>
          <button type="button" className="icon-btn sq" onClick={onClose} aria-label="بستن">
            <Icon d={IC.close} size={16} stroke={2.4} />
          </button>
        </header>

        <div className="ai-body" ref={bodyRef}>
          {step === 0 && <p className="bubble">{pack.hello}</p>}
          {step > 0 && !done && (
            <>
              <div className="ai-answers" aria-label="جواب‌هات">
                {qs.slice(0, step - 1).map((q) => (
                  <span key={q.k} className="chip static">{labelOf(q)}</span>
                ))}
              </div>
              <p className="bubble">{qs[step - 1].q}</p>
              <p className="bubble me">{labelOf(qs[step - 1])}</p>
            </>
          )}
          {!done && (
            <div key={step} className="ai-q">
              <p className="bubble strong">{qs[step].q}</p>
              <div className="ai-opts">
                {qs[step].o.map(([v, label], i) => (
                  <button key={v} type="button" className="opt sq" style={{ animationDelay: `${0.12 + i * 0.06}s` }} onClick={() => answer(qs[step].k, v)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {done && (
            <>
              <div className="ai-answers" aria-label="جواب‌هات">
                {qs.map((q) => (
                  <span key={q.k} className="chip static">{labelOf(q)}</span>
                ))}
              </div>
              {thinking ? (
                <p className="ai-thinking" role="status">
                  <i />
                  <i />
                  <i /> دارم نقشه رو زیرورو می‌کنم…
                </p>
              ) : best ? (
                <div className="ai-result sq" key={alt}>
                  <small className="eyebrow">
                    <Icon d={IC.sparkle} size={13} stroke={0} fill="currentColor" /> پیشنهاد من برای الان
                  </small>
                  <div className="ai-place">
                    <CatTile cat={best.p.cat} size={52} />
                    <div>
                      <b>{best.p.name}</b>
                      <small>
                        {CAT_LABEL[best.p.cat]} · {fa(walkMinutes(best.m))} دقیقه پیاده · {PRICE_LABEL[best.p.price]}
                      </small>
                    </div>
                  </div>
                  <b className="why">چرا اینجا؟</b>
                  <ul className="why-list">
                    {best.r.map((k) => (
                      <li key={k}>
                        <Icon d={IC.check} size={14} stroke={2.8} />
                        {k === 'near' ? `نزدیکه، ${fa(walkMinutes(best.m))} دقیقه پیاده` : WHY[k]}
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="btn btn-primary" onClick={() => onShow(best.p.id)}>
                    نشونم بده روی نقشه
                  </button>
                  <div className="row-btns two">
                    <button
                      type="button"
                      className="btn btn-soft"
                      onClick={() => {
                        setAlt((a) => a + 1);
                        think(800);
                      }}
                    >
                      یه پیشنهاد دیگه
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setStep(0);
                        setAns({});
                        setAlt(0);
                      }}
                    >
                      از اول
                    </button>
                  </div>
                </div>
              ) : (
                <p className="bubble">با این جواب‌ها جایی پیدا نکردم؛ از اول امتحان کن.</p>
              )}
            </>
          )}
        </div>
        <p className="ai-foot">نسخهٔ آزمایشی؛ فعلاً با چند قانون ساده پیشنهاد می‌ده و داده‌ها نمونه‌اند.</p>
      </div>
    </div>
  );
}

