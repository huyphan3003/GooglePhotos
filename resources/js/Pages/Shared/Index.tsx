import { Head, Link, usePage } from '@inertiajs/react';
import { Calendar, Link2, Shield, UserPlus } from 'lucide-react';

import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent } from '@/Components/ui/card';
import { Separator } from '@/Components/ui/separator';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import type { PageProps } from '@/types';

interface SharedIndexProps extends Record<string, unknown> {
    received: SharedItem[];
    sharedByMe: SharedItem[];
}

interface SharedItem extends Record<string, unknown> {
    uuid: string;
    title: string;
    previewUrl?: string | null;
    owner: {
        name: string;
        avatar?: string | null;
    };
    type: 'album' | 'photo' | 'unknown';
    access: 'viewer' | 'editor';
    expiresAt?: string | null;
    totalItems: number;
    lastActivity?: string | null;
    shareUrl?: string | null;
}

export default function SharedIndexPage() {
    const { props } = usePage<PageProps<SharedIndexProps>>();
    const received = props.received;
    const sharedByMe = props.sharedByMe;

    return (
        <AuthenticatedLayout
            title="Chia sẻ"
            actions={
                <Button asChild className="gap-2">
                    <Link href={route('shared.create')}>
                        <Link2 className="h-4 w-4" />
                        Tạo liên kết mới
                    </Link>
                </Button>
            }
        >
            <Head title="Chia sẻ" />
            <div className="space-y-10">
                <SharedSection
                    title="Bạn bè chia sẻ"
                    description="Các album và ảnh mà bạn bè gửi cho bạn"
                    items={received}
                    emptyMessage="Chưa có nội dung nào được chia sẻ với bạn."
                />

                <SharedSection
                    title="Bạn đã chia sẻ"
                    description="Quản lý các album, ảnh và liên kết bạn đã gửi cho người khác"
                    items={sharedByMe}
                    emptyMessage="Chưa chia sẻ nội dung nào, hãy tạo liên kết để bắt đầu."
                />
            </div>
        </AuthenticatedLayout>
    );
}

function SharedSection({
    title,
    description,
    items,
    emptyMessage,
}: {
    title: string;
    description: string;
    items: SharedItem[];
    emptyMessage: string;
}) {
    return (
        <section className="space-y-4">
            <div>
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>

            {items.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="py-8 text-center text-sm text-muted-foreground">
                        {emptyMessage}
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {items.map((item) => (
                        <SharedCard key={item.uuid} item={item} />
                    ))}
                </div>
            )}
        </section>
    );
}

function SharedCard({ item }: { item: SharedItem }) {
    const hasLink = Boolean(item.shareUrl);
    const expiresLabel = item.expiresAt
        ? `Hết hạn ${formatDate(item.expiresAt)}`
        : 'Không hết hạn';

    return (
        <Card className="group relative overflow-hidden border border-muted/80 transition hover:border-primary/40">
            <div className="relative flex items-center gap-4 p-4">
                <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border">
                    {item.previewUrl ? (
                        <img
                            src={item.previewUrl}
                            alt={item.title}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-muted text-xs text-muted-foreground">
                            {item.type === 'album' ? 'Album' : 'Ảnh'}
                        </div>
                    )}
                </div>
                <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold leading-tight">{item.title}</h3>
                        <Badge variant="outline" className="text-[10px] uppercase">
                            {item.type}
                        </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {item.totalItems} mục • Cập nhật {item.lastActivity ? formatDate(item.lastActivity) : 'N/A'}
                    </p>
                </div>
            </div>
            <Separator />
            <CardContent className="space-y-3 py-3 text-xs text-muted-foreground">
                <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        <UserAvatar name={item.owner.name} avatar={item.owner.avatar} />
                        {item.owner.name}
                    </span>
                    <Badge variant="secondary" className="gap-1 text-[10px]">
                        <Shield className="h-3 w-3" />
                        {item.access === 'editor' ? 'Chỉnh sửa' : 'Xem'}
                    </Badge>
                </div>
                <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {expiresLabel}
                    </span>
                    {hasLink && (
                        <Badge variant="outline" className="gap-1 text-[10px] uppercase">
                            Tự động hết hạn
                        </Badge>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 gap-1 text-xs"
                        type="button"
                        disabled={!item.shareUrl}
                        onClick={() => {
                            if (!item.shareUrl) return;
                            navigator.clipboard?.writeText(item.shareUrl).catch(() => undefined);
                        }}
                    >
                        <Link2 className="h-3 w-3" />
                        {hasLink ? 'Sao chép liên kết' : 'Không có link'}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs">
                        <UserPlus className="h-3 w-3" />
                        Thêm người
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function UserAvatar({ name, avatar }: { name: string; avatar?: string | null }) {
    const initials = name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground">
            {avatar ? <img src={avatar} alt={name} className="h-full w-full rounded-full object-cover" /> : initials}
        </span>
    );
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

