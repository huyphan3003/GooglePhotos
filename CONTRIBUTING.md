# Contributing to Google Photos Clone

Cảm ơn bạn đã quan tâm đến việc đóng góp cho dự án Google Photos Clone! 🎉

## Bắt đầu

### Yêu cầu hệ thống

- PHP >= 8.2
- Composer
- Node.js >= 18
- MySQL >= 8.0 hoặc PostgreSQL hoặc SQLite
- Redis (tùy chọn, cho cache/queue)

### Cài đặt

1. **Fork và clone repository:**
   ```bash
   git clone https://github.com/your-username/GooglePhotos.git
   cd GooglePhotos
   ```

2. **Chạy script setup tự động:**
   
   **Trên Linux/Mac:**
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```
   
   **Trên Windows:**
   ```powershell
   .\setup.ps1
   ```

3. **Hoặc cài đặt thủ công:**
   ```bash
   composer install
   cp .env.example .env
   php artisan key:generate
   npm install
   php artisan migrate
   php artisan storage:link
   npm run build
   ```

4. **Cấu hình database trong `.env`:**
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=google_photos
   DB_USERNAME=root
   DB_PASSWORD=your_password
   ```

## Quy trình làm việc

### 1. Tạo branch mới

Luôn tạo branch mới từ `main` (hoặc `12.x`):

```bash
git checkout main
git pull origin main
git checkout -b feature/your-feature-name
```

### 2. Quy tắc đặt tên branch

- `feature/` - Tính năng mới
- `bugfix/` - Sửa lỗi
- `hotfix/` - Sửa lỗi khẩn cấp
- `refactor/` - Refactor code
- `docs/` - Cập nhật tài liệu

Ví dụ:
- `feature/add-video-support`
- `bugfix/fix-photo-upload-error`
- `docs/update-readme`

### 3. Coding Standards

#### PHP (Laravel)

- Tuân thủ [PSR-12](https://www.php-fig.org/psr/psr-12/) coding standard
- Sử dụng Laravel Pint để format code:
  ```bash
  ./vendor/bin/pint
  ```
- Viết code có type hints và return types
- Viết PHPDoc cho các method public

#### TypeScript/React

- Sử dụng TypeScript strict mode
- Tuân thủ ESLint rules
- Sử dụng functional components với hooks
- Đặt tên component theo PascalCase

#### Database

- Tạo migration cho mọi thay đổi database
- Đặt tên migration mô tả rõ ràng: `2025_01_15_120000_add_index_to_photos_table.php`
- Không commit file migration đã chạy với dữ liệu test

### 4. Testing

Chạy tests trước khi commit:

```bash
php artisan test
```

Viết test cho:
- Tính năng mới
- Bug fixes
- API endpoints
- Business logic quan trọng

### 5. Commit Messages

Sử dụng [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: Tính năng mới
- `fix`: Sửa lỗi
- `docs`: Tài liệu
- `style`: Formatting, missing semi colons, etc
- `refactor`: Refactoring code
- `test`: Thêm tests
- `chore`: Maintenance tasks

**Ví dụ:**
```
feat(photos): add video upload support

- Support MP4, WebM, QuickTime formats
- Add video thumbnail generation
- Update upload validation rules

Closes #123
```

### 6. Pull Request

1. **Đảm bảo code đã được test:**
   ```bash
   php artisan test
   npm run build
   ```

2. **Cập nhật CHANGELOG.md** nếu cần

3. **Tạo Pull Request:**
   - Mô tả rõ ràng những thay đổi
   - Link đến issue liên quan (nếu có)
   - Thêm screenshots cho UI changes
   - Đảm bảo CI/CD pass

4. **Review process:**
   - Chờ ít nhất 1 reviewer approve
   - Sửa các comments từ reviewer
   - Đảm bảo không có conflicts với main branch

## Cấu trúc Code

### Backend (Laravel)

```
app/
├── Console/Commands/     # Artisan commands
├── Http/
│   ├── Controllers/      # Controllers
│   ├── Middleware/       # Middleware
│   ├── Requests/         # Form Requests (validation)
│   └── Resources/        # API Resources
├── Jobs/                 # Queue Jobs
├── Models/               # Eloquent Models
├── Notifications/        # Notification Classes
└── Services/             # Business Logic Services
```

### Frontend (React + TypeScript)

```
resources/js/
├── Components/           # Reusable React Components
├── Layouts/             # Layout Components
├── Pages/               # Inertia Pages
├── lib/                 # Utilities & Helpers
└── types/               # TypeScript Types
```

## Best Practices

1. **Security:**
   - Luôn validate và sanitize user input
   - Sử dụng Form Requests cho validation
   - Không commit credentials vào code

2. **Performance:**
   - Sử dụng eager loading để tránh N+1 queries
   - Cache kết quả query khi cần
   - Optimize images khi upload

3. **Error Handling:**
   - Sử dụng try-catch cho operations có thể fail
   - Log errors đầy đủ
   - Trả về error messages rõ ràng cho user

4. **Documentation:**
   - Viết comments cho code phức tạp
   - Cập nhật README khi thêm tính năng mới
   - Document API endpoints

## Câu hỏi?

Nếu có câu hỏi, hãy:
- Tạo issue trên GitHub
- Liên hệ maintainer qua email
- Tham gia discussion trong repository

Cảm ơn bạn đã đóng góp! 🙏


