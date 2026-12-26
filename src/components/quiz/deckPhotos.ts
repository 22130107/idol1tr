export const deckPhotos = [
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

// The gallery and quiz use the same cached thumbnails.
export function prepareQuiz() {
  for (const [id] of deckPhotos) {
    const photo = new Image();
    photo.src = `/thumbs/${id}.webp`;
    void photo.decode().catch(() => {});
  }
  // Include Vietnamese and extended Latin characters to load all required subsets.
  const sample = 'Orange ơi, chúc mừng!';
  void Promise.allSettled([
    document.fonts.load('700 1em Fredoka'),
    document.fonts.load('600 1em "Be Vietnam Pro"', sample),
    document.fonts.load('700 1em "Be Vietnam Pro"', sample),
  ]);
}
