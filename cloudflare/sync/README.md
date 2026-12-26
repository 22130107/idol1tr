# Đồng bộ ảnh Google Drive sang R2

Worker `idol1tr-sync` chỉ chạy theo lịch 5 phút trên Cloudflare. Không có URL kích hoạt công khai và không gọi Vercel. Worker phục vụ ảnh `idol1tr-photos` hoạt động riêng.

## Đổi sang Drive của khách

Chỉ chia sẻ quyền xem qua liên kết. Giữ quyền chỉnh sửa cho người quản lý ảnh. Tệp phải cho phép tải xuống khi chưa đăng nhập. Mỗi thư mục nên có ít nhất một ảnh. Không dùng cùng một thư mục cho hai trang.

Từ thư mục dự án, mở PowerShell 7. Lệnh đầu chỉ kiểm tra. Lệnh thứ hai yêu cầu nhập lại hai link, kiểm tra rồi thay cả hai biến trên Cloudflare bằng Wrangler đã đăng nhập.

```powershell
./cloudflare/sync/Set-DriveAlbums.ps1
./cloudflare/sync/Set-DriveAlbums.ps1 -Apply
```

Cũng có thể thay từng biến ở Cloudflare Workers & Pages → `idol1tr-sync` → Settings → Variables and Secrets. Chọn kiểu **Secret**. Không cần sửa Vercel. Khi Cron tải thành công ảnh đầu tiên của thư mục mới, album đó chuyển sang vùng R2 riêng. Ảnh cũ vẫn còn trong R2 và có thể còn trong bộ nhớ đệm. Nếu link sai hoặc thư mục mới trống, trang tiếp tục dùng album trước.

| Biến | Giá trị |
| --- | --- |
| `GOOGLE_DRIVE_HOME_FOLDER_ID` | Link hoặc ID thư mục ảnh trang chủ |
| `GOOGLE_DRIVE_WISHES_FOLDER_ID` | Link hoặc ID thư mục ảnh trang lời chúc |
| `GOOGLE_DRIVE_API_KEY` | Tùy chọn. Chỉ đặt khi muốn dùng Drive API thay cho danh sách công khai |

Mặc định Worker đọc danh sách nhúng công khai của Google. Danh sách này có thể thay đổi định dạng hoặc thiếu ảnh với thư mục lớn. Nếu cần phân trang bằng API chính thức, bật Drive API và cấu hình khóa giới hạn cho API đó. Không đưa khóa vào Git, biến VITE hoặc tham số URL.

## Vận hành

- Mỗi album lấy ảnh trực tiếp trong thư mục, bỏ qua thư mục con. Hỗ trợ JPG, PNG, WebP, AVIF và GIF tối đa 20 MiB mỗi ảnh. Cloudflare Images còn áp dụng giới hạn kích thước của dịch vụ.
- Mỗi lượt xử lý tối đa 2 ảnh mới hoặc thay đổi cho mỗi album. Lô lớn cần nhiều lượt. Thay đổi ảnh có cùng ID sẽ cập nhật hai bản WebP cũ. Đổi tên đơn thuần không thay đổi vị trí trên trang.
- Tải lại một tệp với ID mới được coi là ảnh mới. Xóa ảnh trên Drive không xóa bản R2. Không sửa hoặc xóa các tệp trong `_sync/` vì đây là dữ liệu đối chiếu từng album. Không sử dụng các tệp photos.json cũ để xác định ảnh mới.
- Ảnh nhỏ tối đa 512 × 820, ảnh lớn tối đa 1800 × 1920. Các bản mới hiển thị sau khi bộ nhớ đệm danh sách hết hạn và trang được tải lại.
- Mỗi lần Cron kiểm tra danh sách và luân phiên đối chiếu thông tin sửa đổi. Ảnh đã sửa cùng ngày có thể cần nhiều lượt để phát hiện. Kiểm tra kết quả ở mục Logs của Worker. Không ghi khóa, ID hoặc tên ảnh vào log.

## Kiểm thử và triển khai

Chạy từ thư mục gốc dự án bằng Node và Wrangler đã đăng nhập.

```sh
node --test cloudflare/sync/worker.test.mjs cloudflare/photos/worker.test.mjs
npx wrangler deploy --config cloudflare/photos/wrangler.jsonc --keep-vars
npx wrangler deploy --config cloudflare/sync/wrangler.jsonc --keep-vars
```

Không cần triển khai lại Vercel khi thay ảnh hay cập nhật Worker này.
