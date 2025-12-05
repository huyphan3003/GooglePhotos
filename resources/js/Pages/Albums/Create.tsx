import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ChevronLeft, Images, Lock, Share2, Users } from 'lucide-react';
import { useMemo } from 'react';

import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { ScrollArea } from '@/Components/ui/scroll-area';
import { Separator } from '@/Components/ui/separator';
import { Textarea } from '@/Components/ui/textarea';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import type { PageProps } from '@/types';

interface AlbumCreateProps extends Record<string, unknown> {
    photos: AlbumPhotoOption[];
    defaults: {
        visibility: 'private' | 'friends' | 'link';
    };
}

interface AlbumPhotoOption {
    id: number;
    uuid: string;
    title?: string | null;
    thumbnailUrl?: string | null;
    optimizedUrl?: string | null;
    originalUrl?: string;
    createdAt?: string | null;
    capturedAt?: string | null;
    isFavorite?: boolean;
    mediaType?: string;
}

type VisibilityOption = 'private' | 'friends' | 'link';

const VISIBILITY_LABELS: Record<VisibilityOption, { label: string; description: string; icon: JSX.Element }> =
    {
        private: {
            label: 'Riêng tư',
            description: 'Chỉ mình bạn xem được album này.',
            icon: <Lock className="h-4 w-4" />,
        },
        friends: {
            label: 'Bạn bè',
            description: 'Bạn bè đã kết nối mới xem được.',
            icon: <Users className="h-4 w-4" />,
        },
        link: {
            label: 'Chia sẻ qua liên kết',
            description: 'Ai có liên kết đều xem được album.',
            icon: <Share2 className="h-4 w-4" />,
        },
    };

