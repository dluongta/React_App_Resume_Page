import { React, useEffect, useState } from 'react';
import logo from '../../assets/logo-3.png';
import GalaxyAnimation from './GalaxyAnimation';
import lumindLogo from '../../assets/logo-1.png';
import Hero from './Hero';
import CustomVideoPlayer from './CustomVideoPlayer';
import caption_logo from '../../assets/caption_logo.vtt';
import caption_logo_1 from '../../assets/caption_logo_1.vtt';
import bgLogoVideo from '../../assets/logo.mp4';
import ParticleTextCanvas from "./ParticleTextCanvas";
import hexagonImg from '../../assets/hexagon-main.png';
import CustomMusicPlayer from './CustomMusicPlayer';
import bgMusic from '../../assets/remix_background_music.mp3';
import bgIntroVideo from '../../assets/introVideo.mp4';
import CurvedLoop from './CurvedLoop';
import Globe3D from './Globe3D';
import HorizontalLoop from './HorizontalLoop';
// import SpiralGalaxy from './SpiralGalaxy';

const BRANDING_SPARKLES = [
  { type: 'star', left: '6%', size: 16, duration: 1.6, floatDuration: 4.2, phase: 0.00 },
  { type: 'dot', left: '14%', size: 5, duration: 1.4, floatDuration: 3.6, phase: 0.55 },
  { type: 'star', left: '24%', size: 14, duration: 1.9, floatDuration: 4.8, phase: 0.18 },
  { type: 'dot', left: '33%', size: 6, duration: 1.7, floatDuration: 3.9, phase: 0.73 },
  { type: 'star', left: '44%', size: 15, duration: 1.5, floatDuration: 4.5, phase: 0.36 },
  { type: 'dot', left: '53%', size: 4, duration: 1.3, floatDuration: 3.5, phase: 0.91 },
  { type: 'star', left: '62%', size: 16, duration: 1.8, floatDuration: 4.6, phase: 0.09 },
  { type: 'dot', left: '71%', size: 5, duration: 1.6, floatDuration: 4.0, phase: 0.64 },
  { type: 'star', left: '80%', size: 14, duration: 1.7, floatDuration: 4.4, phase: 0.27 },
  { type: 'dot', left: '88%', size: 6, duration: 1.5, floatDuration: 3.8, phase: 0.82 },
  { type: 'star', left: '94%', size: 15, duration: 1.9, floatDuration: 4.7, phase: 0.45 },
];

export const Branding = ({ className }) => {
  const data = [
    {
      id: "01",
      heading: "Digital Branding",
      desc: "I always want to create quality products.",
    },
    {
      id: "02",
      heading: "Efficient Performance",
      desc: "High performance is also important in programming.",
    },
    {
      id: "03",
      heading: "Outstanding Skills",
      desc: "Outstanding skills will be the core to develop programs.",
    },
  ];

  const galaxyImages = [
    logo,
    hexagonImg,
    lumindLogo,
  ];
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");

    const handleResize = () => {
      setIsMobile(mediaQuery.matches);
    };

    handleResize();
    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, []);

  return (
    <>
      <section
        className={`branding ${className}`}
        style={{ marginTop: "100px" }}
      >
        <div className="branding-sparkles-layer" aria-hidden="true">
          {BRANDING_SPARKLES.map((item, idx) => (
            <span
              key={idx}
              className="branding-sparkle-float"
              style={{
                left: item.left,
                '--float-duration': `${item.floatDuration}s`,
                '--phase': item.phase,
              }}
            >
              <span
                className={item.type === 'star' ? 'branding-sparkle-star' : 'branding-sparkle-dot'}
                style={{
                  '--size': `${item.size}px`,
                  '--duration': `${item.duration}s`,
                  '--delay': `${(item.phase * -item.duration).toFixed(2)}s`,
                }}
              />
            </span>
          ))}
        </div>

        <div
          className="branding-container"
          style={{
            position: "relative",
            zIndex: 2,
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
            gap: "20px",
            width: "100%",
            maxWidth: "1200px",
            margin: "0 auto",
            padding: isMobile ? "16px" : "0 16px",
            boxSizing: "border-box",
            marginTop: "21px",
          }}
        >
          {data.map((value) => (
            <div
              key={value.id}
              className="box"
              style={{
                display: "flex",
                gap: "30px",
                padding: isMobile ? "20px 0" : "30px",
              }}
            >
              <div className="text">
                <h1
                  style={{
                    fontSize: "48px",
                    color: "#ffffff",
                    margin: 0,
                  }}
                >
                  {value.id}
                </h1>
              </div>

              <div className="para">
                <h2
                  style={{
                    color: "#fff",
                    marginBottom: "10px",
                  }}
                >
                  {value.heading}
                </h2>

                <p
                  style={{
                    color: "#fff",
                    lineHeight: "1.6",
                  }}
                >
                  {value.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div style={{ backgroundColor: '#fff', color: 'white' }}>
        <CurvedLoop
          marqueeText="SOFTWARE DEVELOPER ✦ SCIENCE ✦ ENGINEERING ✦ TECHNOLOGY ✦ DLUONGTA ✦ TSCEND ✦ "
          speed={3.2}
          mobileSpeed={4.0}
        />
      </div>
      <Globe3D />
      <GalaxyAnimation
        text="DINH LUONG TA"
        imageUrls={galaxyImages}
      />
      {/* <SpiralGalaxy /> */}
      <ParticleTextCanvas />
      <CustomVideoPlayer src={bgIntroVideo} captionSrc={caption_logo_1} />
      <CustomVideoPlayer src={bgLogoVideo} captionSrc={caption_logo} />
      <CustomMusicPlayer src={bgMusic} title="Remix Background Music" artist="DLUONGTA" useImage={true} cover={hexagonImg} />
      <HorizontalLoop />
      <Hero />
    </>
  );
};