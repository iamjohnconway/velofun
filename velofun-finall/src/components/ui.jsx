'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/* ---------------- icons (24 grid, 1.75 stroke) ---------------- */
export const IC = {
  home: 'M3.5 10.5 12 3.5l8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-4v-5.5h-6V21H5a1.5 1.5 0 0 1-1.5-1.5Z',
  compass: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM15.3 8.7l-2 4.6-4.6 2 2-4.6Z',
  gift: 'M4.5 11h15v8.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5ZM3.5 7h17v4h-17ZM12 7v14M12 7c-1-3-5-4-5-1.5S10 7 12 7Zm0 0c1-3 5-4 5-1.5S14 7 12 7Z',
  flag: 'M5.5 21V4M5.5 4.5c3-2 4.5 1.5 7.5 0s4-1 5.5 0V13c-1.5-1-2.5-1.5-5.5 0s-4.5-2-7.5 0',
  check: 'M5 12l5 5 9-10',
  close: 'M6 6l12 12M18 6 6 18',
  chevDown: 'M6 9l6 6 6-6',
  chevL: 'M15 6l-6 6 6 6',
  chevR: 'M9 6l6 6-6 6',
  back: 'M9 5l7 7-7 7',
  bookmark: 'M6.5 4h11a1 1 0 0 1 1 1v15.5L12 16l-6.5 4.5V5a1 1 0 0 1 1-1Z',
  share: 'M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5v6A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-6',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-3.5-3.5',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  locate: 'M20.5 3.5 3.5 10l7 3.5 3.5 7Z',
  campus: 'M2 9l10-5 10 5-10 5ZM6 11v5c2 2 10 2 12 0v-5',
  pin: 'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2ZM9 4v14M15 6v14',
  lock: 'M6.5 10.5h11a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1ZM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5',
  clock: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2',
  star: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8Z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.5v2M12 19.5v2M4.3 4.3l1.4 1.4M18.3 18.3l1.4 1.4M2.5 12h2M19.5 12h2M4.3 19.7l1.4-1.4M18.3 5.7l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
  sparkle: 'M11 2.5c.6 4 2.8 6.2 6.8 6.8-4 .6-6.2 2.8-6.8 6.8-.6-4-2.8-6.2-6.8-6.8 4-.6 6.2-2.8 6.8-6.8Z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15ZM10 20.5a2 2 0 0 0 4 0',
  heart: 'M12 20s-7.5-4.4-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.6-7.5 10-7.5 10Z',
  edit: 'M4 20h4l10.5-10.5-4-4L4 16ZM13.5 6.5l4 4',
  plus: 'M12 5v14M5 12h14',
  phone: 'M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5a7.5 7.5 0 0 1 15 0',
  logout: 'M14 4.5h3.5A1.5 1.5 0 0 1 19 6v12a1.5 1.5 0 0 1-1.5 1.5H14M10 8l-4 4 4 4M6 12h9',
  palette: 'M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a3.5 3.5 0 0 0 3.5-3.5c0-4.2-3.8-7.5-8.5-7.5ZM7.5 11.5h.01M9.5 7.5h.01M14.5 7.5h.01',
  plusMinus: 'M5 12h14',
  route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 15V9.5A2.5 2.5 0 0 1 8.5 7H16M18 9v5.5a2.5 2.5 0 0 1-2.5 2.5H8',
  walk: 'M13.5 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM9 21l2.5-6 2.5 2v4M8 12.5l2-4 3.5-1 2.5 3.5 2.5 1M10 8.5 7.5 11',
  eye: 'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18.5 14a6.5 6.5 0 0 1 3 6',
  cat: {
    cafe: 'M17 8.5h1a3.5 3.5 0 1 1 0 7h-1M4 8.5h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4ZM7 3v2M10.5 3v2M14 3v2',
    food: 'M7 3.5v5a2 2 0 0 0 2 2M9 3.5v17M11 3.5v5a2 2 0 0 1-2 2M17.5 20.5v-17c-1.8 1-3 3-3 5.5v4h3',
    park: 'M12 21v-6.5M9 14.5h6a4 4 0 0 0 1.5-7.7 4.5 4.5 0 0 0-8.9-.3A4 4 0 0 0 9 14.5Z',
    sight: 'M3 18h18M5 18v-3a7 7 0 0 1 14 0v3M9 18v-2.5M15 18v-2.5M4 11h16',
    cinema: 'M4 6h16v13H4ZM4 10h16M8 6l2 4M13 6l2 4M10 13.5v3l3-1.5Z',
    fun: 'M7 12h3.5M8.7 10.2v3.6M15 13h.01M17.5 11h.01M7 6h10a4 4 0 0 1 4 3.5l.7 5.5a2.7 2.7 0 0 1-4.8 2l-1.2-1.5a2 2 0 0 0-1.5-.7H9.8a2 2 0 0 0-1.5.7L7.1 17a2.7 2.7 0 0 1-4.8-2L3 9.5A4 4 0 0 1 7 6Z',
    sport: 'M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11',
    culture: 'M5 19.5A2.5 2.5 0 0 1 7.5 17H19V3.5H7.5A2.5 2.5 0 0 0 5 6v13.5Zm0 0A2.5 2.5 0 0 0 7.5 21H19v-4M9 7.5h6',
    campus: 'M2 9l10-5 10 5-10 5ZM6 11v5c2 2 10 2 12 0v-5',
  },
};

