import React, { useEffect, useRef } from 'react';

const DEFAULT_COLORS = [
  '#ff083a',
  '#fb5607',
  '#ff006e',
  '#8338ec',
  '#3a86ff',
  '#00f5d4',
];

const ConfettiRain = ({
  count = 80,
  colors = DEFAULT_COLORS,
  minSize = 6,
  maxSize = 12,
  fallSpeed = 1,
  zIndex = 999999,
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationFrameId;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const createParticle = (initial = false) => ({
      x: Math.random() * width,
      y: initial ? Math.random() * height : -maxSize - Math.random() * 100,
      size: minSize + Math.random() * (maxSize - minSize),
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: (1.2 + Math.random() * 2.2) * fallSpeed,
      driftX: (Math.random() - 0.5) * 0.8,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.02 + Math.random() * 0.03,
      swayAmplitude: 0.6 + Math.random() * 1.2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.08,
      flipAngle: Math.random() * Math.PI * 2,
      flipSpeed: 0.05 + Math.random() * 0.1,
    });

    const particles = Array.from({ length: count }, () => createParticle(true));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.swayPhase += p.swaySpeed;
        p.y += p.speedY;
        p.x += p.driftX + Math.sin(p.swayPhase) * p.swayAmplitude;

        p.rotation += p.rotationSpeed;
        p.flipAngle += p.flipSpeed;

        if (p.y > height + p.size * 2) {
          particles[i] = createParticle(false);
          continue;
        }

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        const flipScale = Math.cos(p.flipAngle);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, flipScale);

        ctx.fillStyle = p.color;
        ctx.globalAlpha = flipScale >= 0 ? 0.95 : 0.65;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [count, colors, minSize, maxSize, fallSpeed]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex,
      }}
    />
  );
};

export default ConfettiRain;