import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const LEAF_COLORS = [
  '#fa7238',
  '#fd7c3c',
  '#f3712c',
  '#fe722b',
  '#f87e46',
  '#ff722b',
  '#f1792e',
];

const MAPLE_RIGHT_POINTS = [
  [0.15, -0.65],
  [0.32, -0.72],
  [0.24, -0.35],
  [0.58, -0.52],
  [0.62, -0.32],
  [0.95, -0.28],
  [0.72, -0.02],
  [0.8, 0.1],
  [0.42, 0.14],
  [0.64, 0.34],
  [0.46, 0.42],
  [0.5, 0.54],
  [0.12, 0.46],
];

const FallingLeaves = ({ count = 30, speed = 3, wind = 0.5 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const setCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setCanvasSize();

    // const leafCount = width <= 768 ? Math.floor(count * 0.55) : count;
    // const leafCount = count;
    const leafCount = width <= 768 ? 20 : count;
    const createLeaf = (randomY = false) => {
    const type = Math.random() < 0.5 ? 'maple' : 'regular';
    //   const size =
    //     type === 'maple'
    //       ? Math.random() * 8 + 10
    //       : Math.random() * 8 + 10;
    
    const size = type === 'maple' ? 13 : 13;

      return {
        type,
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -size * 2,
        size,
        vy: (Math.random() * 0.8 + 0.7) * speed,
        vx: (Math.random() - 0.3) * 0.8 + wind,
        // opacity: Math.random() * 0.25 + 0.75,
        opacity: 1,
        color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
        swingAngle: Math.random() * Math.PI * 2,
        swingSpeed: Math.random() * 0.025 + 0.012,
        swingRange: Math.random() * 1.4 + 0.6,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.04,
        flipAngle: Math.random() * Math.PI * 2,
        flipSpeed: Math.random() * 0.03 + 0.015,
      };
    };

    const leaves = Array.from({ length: leafCount }, () => createLeaf(true));

    const drawRegularLeaf = (leaf) => {
      const s = leaf.size;

      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.7, -s * 0.4, s * 0.7, s * 0.4, 0, s);
      ctx.bezierCurveTo(-s * 0.7, s * 0.4, -s * 0.7, -s * 0.4, 0, -s);
      ctx.closePath();

      ctx.globalAlpha = leaf.opacity;
      ctx.fillStyle = leaf.color;
      ctx.shadowColor = 'rgba(154, 52, 18, 0.3)';
      ctx.shadowBlur = 4;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -s * 0.75);
      ctx.lineTo(0, s * 1.25);
      ctx.strokeStyle = 'rgba(124, 45, 18, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const drawMapleLeaf = (leaf) => {
      const s = leaf.size;

      ctx.beginPath();
      ctx.moveTo(0, -s);

      for (let i = 0; i < MAPLE_RIGHT_POINTS.length; i++) {
        const [px, py] = MAPLE_RIGHT_POINTS[i];
        ctx.lineTo(px * s, py * s);
      }

      ctx.lineTo(0, 0.55 * s);

      for (let i = MAPLE_RIGHT_POINTS.length - 1; i >= 0; i--) {
        const [px, py] = MAPLE_RIGHT_POINTS[i];
        ctx.lineTo(-px * s, py * s);
      }

      ctx.closePath();

      ctx.globalAlpha = leaf.opacity;
      ctx.fillStyle = leaf.color;
      ctx.shadowColor = 'rgba(154, 52, 18, 0.3)';
      ctx.shadowBlur = 4;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 1.05 * s);
      ctx.lineTo(0, -0.8 * s);
      ctx.moveTo(0, 0.32 * s);
      ctx.lineTo(0.7 * s, -0.2 * s);
      ctx.moveTo(0, 0.32 * s);
      ctx.lineTo(-0.7 * s, -0.2 * s);
      ctx.moveTo(0, 0.42 * s);
      ctx.lineTo(0.42 * s, 0.36 * s);
      ctx.moveTo(0, 0.42 * s);
      ctx.lineTo(-0.42 * s, 0.36 * s);

      ctx.strokeStyle = 'rgba(124, 45, 18, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const drawLeaf = (leaf) => {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rotation);
      ctx.scale(1, Math.cos(leaf.flipAngle) * 0.65 + 0.35);

      if (leaf.type === 'maple') {
        drawMapleLeaf(leaf);
      } else {
        drawRegularLeaf(leaf);
      }

      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i];

        l.swingAngle += l.swingSpeed;
        l.rotation += l.rotationSpeed;
        l.flipAngle += l.flipSpeed;

        l.y += l.vy;
        l.x += l.vx + Math.sin(l.swingAngle) * l.swingRange;

        if (l.y > height + l.size * 2) {
          l.y = -l.size * 2;
          l.x = Math.random() * width;
        }
        if (l.x > width + l.size * 2) {
          l.x = -l.size * 2;
        } else if (l.x < -l.size * 2) {
          l.x = width + l.size * 2;
        }

        drawLeaf(l);
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    window.addEventListener('resize', setCanvasSize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', setCanvasSize);
    };
  }, [count, speed, wind]);

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 999999,
      }}
    />,
    document.body
  );
};

export default FallingLeaves;