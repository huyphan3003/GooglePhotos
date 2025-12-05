<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreShareRequest extends FormRequest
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
            'target_type' => ['required', Rule::in(['album', 'photo'])],
            'album_uuid' => [
                'required_if:target_type,album',
                'nullable',
                'string',
                Rule::exists('albums', 'uuid')->where(function ($query) {
                    $query->where('user_id', $this->user()?->id);
                }),
            ],
            'photo_id' => [
                'required_if:target_type,photo',
                'nullable',
                'integer',
                Rule::exists('photos', 'id')->where(function ($query) {
                    $query->where('user_id', $this->user()?->id);
                }),
            ],
            'share_type' => ['required', Rule::in(['link', 'friends'])],
            'friend_ids' => [
                'required_if:share_type,friends',
                'nullable',
                'array',
                'min:1',
            ],
            'friend_ids.*' => [
                'required',
                'integer',
                Rule::exists('users', 'id'),
            ],
            'expires_at' => ['nullable', 'date', 'after:now'],
            'password' => ['nullable', 'string', 'min:6'],
            'allow_download' => ['nullable', 'boolean'],
            'notify_on_access' => ['nullable', 'boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'allow_download' => filter_var($this->input('allow_download'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE),
            'notify_on_access' => filter_var($this->input('notify_on_access'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE),
        ]);
    }
}

