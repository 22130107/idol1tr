import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { ArrowDown, MailOpen, Star } from 'lucide-react';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/900.css';
import { readWish, type BirthdayWish } from '../components/quiz/birthdayWish';
import PhotoCollage from '../components/landing/PhotoCollage';
import title from '../components/landing/wishes-title.webp';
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

export default function LandingWishesPage() {
  const { state } = useLocation();
  const [mine] = useState<BirthdayWish | null>(() => state?.wish ?? readWish());
  const wishes = mine ? [mine, ...examples] : examples;
  const [message, setMessage] = useState<string | null>(null);
  const reply = useRef<HTMLElement>(null);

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
      <header className="wish-cover">
        <div className="wish-poster">
          <div className="wish-portrait" aria-hidden="true">
            <img src="/10.jpg" alt="" />
          </div>
          <h1><img src={title} alt="Chúc mừng sinh nhật Orange!" width="1983" height="793" /></h1>
        </div>
      </header>
      <div className="wish-band">
        <h2 id="wall-title"><Star fill="currentColor" aria-hidden="true" /> Tường lời chúc <span>({wishes.length})</span></h2>
        <span className="wish-wave" aria-hidden="true" />
        <ArrowDown aria-hidden="true" />
      </div>
      <ol aria-labelledby="wall-title">
        {wishes.map((wish, index) => (
          <li key={index}>
            <article className="wish-note">
              <h3>{wish.name || 'Ẩn danh'}{wish === mine && <small>Lời chúc của bạn</small>}</h3>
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
