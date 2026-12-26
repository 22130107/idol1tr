import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import './PhotoCollage.css';

interface Photo {
  src: string;
  alt: string;
  // Column, row, width and height on the 100-column desktop grid.
  frame: [number, number, number, number];
  caption?: string;
}

const photos: Photo[] = [
  { src: '/22.jpg', alt: 'Orange giữa những ánh đèn sân khấu', frame: [76, 4, 15, 19], caption: 'Dưới ánh đèn' },
  { src: '/2.jpg', alt: 'Chân dung Orange trên nền tranh', frame: [44, 9, 9, 12] },
  { src: '/1.jpg', alt: 'Orange mặc áo khoác đen ở hậu trường', frame: [9, 16, 9, 12] },
  { src: '/10.jpg', alt: 'Orange với trang phục biểu diễn đen và hồng', frame: [24, 18, 12, 16], caption: 'Trước giờ diễn' },
  { src: '/6.jpg', alt: 'Orange trước gương trong phòng trang điểm', frame: [51, 23, 9, 12] },
  { src: '/8.jpg', alt: 'Orange tạo dáng trước khung ảnh', frame: [63, 26, 9, 12] },
  { src: '/17.jpg', alt: 'Orange kỷ niệm một triệu người nghe trên Spotify', frame: [12, 38, 11, 14] },
  { src: '/9.jpg', alt: 'Orange giơ tay chữ V bên chiếc micro', frame: [45, 43, 9, 12] },
  { src: '/3.jpg', alt: 'Orange trong bộ ảnh thời trang ở studio', frame: [66, 44, 12, 16], caption: 'Trong studio' },
  { src: '/orange.jpg', alt: 'Orange đeo kính râm trên ghế sofa', frame: [26, 54, 15, 10] },
  { src: '/5.jpg', alt: 'Ảnh chụp cùng bạn diễn trong hậu trường', frame: [84, 61, 9, 12] },
  { src: '/4.jpg', alt: 'Hai ca sĩ trên sân khấu ngoài trời', frame: [6, 64, 12, 16] },
  { src: '/16.jpg', alt: 'Toàn cảnh sân khấu và khán giả', frame: [54, 68, 17, 11], caption: 'Từ phía khán đài' },
  { src: '/19.jpg', alt: 'Orange song ca trên sân khấu', frame: [33, 75, 11, 15] },
  { src: '/13.jpg', alt: 'Poster ca khúc Lội ngược dòng', frame: [77, 81, 12, 15] },
  { src: '/7.jpg', alt: 'Orange chụp ảnh cùng cốc nước và đồ ăn', frame: [13, 90, 14, 18] },
  { src: '/20.jpg', alt: 'Orange và các nghệ sĩ sau cánh gà', frame: [49, 93, 10, 13] },
  { src: '/24.jpg', alt: 'Các thành viên cùng tạo dáng trên sân khấu', frame: [67, 103, 17, 11] },
  { src: '/18.jpg', alt: 'Orange chụp ảnh nhóm trong trang phục dự tiệc', frame: [33, 111, 10, 13], caption: 'Sau đêm diễn' },
  { src: '/21.jpg', alt: 'Các nghệ sĩ trên thảm đỏ WeChoice Awards', frame: [76, 119, 16, 11] },
];

export default function PhotoCollage() {
  const preview = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);

  function step(direction: number) {
    setSelected(index => index === null ? null : (index + direction + photos.length) % photos.length);
  }

  return (
    <section className="photo-collage" aria-label="Bộ sưu tập ảnh" lang="vi">
      <div className="collage-grid">
        {photos.map(({ src, alt, frame: [x, y, w, h], caption }, index) => (
          <figure
            key={src}
            style={{ gridArea: `${y} / ${x} / span ${h} / span ${w}`, aspectRatio: `${w} / ${h}` }}
          >
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setSelected(index);
                preview.current?.showModal();
              }}
            >
              <img src={`/thumbs${src.replace('.jpg', '.webp')}`} alt={alt} loading="lazy" decoding="async" />
            </button>
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        ))}
      </div>

      <dialog
        ref={preview}
        className="collage-preview"
        aria-label="Xem ảnh lớn"
        data-lenis-prevent
        onClose={() => setSelected(null)}
        onClick={event => {
          if (event.target === event.currentTarget) preview.current?.close();
        }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft') step(-1);
          if (event.key === 'ArrowRight') step(1);
        }}
      >
        <button type="button" className="collage-close" aria-label="Đóng" onClick={() => preview.current?.close()}><X /></button>
        <button type="button" aria-label="Ảnh trước" onClick={() => step(-1)}><ChevronLeft /></button>
        {selected !== null && <img src={photos[selected].src} alt={photos[selected].alt} />}
        <button type="button" aria-label="Ảnh tiếp theo" onClick={() => step(1)}><ChevronRight /></button>
      </dialog>
    </section>
  );
}
