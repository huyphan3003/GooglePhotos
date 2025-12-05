<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;

class StorePhotosRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    public function rules(): array
    {
        return [
            'files' => [
                'required',
                'array',
                'max:'.config('media.upload.max_files_per_request'),
            ],
            'files.*' => [
                'file',
                'max:'.config('media.upload.max_single_file_size'),
                'mimetypes:'.implode(',', config('media.upload.allowed_mime_types')),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'files.required' => 'Vui lòng chọn ít nhất một tệp để tải lên.',
            'files.array' => 'Dữ liệu tải lên không hợp lệ.',
            'files.*.mimetypes' => 'Định dạng tệp không được hỗ trợ.',
            'files.*.max' => 'Dung lượng mỗi tệp vượt giới hạn cho phép.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $files = $this->file('files');

        if ($files instanceof UploadedFile) {
            $normalized = [$files];
            $this->merge(['files' => $normalized]);
            $this->files->set('files', $normalized);

            return;
        }

        if (is_array($files)) {
            $normalized = array_values(array_filter($files));
            $this->merge(['files' => $normalized]);
            $this->files->set('files', $normalized);
        }
    }
}
