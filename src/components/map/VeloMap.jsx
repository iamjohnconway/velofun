'use client';

import { publicPath } from '@/lib/publicPath';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { CAT_LABEL } from '@/lib/data';

/*
 * Real map (MapLibre + OpenStreetMap vector tiles from OpenFreeMap), recoloured
 * with the Velofun palette, with 3D buildings and low-poly three.js icons for
 * every place. HTML markers on top handle taps and show the names.
 *
 * Map style can be changed with NEXT_PUBLIC_MAP_STYLE (any MapLibre style URL
 * with OpenMapTiles layers, e.g. your own tile server).
 */
const STYLE_URL = process.env.NEXT_PUBLIC_MAP_STYLE || 'https://tiles.openfreemap.org/styles/positron';
const WORKER_URL = publicPath('/vendor/maplibre-gl-worker.mjs');
// A host page can supply its own style object, worker URL and bounds (used by the offline demo build).
const cfg = () => (typeof window !== 'undefined' && window.__VF_MAP__) || {};

function cssVars() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n) => cs.getPropertyValue(n).trim();
  return {
    land: v('--m-land'), water: v('--m-water'), park: v('--m-park'), wood: v('--m-wood'), road: v('--m-road'), road2: v('--m-road2'),
    bld: v('--m-bld'), bldTop: v('--m-bld-top'), label: v('--m-label'), halo: v('--m-halo'), rail: v('--m-rail'), ac: v('--ac'),
  };
}

const NAME_FA = ['coalesce', ['get', 'name:fa'], ['get', 'name'], ['get', 'name:latin']];

/** Paints the base map in the current Velofun palette. Safe to call again on theme change. */
function recolor(map) {
  const c = cssVars();
  const style = map.getStyle();
  if (!style) return;
  for (const l of style.layers) {
    const id = l.id;
    const set = (p, val) => {
      try { map.setPaintProperty(id, p, val); } catch { /* property not on this layer */ }
    };
    try {
      if (l.type === 'background') set('background-color', c.land);
      else if (id === 'water' || id.startsWith('water')) {
        if (l.type === 'fill') set('fill-color', c.water);
      } else if (id === 'waterway') set('line-color', c.water);
      else if (id === 'park') { set('fill-color', c.park); set('fill-opacity', 1); }
      else if (id.startsWith('landcover_wood')) { set('fill-color', c.wood); set('fill-opacity', 0.7); }
      else if (id === 'landuse_residential') set('fill-color', c.land);
      else if (id === 'building') { set('fill-color', c.bld); set('fill-outline-color', c.bld); }
      else if (l.type === 'line' && (id.startsWith('highway') || id.startsWith('road') || id.startsWith('tunnel'))) {
        set('line-color', id.includes('casing') ? c.road2 : c.road);
      } else if (l.type === 'line' && id.startsWith('railway')) set('line-color', c.rail);
      else if (id.startsWith('aeroway')) {
        if (l.type === 'fill') set('fill-color', c.road2);
        else set('line-color', c.road2);
      } else if (id.startsWith('boundary')) map.setLayoutProperty(id, 'visibility', 'none');
      if (l.type === 'symbol') {
        if (id.includes('shield')) {
          map.setLayoutProperty(id, 'visibility', 'none');
          continue;
        }
        map.setLayoutProperty(id, 'text-field', NAME_FA);
        set('text-color', c.label);
        set('text-halo-color', c.halo);
        set('text-halo-width', 1.4);
      }
    } catch {
      /* layer differs in a custom style */
    }
  }
  if (map.getLayer('vf-buildings')) {
    map.setPaintProperty('vf-buildings', 'fill-extrusion-color', c.bldTop);
  } else if (map.getSource('openmaptiles')) {
    map.addLayer(
      {
        id: 'vf-buildings',
        type: 'fill-extrusion',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 14.5,
        paint: {
          'fill-extrusion-color': c.bldTop,
          'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 15.5, ['coalesce', ['get', 'render_height'], 8]],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.85,
        },
      },
      map.getLayer('waterway_line_label') ? 'waterway_line_label' : undefined,
    );
  }
}

