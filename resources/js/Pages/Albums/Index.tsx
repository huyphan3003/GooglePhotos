import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Check, Edit, Loader2, MoreVertical, Plus, Share2, Trash2, UserPlus, UsersRound } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { SearchInput } from '@/Components/SearchInput';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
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
import type { PageProps } from '@/types';

interface AlbumIndexProps extends Record<string, unknown> {
    albums: AlbumPreview[];
    recommended: AlbumPreview[];
    searchQuery?: string;
    friends: FriendProfile[];
}

interface FriendProfile extends Record<string, unknown> {
    id: number;
    uuid: string;
    name: string;
    username: string;
    avatar?: string | null;
}

interface AlbumPreview extends Record<string, unknown> {
    uuid: string;
    title: string;
    description?: string | null;
    coverUrl?: string | null;
    itemCount: number;
    lastUpdated: string;
    visibility: 'private' | 'friends' | 'link';
    collaborators?: number;
    accentColor?: string | null;
}

export default function AlbumsIndexPage() {
    const { props } = usePage<PageProps<AlbumIndexProps>>();
    const [searchQuery, setSearchQuery] = useState(props.searchQuery ?? '');
    const albums = props.albums;
    const friends = props.friends ?? [];
    const recommended =
        props.recommended.length > 0 ? props.recommended : buildDemoRecommended();

    // Update search query when props change
    useEffect(() => {
        setSearchQuery(props.searchQuery ?? '');
    }, [props.searchQuery]);

    const handleSearch = useCallback(
        (query: string) => {
            setSearchQuery(query);
            router.get(
                route('albums.index'),
                { q: query || undefined },
                { preserveState: false, replace: true, preserveScroll: false },
            );
        },
        [],
    );

    return (
        <AuthenticatedLayout
            title="Album"
            actions={
                <Button asChild className="gap-2">
                    <Link href={route('albums.create')}>
                        <Plus className="h-4 w-4" />
                        Tạo album mới
                    </Link>
                </Button>
            }
        >
            <Head title="Album" />

            <div className="space-y-10">
                <section className="space-y-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <h2 className="text-lg font-semibold">Album của bạn</h2>
                        <SearchInput
                            value={searchQuery}
                            onChange={setSearchQuery}
                            onSubmit={(query) => {
                                const searchValue = query?.trim() || '';
                                handleSearch(searchValue);
                            }}
                            onClear={() => handleSearch('')}
                            onSuggestionClick={(suggestion) => {
                                if (suggestion.type === 'album' && suggestion.uuid) {
                                    // Điều hướng đến album khi click vào suggestion
                                    router.get(route('albums.show', suggestion.uuid));
                                } else {
                                    // Tìm kiếm với text nếu không có uuid
                                    const searchValue = suggestion.text?.trim() || '';
                                    setSearchQuery(searchValue);
                                    handleSearch(searchValue);
                                }
                            }}
                            placeholder="Tìm kiếm album..."
                            suggestionsUrl={route('albums.suggestions')}
                            searchRoute={route('albums.index')}
                            className="w-full max-w-sm"
                        />
                    </div>
                    {albums.length === 0 ? (
                        <Card className="border-dashed">
                            <CardHeader>
                                <CardTitle>
                                    {searchQuery ? 'Không tìm thấy album nào' : 'Bạn chưa có album nào'}
                                </CardTitle>
                                <CardDescription>
                                    {searchQuery
                                        ? 'Thử tìm kiếm với từ khóa khác hoặc tạo album mới.'
                                        : 'Tạo album đầu tiên để sắp xếp ảnh theo sự kiện, người thân hoặc khoảnh khắc yêu thích.'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button asChild>
                                    <Link href={route('albums.create')}>Tạo album mới</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {albums.map((album) => (
                                <AlbumCard key={album.uuid} album={album} friends={friends} />
                            ))}
                        </div>
                    )}
                </section>

                {recommended.length > 0 && (
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold">Album được đề xuất</h2>
                                <p className="text-sm text-muted-foreground">
                                    Tự động tạo dựa trên khuôn mặt, địa điểm và sự kiện
                                </p>
                            </div>
                            <Button variant="outline" size="sm">
                                Xem tất cả
                            </Button>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
                            {recommended.map((album) => (
                                <AlbumCard key={album.uuid} album={album} friends={friends} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

function AlbumCard({ album, friends }: { album: AlbumPreview; friends: FriendProfile[] }) {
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

    const visibilityLabel =
        album.visibility === 'private'
            ? 'Riêng tư'
            : album.visibility === 'friends'
              ? 'Bạn bè'
              : 'Chia sẻ qua liên kết';

    const gradient =
        album.accentColor ??
        'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(45,212,191,0.25))';

    return (
        <>
            <Card className="group relative overflow-hidden border border-muted/80 bg-card">
                <div
                    className="absolute inset-0 opacity-40 mix-blend-multiply transition group-hover:opacity-60"
                    style={{
                        backgroundImage: gradient,
                    }}
                />
                <Link href={route('albums.show', album.uuid)}>
                    <div className="relative aspect-[16/10] overflow-hidden">
                        {album.coverUrl ? (
                            <img
                                src={album.coverUrl}
                                alt={album.title}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                            />
                        ) : (
                            <div
                                className="flex h-full w-full items-center justify-center"
                                style={{
                                    background: album.accentColor ?? 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(129,140,248,0.25))',
                                }}
                            >
                                <span className="text-sm font-medium text-foreground/70">Chưa có ảnh</span>
                            </div>
                        )}
                    </div>
                </Link>

                <CardHeader className="relative z-10 pb-3">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                            <CardTitle className="text-base font-semibold">
                                <Link href={route('albums.show', album.uuid)}>{album.title}</Link>
                            </CardTitle>
                            {album.description && (
                                <CardDescription className="line-clamp-2 text-xs">
                                    {album.description}
                                </CardDescription>
                            )}
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 opacity-0 transition group-hover:opacity-100"
                                    onClick={(e) => e.preventDefault()}
                                >
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setEditDialogOpen(true)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Chỉnh sửa
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setShareDialogOpen(true)}>
                                    <Share2 className="mr-2 h-4 w-4" />
                                    Chia sẻ
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => setDeleteDialogOpen(true)}
                                    className="text-destructive"
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Xóa album
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>
                <CardContent className="relative z-10 space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{album.itemCount} mục</span>
                        <span>Cập nhật {formatDate(album.lastUpdated)}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <Badge variant="outline" className="gap-1 text-xs">
                            <Share2 className="h-3 w-3" />
                            {visibilityLabel}
                        </Badge>
                        {album.collaborators && album.collaborators > 0 && (
                            <Badge variant="secondary" className="gap-1 text-xs">
                                <UsersRound className="h-3 w-3" />
                                {album.collaborators} cộng tác viên
                            </Badge>
                        )}
                    </div>
                </CardContent>
            </Card>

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
                            <Label htmlFor={`edit-title-${album.uuid}`}>Tên album</Label>
                            <Input
                                id={`edit-title-${album.uuid}`}
                                value={editForm.data.title}
                                onChange={(e) => editForm.setData('title', e.target.value)}
                                placeholder="Nhập tên album"
                            />
                            {editForm.errors.title && (
                                <p className="text-xs text-destructive">{editForm.errors.title}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor={`edit-description-${album.uuid}`}>Mô tả</Label>
                            <Textarea
                                id={`edit-description-${album.uuid}`}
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
                            <Label htmlFor={`edit-visibility-${album.uuid}`}>Quyền riêng tư</Label>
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
                            {editForm.processing ? 'Đang lưu...' : 'Lưu thay đổi'}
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
                                    <Label htmlFor={`share-password-${album.uuid}`}>Mật khẩu (tùy chọn)</Label>
                                    <Input
                                        id={`share-password-${album.uuid}`}
                                        type="text"
                                        value={shareForm.data.password}
                                        onChange={(e) => shareForm.setData('password', e.target.value)}
                                        placeholder="Đặt mật khẩu bảo vệ"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`share-expires-${album.uuid}`}>Thời gian hết hạn</Label>
                                    <Input
                                        id={`share-expires-${album.uuid}`}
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
        </>
    );
}

function buildDemoRecommended(): AlbumPreview[] {
    return [
        {
            uuid: 'demo-rec-1',
            title: 'Tổng kết năm 2025',
            description: 'Những khoảnh khắc nổi bật nhất trong năm của bạn.',
            coverUrl: null,
            itemCount: 112,
            lastUpdated: new Date().toISOString(),
            visibility: 'private',
            accentColor: 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(129,140,248,0.25))',
        },
        {
            uuid: 'demo-rec-2',
            title: 'Bạn bè hay gặp',
            description: 'Ảnh của những người bạn thường xuất hiện cùng nhau.',
            coverUrl: null,
            itemCount: 38,
            lastUpdated: new Date().toISOString(),
            visibility: 'friends',
            collaborators: 3,
            accentColor: 'linear-gradient(135deg, rgba(236,72,153,0.25), rgba(244,114,182,0.25))',
        },
        {
            uuid: 'demo-rec-3',
            title: 'Phố cổ Hội An',
            description: 'Chuyến đi Hội An cùng gia đình vào tháng 6.',
            coverUrl: null,
            itemCount: 56,
            lastUpdated: new Date().toISOString(),
            visibility: 'link',
            accentColor: 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(34,197,94,0.25))',
        },
        {
            uuid: 'demo-rec-4',
            title: 'Ảnh đồ ăn ngon',
            description: 'Những món ăn bạn đã lưu lại thời gian qua.',
            coverUrl: null,
            itemCount: 24,
            lastUpdated: new Date().toISOString(),
            visibility: 'private',
            accentColor: 'linear-gradient(135deg, rgba(250,204,21,0.25), rgba(249,115,22,0.25))',
        },
    ];
}

function formatDate(isoDate: string) {
    return new Date(isoDate).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

