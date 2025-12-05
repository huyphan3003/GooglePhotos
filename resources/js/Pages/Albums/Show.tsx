import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Check, Edit, Images, Loader2, Share2, Trash2, UserPlus } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent } from '@/Components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Separator } from '@/Components/ui/separator';
import { Textarea } from '@/Components/ui/textarea';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PhotoCard, type PhotoItem } from '@/Components/PhotoCard';
import type { PageProps } from '@/types';

interface AlbumShowProps extends Record<string, unknown> {
    album: AlbumDetails;
    photos: PhotoItem[];
    metrics: {
        total: number;
        sharedCount: number;
    };
    friends: FriendProfile[];
}

interface FriendProfile extends Record<string, unknown> {
    id: number;
    uuid: string;
    name: string;
    username: string;
    avatar?: string | null;
}

interface AlbumDetails {
    uuid: string;
    title: string;
    description?: string | null;
    coverUrl?: string | null;
    itemCount: number;
    lastUpdated?: string | null;
    visibility: 'private' | 'friends' | 'link';
    collaborators?: number;
    accentColor?: string | null;
}

const VISIBILITY_COPY: Record<AlbumDetails['visibility'], string> = {
    private: 'Riêng tư',
    friends: 'Bạn bè',
    link: 'Chia sẻ qua liên kết',
};

