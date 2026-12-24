import { lazy, StrictMode, Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router'
import Lenis from 'lenis'
import './index.css'
import LandingPage from './pages/LandingPage.tsx'

const CatQuizPage = lazy(() => import('./pages/CatQuizPage'))
const LandingWishesPage = lazy(() => import('./pages/LandingWishesPage'))

// Khởi tạo Lenis một lần duy nhất cho toàn app
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: 'vertical',
  gestureOrientation: 'vertical',
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 2,
  infinite: false,
});

// Export lenis instance để có thể truy cập từ components khác
(window as any).lenis = lenis;

function raf(time: number) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if ((pathname === '/' || pathname === '/landing') && (hash === '#artist-profile' || hash === '#birthday')) {
      // Let ScrollTrigger finish pinning the hero before measuring the target.
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          lenis.resize();
          lenis.scrollTo(hash, { immediate: true });
        });
      });
      return () => cancelAnimationFrame(frame);
    }
    // Dùng Lenis scrollTo để scroll mượt về top, không gây giựt
    lenis.scrollTo(0, { immediate: true });
  }, [pathname, hash]);
  return null;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/landing/quiz" element={<Suspense><CatQuizPage /></Suspense>} />
        <Route path="/landing/quiz/play" element={<Suspense><CatQuizPage play /></Suspense>} />
        <Route path="/landing/wishes" element={<Suspense><LandingWishesPage /></Suspense>} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
