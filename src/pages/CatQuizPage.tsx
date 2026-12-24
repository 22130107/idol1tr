import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight, Check, Download, X } from 'lucide-react';
import '@fontsource/fredoka/latin-700.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import CatCard from '../components/quiz/CatCard';
import { closingQuestion, getCat, questions, type Cat } from '../components/quiz/catQuiz';
import { saveWish } from '../components/quiz/birthdayWish';
import './CatQuizPage.css';

const deckPhotos = [
  [22, 'Orange giữa những ánh đèn sân khấu'],
  [8, 'Orange trong khung ảnh hồng'],
  [1, 'Orange ở hậu trường'],
  [3, 'Orange trong bộ ảnh thời trang'],
  [17, 'Orange kỷ niệm một triệu người nghe'],
  [10, 'Orange trong trang phục biểu diễn'],
  [7, 'Orange với ly nước và đồ ăn'],
  [6, 'Orange trước gương trang điểm'],
  [9, 'Orange giơ tay chữ V'],
  [2, 'Chân dung Orange trên nền tranh'],
] as const;

function PhotoDeck({ photos = deckPhotos }: { photos?: ReadonlyArray<typeof deckPhotos[number]> }) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="meow-deck" role="group" aria-label="Ảnh của Orange">
      {photos.map(([id, description], index) => {
        const offset = index - (photos.length - 1) / 2;
        return (
          <button
            key={id}
            type="button"
            style={{ '--offset': offset } as CSSProperties}
            aria-pressed={active === id}
            onClick={() => setActive(active === id ? null : id)}
            onBlur={() => setActive(null)}
            onPointerLeave={event => {
              if (event.pointerType === 'mouse') setActive(null);
            }}
          >
            <span><img src={`/${id}.jpg`} alt={description} draggable={false} /></span>
          </button>
        );
      })}
    </div>
  );
}

function QuizIntro() {
  return (
    <div className="meow-intro">
      <div className="meow-tags"><span>Trắc nghiệm tính cách</span><span>Bạn là giống mèo nào?</span></div>
      <h1 className="meow-logo" aria-label="Color Meow Test">
        <span>{[...'COLOR'].map((letter, i) => <b key={i}>{letter}</b>)}</span>
        <span>
          <b>M</b><b>E</b>
          <svg viewBox="0 0 104 100" aria-hidden="true" fill="currentColor">
            <path d="M15 61C-7 57-2 25 18 25 22 4 38-4 52 5 71-4 86 6 86 25 107 25 111 57 91 62 97 102 68 98 51 95 26 100 9 94 15 61Z" />
            <g fill="white">
              <ellipse cx="19" cy="42" rx="7" ry="8" /><ellipse cx="39" cy="23" rx="7" ry="9" />
              <ellipse cx="65" cy="23" rx="7" ry="9" /><ellipse cx="85" cy="42" rx="7" ry="8" />
              <path d="M30 72C30 58 43 46 52 46S75 58 75 72Q75 85 61 80Q52 76 43 80Q30 85 30 72Z"/>
            </g>
          </svg>
          <b>W</b><em>TEST</em>
        </span>
      </h1>
      <p>Một món quà bí mật đang chờ bạn ở cuối bài test</p>
      <PhotoDeck />
      <Link className="meow-action" to="/landing/quiz/play">Khám phá ngay</Link>
    </div>
  );
}

const totalQuestions = questions.length + 1;
const escapeSpots = [[90, 50], [40, 0], [100, 100], [82, 0], [15, 100], [0, 0]];

