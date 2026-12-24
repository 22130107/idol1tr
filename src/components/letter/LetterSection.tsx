import { useState, useLayoutEffect, useRef } from 'react';
import { FlipCard } from './FlipCard';
import '@fontsource/crimson-pro/400.css';
import '@fontsource/crimson-pro/500-italic.css';
import './Stationery.css';

export interface Letter {
  greeting: string;
  body: string[];
  signature: string;
}

interface LetterContentProps extends Letter {
  minHeight: number;
  onHeight: (height: number) => void;
}

function LetterContent({ greeting, body, signature, minHeight, onHeight }: LetterContentProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const content = ref.current!;
    const observer = new ResizeObserver(() => onHeight(content.offsetHeight));
    observer.observe(content);
    return () => observer.disconnect();
  }, [onHeight]);

  return (
    <div ref={ref} className="letter-writing" lang="vi" style={{ minHeight }}>
      <div className="letter-crest" aria-hidden="true">
        <svg viewBox="0 0 72 66" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 21C19 16 10 32 15 46c3 10 12 15 21 15 13 0 22-9 22-22 0-12-10-21-22-18Z" />
          <path d="M32 24q5 3 10-1m-5 2C37 16 30 9 25 7m9 8C39 2 54 8 64 3c-7 14-19 17-30 12ZM35 15q7-4 18-5M32 14C27 7 15 7 7 14c10-2 14 8 25 0Zm-2 0-12-1" />
          <path d="M20 35q-2 9 4 15m-1-21-1 2m21 23q7-3 9-10" strokeWidth=".85" />
          <path d="M24 39h.2m3 7h.2m-1-13h.2m4 18h.2m11-21h.2m5 5h.2" strokeWidth="2" />
        </svg>
      </div>
      <p className="letter-greeting">{greeting}</p>
      {body.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      <p className="letter-signature">{signature}</p>
    </div>
  );
}

interface LetterSectionProps {
  front: Letter;
  back: Letter;
}

export default function LetterSection({ front, back }: LetterSectionProps) {
  const [cardWidth, setCardWidth] = useState(520);
  const [frontHeight, setFrontHeight] = useState(0);
  const [backHeight, setBackHeight] = useState(0);
  const minHeight = Math.round(cardWidth * 700 / 520);

  useLayoutEffect(() => {
    const update = () => setCardWidth(Math.min(520, document.documentElement.clientWidth - 56));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <section className="w-full min-h-screen relative overflow-hidden" style={{ fontFamily: "Arial, sans-serif" }}>
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] py-16 px-4">

        {/* Tiêu đề */}
        <div className="text-center mb-12" style={{ color: '#161616' }}>
          <p style={{ opacity: .7, textTransform: 'uppercase', letterSpacing: '0.35em', fontSize: 11, marginBottom: 10 }}>a letter from</p>
          <h1 style={{ color: 'inherit', textTransform: 'uppercase', fontSize: 52, letterSpacing: '-0.02em', fontVariationSettings: '"wdth" 93, "wght" 700' }}>Orange</h1>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14 }}>
            <div className="w-[40px] h-px bg-current opacity-40" />
            <div className="size-[4px] rounded-full bg-current opacity-60" />
            <div className="w-[40px] h-px bg-current opacity-40" />
          </div>
        </div>

        <FlipCard
          width={cardWidth}
          height={Math.max(frontHeight, backHeight, minHeight)}
          front={<LetterContent {...front} minHeight={minHeight} onHeight={setFrontHeight} />}
          back={<LetterContent {...back} minHeight={minHeight} onHeight={setBackHeight} />}
        />
      </div>
    </section>
  );
}