/** three.js layer drawing one low-poly model per place, kept at a steady size on screen. */
function makeModelLayer(maplibregl, THREE, models, origin) {
  const o = maplibregl.MercatorCoordinate.fromLngLat([origin.lng, origin.lat], 0);
  const u = o.meterInMercatorCoordinateUnits();
  const base = new THREE.Matrix4()
    .makeTranslation(o.x, o.y, o.z)
    .scale(new THREE.Vector3(u, -u, u))
    .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));

  const layer = {
    id: 'vf-models',
    type: 'custom',
    renderingMode: '3d',
    items: new Map(), // id -> { root, x, z, sel, phase }
    selected: null,
    onAdd(map, gl) {
      this.map = map;
      this.camera = new THREE.Camera();
      this.scene = new THREE.Scene();
      models.light(this.scene);
      this.renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
      this.renderer.autoClear = false;
      this.t0 = performance.now();
    },
    set(list) {
      const keep = new Set(list.map((p) => p.id));
      for (const [id, it] of this.items) {
        if (!keep.has(id)) {
          this.scene?.remove(it.root);
          this.items.delete(id);
        }
      }
      list.forEach((p, i) => {
        const mc = maplibregl.MercatorCoordinate.fromLngLat([p.lng, p.lat], 0);
        const x = (mc.x - o.x) / u;
        const z = (mc.y - o.y) / u;
        let it = this.items.get(p.id);
        if (!it || it.kind !== p.model) {
          if (it) this.scene?.remove(it.root);
          const root = models.makeModel(p.model);
          it = { root, kind: p.model, phase: i * 0.7 };
          this.items.set(p.id, it);
          this.pending = true;
        }
        it.x = x;
        it.z = z;
        it.size = p.size || 1;
      });
      this.map?.triggerRepaint();
    },
    render(gl, args) {
      if (!this.scene) return;
      if (this.pending) {
        for (const it of this.items.values()) if (!it.root.parent) this.scene.add(it.root);
        this.pending = false;
      }
      const map = this.map;
      const t = (performance.now() - this.t0) / 1000;
      const zoom = map.getZoom();
      const mpp = (40075016.686 * Math.cos((origin.lat * Math.PI) / 180)) / (512 * 2 ** zoom);
      const px = 19; // fixed on-screen size at every zoom level
      for (const [id, it] of this.items) {
        const sel = id === this.selected;
        it.k = (it.k ?? 1) + ((sel ? 1.4 : 1) - (it.k ?? 1)) * 0.15;
        const pulse = 1 + Math.sin(t * 2.2 + it.phase) * 0.07; // gentle grow / shrink
        const s = px * mpp * it.size * it.k * pulse;
        const { float, body, ring, shadow } = it.root.userData;
        it.root.position.set(it.x, 0, it.z);
        it.root.scale.setScalar(s);
        float.position.y = 0.14;
        body.rotation.y = 0.5; // fixed angle, no spinning
        shadow.scale.setScalar(1);
        ring.material.opacity = sel ? 0.55 + Math.sin(t * 4) * 0.25 : 0;
        ring.scale.setScalar(sel ? 1 + ((t * 0.8) % 1) * 0.25 : 1);
        body.children.forEach((ch) => {
          if (ch.userData.steam !== undefined) ch.position.y = 0.85 + ch.userData.steam * 0.16 + ((t * 0.5 + ch.userData.steam * 0.33) % 1) * 0.2;
          if (ch.userData.flag) ch.rotation.y = Math.sin(t * 3) * 0.3;
        });
      }
      const m = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix);
      this.camera.projectionMatrix = m.multiply(base);
      this.renderer.resetState();
      this.renderer.render(this.scene, this.camera);
      // ~30 fps is plenty for the gentle pulse and halves GPU work on phones
      if (!this.q) this.q = setTimeout(() => {
        this.q = 0;
        map.triggerRepaint();
      }, 33);
    },
  };
  return layer;
}

