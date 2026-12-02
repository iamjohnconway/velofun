'use client';
import { useSyncExternalStore } from 'react';
import { UNIVERSITIES } from './data';

/*
 * App state kept on the device (localStorage): the signed-in demo user,
 * look (palette, light/dark, accent from gender), saved places, interests,
 * notification settings, the campus pin and hidden spots the user suggested.
 */
const KEY = 'velofun.v4';

const DEFAULTS = {
  user: null, // { first, last, phone, uni, gender: 'male' | 'female' }
  theme: 'light',
  palette: 'pastel',
  accent: 'blue',
  saved: ['baloot', 'shahr'],
  interests: ['کافه‌گردی', 'طبیعت'],
  notif: true,
  readNotifs: [],
  campus: null, // { lng, lat } when the user moved the campus pin
  spots: [], // hidden spots the user suggested
  status: 0, // index into STATUSES
};

let state = DEFAULTS;
let loaded = false;
const subs = new Set();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    state = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    state = DEFAULTS;
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode: keep in memory */
  }
}

export function getState() {
  load();
  return state;
}

export function setState(patch) {
  load();
  const next = typeof patch === 'function' ? patch(state) : patch;
  state = { ...state, ...next };
  save();
  subs.forEach((fn) => fn());
}

function subscribe(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

export function useApp() {
  return useSyncExternalStore(subscribe, getState, () => DEFAULTS);
}

/* ---------- actions ---------- */
export const actions = {
  signIn(user) {
    setState({ user, accent: user.gender === 'female' ? 'pink' : 'blue', campus: null });
  },
  signOut() {
    setState({ user: null });
  },
  setGender(gender) {
    setState((s) => ({ accent: gender === 'female' ? 'pink' : 'blue', user: s.user ? { ...s.user, gender } : s.user }));
  },
  setAccent(accent) {
    setState({ accent });
  },
  setStatus(status) {
    setState({ status });
  },
  setTheme(theme) {
    setState({ theme });
  },
  setPalette(palette) {
    setState({ palette });
  },
  toggleSaved(id) {
    setState((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] }));
  },
  toggleInterest(name) {
    setState((s) => ({ interests: s.interests.includes(name) ? s.interests.filter((x) => x !== name) : [...s.interests, name] }));
  },
  setNotif(on) {
    setState({ notif: on });
  },
  readNotif(id) {
    setState((s) => ({ readNotifs: s.readNotifs.includes(id) ? s.readNotifs : [...s.readNotifs, id] }));
  },
  setUni(uni) {
    setState((s) => ({ user: s.user ? { ...s.user, uni } : s.user, campus: null }));
  },
  moveCampus(pos) {
    setState({ campus: pos });
  },
  resetCampus() {
    setState({ campus: null });
  },
  addSpot(spot) {
    setState((s) => ({ spots: [{ ...spot, id: Date.now(), status: 'pending', at: new Date().toISOString() }, ...s.spots] }));
  },
};

/** The user's campus: their university, or the point they moved the pin to. */
export function campusOf(s) {
  const uni = UNIVERSITIES.find((u) => u.id === s.user?.uni) || UNIVERSITIES[0];
  return { ...uni, ...(s.campus || {}), moved: Boolean(s.campus) };
}
