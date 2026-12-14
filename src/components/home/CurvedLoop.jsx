
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import './CurvedLoop.css';

const VIEWBOX_HEIGHT = 280;
const DISTANCE = 180;

const CurvedLoop = ({
  marqueeText = 'SOFTWARE DEVELOPER ✦ SCIENCE ✦ ENGINEERING ✦ TECHNOLOGY ✦ DLUONGTA ✦ TSCEND ✦ ',
  speed = 3.2,
  mobileSpeed = 4.0,
}) => {
  const cleanText = useMemo(
    () => marqueeText.replace(/\s+$/, '') + '\u00A0',
    [marqueeText]
  );

  const svgRef = useRef(null);
  const measureRef = useRef(null);
  const textPathRef = useRef(null);
  const offsetRef = useRef(0);

  const [spacing, setSpacing] = useState(0);
  const [viewBoxWidth, setViewBoxWidth] = useState(1440);

  const uid = useId().replace(/:/g, '');
  const pathId = `curve-${uid}`;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const updateViewBox = () => {
      const rect = svg.getBoundingClientRect();

      if (rect.width > 0 && rect.height > 0) {
        const nextWidth = Math.max(
          600,
          Math.round((rect.width / rect.height) * VIEWBOX_HEIGHT)
        );

        setViewBoxWidth((prev) =>
          Math.abs(prev - nextWidth) > 2 ? nextWidth : prev
        );
      }
    };

    updateViewBox();

    let resizeObserver;

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateViewBox);
      resizeObserver.observe(svg);
    }

    window.addEventListener('resize', updateViewBox);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateViewBox);
    };
  }, []);

  const pathD = useMemo(
    () => `M${-DISTANCE},215 Q${viewBoxWidth / 2},15 ${viewBoxWidth + DISTANCE},215`,
    [viewBoxWidth]
  );

  useEffect(() => {
    const element = measureRef.current;
    if (!element) return;

    let resizeObserver;
    let frameId;

    const measureText = () => {
      cancelAnimationFrame(frameId);

      frameId = requestAnimationFrame(() => {
        if (!measureRef.current) return;

        const length = measureRef.current.getComputedTextLength();

        if (length > 0 && Number.isFinite(length)) {
          setSpacing((previous) =>
            Math.abs(previous - length) > 0.1 ? length : previous
          );
        }
      });
    };

    measureText();

    if (document.fonts?.ready) {
      document.fonts.ready.then(measureText);
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(measureText);
      resizeObserver.observe(element);
    }

    window.addEventListener('resize', measureText);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measureText);
    };
  }, [cleanText, viewBoxWidth]);

  const repeatCount = useMemo(() => {
    if (!spacing) return 2;

    const estimatedPathLength = (viewBoxWidth + DISTANCE * 2) * 1.3;

    return Math.max(8, Math.ceil(estimatedPathLength / spacing) + 4);
  }, [spacing, viewBoxWidth]);

  const totalText = useMemo(
    () => cleanText.repeat(repeatCount),
    [cleanText, repeatCount]
  );

  useEffect(() => {
    const textPath = textPathRef.current;
    if (!textPath || spacing <= 0) return;

    let rafId = 0;
    let previousTime = null;

    let offset = -spacing;
    offsetRef.current = offset;

    textPath.setAttribute('startOffset', `${offset}px`);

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

      const movement = currentSpeed * (delta / (1000 / 60));

      offset = -spacing + ((offset + movement + spacing) % spacing);

      offsetRef.current = offset;
      textPath.setAttribute('startOffset', `${offset}px`);

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      previousTime = null;
    };
  }, [spacing, speed, mobileSpeed]);

  return (
    <div
      className="curved-loop-jacket"
      style={{ visibility: spacing > 0 ? 'visible' : 'hidden' }}
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        className="curved-loop-svg"
        viewBox={`0 0 ${viewBoxWidth} ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <path id={pathId} d={pathD} fill="none" />

          <linearGradient
            id={`gradient-${uid}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#ff6a00" />
            <stop offset="35%" stopColor="#ff477e" />
            <stop offset="70%" stopColor="#c026d3" />
            <stop offset="100%" stopColor="#7138ff" />
          </linearGradient>
        </defs>

        <text
          ref={measureRef}
          className="curved-loop-measure"
          xmlSpace="preserve"
        >
          {cleanText}
        </text>

        {spacing > 0 && (
          <>
            <use
              href={`#${pathId}`}
              className="curved-loop-band"
              stroke={`url(#gradient-${uid})`}
            />

            <text className="curved-loop-text">
              <textPath
                ref={textPathRef}
                href={`#${pathId}`}
                startOffset={`${-spacing}px`}
                method="align"
                spacing="exact"
                xmlSpace="preserve"
              >
                {totalText}
              </textPath>
            </text>
          </>
        )}
      </svg>
    </div>
  );
};

export default CurvedLoop;