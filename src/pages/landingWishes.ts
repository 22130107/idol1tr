import type { BirthdayWish } from '../components/quiz/birthdayWish';

// Google Sheets values, including the header row. Extra columns are ignored.
export function wishesFromSheet(rows: readonly (readonly unknown[])[]): BirthdayWish[] {
  const headers = rows[0]?.map(value => String(value).trim().toLowerCase()) ?? [];
  const name = headers.indexOf('tên');
  const message = headers.indexOf('lời chúc');
  if (message < 0) return [];

  const wishes: BirthdayWish[] = [];
  for (const row of rows.slice(1)) {
    const text = String(row[message] ?? '').trim();
    if (text) wishes.push({ name: String(row[name] ?? '').trim(), message: text });
  }
  return wishes;
}

export const demoWishes = wishesFromSheet([
  ['Tên', 'Lời chúc'],
  ['Bông', 'Chúc Cam tuổi mới có thật nhiều sân khấu để hát hết mình. Tụi em sẽ ở dưới hát thật to cùng chị!'],
  ['Minh Anh', 'Có những hôm tan làm muộn, em nghe “Khi em lớn” suốt đường về. Cảm ơn chị đã ở bên em những ngày đó. Sinh nhật vui nha chị!'],
  ['Mèo Mun', 'Mong hôm nay Cam được ngủ nướng, ăn miếng bánh có nhiều dâu nhất và nhận thật nhiều cái ôm.'],
  ['Khoa', 'Tuổi mới cứ thử những điều chị thích nhé. Dù chị hát thể loại nào, em vẫn hóng bài mới lúc 0 giờ!'],
  ['Hạt Dẻ', 'Chúc chị Mỹ một năm có nhiều chuyến đi chơi đến mức phải mua thêm một cuốn album để dán ảnh.'],
  ['Linh Chi', 'Hẹn gặp lại chị ở hàng ghế đầu. Lần tới em nhất định sẽ mang theo tấm bảng cổ vũ tự tay em vẽ!'],
  ['Nắng', 'Mỗi lần nghe giọng Cam là em lại thấy lòng dịu đi một chút. Mong âm nhạc cũng luôn cho Cam cảm giác ấy.'],
  ['An', 'Chúc chị sinh nhật vui vẻ! Em với bạn thân quen nhau nhờ cùng mê nhạc chị, giờ tụi em đi xem chị hát cùng nhau rồi đó.'],
  ['Cá Nhỏ', 'Mong chị có những buổi sáng thật thảnh thơi, một ly cà phê vừa ý và cả ngày được làm điều mình thích.'],
  ['Tú', 'Đến năm 60 tuổi tụi mình vẫn hẹn nhau đi nghe Cam hát nha. Chúc mừng sinh nhật Orange!'],
]);

// Development preview only. Vary the text length and include unsigned notes.
export function previewWishes(): BirthdayWish[] {
  const first = ['Minh', 'Ngọc', 'Thanh', 'Nhật', 'Hoàng', 'Thảo', 'Hà', 'Bảo', 'Khánh'];
  const last = ['Vy', 'An', 'Nhi', 'Phương', 'Lâm', 'Hân', 'Linh', 'Ngân', 'Thư', 'Anh'];
  const memories = [
    'Em vẫn giữ chiếc vé đầu tiên đi xem chị hát trong ví.',
    'Từ Đà Nẵng gửi Cam một cái ôm thật chặt!',
    'Hồi mới lên thành phố, em hay mở nhạc của chị lúc nấu cơm. Căn phòng trọ nhỏ xíu tự nhiên thấy ấm hơn hẳn.',
    'Chúc mừng sinh nhật cô gái tháng Một!',
    'Cả nhóm tụi em vừa hát hết một vòng playlist của chị ở phòng karaoke. Đoạn lên cao thì ai cũng chuyền mic cho nhau.',
    'Cảm ơn Cam vì đã viết nhạc.',
    'Mẹ em giờ còn thuộc lời hơn cả em rồi chị ơi.',
    'Nhớ lần đầu nghe chị hát live, em mải nghe đến mức quên bấm quay. Bù lại em nhớ rất rõ cả khán phòng hát cùng chị lúc ấy.',
    'Thêm một tuổi mới rồi đó Cam ơi!',
    'Chiếc tai nghe cũ đã thay bằng chiếc mới, bài hát mở đầu vẫn là nhạc của chị.',
    'Tụi em gửi lời chúc từ hàng ghế cuối cùng nè!',
    'Em đã tập đàn được trọn vẹn một bài của chị. Mất ba tháng và rất nhiều lần bấm sai hợp âm, nhưng cuối cùng em cũng làm được rồi!',
    'Hôm nay em mua một chiếc bánh nhỏ để ăn mừng cùng chị từ xa.',
    'Sinh nhật vui nha chị Mỹ!',
    'Mỗi chuyến xe về quê đều có giọng hát của chị đi cùng.',
    'Em quen người bạn thân nhất bây giờ trong lúc xếp hàng chờ vào xem chị diễn. Năm nay hai đứa vẫn hẹn nhau đi tiếp.',
    'Thương giọng cười của Cam lắm.',
    'Đúng 0 giờ ngày 5 tháng 1, em có mặt để chúc mừng sinh nhật chị đây!',
  ];
  const greetings = [
    'Chúc chị một năm hát thật vui và ngủ thật ngon.',
    'Mong mỗi lần đứng trên sân khấu, chị đều nhìn thấy thật nhiều gương mặt thân quen.',
    'Tuổi mới cứ làm điều chị thích nhé!',
    'Mong những bản thu chị yêu nhất sớm được đến tai mọi người. Em sẽ dành hẳn một buổi tối để nghe từ đầu đến cuối.',
    'Chúc Cam luôn khỏe và cười thật nhiều.',
    'Mong chị có thời gian đi chơi cùng gia đình, chụp thật nhiều hình và ăn những món mình mê.',
    'Hẹn gặp chị dưới ánh đèn sân khấu!',
    'Chúc chị đủ can đảm để thử một màu nhạc thật khác, kể cả khi chỉ mới có mình chị hình dung ra nó.',
    'Mong tuổi mới dịu dàng với chị.',
    'Chúc Cam gặp được những người bạn đồng hành thật hợp ý và có thêm nhiều kỷ niệm đẹp trong phòng thu.',
    'Hôm nay nhớ dành miếng bánh ngon nhất cho mình nha.',
    'Mong chị luôn tìm được niềm vui cả trong những ngày rất bình thường, chẳng có lịch diễn hay buổi thu nào.',
    'Tụi em vẫn ở đây nghe chị hát.',
    'Chúc chị có thêm những chuyến đi xa và những buổi chiều thảnh thơi ngồi nhìn biển.',
    'Mong điều chị ước khi thổi nến hôm nay sẽ thành hiện thực.',
  ];
  return [...demoWishes, ...Array.from({ length: 100 - demoWishes.length }, (_, i) => ({
    name: i % 13 === 0 ? '' : `${first[i % first.length]} ${last[i % last.length]}`,
    message: memories[i % memories.length] + (i % 7 === 0 ? '\n' : ' ') + greetings[i % greetings.length],
  }))];
}
