'use client';
import { useState } from 'react';
import { CAT_LABEL, PALETTES, PLACES, UNIVERSITIES, fa, orgName } from '@/lib/data';
import { actions, useApp } from '@/lib/store';
import { Avatar, CatTile, IC, Icon, Seg, Switch } from '../ui';

/** Profile: summary, saved / badges / recent, and settings (palette, dark mode, accent…). */
export default function Profile({ openPlace }) {
  const s = useApp();
  const [tab, setTab] = useState('saved');
  const [uniOpen, setUniOpen] = useState(false);
  const uni = UNIVERSITIES.find((u) => u.id === s.user?.uni) || UNIVERSITIES[0];
  const saved = PLACES.filter((p) => s.saved.includes(p.id));
  const recent = ['baloot', 'shahr', 'pixel'].map((id) => PLACES.find((p) => p.id === id));

  return (
    <div className="page profile">
      <header className="page-head row">
        <h1>پروفایل</h1>
        <span className="pill pill-dashed">دادهٔ نمونه</span>
      </header>

      <section className="me-card sq">
        <div className="me-top">
          <Avatar name={s.user?.first} size={68} ring />
          <div>
            <b>{s.user ? `${s.user.first} ${s.user.last}` : 'مهمان'}</b>
            <small>{orgName(s.user)}</small>
            <span className="pill pill-sec">کاشف شهر</span>
          </div>
        </div>
        <div className="me-pts">
          <b>{fa(240)}</b>
          <small>۱۶۰ امتیاز تا «شهرشناس»</small>
        </div>
        <span className="meter">
          <i style={{ width: '60%' }} />
        </span>
        <div className="me-stats">
          {[
            [saved.length, 'ذخیره'],
            [2, 'مأموریت'],
            [s.spots.length, 'جای مخفی'],
          ].map(([n, l]) => (
            <div key={l} className="sq">
              <b>{fa(n)}</b>
              <small>{l}</small>
            </div>
          ))}
        </div>
      </section>

      <Seg
        label="بخش‌های پروفایل"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'saved', label: 'ذخیره‌ها' },
          { id: 'badges', label: 'نشان‌ها' },
          { id: 'recent', label: 'اخیر' },
        ]}
      />
      <div className="tab-body" key={tab}>
        {tab === 'badges' ? (
          <div className="badge-grid">
            {[
              ['اولین کشف', IC.pin, true],
              ['شهرگرد کوچولو', IC.map, true],
              ['رفیق کافه', IC.cat.cafe, true],
              ['کاشف مخفی', IC.eye, s.spots.length > 0],
            ].map(([l, ic, got]) => (
              <div key={l} className={`badge-card sq ${got ? '' : 'locked'}`}>
                <span className="reward-ico">
                  <Icon d={ic} size={26} stroke={1.7} />
                </span>
                <b>{l}</b>
                <small>{got ? 'گرفته‌شده' : 'هنوز قفله'}</small>
              </div>
            ))}
          </div>
        ) : (
          <ul className="rows sq">
            {(tab === 'saved' ? saved : recent).map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => openPlace(p.id)}>
                  <CatTile cat={p.cat} size={42} />
                  <span>
                    <b>{p.name}</b>
                    <small>{CAT_LABEL[p.cat]}</small>
                  </span>
                  <Icon d={IC.chevL} size={15} stroke={2.2} className="muted" />
                </button>
              </li>
            ))}
            {tab === 'saved' && !saved.length && <li className="empty-note">هنوز جایی ذخیره نکردی.</li>}
          </ul>
        )}
      </div>

      <h3 className="section-title">ظاهر برنامه</h3>
      <section className="settings sq">
        <div className="set-row">
          <span className="set-ico">
            <Icon d={s.theme === 'dark' ? IC.moon : IC.sun} size={18} stroke={2} />
          </span>
          <span className="set-txt">حالت تیره</span>
          <Switch on={s.theme === 'dark'} onChange={(on) => actions.setTheme(on ? 'dark' : 'light')} label="حالت تیره" />
        </div>
        <div className="set-col">
          <span className="set-head">
            <span className="set-ico">
              <Icon d={IC.palette} size={18} stroke={2} />
            </span>
            پالت رنگ
            <small>امتحان کن ببین کدوم بهش میاد</small>
          </span>
          <div className="palettes" role="radiogroup" aria-label="پالت رنگ">
            {PALETTES.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={s.palette === p.id} className={`palette sq ${s.palette === p.id ? 'on' : ''}`} onClick={() => actions.setPalette(p.id)}>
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
        </div>
        <div className="set-col">
          <span className="set-head">
            <span className="set-ico">
              <Icon d={IC.sparkle} size={18} stroke={0} fill="currentColor" />
            </span>
            رنگ غالب
            <small>از جنسیتی که موقع ثبت‌نام انتخاب کردی</small>
          </span>
          <Seg
            label="رنگ غالب"
            value={s.accent}
            onChange={(a) => actions.setAccent(a)}
            items={[
              { id: 'blue', label: 'آبی' },
              { id: 'pink', label: 'صورتی' },
            ]}
          />
        </div>
      </section>

      <h3 className="section-title">حساب</h3>
      <section className="settings sq">
        <button type="button" className="set-row" onClick={() => setUniOpen((o) => !o)} aria-expanded={uniOpen}>
          <span className="set-ico">
            <Icon d={IC.campus} size={18} stroke={2} />
          </span>
          <span className="set-txt">دانشگاه</span>
          <span className="set-val">{uni.name}</span>
          <Icon d={IC.chevDown} size={15} stroke={2.2} className={`muted rot ${uniOpen ? 'on' : ''}`} />
        </button>
        {uniOpen && (
          <div className="uni-pick">
            {UNIVERSITIES.map((u) => (
              <button
                key={u.id}
                type="button"
                className={`chip ${u.id === uni.id ? 'on' : ''}`}
                aria-pressed={u.id === uni.id}
                onClick={() => {
                  actions.setUni(u.id);
                  setUniOpen(false);
                }}
              >
                {u.name}
              </button>
            ))}
          </div>
        )}
        <div className="set-row">
          <span className="set-ico">
            <Icon d={IC.bell} size={18} stroke={2} />
          </span>
          <span className="set-txt">اعلان غافلگیری روزانه</span>
          <Switch on={s.notif} onChange={actions.setNotif} label="اعلان غافلگیری روزانه" />
        </div>
        <div className="set-row">
          <span className="set-ico">
            <Icon d={IC.phone} size={18} stroke={2} />
          </span>
          <span className="set-txt">شمارهٔ موبایل</span>
          <span className="set-val" dir="ltr">
            {s.user?.phone ? fa(`${s.user.phone.slice(0, 4)} ••• ${s.user.phone.slice(-4)}`) : '—'}
          </span>
        </div>
        <button type="button" className="set-row danger" onClick={actions.signOut}>
          <span className="set-ico">
            <Icon d={IC.logout} size={18} stroke={2} />
          </span>
          <span className="set-txt">خروج از حساب</span>
        </button>
      </section>
      <p className="fine center">
        <a href="/systemDesign">سیستم دیزاین</a> · نسخهٔ نمایشی ۰٫۴
        <br />
        نقشه: <span dir="ltr">© OpenStreetMap contributors · OpenMapTiles · OpenFreeMap</span>
      </p>
    </div>
  );
}