export function Icon({ d, size = 22, stroke = 1.75, fill = 'none', className, style, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}

/** Category tile with an icon (glassy squircle). */
export function CatTile({ cat, size = 52 }) {
  return (
    <span className={`cat-tile cat-${cat}`} style={{ width: size, height: size }}>
      <Icon d={IC.cat[cat] || IC.pin} size={Math.round(size * 0.48)} stroke={1.7} />
    </span>
  );
}

export function Seg({ items, value, onChange, small = false, label }) {
  const idx = Math.max(0, items.findIndex((i) => i.id === value));
  return (
    <div className={`seg ${small ? 'seg-sm' : ''}`} role="tablist" aria-label={label} style={{ '--n': items.length, '--i': idx }}>
      <span className="seg-thumb" aria-hidden="true" />
      {items.map((it) => (
        <button key={it.id} type="button" role="tab" aria-selected={it.id === value} className={it.id === value ? 'on' : ''} onClick={() => onChange(it.id)}>
          {it.icon && <Icon d={it.icon} size={15} stroke={2} />}
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <span />
    </button>
  );
}

export function Pill({ children, tone = 'plain', icon }) {
  return (
    <span className={`pill pill-${tone}`}>
      {icon && <Icon d={icon} size={13} stroke={2.4} />}
      {children}
    </span>
  );
}

/** Short toast that fades by itself. */
export function useToast() {
  const [msg, setMsg] = useState('');
  const t = useRef();
  const show = useCallback((m) => {
    setMsg(m);
    clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(''), 1900);
  }, []);
  useEffect(() => () => clearTimeout(t.current), []);
  const node = msg ? (
    <div className="toast" role="status" key={msg}>
      <Icon d={IC.check} size={15} stroke={3} />
      {msg}
    </div>
  ) : null;
  return [node, show];
}

/**
 * Bottom sheet you resize by dragging (not by tapping): grab the handle or the
 * header and pull up or down; it settles on the nearest stop. Pull it below
 * the lowest stop to close (when `onClose` is given).
 *
 * `stops` are heights in px or fractions of the parent's height.
 */
export function Sheet({ stops = [0.45, 0.9], start = 0, onClose, header, children, className = '', bottom = 0, modal = false, label, onStop }) {
  const ref = useRef(null);
  const [h, setH] = useState(null);
  const [drag, setDrag] = useState(false);
  const [parentH, setParentH] = useState(800);
  const g = useRef({});
  // Modal sheets render into the phone frame, not inside a scrolled page,
  // so they always sit at the bottom of the screen above the dock.
  const [host, setHost] = useState(null);
  useLayoutEffect(() => {
    if (modal) setHost(document.querySelector('.phone') || document.body);
  }, [modal]);

  const px = useCallback((s) => (s <= 1 ? s * parentH : s), [parentH]);
  const stopsPx = stops.map(px);

  useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return undefined;
    const measure = () => setParentH(el.clientHeight - bottom);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [bottom, host]);

  useEffect(() => {
    setH(null);
  }, [start]);

  const height = h ?? stopsPx[Math.min(start, stopsPx.length - 1)];

  function down(e) {
    if (e.button !== undefined && e.button > 0) return;
    if (e.target.closest('button, a, input, textarea, select, [data-nodrag]')) return;
    g.current = { y: e.clientY, h: height, t: performance.now(), lastY: e.clientY, v: 0, moved: false, id: e.pointerId };
    setDrag(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function move(e) {
    if (!drag || e.pointerId !== g.current.id) return;
    const dy = e.clientY - g.current.y;
    if (Math.abs(dy) > 3) g.current.moved = true;
    const now = performance.now();
    g.current.v = (e.clientY - g.current.lastY) / Math.max(1, now - g.current.t);
    g.current.lastY = e.clientY;
    g.current.t = now;
    const max = stopsPx[stopsPx.length - 1];
    let nh = g.current.h - dy;
    if (nh > max) nh = max + (nh - max) * 0.25; // rubber band
    setH(Math.max(onClose ? 40 : stopsPx[0] * 0.7, nh));
  }
  function up(e) {
    if (!drag) return;
    setDrag(false);
    if (!g.current.moved) return;
    const v = g.current.v; // px/ms, + is downward
    const cur = h ?? height;
    if (onClose && (cur < stopsPx[0] * 0.65 || (v > 0.9 && cur <= stopsPx[0] + 10))) {
      onClose();
      return;
    }
    let target = stopsPx.reduce((a, b) => (Math.abs(b - cur) < Math.abs(a - cur) ? b : a), stopsPx[0]);
    if (Math.abs(v) > 0.5) {
      const i = stopsPx.indexOf(target);
      const dir = v < 0 ? 1 : -1;
      const j = Math.min(stopsPx.length - 1, Math.max(0, i + (Math.sign(target - cur) === dir ? 0 : dir)));
      target = stopsPx[j];
    }
    setH(target);
    onStop?.(stopsPx.indexOf(target));
    e?.currentTarget?.releasePointerCapture?.(g.current.id);
  }

  const node =
    <>
      {modal && <div className="sheet-scrim" onClick={onClose} aria-hidden="true" />}
      <section
        ref={ref}
        className={`sheet ${drag ? 'is-drag' : ''} ${modal ? 'is-modal' : ''} ${className}`}
        style={{ height, bottom }}
        aria-label={label}
        role={modal ? 'dialog' : 'region'}
        aria-modal={modal || undefined}
      >
        <div className="sheet-grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span className="sheet-handle" aria-hidden="true" />
          {header}
        </div>
        <div className="sheet-body">{children}</div>
      </section>
    </>;
  if (!modal) return node;
  return host ? createPortal(node, host) : null;
}

/** Confetti burst for celebrations. */
export function Confetti({ n = 18, dist = 150, colors = ['var(--ac)', 'var(--sec)', 'var(--warm)', 'var(--gold)', 'var(--ac-soft)'] }) {
  return (
    <span className="confetti" aria-hidden="true">
      {Array.from({ length: n }, (_, k) => (
        <i key={k} style={{ '--a': `${(k * 360) / n}deg`, '--d': `${dist * (0.7 + (k % 3) * 0.15)}px`, background: colors[k % colors.length], borderRadius: k % 3 ? 3 : 8 }} />
      ))}
    </span>
  );
}

/** Small avatar drawn from the user's initial. */
export function Avatar({ name = '', size = 44, ring = false }) {
  const ch = (name.trim()[0] || 'و').toUpperCase();
  return (
    <span className={`avatar ${ring ? 'avatar-ring' : ''}`} style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {ch}
    </span>
  );
}
