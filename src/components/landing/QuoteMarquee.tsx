import { useLayoutEffect, useRef, useState } from 'react';
import './QuoteMarquee.css';

function QuoteRow({ text, reverse = false }: { text: string; reverse?: boolean }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const sample = useRef<HTMLSpanElement>(null);
  const [copies, setCopies] = useState(1);
  const [duration, setDuration] = useState(30);

  useLayoutEffect(() => {
    const item = sample.current;
    const row = rowRef.current;
    if (!item || !row) return;
    // Each half of the loop must fill the row, even after resizing or changing fonts.
    const measure = () => {
      const width = item.getBoundingClientRect().width;
      if (!width) return;
      const count = Math.max(1, Math.ceil(row.clientWidth / width));
      setCopies(count);
      setDuration(count * width / 56);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rowRef} className={reverse ? 'quote-row quote-row-dark' : 'quote-row'}>
      <div
        className="quote-track animate-marquee-rtl"
        style={{ animationDirection: reverse ? 'reverse' : 'normal', animationDuration: `${duration}s` }}
      >
        {Array.from({ length: copies * 2 }, (_, index) => (
          <span key={index} ref={index === 0 ? sample : undefined} aria-hidden={index > 0}>
            “{text}”
          </span>
        ))}
      </div>
    </div>
  );
}

export default function QuoteMarquee({ quotes }: { quotes: readonly [string, string, string] }) {
  return (
    <section className="quote-marquee" lang="en" aria-label="Quotes">
      {quotes.map((text, index) => (
        <QuoteRow key={index} text={text} reverse={index === 1} />
      ))}
    </section>
  );
}
