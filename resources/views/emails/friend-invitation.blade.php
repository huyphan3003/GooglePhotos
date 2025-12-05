<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Lời mời tham gia Google Photos Clone</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Google Photos Clone</h1>
    </div>
    
    <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb;">
        <h2 style="color: #1f2937; margin-top: 0;">Xin chào!</h2>
        
        <p style="color: #4b5563; font-size: 16px;">
            <strong>{{ $inviter->name }}</strong> (@{{ $inviter->username }}) đã mời bạn tham gia <strong>Google Photos Clone</strong> để cùng lưu trữ và chia sẻ những khoảnh khắc đáng nhớ.
        </p>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">
                Khi tham gia, bạn sẽ có thể:
            </p>
            <ul style="margin: 10px 0; padding-left: 20px; color: #4b5563;">
                <li>Lưu trữ ảnh và video không giới hạn</li>
                <li>Chia sẻ album với bạn bè</li>
                <li>Tạo album tự động theo ngày và địa điểm</li>
                <li>Xem và quản lý ảnh được chia sẻ</li>
            </ul>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
            <a href="{{ $inviteUrl }}" 
               style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                Tham gia ngay
            </a>
        </div>
        
        <p style="color: #9ca3af; font-size: 12px; margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
            Nếu bạn không muốn nhận email này, bạn có thể bỏ qua. Link này sẽ hết hạn sau 7 ngày.
        </p>
    </div>
    
    <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
        <p>© {{ date('Y') }} Google Photos Clone. All rights reserved.</p>
    </div>
</body>
</html>


