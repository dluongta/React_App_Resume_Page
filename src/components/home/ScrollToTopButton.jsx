import React, { useEffect, useState } from 'react';
import './ScrollToTopButton.css';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CelebrationIcon from '@mui/icons-material/Celebration';

const ScrollToTopButton = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const toggleVisible = () => {
      const scrolled = document.documentElement.scrollTop;
      setVisible(true);
    };

    window.addEventListener('scroll', toggleVisible);
    return () => window.removeEventListener('scroll', toggleVisible);
  }, []);

  const scrollToTop = (e) => {
    e.stopPropagation();
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const launchFireworks = (e) => {
    e.stopPropagation();
    window.dispatchEvent(
      new CustomEvent('launch-fireworks-burst', { detail: { count: 10 } })
    );
  };

  return (
    <div
      className="floating-buttons"
      style={{ display: visible ? 'flex' : 'none' }}
    >
      <button
        className="scroll-to-top"
        onClick={launchFireworks}
        aria-label="Launch Fireworks"
      >
        <CelebrationIcon style={{ fontSize: '32px' }} />
      </button>

      <button
        className="scroll-to-top"
        onClick={scrollToTop}
        aria-label="Scroll To Top"
      >
        <ArrowUpwardIcon style={{ fontSize: '32px' }} />
      </button>
    </div>
  );
};

export default ScrollToTopButton;