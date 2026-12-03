'use client';
import { useMemo, useState } from 'react';
import { CATS, CAT_LABEL, DISCOVER_SORTS, PLACES, PRICE_LABEL, distance, fa, walkMinutes } from '@/lib/data';
import { actions, campusOf, useApp } from '@/lib/store';
import { CatTile, IC, Icon } from '../ui';

function metric(sort, p) {
  switch (sort) {
    case 'busy':
    case 'quiet':
      return `شلوغی ${fa(p.busy)}٪`;
    case 'top':
      return `${fa(p.rating)} از ۵`;
    case 'near':
      return p.meters < 1000 ? `${fa(Math.round(p.meters / 10) * 10)} متر` : `${fa((p.meters / 1000).toFixed(1))} کیلومتر`;
    case 'cheap':
    case 'pricey':
      return PRICE_LABEL[p.price];
    case 'new':
      return p.isNew ? 'تازه' : `${fa(p.rating)} از ۵`;
    default:
      return '';
  }
}

/** Discover: places grouped by what matters right now — cheapest, busiest, top rated… */
export default function Discover({ openPlace }) {
  const s = useApp();
  const [sort, setSort] = useState('cheap');
  const [cat, setCat] = useState('all');
  const campus = campusOf(s);
  const cur = DISCOVER_SORTS.find((x) => x.id === sort);

  const list = useMemo(() => {
    let l = PLACES.map((p) => {
      const m = distance(campus, p);
      return { ...p, meters: m, walk: walkMinutes(m) };
    }).filter((p) => cat === 'all' || p.cat === cat);
    if (cur.filter) {
      const f = l.filter(cur.filter);
      if (f.length) l = [...f, ...l.filter((p) => !cur.filter(p))];
    }
    return [...l].sort(cur.sort || ((a, b) => a.meters - b.meters));
  }, [sort, cat, campus.lng, campus.lat]); // eslint-disable-line react-hooks/exhaustive-deps

  const top = list.slice(0, 3);
  const rest = list.slice(3);

  return (
    <div className="page discover">
      <header className="page-head">
        <h1>کشف</h1>
        <p>{fa(PLACES.length)} جای نمونه اطراف {campus.name}</p>
      </header>

      <div className="sort-strip" role="tablist" aria-label="مرتب‌سازی">
        {DISCOVER_SORTS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={sort === x.id} className={`sort-card sq ${sort === x.id ? 'on' : ''}`} onClick={() => setSort(x.id)}>
            <b>{x.label}</b>
            <small>{x.hint}</small>
          </button>
        ))}
      </div>

      <div className="cats inline" aria-label="نوع مکان">
        {[{ id: 'all', label: 'همه' }, ...CATS].map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} className={`cat-chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      <section key={sort + cat} className="disc-top" aria-label={`سه‌تای اول ${cur.label}`}>
        {top.map((p, i) => (
          <button key={p.id} type="button" className={`disc-feature sq cat-bg-${p.cat}`} style={{ animationDelay: `${i * 0.06}s` }} onClick={() => openPlace(p.id)}>
            <span className="rank">{fa(i + 1)}</span>
            <CatTile cat={p.cat} size={46} />
            <b>{p.name}</b>
            <small>
              {CAT_LABEL[p.cat]} · {fa(p.walk)} دقیقه
            </small>
            <span className="metric">{metric(sort, p)}</span>
          </button>
        ))}
      </section>

      <ul className="disc-list sq" key={`l-${sort}-${cat}`}>
        {rest.map((p, i) => (
          <li key={p.id} style={{ animationDelay: `${0.1 + i * 0.03}s` }}>
            <button type="button" className="disc-row" onClick={() => openPlace(p.id)}>
              <CatTile cat={p.cat} size={46} />
              <span className="disc-txt">
                <b>{p.name}</b>
                <small>
                  {CAT_LABEL[p.cat]} · {fa(p.walk)} دقیقه پیاده · <Icon d={IC.star} size={11} stroke={0} fill="currentColor" className="gold" /> {fa(p.rating)}
                </small>
              </span>
              <span className="metric">{metric(sort, p)}</span>
            </button>
            <button
              type="button"
              className={`save-btn ${s.saved.includes(p.id) ? 'on' : ''}`}
              aria-pressed={s.saved.includes(p.id)}
              aria-label={`ذخیرهٔ ${p.name}`}
              onClick={() => actions.toggleSaved(p.id)}
            >
              <Icon d={IC.bookmark} size={17} stroke={2} fill={s.saved.includes(p.id) ? 'currentColor' : 'none'} />
            </button>
          </li>
        ))}
      </ul>
      <p className="demo-note center">همهٔ مکان‌ها، امتیازها و شلوغی‌ها نمونه‌اند.</p>
    </div>
  );
}
