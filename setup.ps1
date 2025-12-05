# Google Photos Clone - Setup Script (PowerShell)
# This script automates the setup process for new developers on Windows

Write-Host "🚀 Starting Google Photos Clone setup..." -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (Test-Path .env) {
    Write-Host "⚠️  .env file already exists. Skipping creation." -ForegroundColor Yellow
} else {
    Write-Host "📝 Creating .env file from .env.example..." -ForegroundColor Green
    Copy-Item .env.example .env
    Write-Host "✅ .env file created" -ForegroundColor Green
}

# Check if composer is installed
try {
    $composerVersion = composer --version 2>&1
    Write-Host "✅ Composer found" -ForegroundColor Green
} catch {
    Write-Host "❌ Composer is not installed. Please install Composer first." -ForegroundColor Red
    Write-Host "   Visit: https://getcomposer.org/download/" -ForegroundColor Yellow
    exit 1
}

# Check if node is installed
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    Write-Host "   Visit: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check if npm is installed
try {
    $npmVersion = npm --version 2>&1
    Write-Host "✅ npm found: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not installed. Please install npm first." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📦 Installing PHP dependencies..." -ForegroundColor Cyan
composer install

Write-Host ""
Write-Host "🔑 Generating application key..." -ForegroundColor Cyan
php artisan key:generate

Write-Host ""
Write-Host "📦 Installing Node.js dependencies..." -ForegroundColor Cyan
npm install

Write-Host ""
$runMigrations = Read-Host "Do you want to run migrations? (y/n)"
if ($runMigrations -eq "y" -or $runMigrations -eq "Y") {
    Write-Host "🗄️  Running migrations..." -ForegroundColor Cyan
    php artisan migrate
}

Write-Host ""
Write-Host "🔗 Creating storage link..." -ForegroundColor Cyan
php artisan storage:link

Write-Host ""
Write-Host "🏗️  Building frontend assets..." -ForegroundColor Cyan
npm run build

Write-Host ""
Write-Host "✅ Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Update .env file with your database credentials"
Write-Host "   2. Run migrations: php artisan migrate"
Write-Host "   3. Start the development server:"
Write-Host "      - Backend: php artisan serve"
Write-Host "      - Frontend: npm run dev"
Write-Host "      - Or use: composer run dev (runs both)"
Write-Host ""
Write-Host "🌐 Access the application at: http://localhost:8000" -ForegroundColor Green
Write-Host ""


