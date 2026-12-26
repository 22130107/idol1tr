import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useLocation } from 'react-router';
import { ArrowDown, MailOpen, Star } from 'lucide-react';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/900.css';
import { readWish, type BirthdayWish } from '../components/quiz/birthdayWish';
import PhotoCollage from '../components/landing/PhotoCollage';
import './LandingWishesPage.css';

const examples: BirthdayWish[] = [
  { name: 'Bông', message: 'Chúc Cam tuổi mới có thật nhiều sân khấu để hát hết mình. Tụi em sẽ ở dưới hát thật to cùng chị!' },
  { name: 'Minh Anh', message: 'Có những hôm tan làm muộn, em nghe “Khi em lớn” suốt đường về. Cảm ơn chị đã ở bên em những ngày đó. Sinh nhật vui nha chị!' },
  { name: 'Mèo Mun', message: 'Mong hôm nay Cam được ngủ nướng, ăn miếng bánh có nhiều dâu nhất và nhận thật nhiều cái ôm.' },
  { name: 'Khoa', message: 'Tuổi mới cứ thử những điều chị thích nhé. Dù chị hát thể loại nào, em vẫn hóng bài mới lúc 0 giờ!' },
  { name: 'Hạt Dẻ', message: 'Chúc chị Mỹ một năm có nhiều chuyến đi chơi đến mức phải mua thêm một cuốn album để dán ảnh.' },
  { name: 'Linh Chi', message: 'Hẹn gặp lại chị ở hàng ghế đầu. Lần tới em nhất định sẽ mang theo tấm bảng cổ vũ tự tay em vẽ!' },
  { name: 'Nắng', message: 'Mỗi lần nghe giọng Cam là em lại thấy lòng dịu đi một chút. Mong âm nhạc cũng luôn cho Cam cảm giác ấy.' },
  { name: 'An', message: 'Chúc chị sinh nhật vui vẻ! Em với bạn thân quen nhau nhờ cùng mê nhạc chị, giờ tụi em đi xem chị hát cùng nhau rồi đó.' },
  { name: 'Cá Nhỏ', message: 'Mong chị có những buổi sáng thật thảnh thơi, một ly cà phê vừa ý và cả ngày được làm điều mình thích.' },
  { name: 'Tú', message: 'Đến năm 60 tuổi tụi mình vẫn hẹn nhau đi nghe Cam hát nha. Chúc mừng sinh nhật Orange!' },
];

const messages = [
  'Mong lần tới khi đèn sân khấu bật lên, bạn được đứng cạnh người từng nghe chung một bên tai nghe với mình.',
  'Có những ngày chỉ cần nghe lại một bài hát cũ là thấy mình của năm ấy. Mong bạn vẫn thương người ấy thật nhiều.',
  'Nếu có một bài hát khiến bạn nhớ đến ai đó, hôm nay thử gửi cho họ nghe nhé. Biết đâu họ cũng đang nhớ bạn.',
  'Mong những điều dịu dàng bạn dành cho Orange cũng sẽ tìm đường về với bạn.',
  'Ở đêm diễn tiếp theo, hãy cứ hát thật to dù có lỡ sai vài lời. Đó cũng là giọng hát làm nên đêm nhạc ấy.',
];

function randomInt(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

// Give each note its own space. Grid rows grow with the longest message.
function scatterNotes(count: number) {
  const positions: CSSProperties[] = [];
  let previousSingle = false;
  for (let row = 1; positions.length < count; row++) {
    const remaining = count - positions.length;
    const pair = remaining >= 2 && (remaining === 2 || previousSingle || Math.random() < .65);
    previousSingle = !pair;
    // Scatter the pair as a group so the gap stays small even for narrow notes.
    const leftWidth = pair ? randomInt(37, 45) : randomInt(42, 51);
    const rightWidth = pair ? randomInt(37, 45) : 0;
    const gap = pair ? randomInt(3, 10) : 0;
    const start = randomInt(0, 100 - leftWidth - gap - rightWidth);
    const rightFirst = Math.random() < .5;
    for (let i = 0; i < (pair ? 2 : 1); i++) {
      const right = pair && (i === 0) === rightFirst;
      positions.push({
        '--row': row,
        '--column': start + 1 + (right ? leftWidth + gap : 0),
        '--span': right ? rightWidth : leftWidth,
        '--offset': i === 0 ? '0px' : `${randomInt(24, 84)}px`,
        '--mobile-offset': `${randomInt(0, 12)}%`,
      } as CSSProperties);
    }
  }
  return positions;
}

export default function LandingWishesPage() {
  const { state } = useLocation();
  const [mine] = useState<BirthdayWish | null>(() => state?.wish ?? readWish());
  const wishes = mine ? [mine, ...examples] : examples;
  const [positions] = useState(() => scatterNotes(wishes.length));
  const list = useRef<HTMLOListElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const reply = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!list.current || !('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const notes = list.current.querySelectorAll('li');
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting);
      // Randomise each newly visible group without moving notes already on screen.
      for (let i = 0; i < visible.length; i++) {
        const next = randomInt(i, visible.length - 1);
        [visible[i], visible[next]] = [visible[next], visible[i]];
        const note = visible[i].target as HTMLElement;
        observer.unobserve(note);
        note.style.animationDelay = `${Math.min(i, 5) * 180}ms`;
        note.classList.replace('wish-pending', 'wish-enter');
      }
    });
    notes.forEach(note => {
      note.classList.add('wish-pending');
      observer.observe(note);
    });
    return () => {
      observer.disconnect();
      notes.forEach(note => note.classList.remove('wish-pending', 'wish-enter'));
    };
  }, []);

  useEffect(() => {
    if (!reply.current) return;
    reply.current.focus({ preventScroll: true });
    reply.current.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }, [message]);

  return (
    <main className="wish-wall" lang="vi">
      <h1 id="wall-title" className="sr-only">Tường lời chúc</h1>
      <ol ref={list} aria-labelledby="wall-title">
        {wishes.map((wish, index) => (
          <li key={index} style={positions[index]}>
            <article className="wish-note">
              <h2>{wish.name || 'Ẩn danh'}{wish === mine && <small>Lời chúc của bạn</small>}</h2>
              <p>{wish.message}</p>
            </article>
          </li>
        ))}
      </ol>
      {message === null ? (
        <button
          className="wish-receive"
          type="button"
          onClick={() => setMessage(messages[Math.floor(Math.random() * messages.length)])}
        >
          Nhận thông điệp <MailOpen aria-hidden="true" />
        </button>
      ) : (
        <>
          <section className="wish-reply" ref={reply} tabIndex={-1} aria-labelledby="reply-title" aria-describedby="reply-text">
            <h2 id="reply-title">
              <span className="wish-wave" aria-hidden="true" />
              <Star fill="currentColor" aria-hidden="true" /> Gửi bạn
              <Star fill="currentColor" aria-hidden="true" />
              <span className="wish-wave" aria-hidden="true" />
            </h2>
            <p id="reply-text">{message}</p>
            <ArrowDown aria-hidden="true" />
          </section>
          <PhotoCollage />
        </>
      )}
    </main>
  );
}
