import { Head, useForm, usePage } from '@inertiajs/react';
import { Calendar, Check, Image, Link2, Lock, Shield, Users } from 'lucide-react';
import { useMemo } from 'react';
import type { ReactNode } from 'react';

import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Switch } from '@/Components/ui/switch';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import type { PageProps } from '@/types';

interface SharedCreateLinkProps extends Record<string, unknown> {
    defaults: {
        expires_at: string | null;
        password_protect: boolean;
    };
    albums: ShareableAlbum[];
    photos: ShareablePhoto[];
}

interface ShareableAlbum {
    uuid: string;
    title: string;
    coverUrl?: string | null;
    itemCount: number;
    lastUpdated?: string | null;
}

interface ShareablePhoto {
    id: number;
    uuid: string;
    title?: string | null;
    thumbnailUrl?: string | null;
    createdAt?: string | null;
}

type TargetType = 'album' | 'photo';

export default function SharedCreateLinkPage() {
    const { props } = usePage<PageProps<SharedCreateLinkProps>>();

    const albums = useMemo(() => props.albums, [props.albums]);
    const photos = useMemo(() => props.photos, [props.photos]);

    const form = useForm({
        target_type: (albums.length > 0 ? 'album' : 'photo') as TargetType,
        album_uuid: albums[0]?.uuid ?? '',
        photo_id: photos[0] ? String(photos[0].id) : '',
        expires_at: props.defaults.expires_at ?? '',
        password: '',
        allow_download: true,
        notify_on_access: false,
    });

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(route('shared.store'), {
            preserveScroll: true,
        });
    };

    const switchTarget = (target: TargetType) => {
        form.setData((data) => ({
            ...data,
            target_type: target,
            album_uuid:
                target === 'album'
                    ? data.album_uuid || albums[0]?.uuid || ''
                    : data.album_uuid,
            photo_id:
                target === 'photo'
                    ? data.photo_id || (photos[0] ? String(photos[0].id) : '')
                    : data.photo_id,
        }));
    };

    const selectedAlbum = albums.find((album) => album.uuid === form.data.album_uuid);
    const selectedPhoto = photos.find((photo) => String(photo.id) === form.data.photo_id);

    return (
        <AuthenticatedLayout title="Tạo liên kết chia sẻ">
            <Head title="Tạo liên kết chia sẻ" />

            <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
                <Card className="border border-muted/80">
                    <CardHeader>
                        <CardTitle>Liên kết chia sẻ mới</CardTitle>
                        <CardDescription>
                            Chọn ảnh hoặc album muốn chia sẻ, sau đó cấu hình quyền truy cập và thời gian hết
                            hạn.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <section className="space-y-3">
                            <Label className="text-sm font-semibold">Chia sẻ loại nội dung</Label>
                            <div className="flex flex-wrap gap-3">
                                <ToggleButton
                                    active={form.data.target_type === 'album'}
                                    disabled={albums.length === 0}
                                    icon={<Users className="h-4 w-4" />}
                                    label="Album"
                                    description="Chia sẻ toàn bộ album"
                                    onClick={() => switchTarget('album')}
                                />
                                <ToggleButton
                                    active={form.data.target_type === 'photo'}
                                    disabled={photos.length === 0}
                                    icon={<Image className="h-4 w-4" />}
                                    label="Ảnh đơn"
                                    description="Chia sẻ một ảnh cụ thể"
                                    onClick={() => switchTarget('photo')}
                                />
                            </div>
                            {form.errors.target_type && (
                                <p className="text-xs text-destructive">{form.errors.target_type}</p>
                            )}
                        </section>

                        {form.data.target_type === 'album' ? (
                            <section className="space-y-3">
                                <Label htmlFor="album_uuid" className="text-sm font-semibold">
                                    Chọn album
                                </Label>
                                <select
                                    id="album_uuid"
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                                    value={form.data.album_uuid}
                                    onChange={(event) => form.setData('album_uuid', event.target.value)}
                                >
                                    {albums.map((album) => (
                                        <option key={album.uuid} value={album.uuid}>
                                            {album.title} • {album.itemCount} ảnh
                                        </option>
                                    ))}
                                </select>
                                {albums.length === 0 && (
                                    <p className="text-xs text-muted-foreground">
                                        Bạn chưa có album nào. Hãy tạo album trước khi chia sẻ.
                                    </p>
                                )}
                                {form.errors.album_uuid && (
                                    <p className="text-xs text-destructive">{form.errors.album_uuid}</p>
                                )}

                                {selectedAlbum && (
                                    <Badge variant="outline" className="flex w-fit items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-success" />
                                        {selectedAlbum.itemCount} ảnh • cập nhật gần nhất{' '}
                                        {selectedAlbum.lastUpdated
                                            ? formatDate(selectedAlbum.lastUpdated)
                                            : 'chưa xác định'}
                                    </Badge>
                                )}
                            </section>
                        ) : (
                            <section className="space-y-3">
                                <Label htmlFor="photo_id" className="text-sm font-semibold">
                                    Chọn ảnh
                                </Label>
                                <select
                                    id="photo_id"
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                                    value={form.data.photo_id}
                                    onChange={(event) => form.setData('photo_id', event.target.value)}
                                >
                                    {photos.map((photo) => (
                                        <option key={photo.id} value={String(photo.id)}>
                                            {photo.title ?? 'Ảnh không tên'} •{' '}
                                            {photo.createdAt ? formatDate(photo.createdAt) : 'chưa rõ ngày'}
                                        </option>
                                    ))}
                                </select>
                                {photos.length === 0 && (
                                    <p className="text-xs text-muted-foreground">
                                        Bạn chưa có ảnh nào để chia sẻ. Hãy tải ảnh lên trước.
                                    </p>
                                )}
                                {form.errors.photo_id && (
                                    <p className="text-xs text-destructive">{form.errors.photo_id}</p>
                                )}

                                {selectedPhoto && (
                                    <Badge variant="outline" className="flex w-fit items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-success" />
                                        {selectedPhoto.title ?? 'Ảnh không tên'} đã sẵn sàng chia sẻ.
                                    </Badge>
                                )}
                            </section>
                        )}

                        <section className="grid gap-4 rounded-xl border border-border bg-muted/20 p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-semibold">Cho phép tải xuống</p>
                                    <p className="text-xs text-muted-foreground">
                                        Người được chia sẻ có thể tải bản gốc về thiết bị.
                                    </p>
                                </div>
                                <Switch
                                    checked={!!form.data.allow_download}
                                    onCheckedChange={(checked) => form.setData('allow_download', checked)}
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-semibold">Thông báo khi có lượt xem</p>
                                    <p className="text-xs text-muted-foreground">
                                        Gửi email cho bạn mỗi khi ai đó mở liên kết chia sẻ.
                                    </p>
                                </div>
                                <Switch
                                    checked={!!form.data.notify_on_access}
                                    onCheckedChange={(checked) => form.setData('notify_on_access', checked)}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password">Mật khẩu (tùy chọn)</Label>
                                <Input
                                    id="password"
                                    type="text"
                                    placeholder="Đặt mật khẩu bảo vệ liên kết"
                                    value={form.data.password}
                                    onChange={(event) => form.setData('password', event.target.value)}
                                />
                                {form.errors.password && (
                                    <p className="text-xs text-destructive">{form.errors.password}</p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="expires_at">Thời gian hết hạn</Label>
                                <Input
                                    id="expires_at"
                                    type="datetime-local"
                                    value={form.data.expires_at ?? ''}
                                    onChange={(event) => form.setData('expires_at', event.target.value)}
                                />
                                {form.errors.expires_at && (
                                    <p className="text-xs text-destructive">{form.errors.expires_at}</p>
                                )}
                            </div>
                        </section>

                        {Object.keys(form.errors).length > 0 && (
                            <div className="space-y-2">
                                {Object.entries(form.errors).map(([key, value]) => (
                                    <p key={key} className="text-sm text-destructive">{String(value)}</p>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-end">
                            <Button type="submit" className="gap-2" disabled={form.processing}>
                                <Link2 className="h-4 w-4" />
                                {form.processing ? 'Đang tạo...' : 'Tạo liên kết chia sẻ'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border border-muted/60">
                    <CardHeader>
                        <CardTitle className="text-sm">Mẹo bảo mật</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs text-muted-foreground">
                        <Tip icon={<Lock className="mt-0.5 h-3.5 w-3.5 text-primary" />}>
                            Đặt mật khẩu khi chia sẻ nội dung nhạy cảm.
                        </Tip>
                        <Tip icon={<Calendar className="mt-0.5 h-3.5 w-3.5 text-primary" />}>
                            Thiết lập thời gian hết hạn để liên kết tự hủy.
                        </Tip>
                        <Tip icon={<Shield className="mt-0.5 h-3.5 w-3.5 text-primary" />}>
                            Chỉ bật tải xuống khi thực sự cần thiết để đảm bảo quyền riêng tư.
                        </Tip>
                    </CardContent>
                </Card>
            </form>
        </AuthenticatedLayout>
    );
}

function ToggleButton({
    active,
    disabled,
    icon,
    label,
    description,
    onClick,
}: {
    active: boolean;
    disabled?: boolean;
    icon: ReactNode;
    label: string;
    description: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className={[
                'flex w-full max-w-[220px] flex-1 items-start gap-3 rounded-lg border p-4 text-left transition',
                active ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/40',
                disabled ? 'cursor-not-allowed opacity-60' : '',
            ].join(' ')}
        >
            <span
                className={[
                    'mt-1 flex h-10 w-10 items-center justify-center rounded-full border',
                    active ? 'border-primary bg-primary/10 text-primary' : 'border-muted text-muted-foreground',
                ].join(' ')}
            >
                {icon}
            </span>
            <span className="space-y-1 text-sm">
                <span className="font-semibold">{label}</span>
                <p className="text-xs text-muted-foreground">{description}</p>
            </span>
        </button>
    );
}

function Tip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <div className="flex items-start gap-2">
            {icon}
            <span>{children}</span>
        </div>
    );
}

function formatDate(isoDate: string) {
    return new Date(isoDate).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}
