'use client';
import { useEffect, useRef, useState } from 'react';
import { CAT_LABEL, INTERESTS, NOTIFICATIONS, PLACES, UNIVERSITIES } from '@/lib/data';
import { actions, useApp } from '@/lib/store';
import { Avatar, CatTile, IC, Icon, Seg } from './ui';

const TABS = [
  { id: 'home', label: 'خانه', icon: IC.home },
  { id: 'discover', label: 'کشف', icon: IC.compass },
  { id: 'surprise', label: 'غافلگیری', icon: IC.gift },
  { id: 'adventure', label: 'ماجراجویی', icon: IC.flag },
];

const STATUSES = [
  { label: 'آزادم، بریم بیرون', color: '#6FA57E' },
  { label: 'سر کلاسم', color: '#E3B768' },
  { label: 'دارم درس می‌خونم', color: '#658EAE' },
  { label: 'دنبال همراهم', color: '#9C8FC4' },
];

/** "Your status" row: tap to open, then tap or drag across the options and let go. */
function StatusPicker({ value, onChange }) {
  const [menu, setMenu] = useState(false);
  const [hover, setHover] = useState(-1);
  const drag = useRef(false);
  const cur = STATUSES[value] || STATUSES[0];
  const at = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(STATUSES.length - 1, Math.floor((e.clientY - r.top - 4) / 44)));
  };
  const choose = (i) => {
    onChange(i);
    setHover(-1);
    setTimeout(() => setMenu(false), 160);
  };
  return (
    <div className="dstatus">
      <button type="button" className="status-btn" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
        <span className="status-dot" style={{ '--c': cur.color }} aria-hidden="true" />
        <span className="status-txt">
          <small>وضعیتت</small>
          <b>{cur.label}</b>
        </span>
        <Icon d="M6 9l6 6 6-6" size={16} stroke={2.2} className="status-chev" />
      </button>
      <div className={`status-fold ${menu ? 'open' : ''}`}>
        <div>
          <div
            className="status-menu"
            role="listbox"
            aria-label="وضعیتت"
            onPointerDown={(e) => {
              drag.current = true;
              setHover(at(e));
            }}
            onPointerMove={(e) => drag.current && setHover(at(e))}
            onPointerUp={(e) => {
              if (!drag.current) return;
              drag.current = false;
              choose(at(e));
            }}
            onPointerLeave={() => {
              drag.current = false;
              setHover(-1);
            }}
          >
            {STATUSES.map((st, i) => (
              <button
                key={st.label}
                type="button"
                role="option"
                aria-selected={value === i}
                tabIndex={menu ? 0 : -1}
                className={`status-opt ${hover === i ? 'hover' : ''} ${value === i ? 'on' : ''}`}
                onKeyDown={(e) => e.key === 'Enter' && choose(i)}
              >
                <span className="status-dot sm" style={{ '--c': st.color }} aria-hidden="true" />
                <span>{st.label}</span>
                <Icon d="M5 12l5 5 9-10" size={16} stroke={2.6} className="status-check" />
              </button>
            ))}
          </div>
          <small className="status-hint">روی گزینه‌ها بکش و رها کن</small>
        </div>
      </div>
    </div>
  );
}

/**
 * Floating liquid-glass dock. The active tab grows into a pill with its label;
 * the avatar expands the dock into a card with saved places, notifications and
 * "my taste" (interests).
 */
export default function Dock({ active, onNav, openPlace, hidden }) {
  const s = useApp();
  const [open, setOpen] = useState(false);
  const [pane, setPane] = useState('saved');
  const uni = UNIVERSITIES.find((u) => u.id === s.user?.uni) || UNIVERSITIES[0];
  const saved = PLACES.filter((p) => s.saved.includes(p.id));

  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [open]);

  return (
    <>
      {open && <div className="dock-scrim" onClick={() => setOpen(false)} aria-hidden="true" />}
      <nav className={`dock glass ${open ? 'is-open' : ''} ${hidden ? 'is-hidden' : ''}`} aria-label="منوی اصلی">
        {open && (
          <div className="dock-card" role="dialog" aria-label="منوی پروفایل">
            <div className="dock-me">
              <Avatar name={s.user?.first} size={48} />
              <div className="dock-me-txt">
                <b>{s.user ? `${s.user.first} ${s.user.last}` : 'مهمان'}</b>
                <small>{uni.name} · ۲۴۰ امتیاز</small>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => {
                  setOpen(false);
                  onNav('profile');
                }}
              >
                پروفایل
              </button>
            </div>
            <StatusPicker value={s.status ?? 0} onChange={actions.setStatus} />
            <Seg
              small
              label="بخش‌های کارت"
              value={pane}
              onChange={setPane}
              items={[
                { id: 'saved', label: 'ذخیره‌ها' },
                { id: 'notif', label: 'اعلان‌ها' },
                { id: 'taste', label: 'علایق من' },
              ]}
            />
            <div className="dock-pane" key={pane}>
              {pane === 'saved' &&
                (saved.length ? (
                  <ul className="mini-list">
                    {saved.slice(0, 4).map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            openPlace(p.id);
                          }}
                        >
                          <CatTile cat={p.cat} size={36} />
                          <span>
                            <b>{p.name}</b>
                            <small>{CAT_LABEL[p.cat]}</small>
                          </span>
                          <Icon d={IC.chevL} size={15} stroke={2.2} className="muted" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-note">هنوز جایی ذخیره نکردی. روی نشانک هر مکان بزن.</p>
                ))}
              {pane === 'notif' && (
                <ul className="mini-list">
                  {NOTIFICATIONS.map((n) => {
                    const isNew = n.unread && !s.readNotifs.includes(n.id);
                    return (
                      <li key={n.id}>
                        <button type="button" onClick={() => actions.readNotif(n.id)} className={isNew ? 'is-new' : ''}>
                          <span className="notif-dot" aria-label={isNew ? 'خوانده نشده' : undefined} />
                          <span>
                            <b>{n.title}</b>
                            <small>
                              {n.body} · {n.time}
                            </small>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              {pane === 'taste' && (
                <>
                  <p className="pane-hint">چیزهایی که دوست داری؛ پیشنهادها و غافلگیری‌ها بر اساسش انتخاب می‌شن.</p>
                  <div className="chips wrap">
                    {INTERESTS.map((i) => (
                      <button key={i} type="button" aria-pressed={s.interests.includes(i)} className={`chip ${s.interests.includes(i) ? 'on' : ''}`} onClick={() => actions.toggleInterest(i)}>
                        {s.interests.includes(i) && <Icon d={IC.check} size={13} stroke={3} />}
                        {i}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        <div className="dock-row">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`dock-tab ${active === t.id ? 'on' : ''}`}
              aria-current={active === t.id ? 'page' : undefined}
              aria-label={t.label}
              onClick={() => {
                setOpen(false);
                onNav(t.id);
              }}
            >
              <Icon d={t.icon} size={22} stroke={active === t.id ? 2 : 1.75} />
              <span className="dock-label">{t.label}</span>
            </button>
          ))}
          <button type="button" className={`dock-me-btn ${open ? 'on' : ''} ${active === 'profile' ? 'cur' : ''}`} aria-label="منوی پروفایل" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <Avatar name={s.user?.first} size={42} />
          </button>
        </div>
      </nav>
    </>
  );
}
