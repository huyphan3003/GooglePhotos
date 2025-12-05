#!/bin/bash

# Google Photos Clone - Setup Script
# This script automates the setup process for new developers

set -e

echo "🚀 Starting Google Photos Clone setup..."
echo ""

# Check if .env exists
if [ -f .env ]; then
    echo "⚠️  .env file already exists. Skipping creation."
else
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
fi

# Check if composer is installed
if ! command -v composer &> /dev/null; then
    echo "❌ Composer is not installed. Please install Composer first."
    echo "   Visit: https://getcomposer.org/download/"
    exit 1
fi

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo ""
echo "📦 Installing PHP dependencies..."
composer install

echo ""
echo "🔑 Generating application key..."
php artisan key:generate

echo ""
echo "📦 Installing Node.js dependencies..."
npm install

echo ""
echo "🗄️  Setting up database..."
read -p "Do you want to run migrations? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    php artisan migrate
fi

echo ""
echo "🔗 Creating storage link..."
php artisan storage:link

echo ""
echo "🏗️  Building frontend assets..."
npm run build

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "   1. Update .env file with your database credentials"
echo "   2. Run migrations: php artisan migrate"
echo "   3. Start the development server:"
echo "      - Backend: php artisan serve"
echo "      - Frontend: npm run dev"
echo "      - Or use: composer run dev (runs both)"
echo ""
echo "🌐 Access the application at: http://localhost:8000"
echo ""


