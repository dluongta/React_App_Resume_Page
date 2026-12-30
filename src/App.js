import React, { useEffect } from 'react';
import './App.css';

import {
  BrowserRouter as Router,
  Switch,
  Route,
  useLocation,
} from 'react-router-dom';

import { Header } from './components/home/header/Header';
import { HomePage } from './components/home/HomePage';
import { Footer } from './components/home/footer/Footer';
import { Web } from './components/pages/Web';
import { AppComponent } from './components/pages/AppComponent';
import { Android } from './components/pages/Android';
import CustomScrollbar from './components/home/CustomScrollbar';
import ScrollToTopButton from './components/home/ScrollToTopButton';
import SlashTrail from './components/home/SlashTrail';
import FallingLeaves from './components/home/FallingLeaves';
import Fireworks from './components/home/Fireworks';
import ConfettiRain from './components/home/ConfettiRain';

const AppContent = () => {
  const location = useLocation();

  useEffect(() => {
    const root = document.getElementById('root');
    const isSubPage =
      location.pathname.startsWith('/web') ||
      location.pathname.startsWith('/android') ||
      location.pathname.startsWith('/app');

    if (root) {
      root.classList.toggle('sub-root', isSubPage);
    }
    document.body.classList.toggle('sub-root', isSubPage);

    return () => {
      if (root) {
        root.classList.remove('sub-root');
      }
      document.body.classList.remove('sub-root');
    };
  }, [location.pathname]);

  return (
    <>
      <ConfettiRain count={80} fallSpeed={1} minSize={6} maxSize={12} />
      <Fireworks autoLaunch={true} launchInterval={1200} clickToLaunch={true} />
      <FallingLeaves count={30} speed={3} wind={0.5} />
      <SlashTrail color="#ff083a" maxWidth={20} lifetime={240} />
      <CustomScrollbar />
      <Header />

      <Switch>
        <Route path="/" exact component={HomePage} />
        <Route path="/web" exact component={Web} />
        <Route path="/app" exact component={AppComponent} />
        <Route path="/android" exact component={Android} />
      </Switch>

      <Footer />
      <ScrollToTopButton />
    </>
  );
};

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;