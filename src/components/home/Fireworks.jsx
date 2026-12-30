import React, { useEffect, useRef } from 'react';

const COLOR_PALETTES = [
  { minHue: -6, maxHue: 8, minLight: 48, maxLight: 56 },
  { minHue: 16, maxHue: 28, minLight: 46, maxLight: 54 },
  { minHue: 166, maxHue: 178, minLight: 45, maxLight: 54 },
  { minHue: 190, maxHue: 208, minLight: 45, maxLight: 54 },
  { minHue: 265, maxHue: 295, minLight: 50, maxLight: 62 },
  { minHue: 315, maxHue: 342, minLight: 50, maxLight: 60 },
];

const Fireworks = ({
  autoLaunch = true,
  launchInterval = 2000000,
  clickToLaunch = true,
  zIndex = 1999999,
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationId;
    let lastLaunchTime = 0;

    const rockets = [];
    const particles = [];

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const random = (min, max) => Math.random() * (max - min) + min;
    const normalizeHue = (h) => ((h % 360) + 360) % 360;

    const pickPalette = () =>
      COLOR_PALETTES[Math.floor(Math.random() * COLOR_PALETTES.length)];

    const createExplosion = (x, y, palette) => {
      const count = Math.floor(random(55, 85));

      for (let i = 0; i < count; i++) {
        const angle = random(0, Math.PI * 2);
        const speed = random(1.5, 6.5);
        const particleHue = normalizeHue(random(palette.minHue, palette.maxHue));

        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          trail: [{ x, y }],
          hue: particleHue,
          brightness: random(palette.minLight, palette.maxLight),
          alpha: 1,
          decay: random(0.012, 0.024),
          gravity: 0.06,
          friction: 0.96,
          size: random(1.5, 3),
        });
      }
    };

    const launchRocket = (targetX, targetY) => {
      const startX = width / 2;
      const startY = height;
      const dx = targetX - startX;
      const dy = targetY - startY;
      const distance = Math.hypot(dx, dy) || 1;
      const speed = random(9, 12);
      const palette = pickPalette();

      rockets.push({
        x: startX,
        y: startY,
        targetX,
        targetY,
        vx: (dx / distance) * speed,
        vy: (dy / distance) * speed,
        trail: [{ x: startX, y: startY }],
        palette,
        hue: normalizeHue(random(palette.minHue, palette.maxHue)),
        lightness: (palette.minLight + palette.maxLight) / 2,
      });
    };

    const handleClick = (e) => {
      if (!clickToLaunch) return;
      launchRocket(e.clientX, e.clientY);
    };

    const handleBurst = (e) => {
      const count = e.detail?.count || 10;
      for (let i = 0; i < count; i++) {
        launchRocket(
          random(width * 0.1, width * 0.9),
          random(height * 0.12, height * 0.45)
        );
      }
    };

    if (clickToLaunch) {
      window.addEventListener('click', handleClick);
    }
    window.addEventListener('launch-fireworks-burst', handleBurst);

    const animate = (timestamp) => {
      animationId = requestAnimationFrame(animate);

      ctx.clearRect(0, 0, width, height);

      if (autoLaunch && timestamp - lastLaunchTime > launchInterval) {
        launchRocket(
          random(width * 0.15, width * 0.85),
          random(height * 0.12, height * 0.45)
        );
        lastLaunchTime = timestamp;
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;

        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let j = 1; j < r.trail.length; j++) {
          ctx.lineTo(r.trail[j].x, r.trail[j].y);
        }
        ctx.strokeStyle = `hsl(${r.hue}, 100%, ${r.lightness}%)`;
        ctx.lineWidth = 2;
        ctx.stroke();

        const distToTarget = Math.hypot(r.targetX - r.x, r.targetY - r.y);
        if (distToTarget < 15 || r.y <= r.targetY) {
          createExplosion(r.x, r.y, r.palette);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= p.friction;
        p.vy *= p.friction;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let j = 1; j < p.trail.length; j++) {
          ctx.lineTo(p.trail[j].x, p.trail[j].y);
        }
        ctx.strokeStyle = `hsla(${p.hue}, 100%, ${p.brightness}%, ${p.alpha})`;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('launch-fireworks-burst', handleBurst);
      if (clickToLaunch) {
        window.removeEventListener('click', handleClick);
      }
    };
  }, [autoLaunch, launchInterval, clickToLaunch]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex,
      }}
    />
  );
};

export default Fireworks;
