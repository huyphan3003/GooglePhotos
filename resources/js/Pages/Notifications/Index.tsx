import { Head, Link, router, usePage } from '@inertiajs/react';
import { BellRing, Check, Image, Link2, Share2 } from 'lucide-react';
import { useCallback } from 'react';

import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import type { PageProps } from '@/types';

interface NotificationIndexProps extends Record<string, unknown> {
    notifications: NotificationItem[];
    unreadCount: number;
}

interface NotificationItem extends Record<string, unknown> {
    id: string;
    type: 'friend_request' | 'friend_accepted' | 'share' | 'comment' | 'reminder' | 'system';
    title: string;
    description: string;
    createdAt: string;
    readAt?: string | null;
    actionUrl?: string | null;
    metadata?: Record<string, unknown>;
}

export default function NotificationsIndexPage() {
    const { props } = usePage<PageProps<NotificationIndexProps>>();
    const notifications = props.notifications ?? [];
    const unreadCount = props.unreadCount ?? 0;

    const flash = (props.flash ?? {}) as { success?: string; error?: string };

    const handleMarkAsRead = useCallback(
        (notificationId: string) => {
            router.post(
                route('notifications.mark-read', notificationId),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                },
            );
        },
        [],
    );

    const handleMarkAllAsRead = useCallback(() => {
        router.post(
            route('notifications.mark-all-read'),
            {},
            {
                preserveScroll: true,
                preserveState: true,
            },
        );
    }, []);

    return (
        <AuthenticatedLayout
            title="Thông báo"
            actions={
                <Button variant="outline" size="sm" onClick={handleMarkAllAsRead} disabled={unreadCount === 0}>
                    Đánh dấu tất cả đã đọc
                </Button>
            }
        >
            <Head title="Thông báo" />

            <div className="space-y-6">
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

                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold">Hoạt động gần đây</h2>
                        <p className="text-sm text-muted-foreground">
                            Theo dõi hoạt động chia sẻ, bình luận và nhắc nhở.
                        </p>
                    </div>
                    <Badge variant="secondary" className="gap-1">
                        <BellRing className="h-4 w-4" />
                        {unreadCount} chưa đọc
                    </Badge>
                </div>

                <Card className="overflow-hidden border border-muted/80">
                    <CardHeader className="bg-muted/50">
                        <CardTitle className="text-base">Thông báo</CardTitle>
                        <CardDescription>
                            Bạn sẽ nhận thông báo khi có nội dung mới được chia sẻ hoặc hoạt động liên quan đến ảnh của bạn.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="divide-y divide-border p-0">
                        {notifications.length === 0 ? (
                            <div className="px-6 py-12 text-center text-sm text-muted-foreground">
                                Không có thông báo nào.
                            </div>
                        ) : (
                            notifications.map((notification) => (
                                <NotificationRow
                                    key={notification.id}
                                    item={notification}
                                    onMarkAsRead={handleMarkAsRead}
                                />
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

function NotificationRow({
    item,
    onMarkAsRead,
}: {
    item: NotificationItem;
    onMarkAsRead: (id: string) => void;
}) {
    const Icon = getNotificationIcon(item.type);
    const isUnread = !item.readAt;

    return (
        <div
            className={cn(
                'flex items-start gap-4 px-6 py-5 transition',
                isUnread ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted/40',
            )}
        >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background">
                <Icon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h3 className={cn('text-sm font-semibold', isUnread && 'font-bold')}>{item.title}</h3>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                    {item.actionUrl && (
                        <Button asChild size="sm" variant="outline" className="h-8 gap-1 text-xs">
                            <Link href={item.actionUrl}>
                                Xem chi tiết
                                <Link2 className="h-3 w-3" />
                            </Link>
                        </Button>
                    )}
                    {isUnread && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 gap-1 text-xs"
                            onClick={() => onMarkAsRead(item.id)}
                        >
                            <Check className="h-3 w-3" />
                            Đánh dấu đã đọc
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}

function getNotificationIcon(type: NotificationItem['type']) {
    switch (type) {
        case 'share':
            return Share2;
        case 'friend_request':
        case 'friend_accepted':
            return Image;
        case 'comment':
            return Image;
        case 'reminder':
            return BellRing;
        default:
            return BellRing;
    }
}

function formatDate(isoDate: string) {
    return new Date(isoDate).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function cn(...classes: (string | boolean | undefined)[]): string {
    return classes.filter(Boolean).join(' ');
}
