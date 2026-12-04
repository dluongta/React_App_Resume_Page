import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import './Hero.css';
import heroImage1 from '../../assets/logo-2.png';
import heroImage2 from '../../assets/logo-3.png';
import heroImage3 from '../../assets/hexagon-main.png';

const Hero = ({
  image1Src = heroImage1,
  image1Alt = 'Technology Devices',
  image2Src = heroImage2,
  image2Alt = 'Hero Image',
  image3Src = heroImage3,
  image3Alt = 'Hero Image',
  image4Src = heroImage1,
  image4Alt = 'Hero Image',
  image5Src = heroImage2,
  image5Alt = 'Hero Image',
  image6Src = heroImage3,
  image6Alt = 'Hero Image',
  image7Src = heroImage1,
  image7Alt = 'Hero Image',
  image8Src = heroImage2,
  image8Alt = 'Hero Image',
  image9Src = heroImage3,
  image9Alt = 'Hero Image',
  image10Src = heroImage1,
  image10Alt = 'Hero Image',
  image11Src = heroImage2,
  image11Alt = 'Hero Image',
  image12Src = heroImage3,
  image12Alt = 'Hero Image',
  speed = 120,
  mobileSpeed = 85,
}) => {
  const containerRef = useRef(null);
  const track1Ref = useRef(null);
  const track2Ref = useRef(null);
  const paused1Ref = useRef(false);
  const paused2Ref = useRef(false);

  const [layout, setLayout] = useState({
    repeatCount: 2,
    itemWidth: 180,
    itemHeight: 120,
    gap: 24,
  });

  const row1Images = useMemo(
    () => [
      { src: image1Src, alt: image1Alt },
      { src: image2Src, alt: image2Alt },
      { src: image3Src, alt: image3Alt },
      { src: image4Src, alt: image4Alt },
      { src: image5Src, alt: image5Alt },
      { src: image6Src, alt: image6Alt },
    ],
    [
      image1Src,
      image1Alt,
      image2Src,
      image2Alt,
      image3Src,
      image3Alt,
      image4Src,
      image4Alt,
      image5Src,
      image5Alt,
      image6Src,
      image6Alt,
    ]
  );

  const row2Images = useMemo(
    () => [
      { src: image7Src, alt: image7Alt },
      { src: image8Src, alt: image8Alt },
      { src: image9Src, alt: image9Alt },
      { src: image10Src, alt: image10Alt },
      { src: image11Src, alt: image11Alt },
      { src: image12Src, alt: image12Alt },
    ],
    [
      image7Src,
      image7Alt,
      image8Src,
      image8Alt,
      image9Src,
      image9Alt,
      image10Src,
      image10Alt,
      image11Src,
      image11Alt,
      image12Src,
      image12Alt,
    ]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateLayout = () => {
      const visibleWidth = Math.max(
        container.getBoundingClientRect().width,
        window.innerWidth
      );
      const isMobile = window.innerWidth <= 768;
      const itemWidth = isMobile ? 140 : 180;
      const itemHeight = isMobile ? 96 : 120;
      const gap = isMobile ? 16 : 24;
      const baseSetWidth = row1Images.length * (itemWidth + gap);
      const repeatCount = Math.max(2, Math.ceil(visibleWidth / baseSetWidth) + 1);

      setLayout((prev) =>
        prev.repeatCount === repeatCount &&
        prev.itemWidth === itemWidth &&
        prev.itemHeight === itemHeight &&
        prev.gap === gap
          ? prev
          : { repeatCount, itemWidth, itemHeight, gap }
      );
    };

    updateLayout();

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateLayout);
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', updateLayout);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateLayout);
    };
  }, [row1Images.length]);

  const trackRow1 = useMemo(
    () => Array.from({ length: layout.repeatCount * 2 }, () => row1Images).flat(),
    [row1Images, layout.repeatCount]
  );

  const trackRow2 = useMemo(
    () => Array.from({ length: layout.repeatCount * 2 }, () => row2Images).flat(),
    [row2Images, layout.repeatCount]
  );

  const itemStep = layout.itemWidth + layout.gap;
  const loopWidth1 = layout.repeatCount * row1Images.length * itemStep;
  const loopWidth2 = layout.repeatCount * row2Images.length * itemStep;

  useEffect(() => {
    const track1 = track1Ref.current;
    const track2 = track2Ref.current;

    if (!track1 || !track2 || loopWidth1 <= 0 || loopWidth2 <= 0) return;

    let rafId = 0;
    let lastTime = null;
    let offset1 = 0;
    let offset2 = -loopWidth2;

    track1.style.transform = `translate3d(${offset1}px, 0, 0)`;
    track2.style.transform = `translate3d(${offset2}px, 0, 0)`;

    const animate = (time) => {
      if (lastTime === null) {
        lastTime = time;
        rafId = requestAnimationFrame(animate);
        return;
      }

      const delta = Math.min(time - lastTime, 32) / 1000;
      lastTime = time;

      const currentSpeed = window.innerWidth <= 768 ? mobileSpeed : speed;

      if (!paused1Ref.current) {
        offset1 -= currentSpeed * delta;
        while (offset1 <= -loopWidth1) {
          offset1 += loopWidth1;
        }
        track1.style.transform = `translate3d(${offset1}px, 0, 0)`;
      }

      if (!paused2Ref.current) {
        offset2 += currentSpeed * delta;
        while (offset2 >= 0) {
          offset2 -= loopWidth2;
        }
        track2.style.transform = `translate3d(${offset2}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [loopWidth1, loopWidth2, speed, mobileSpeed]);

  const itemStyle = {
    width: `${layout.itemWidth}px`,
    minWidth: `${layout.itemWidth}px`,
    maxWidth: `${layout.itemWidth}px`,
    height: `${layout.itemHeight}px`,
    marginRight: `${layout.gap}px`,
  };

  return (
    <div ref={containerRef} className="hero-header78">
      <div className="hero-content2">
        <div
          className="hero-row-container1 hero-mask-horizontal"
          onMouseEnter={() => {
            paused1Ref.current = true;
          }}
          onMouseLeave={() => {
            paused1Ref.current = false;
          }}
        >
          <div
            ref={track1Ref}
            className="hero-marquee-track"
            style={{ width: `${loopWidth1 * 2}px`, maxWidth: 'none' }}
          >
            {trackRow1.map((img, index) => (
              <div
                key={`r1-${index}`}
                className="hero-marquee-item"
                style={itemStyle}
              >
                <img
                  alt={img.alt}
                  src={img.src}
                  className="hero-marquee-image"
                  draggable="false"
                />
              </div>
            ))}
          </div>
        </div>

        <div
          className="hero-row-container2 hero-mask-horizontal"
          onMouseEnter={() => {
            paused2Ref.current = true;
          }}
          onMouseLeave={() => {
            paused2Ref.current = false;
          }}
        >
          <div
            ref={track2Ref}
            className="hero-marquee-track"
            style={{ width: `${loopWidth2 * 2}px`, maxWidth: 'none' }}
          >
            {trackRow2.map((img, index) => (
              <div
                key={`r2-${index}`}
                className="hero-marquee-item"
                style={itemStyle}
              >
                <img
                  alt={img.alt}
                  src={img.src}
                  className="hero-marquee-image"
                  draggable="false"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

Hero.propTypes = {
  image1Src: PropTypes.string,
  image1Alt: PropTypes.string,
  image2Src: PropTypes.string,
  image2Alt: PropTypes.string,
  image3Src: PropTypes.string,
  image3Alt: PropTypes.string,
  image4Src: PropTypes.string,
  image4Alt: PropTypes.string,
  image5Src: PropTypes.string,
  image5Alt: PropTypes.string,
  image6Src: PropTypes.string,
  image6Alt: PropTypes.string,
  image7Src: PropTypes.string,
  image7Alt: PropTypes.string,
  image8Src: PropTypes.string,
  image8Alt: PropTypes.string,
  image9Src: PropTypes.string,
  image9Alt: PropTypes.string,
  image10Src: PropTypes.string,
  image10Alt: PropTypes.string,
  image11Src: PropTypes.string,
  image11Alt: PropTypes.string,
  image12Src: PropTypes.string,
  image12Alt: PropTypes.string,
  heading1: PropTypes.string,
  content1: PropTypes.string,
  action1: PropTypes.string,
  action2: PropTypes.string,
  speed: PropTypes.number,
  mobileSpeed: PropTypes.number,
};

export default Hero;