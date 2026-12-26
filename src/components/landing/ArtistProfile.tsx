import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import '@fontsource/patrick-hand';
import { prepareQuiz } from '../quiz/deckPhotos';
import InkArrow from './ornaments/InkArrow';
import sleepingCat from './sleeping-cat.svg';
import './ArtistProfile.css';

const notes = [
  {
    title: 'Khương Hoàn Mỹ',
    text: 'Ca sĩ, nhạc sĩ sinh tại TP. Hồ Chí Minh. Khán giả biết đến cô với nghệ danh Orange.',
  },
  {
    title: 'Người lạ ơi · 2018',
    text: 'Bốn năm sau lần xuất hiện tại Nhân tố bí ẩn, Orange cùng Karik ra mắt “Người lạ ơi”. Cuối năm ấy, cô mang cả phiên bản tiếng Việt và tiếng Hàn của bài hát lên sân khấu MAMA.',
  },
  {
    title: 'Khi em lớn · 2021',
    text: 'Orange viết “Khi em lớn” và thu âm cùng Hoàng Dũng. Đây là ca khúc đầu tiên cô giới thiệu với khán giả trong vai trò nhạc sĩ.',
  },
  {
    title: 'Ong Bây Bi · 2023',
    text: 'Sau lớp mặt nạ Ong Bây Bi là Orange, á quân Ca sĩ mặt nạ mùa thứ hai.',
  },
  {
    title: 'Cam’On · 2024',
    text: 'Orange tự viết cả 12 ca khúc trong album đầu tay, trong đó có “Gặp lại năm ta 60” và “Đừng kết thúc hôm nay”.',
  },
];

export default function ArtistProfile() {
  const quizLink = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      prepareQuiz();
    }, { rootMargin: '1400px 0px' });
    observer.observe(quizLink.current!);
    return () => observer.disconnect();
  }, []);

  const [zoomed, setZoomed] = useState<string | null>(null);

  return (
    <section className="artist-profile" id="artist-profile" lang="vi" aria-labelledby="artist-name">
      <h2 id="artist-name" className="sr-only">Orange</h2>
      <Link ref={quizLink} className="profile-signature" to="/landing/quiz" aria-label="Click here – Trắc nghiệm bạn là giống mèo nào?">
        <span className="ink-label" lang="en">Click here</span>
        <InkArrow />
        <img src={sleepingCat} alt="" width="252" height="188" loading="lazy" />
      </Link>

      <div className="profile-sheet">
        <img
          className="profile-portrait"
          src="/1.jpg"
          alt="Orange mặc áo khoác đen ở hậu trường"
          loading="lazy"
        />
        <aside className="profile-print" aria-hidden="true">
          {notes.map(note => <p key={note.title}>{note.title}<br />{note.text}</p>)}
        </aside>
        <time className="profile-birthday" dateTime="1997-02-15" aria-label="Ngày sinh 15 tháng 2 năm 1997">
          15.02<br />1997
        </time>
        {notes.map(note => (
          <button
            key={note.title}
            type="button"
            className="profile-note"
            aria-pressed={zoomed === note.title}
            onClick={() => setZoomed(zoomed === note.title ? null : note.title)}
            onBlur={() => setZoomed(null)}
            onPointerLeave={event => {
              if (event.pointerType === 'mouse') setZoomed(null);
            }}
          >
            <span>{note.title}</span>
            {note.text}
          </button>
        ))}
      </div>
    </section>
  );
}
