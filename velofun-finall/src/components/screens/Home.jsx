'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATS, CAT_LABEL, PLACES, PRICE_LABEL, STATUS_LABEL, UNIVERSITIES, distance, fa, walkMinutes } from '@/lib/data';
import { actions, campusOf, useApp } from '@/lib/store';
import { preloadRoads, route } from '@/lib/route';
import VeloMap from '../map/VeloMap';
import { CatTile, IC, Icon, Pill, Seg, Sheet, useToast } from '../ui';
import AiDialog, { AiButton } from './AiDialog';

const shortUni = (name) => name.replace(/^دانشگاه\s*/, '').replace('علوم پزشکی', 'علوم پزشکی').split(' ').slice(0, 2).join(' ');

/** Home: the real map of Babol with 3D icons, categories, the place sheet, filters and the assistant. */
export default function Home({ active, openPlace, focus }) {
  const s = useApp();
  const map = useRef(null);
  const [cat, setCat] = useState('all');
  const [sel, setSel] = useState(null);
  const [rt, setRt] = useState(null); // { place, loading, meters, err }
  const [q, setQ] = useState('');
  const [f, setF] = useState({ budget: null, open: false, near: false });
  const [filters, setFilters] = useState(false);
  const [ai, setAi] = useState(false);
  const [campusSheet, setCampusSheet] = useState(false);
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState(null);
  const [sheetBig, setSheetBig] = useState(false);
  const [toast, showToast] = useToast();
  const campus = campusOf(s);
  const campusPos = draft || campus;
  const camp = { ...campus, ...campusPos, short: shortUni(campus.name) };

  const list = useMemo(() => {
    const qq = q.trim();
    return PLACES.map((p) => {
      const m = distance(campusPos, p);
      return { ...p, meters: m, walk: walkMinutes(m) };
    }).filter((p) => {
      if (cat !== 'all' && p.cat !== cat) return false;
      if (qq && !p.name.includes(qq) && !(CAT_LABEL[p.cat] || '').includes(qq)) return false;
      if (f.budget !== null && p.price > f.budget) return false;
      if (f.near && p.meters > 1200) return false;
      return true;
    });
  }, [cat, q, f, campusPos.lng, campusPos.lat]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = list.find((p) => p.id === sel) || null;
  const nFilters = (f.budget !== null) + f.open + f.near;
  const themeKey = `${s.theme}-${s.palette}-${s.accent}`;

  useEffect(() => {
    preloadRoads().catch(() => {});
  }, []);

  const startRoute = async (p) => {
    setSel(null);
    setSheetBig(false);
    setRt({ place: p, loading: true });
    try {
      const r = await route(campusPos, p);
      if (!r) throw new Error('no route');
      setRt({ place: p, meters: r.meters });
      map.current?.showRoute(r.coords);
    } catch {
      setRt({ place: p, err: true });
    }
  };
  const endRoute = () => {
    setRt(null);
    map.current?.clearRoute();
  };

  useEffect(() => {
    if (!focus) return;
    const p = PLACES.find((x) => x.id === focus.id);
    if (!p) return;
    if (focus.route) {
      setCat('all');
      setTimeout(() => startRoute(p), 150);
      return;
    }
    setCat('all');
    setSel(p.id);
    setTimeout(() => map.current?.flyTo(p.lng, p.lat - 0.0012, 16), 120);
  }, [focus]);

  const select = (id) => {
    const p = PLACES.find((x) => x.id === id);
    if (rt) endRoute();
    setSel(id);
    setSheetBig(false);
    if (p) map.current?.flyTo(p.lng, p.lat - 0.0012);
  };

  return (
    <div className="home">
      <VeloMap
        ref={map}
        places={list}
        selectedId={sel}
        onSelect={select}
        campus={camp}
        editCampus={edit}
        onCampusChange={(pos) => setDraft(pos)}
        onCampusTap={() => !edit && setCampusSheet(true)}
        themeKey={themeKey}
      />

      {/* header */}
      <header className="home-head glass">
        <div className="home-row">
          <button type="button" className="uni-btn sq" onClick={() => setCampusSheet(true)} aria-label={`دانشگاه: ${campus.name}. ویرایش مکان دانشگاه`}>
            <span className="uni-ico sq">
              <Icon d={IC.campus} size={18} />
            </span>
            <span className="uni-txt">
              <small>اطراف</small>
              <b>{shortUni(campus.name)}</b>
            </span>
            <Icon d={IC.edit} size={14} stroke={2} className="uni-edit" />
          </button>
          <label className="search sq">
            <Icon d={IC.search} size={16} stroke={2} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="کافه، پارک، سینما…" aria-label="جستجو" />
            {q && (
              <button type="button" onClick={() => setQ('')} aria-label="پاک کردن جستجو">
                <Icon d={IC.close} size={14} stroke={2.4} />
              </button>
            )}
          </label>
          <button type="button" className="icon-btn sq solid" onClick={() => setFilters(true)} aria-label={`فیلترها${nFilters ? `، ${fa(nFilters)} فعال` : ''}`}>
            <Icon d={IC.sliders} size={19} stroke={2} />
            {nFilters > 0 && <span className="badge">{fa(nFilters)}</span>}
          </button>
        </div>
        <div className="cats" role="tablist" aria-label="دسته‌ها">
          {[{ id: 'all', label: 'همه' }, ...CATS].map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={`cat-chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>
              {c.id !== 'all' && <Icon d={IC.cat[c.id]} size={14} stroke={2} />}
              {c.label}
            </button>
          ))}
        </div>
      </header>

      {/* floating controls */}
      <div className={`map-ctrls ${cur || rt ? 'up' : ''} ${rt ? 'rt' : ''} ${cur && sheetBig ? 'hide' : ''}`}>
        <div className="ctrl-col glass sq">
          <button type="button" onClick={() => map.current?.zoomBy(1)} aria-label="بزرگ‌نمایی">
            <Icon d={IC.plus} size={18} stroke={2.2} />
          </button>
          <span className="ctrl-sep" />
          <button type="button" onClick={() => map.current?.zoomBy(-1)} aria-label="کوچک‌نمایی">
            <Icon d={IC.plusMinus} size={18} stroke={2.2} />
          </button>
        </div>
        <button type="button" className="icon-btn glass sq" onClick={() => map.current?.flyTo(campusPos.lng, campusPos.lat - 0.0025, 15)} aria-label="برگشت به دانشگاه">
          <Icon d={IC.locate} size={18} stroke={2} />
        </button>
      </div>
      <div className={`map-ctrls ai-side ${cur || rt ? 'up' : ''} ${rt ? 'rt' : ''} ${cur && sheetBig ? 'hide' : ''}`}>
        <AiButton onClick={() => setAi(true)} />
      </div>

      {/* empty result */}
      {list.length === 0 && (
        <div className="map-empty glass sq" role="status">
          <b>اینجا چیزی پیدا نشد</b>
          <span>فیلترها یا جستجو رو تغییر بده.</span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setF({ budget: null, open: false, near: false });
              setQ('');
              setCat('all');
            }}
          >
            پاک کردن فیلترها
          </button>
        </div>
      )}

      {/* edit campus mode */}
      {edit && (
        <div className="edit-bar glass sq" role="region" aria-label="جابه‌جایی پین دانشگاه">
          <b>پین دانشگاه رو روی نقشه بکش</b>
          <div className="edit-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (draft) actions.moveCampus(draft);
                setDraft(null);
                setEdit(false);
                showToast('مکان دانشگاه ذخیره شد');
              }}
            >
              تأیید
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => {
                setDraft(null);
                setEdit(false);
              }}
            >
              لغو
            </button>
          </div>
        </div>
      )}

      {/* active route */}
      {rt && (
        <div className="route-card glass sq" role="status" aria-live="polite">
          <div className="route-head">
            <CatTile cat={rt.place.cat} size={44} />
            <span className="route-txt">
              <small>مسیر از {campus.name}</small>
              <b>تا {rt.place.name}</b>
            </span>
            <button type="button" className="icon-btn sq" onClick={endRoute} aria-label="بستن مسیر">
              <Icon d={IC.close} size={18} stroke={2.2} />
            </button>
          </div>
          {rt.loading ? (
            <p className="route-wait">
              <span className="vf-spinner" /> در حال پیدا کردن مسیر…
            </p>
          ) : rt.err ? (
            <p className="route-wait">مسیر خیابانی پیدا نشد. یه مکان دیگه رو امتحان کن.</p>
          ) : (
            <div className="route-stats">
              <span>
                <b>{rt.meters >= 1000 ? `${fa((rt.meters / 1000).toFixed(1))} کیلومتر` : `${fa(Math.round(rt.meters / 10) * 10)} متر`}</b>
                <small>فاصله</small>
              </span>
              <span>
                <b>{fa(Math.max(1, Math.round(rt.meters / 75)))} دقیقه</b>
                <small>پیاده</small>
              </span>
              <span>
                <b>{fa(Math.max(1, Math.round(rt.meters / 230)))} دقیقه</b>
                <small>دوچرخه</small>
              </span>
            </div>
          )}
          <button type="button" className="btn btn-soft wide" onClick={endRoute}>
            پایان مسیر
          </button>
        </div>
      )}

      {/* selected place: drag to resize */}
      {cur && !edit && (
        <Sheet
          key={cur.id}
          stops={[188, 0.6]}
          start={0}
          bottom={92}
          onClose={() => {
            setSel(null);
            setSheetBig(false);
          }}
          onStop={(i) => setSheetBig(i > 0)}
          label={cur.name}
          className="place-sheet"
          header={
            <div className="ps-head">
              <CatTile cat={cur.cat} size={54} />
              <div className="ps-title">
                <b>{cur.name}</b>
                <small>
                  {CAT_LABEL[cur.cat]} · {fa(cur.walk)} دقیقه پیاده
                </small>
                <span className="ps-meta">
                  <span className="dot ok" /> {cur.hours} · {PRICE_LABEL[cur.price]} · <Icon d={IC.star} size={12} fill="currentColor" stroke={0} className="gold" /> {fa(cur.rating)}
                </span>
              </div>
              <button
                type="button"
                className={`icon-btn sq ${s.saved.includes(cur.id) ? 'on' : ''}`}
                aria-pressed={s.saved.includes(cur.id)}
                aria-label="ذخیرهٔ مکان"
                onClick={() => {
                  actions.toggleSaved(cur.id);
                  showToast(s.saved.includes(cur.id) ? 'از ذخیره‌ها برداشته شد' : 'ذخیره شد');
                }}
              >
                <Icon d={IC.bookmark} size={18} stroke={2} fill={s.saved.includes(cur.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
          }
        >
          <div className="ps-actions">
            <button type="button" className="btn btn-primary" onClick={() => openPlace(cur.id)}>
              جزئیات کامل
            </button>
            <button type="button" className="btn btn-soft" onClick={() => startRoute(cur)}>
              <Icon d={IC.route} size={17} stroke={2} /> مسیریابی
            </button>
          </div>
          <p className="ps-desc">{cur.desc}</p>
          <div className="chips wrap">
            {(cur.amen || []).map((a) => (
              <span key={a} className="chip static">{a}</span>
            ))}
          </div>
          <div className="ps-busy">
            <span>شلوغی الان</span>
            <span className="meter" aria-label={`${fa(cur.busy)} درصد`}>
              <i style={{ width: `${cur.busy}%` }} />
            </span>
            <b>{cur.busy > 70 ? 'شلوغ' : cur.busy > 40 ? 'معمولی' : 'خلوت'}</b>
          </div>
          <Pill tone={cur.status === 'partner' ? 'ac' : cur.status === 'unclaimed' ? 'dashed' : 'sec'}>{STATUS_LABEL[cur.status]}</Pill>
          <p className="demo-note">اطلاعات و مختصات نمونه‌اند.</p>
        </Sheet>
      )}

      {/* campus sheet */}
      {campusSheet && (
        <Sheet modal stops={[0.62]} onClose={() => setCampusSheet(false)} bottom={0} label="مکان دانشگاه" header={<h2 className="sheet-title">مکان دانشگاه</h2>}>
          <p className="sheet-sub">دانشگاهت رو عوض کن، یا اگه پین دقیق نیست، خودت جابه‌جاش کن.</p>
          <div className="choice-list">
            {UNIVERSITIES.map((u) => (
              <button
                key={u.id}
                type="button"
                role="radio"
                aria-checked={campus.id === u.id}
                className={`choice ${campus.id === u.id ? 'on' : ''}`}
                onClick={() => {
                  actions.setUni(u.id);
                  setCampusSheet(false);
                  setTimeout(() => map.current?.flyTo(u.lng, u.lat - 0.0025, 15), 80);
                }}
              >
                <span className="choice-ico sq">
                  <Icon d={IC.campus} size={20} />
                </span>
                <span className="choice-txt">
                  <b>{u.name}</b>
                  <small>{u.city}</small>
                </span>
                <span className="choice-check" aria-hidden="true">
                  <Icon d={IC.check} size={14} stroke={3} />
                </span>
              </button>
            ))}
          </div>
          <div className="row-btns">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setCampusSheet(false);
                setSel(null);
                setEdit(true);
                map.current?.flyTo(campus.lng, campus.lat - 0.001, 16.2);
              }}
            >
              <Icon d={IC.edit} size={16} stroke={2} /> جابه‌جایی پین روی نقشه
            </button>
            {campus.moved && (
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => {
                  actions.resetCampus();
                  setCampusSheet(false);
                }}
              >
                برگشت به مکان پیش‌فرض
              </button>
            )}
          </div>
        </Sheet>
      )}

      {/* filters */}
      {filters && (
        <Sheet modal stops={[0.6, 0.86]} onClose={() => setFilters(false)} label="فیلترها" header={<h2 className="sheet-title">فیلترها</h2>}>
          <div className="filter-group">
            <b>بودجه</b>
            <Seg
              label="بودجه"
              value={f.budget === null ? 'any' : String(f.budget)}
              onChange={(v) => setF({ ...f, budget: v === 'any' ? null : Number(v) })}
              items={[
                { id: 'any', label: 'مهم نیست' },
                { id: '0', label: 'رایگان' },
                { id: '1', label: 'اقتصادی' },
                { id: '2', label: 'متوسط' },
              ]}
            />
          </div>
          <div className="filter-group">
            <b>فاصله</b>
            <Seg
              label="فاصله"
              value={f.near ? 'near' : 'all'}
              onChange={(v) => setF({ ...f, near: v === 'near' })}
              items={[
                { id: 'all', label: 'همه جا' },
                { id: 'near', label: 'پیاده‌روی کوتاه (۱۵ دقیقه)' },
              ]}
            />
          </div>
          <div className="row-btns">
            <button type="button" className="btn btn-primary btn-lg" onClick={() => setFilters(false)}>
              نمایش {fa(list.length)} جا
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setF({ budget: null, open: false, near: false })}>
              پاک‌کردن
            </button>
          </div>
        </Sheet>
      )}

      {ai && (
        <AiDialog
          campus={campusPos}
          onClose={() => setAi(false)}
          onShow={(id) => {
            setAi(false);
            setCat('all');
            setF({ budget: null, open: false, near: false });
            setQ('');
            select(id);
          }}
        />
      )}
      {toast}
    </div>
  );
}
