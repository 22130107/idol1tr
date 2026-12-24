import { useRef, useState, useCallback } from 'react';
import gsap from 'gsap';

interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  width?: number;
  height?: number;
  className?: string;
}

export function FlipCard({
  front,
  back,
  width = 520,
  height = 700,
  className = '',
}: FlipCardProps) {
  const [revealed, setRevealed] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);

  const handleClick = useCallback(() => {
    if (isAnimating) return;
    const el = frontRef.current;
    if (!el) return;

    if (backRef.current) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setRevealed(!revealed);
        return;
      }
      const [top, bottom] = revealed ? [backRef.current, el] : [el, backRef.current];
      // Each sheet must reach the other sheet's CSS pose before GSAP releases it.
      const destinations = [bottom, top].map(sheet => getComputedStyle(sheet).transform);
      setIsAnimating(true);
      const flip = gsap.timeline({ paused: true, onComplete: () => setIsAnimating(false) })
        .to(top, { transform: 'translateX(48%) rotate(9deg)', duration: .32, ease: 'power1.inOut' })
        .to(bottom, { transform: 'translateX(-13%) rotate(-5deg)', duration: .32, ease: 'power1.inOut' }, '<')
        .call(() => setRevealed(!revealed))
        .to([top, bottom], {
          transform: (index: number) => destinations[index],
          duration: .4,
          ease: 'power2.inOut',
          clearProps: 'transform',
        });
      // Start on a fresh frame even when GSAP has just woken up from idle.
      requestAnimationFrame(() => flip.play());
      return;
    }
  }, [isAnimating, revealed]);

  return (
    <div className={`letter-stack ${className}`} style={{ width, height }}>
      <div className="letter-sheet" ref={backRef} aria-hidden={!revealed}>{back}</div>
      <div className="letter-sheet" ref={frontRef} aria-hidden={revealed}>{front}</div>
      <button
        type="button"
        aria-label={revealed ? 'Lật về mặt trước lá thư' : 'Lật sang mặt sau lá thư'}
        onClick={handleClick}
      />
    </div>
  );
}
