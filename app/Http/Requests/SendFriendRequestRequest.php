<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SendFriendRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'friend_id' => ['required', 'integer', 'exists:users,id', 'different:user_id'],
        ];
    }

    public function messages(): array
    {
        return [
            'friend_id.required' => 'Vui lòng chọn người dùng để gửi lời mời.',
            'friend_id.exists' => 'Người dùng không tồn tại.',
            'friend_id.different' => 'Bạn không thể kết bạn với chính mình.',
        ];
    }
}


