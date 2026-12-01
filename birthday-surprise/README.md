# A Little Birthday Surprise

Website sinh nhật tương tác gồm:
- `index.html`: trang dành cho người nhận, gồm 3 câu hỏi chọn đáp án và 1 lời nhắn tự do.
- `admin.html`: dashboard đăng nhập để xem phản hồi.
- Firebase Firestore: lưu câu trả lời.
- Firebase Authentication: bảo vệ dashboard.

## 1. Tạo Firebase project
1. Mở https://console.firebase.google.com/ và tạo project.
2. Thêm một ứng dụng Web (biểu tượng `</>`).
3. Sao chép cấu hình SDK vào `firebase-config.js`.
4. Trong Firebase Console, mở **Firestore Database** và tạo database.
5. Mở **Authentication > Sign-in method**, bật **Email/Password**.
6. Trong **Authentication > Users**, tạo tài khoản quản trị bằng email/mật khẩu.
7. Mở người dùng vừa tạo, sao chép **UID**.
8. Trong `firestore.rules`, thay `YOUR_ADMIN_UID` bằng UID vừa sao chép.
9. Dán toàn bộ nội dung `firestore.rules` vào tab Rules của Firestore rồi Publish.

## 2. Chạy thử trên máy
Không nên mở `index.html` trực tiếp bằng `file://` vì trình duyệt chặn ES modules. Hãy dùng một local web server, ví dụ VS Code extension **Live Server**, hoặc chạy:
```bash
python -m http.server 8000
```
Sau đó mở `http://localhost:8000`.

## 3. Đưa website lên Internet
Có thể dùng GitHub Pages:
1. Tạo repository GitHub và tải các file trong thư mục này lên.
2. Vào **Settings > Pages**.
3. Chọn deploy từ branch `main`, thư mục `/root`.
4. Chờ GitHub Pages cấp URL HTTPS.
5. Mở URL trang chủ để kiểm tra gửi phản hồi.
6. Trang quản trị nằm tại `https://TEN-MIEN/admin.html`.

Lưu ý: GitHub Pages là hosting tĩnh; Firebase vẫn là nơi lưu phản hồi. Không đưa mật khẩu admin vào mã nguồn. Cấu hình Firebase web có thể xuất hiện ở frontend; bảo mật dữ liệu dựa vào Firestore Security Rules và quyền Authentication.

## 4. Tạo QR
Sau khi website đã có URL HTTPS, tạo QR trỏ đến URL trang chủ (không phải `admin.html`). In thử và quét bằng điện thoại trước khi tặng.

## 5. Tùy chỉnh nội dung
- Sửa câu hỏi và lựa chọn trong mảng `questions` ở `app.js`.
- Sửa màu sắc, kiểu chữ trong `styles.css`.
- Đổi lời chào trong `index.html`.
- Nếu thêm/bớt trường câu trả lời, cập nhật cả `admin.js` và `firestore.rules`.

## 6. Kiểm tra trước khi gửi
- Gửi thử một phản hồi bằng cửa sổ ẩn danh.
- Đăng nhập `admin.html` bằng tài khoản quản trị và kiểm tra phản hồi.
- Đăng xuất và thử truy cập dashboard lần nữa.
- Không chia sẻ đường dẫn dashboard, email quản trị hoặc mật khẩu với người nhận.

## Ghi chú quyền riêng tư
Thông báo cho người nhận rằng lựa chọn và lời nhắn của họ sẽ được gửi cho người tặng. Không thu thập thông tin nhạy cảm. Dashboard hiện chỉ hiển thị tối đa 100 phản hồi gần nhất.


## 7. Sử dụng trên điện thoại và máy tính
Website dùng cùng một bộ mã nguồn và cùng một URL HTTPS:
- Người nhận quét QR bằng camera điện thoại hoặc mở URL trên máy tính.
- Dashboard mở tại `/admin.html` trên cả điện thoại và máy tính.
- Dữ liệu phản hồi đồng bộ qua cùng Firebase project, không lưu riêng trên thiết bị.
- Giao diện tự co giãn theo chiều rộng màn hình; không cần cài ứng dụng riêng.

Mẹo kiểm tra:
1. Mở URL trên Chrome/Safari điện thoại ở chế độ dọc.
2. Xoay ngang để kiểm tra tablet/điện thoại màn hình rộng.
3. Mở cùng URL trên laptop/desktop.
4. Gửi một phản hồi trên điện thoại rồi đăng nhập dashboard trên máy tính (và thử chiều ngược lại).
