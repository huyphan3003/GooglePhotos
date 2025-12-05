# Quick Start Guide

Hướng dẫn nhanh để bắt đầu với Google Photos Clone trong 5 phút! ⚡

## Yêu cầu nhanh

- ✅ PHP >= 8.2
- ✅ Composer
- ✅ Node.js >= 18
- ✅ MySQL hoặc SQLite

## Cài đặt nhanh (3 bước)

### Bước 1: Clone và vào thư mục

```bash
git clone <repository-url>
cd GooglePhotos
```

### Bước 2: Chạy script setup

**Linux/Mac:**
```bash
chmod +x setup.sh
./setup.sh
```

**Windows:**
```powershell
.\setup.ps1
```

### Bước 3: Cấu hình và chạy

1. **Cập nhật `.env` với thông tin database:**
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=google_photos
   DB_USERNAME=root
   DB_PASSWORD=your_password
   ```

2. **Chạy migrations:**
   ```bash
   php artisan migrate
   ```

3. **Khởi động server:**
   ```bash
   # Chạy cả backend và frontend
   composer run dev
   
   # Hoặc chạy riêng:
   # Terminal 1: php artisan serve
   # Terminal 2: npm run dev
   ```

4. **Truy cập ứng dụng:**
   - Mở trình duyệt: `http://localhost:8000`
   - Đăng ký tài khoản mới hoặc đăng nhập

## Sử dụng SQLite (Nhanh nhất cho development)

Nếu bạn muốn bắt đầu nhanh mà không cần cài MySQL:

1. **Cập nhật `.env`:**
   ```env
   DB_CONNECTION=sqlite
   # Xóa hoặc comment các dòng DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD
   ```

2. **Tạo file database:**
   ```bash
   touch database/database.sqlite
   ```

3. **Chạy migrations:**
   ```bash
   php artisan migrate
   ```

## Các lệnh hữu ích

```bash
# Chạy tests
php artisan test

# Xem routes
php artisan route:list

# Clear cache
php artisan cache:clear
php artisan config:clear
php artisan view:clear

# Tạo user mới (tinker)
php artisan tinker
>>> User::create(['name' => 'Test User', 'email' => 'test@example.com', 'password' => bcrypt('password')])
```

## Troubleshooting nhanh

### Lỗi "Class not found"
```bash
composer dump-autoload
```

### Lỗi "Vite manifest not found"
```bash
npm run build
```

### Lỗi permission trên storage
```bash
# Linux/Mac
chmod -R 775 storage bootstrap/cache

# Windows - đảm bảo user có quyền write
```

### Reset database
```bash
php artisan migrate:fresh
# Hoặc với SQLite
rm database/database.sqlite
touch database/database.sqlite
php artisan migrate
```

## Tiếp theo?

- 📖 Đọc [README.md](README.md) để biết thêm chi tiết
- 🤝 Xem [CONTRIBUTING.md](CONTRIBUTING.md) để đóng góp
- 🐛 Tạo issue nếu gặp vấn đề

Chúc bạn code vui vẻ! 🚀