const VeloMap = forwardRef(function VeloMap(
  { places, selectedId, onSelect, campus, editCampus = false, onCampusChange, onCampusTap, pickMode = false, themeKey, interactiveLabels = true },
  ref,
) {
  const box = useRef(null);
  const api = useRef({});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const cb = useRef({});
  cb.current = { onSelect, onCampusChange, onCampusTap };

  useImperativeHandle(ref, () => ({
    flyTo: (lng, lat, zoom) => api.current.map?.flyTo({ center: [lng, lat], zoom: zoom ?? Math.max(15.2, api.current.map.getZoom()), speed: 0.9, curve: 1.3, essential: true }),
    center: () => {
      const c = api.current.map?.getCenter();
      return c ? { lng: +c.lng.toFixed(6), lat: +c.lat.toFixed(6) } : null;
    },
    zoomBy: (d) => api.current.map?.easeTo({ zoom: api.current.map.getZoom() + d, duration: 300 }),
    resetNorth: () => api.current.map?.easeTo({ bearing: -12, pitch: 50, duration: 600 }),
    /** Draws a street route and frames it. `pad` keeps it clear of overlays. */
    showRoute: (coords, pad = {}) => {
      const map = api.current.map;
      if (!map || !coords?.length) return;
      const ac = getComputedStyle(document.documentElement).getPropertyValue('--ac').trim() || '#4E8FDF';
      const data = {
        type: 'FeatureCollection',
        features: [
          { type: 'Feature', geometry: { type: 'LineString', coordinates: coords }, properties: {} },
          { type: 'Feature', geometry: { type: 'Point', coordinates: coords[0] }, properties: { end: 0 } },
          { type: 'Feature', geometry: { type: 'Point', coordinates: coords.at(-1) }, properties: { end: 1 } },
        ],
      };
      const src = map.getSource('vf-route');
      if (src) src.setData(data);
      else {
        map.addSource('vf-route', { type: 'geojson', data });
        const before = map.getLayer('vf-models') ? 'vf-models' : undefined;
        map.addLayer({ id: 'vf-route-case', type: 'line', source: 'vf-route', filter: ['==', '$type', 'LineString'], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 6, 17, 14], 'line-opacity': 0.95 } }, before);
        map.addLayer({ id: 'vf-route', type: 'line', source: 'vf-route', filter: ['==', '$type', 'LineString'], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': ac, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 3.5, 17, 8] } }, before);
        map.addLayer({ id: 'vf-route-ends', type: 'circle', source: 'vf-route', filter: ['==', '$type', 'Point'], paint: { 'circle-radius': 6, 'circle-color': ['case', ['==', ['get', 'end'], 1], ac, '#ffffff'], 'circle-stroke-color': ac, 'circle-stroke-width': 3 } }, before);
      }
      map.setPaintProperty('vf-route', 'line-color', ac);
      map.setPaintProperty('vf-route-ends', 'circle-stroke-color', ac);
      map.setPaintProperty('vf-route-ends', 'circle-color', ['case', ['==', ['get', 'end'], 1], ac, '#ffffff']);
      let w = 180, so = 90, e = -180, n = -90;
      for (const [x, y] of coords) {
        if (x < w) w = x;
        if (x > e) e = x;
        if (y < so) so = y;
        if (y > n) n = y;
      }
      map.fitBounds([[w, so], [e, n]], { padding: { top: 150, bottom: 330, left: 60, right: 60, ...pad }, pitch: 35, bearing: 0, duration: 900, maxZoom: 17 });
    },
    clearRoute: () => {
      const map = api.current.map;
      const src = map?.getSource('vf-route');
      if (src) src.setData({ type: 'FeatureCollection', features: [] });
      map?.easeTo({ pitch: 50, bearing: -12, duration: 600 });
    },
  }), []);

  // create the map once
  useEffect(() => {
    let dead = false;
    let map;
    (async () => {
      try {
        const [mgl, THREE, models] = await Promise.all([import('maplibre-gl'), import('three'), import('./models')]);
        if (dead) return;
        const maplibregl = mgl.default || mgl;
        maplibregl.setWorkerUrl?.(cfg().worker || WORKER_URL);
        map = new maplibregl.Map({
          container: box.current,
          style: cfg().style || STYLE_URL,
          maxBounds: cfg().bounds,
          center: [campus.lng, campus.lat - 0.0035],
          zoom: 14.6,
          pitch: 50,
          bearing: -12,
          maxPitch: 65,
          minZoom: 10,
          maxZoom: 19,
          attributionControl: false, // credits are listed on the profile page
          pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
          fadeDuration: 150,
          canvasContextAttributes: { antialias: (window.devicePixelRatio || 1) < 2 },
        });
        api.current.map = map;
        api.current.gl = maplibregl;
        map.on('error', (e) => {
          if (e?.error?.status === 0 || /Failed to fetch|NetworkError/.test(String(e?.error?.message))) setFailed(true);
        });
        map.on('style.load', () => {
          recolor(map);
          const layer = makeModelLayer(maplibregl, THREE, models, { lng: campus.lng, lat: campus.lat });
          api.current.layer = layer;
          map.addLayer(layer);
          setReady(true);
        });
      } catch (err) {
        console.error(err);
        setFailed(true);
      }
    })();
    return () => {
      dead = true;
      Object.values(api.current.markers || {}).forEach((m) => m.remove());
      api.current.campusMarker?.remove();
      map?.remove();
      api.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // theme / palette changes recolour the map
  useEffect(() => {
    if (!ready) return;
    const id = requestAnimationFrame(() => recolor(api.current.map));
    return () => cancelAnimationFrame(id);
  }, [ready, themeKey]);

  // places → 3D models + tap targets
  useEffect(() => {
    if (!ready) return;
    const { map, layer } = api.current;
    const maplibregl = api.current.gl;
    const markers = (api.current.markers ||= {});
    const list = [...places.map((p) => ({ ...p, model: p.cat })), { id: '__campus', lng: campus.lng, lat: campus.lat, model: 'campus', size: 1.25 }];
    layer.set(list);
    const keep = new Set(places.map((p) => p.id));
    for (const id of Object.keys(markers)) {
      if (!keep.has(id)) {
        markers[id].remove();
        delete markers[id];
      }
    }
    for (const p of places) {
      if (!markers[p.id]) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'vf-mk';
        el.setAttribute('aria-label', `${p.name}، ${CAT_LABEL[p.cat] || ''}`);
        el.innerHTML = `<span class="vf-mk-hit"></span><span class="vf-mk-label">${p.name}</span>`;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          cb.current.onSelect?.(p.id);
        });
        markers[p.id] = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, 14] }).setLngLat([p.lng, p.lat]).addTo(map);
      } else {
        markers[p.id].setLngLat([p.lng, p.lat]);
      }
    }
  }, [ready, places, campus.lng, campus.lat]);

  // selection
  useEffect(() => {
    if (!ready) return;
    api.current.layer.selected = selectedId;
    for (const [id, m] of Object.entries(api.current.markers || {})) m.getElement().classList.toggle('is-on', id === selectedId);
    api.current.map.triggerRepaint();
  }, [ready, selectedId, places]);

  // campus marker (draggable while editing)
  useEffect(() => {
    if (!ready) return;
    const { map } = api.current;
    const maplibregl = api.current.gl;
    let m = api.current.campusMarker;
    if (!m) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'vf-campus';
      el.setAttribute('aria-label', 'مکان دانشگاه');
      el.innerHTML = '<span class="vf-campus-hit"></span><span class="vf-campus-label"></span>';
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        cb.current.onCampusTap?.();
      });
      m = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, 14] }).setLngLat([campus.lng, campus.lat]).addTo(map);
      m.on('drag', () => {
        const p = m.getLngLat();
        api.current.layer.set([...places.map((x) => ({ ...x, model: x.cat })), { id: '__campus', lng: p.lng, lat: p.lat, model: 'campus', size: 1.25 }]);
      });
      m.on('dragend', () => {
        const p = m.getLngLat();
        cb.current.onCampusChange?.({ lng: +p.lng.toFixed(6), lat: +p.lat.toFixed(6) });
      });
      api.current.campusMarker = m;
    }
    m.setLngLat([campus.lng, campus.lat]);
    m.setDraggable(editCampus);
    const el = m.getElement();
    el.classList.toggle('is-edit', editCampus);
    el.querySelector('.vf-campus-label').textContent = editCampus ? 'بکش و جابه‌جا کن' : campus.short || 'دانشگاه';
  }, [ready, editCampus, campus.lng, campus.lat, campus.short, places]);

  // pick mode hides tap targets
  useEffect(() => {
    box.current?.classList.toggle('is-pick', pickMode);
  }, [pickMode]);

  return (
    <div className={`vf-map ${interactiveLabels ? '' : 'no-labels'}`}>
      <div ref={box} className="vf-map-canvas" />
      {!ready && !failed && (
        <div className="vf-map-loading" aria-live="polite">
          <span className="vf-spinner" />
          در حال بارگذاری نقشه…
        </div>
      )}
      {failed && (
        <div className="vf-map-loading" role="status">
          نقشه بارگذاری نشد. اتصال اینترنت را بررسی کن.
        </div>
      )}
    </div>
  );
});

export default VeloMap;