export default function AlbumsCreatePage() {
    const { props } = usePage<PageProps<AlbumCreateProps>>();
    const form = useForm({
        title: '',
        description: '',
        visibility: props.defaults.visibility,
        photoIds: [] as number[],
    });

    const photos = useMemo(() => props.photos, [props.photos]);
    const selectedCount = form.data.photoIds.length;

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post(route('albums.store'), {
            preserveScroll: true,
        });
    };

    const togglePhoto = (photoId: number) => {
        form.setData(
            'photoIds',
            form.data.photoIds.includes(photoId)
                ? form.data.photoIds.filter((id) => id !== photoId)
                : [...form.data.photoIds, photoId],
        );
    };

    const resetSelection = () => {
        form.setData('photoIds', []);
    };

    const selectAll = () => {
        form.setData(
            'photoIds',
            photos.map((photo) => photo.id),
        );
    };

    return (
        <AuthenticatedLayout
            title="Tạo album mới"
            actions={
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route('albums.index')}>
                            <ChevronLeft className="mr-1 h-4 w-4" />
                            Quay lại
                        </Link>
                    </Button>
                    <Button type="submit" form="create-album-form" className="gap-2">
                        <Images className="h-4 w-4" />
                        Tạo album
                    </Button>
                </div>
            }
        >
            <Head title="Tạo album" />

            <form id="create-album-form" onSubmit={submit} className="grid gap-8 lg:grid-cols-[380px_1fr]">
                <section className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Thông tin album</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="title">Tên album</Label>
                                <Input
                                    id="title"
                                    value={form.data.title}
                                    onChange={(event) => form.setData('title', event.target.value)}
                                    placeholder="Ví dụ: Hội An tháng 6"
                                    required
                                />
                                {form.errors.title && (
                                    <p className="text-sm text-destructive">{form.errors.title}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Mô tả</Label>
                                <Textarea
                                    id="description"
                                    value={form.data.description}
                                    onChange={(event) => form.setData('description', event.target.value)}
                                    placeholder="Ghi chú về album này..."
                                    rows={4}
                                />
                                {form.errors.description && (
                                    <p className="text-sm text-destructive">{form.errors.description}</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Quyền riêng tư</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-3">
                                {(Object.keys(VISIBILITY_LABELS) as VisibilityOption[]).map((option) => {
                                    const config = VISIBILITY_LABELS[option];
                                    const active = form.data.visibility === option;

                                    return (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => form.setData('visibility', option)}
                                            className={[
                                                'flex items-start gap-3 rounded-lg border p-4 text-left transition',
                                                active
                                                    ? 'border-primary bg-primary/5'
                                                    : 'border-muted hover:border-primary/40',
                                            ].join(' ')}
                                        >
                                            <span
                                                className={[
                                                    'mt-1 flex h-9 w-9 items-center justify-center rounded-full border',
                                                    active
                                                        ? 'border-primary bg-primary/10 text-primary'
                                                        : 'border-muted-foreground/30 text-muted-foreground',
                                                ].join(' ')}
                                            >
                                                {config.icon}
                                            </span>
                                            <span className="space-y-1">
                                                <span className="font-medium text-sm">{config.label}</span>
                                                <p className="text-xs text-muted-foreground">{config.description}</p>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {form.errors.visibility && (
                                <p className="text-sm text-destructive">{form.errors.visibility}</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Thao tác nhanh</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            <Badge variant="outline">Đã chọn {selectedCount} ảnh</Badge>
                            <Separator orientation="vertical" className="h-6" />
                            <Button
                                variant="ghost"
                                size="sm"
                                type="button"
                                onClick={resetSelection}
                                disabled={selectedCount === 0}
                            >
                                Bỏ chọn
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                type="button"
                                onClick={selectAll}
                                disabled={photos.length === 0}
                            >
                                Chọn tất cả
                            </Button>
                        </CardContent>
                    </Card>
                </section>

                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Chọn ảnh cho album</h2>
                        <p className="text-sm text-muted-foreground">
                            Hiển thị tối đa {photos.length} ảnh gần đây nhất.
                        </p>
                    </div>

                    <ScrollArea className="h-[calc(100vh-240px)] rounded-lg border">
                        {photos.length === 0 ? (
                            <div className="flex h-full items-center justify-center p-16 text-center text-sm text-muted-foreground">
                                <div>
                                    <Images className="mx-auto mb-3 h-12 w-12 opacity-40" />
                                    <p>Chưa có ảnh nào để chọn. Hãy tải ảnh lên trước khi tạo album.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="grid gap-3 p-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                                {photos.map((photo) => (
                                    <SelectablePhotoTile
                                        key={photo.id}
                                        photo={photo}
                                        selected={form.data.photoIds.includes(photo.id)}
                                        onToggle={() => togglePhoto(photo.id)}
                                    />
                                ))}
                            </div>
                        )}
                    </ScrollArea>

                    {form.errors.photoIds && (
                        <p className="text-sm text-destructive">{form.errors.photoIds}</p>
                    )}
                </section>
            </form>
        </AuthenticatedLayout>
    );
}

function SelectablePhotoTile({
    photo,
    selected,
    onToggle,
}: {
    photo: AlbumPhotoOption;
    selected: boolean;
    onToggle: () => void;
}) {
    const display = photo.thumbnailUrl ?? photo.optimizedUrl ?? photo.originalUrl;
    const title = photo.title ?? 'Ảnh không tên';

    return (
        <button
            type="button"
            onClick={onToggle}
            className={[
                'group relative overflow-hidden rounded-lg border',
                selected ? 'border-primary ring-2 ring-primary/60' : 'border-transparent',
            ].join(' ')}
        >
            <div className="aspect-square bg-muted">
                {display ? (
                    <img
                        src={display}
                        alt={title}
                        className="h-full w-full object-cover transition group-hover:scale-[1.03]"
                        draggable={false}
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                        Không có preview
                    </div>
                )}
            </div>
            <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 transition group-hover:opacity-100" />
            <div className="absolute inset-2 flex items-start justify-between">
                <Badge
                    variant={selected ? 'default' : 'secondary'}
                    className="rounded-full bg-background/80 px-2 py-1 text-[11px] font-medium shadow"
                >
                    {selected ? 'Đã chọn' : 'Chọn'}
                </Badge>
                {photo.isFavorite && (
                    <span className="rounded-full bg-yellow-400/90 px-2 py-1 text-[11px] font-semibold text-yellow-950 shadow">
                        Yêu thích
                    </span>
                )}
            </div>
        </button>
    );
}

