import React, { useEffect, useRef } from 'react';

const SlashTrail = ({
  color = '#ff083a',
  coreColor = '#ffffff',
  maxWidth = 20,
  lifetime = 240,
}) => {
  const canvasRef = useRef(null);
  const isMobile = typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768);

  useEffect(() => {
    if (isMobile) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let points = [];
    let isNewStroke = true;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const addPoint = (x, y) => {
      const now = performance.now();
      const lastPoint = points[points.length - 1];

      if (lastPoint && !isNewStroke) {
        const dist = Math.hypot(x - lastPoint.x, y - lastPoint.y);
        if (dist < 2) return;
      }

      points.push({ x, y, time: now, newStroke: isNewStroke });
      isNewStroke = false;
    };

    const handleMouseMove = (e) => {
      addPoint(e.clientX, e.clientY);
    };

    const handleMouseLeave = () => {
      isNewStroke = true;
    };

    const handleTouchStart = (e) => {
      isNewStroke = true;
      if (e.touches.length > 0) {
        addPoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        addPoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleTouchEnd = () => {
      isNewStroke = true;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);

    // Hàm vẽ 1 nét chém thuôn nhọn 2 đầu
    const drawBlade = (strokePoints, now, widthScale, fillStyle, glowBlur) => {
      if (strokePoints.length < 2) return;

      const leftSide = [];
      const rightSide = [];

      for (let i = 0; i < strokePoints.length; i++) {
        const p = strokePoints[i];
        const age = now - p.time;
        const lifeRatio = Math.max(0, 1 - age / lifetime);

        // Tính vector hướng để lấy pháp tuyến mở rộng độ dày vết chém
        const prev = strokePoints[Math.max(0, i - 1)];
        const next = strokePoints[Math.min(strokePoints.length - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;

        const nx = -dy / len;
        const ny = dx / len;

        const tipTaper = i === strokePoints.length - 1 ? 0 : 1;
        const thicknessCurve = Math.sqrt(lifeRatio);
        const halfWidth = (maxWidth / 2) * widthScale * thicknessCurve * tipTaper;
        leftSide.push({ x: p.x + nx * halfWidth, y: p.y + ny * halfWidth });
        rightSide.push({ x: p.x - nx * halfWidth, y: p.y - ny * halfWidth });
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(strokePoints[0].x, strokePoints[0].y);

      for (let i = 1; i < leftSide.length; i++) {
        ctx.lineTo(leftSide[i].x, leftSide[i].y);
      }
      for (let i = rightSide.length - 1; i >= 0; i--) {
        ctx.lineTo(rightSide[i].x, rightSide[i].y);
      }

      ctx.closePath();
      ctx.fillStyle = fillStyle;
      if (glowBlur > 0) {
        ctx.shadowColor = color;
        ctx.shadowBlur = glowBlur;
      }
      ctx.fill();
      ctx.restore();
    };

    // Vòng lặp render 60fps
    const render = () => {
      const now = performance.now();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      points = points.filter((p) => now - p.time < lifetime);

      if (points.length >= 2) {
        const strokes = [];
        let currentStroke = [];

        for (const p of points) {
          if (p.newStroke && currentStroke.length > 0) {
            strokes.push(currentStroke);
            currentStroke = [];
          }
          currentStroke.push(p);
        }
        if (currentStroke.length > 0) {
          strokes.push(currentStroke);
        }

        for (const stroke of strokes) {
          drawBlade(stroke, now, 1, color, 28);
          drawBlade(stroke, now, 0.6, coreColor, 0);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [color, coreColor, maxWidth, lifetime]);

  if (isMobile) return null;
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
        zIndex: 9999,
      }}
    />
  );
};

export default SlashTrail;