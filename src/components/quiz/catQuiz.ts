const cats = {
  siamese: {
    name: 'Mèo Xiêm', card: 5,
    description: 'Bạn thích những cuộc trò chuyện rôm rả. Đi đâu bạn cũng tìm được một câu chuyện để kéo mọi người lại gần nhau.',
  },
  shorthair: {
    name: 'Mèo Anh lông ngắn', card: 9,
    description: 'Một góc quen và vài người thân là đủ để bạn thấy vui. Bạn biết khi nào cần tạm dừng để nạp lại năng lượng.',
  },
  bengal: {
    name: 'Mèo Bengal', card: 6,
    description: 'Bạn thường là người đầu tiên nói “Thử xem sao!”. Một lối rẽ bất ngờ có thể trở thành phần hay nhất trong ngày của bạn.',
  },
  ragdoll: {
    name: 'Mèo Ragdoll', card: 2,
    description: 'Bạn hay nhận ra những điều nhỏ xíu, như lúc một người bạn bỗng im lặng. Ở cạnh bạn, mọi người cảm thấy được lắng nghe.',
  },
};

export type Cat = keyof typeof cats;

type Answer = [Cat, string];
const questionBank: { title: string; answers: [Answer, Answer] }[] = [
  {
    title: 'Khi đối diện với thử thách mới mẻ, bạn chưa có nhiều kinh nghiệm, bạn thường',
    answers: [
      ['bengal', 'Lao vào làm trước, rồi học dần dần dựa trên kết quả công việc'],
      ['shorthair', 'Tính toán kỹ lưỡng, chuẩn bị thật chỉn chu để giảm rủi ro'],
    ],
  },
  {
    title: 'Bạn đến một bữa tiệc chỉ quen mỗi chủ nhà. Bạn sẽ làm gì?',
    answers: [
      ['siamese', 'Chủ động làm quen với cả bàn'],
      ['ragdoll', 'Ngồi cạnh một người cũng đang ở một mình'],
    ],
  },
  {
    title: 'Bạn muốn dành tối thứ Sáu để làm gì?',
    answers: [
      ['shorthair', 'Ở nhà, cuộn mình trong chăn xem phim'],
      ['siamese', 'Rủ hội bạn đi ăn và kể chuyện cả tuần'],
    ],
  },
  {
    title: 'Đến lượt bạn chuẩn bị quà sinh nhật cho bạn thân. Bạn chọn gì?',
    answers: [
      ['ragdoll', 'Một cuốn album ảnh kèm những lời nhắn viết tay'],
      ['bengal', 'Một chuyến đi bí mật đến nơi cả hai chưa từng tới'],
    ],
  },
  {
    title: 'Bạn vừa nghe được một bài hát rất hay. Điều đầu tiên bạn làm là gì?',
    answers: [
      ['bengal', 'Tìm thêm những nghệ sĩ có màu nhạc tương tự'],
      ['ragdoll', 'Gửi bài hát cho người mà mình vừa nghĩ đến'],
    ],
  },
  {
    title: 'Trong một buổi họp nhóm, bạn thấy thoải mái nhất khi nào?',
    answers: [
      ['siamese', 'Khi được nói ra ý tưởng và cùng mọi người tranh luận'],
      ['shorthair', 'Khi có thời gian ghi lại suy nghĩ rồi mới chia sẻ'],
    ],
  },
  {
    title: 'Một người bạn vừa trải qua một ngày tồi tệ. Bạn thường làm gì?',
    answers: [
      ['ragdoll', 'Ngồi nghe bạn kể hết những điều đang bận lòng'],
      ['siamese', 'Rủ bạn đi ăn rồi kể vài chuyện vui cho bạn cười'],
    ],
  },
  {
    title: 'Bạn có một ngày tự do ở thành phố lạ. Bạn thích cách khám phá nào?',
    answers: [
      ['shorthair', 'Đánh dấu vài địa điểm yêu thích rồi lên lộ trình'],
      ['bengal', 'Cứ đi bộ và rẽ vào bất cứ con phố nào trông thú vị'],
    ],
  },
  {
    title: 'Ở một lễ hội âm nhạc, bạn dễ bị thu hút bởi điều gì hơn?',
    answers: [
      ['siamese', 'Đám đông cùng hát vang một điệp khúc quen thuộc'],
      ['bengal', 'Một sân khấu nhỏ với ban nhạc mình chưa từng nghe'],
    ],
  },
  {
    title: 'Lúc chọn chỗ ngồi trong quán cà phê, bạn thường ưu tiên điều gì?',
    answers: [
      ['shorthair', 'Một góc yên tĩnh, ít người qua lại'],
      ['ragdoll', 'Chỗ ngồi mà người đi cùng sẽ thấy dễ chịu nhất'],
    ],
  },
  {
    title: 'Nếu được học một kỹ năng mới, bạn muốn thử điều gì?',
    answers: [
      ['bengal', 'Tự quay và dựng một đoạn phim ngắn'],
      ['siamese', 'Dẫn chương trình cho một sự kiện của trường hoặc công ty'],
    ],
  },
  {
    title: 'Khi phải đưa ra một quyết định khó, bạn sẽ bắt đầu từ đâu?',
    answers: [
      ['ragdoll', 'Nghĩ xem lựa chọn của mình ảnh hưởng đến những người xung quanh ra sao'],
      ['shorthair', 'Viết ra mặt lợi và mặt hại của từng phương án'],
    ],
  },
  {
    title: 'Hai món trên thực đơn đều hấp dẫn. Bạn gọi món nào?',
    answers: [
      ['bengal', 'Món đặc biệt hôm nay có cái tên rất lạ'],
      ['shorthair', 'Món quen mà lần nào mình cũng thấy ngon'],
    ],
  },
  {
    title: 'Bạn muốn lưu lại kỷ niệm sau một chuyến đi bằng cách nào?',
    answers: [
      ['ragdoll', 'Chọn riêng vài tấm ảnh đẹp gửi cho từng người'],
      ['siamese', 'Đăng một đoạn phim vui và gắn thẻ cả nhóm'],
    ],
  },
  {
    title: 'Khi có chuyện buồn, điều gì giúp bạn thấy nhẹ lòng hơn?',
    answers: [
      ['shorthair', 'Một chút thời gian ở một mình để sắp xếp suy nghĩ'],
      ['ragdoll', 'Một cuộc trò chuyện riêng với người mình tin tưởng'],
    ],
  },
  {
    title: 'Cả nhóm hủy buổi dã ngoại vì trời mưa. Bạn đề xuất gì?',
    answers: [
      ['siamese', 'Tụ tập ở nhà chơi trò chơi tập thể'],
      ['bengal', 'Đổi sang một hoạt động trong nhà chưa ai từng thử'],
    ],
  },
  {
    title: 'Nếu cùng bạn bè tổ chức một đêm nhạc, bạn sẽ nhận phần nào?',
    answers: [
      ['shorthair', 'Sắp xếp danh sách tiết mục và kiểm tra âm thanh'],
      ['siamese', 'Chào đón khách và khuấy động không khí'],
    ],
  },
  {
    title: 'Có một buổi chiều rảnh, bạn muốn làm gì hơn?',
    answers: [
      ['ragdoll', 'Ghé thăm một người thân đã lâu chưa gặp'],
      ['bengal', 'Thử một lớp làm gốm vừa mở gần nhà'],
    ],
  },
  {
    title: 'Bạn thấy vui nhất khi nhận được lời khen nào?',
    answers: [
      ['bengal', '“Đi với bạn lúc nào cũng có chuyện mới để khám phá!”'],
      ['ragdoll', '“Bạn luôn để ý những điều nhỏ xíu mà mình thích.”'],
    ],
  },
  {
    title: 'Khép lại một ngày thật vui, bạn thường làm gì trước khi ngủ?',
    answers: [
      ['siamese', 'Vào nhóm chat kể lại khoảnh khắc hài hước nhất'],
      ['shorthair', 'Tắt thông báo và viết vài dòng nhật ký'],
    ],
  },
];

// Keep the full question bank for later. The closing message is not scored.
export const questions = questionBank.slice(0, 2);
export const closingQuestion = 'Cảm ơn vì đã cùng nhau đi đến đây, chặng đường sắp tới tụi mình sẽ cùng em đến những đích đến xa hơn nữa nhé?';

export function getCat(answers: Cat[]) {
  // The first two questions have disjoint options, so every pair would tie.
  if (answers.length === 2) {
    const adventurous = answers[0] === 'bengal';
    const outgoing = answers[1] === 'siamese';
    if (adventurous) return outgoing ? cats.siamese : cats.bengal;
    return outgoing ? cats.shorthair : cats.ragdoll;
  }
  const votes = { siamese: 0, shorthair: 0, bengal: 0, ragdoll: 0 };
  for (const answer of answers) votes[answer]++;
  // The most recent answer breaks ties between the highest scores.
  const best = answers.reduce((a, b) => votes[a] > votes[b] ? a : b);
  return cats[best];
}
