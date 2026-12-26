import { lazy, StrictMode, Suspense, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation, useMatch } from 'react-router'
import Lenis from 'lenis'
import './index.css'
import LandingWishesPage from './pages/LandingWishesPage'

const LandingPage = lazy(() => import('./pages/LandingPage'))
const CatQuizPage = lazy(() => import('./pages/CatQuizPage'))

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const nativeScroll = !!useMatch('/landing/wishes');

  useLayoutEffect(() => {
    if (nativeScroll) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.2,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 2,
    });

    let frame = 0;
    if ((pathname === '/' || pathname === '/landing') && ['#artist-profile', '#birthday', '#quiz-link'].includes(hash)) {
      // Let ScrollTrigger finish pinning the hero before measuring the target.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          lenis.resize();
          lenis.scrollTo(hash, { immediate: true });
        });
      });
    } else {
      lenis.scrollTo(0, { immediate: true });
    }
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [pathname, hash, nativeScroll]);
  return null;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Suspense>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/landing/quiz" element={<CatQuizPage />} />
          <Route path="/landing/quiz/play" element={<CatQuizPage play />} />
          <Route path="/landing/wishes" element={<LandingWishesPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
)
