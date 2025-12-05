# Script xem email trong log file
# Chạy: .\view-email-in-log.ps1

Write-Host "`n=== Tìm email trong log ===`n" -ForegroundColor Yellow

$logFile = "storage\logs\laravel.log"

if (-not (Test-Path $logFile)) {
    Write-Host "❌ Không tìm thấy file log: $logFile" -ForegroundColor Red
    exit 1
}

Write-Host "Đang tìm email gần nhất...`n" -ForegroundColor Cyan

# Tìm các dòng chứa thông tin email
$lines = Get-Content $logFile -Tail 500 | Select-String -Pattern "To:|Subject:|Message-ID|friend-invite|Mail" -Context 5,10

if ($lines) {
    Write-Host $lines -ForegroundColor Green
} else {
    Write-Host "Không tìm thấy email nào trong log gần đây." -ForegroundColor Yellow
    Write-Host "Có thể:" -ForegroundColor Yellow
    Write-Host "  1. Chưa gửi email nào" -ForegroundColor Gray
    Write-Host "  2. Email được gửi quá lâu (chỉ tìm 500 dòng cuối)" -ForegroundColor Gray
    Write-Host "  3. Có lỗi khi gửi email (xem log để biết chi tiết)" -ForegroundColor Gray
}

Write-Host "`nĐể xem toàn bộ log:" -ForegroundColor Cyan
Write-Host "  Get-Content storage\logs\laravel.log | Select-String -Pattern 'To:|Subject:' -Context 10`n" -ForegroundColor Gray


