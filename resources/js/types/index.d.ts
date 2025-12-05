export interface User {
    id: number;
    uuid: string;
    name: string;
    username: string;
    email: string;
    avatar_url?: string | null;
    avatar_path?: string | null;
    storage_used_bytes?: number;
    storage_limit_bytes?: number | null;
    email_verified_at?: string | null;
}

export interface StorageMeta {
    usedBytes: number;
    limitBytes: number | null;
}

export interface NotificationMeta {
    unreadCount: number;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    flash?: {
        success?: string;
        error?: string;
    };
    meta?: {
        storage?: StorageMeta;
        notifications?: NotificationMeta;
    };
};
