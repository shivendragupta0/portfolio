'use client';

import { useEffect, useRef, useState } from 'react';

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;

/* Welcome screen, shown once per browser session. */
export function Splash({ name }) {
  const [phase, setPhase] = useState('show');
  useEffect(() => {
    if (sessionStorage.getItem('splashSeen') || reducedMotion()) { setPhase('gone'); return; }
    sessionStorage.setItem('splashSeen', '1');
    const t1 = setTimeout(() => setPhase('leave'), 1900);
    const t2 = setTimeout(() => setPhase('gone'), 2600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  if (phase === 'gone') return null;
  return (
    <div className={`splash ${phase}`} aria-hidden="true">
      <div className="splash-icons">
        <span style={{ '--d': 0 }}>&lt;/&gt;</span>
        <span style={{ '--d': 1 }}>{'{ }'}</span>
        <span style={{ '--d': 2 }}>AI</span>
      </div>
      <h2>{'Welcome to my'.split('').map((c, i) => <span key={i} style={{ '--d': i }}>{c === ' ' ? ' ' : c}</span>)}</h2>
      <h1>{'Portfolio'.split('').map((c, i) => <span key={i} style={{ '--d': i + 13 }}>{c}</span>)}</h1>
      <p>{name}</p>
      <div className="splash-bar"><i /></div>
    </div>
  );
}

/* Floating particles joined by lines; they drift towards the mouse. */
export function Particles() {
  const ref = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let w, h, raf, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -999, y: -999 };
    let dots = [];
    const resize = () => {
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
      const count = Math.min(70, Math.floor((innerWidth * innerHeight) / 22000));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3 * dpr, vy: (Math.random() - 0.5) * 0.3 * dpr,
        r: (Math.random() * 1.4 + 0.6) * dpr,
      }));
    };
    const link = 130 * dpr;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const mx = mouse.x * dpr - d.x, my = mouse.y * dpr - d.y, md = Math.hypot(mx, my);
        if (md < 180 * dpr) { d.x += mx * 0.004; d.y += my * 0.004; }
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7);
        ctx.fillStyle = 'rgba(196,181,253,.7)'; ctx.fill();
      }
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const a = dots[i], b = dots[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < link) {
            ctx.strokeStyle = `rgba(139,92,246,${(1 - dist / link) * 0.35})`;
            ctx.lineWidth = dpr * 0.7;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden) draw(); };
    resize(); draw();
    addEventListener('resize', resize);
    addEventListener('mousemove', onMove);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('mousemove', onMove);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
  return <canvas ref={ref} className="particles" aria-hidden="true" />;
}

/* Thin bar at the top that fills as the page scrolls. */
export function ScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    let raf;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (ref.current) ref.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  return <div ref={ref} className="scroll-progress" aria-hidden="true" />;
}

/* Soft glow that trails the mouse, plus a small ring that grows over links. */
export function CursorGlow() {
  const glow = useRef(null);
  const ring = useRef(null);
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    document.body.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, gx = x, gy = y, rx = x, ry = y, raf;
    const onMove = (e) => {
      x = e.clientX; y = e.clientY;
      ring.current?.classList.toggle('big', !!e.target.closest('a, button, .chip, [data-tilt]'));
    };
    const loop = () => {
      gx += (x - gx) * 0.08; gy += (y - gy) * 0.08;
      rx += (x - rx) * 0.25; ry += (y - ry) * 0.25;
      if (glow.current) glow.current.style.transform = `translate(${gx}px, ${gy}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    addEventListener('mousemove', onMove);
    return () => { cancelAnimationFrame(raf); removeEventListener('mousemove', onMove); document.body.classList.remove('has-cursor'); };
  }, []);
  return (
    <>
      <div ref={glow} className="cursor-glow" aria-hidden="true" />
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
    </>
  );
}

/*
 * Page-wide pointer effects, set up once with event delegation:
 *  - [data-tilt]: 3D tilt with a light glare that follows the mouse
 *  - [data-magnetic]: element is pulled slightly towards the mouse
 */
export function usePointerEffects() {
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    let tiltEl = null, magEl = null;
    const reset = (el, prop) => { if (el) el.style[prop] = ''; };
    const onMove = (e) => {
      const t = e.target.closest('[data-tilt]');
      if (t !== tiltEl) { reset(tiltEl, 'transform'); tiltEl = t; }
      if (t) {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        t.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateY(-6px)`;
        t.style.setProperty('--mx', `${px * 100}%`);
        t.style.setProperty('--my', `${py * 100}%`);
      }
      const m = e.target.closest('[data-magnetic]');
      if (m !== magEl) { reset(magEl, 'translate'); magEl = m; }
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
      }
    };
    const onLeave = () => { reset(tiltEl, 'transform'); reset(magEl, 'translate'); tiltEl = magEl = null; };
    addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => { removeEventListener('mousemove', onMove); document.removeEventListener('mouseleave', onLeave); };
  }, []);
}

/* Adds .in to .reveal elements when they scroll into view; children with .stagger animate one after another. */
export function useReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.in)');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [dep]);
}

/* Sets --progress (0 to 1) on an element as it scrolls through the screen. */
export function useScrollProgressVar(ref) {
  useEffect(() => {
    let raf;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
      el.style.setProperty('--progress', p.toFixed(3));
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, [ref]);
}

/* Number that counts up once it is on screen. */
export function Counter({ value }) {
  const target = parseInt(value, 10);
  const suffix = String(value).replace(/^\d+/, '');
  const ref = useRef(null);
  const [n, setN] = useState(isNaN(target) ? value : 0);
  useEffect(() => {
    if (isNaN(target)) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now(), dur = 1400;
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        setN(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [target]);
  return <span ref={ref}>{n}{isNaN(target) ? '' : suffix}</span>;
}

/* Text split into letters that rise in one after another. */
export function SplitText({ text, className = '', delay = 0 }) {
  return (
    <span className={`split ${className}`} aria-label={text}>
      {text.split('').map((c, i) => (
        <span key={i} aria-hidden="true" style={{ animationDelay: `${delay + i * 0.045}s` }}>{c === ' ' ? ' ' : c}</span>
      ))}
    </span>
  );
}
