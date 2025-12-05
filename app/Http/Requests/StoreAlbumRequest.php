<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAlbumRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
            'visibility' => ['required', 'string', Rule::in(['private', 'friends', 'link'])],
            'photoIds' => ['nullable', 'array'],
            'photoIds.*' => [
                'integer',
                Rule::exists('photos', 'id')->where(function ($query) {
                    $query->where('user_id', $this->user()?->id);
                }),
            ],
        ];
    }

    protected function prepareForValidation(): void
    {
        $photoIds = $this->input('photoIds');

        if (is_string($photoIds)) {
            $decoded = json_decode($photoIds, true);

            if (is_array($decoded)) {
                $this->merge(['photoIds' => $decoded]);
            }
        }
    }
}