function ClosingChoices({ onYes }: { onYes: () => void }) {
  const [spot, setSpot] = useState(0);
  const [x, y] = escapeSpots[spot];
  return (
    <div className="meow-closing" role="group" aria-labelledby="question">
      <button type="button" onClick={onYes}>Có</button>
      <button
        type="button"
        style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-${x}%, -${y}%)` }}
        onClick={() => setSpot(previous => (previous + 1) % escapeSpots.length)}
      >
        Không
      </button>
    </div>
  );
}

function WishQuestion({ card }: { card: number }) {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');

  return (
    <form className="meow-wish" onSubmit={event => {
      event.preventDefault();
      if (!message.trim()) return;
      const wish = { message: message.trim(), name: name.trim(), card };
      saveWish(wish);
      navigate('/landing/wishes', { state: { wish } });
    }}>
      <label htmlFor="birthday-message">Bạn muốn chúc Orange điều gì trong ngày sinh nhật?</label>
      <textarea id="birthday-message" placeholder="Orange ơi, ..." required maxLength={400}
        data-lenis-prevent value={message} onChange={event => setMessage(event.target.value)} />
      <span>{message.length}/400</span>
      <input aria-label="Tên hoặc biệt danh" placeholder="Ký tên hoặc để trống" maxLength={40}
        value={name} onChange={event => setName(event.target.value)} />
      <button type="submit" className="meow-action" disabled={!message.trim()}>
        Xem tường lời chúc <ArrowRight size={19} />
      </button>
    </form>
  );
}

function QuizPlay() {
  const [answers, setAnswers] = useState<Cat[]>([]);
  const [current, setCurrent] = useState(0);
  const [choice, setChoice] = useState<Cat | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const gift = useRef<HTMLDivElement>(null);
  const question = questions[current];
  const closing = current === questions.length;
  const progress = Math.round(answers.length / totalQuestions * 100);
  const selected = choice ?? answers[current];

  function goTo(index: number) {
    setCurrent(index);
    setChoice(null);
  }

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [current]);

  if (current === totalQuestions) {
    const result = getCat(answers);
    const saveCard = () => {
      const svg = gift.current?.querySelector('svg');
      if (!svg) return;
      const link = document.createElement('a');
      link.download = `${result.name}.svg`;
      link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
      link.click();
    };
    return (
      <div className="meow-result">
        <div className="meow-play">
          <h1 ref={heading} tabIndex={-1}>Bạn là {result.name}!</h1>
          <div className="meow-gift" ref={gift}><CatCard index={result.card} /></div>
          <p>{result.description}</p>
          <div className="meow-result-tools">
            <button type="button" onClick={saveCard}><Download size={18} />Tải thẻ mèo</button>
            <button type="button" onClick={() => { setAnswers([]); goTo(0); }}>Làm lại</button>
          </div>
        </div>
        <WishQuestion card={result.card} />
      </div>
    );
  }

  return (
    <form className="meow-form" onSubmit={event => {
      event.preventDefault();
      if (closing || !selected) return;
      const updated = [...answers];
      updated[current] = selected;
      setAnswers(updated);
      goTo(current + 1);
    }}>
      <p aria-live="polite">Câu {current + 1}/{totalQuestions}</p>
      <PhotoDeck key={current} photos={[0, 1, 2].map(i => deckPhotos[(current * 3 + i) % deckPhotos.length])} />
      <div className="meow-question">
        <button type="button" className="meow-prev" aria-label="Câu trước"
          disabled={current === 0} onClick={() => goTo(current - 1)} />
        <h1 id="question" ref={heading} tabIndex={-1}>{closing ? closingQuestion : question.title}</h1>
        {closing ? (
          <ClosingChoices onYes={() => goTo(totalQuestions)} />
        ) : (
          <div className="meow-options" role="radiogroup" aria-labelledby="question">
            {question.answers.map(([cat, label]) => (
              <label key={cat}>
                <input className="sr-only" type="radio" name="answer" value={cat}
                  checked={selected === cat} onChange={() => setChoice(cat)} />
                {selected === cat && <Check aria-hidden="true" />}
                {label}
              </label>
            ))}
          </div>
        )}
        <button type="button" className="meow-next" aria-label="Câu tiếp theo"
          disabled={current >= answers.length || choice !== null && choice !== answers[current]}
          onClick={() => goTo(current + 1)} />
      </div>
      {!closing && <button className="meow-action" type="submit" disabled={!selected}>Xác nhận</button>}
      <div className="meow-progress" role="progressbar" aria-label="Tiến độ" aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
        {progress}%
      </div>
    </form>
  );
}

export default function CatQuizPage({ play = false }: { play?: boolean }) {
  return (
    <main lang="vi" className="meow-page">
      <Link to="/landing#artist-profile" aria-label="Trở về trang giới thiệu Orange" className="meow-close"><X /></Link>
      {play ? <QuizPlay /> : <QuizIntro />}
    </main>
  );
}
