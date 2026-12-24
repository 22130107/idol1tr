import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowLeft, Heart, PencilLine } from 'lucide-react';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/patrick-hand';
import { readWish, type BirthdayWish } from '../components/quiz/birthdayWish';
import CatCard from '../components/quiz/CatCard';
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

export default function LandingWishesPage() {
  const { state } = useLocation();
  const [mine] = useState<BirthdayWish | null>(() => state?.wish ?? readWish());
  const wishes = mine ? [mine, ...examples] : examples;

  return (
    <main className="wish-wall" lang="vi">
      <nav aria-label="Điều hướng trang lời chúc">
        <Link to="/landing#artist-profile"><ArrowLeft size={18} /> Về trang chính</Link>
        <Link to="/landing/quiz/play"><PencilLine size={17} /> {mine ? 'Làm lại bài test' : 'Làm bài test'}</Link>
      </nav>
      <header>
        <h1>Chúc mừng sinh nhật<span>Orange!</span></h1>
        <svg viewBox="0 0 250 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <path d="M4 23Q86-5 192 12Q155 9 101 24Q165 15 209 18M220 25Q197 5 211 5Q218 4 221 12Q229-3 236 5Q243 12 220 25Z" />
        </svg>
      </header>
      <ol aria-label="Tường lời chúc">
        {wishes.map((wish, index) => (
          <li key={index}>
            {index < wishes.length - 1 && (
              <svg className="wish-thread" viewBox="0 0 180 130" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 5 C165 3 130 115 88 80 S110 19 123 76 Q132 125 180 124"
                  fill="none" stroke="#edab87" strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
            <article className="wish-note">
              {wish === mine && <strong><Heart size={15} fill="currentColor" />Lời chúc của bạn</strong>}
              <p>{wish.message}</p>
              <footer>
                <span>{wish.name || 'Ẩn danh'}</span>
                <div className="wish-avatar"><CatCard index={wish.card ?? (index % examples.length)} /></div>
              </footer>
            </article>
          </li>
        ))}
      </ol>
      <Link className="wish-home" to="/landing#birthday">Xé lịch sinh nhật <Heart size={18} /></Link>
    </main>
  );
}
