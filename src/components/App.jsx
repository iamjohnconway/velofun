'use client';
import { useEffect, useState } from 'react';
import { actions, useApp } from '@/lib/store';
import Splash from './Splash';
import Login from './Login';
import Dock from './Dock';
import Home from './screens/Home';
import Discover from './screens/Discover';
import Surprise from './screens/Surprise';
import Adventure from './screens/Adventure';
import Profile from './screens/Profile';
import PlaceDetail from './screens/PlaceDetail';

const TABS = ['home', 'discover', 'surprise', 'adventure', 'profile'];

/** Applies palette, light/dark and accent to <html> so every screen follows them. */
function useLook(s) {
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.theme = s.theme;
    el.dataset.palette = s.palette;
    el.dataset.accent = s.accent;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(el).getPropertyValue('--bg').trim() || '#FAF8F3');
  }, [s.theme, s.palette, s.accent]);
}

export default function App() {
  const s = useApp();
  const [ready, setReady] = useState(false);
  const [splash, setSplash] = useState(true);
  const [tab, setTab] = useState('home');
  const [visited, setVisited] = useState(['home']);
  const [placeId, setPlaceId] = useState(null);
  const [focusId, setFocusId] = useState(null);
  useLook(s);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2300);
    return () => clearTimeout(t);
  }, []);

  const go = (id) => {
    setTab(id);
    setVisited((v) => (v.includes(id) ? v : [...v, id]));
  };
  const showOnMap = (id, opts = {}) => {
    setPlaceId(null);
    setFocusId({ id, route: Boolean(opts.route), t: Date.now() });
    go('home');
  };

  if (!ready) return <main className="stage" />;

  return (
    <main className="stage">
      <div className="phone">
        {!s.user ? (
          <Login onDone={(u) => actions.signIn(u)} />
        ) : (
          <>
            {TABS.map((id) =>
              visited.includes(id) ? (
                <div key={id} className={`tab ${tab === id ? 'is-on' : ''}`} aria-hidden={tab !== id} inert={tab !== id || undefined}>
                  {id === 'home' && <Home active={tab === 'home'} openPlace={setPlaceId} focus={focusId} />}
                  {id === 'discover' && <Discover openPlace={setPlaceId} />}
                  {id === 'surprise' && <Surprise active={tab === 'surprise'} openPlace={setPlaceId} showOnMap={showOnMap} />}
                  {id === 'adventure' && <Adventure openMap={() => go('home')} />}
                  {id === 'profile' && <Profile openPlace={setPlaceId} />}
                </div>
              ) : null,
            )}
            {placeId && <PlaceDetail id={placeId} onClose={() => setPlaceId(null)} showOnMap={showOnMap} />}
            <Dock active={tab} onNav={go} openPlace={setPlaceId} hidden={Boolean(placeId)} />
          </>
        )}
        {splash && <Splash />}
      </div>
    </main>
  );
}
