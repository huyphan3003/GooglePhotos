# Getting Started - Hướng dẫn cho thành viên mới

Hướng dẫn nhanh để các thành viên trong nhóm có thể chạy project sau khi code đã được push lên GitHub.

## 📋 Checklist nhanh

1. ✅ Clone repository từ GitHub
2. ✅ Chạy script setup tự động
3. ✅ Cấu hình database trong `.env`
4. ✅ Chạy migrations
5. ✅ Build frontend assets
6. ✅ Chạy project

## 🚀 Hướng dẫn từng bước

### Bước 1: Clone Repository

```bash
git clone <repository-url>
cd GooglePhotos
```

**Lưu ý:** Thay `<repository-url>` bằng URL thực tế của repository trên GitHub (ví dụ: `https://github.com/username/GooglePhotos.git`)

### Bước 2: Chạy Script Setup

**Trên Linux/Mac:**
```bash
chmod +x setup.sh
./setup.sh
```

**Trên Windows (PowerShell):**
```powershell
.\setup.ps1
```

Script sẽ tự động:
- ✅ Tạo file `.env` từ `.env.example`
- ✅ Cài đặt PHP dependencies (Composer)
- ✅ Cài đặt Node.js dependencies (npm)
- ✅ Generate application key
- ✅ Tạo storage link
- ✅ Build frontend assets

### Bước 3: Cấu hình Database

Mở file `.env` và cập nhật thông tin database:

**Option 1: MySQL/PostgreSQL**
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=google_photos
DB_USERNAME=root
DB_PASSWORD=your_password
```

**Option 2: SQLite (Nhanh nhất, không cần cài MySQL)**
```env
DB_CONNECTION=sqlite
# Comment hoặc xóa các dòng DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD
```

Sau đó tạo file database (nếu dùng SQLite):
```bash
# Linux/Mac
touch database/database.sqlite

# Windows
New-Item -ItemType File -Path database/database.sqlite
```

### Bước 4: Chạy Migrations

```bash
php artisan migrate
```

### Bước 5: Chạy Project

```bash
# Chạy cả backend và frontend cùng lúc
composer run dev
```

Hoặc chạy riêng:
```bash
# Terminal 1
php artisan serve

# Terminal 2
npm run dev
```

### Bước 6: Truy cập ứng dụng

Mở trình duyệt: **http://localhost:8000**

## ⚠️ Lưu ý quan trọng

1. **Đảm bảo đã cài đặt:**
   - PHP >= 8.2
   - Composer
   - Node.js >= 18
   - MySQL hoặc SQLite

2. **Nếu gặp lỗi:**
   - Xem phần [Troubleshooting](#-troubleshooting) bên dưới
   - Đọc [ONBOARDING.md](ONBOARDING.md) để có hướng dẫn chi tiết hơn

## 🔍 Troubleshooting

### Lỗi "Class not found"
```bash
composer dump-autoload
```

### Lỗi "Vite manifest not found"
```bash
npm run build
```

### Lỗi database connection
- Kiểm tra database đã được tạo chưa
- Kiểm tra thông tin trong `.env` có đúng không
- Kiểm tra user có quyền truy cập database

### Lỗi permission trên storage
```bash
# Linux/Mac
chmod -R 775 storage bootstrap/cache

# Windows - đảm bảo user có quyền write
```

### Port đã được sử dụng
Thay đổi port trong `.env`:
```env
APP_PORT=8001
```

## 📚 Tài liệu tham khảo

- [ONBOARDING.md](ONBOARDING.md) - Hướng dẫn chi tiết đầy đủ
- [README.md](README.md) - Tài liệu chính của project
- [QUICKSTART.md](QUICKSTART.md) - Hướng dẫn nhanh
- [CONTRIBUTING.md](CONTRIBUTING.md) - Hướng dẫn đóng góp code

## 🆘 Cần giúp đỡ?

Nếu gặp vấn đề:
1. Kiểm tra phần Troubleshooting ở trên
2. Đọc [ONBOARDING.md](ONBOARDING.md) để có hướng dẫn chi tiết
3. Tạo issue trên GitHub
4. Liên hệ team lead hoặc thành viên khác trong nhóm

---

**Chúc bạn code vui vẻ! 🚀**

