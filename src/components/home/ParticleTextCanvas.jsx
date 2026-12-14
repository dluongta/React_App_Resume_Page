import { useEffect, useRef, useState } from "react";
import styles from "./ParticleTextCanvas.module.css";

export default function ParticleTextCanvas() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const rainCanvasRef = useRef(null);
  const particlesRef = useRef([]);
  const particlePoolRef = useRef([]);
  const rainDropsRef = useRef([]);
  const rafRef = useRef(null);
  const timeoutRef = useRef(null);
  const resizeTimeoutRef = useRef(null);
  const lastRainDrawTimeRef = useRef(0);

  const sequenceRef = useRef([]);
  const seqIndexRef = useRef(0);
  const useAccentRef = useRef(false);

  const [accentLabel, setAccentLabel] = useState("ON");

  useEffect(() => {
    const rootEl = rootRef.current;
    const canvas = canvasRef.current;
    const rainCanvas = rainCanvasRef.current;
    if (!rootEl || !canvas || !rainCanvas) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    const rainCtx = rainCanvas.getContext("2d", { alpha: true });

    const formDuration = 1400;
    const holdDuration = 1200;

    const textsUnaccented = [
      "3",
      "2",
      "1",
      "HAPPY",
      "BIRTHDAY",
      "09/01/2003",
      "DINH LUONG TA",
      "DLUONGTA",
    ];
    const textsAccented = [
      "3",
      "2",
      "1",
      "CHÚC MỪNG",
      "SINH NHẬT",
      "09/01/2003",
      "ĐÌNH LƯƠNG TẠ",
      "DLUONGTA",
    ];

    const rainFontSize = 18;
    const rainString = "DINHLUONGTA ";
    const rainColors = ["#9370db", "#ff69b4", "#ffa600", "#00aeef"];
    const rainUpdateInterval = 60;
    const dropsPerColumn = 2;

    let logicalW = Math.max(1, rootEl.clientWidth || window.innerWidth);
    let logicalH = Math.max(1, rootEl.clientHeight || window.innerHeight);
    let scaleX = 1;
    let scaleY = 1;
    let currentRainColumns = 0;
    let hasInitialized = false;

    const off = document.createElement("canvas");
    const offCtx = off.getContext("2d", { willReadFrequently: true });

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const lerp = (a, b, t) => a + (b - a) * t;

    const getParticleSize = () => (logicalW < 768 ? 2.3 : 2.0);

    class Particle {
      constructor(x = 0, y = 0) {
        this.init(x, y);
      }

      init(x, y) {
        this.x = x;
        this.y = y;
        this.tx = x;
        this.ty = y;
        this.size = getParticleSize();
        this.phase = 2;
        this.startX = x;
        this.startY = y;
        this.startTime = 0;
        this.duration = formDuration;
        this.alpha = 1;
        this.startAlpha = 1;
        this.targetAlpha = 1;
        this.color = "#fff";
      }

      to(targetX, targetY, now, dur = formDuration, targetAlpha = 1) {
        this.phase = 0;
        this.startX = this.x;
        this.startY = this.y;
        this.tx = targetX;
        this.ty = targetY;
        this.startTime = now;
        this.duration = dur;

        const hue = 200 + Math.random() * 140;
        this.color = `hsla(${hue}, 85%, ${55 + Math.random() * 10}%, 1)`;

        this.startAlpha = this.alpha;
        this.targetAlpha = targetAlpha;
      }

      update(now) {
        if (this.phase === 0) {
          const t = Math.min(1, (now - this.startTime) / this.duration);
          const e = easeOutCubic(t);
          this.x = lerp(this.startX, this.tx, e);
          this.y = lerp(this.startY, this.ty, e);
          this.alpha = lerp(this.startAlpha, this.targetAlpha, e);
          if (t >= 1) this.phase = 2;
        } else {
          this.y += Math.sin(now / 800 + this.x * 0.001) * 0.02;
          this.alpha = this.targetAlpha;
        }
      }
    }

    function createOrReuseParticle(x, y) {
      let p;
      if (particlePoolRef.current.length > 0) {
        p = particlePoolRef.current.pop();
        p.init(x, y);
      } else {
        p = new Particle(x, y);
      }
      return p;
    }

    function syncRainDrops(nextColumns) {
      if (currentRainColumns === 0 || rainDropsRef.current.length === 0) {
        const totalDrops = nextColumns * dropsPerColumn;
        rainDropsRef.current = Array.from({ length: totalDrops }, (_, index) => ({
          x: index % nextColumns,
          y: Math.floor(Math.random() * -60),
          color: rainColors[Math.floor(Math.random() * rainColors.length)],
        }));
      } else if (nextColumns > currentRainColumns) {
        for (let col = currentRainColumns; col < nextColumns; col++) {
          for (let d = 0; d < dropsPerColumn; d++) {
            rainDropsRef.current.push({
              x: col,
              y: Math.floor(Math.random() * -60),
              color: rainColors[Math.floor(Math.random() * rainColors.length)],
            });
          }
        }
      } else if (nextColumns < currentRainColumns) {
        rainDropsRef.current = rainDropsRef.current.filter(
          (drop) => drop.x < nextColumns
        );
      }
      currentRainColumns = nextColumns;
    }

    function buildTargetsForText(text) {
      const isMobile = logicalW < 768;

      const offW = 1600;
      const offH = 600;
      off.width = offW;
      off.height = offH;
      offCtx.clearRect(0, 0, offW, offH);

      let fontSize;
      if (text.length <= 3) {
        fontSize = 300;
      } else if (isMobile && text.length >= 12) {
        fontSize = 145;
      } else if (isMobile && text.length >= 8) {
        fontSize = 155;
      } else {
        fontSize = 130;
      }

      offCtx.font = `bold ${fontSize}px "Segoe UI", "Roboto", Arial`;
      const textWidth = offCtx.measureText(text).width;

      if (textWidth > offW - 60) {
        fontSize = Math.floor(fontSize * ((offW - 60) / textWidth));
        offCtx.font = `bold ${fontSize}px "Segoe UI", "Roboto", Arial`;
      }

      offCtx.textBaseline = "middle";
      offCtx.textAlign = "center";
      offCtx.fillStyle = "#fff";
      offCtx.fillText(text, offW / 2, offH / 2);

      const img = offCtx.getImageData(0, 0, offW, offH);
      const data = img.data;
      const targets = [];

      let sampleGap = 4;
      if (isMobile) {
        sampleGap = 5;
      }
      if (isMobile && text.length >= 8) {
        sampleGap = 8;
      }
      if (isMobile && text.length >= 12) {
        sampleGap = 11;
      }

      const screenPadding = isMobile ? 20 : 80;
      const maxAllowedWidth = Math.max(80, logicalW - screenPadding);

      let minX = offW;
      let maxX = 0;
      for (let y = 0; y < offH; y += sampleGap) {
        for (let x = 0; x < offW; x += sampleGap) {
          if (data[(y * offW + x) * 4 + 3] > 120) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
          }
        }
      }
      const drawnWidth = maxX - minX;

      let scale = 1;
      if (drawnWidth > 0 && drawnWidth > maxAllowedWidth) {
        scale = maxAllowedWidth / drawnWidth;
      }

      for (let y = 0; y < offH; y += sampleGap) {
        for (let x = 0; x < offW; x += sampleGap) {
          const idx = (y * offW + x) * 4;
          const alpha = data[idx + 3];
          if (alpha > 120) {
            const offsetX = (x - offW / 2) * scale;
            const offsetY = (y - offH / 2) * scale;
            const tx = logicalW / 2 + offsetX;
            const ty = logicalH / 2 + offsetY;
            targets.push({ x: tx, y: ty });
          }
        }
      }
      return targets;
    }

    function buildSequence(resetIndex = false) {
      const arr = useAccentRef.current ? textsAccented : textsUnaccented;
      sequenceRef.current = arr.map((t) => buildTargetsForText(t));
      if (resetIndex || seqIndexRef.current >= sequenceRef.current.length) {
        seqIndexRef.current = 0;
      }
    }

    function initParticles(count) {
      particlesRef.current = [];
      for (let i = 0; i < count; i++) {
        const px = Math.random() * logicalW;
        const py = Math.random() * logicalH;
        const p = createOrReuseParticle(px, py);
        p.phase = 2;
        particlesRef.current.push(p);
      }
    }

    function assignToTargets(targets, now) {
      if (!targets || !targets.length) return;
      const particles = particlesRef.current;
      const isMobile = logicalW < 768;

      if (particles.length < targets.length) {
        const need = targets.length - particles.length;
        for (let i = 0; i < need; i++) {
          const px = Math.random() * logicalW;
          const py = Math.random() * logicalH;
          const p = createOrReuseParticle(px, py);
          p.alpha = 0;
          particles.push(p);
        }
      }

      const cx = logicalW / 2;
      const cy = logicalH / 2;

      particles.sort(
        (a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)
      );
      targets.sort(
        (a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)
      );

      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        const p = particles[i];
        const angle = Math.random() * Math.PI * 2;
        const radius = isMobile ? Math.random() * 0.5 : Math.random() * 1.2;

        p.to(
          t.x + Math.cos(angle) * radius,
          t.y + Math.sin(angle) * radius,
          now,
          formDuration + Math.random() * 200,
          1
        );
      }

      for (let i = targets.length; i < particles.length; i++) {
        const t = targets[i % targets.length];
        const p = particles[i];
        const angle = Math.random() * Math.PI * 2;
        const radius = 2 + Math.random() * 5;

        p.to(
          t.x + Math.cos(angle) * radius,
          t.y + Math.sin(angle) * radius,
          now,
          formDuration + Math.random() * 200,
          0
        );
      }
    }

    function runNextStage() {
      const sequence = sequenceRef.current;
      if (!sequence.length) return;

      const now = performance.now();
      const targets = sequence[seqIndexRef.current];
      assignToTargets(targets, now);

      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        seqIndexRef.current = (seqIndexRef.current + 1) % sequence.length;
        runNextStage();
      }, formDuration + holdDuration);
    }

    function drawRain(now) {
      if (now - lastRainDrawTimeRef.current < rainUpdateInterval) return;
      lastRainDrawTimeRef.current = now;

      rainCtx.save();
      rainCtx.setTransform(1, 0, 0, 1, 0, 0);
      rainCtx.globalCompositeOperation = "destination-out";
      rainCtx.fillStyle = "rgba(0, 0, 0, 0.075)";
      rainCtx.fillRect(0, 0, rainCanvas.width, rainCanvas.height);
      rainCtx.restore();

      rainCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      rainCtx.globalCompositeOperation = "source-over";
      rainCtx.font = `bold ${rainFontSize}px monospace`;
      rainCtx.textAlign = "center";

      const drops = rainDropsRef.current;
      for (let i = 0; i < drops.length; i++) {
        const drop = drops[i];

        if (drop.y >= 0) {
          const charIndex = drop.y % rainString.length;
          const text = rainString.charAt(charIndex);

          rainCtx.fillStyle = drop.color;
          rainCtx.shadowColor = drop.color;
          rainCtx.fillText(text, drop.x * rainFontSize, drop.y * rainFontSize);
          rainCtx.shadowBlur = 0;
        }

        if (drop.y * rainFontSize > logicalH) {
          drop.y = Math.floor(Math.random() * -3);
          drop.color = rainColors[Math.floor(Math.random() * rainColors.length)];
        } else {
          drop.y++;
        }
      }
    }

    function render(now) {
      const isMobile = logicalW < 768;

      drawRain(now);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

      const particles = particlesRef.current;

      for (let i = 0; i < particles.length; i++) {
        particles[i].update(now);
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const auraAlpha = isMobile ? 0.4 : 0.5;
      const auraMultiplier = isMobile ? 2.2 : 2.6;
      const coreAlpha = isMobile ? 0.9 : 0.6;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.alpha <= 0.05) continue;

        ctx.globalAlpha = p.alpha * auraAlpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * auraMultiplier, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.alpha <= 0.05) continue;

        ctx.globalAlpha = p.alpha * coreAlpha;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      rafRef.current = requestAnimationFrame(render);
    }

    const startSequence = () => {
      buildSequence(true);
      const maxCount = Math.max(...sequenceRef.current.map((a) => a.length));

      if (particlesRef.current.length > 0) {
        particlePoolRef.current.push(...particlesRef.current);
        particlesRef.current = [];
      }

      initParticles(Math.min(3000, maxCount + 200));
      seqIndexRef.current = 0;
      runNextStage();
    };

    const syncCanvasSize = (rebuild) => {
      const rect = rootEl.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width || window.innerWidth));
      const nextH = Math.max(1, Math.round(rect.height || window.innerHeight));

      const rawDPR = window.devicePixelRatio || 1;
      const targetDPR = Math.min(Math.max(rawDPR, 1), 2);
      const maxPixels = 3840 * 2160;
      const currentPixels = nextW * nextH * targetDPR * targetDPR;
      const pixelCapScale =
        currentPixels > maxPixels ? Math.sqrt(maxPixels / currentPixels) : 1;
      const effectiveDPR = Math.min(
        targetDPR * pixelCapScale,
        8192 / nextW,
        8192 / nextH
      );

      const backingW = Math.max(1, Math.round(nextW * effectiveDPR));
      const backingH = Math.max(1, Math.round(nextH * effectiveDPR));

      if (
        hasInitialized &&
        nextW === logicalW &&
        nextH === logicalH &&
        backingW === canvas.width &&
        backingH === canvas.height
      ) {
        return;
      }

      const prevW = logicalW;
      const prevH = logicalH;
      const prevBackingW = rainCanvas.width;
      const prevBackingH = rainCanvas.height;

      let rainSnapshot = null;
      if (hasInitialized && prevBackingW > 0 && prevBackingH > 0) {
        rainSnapshot = document.createElement("canvas");
        rainSnapshot.width = prevBackingW;
        rainSnapshot.height = prevBackingH;
        const snapCtx = rainSnapshot.getContext("2d");
        snapCtx.drawImage(rainCanvas, 0, 0);
      }

      logicalW = nextW;
      logicalH = nextH;
      scaleX = backingW / logicalW;
      scaleY = backingH / logicalH;

      canvas.width = backingW;
      canvas.height = backingH;
      canvas.style.width = `${logicalW}px`;
      canvas.style.height = `${logicalH}px`;
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

      rainCanvas.width = backingW;
      rainCanvas.height = backingH;
      rainCanvas.style.width = `${logicalW}px`;
      rainCanvas.style.height = `${logicalH}px`;
      rainCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

      if (rainSnapshot) {
        rainCtx.save();
        rainCtx.globalCompositeOperation = "source-over";
        rainCtx.drawImage(
          rainSnapshot,
          0,
          0,
          prevBackingW,
          prevBackingH,
          0,
          0,
          prevW,
          prevH
        );
        rainCtx.restore();
      }

      const rainColumns = Math.floor(logicalW / rainFontSize) + 1;
      syncRainDrops(rainColumns);

      particlesRef.current.forEach((p) => {
        p.size = getParticleSize();
      });

      const isMobileBarResize =
        hasInitialized &&
        logicalW < 768 &&
        prevW === logicalW &&
        Math.abs(logicalH - prevH) < 160;

      hasInitialized = true;

      if (rebuild && !isMobileBarResize) {
        clearTimeout(resizeTimeoutRef.current);
        resizeTimeoutRef.current = setTimeout(() => {
          buildSequence(false);
          const targets = sequenceRef.current[seqIndexRef.current];
          if (targets) assignToTargets(targets, performance.now());
        }, 120);
      }
    };

    const handleResize = () => syncCanvasSize(true);

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(rootEl);
    }
    window.addEventListener("resize", handleResize);

    syncCanvasSize(false);
    startSequence();
    rafRef.current = requestAnimationFrame(render);

    canvasRef.current.__startSequence = startSequence;

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(rafRef.current);
      clearTimeout(timeoutRef.current);
      clearTimeout(resizeTimeoutRef.current);
    };
  }, []);

  const handleRestart = () => {
    clearTimeout(timeoutRef.current);
    if (canvasRef.current && canvasRef.current.__startSequence) {
      canvasRef.current.__startSequence();
    }
  };

  const handleToggleAccent = () => {
    useAccentRef.current = !useAccentRef.current;
    setAccentLabel(useAccentRef.current ? "OFF" : "ON");
    handleRestart();
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.overlay} style={{ top: 10, left: 10 }}>
        <div className={styles.overlayContent}>
          <div className={styles.title}>DLUONGTA PARTICLE TEXT</div>
          <div className={styles.small}>
            3 → 2 → 1 → HAPPY BIRTHDAY → 09/01/2003 → DINH LUONG TA → DLUONGTA
          </div>
          <div className={styles.controls}>
            <button className={styles.button} onClick={handleRestart}>
              Restart
            </button>
            <button className={styles.button} onClick={handleToggleAccent}>
              Accented Text: {accentLabel}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.canvasContainer}>
        <canvas ref={rainCanvasRef} className={styles.rainCanvas} />
        <canvas ref={canvasRef} className={styles.particleCanvas} />
      </div>

      <div className={styles.hint} style={{ bottom: 10, left: 10 }}>
        Website created by DINH LUONG TA using the Particle Text Canvas effect.
      </div>
    </div>
  );
}