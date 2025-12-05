# Project Structure

Tài liệu này mô tả cấu trúc của Google Photos Clone project.

## Tổng quan

```
GooglePhotos/
├── .github/                    # GitHub configurations
│   ├── workflows/             # CI/CD workflows
│   └── ISSUE_TEMPLATE/        # Issue templates
├── app/                       # Application code
│   ├── Console/               # Artisan commands
│   ├── Http/                  # HTTP layer
│   │   ├── Controllers/       # Controllers
│   │   ├── Middleware/        # Middleware
│   │   ├── Requests/          # Form Requests (validation)
│   │   └── Resources/         # API Resources
│   ├── Jobs/                  # Queue Jobs
│   ├── Mail/                  # Mail classes
│   ├── Models/                # Eloquent Models
│   ├── Notifications/         # Notification classes
│   ├── Providers/             # Service Providers
│   └── Services/              # Business Logic Services
├── bootstrap/                 # Bootstrap files
├── config/                    # Configuration files
├── database/                  # Database files
│   ├── factories/             # Model factories
│   ├── migrations/            # Database migrations
│   └── seeders/              # Database seeders
├── docker/                    # Docker configurations
│   └── nginx/                # Nginx config
├── public/                    # Public assets
│   └── build/                # Compiled assets
├── resources/                 # Resource files
│   ├── css/                  # CSS files
│   ├── js/                   # JavaScript/TypeScript files
│   │   ├── Components/       # React Components
│   │   ├── Layouts/          # Layout Components
│   │   ├── Pages/            # Inertia Pages
│   │   ├── lib/              # Utilities
│   │   └── types/            # TypeScript types
│   └── views/                # Blade templates
├── routes/                    # Route definitions
│   ├── web.php               # Web routes
│   ├── auth.php              # Auth routes
│   └── console.php           # Console routes
├── storage/                   # Storage files
│   ├── app/                  # Application storage
│   │   ├── private/          # Private files
│   │   └── public/           # Public files
│   ├── framework/            # Framework files
│   └── logs/                 # Log files
├── tests/                     # Test files
│   ├── Feature/              # Feature tests
│   └── Unit/                 # Unit tests
└── vendor/                    # Composer dependencies
```

## File quan trọng

### Configuration Files

- `.env.example` - Template cho environment variables
- `.gitignore` - Git ignore rules
- `.gitattributes` - Git attributes (line endings, etc)
- `.editorconfig` - Editor configuration
- `composer.json` - PHP dependencies
- `package.json` - Node.js dependencies
- `docker-compose.yml` - Docker Compose configuration
- `Dockerfile` - Docker image definition

### Setup Scripts

- `setup.sh` - Setup script cho Linux/Mac
- `setup.ps1` - Setup script cho Windows

### Documentation

- `README.md` - Main documentation
- `QUICKSTART.md` - Quick start guide
- `CONTRIBUTING.md` - Contribution guidelines
- `LICENSE` - MIT License
- `CHANGELOG.md` - Changelog

## Backend Structure

### Controllers

Controllers xử lý HTTP requests và trả về responses:

- `PhotoController` - Quản lý photos
- `AlbumController` - Quản lý albums
- `UploadController` - Xử lý upload
- `ShareController` - Quản lý sharing
- `FriendController` - Quản lý friendships
- `NotificationCenterController` - Quản lý notifications
- `TrashController` - Quản lý trash
- `SearchController` - Tìm kiếm
- `ProfileController` - User profile
- `QuotaController` - Storage quota

### Models

Eloquent models đại diện cho database tables:

- `User` - Users
- `Photo` - Photos
- `Album` - Albums
- `Friendship` - Friendships
- `Share` - Shares
- `ShareRecipient` - Share recipients

### Services

Business logic services:

- `PhotoUploadService` - Xử lý upload và optimization
- `AutoAlbumService` - Tự động tạo albums

### Jobs

Background jobs:

- `OptimizePhotoJob` - Tối ưu ảnh trong background

## Frontend Structure

### Pages

Inertia.js pages (React components):

- `Auth/` - Authentication pages
- `Photos/` - Photo library pages
- `Albums/` - Album pages
- `Friends/` - Friends pages
- `Shared/` - Shared content pages
- `Trash/` - Trash pages
- `Profile/` - Profile pages

### Components

Reusable React components:

- `PhotoGrid` - Photo grid display
- `PhotoPreview` - Photo preview modal
- `UploadDialog` - Upload dialog
- `AlbumCard` - Album card component
- `FriendList` - Friend list component
- Và nhiều components khác...

### Layouts

Layout components:

- `AppLayout` - Main application layout
- `AuthLayout` - Authentication layout

## Database

### Migrations

Database migrations được đặt trong `database/migrations/`:

- `0001_01_01_000000_create_users_table.php`
- `2025_11_12_093213_create_photos_table.php`
- `2025_11_12_093243_create_friendships_table.php`
- `2025_11_12_093342_create_albums_table.php`
- `2025_11_12_093414_create_album_photo_table.php`
- `2025_11_12_093450_create_shares_table.php`
- `2025_11_12_093540_create_share_recipients_table.php`
- `2025_11_12_093614_create_notifications_table.php`

## Testing

Tests được đặt trong `tests/`:

- `Feature/` - Feature tests (integration tests)
- `Unit/` - Unit tests

Chạy tests:
```bash
php artisan test
```

## Build & Deployment

### Development

```bash
composer run dev
```

### Production

```bash
npm run build
php artisan optimize
```

### Docker

```bash
docker-compose up -d
```

## Environment Variables

Xem `.env.example` để biết danh sách đầy đủ các environment variables.

Quan trọng nhất:
- `APP_KEY` - Application key
- `DB_*` - Database configuration
- `MAIL_*` - Mail configuration
- `MEDIA_*` - Media configuration


