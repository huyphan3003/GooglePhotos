<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

class StorePhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'files' => ['required', 'array', 'min:1'],
            'files.*' => [
                'required',
                'file',
                'mimes:jpeg,png,gif,webp,mp4,mov,avi,mkv',
                'max:5242880', // 5GB
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'files.required' => 'Vui lòng chọn ít nhất một tệp để tải lên.',
            'files.array' => 'Tệp phải là một mảng.',
            'files.min' => 'Vui lòng chọn ít nhất một tệp để tải lên.',
            'files.*.required' => 'Tệp không được để trống.',
            'files.*.file' => 'Tệp phải là một tệp hợp lệ.',
            'files.*.mimes' => 'Tệp phải có định dạng: jpeg, png, gif, webp, mp4, mov, avi, mkv.',
            'files.*.max' => 'Tệp không được vượt quá 5GB.',
        ];
    }
}