export default function AlbumShowPage() {
    const { props } = usePage<PageProps<AlbumShowProps>>();
    const { album, photos, metrics, friends = [] } = props;
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [shareDialogOpen, setShareDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const editForm = useForm({
        title: album.title,
        description: album.description ?? '',
        visibility: album.visibility,
    });

    const shareForm = useForm({
        share_type: 'link' as 'link' | 'friends',
        friend_ids: [] as number[],
        password: '',
        expires_at: '',
        allow_download: true,
        notify_on_access: false,
    });

    const handleEdit = useCallback(() => {
        editForm.patch(route('albums.update', album.uuid), {
            preserveScroll: true,
            onSuccess: () => {
                setEditDialogOpen(false);
            },
        });
    }, [editForm, album.uuid]);

    const handleShare = useCallback(() => {
        // Validate friend_ids khi share_type === 'friends'
        if (shareForm.data.share_type === 'friends' && shareForm.data.friend_ids.length === 0) {
            shareForm.setError('friend_ids', 'Vui lòng chọn ít nhất một bạn bè để chia sẻ.');
            return;
        }

        router.post(
            route('shared.store'),
            {
                target_type: 'album',
                album_uuid: album.uuid,
                share_type: shareForm.data.share_type,
                friend_ids: shareForm.data.share_type === 'friends' ? shareForm.data.friend_ids : [],
                password: shareForm.data.share_type === 'link' ? shareForm.data.password || null : null,
                expires_at: shareForm.data.share_type === 'link' ? shareForm.data.expires_at || null : null,
                allow_download: shareForm.data.allow_download,
                notify_on_access: shareForm.data.notify_on_access,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShareDialogOpen(false);
                    shareForm.reset();
                },
                onError: () => {
                    // Lỗi sẽ được hiển thị tự động bởi Inertia
                },
            },
        );
    }, [shareForm, album.uuid]);

    const handleDelete = useCallback(() => {
        router.delete(route('albums.destroy', album.uuid), {
            preserveScroll: false,
            onSuccess: () => {
                setDeleteDialogOpen(false);
            },
        });
    }, [album.uuid]);

    const flash = (props.flash ?? {}) as { success?: string; error?: string };

    return (
        <AuthenticatedLayout
            title={album.title}
            actions={
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => setEditDialogOpen(true)}
                    >
                        <Edit className="h-4 w-4" />
                        Chỉnh sửa
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => setShareDialogOpen(true)}
                    >
                        <Share2 className="h-4 w-4" />
                        Chia sẻ
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 text-destructive"
                        onClick={() => setDeleteDialogOpen(true)}
                    >
                        <Trash2 className="h-4 w-4" />
                        Xoá album
                    </Button>
                </div>
            }
        >
            <Head title={album.title} />

            <div className="space-y-8">
                {flash.success && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700 shadow-sm">
                        {flash.success}
                    </div>
                )}
                {flash.error && (
                    <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive shadow-sm">
                        {flash.error}
                    </div>
                )}
                <section className="grid gap-6 lg:grid-cols-[380px_1fr]">
                    <Card className="overflow-hidden border-muted/70">
                        {album.coverUrl ? (
                            <img
                                src={album.coverUrl}
                                alt={album.title}
                                className="h-56 w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-56 w-full items-center justify-center bg-muted">
                                <Images className="h-10 w-10 text-muted-foreground" />
                            </div>
                        )}
                        <CardContent className="space-y-4 p-6">
                            <div>
                                <h2 className="text-xl font-semibold">{album.title}</h2>
                                {album.description && (
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        {album.description}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                <Badge variant="outline" className="gap-1">
                                    <Images className="h-3.5 w-3.5" />
                                    {metrics.total} ảnh
                                </Badge>
                                <Badge variant="secondary" className="gap-1">
                                    <Share2 className="h-3.5 w-3.5" />
                                    {VISIBILITY_COPY[album.visibility]}
                                </Badge>
                                {album.collaborators && album.collaborators > 0 && (
                                    <Badge variant="secondary" className="gap-1">
                                        {album.collaborators} cộng tác viên
                                    </Badge>
                                )}
                            </div>
                            {album.lastUpdated && (
                                <p className="text-xs text-muted-foreground">
                                    Cập nhật {formatDate(album.lastUpdated)}
                                </p>
                            )}
                            <Separator />
                            <div className="space-y-2 text-sm text-muted-foreground">
                                <p>
                                    <span className="font-medium text-foreground">Đã chia sẻ:</span>{' '}
                                    {metrics.sharedCount > 0
                                        ? `${metrics.sharedCount} liên kết hoạt động`
                                        : 'Chưa chia sẻ'}
                                </p>
                                <p>
                                    <span className="font-medium text-foreground">Liên kết công khai:</span>{' '}
                                    {album.visibility === 'link' ? 'Đã bật' : 'Chưa bật'}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-muted/70">
                        <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
                            <div className="space-y-3">
                                <h3 className="text-lg font-semibold">Thêm ảnh mới</h3>
                                <p className="text-sm text-muted-foreground">
                                    Bạn có thể tiếp tục bổ sung ảnh cho album này bất cứ lúc nào.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <Button asChild>
                                    <Link href={route('uploads.create')}>Tải ảnh mới</Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={route('photos.index')}>Chọn từ thư viện</Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </section>

                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold">Ảnh trong album</h3>
                            <p className="text-sm text-muted-foreground">
                                Sắp xếp ảnh bằng cách kéo thả (tính năng sẽ có sau).
                            </p>
                        </div>
                        <Button variant="outline" size="sm">
                            Sắp xếp
                        </Button>
                    </div>

                    {photos.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-muted-foreground/40 py-16 text-center text-sm text-muted-foreground">
                            <Images className="mb-4 h-12 w-12 opacity-40" />
                            <p>Album này chưa có ảnh nào. Hãy thêm ảnh để bắt đầu.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {photos.map((photo) => (
                                <PhotoCard key={photo.uuid} photo={photo} />
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Edit Dialog */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Chỉnh sửa album</DialogTitle>
                        <DialogDescription>
                            Cập nhật thông tin album của bạn.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Tên album</Label>
                            <Input
                                id="title"
                                value={editForm.data.title}
                                onChange={(e) => editForm.setData('title', e.target.value)}
                                placeholder="Nhập tên album"
                            />
                            {editForm.errors.title && (
                                <p className="text-xs text-destructive">{editForm.errors.title}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Mô tả</Label>
                            <Textarea
                                id="description"
                                value={editForm.data.description}
                                onChange={(e) => editForm.setData('description', e.target.value)}
                                placeholder="Nhập mô tả album (tùy chọn)"
                                rows={3}
                            />
                            {editForm.errors.description && (
                                <p className="text-xs text-destructive">{editForm.errors.description}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="visibility">Quyền riêng tư</Label>
                            <Select
                                value={editForm.data.visibility}
                                onValueChange={(value) =>
                                    editForm.setData('visibility', value as 'private' | 'friends' | 'link')
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="private">Riêng tư</SelectItem>
                                    <SelectItem value="friends">Bạn bè</SelectItem>
                                    <SelectItem value="link">Chia sẻ qua liên kết</SelectItem>
                                </SelectContent>
                            </Select>
                            {editForm.errors.visibility && (
                                <p className="text-xs text-destructive">{editForm.errors.visibility}</p>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                            Hủy
                        </Button>
                        <Button onClick={handleEdit} disabled={editForm.processing}>
                            {editForm.processing ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Đang lưu...
                                </>
                            ) : (
                                'Lưu thay đổi'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Share Dialog */}
            <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Chia sẻ album</DialogTitle>
                        <DialogDescription>
                            Chia sẻ album "{album.title}" với bạn bè hoặc tạo liên kết chia sẻ.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Loại chia sẻ</Label>
                            <Select
                                value={shareForm.data.share_type}
                                onValueChange={(value) => {
                                    shareForm.setData('share_type', value as 'link' | 'friends');
                                    if (value === 'friends') {
                                        // Giữ lại friend_ids đã chọn
                                    } else {
                                        // Xóa friend_ids khi chuyển sang link
                                        shareForm.setData('friend_ids', []);
                                    }
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="link">Chia sẻ qua liên kết</SelectItem>
                                    <SelectItem value="friends">Chia sẻ với bạn bè</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {shareForm.data.share_type === 'friends' && (
                            <div className="space-y-2">
                                <Label>Chọn bạn bè</Label>
                                {friends.length === 0 ? (
                                    <Card className="border-dashed">
                                        <CardContent className="py-6 text-center text-sm text-muted-foreground">
                                            <UserPlus className="mx-auto mb-2 h-8 w-8 opacity-50" />
                                            <p>Bạn chưa có bạn bè nào.</p>
                                            <Link
                                                href={route('friends.index')}
                                                className="mt-2 text-primary hover:underline"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setShareDialogOpen(false);
                                                    router.get(route('friends.index'));
                                                }}
                                            >
                                                Thêm bạn bè
                                            </Link>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <>
                                        <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border p-2">
                                            {friends.map((friend) => {
                                                const isSelected = shareForm.data.friend_ids.includes(friend.id);
                                                return (
                                                    <button
                                                        key={friend.id}
                                                        type="button"
                                                        onClick={() => {
                                                            const currentIds = shareForm.data.friend_ids;
                                                            if (isSelected) {
                                                                shareForm.setData(
                                                                    'friend_ids',
                                                                    currentIds.filter((id) => id !== friend.id),
                                                                );
                                                            } else {
                                                                shareForm.setData('friend_ids', [...currentIds, friend.id]);
                                                            }
                                                            // Xóa lỗi khi chọn bạn bè
                                                            if (shareForm.errors.friend_ids) {
                                                                shareForm.clearErrors('friend_ids');
                                                            }
                                                        }}
                                                        className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
                                                    >
                                                        <div
                                                            className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors ${
                                                                isSelected
                                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                                    : 'border-muted-foreground/25'
                                                            }`}
                                                        >
                                                            {isSelected && <Check className="h-3 w-3" />}
                                                        </div>
                                                        {friend.avatar ? (
                                                            <img
                                                                src={friend.avatar}
                                                                alt={friend.name}
                                                                className="h-8 w-8 rounded-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
                                                                {friend.name
                                                                    .split(' ')
                                                                    .map((part) => part[0])
                                                                    .join('')
                                                                    .slice(0, 2)
                                                                    .toUpperCase()}
                                                            </div>
                                                        )}
                                                        <div className="flex-1">
                                                            <div className="font-medium">{friend.name}</div>
                                                            <div className="text-xs text-muted-foreground">
                                                                @{friend.username}
                                                            </div>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {shareForm.errors.friend_ids && (
                                            <p className="text-sm text-destructive">{shareForm.errors.friend_ids}</p>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                        {shareForm.data.share_type === 'link' && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="share_password">Mật khẩu (tùy chọn)</Label>
                                    <Input
                                        id="share_password"
                                        type="text"
                                        value={shareForm.data.password}
                                        onChange={(e) => shareForm.setData('password', e.target.value)}
                                        placeholder="Đặt mật khẩu bảo vệ"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="share_expires_at">Thời gian hết hạn</Label>
                                    <Input
                                        id="share_expires_at"
                                        type="datetime-local"
                                        value={shareForm.data.expires_at}
                                        onChange={(e) => shareForm.setData('expires_at', e.target.value)}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShareDialogOpen(false)}>
                            Hủy
                        </Button>
                        <Button
                            onClick={handleShare}
                            disabled={shareForm.processing || (shareForm.data.share_type === 'friends' && shareForm.data.friend_ids.length === 0)}
                        >
                            {shareForm.processing ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Đang tạo...
                                </>
                            ) : (
                                <>
                                    <Share2 className="mr-2 h-4 w-4" />
                                    {shareForm.data.share_type === 'friends'
                                        ? 'Chia sẻ với bạn bè'
                                        : 'Tạo liên kết chia sẻ'}
                                </>
                            )}
                        </Button>
                        {shareForm.errors.friend_ids && (
                            <p className="text-sm text-destructive">{shareForm.errors.friend_ids}</p>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận xóa album</DialogTitle>
                        <DialogDescription>
                            Bạn có chắc chắn muốn xóa album "{album.title}"? Hành động này không thể hoàn tác.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Hủy
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Xóa album
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AuthenticatedLayout>
    );
}

function formatDate(isoDate: string) {
    return new Date(isoDate).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
    });
}

