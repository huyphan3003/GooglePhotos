<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Storage Limits
    |--------------------------------------------------------------------------
    |
    | Default storage limit per user (in bytes). This can be overridden on
    | individual user records. 15 GB is similar to other cloud photo services.
    |
    */
    'default_storage_limit_bytes' => env('MEDIA_DEFAULT_STORAGE_LIMIT_BYTES', 15 * 1024 * 1024 * 1024),

    /*
    |--------------------------------------------------------------------------
    | Thumbnail Sizes
    |--------------------------------------------------------------------------
    */
    'thumbnails' => [
        'small' => 200,
        'medium' => 512,
        'large' => 1024,
    ],

    /*
    |--------------------------------------------------------------------------
    | Upload
    |--------------------------------------------------------------------------
    */
    'upload' => [
        'max_files_per_request' => env('MEDIA_MAX_FILES_PER_REQUEST', 25),
        'max_single_file_size' => env('MEDIA_MAX_SINGLE_FILE_SIZE', 51200), // kilobytes (50MB default)
        'allowed_mime_types' => [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/gif',
            'video/mp4',
            'video/quicktime',
            'video/x-matroska',
            'video/webm',
        ],
        'optimize_images' => env('MEDIA_OPTIMIZE_IMAGES', true),
    ],

    /*
    |--------------------------------------------------------------------------
    | Trash retention (days)
    |--------------------------------------------------------------------------
    */
    'trash_retention_days' => env('MEDIA_TRASH_RETENTION_DAYS', 30),
];


