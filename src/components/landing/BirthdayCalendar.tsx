import { useCallback, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw } from 'lucide-react';
import CalendarPaper from './CalendarPaper';
import QuizLink from './QuizLink';
import InkArrow from './ornaments/InkArrow';
import chibiCake from './chibi-cake.webp';
import chibiCat from './chibi-cat.webp';
import chibiParty from './chibi-party.webp';
import './BirthdayCalendar.css';

function celebrate() {
  for (const x of [0.12, 0.88]) {
    confetti({
      origin: { x, y: 0.72 },
      angle: x < 0.5 ? 62 : 118,
      particleCount: 90,
      spread: 75,
      startVelocity: Math.min(62, window.innerHeight * 0.065),
      colors: ['#ff58a3', '#ff9634', '#ffdb40', '#67dfdc', '#9a72fd'],
      disableForReducedMotion: true,
    });
  }
}

export default function BirthdayCalendar() {
  const stack = useRef<HTMLButtonElement>(null);
  const [day, setDay] = useState(3);
  const [tearing, setTearing] = useState(false);
  const birthday = day === 5;

  const finishTear = useCallback(() => {
    setTearing(false);
    setDay(day + 1);
    if (day === 4) celebrate();
  }, [day]);

  return (
    <section className="birthday-calendar" id="birthday" lang="vi" aria-label="Lịch sinh nhật">
      <div className="birthday-collage">
        <div className="birthday-photo" aria-hidden="true" hidden={birthday}>
          <img src="/thumbs/10.webp" loading="lazy" alt="" />
          <span>Orange ♡</span>
        </div>
        <button
          ref={stack}
          className="birthday-stack"
          type="button"
          aria-label={birthday ? 'Ngày 5 tháng 1, bắn lại pháo giấy' : `Ngày ${day} tháng 1, bấm để xé lịch`}
          aria-disabled={tearing}
          onClick={() => {
            if (tearing) return;
            if (birthday) celebrate();
            else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finishTear();
            else setTearing(true);
          }}
        >
          <CalendarPaper day={day} tearing={tearing} onFinish={finishTear} />
          {!birthday && (
            <span className="birthday-hint" aria-hidden="true">
              <span className="ink-label">Bấm để xé</span>
              <InkArrow />
            </span>
          )}
        </button>
        <div className="birthday-surprise" hidden={!birthday}>
          <span lang="en">It's my birthday</span>
          <img className="chibi-cat" src={chibiCat} alt="Chibi đội mũ lưỡi trai ôm mèo" />
          <img className="chibi-party" src={chibiParty} alt="Chibi tóc vàng đội mũ tiệc tím" />
          <img className="chibi-cake" src={chibiCake} alt="Chibi đội vương miện cầm bánh sinh nhật" />
          <button type="button" onClick={() => {
            setDay(3);
            stack.current?.focus({ preventScroll: true });
          }}>
            <RotateCcw size={16} /> Xé lại
          </button>
        </div>
        <span className="sr-only" role="status">
          Ngày {day} tháng 1{birthday && ". It's my birthday"}
        </span>
      </div>
      <QuizLink />
    </section>
  );
}
