# Website Dự Án: Tắt Tiếng Thế Giới, Bật Tiếng Chính Mình (Bản Bé Mầm v4)

## 1. Cấu trúc thư mục
- `index.html`: Giao diện chính gồm 4 mục **Khoảng Lặng (Bé Mầm)**, **Góc Tâm Tư Không Phán Xét**, **Bảng Xếp Hạng** và **Sản Phẩm**.
- `data.js`: **File duy nhất bạn cần mở để thay và thêm không giới hạn bài đăng, video/podcast, brochure, poster, truyện 4-koma, sổ nhật ký và nhạc MP3.**
- `audio-engine.js`: Bộ phát 4 bản âm thanh thư giãn tích hợp sẵn + hỗ trợ phát file `.mp3`.
- `style.css` & `script.js`: Giao diện pastel chữa lành và toàn bộ logic tương tác.
- `assets/images/`: Thư mục chứa ảnh thật của Poster, Brochure, Truyện 4-koma, Sổ nhật ký.
- `assets/music/`: Thư mục chứa file nhạc `.mp3` thư giãn (nếu muốn thêm nhạc riêng).

## 2. Cách chỉnh sửa nội dung & thêm không giới hạn sản phẩm
1. Giải nén file ZIP và chép các ảnh `.png`/`.jpg` thật của nhóm vào thư mục `assets/images/`.
2. Mở file `data.js` bằng Notepad hoặc VS Code:
   - **Thay/thêm Bài đăng (`category: "post"`):** Sửa tiêu đề, mô tả ngắn (`excerpt`) và dán nội dung bài viết vào phần `content` (bọc mỗi đoạn trong thẻ `<p>...</p>`).
   - **Thay/thêm Video & Podcast (`category: "video"`):** Lấy mã ID sau chữ `v=` trên link YouTube và điền vào `youtubeId`.
   - **Thay/thêm Brochure, Poster, Truyện 4-koma, Sổ nhật ký:** Điền đường dẫn ảnh `image: "assets/images/ten-anh.png"` và link Google Drive/PDF vào `downloadUrl` (nếu có).
   - **Thêm bao nhiêu sản phẩm cũng được:** Chỉ cần thêm dấu phẩy `,` sau khối `{ ... }` cuối cùng trong `PROJECT_ITEMS` và dán thêm khối mới (đặt `id` không trùng nhau).

## 3. Đăng miễn phí lên GitHub Pages hoặc Vercel
1. Tạo 1 repository mới (Public) trên GitHub.
2. Tải toàn bộ các file (`index.html`, `style.css`, `script.js`, `data.js`, `audio-engine.js`, `README.md`) và thư mục `assets` lên thẳng thư mục gốc repository (để `index.html` nằm ở ngoài cùng).
3. **Lên Vercel:** Vào https://vercel.com -> Đăng nhập GitHub -> **Add New Project** -> Import repository -> Bấm **Deploy**.
4. **Hoặc GitHub Pages:** Vào **Settings** -> **Pages** -> Branch `main`, folder `/ (root)` -> **Save**.
