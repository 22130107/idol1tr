import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const HeroSection = lazy(() => import('./HeroSection'));

export default function WishFinale() {
  const section = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!section.current || !('IntersectionObserver' in window)) {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setReady(true);
    }, { rootMargin: '0px 0px 100% 0px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="wish-finale" ref={section} aria-label="Video Orange">
      {ready && (
        <Suspense fallback={null}>
          <HeroSection expandOnScroll />
        </Suspense>
      )}
    </section>
  );
}
