# Google Photos Clone

Ứng dụng lưu trữ và chia sẻ ảnh/video được xây dựng với Laravel, React, và Inertia.js.

> 🚀 **Mới bắt đầu?** Xem [QUICKSTART.md](QUICKSTART.md) để cài đặt nhanh trong 5 phút!
> 
> 👥 **Thành viên mới trong nhóm?** Xem [ONBOARDING.md](ONBOARDING.md) hoặc [GETTING_STARTED.md](GETTING_STARTED.md) để có hướng dẫn chi tiết!
> 
> 👥 **Thành viên mới trong nhóm?** Xem [ONBOARDING.md](ONBOARDING.md) để có hướng dẫn chi tiết từng bước!

## Tính năng

### ✅ Đã hoàn thành

- **Xác thực người dùng**: Đăng nhập, đăng ký, quên mật khẩu, đặt lại mật khẩu
- **Upload & xử lý ảnh**: Upload đa file, tạo thumbnail, tối ưu ảnh, trích xuất metadata EXIF
- **Thư viện ảnh**: Grid view, preview modal, favorite, infinite scroll, lazy loading
- **Album**: CRUD album, auto album theo ngày/địa điểm
- **Chia sẻ**: Tạo link chia sẻ (có mật khẩu, thời hạn), chia sẻ trực tiếp cho bạn bè
- **Bạn bè**: Gửi/nhận lời mời, chấp nhận/từ chối, block/unblock, hủy kết bạn
- **Notifications**: Thông báo khi có lời mời kết bạn, chia sẻ, chấp nhận lời mời
- **Thùng rác**: Khôi phục/xóa từng ảnh, bulk actions
- **Quota & tối ưu**: Dashboard hiển thị quota, cache thumbnail, background jobs, throttle upload
- **Infrastructure**: Docker Compose setup

## Yêu cầu hệ thống

- PHP >= 8.2
- Composer
- Node.js >= 18
- MySQL >= 8.0 hoặc PostgreSQL
- Redis (tùy chọn, cho cache/queue)

## Cài đặt

> 👥 **Thành viên mới?** Xem [ONBOARDING.md](ONBOARDING.md) để có hướng dẫn chi tiết từng bước!

### Cách 1: Sử dụng Script Setup Tự động (Khuyến nghị cho người mới)

Script này sẽ tự động cài đặt tất cả dependencies và cấu hình cơ bản.

**Trên Linux/Mac:**
```bash
# Clone repository
git clone <repository-url>
cd GooglePhotos

# Chạy script setup
chmod +x setup.sh
./setup.sh
```

**Trên Windows (PowerShell):**
```powershell
# Clone repository
git clone <repository-url>
cd GooglePhotos

# Chạy script setup
.\setup.ps1
```

Sau khi chạy script, cập nhật file `.env` với thông tin database của bạn và chạy migrations:
```bash
php artisan migrate
```

### Cách 2: Sử dụng Docker (Khuyến nghị cho Production)

```bash
# Clone repository
git clone <repository-url>
cd GooglePhotos

# Copy file môi trường
cp .env.example .env

# Chỉnh sửa .env với thông tin database, redis, etc.

# Build và chạy containers
docker-compose up -d

# Chạy migrations
docker-compose exec app php artisan migrate

# Tạo storage link
docker-compose exec app php artisan storage:link

# Build frontend assets
docker-compose exec app npm install
docker-compose exec app npm run build
```

Truy cập ứng dụng tại: `http://localhost`

### Cách 3: Cài đặt thủ công

```bash
# Clone repository
git clone <repository-url>
cd GooglePhotos

# Cài đặt dependencies
composer install
npm install

# Copy file môi trường
cp .env.example .env
php artisan key:generate

# Cấu hình database trong .env
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=google_photos
# DB_USERNAME=root
# DB_PASSWORD=

# Chạy migrations
php artisan migrate

# Tạo storage link
php artisan storage:link

# Build frontend assets
npm run build

# Chạy development server
php artisan serve
npm run dev
```

Truy cập ứng dụng tại: `http://127.0.0.1:8000`

**Lưu ý:** Để chạy cả backend và frontend cùng lúc, bạn có thể sử dụng:
```bash
composer run dev
```

## Cấu hình

### Environment Variables

Các biến môi trường quan trọng trong `.env`:

```env
APP_URL=http://127.0.0.1:8000
APP_ENV=local
APP_DEBUG=true

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=google_photos
DB_USERNAME=root
DB_PASSWORD=

QUEUE_CONNECTION=database
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# Mail configuration
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your-username
MAIL_PASSWORD=your-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@example.com
MAIL_FROM_NAME="Google Photos Clone"

# Media configuration
MEDIA_DEFAULT_STORAGE_LIMIT_BYTES=16106127360  # 15 GB
MEDIA_MAX_FILES_PER_REQUEST=25
MEDIA_MAX_SINGLE_FILE_SIZE=51200  # 50 MB (in KB)
MEDIA_OPTIMIZE_IMAGES=true
MEDIA_TRASH_RETENTION_DAYS=30
```


### PHP Configuration

Đảm bảo các extension sau được bật trong `php.ini`:

```ini
extension=gd
extension=exif
extension=pdo_mysql
extension=mbstring
extension=fileinfo
```

Và các giới hạn upload:

```ini
upload_max_filesize=128M
post_max_size=512M
max_file_uploads=25
memory_limit=512M
```

## Sử dụng

### Queue Workers

Để xử lý background jobs (tối ưu ảnh):

```bash
php artisan queue:work
```

Hoặc với Docker:

```bash
docker-compose exec queue php artisan queue:work
```

### Scheduler

Để chạy scheduled tasks (xóa thùng rác tự động):

```bash
php artisan schedule:work
```

Hoặc với Docker, scheduler đã được cấu hình tự động.

### Artisan Commands

```bash
# Tái xử lý ảnh (tạo lại thumbnail/optimized)
php artisan photos:reprocess --all

# Tái xử lý ảnh cụ thể
php artisan photos:reprocess --uuid=<photo-uuid>

# Xóa ảnh quá hạn trong thùng rác
php artisan photos:purge-trash --days=30
```

## Cấu trúc Project

```
GooglePhotos/
├── app/
│   ├── Console/Commands/      # Artisan commands
│   ├── Http/
│   │   ├── Controllers/       # Controllers
│   │   ├── Middleware/         # Middleware
│   │   ├── Requests/           # Form Requests
│   │   └── Resources/         # API Resources
│   ├── Jobs/                   # Queue Jobs
│   ├── Models/                 # Eloquent Models
│   ├── Notifications/          # Notification Classes
│   └── Services/               # Business Logic Services
├── config/                     # Configuration files
├── database/
│   ├── migrations/             # Database migrations
│   └── seeders/                # Database seeders
├── docker/                     # Docker configurations
├── resources/
│   ├── js/
│   │   ├── Components/         # React Components
│   │   ├── Layouts/            # Layout Components
│   │   └── Pages/              # Inertia Pages
│   └── views/                  # Blade Templates
├── routes/
│   ├── web.php                 # Web routes
│   ├── auth.php                # Auth routes
│   └── console.php             # Console routes
├── storage/
│   └── app/
│       └── public/
│           └── photos/         # Uploaded photos/videos
└── tests/                      # Tests
```

## API Endpoints

### Photos
- `GET /photos` - Danh sách ảnh (hỗ trợ pagination, filter, search)
- `POST /photos` - Upload ảnh/video
- `DELETE /photos/{photo}` - Xóa ảnh (chuyển vào thùng rác)
- `POST /photos/{photo}/favorite` - Toggle favorite
- `POST /photos/{photo}/restore` - Khôi phục từ thùng rác
- `DELETE /photos/{photo}/force` - Xóa vĩnh viễn

### Albums
- `GET /albums` - Danh sách album
- `POST /albums` - Tạo album
- `GET /albums/{uuid}` - Chi tiết album

### Friends
- `GET /friends` - Danh sách bạn bè, lời mời, gợi ý
- `POST /friends/request` - Gửi lời mời kết bạn
- `POST /friends/{friendship}/accept` - Chấp nhận lời mời
- `POST /friends/{friendship}/deny` - Từ chối lời mời
- `POST /friends/{user}/block` - Chặn người dùng
- `POST /friends/{user}/unfriend` - Hủy kết bạn

### Sharing
- `GET /shared` - Danh sách nội dung đã chia sẻ
- `POST /shared` - Tạo link chia sẻ hoặc chia sẻ cho bạn bè

### Notifications
- `GET /notifications` - Danh sách thông báo
- `POST /notifications/{id}/read` - Đánh dấu đã đọc
- `POST /notifications/read-all` - Đánh dấu tất cả đã đọc

### Trash
- `GET /trash` - Danh sách ảnh trong thùng rác
- `POST /trash/restore` - Khôi phục (scope: all hoặc date)
- `DELETE /trash` - Xóa vĩnh viễn (scope: all hoặc date)

## Testing

```bash
php artisan test
```

## Đóng góp

Chúng tôi hoan nghênh mọi đóng góp! Vui lòng đọc [CONTRIBUTING.md](CONTRIBUTING.md) để biết thêm chi tiết về quy trình đóng góp.

### Quy trình đóng góp

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit thay đổi (`git commit -m 'feat: Add some AmazingFeature'`)
4. Push lên branch (`git push origin feature/AmazingFeature`)
5. Mở Pull Request

## Troubleshooting

### Lỗi khi chạy migrations

Nếu gặp lỗi khi chạy migrations, đảm bảo:
- Database đã được tạo
- Thông tin database trong `.env` chính xác
- User có quyền tạo bảng

### Lỗi khi build frontend

```bash
# Xóa node_modules và cài lại
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Lỗi permission trên storage

```bash
# Linux/Mac
chmod -R 775 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

# Windows - đảm bảo user có quyền write
```

## License

MIT License - Xem file [LICENSE](LICENSE) để biết thêm chi tiết.

## Tác giả

Google Photos Clone - Built with Laravel & React

## Hỗ trợ

Nếu bạn gặp vấn đề hoặc có câu hỏi:
- Tạo issue trên GitHub
- Đọc [CONTRIBUTING.md](CONTRIBUTING.md) để biết cách đóng góp
