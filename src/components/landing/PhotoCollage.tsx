import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useAlbumPhotos } from './useAlbumPhotos';
import './PhotoCollage.css';

type Frame = [number, number, number, number];

interface Photo {
  src: string;
  thumb?: string;
  alt: string;
  // Column, row, width and height on the 100-column desktop grid.
  frame?: Frame;
  caption?: string;
}

const localPhotos: Photo[] = [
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

// The wish wall has its own composition. Each pair is [desktop, mobile],
// in photo order, so the preview and keyboard navigation stay in sync.
const wishFrames: [Frame, Frame][] = [
  [[18, 5, 19, 24], [8, 6, 44, 56]],
  [[45, 13, 10, 13], [62, 20, 30, 40]],
  [[5, 19, 10, 13], [14, 82, 26, 35]],
  [[69, 9, 14, 19], [48, 72, 42, 56]],
  [[86, 23, 10, 13], [6, 128, 35, 47]],
  [[55, 30, 12, 16], [57, 140, 32, 43]],
  [[29, 36, 11, 14], [14, 185, 34, 44]],
  [[14, 41, 10, 13], [58, 201, 26, 35]],
  [[73, 43, 18, 24], [48, 244, 45, 60]],
  [[38, 55, 19, 13], [5, 251, 37, 25]],
  [[60, 61, 9, 12], [11, 286, 29, 38]],
  [[8, 61, 17, 22], [56, 319, 32, 43]],
  [[30, 79, 24, 15], [5, 338, 46, 30]],
  [[78, 74, 12, 16], [57, 376, 36, 49]],
  [[57, 82, 14, 18], [15, 389, 32, 40]],
  [[14, 93, 13, 17], [45, 440, 43, 55]],
  [[41, 105, 10, 13], [6, 450, 29, 38]],
  [[67, 107, 22, 14], [9, 505, 49, 32]],
  [[24, 118, 16, 21], [61, 519, 32, 42]],
  [[50, 129, 19, 13], [7, 551, 47, 32]],
];

function gridArea([x, y, w, h]: Frame, mirror = false) {
  if (mirror) x = 102 - x - w;
  return `${y} / ${x} / span ${h} / span ${w}`;
}

function frameStyle(frame: Frame | undefined, index: number, mirror: boolean): CSSProperties {
  if (!frame) {
    const [desktop, mobile] = wishFrames[index];
    return { '--desktop-area': gridArea(desktop, mirror), '--mobile-area': gridArea(mobile, mirror) } as CSSProperties;
  }
  return { gridArea: gridArea(frame), aspectRatio: `${frame[2]} / ${frame[3]}` };
}

interface CollageProps {
  layout?: 'home' | 'wishes';
  afterGallery?: ReactNode;
}

export default function PhotoCollage(props: CollageProps) {
  return <Album key={props.layout ?? 'home'} {...props} />;
}

function Album({ layout = 'home', afterGallery }: CollageProps) {
  const preview = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const album = useAlbumPhotos(layout);
  const photos = useMemo<Photo[]>(() => {
    if (!album.items) return album.loading ? [] : localPhotos;
    if (layout !== 'home') return album.items;
    // Keep existing captions only when the original numbered photo still occupies its slot.
    return album.items.map((photo, index) => {
      const original = localPhotos[index];
      if (!original) return photo;
      const name = String(index + 1).padStart(2, '0') + '-' + original.src.slice(1, -4);
      return photo.alt === name ? { ...photo, alt: original.alt, caption: original.caption } : photo;
    });
  }, [album.items, album.loading, layout]);
  const groupSize = layout === 'home' ? localPhotos.length : wishFrames.length;

  function step(direction: number) {
    setSelected(index => index === null ? null : (index + direction + photos.length) % photos.length);
  }

  const gallery = (
    <section className="photo-collage" aria-label="Bộ sưu tập ảnh" lang="vi">
      {Array.from({ length: Math.ceil(photos.length / groupSize) }, (_, group) => {
        const start = group * groupSize;
        return (
          <div key={start} className="collage-grid" data-layout={layout}>
            {photos.slice(start, start + groupSize).map(({ src, thumb, alt, caption }, index) => (
              <figure key={src} style={frameStyle(layout === 'home' ? localPhotos[index].frame : undefined, index, group % 2 === 1)}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => {
                    setSelected(start + index);
                    preview.current?.showModal();
                  }}
                >
                  <img
                    src={thumb ?? `/thumbs${src.replace('.jpg', '.webp')}`}
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                    onError={({ currentTarget }) => {
                      if (currentTarget.getAttribute('src') !== src) currentTarget.src = src;
                    }}
                  />
                </button>
                {caption && <figcaption>{caption}</figcaption>}
              </figure>
            ))}
          </div>
        );
      })}
      {album.loading ? (
        <p className="collage-more" role="status">Đang tải ảnh…</p>
      ) : (album.hasMore || album.failed) && (
        <button className="collage-more" type="button" ref={album.more} onClick={album.loadMore}>
          {album.failed ? 'Thử tải lại ảnh' : 'Xem thêm ảnh'}
        </button>
      )}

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
        {selected !== null && photos[selected] && <img src={photos[selected].src} alt={photos[selected].alt} />}
        <button type="button" aria-label="Ảnh tiếp theo" onClick={() => step(1)}><ChevronRight /></button>
      </dialog>
    </section>
  );

  if (!afterGallery || album.loading || album.hasMore) return gallery;
  return <>{gallery}{afterGallery}</>;
}
