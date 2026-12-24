import type { Letter } from '../components/letter/LetterSection';

// Nội dung mẫu dành riêng cho /landing.
export const landingLetter: { front: Letter; back: Letter } = {
  front: {
    greeting: 'Gửi bạn,',
    body: [
      'Bạn còn nhớ lần đầu mình nghe một bài hát của Orange là khi nào không?',
      'Có thể hôm ấy bạn đang ngồi trên chuyến xe về nhà, tai nghe chỉ còn một bên. Cũng có thể một người bạn đã gửi đường link kèm đúng hai chữ “nghe thử”.',
      'Dù chúng ta gặp nhau bằng cách nào, cảm ơn bạn đã ở lại nghe đến cuối bài.',
    ],
    signature: 'Orange',
  },
  back: {
    greeting: 'Và còn một điều nữa…',
    body: [
      'Nếu có dịp gặp nhau ở một đêm diễn, hãy hát cùng mình nhé.',
      'Đoạn mình thích nhất là lúc hạ micro xuống, nghe cả khán phòng hát tiếp câu còn dang dở. Khi ấy, mình cũng được làm khán giả của các bạn.',
      'Hẹn gặp bạn ở hàng ghế nào đó, trong một bài hát mà cả hai cùng thuộc.',
    ],
    signature: 'Orange',
  },
};
