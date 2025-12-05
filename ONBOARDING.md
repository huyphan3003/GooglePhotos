# Hướng dẫn cho thành viên mới

Hướng dẫn chi tiết để các thành viên trong nhóm có thể chạy project sau khi code đã được push lên GitHub.

## 📋 Yêu cầu hệ thống

Trước khi bắt đầu, đảm bảo bạn đã cài đặt:

- ✅ **PHP >= 8.2** - [Download PHP](https://www.php.net/downloads.php)
- ✅ **Composer** - [Download Composer](https://getcomposer.org/download/)
- ✅ **Node.js >= 18** - [Download Node.js](https://nodejs.org/)
- ✅ **MySQL >= 8.0** hoặc **PostgreSQL** hoặc **SQLite**
- ✅ **Git** - [Download Git](https://git-scm.com/downloads)

### Kiểm tra cài đặt

```bash
# Kiểm tra PHP
php -v

# Kiểm tra Composer
composer --version

# Kiểm tra Node.js
node --version

# Kiểm tra npm
npm --version

# Kiểm tra Git
git --version
```

## 🚀 Bước 1: Clone Repository

```bash
# Clone repository từ GitHub
git clone <repository-url>
cd GooglePhotos
```

**Lưu ý:** Thay `<repository-url>` bằng URL thực tế của repository trên GitHub.

## 🔧 Bước 2: Cài đặt Dependencies

### Cách 1: Sử dụng Script Setup Tự động (Khuyến nghị)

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
- Tạo file `.env` từ `.env.example`
- Cài đặt PHP dependencies (Composer)
- Cài đặt Node.js dependencies (npm)
- Generate application key
- Tạo storage link

### Cách 2: Cài đặt thủ công

```bash
# 1. Cài đặt PHP dependencies
composer install

# 2. Tạo file .env
cp .env.example .env

# 3. Generate application key
php artisan key:generate

# 4. Cài đặt Node.js dependencies
npm install

# 5. Tạo storage link
php artisan storage:link
```

## ⚙️ Bước 3: Cấu hình Database

### Option 1: Sử dụng MySQL/PostgreSQL

1. **Tạo database:**
   ```sql
   CREATE DATABASE google_photos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. **Cập nhật file `.env`:**
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=google_photos
   DB_USERNAME=root
   DB_PASSWORD=your_password
   ```

### Option 2: Sử dụng SQLite (Nhanh nhất cho development)

1. **Cập nhật file `.env`:**
   ```env
   DB_CONNECTION=sqlite
   # Comment hoặc xóa các dòng DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD
   ```

2. **Tạo file database:**
   ```bash
   # Linux/Mac
   touch database/database.sqlite
   
   # Windows
   New-Item -ItemType File -Path database/database.sqlite
   ```

## 🗄️ Bước 4: Chạy Migrations

```bash
php artisan migrate
```

Nếu muốn chạy với dữ liệu mẫu (nếu có seeder):
```bash
php artisan migrate --seed
```

## 🏗️ Bước 5: Build Frontend Assets

```bash
# Build cho production
npm run build

# Hoặc chạy development mode (sẽ tự động rebuild khi có thay đổi)
npm run dev
```

## ▶️ Bước 6: Chạy Project

### Cách 1: Chạy cả Backend và Frontend cùng lúc (Khuyến nghị)

```bash
composer run dev
```

Lệnh này sẽ tự động chạy:
- Laravel server (port 8000)
- Vite dev server (port 5173)
- Queue worker
- Log viewer

### Cách 2: Chạy riêng từng service

**Terminal 1 - Backend:**
```bash
php artisan serve
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

**Terminal 3 - Queue Worker (nếu cần):**
```bash
php artisan queue:work
```

## 🌐 Truy cập ứng dụng

Mở trình duyệt và truy cập:
- **URL:** http://localhost:8000
- **Hoặc:** http://127.0.0.1:8000

## ✅ Kiểm tra cài đặt

Sau khi chạy, bạn nên thấy:
- ✅ Trang đăng nhập/đăng ký
- ✅ Không có lỗi trong console (F12)
- ✅ Có thể đăng ký tài khoản mới
- ✅ Có thể đăng nhập

## 🔍 Troubleshooting

### Lỗi "Class not found"
```bash
composer dump-autoload
```

### Lỗi "Vite manifest not found"
```bash
npm run build
```

### Lỗi "Permission denied" trên storage
```bash
# Linux/Mac
chmod -R 775 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

# Windows - đảm bảo user có quyền write
```

### Lỗi database connection
- Kiểm tra database đã được tạo chưa
- Kiểm tra thông tin trong `.env` có đúng không
- Kiểm tra user có quyền truy cập database

### Lỗi "419 PAGE EXPIRED"
- Hard refresh trình duyệt: `Ctrl + Shift + R` (Windows) hoặc `Cmd + Shift + R` (Mac)
- Xóa cookies cho localhost
- Đảm bảo đã chạy `php artisan optimize:clear`

### Port đã được sử dụng
```bash
# Thay đổi port trong .env
APP_PORT=8001

# Hoặc kill process đang dùng port
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:8000 | xargs kill
```

## 📚 Tài liệu tham khảo

- [README.md](README.md) - Tài liệu đầy đủ về project
- [QUICKSTART.md](QUICKSTART.md) - Hướng dẫn nhanh
- [CONTRIBUTING.md](CONTRIBUTING.md) - Hướng dẫn đóng góp code
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - Cấu trúc project

## 🆘 Cần giúp đỡ?

Nếu gặp vấn đề:
1. Kiểm tra [Troubleshooting](#-troubleshooting) ở trên
2. Đọc [README.md](README.md) để biết thêm chi tiết
3. Tạo issue trên GitHub
4. Liên hệ team lead hoặc thành viên khác trong nhóm

## 🎯 Checklist cho thành viên mới

- [ ] Đã clone repository
- [ ] Đã chạy script setup hoặc cài đặt thủ công
- [ ] Đã cấu hình database trong `.env`
- [ ] Đã chạy migrations
- [ ] Đã build frontend assets
- [ ] Đã chạy project thành công
- [ ] Đã đăng ký/đăng nhập được
- [ ] Đã đọc README.md và CONTRIBUTING.md

Chúc bạn code vui vẻ! 🚀

