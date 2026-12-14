
import { useEffect, useMemo, useRef, useState } from 'react';
import './HorizontalLoop.css';

const HorizontalLoop = ({
  marqueeText = 'SOFTWARE DEVELOPER ✦ SCIENCE ✦ ENGINEERING ✦ TECHNOLOGY ✦ DLUONGTA ✦ TSCEND ✦ ',
  speed = 2.5,
  mobileSpeed = 2.0,
}) => {
  const cleanText = useMemo(
    () => marqueeText.replace(/\s+$/, '') + '\u00A0',
    [marqueeText]
  );

  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const textRef = useRef(null);

  const [unitWidth, setUnitWidth] = useState(0);
  const [repeatCount, setRepeatCount] = useState(4);

  const repeatedText = useMemo(
    () => cleanText.repeat(repeatCount),
    [cleanText, repeatCount]
  );

  useEffect(() => {
    const container = containerRef.current;
    const textEl = textRef.current;

    if (!container || !textEl || !cleanText.length) return;

    let frameId;

    const updateMetrics = () => {
      cancelAnimationFrame(frameId);

      frameId = requestAnimationFrame(() => {
        const currentContainer = containerRef.current;
        const currentTextEl = textRef.current;

        if (!currentContainer || !currentTextEl) return;

        const textNode = currentTextEl.firstChild;

        if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return;
        if (textNode.length < cleanText.length + 1) return;

        const r1 = document.createRange();
        r1.setStart(textNode, 0);
        r1.setEnd(textNode, 1);

        const r2 = document.createRange();
        r2.setStart(textNode, cleanText.length);
        r2.setEnd(textNode, cleanText.length + 1);

        const singleWidth =
          r2.getBoundingClientRect().left - r1.getBoundingClientRect().left;

        const containerWidth =
          currentContainer.getBoundingClientRect().width;

        if (singleWidth > 0 && Number.isFinite(singleWidth)) {
          setUnitWidth((prev) =>
            Math.abs(prev - singleWidth) > 0.5 ? singleWidth : prev
          );

          const needed = Math.max(
            4,
            Math.ceil(containerWidth / singleWidth) + 2
          );

          setRepeatCount((prev) => prev !== needed ? needed : prev);
        }
      });
    };

    updateMetrics();

    if (document.fonts?.ready) {
      document.fonts.ready.then(updateMetrics);
    }

    let resizeObserver;

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateMetrics);
      resizeObserver.observe(container);
    }

    window.addEventListener('resize', updateMetrics);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateMetrics);
    };
  }, [cleanText]);

  useEffect(() => {
    const track = trackRef.current;

    if (!track || unitWidth <= 0) return;

    let rafId = 0;
    let previousTime = null;
    let offset = -unitWidth;

    track.style.transform = `translate3d(${offset}px, 0, 0)`;

    const animate = (time) => {
      if (previousTime === null) {
        previousTime = time;
        rafId = requestAnimationFrame(animate);
        return;
      }

      const delta = Math.min(time - previousTime, 32);
      previousTime = time;

      const isMobile = window.matchMedia('(max-width: 768px)').matches;
      const currentSpeed = isMobile ? mobileSpeed : speed;

      offset += currentSpeed * (delta / (1000 / 60));

      while (offset >= 0) {
        offset -= unitWidth;
      }

      track.style.transform = `translate3d(${offset}px, 0, 0)`;

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [unitWidth, speed, mobileSpeed]);

  return (
    <div
      ref={containerRef}
      className="horizontal-loop-jacket"
      style={{ visibility: unitWidth > 0 ? 'visible' : 'hidden' }}
      aria-hidden="true"
    >
      <div className="horizontal-loop-band">
        <div ref={trackRef} className="horizontal-loop-track">
          <span ref={textRef} className="horizontal-loop-text">
            {repeatedText}
          </span>
        </div>
      </div>
    </div>
  );
};

export default HorizontalLoop;