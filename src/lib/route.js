import { publicPath } from '@/lib/publicPath';
/*
 * Street routing that runs fully in the browser.
 *
 * public/roads.json is a road graph of Babol, extracted from the same
 * OpenStreetMap vector tiles the map shows (scripts/build-roads.py):
 *   c: node coordinates as integers, [x0, y0, x1, y1, …] in 1e-5 degrees from (ox, oy)
 *   e: undirected edges as node index pairs [a0, b0, a1, b1, …]
 * The shortest path is found with A* on straight-line distance.
 */
const cfg = () => (typeof window !== 'undefined' && window.__VF_MAP__) || {};
let graphP = null;

function meters(ax, ay, bx, by) {
  const k = Math.cos(((ay + by) / 2) * (Math.PI / 180));
  return Math.hypot((bx - ax) * k * 111320, (by - ay) * 110540);
}

async function loadGraph() {
  const src = cfg().roads || publicPath('/roads.json');
  const data = typeof src === 'string' ? await (await fetch(src)).json() : src;
  const n = data.c.length / 2;
  const lng = new Float64Array(n);
  const lat = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    lng[i] = data.ox + data.c[2 * i] / 1e5;
    lat[i] = data.oy + data.c[2 * i + 1] / 1e5;
  }
  // compressed adjacency (CSR)
  const deg = new Uint32Array(n + 1);
  const e = data.e;
  for (let i = 0; i < e.length; i += 2) {
    deg[e[i] + 1]++;
    deg[e[i + 1] + 1]++;
  }
  for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
  const fill = deg.slice(0, n);
  const to = new Uint32Array(e.length);
  const w = new Float32Array(e.length);
  for (let i = 0; i < e.length; i += 2) {
    const a = e[i];
    const b = e[i + 1];
    const d = meters(lng[a], lat[a], lng[b], lat[b]);
    to[fill[a]] = b;
    w[fill[a]++] = d;
    to[fill[b]] = a;
    w[fill[b]++] = d;
  }
  return { n, lng, lat, off: deg, to, w };
}

export function preloadRoads() {
  graphP ||= loadGraph().catch((err) => {
    graphP = null;
    throw err;
  });
  return graphP;
}

function nearest(g, p) {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < g.n; i++) {
    const dx = (g.lng[i] - p.lng) * 0.8;
    const dy = g.lat[i] - p.lat;
    const d = dx * dx + dy * dy;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
}

/** Binary min-heap keyed by f-score. */
class Heap {
  constructor() {
    this.k = [];
    this.v = [];
  }
  push(key, val) {
    const { k, v } = this;
    let i = k.length;
    k.push(key);
    v.push(val);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (k[p] <= key) break;
      k[i] = k[p];
      v[i] = v[p];
      i = p;
    }
    k[i] = key;
    v[i] = val;
  }
  pop() {
    const { k, v } = this;
    const top = v[0];
    const lk = k.pop();
    const lv = v.pop();
    if (k.length) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= k.length) break;
        if (c + 1 < k.length && k[c + 1] < k[c]) c++;
        if (k[c] >= lk) break;
        k[i] = k[c];
        v[i] = v[c];
        i = c;
      }
      k[i] = lk;
      v[i] = lv;
    }
    return top;
  }
  get size() {
    return this.k.length;
  }
}

/**
 * Shortest street route between two points.
 * Returns { coords: [[lng, lat], …], meters } or null when no route exists.
 */
export async function route(from, to) {
  const g = await preloadRoads();
  const s = nearest(g, from);
  const t = nearest(g, to);
  const dist = new Float64Array(g.n).fill(Infinity);
  const prev = new Int32Array(g.n).fill(-1);
  const done = new Uint8Array(g.n);
  const h = (i) => meters(g.lng[i], g.lat[i], g.lng[t], g.lat[t]);
  const heap = new Heap();
  dist[s] = 0;
  heap.push(h(s), s);
  while (heap.size) {
    const u = heap.pop();
    if (done[u]) continue;
    if (u === t) break;
    done[u] = 1;
    for (let j = g.off[u]; j < g.off[u + 1]; j++) {
      const v = g.to[j];
      const nd = dist[u] + g.w[j];
      if (nd < dist[v]) {
        dist[v] = nd;
        prev[v] = u;
        heap.push(nd + h(v), v);
      }
    }
  }
  if (!Number.isFinite(dist[t])) return null;
  const path = [];
  for (let u = t; u !== -1; u = prev[u]) path.push([g.lng[u], g.lat[u]]);
  path.reverse();
  // join the exact start and end points to the street network
  const coords = [[from.lng, from.lat], ...path, [to.lng, to.lat]];
  const total = dist[t] + meters(from.lng, from.lat, path[0][0], path[0][1]) + meters(to.lng, to.lat, path.at(-1)[0], path.at(-1)[1]);
  return { coords, meters: total };
}
