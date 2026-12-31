# XCamera Pro • Kho APK thử nghiệm
Web độc lập cho GitHub + Cloudflare Pages Functions + R2. Giao diện tiếng Việt dùng được trên điện thoại. GitHub giữ mã nguồn và giao diện đã build. APK và ghi chú nằm trong R2 của bạn, tách riêng với bản chạy trên ChatGPT Sites. GitHub Pages thuần không chạy được API này.

## Triển khai lần đầu
1. Giải nén ZIP. Tạo repo GitHub, ví dụ xcamera-builds. Đưa **nội dung** thư mục vừa giải nén lên nhánh main để dist/, functions/, lib/ và README.md nằm ngay gốc. Không đưa nguyên ZIP, khóa, APK hoặc mã ký lên GitHub.
2. Trong Cloudflare Dashboard, vào R2 Object Storage, tạo bucket riêng, ví dụ xcamera-apk. Không bật public access cho bucket. Kiểm tra chi phí R2 và điều kiện kích hoạt trên tài khoản của bạn.
3. Vào Workers & Pages, chọn tạo ứng dụng Pages, Connect to Git, cấp quyền repo vừa tạo và chọn main. Chọn framework None, root để trống, build command exit 0, output directory dist. Có thể đặt SKIP_DEPENDENCY_INSTALL=true vì đã có dist. Lưu và deploy. Chưa cấu hình xong sẽ hiện thông báo kho đang khóa.
4. Trong Settings của dự án Pages, mục Bindings, thêm R2 bucket với tên biến BUCKET trỏ đến bucket vừa tạo ở môi trường Production.
5. Trong Variables and Secrets của Production thêm hai Secret khác nhau. VIEW_PASSWORD là mật khẩu xem kho và tải xuống. ADMIN_KEY là mã đăng APK và xóa. Dùng chuỗi ngẫu nhiên dài ít nhất 32 ký tự ASCII mỗi mã, lưu trong trình quản lý mật khẩu. Không đặt trong mã nguồn, URL hay biến VITE_. Không dùng mật khẩu tài khoản GitHub hoặc Cloudflare. Không dùng chung bucket hoặc mã thật cho bản preview từ nhánh lạ.
6. Deploy lại sau khi lưu binding và secrets. Mở URL HTTPS *.pages.dev, nhập tên người dùng test và mật khẩu VIEW_PASSWORD. Trên điện thoại mở cùng địa chỉ, dùng cùng thông tin. Chỉ chia sẻ mật khẩu xem với người thử tin cậy. Khi muốn thu hồi, đổi mật khẩu và deploy lại.
7. Tùy chọn công khai toàn bộ danh sách, ghi chú và tệp tải xuống bằng cách đặt PUBLIC_DOWNLOADS=true trong Production rồi deploy lại. Mã quản trị vẫn cần để đăng và xóa. Mặc định để trống biến này. Chỉ bật công khai khi mọi APK đều được phép phân phối.

## Cách dùng
- Bấm Tải APK lên hoặc thả file vào vùng vàng. Điền phiên bản như 0.4.1, kênh, ghi chú và giá trị ADMIN_KEY. Chọn Đăng bản thử nghiệm.
- Dùng nút Tải APK hoặc sao chép liên kết. Mỗi lần đăng tạo một URL mới. Xóa bằng biểu tượng thùng rác, xác nhận rồi nhập ADMIN_KEY. Xóa sẽ làm liên kết hết hiệu lực.
- Tối đa 90 MiB mỗi file, kênh Alpha, Beta, RC, Debug. Web chỉ kiểm tra sơ bộ định dạng. Không kiểm tra chữ ký APK hay quét mã độc. Chỉ đăng APK đã tự kiểm tra. Nếu trình duyệt báo lỗi file lớn, kiểm tra giới hạn request và chính sách bảo mật trên tài khoản Cloudflare.
- Thử tải APK của bạn xuống rồi so sánh SHA-256 với file ban đầu bằng Get-FileHash trên Windows. Thử mở cửa sổ ẩn danh để kiểm tra quyền.

## Cập nhật
Đăng APK trên web không cần commit. Nếu sửa giao diện, dùng Node.js 22.12+ và chạy npm install, npm run build, npm test. Commit cả dist và mã nguồn. Nếu chỉ sửa functions hoặc lib thì commit thay đổi để Pages tự deploy. Muốn Pages build từ mã nguồn mỗi lần push, bỏ SKIP_DEPENDENCY_INSTALL và đổi lệnh thành npm run build.
Kiểm thử API cục bộ dùng npm test với R2 mô phỏng. Có thể chạy npx wrangler pages dev dist --r2 BUCKET sau khi tạo .dev.vars cục bộ chứa VIEW_PASSWORD và ADMIN_KEY riêng cho test. Không commit .dev.vars.

Tài liệu
- https://developers.cloudflare.com/pages/framework-guides/deploy-anything/
- https://developers.cloudflare.com/pages/functions/bindings/
- https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/

## Mã QR theo phiên bản
Sau khi đăng APK thành công, hộp QR tự mở. Với bản đã có, nhấn nút QR cạnh Tải APK. Dùng camera điện thoại quét mã và mở liên kết trong trình duyệt. Bấm Lưu QR nếu muốn giữ ảnh PNG. Kho riêng vẫn yêu cầu tài khoản test và mật khẩu xem khi chưa đăng nhập.
Mã QR được tạo tại trình duyệt bằng qrcode-generator 2.0.4 (MIT, xem src/qrcode-license.txt). Mã chỉ chứa địa chỉ tải theo ID bản đăng, không chứa mật khẩu. Hai bản trùng tên vẫn có mã riêng. Sau khi đổi tên miền, hãy tạo lại ảnh QR. Khi xóa APK, mã cũ không còn tải được.
