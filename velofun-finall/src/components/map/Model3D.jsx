'use client';
import { useEffect, useRef } from 'react';

/** A single spinning three.js model (used in page heroes). */
export default function Model3D({ kind, size = 180, className = '' }) {
  const box = useRef(null);
  useEffect(() => {
    let dead = false;
    let raf = 0;
    let cleanup = () => {};
    (async () => {
      const [THREE, models] = await Promise.all([import('three'), import('./models')]);
      if (dead || !box.current) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(size, size);
      box.current.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      models.light(scene);
      const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      cam.position.set(0, 1.6, 3.6);
      cam.lookAt(0, 0.45, 0);
      const m = models.makeModel(kind);
      m.userData.shadow.material.opacity = 0.12;
      scene.add(m);
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const t0 = performance.now();
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        m.userData.body.rotation.y = reduce ? 0.5 : t * 0.7;
        m.userData.float.position.y = 0.1 + (reduce ? 0 : (Math.sin(t * 1.8) + 1) * 0.05);
        renderer.render(scene, cam);
        raf = requestAnimationFrame(tick);
      };
      tick();
      cleanup = () => {
        cancelAnimationFrame(raf);
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    })();
    return () => {
      dead = true;
      cleanup();
    };
  }, [kind, size]);
  return <div ref={box} className={`model3d ${className}`} style={{ width: size, height: size }} aria-hidden="true" />;
}
