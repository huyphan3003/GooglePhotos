import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { AlertTriangle, Clock, Undo2 } from 'lucide-react';

import { PhotoCard, type PhotoItem } from '@/Components/PhotoCard';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Separator } from '@/Components/ui/separator';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import type { PageProps } from '@/types';

interface TrashIndexProps extends Record<string, unknown> {
    items: TrashedGroup[];
    retentionDays: number;
}

interface TrashedGroup extends Record<string, unknown> {
    day: string;
    formattedDate: string;
    total: number;
    items: PhotoItem[];
}

export default function TrashIndexPage() {
    const { props } = usePage<PageProps<TrashIndexProps>>();
    const retentionDays = props.retentionDays ?? 30;
    const groups = props.items ?? [];
    const hasItems = groups.some((group) => group.items.length > 0);
    const flash = (props.flash ?? {}) as { success?: string; error?: string };
    const [actionKey, setActionKey] = useState<string | null>(null);

    const isProcessing = (type: string, scope: string) => actionKey === `${type}:${scope}`;

    const performRestore = (scope: string) => {
        router.post(
            route('trash.restore'),
            { scope },
            {
                preserveScroll: true,
                replace: true,
                onStart: () => setActionKey(`restore:${scope}`),
                onFinish: () => setActionKey(null),
            },
        );
    };

    const performDelete = (scope: string) => {
        router.delete(route('trash.destroy'), {
            data: { scope },
            preserveScroll: true,
            replace: true,
            onStart: () => setActionKey(`delete:${scope}`),
            onFinish: () => setActionKey(null),
        });
    };

    const handleRestore = (photo: PhotoItem) => {
        router.post(route('photos.restore', photo.id), {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleForceDelete = (photo: PhotoItem) => {
        router.delete(route('photos.force-delete', photo.id), {
            preserveScroll: true,
            preserveState: true,
        });
    };

    return (
        <AuthenticatedLayout
            title="Thùng rác"
            actions={hasItems ? (
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => performRestore('all')}
                        disabled={isProcessing('restore', 'all')}
                    >
                        Khôi phục tất cả
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => performDelete('all')}
                        disabled={isProcessing('delete', 'all')}
                    >
                        Xóa vĩnh viễn tất cả
                    </Button>
                </div>
            ) : undefined}
        >
            <Head title="Thùng rác" />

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
            </div>

            <div className="mt-6 space-y-8">
                <Card className="border border-destructive/40 bg-destructive/5">
                    <CardHeader className="flex flex-row items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/20 text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="text-base">Ảnh sẽ bị xoá sau {retentionDays} ngày</CardTitle>
                            <CardDescription>
                                Các tệp trong thùng rác được giữ tạm thời. Bạn có thể khôi phục trong thời gian quy định.
                            </CardDescription>
                        </div>
                    </CardHeader>
                </Card>

                <section className="space-y-6">
                    {!hasItems ? (
                        <Card className="border border-dashed border-primary/40 bg-background/50">
                            <CardHeader>
                                <CardTitle className="text-base">Thùng rác trống</CardTitle>
                                <CardDescription>
                                    Những ảnh bạn xoá sẽ xuất hiện ở đây trong {retentionDays} ngày trước khi bị xoá vĩnh viễn.
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    ) : (
                        groups.map((group) => (
                            <div key={group.day} className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-sm font-semibold">{group.formattedDate}</h3>
                                        <p className="text-xs text-muted-foreground">
                                            {group.total} mục • Tự động xoá sau {retentionDays} ngày kể từ khi đưa vào thùng rác
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="gap-1 text-xs"
                                            onClick={() => performRestore(group.day)}
                                            disabled={isProcessing('restore', group.day)}
                                        >
                                            <Undo2 className="h-3 w-3" />
                                            Khôi phục tất cả
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="gap-1 text-xs"
                                            onClick={() => performDelete(group.day)}
                                            disabled={isProcessing('delete', group.day)}
                                        >
                                            <Clock className="h-3 w-3" />
                                            Xóa ngay
                                        </Button>
                                    </div>
                                </div>
                                <Separator />
                                <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-4">
                                    {group.items.map((item) => (
                                        <PhotoCard
                                            key={item.uuid}
                                            photo={item}
                                            variant="trash"
                                            onRestore={handleRestore}
                                            onForceDelete={handleForceDelete}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </section>
            </div>
        </AuthenticatedLayout>
    );
}

