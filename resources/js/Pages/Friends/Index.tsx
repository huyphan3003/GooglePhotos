import { Head, router, useForm, usePage } from '@inertiajs/react';
import { BadgeCheck, Ban, Loader2, MailPlus, Plus, UserMinus, UserPlus, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { SearchInput } from '@/Components/SearchInput';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import type { PageProps } from '@/types';

interface FriendsIndexProps extends Record<string, unknown> {
    suggestions: FriendProfile[];
    friends: FriendProfile[];
    requests: FriendProfile[];
    searchQuery?: string;
}

interface FriendProfile extends Record<string, unknown> {
    id: number;
    uuid: string;
    name: string;
    username: string;
    avatar?: string | null;
    mutualCount?: number;
    status: 'friend' | 'requested' | 'pending' | 'none' | 'blocked_by_me' | 'blocked_me';
    joinedAt: string;
    friendship?: {
        status: string;
        friendship_id: number | null;
    };
}

export default function FriendsIndexPage() {
    const { props } = usePage<PageProps<FriendsIndexProps>>();
    const [searchQuery, setSearchQuery] = useState(props.searchQuery ?? '');
    const [processingIds, setProcessingIds] = useState<Set<number>>(new Set());
    const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

    const friends = props.friends ?? [];
    const requests = props.requests ?? [];
    const suggestions = props.suggestions ?? [];

    // Update search query when props change
    useEffect(() => {
        setSearchQuery(props.searchQuery ?? '');
    }, [props.searchQuery]);

    const flash = (props.flash ?? {}) as { success?: string; error?: string };

    const inviteForm = useForm<{ emails: string[] }>({
        emails: [''],
    });

    const handleSearch = useCallback(
        (query: string) => {
            setSearchQuery(query);
            router.get(
                route('friends.index'),
                { q: query || undefined },
                { preserveState: false, replace: true, preserveScroll: false },
            );
        },
        [],
    );

    const handleSendRequest = useCallback(
        (friendId: number) => {
            setProcessingIds((prev) => new Set(prev).add(friendId));
            router.post(
                route('friends.send-request'),
                { friend_id: friendId },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onFinish: () => {
                        setProcessingIds((prev) => {
                            const next = new Set(prev);
                            next.delete(friendId);
                            return next;
                        });
                    },
                },
            );
        },
        [],
    );

    const handleAccept = useCallback(
        (friendshipId: number) => {
            setProcessingIds((prev) => new Set(prev).add(friendshipId));
            router.post(
                route('friends.accept', friendshipId),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    onFinish: () => {
                        setProcessingIds((prev) => {
                            const next = new Set(prev);
                            next.delete(friendshipId);
                            return next;
                        });
                    },
                },
            );
        },
        [],
    );

    const handleDeny = useCallback(
        (friendshipId: number) => {
            setProcessingIds((prev) => new Set(prev).add(friendshipId));
            router.post(
                route('friends.deny', friendshipId),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    onFinish: () => {
                        setProcessingIds((prev) => {
                            const next = new Set(prev);
                            next.delete(friendshipId);
                            return next;
                        });
                    },
                },
            );
        },
        [],
    );

    const handleUnfriend = useCallback(
        (userId: number) => {
            setProcessingIds((prev) => new Set(prev).add(userId));
            router.post(
                route('friends.unfriend', userId),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    onFinish: () => {
                        setProcessingIds((prev) => {
                            const next = new Set(prev);
                            next.delete(userId);
                            return next;
                        });
                    },
                },
            );
        },
        [],
    );

    const handleBlock = useCallback(
        (userId: number) => {
            setProcessingIds((prev) => new Set(prev).add(userId));
            router.post(
                route('friends.block', userId),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    onFinish: () => {
                        setProcessingIds((prev) => {
                            const next = new Set(prev);
                            next.delete(userId);
                            return next;
                        });
                    },
                },
            );
        },
        [],
    );

    const handleRefreshSuggestions = useCallback(() => {
        router.reload({ only: ['suggestions'] });
    }, []);

    const handleInviteByEmail = useCallback(() => {
        const validEmails = inviteForm.data.emails.filter((email) => email.trim() !== '');
        if (validEmails.length === 0) {
            return;
        }

        inviteForm.post(route('friends.invite-email'), {
            preserveScroll: true,
            onSuccess: () => {
                setInviteDialogOpen(false);
                inviteForm.reset();
            },
        });
    }, [inviteForm]);

    const addEmailField = useCallback(() => {
        if (inviteForm.data.emails.length < 10) {
            inviteForm.setData('emails', [...inviteForm.data.emails, '']);
        }
    }, [inviteForm]);

    const removeEmailField = useCallback(
        (index: number) => {
            const newEmails = inviteForm.data.emails.filter((_, i) => i !== index);
            inviteForm.setData('emails', newEmails.length > 0 ? newEmails : ['']);
        },
        [inviteForm],
    );

    const updateEmail = useCallback(
        (index: number, value: string) => {
            const newEmails = [...inviteForm.data.emails];
            newEmails[index] = value;
            inviteForm.setData('emails', newEmails);
        },
        [inviteForm],
    );

    return (
        <AuthenticatedLayout
            title="Bạn bè & chia sẻ"
            actions={
                <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <MailPlus className="h-4 w-4" />
                            Mời qua email
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Mời bạn bè qua email</DialogTitle>
                            <DialogDescription>
                                Nhập địa chỉ email của những người bạn muốn mời. Họ sẽ nhận được email mời tham gia Google Photos Clone.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            {inviteForm.data.emails.map((email, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <div className="flex-1">
                                        <Label htmlFor={`email-${index}`} className="sr-only">
                                            Email {index + 1}
                                        </Label>
                                        <Input
                                            id={`email-${index}`}
                                            type="email"
                                            placeholder="email@example.com"
                                            value={email}
                                            onChange={(e) => updateEmail(index, e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    if (index === inviteForm.data.emails.length - 1) {
                                                        addEmailField();
                                                    } else {
                                                        const nextInput = document.getElementById(`email-${index + 1}`);
                                                        nextInput?.focus();
                                                    }
                                                }
                                            }}
                                        />
                                    </div>
                                    {inviteForm.data.emails.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => removeEmailField(index)}
                                            className="h-9 w-9 shrink-0"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            ))}
                            {inviteForm.data.emails.length < 10 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addEmailField}
                                    className="w-full gap-2"
                                >
                                    <Plus className="h-4 w-4" />
                                    Thêm email khác
                                </Button>
                            )}
                            {inviteForm.errors.emails && (
                                <p className="text-sm text-destructive">{inviteForm.errors.emails}</p>
                            )}
                            {inviteForm.errors['emails.0'] && (
                                <p className="text-sm text-destructive">{inviteForm.errors['emails.0']}</p>
                            )}
                            {Object.entries(inviteForm.errors)
                                .filter(([key]) => key.startsWith('emails.'))
                                .map(([key, error]) => (
                                    <p key={key} className="text-sm text-destructive">
                                        {Array.isArray(error) ? error[0] : error}
                                    </p>
                                ))}
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
                                Hủy
                            </Button>
                            <Button onClick={handleInviteByEmail} disabled={inviteForm.processing}>
                                {inviteForm.processing ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Đang gửi...
                                    </>
                                ) : (
                                    <>
                                        <MailPlus className="mr-2 h-4 w-4" />
                                        Gửi lời mời
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            }
        >
            <Head title="Bạn bè" />

            <div className="space-y-10">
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

                <section className="space-y-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">Danh sách bạn bè</h2>
                            <p className="text-sm text-muted-foreground">
                                Kết nối để xem ảnh được chia sẻ và hợp tác album.
                            </p>
                        </div>
                        <SearchInput
                            value={searchQuery}
                            onChange={setSearchQuery}
                            onSubmit={(query) => handleSearch(query)}
                            onClear={() => handleSearch('')}
                            onSuggestionClick={(suggestion) => {
                                setSearchQuery(suggestion.text);
                                handleSearch(suggestion.text);
                            }}
                            placeholder="Tìm bạn bè..."
                            suggestionsUrl={route('friends.suggestions')}
                            searchRoute={route('friends.index')}
                            className="w-full max-w-xs"
                        />
                    </div>
                    {friends.length === 0 && !searchQuery ? (
                        <Card className="border-dashed">
                            <CardContent className="py-6 text-center text-sm text-muted-foreground">
                                Chưa có bạn bè nào. Hãy tìm kiếm và kết bạn!
                            </CardContent>
                        </Card>
                    ) : friends.length > 0 ? (
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                            {friends.map((friend) => (
                                <FriendCard
                                    key={friend.id}
                                    profile={friend}
                                    variant="friend"
                                    onUnfriend={() => handleUnfriend(friend.id)}
                                    isProcessing={processingIds.has(friend.id)}
                                />
                            ))}
                        </div>
                    ) : searchQuery && suggestions.length > 0 ? (
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-muted-foreground">
                                Kết quả tìm kiếm ({suggestions.length})
                            </h3>
                            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                {suggestions.map((suggestion) => (
                                    <FriendCard
                                        key={suggestion.id}
                                        profile={suggestion}
                                        variant="suggestion"
                                        onSendRequest={() => handleSendRequest(suggestion.id)}
                                        isProcessing={processingIds.has(suggestion.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    ) : searchQuery ? (
                        <Card className="border-dashed">
                            <CardContent className="py-6 text-center text-sm text-muted-foreground">
                                Không tìm thấy bạn bè nào.
                            </CardContent>
                        </Card>
                    ) : null}
                </section>

                {!searchQuery && (
                    <>
                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold">Lời mời kết bạn</h2>
                            </div>
                            {requests.length === 0 ? (
                                <Card className="border-dashed">
                                    <CardContent className="py-6 text-center text-sm text-muted-foreground">
                                        Không có lời mời nào đang chờ xử lý.
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                    {requests.map((request) => {
                                        const friendshipId = request.friendship?.friendship_id;
                                        return (
                                            <FriendCard
                                                key={request.id}
                                                profile={request}
                                                variant="request"
                                                onAccept={friendshipId ? () => handleAccept(friendshipId) : undefined}
                                                onDeny={friendshipId ? () => handleDeny(friendshipId) : undefined}
                                                isProcessing={
                                                    friendshipId ? processingIds.has(friendshipId) : false
                                                }
                                            />
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold">Gợi ý kết nối</h2>
                                <Button variant="outline" size="sm" onClick={handleRefreshSuggestions}>
                                    Làm mới đề xuất
                                </Button>
                            </div>
                            {suggestions.length === 0 ? (
                                <Card className="border-dashed">
                                    <CardContent className="py-6 text-center text-sm text-muted-foreground">
                                        Không có gợi ý nào vào lúc này.
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                    {suggestions.map((suggestion) => (
                                        <FriendCard
                                            key={suggestion.id}
                                            profile={suggestion}
                                            variant="suggestion"
                                            onSendRequest={() => handleSendRequest(suggestion.id)}
                                            isProcessing={processingIds.has(suggestion.id)}
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

type FriendCardVariant = 'friend' | 'request' | 'suggestion';

function FriendCard({
    profile,
    variant,
    onSendRequest,
    onAccept,
    onDeny,
    onUnfriend,
    isProcessing,
}: {
    profile: FriendProfile;
    variant: FriendCardVariant;
    onSendRequest?: () => void;
    onAccept?: () => void;
    onDeny?: () => void;
        onUnfriend?: (userId: number) => void;
    isProcessing?: boolean;
}) {
    const initials = profile.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const mutualLabel =
        profile.mutualCount && profile.mutualCount > 0
            ? `${profile.mutualCount} bạn chung`
            : 'Vừa tham gia';

    return (
        <Card className="border border-muted/80 transition hover:border-primary/40">
            <CardHeader className="flex flex-row items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary/10 via-primary/5 to-primary/30 text-sm font-semibold text-primary">
                    {profile.avatar ? (
                        <img
                            src={profile.avatar}
                            alt={profile.name}
                            className="h-full w-full rounded-full object-cover"
                        />
                    ) : (
                        initials
                    )}
                </div>
                <div>
                    <CardTitle className="text-sm font-semibold leading-tight">{profile.name}</CardTitle>
                    <CardDescription className="text-xs">@{profile.username}</CardDescription>
                </div>
            </CardHeader>

            <CardContent className="space-y-4 text-xs text-muted-foreground">
                <p>{mutualLabel}</p>
                <p>Tham gia {formatDate(profile.joinedAt)}</p>

                {variant === 'friend' && (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={() => {
                                if (onUnfriend) {
                                    onUnfriend(profile.id);
                                }
                            }}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                                <UserMinus className="h-3 w-3" />
                            )}
                            {isProcessing ? 'Đang xử lý...' : 'Hủy bạn'}
                        </Button>
                    </div>
                )}

                {variant === 'request' && (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="default"
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={onAccept}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                                <BadgeCheck className="h-3 w-3" />
                            )}
                            {isProcessing ? 'Đang xử lý...' : 'Chấp nhận'}
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={onDeny}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                                <X className="h-3 w-3" />
                            )}
                            {isProcessing ? 'Đang xử lý...' : 'Từ chối'}
                        </Button>
                    </div>
                )}

                {variant === 'suggestion' && (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="default"
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={onSendRequest}
                            disabled={isProcessing || profile.status === 'requested'}
                        >
                            {isProcessing ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                                <UserPlus className="h-3 w-3" />
                            )}
                            {isProcessing
                                ? 'Đang xử lý...'
                                : profile.status === 'requested'
                                  ? 'Đã gửi'
                                  : 'Kết bạn'}
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" disabled={isProcessing}>
                            <Ban className="h-3 w-3" />
                            Ẩn gợi ý
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function formatDate(isoDate: string) {
    return new Date(isoDate).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}
