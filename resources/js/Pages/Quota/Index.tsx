import { Head, usePage } from '@inertiajs/react';
import { BarChart3, HardDrive, Image, Video } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';

interface QuotaIndexProps extends Record<string, unknown> {
    stats: {
        usedBytes: number;
        limitBytes: number;
        usedPercent: number;
    };
    byType: Record<string, { count: number; bytes: number }>;
    recentUploads: Array<{
        date: string;
        count: number;
        bytes: number;
    }>;
}

export default function QuotaIndexPage() {
    const { props } = usePage<PageProps<QuotaIndexProps>>();
    const stats = props.stats ?? { usedBytes: 0, limitBytes: 0, usedPercent: 0 };
    const byType = props.byType ?? {};
    const recentUploads = props.recentUploads ?? [];

    const usedGB = stats.usedBytes / (1024 * 1024 * 1024);
    const limitGB = stats.limitBytes / (1024 * 1024 * 1024);
    const freeGB = limitGB - usedGB;

    const typeLabels: Record<string, string> = {
        photo: 'Ảnh',
        video: 'Video',
        gif: 'GIF',
    };

    return (
        <AuthenticatedLayout title="Quản lý dung lượng">
            <Head title="Quản lý dung lượng" />

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <HardDrive className="h-5 w-5" />
                            Tổng quan dung lượng
                        </CardTitle>
                        <CardDescription>
                            Theo dõi dung lượng lưu trữ và sử dụng của bạn
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Đã sử dụng</span>
                                <span className="font-semibold">
                                    {formatBytes(stats.usedBytes)} / {formatBytes(stats.limitBytes)}
                                </span>
                            </div>
                            <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                    className={cn(
                                        'h-full rounded-full transition-all',
                                        stats.usedPercent >= 90
                                            ? 'bg-destructive'
                                            : stats.usedPercent >= 75
                                              ? 'bg-orange-500'
                                              : 'bg-primary',
                                    )}
                                    style={{ width: `${Math.min(100, stats.usedPercent)}%` }}
                                />
                            </div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>{stats.usedPercent.toFixed(1)}% đã sử dụng</span>
                                <span>{formatBytes(stats.limitBytes - stats.usedBytes)} còn lại</span>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="rounded-lg border border-border bg-muted/30 p-4">
                                <div className="text-xs font-medium uppercase text-muted-foreground">Đã sử dụng</div>
                                <div className="mt-1 text-2xl font-semibold">{usedGB.toFixed(2)} GB</div>
                            </div>
                            <div className="rounded-lg border border-border bg-muted/30 p-4">
                                <div className="text-xs font-medium uppercase text-muted-foreground">Còn lại</div>
                                <div className="mt-1 text-2xl font-semibold">{freeGB.toFixed(2)} GB</div>
                            </div>
                            <div className="rounded-lg border border-border bg-muted/30 p-4">
                                <div className="text-xs font-medium uppercase text-muted-foreground">Tổng dung lượng</div>
                                <div className="mt-1 text-2xl font-semibold">{limitGB.toFixed(2)} GB</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5" />
                            Phân tích theo loại
                        </CardTitle>
                        <CardDescription>
                            Dung lượng được sử dụng theo từng loại media
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {Object.entries(byType).map(([type, data]) => (
                                <div key={type} className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            {type === 'video' ? (
                                                <Video className="h-4 w-4 text-muted-foreground" />
                                            ) : (
                                                <Image className="h-4 w-4 text-muted-foreground" />
                                            )}
                                            <span className="font-medium">
                                                {typeLabels[type] ?? type}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-semibold">{formatBytes(data.bytes)}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {data.count} {data.count === 1 ? 'mục' : 'mục'}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-primary"
                                            style={{
                                                width: `${stats.usedBytes > 0 ? (data.bytes / stats.usedBytes) * 100 : 0}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                            {Object.keys(byType).length === 0 && (
                                <div className="py-8 text-center text-sm text-muted-foreground">
                                    Chưa có dữ liệu phân tích
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {recentUploads.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Hoạt động gần đây (30 ngày)</CardTitle>
                            <CardDescription>
                                Lượng dữ liệu được tải lên trong 30 ngày qua
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {recentUploads.slice(0, 10).map((item) => (
                                    <div
                                        key={item.date}
                                        className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3"
                                    >
                                        <div>
                                            <div className="font-medium">
                                                {new Date(item.date).toLocaleDateString('vi-VN', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric',
                                                })}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {item.count} {item.count === 1 ? 'mục' : 'mục'}
                                            </div>
                                        </div>
                                        <div className="text-right font-semibold">{formatBytes(item.bytes)}</div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

function formatBytes(bytes: number): string {
    if (!bytes || bytes <= 0) {
        return '0 B';
    }

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / Math.pow(1024, exponent);
    return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}


