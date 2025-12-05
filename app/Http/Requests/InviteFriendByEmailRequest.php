<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InviteFriendByEmailRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'emails' => ['required', 'array', 'min:1', 'max:10'],
            'emails.*' => [
                'required',
                'email',
                'max:255',
                Rule::notIn([$this->user()?->email]),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'emails.required' => 'Vui lòng nhập ít nhất một địa chỉ email.',
            'emails.array' => 'Định dạng email không hợp lệ.',
            'emails.min' => 'Vui lòng nhập ít nhất một địa chỉ email.',
            'emails.max' => 'Bạn chỉ có thể mời tối đa 10 người cùng lúc.',
            'emails.*.required' => 'Vui lòng nhập địa chỉ email.',
            'emails.*.email' => 'Địa chỉ email không hợp lệ.',
            'emails.*.not_in' => 'Bạn không thể mời chính mình.',
        ];
    }
}


