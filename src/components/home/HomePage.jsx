import React, { useEffect } from 'react';
import { About } from '../home/About';
import { Branding } from '../home/Branding';
import { Home } from '../home/Home';
import { Skill } from '../home/Skill';
import { WrapperOne } from '../home/WrapperOne';
import { Service } from '../home/Service';
import { CounterSection } from './CounterSection';
import SplitFlapLog from './SplitFlapLog';
import FallingLeaves from './FallingLeaves';


export const HomePage = () => {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const revealElements = document.querySelectorAll('.reveal');

    const handleScroll = () => {
      revealElements.forEach((element) => {
        const { top } = element.getBoundingClientRect();
        if (top < window.innerHeight - 100) {
          element.classList.add('visible');
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    const rafId = requestAnimationFrame(() => {
      if (window.innerWidth > 768) {
        window.scrollTo(0, 0);
      }
    });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <>
      <FallingLeaves count={30} speed={3} wind={0.5} />
      <Home className="reveal" />
      <Branding className="reveal" />
      <About className="reveal" />
      <Skill className="reveal" />
      <Service className="reveal" />
      <CounterSection className="reveal" />
      <WrapperOne className="reveal" />
      <SplitFlapLog className="reveal" />
    </>
  );
};