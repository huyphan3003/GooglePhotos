import { useCallback, useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Calendar,
    ChevronDown,
    LayoutGrid,
    LayoutList,
    MapPin,
    Sparkles,
    Timer,
    UploadCloud,
    Video,
} from 'lucide-react';

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PhotoCard, type PhotoItem } from '@/Components/PhotoCard';
import { SearchInput } from '@/Components/SearchInput';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Separator } from '@/Components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';

interface PhotosIndexProps extends Record<string, unknown> {
    groups: PhotoGroupPayload[];
    smartCollections: SmartCollection[];
    stats: PhotoStats;
    filters: PhotoFilters;
    suggestions: string[];
    pagination?: {
        hasMore: boolean;
        nextCursor: string | null;
    };
}

interface PhotoGroupPayload extends Record<string, unknown> {
    date: string;
    formattedDate: string;
    location?: string | null;
    items: PhotoItem[];
    total?: number;
}

interface SmartCollection extends Record<string, unknown> {
    key: string;
    name: string;
    description: string;
    count: number;
    href: string;
    accentColor: string;
    icon: string;
}

interface PhotoStats extends Record<string, unknown> {
    total: number;
    favorites: number;
    videos: number;
    thisMonth: number;
}

interface PhotoFilters extends Record<string, unknown> {
    query: string | null;
    sort: 'newest' | 'oldest';
    view: 'grid' | 'compact';
    quickFilter?: string | null;
}

export default function PhotosIndexPage() {
    const { props } = usePage<PageProps<PhotosIndexProps>>();
    const filters = props.filters;

    const [previewPhoto, setPreviewPhoto] = useState<PhotoItem | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'compact'>(filters.view ?? 'grid');
    const [search, setSearch] = useState(filters.query ?? '');
    const [groups, setGroups] = useState<PhotoGroupPayload[]>(props.groups ?? []);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(props.pagination?.hasMore ?? false);
    const [nextCursor, setNextCursor] = useState<string | null>(props.pagination?.nextCursor ?? null);
    const loadMoreRef = useRef<HTMLDivElement>(null);

    // Update groups when props change (e.g., filter/search changes)
    useEffect(() => {
        setGroups(props.groups ?? []);
        setHasMore(props.pagination?.hasMore ?? false);
        setNextCursor(props.pagination?.nextCursor ?? null);
        setSearch(filters.query ?? '');
        
        // Nếu có highlight parameter, tìm và mở preview
        const urlParams = new URLSearchParams(window.location.search);
        const highlightUuid = urlParams.get('highlight');
        if (highlightUuid) {
            const allPhotos = (props.groups ?? []).flatMap((group) => group.items);
            const photo = allPhotos.find((p) => p.uuid === highlightUuid);
            if (photo) {
                setPreviewPhoto(photo);
                // Xóa parameter khỏi URL
                urlParams.delete('highlight');
                const newUrl = window.location.pathname + (urlParams.toString() ? '?' + urlParams.toString() : '');
                window.history.replaceState({}, '', newUrl);
            }
        }
    }, [props.groups, props.pagination, filters.query]);

    useEffect(() => {
        setViewMode(filters.view ?? 'grid');
    }, [filters.view]);

    useEffect(() => {
        setSearch(filters.query ?? '');
    }, [filters.query]);

    const navigate = useCallback(
        (overrides: Record<string, unknown>) => {
            router.get(
                route('photos.index'),
                {
                    q: filters.query ?? undefined,
                    filter: filters.quickFilter ?? undefined,
                    sort: filters.sort ?? undefined,
                    view: filters.view ?? undefined,
                    ...overrides,
                },
                { preserveState: false, replace: true, preserveScroll: false },
            );
        },
        [filters],
    );

    const activeFilter = filters.quickFilter ?? null;
    const sort = filters.sort ?? 'newest';

    const hasPhotos = groups.some((group) => group.items.length > 0);

    const loadMorePhotos = useCallback(() => {
        if (isLoadingMore || !nextCursor || !hasMore) {
            return;
        }

        setIsLoadingMore(true);

        router.get(
            route('photos.index'),
            {
                q: filters.query ?? undefined,
                filter: filters.quickFilter ?? undefined,
                sort: filters.sort ?? undefined,
                view: filters.view ?? undefined,
                cursor: nextCursor,
                per_page: 50,
            },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['groups', 'pagination'],
                onSuccess: (page) => {
                    const newGroups = (page.props as unknown as PhotosIndexProps).groups ?? [];
                    const pagination = (page.props as unknown as PhotosIndexProps).pagination;

                    // Merge new groups with existing groups
                    setGroups((prevGroups) => {
                        const merged = [...prevGroups];
                        newGroups.forEach((newGroup) => {
                            const existingIndex = merged.findIndex((g) => g.date === newGroup.date);
                            if (existingIndex >= 0) {
                                // Merge items if same date
                                merged[existingIndex] = {
                                    ...merged[existingIndex],
                                    items: [...merged[existingIndex].items, ...newGroup.items],
                                };
                            } else {
                                // Add new group
                                merged.push(newGroup);
                            }
                        });
                        return merged;
                    });

                    setHasMore(pagination?.hasMore ?? false);
                    setNextCursor(pagination?.nextCursor ?? null);
                },
                onFinish: () => {
                    setIsLoadingMore(false);
                },
            },
        );
    }, [isLoadingMore, nextCursor, hasMore, filters]);

    // Infinite scroll: Load more when scroll to bottom
    useEffect(() => {
        if (!hasMore || isLoadingMore || !loadMoreRef.current) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !isLoadingMore && nextCursor) {
                    loadMorePhotos();
                }
            },
            { threshold: 0.1 },
        );

        observer.observe(loadMoreRef.current);

        return () => {
            observer.disconnect();
        };
    }, [hasMore, isLoadingMore, nextCursor, loadMorePhotos]);

    const smartCollections =
        props.smartCollections.length > 0
            ? props.smartCollections
            : buildDefaultSmartCollections();

    const stats = props.stats ?? buildStatsFromGroups(groups);

    const flash = (props.flash ?? {}) as { success?: string; error?: string };


    const handleFilterChange = useCallback(
        (key: string | null) => {
            const next = activeFilter === key ? null : key;
            navigate({ filter: next ?? undefined });
        },
        [activeFilter, navigate],
    );

    const handleViewChange = useCallback(
        (value: string) => {
            const next = (value as 'grid' | 'compact') ?? 'grid';
            setViewMode(next);
            navigate({ view: next });
        },
        [navigate],
    );

    const handleToggleFavorite = useCallback((photo: PhotoItem) => {
        router.post(route('photos.favorite', photo.id), {}, {
            preserveScroll: true,
            preserveState: true,
            onFinish: () => {
                setPreviewPhoto((current) => (current?.id === photo.id ? null : current));
            },
        });
    }, [router]);

    const handleDelete = useCallback((photo: PhotoItem) => {
        router.delete(route('photos.destroy', photo.id), {
            preserveScroll: true,
            preserveState: true,
            onFinish: () => {
                setPreviewPhoto((current) => (current?.id === photo.id ? null : current));
            },
        });
    }, [router]);

    return (
        <AuthenticatedLayout
            title="Thư viện ảnh"
            actions={
                <Button asChild variant="outline" className="hidden gap-2 md:flex">
                    <Link href={route('uploads.create')}>
                        <UploadCloud className="h-4 w-4" />
                        Tải nhanh
                    </Link>
                </Button>
            }
        >
            <Head title="Thư viện ảnh" />

            <div className="space-y-4">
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

            <div className="space-y-10 mt-6">
                <section className="grid gap-4 md:grid-cols-4">
                    <StatsCard
                        title="Tổng ảnh & video"
                        value={stats.total.toLocaleString('vi-VN')}
                        description="Tổng số media đã lưu trữ"
                    />
                    <StatsCard
                        title="Album thông minh"
                        value={smartCollections.length.toString()}
                        description="Số album tự động đề xuất"
                    />
                    <StatsCard
                        title="Ảnh yêu thích"
                        value={stats.favorites.toString()}
                        description="Ảnh được gắn sao"
                    />
                    <StatsCard
                        title="Tháng này"
                        value={stats.thisMonth.toString()}
                        description="Tệp được tải lên trong 30 ngày"
                    />
                </section>

                <section className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Album thông minh</h2>
                        <Button variant="ghost" size="sm">
                            Quản lý album
                        </Button>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                        {smartCollections.map((collection) => (
                            <Card
                                key={collection.key}
                                className="relative overflow-hidden border border-muted bg-gradient-to-br from-background via-background to-background/80"
                            >
                                <div
                                    className="absolute inset-0 opacity-20 mix-blend-multiply"
                                    style={{
                                        backgroundImage: `linear-gradient(135deg, ${collection.accentColor}, transparent)`,
                                    }}
                                />
                                <CardHeader className="relative z-10 space-y-1 pb-3">
                                    <CardTitle className="flex items-center justify-between text-base">
                                        {collection.name}
                                        <Badge
                                            variant="secondary"
                                            className="bg-background/60 text-xs"
                                        >
                                            {collection.count}
                                        </Badge>
                                    </CardTitle>
                                    <CardDescription className="line-clamp-2 text-xs">
                                        {collection.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="relative z-10 flex items-center justify-between">
                                    <Button asChild size="sm" variant="ghost" className="gap-1">
                                        <Link href={collection.href}>
                                            Khám phá
                                            <Sparkles className="h-3.5 w-3.5 text-primary" />
                                        </Link>
                                    </Button>
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/80">
                                        {renderCollectionIcon(collection.icon)}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                <section className="space-y-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-1 flex-wrap items-center gap-3">
                            <SearchInput
                                value={search}
                                onChange={setSearch}
                                onSubmit={(searchValue) => {
                                    const query = searchValue?.trim() || '';
                                    router.get(
                                        route('photos.index'),
                                        {
                                            q: query || undefined,
                                            filter: filters.quickFilter ?? undefined,
                                            sort: filters.sort ?? undefined,
                                            view: filters.view ?? undefined,
                                        },
                                        { preserveState: false, replace: true, preserveScroll: false },
                                    );
                                }}
                                onSuggestionClick={(suggestion) => {
                                    if (suggestion.type === 'photo' && suggestion.uuid) {
                                        // Search với query để tìm ảnh
                                        router.get(
                                            route('photos.index'),
                                            {
                                                q: suggestion.text || undefined,
                                                filter: filters.quickFilter ?? undefined,
                                                sort: filters.sort ?? undefined,
                                                view: filters.view ?? undefined,
                                                highlight: suggestion.uuid,
                                            },
                                            {
                                                preserveState: false,
                                                replace: true,
                                                preserveScroll: false,
                                            },
                                        );
                                    } else {
                                        // Với album hoặc friend, chỉ search
                                        setSearch(suggestion.text);
                                        router.get(
                                            route('photos.index'),
                                            {
                                                q: suggestion.text || undefined,
                                                filter: filters.quickFilter ?? undefined,
                                                sort: filters.sort ?? undefined,
                                                view: filters.view ?? undefined,
                                            },
                                            { preserveState: false, replace: true, preserveScroll: false },
                                        );
                                    }
                                }}
                                onClear={() => {
                                    router.get(
                                        route('photos.index'),
                                        {
                                            q: undefined,
                                            filter: filters.quickFilter ?? undefined,
                                            sort: filters.sort ?? undefined,
                                            view: filters.view ?? undefined,
                                        },
                                        { preserveState: false, replace: true, preserveScroll: false },
                                    );
                                }}
                                placeholder="Tìm kiếm theo tên ảnh, địa điểm, nội dung..."
                                suggestionsUrl={route('photos.suggestions')}
                                searchRoute={route('photos.index')}
                                searchParams={{
                                    filter: filters.quickFilter ?? undefined,
                                    sort: filters.sort ?? undefined,
                                    view: filters.view ?? undefined,
                                }}
                                className="w-full max-w-sm"
                            />
                            <Tabs
                                value={viewMode}
                                onValueChange={handleViewChange}
                                className="rounded-full bg-muted p-1"
                            >
                                <TabsList className="bg-transparent p-0">
                                    <TabsTrigger
                                        value="grid"
                                        className="rounded-full px-4 py-1 data-[state=active]:bg-background"
                                    >
                                        <LayoutGrid className="mr-2 h-4 w-4" />
                                        Lưới
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="compact"
                                        className="rounded-full px-4 py-1 data-[state=active]:bg-background"
                                    >
                                        <LayoutList className="mr-2 h-4 w-4" />
                                        Danh sách
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" className="gap-2 rounded-full">
                                <Calendar className="h-4 w-4" />
                                Phạm vi thời gian
                                <ChevronDown className="h-3 w-3" />
                            </Button>
                            <Button variant="outline" size="sm" className="gap-2 rounded-full">
                                Bộ lọc
                                <ChevronDown className="h-3 w-3" />
                            </Button>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {smartCollections.map((collection) => (
                            <QuickFilterChip
                                key={collection.key}
                                label={`${collection.name}${collection.count ? ` (${collection.count})` : ''}`}
                                icon={renderCollectionIcon(collection.icon)}
                                active={activeFilter === collection.key}
                                onClick={() => handleFilterChange(collection.key)}
                            />
                        ))}
                    </div>
                </section>

                <section className="space-y-10">
                    {!hasPhotos ? (
                        <Card className="border border-dashed border-primary/40 bg-background/50">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    {filters.query ? 'Không tìm thấy ảnh nào' : 'Chưa có ảnh nào'}
                                </CardTitle>
                                <CardDescription>
                                    {filters.query
                                        ? 'Thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc để xem tất cả ảnh.'
                                        : 'Bắt đầu tải lên những khoảnh khắc đầu tiên của bạn để xem chúng xuất hiện tại đây.'}
                                </CardDescription>
                            </CardHeader>
                            {!filters.query && (
                                <CardContent className="flex flex-col items-start gap-3">
                                    <Button asChild className="gap-2">
                                        <Link href={route('uploads.create')}>
                                            <UploadCloud className="h-4 w-4" />
                                            Tải ảnh ngay
                                        </Link>
                                    </Button>
                                </CardContent>
                            )}
                        </Card>
                    ) : (
                        groups.map((group) => (
                            <div key={group.date} className="space-y-4">
                                <div className="sticky top-20 z-10 flex items-center justify-between bg-background/80 py-2 backdrop-blur">
                                    <div>
                                        <h3 className="text-lg font-semibold">{group.formattedDate}</h3>
                                        {group.location && (
                                            <p className="text-xs text-muted-foreground">
                                                {group.location}
                                            </p>
                                        )}
                                    </div>
                                    <Button variant="ghost" size="sm" className="gap-1 text-xs">
                                        Tạo album
                                        <ChevronDown className="h-3 w-3" />
                                    </Button>
                                </div>
                                <div
                                    className={cn(
                                        'grid gap-4',
                                        viewMode === 'grid'
                                            ? 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
                                            : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
                                    )}
                                >
                                    {group.items.map((item) => (
                                        <PhotoCard
                                            key={item.uuid}
                                            photo={item}
                                            onClick={(photo) => setPreviewPhoto(photo)}
                                            onToggleFavorite={handleToggleFavorite}
                                            onDelete={handleDelete}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))
                    )}

                    {/* Infinite scroll trigger */}
                    {hasMore && (
                        <div ref={loadMoreRef} className="flex justify-center py-8">
                            {isLoadingMore ? (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                    Đang tải thêm...
                                </div>
                            ) : (
                                <div className="h-4" />
                            )}
                        </div>
                    )}
                </section>
            </div>

            <PhotoPreviewDialog
                photo={previewPhoto}
                onOpenChange={(open) => {
                    if (!open) setPreviewPhoto(null);
                }}
                onToggleFavorite={handleToggleFavorite}
                onDelete={handleDelete}
            />
        </AuthenticatedLayout>
    );
}

function StatsCard({
    title,
    value,
    description,
}: {
    title: string;
    value: string;
    description: string;
}) {
    return (
        <Card className="border border-muted bg-card/60 backdrop-blur">
            <CardHeader className="pb-2">
                <CardDescription className="text-xs uppercase tracking-wide">
                    {title}
                </CardDescription>
                <CardTitle className="text-2xl font-semibold">{value}</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-xs text-muted-foreground">{description}</p>
            </CardContent>
        </Card>
    );
}

function QuickFilterChip({
    label,
    icon,
    active = false,
    onClick,
}: {
    label: string;
    icon: React.ReactNode;
    active?: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition',
                active
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-dashed border-muted-foreground/40 bg-muted hover:border-primary/60 hover:text-primary',
            )}
        >
            {icon}
            {label}
        </button>
    );
}

function PhotoPreviewDialog({
    photo,
    onOpenChange,
    onToggleFavorite,
    onDelete,
}: {
    photo: PhotoItem | null;
    onOpenChange: (open: boolean) => void;
    onToggleFavorite?: (photo: PhotoItem) => void;
    onDelete?: (photo: PhotoItem) => void;
}) {
    if (!photo) {
        return null;
    }

    return (
        <Dialog open={true} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden border-0 bg-background/95 p-0 text-foreground rounded-xl">
                <DialogHeader className="sr-only">
                    <DialogTitle>{photo.title ?? 'Xem ảnh'}</DialogTitle>
                    <DialogDescription>
                        {photo.capturedAt
                            ? `Chụp ${formatVietnameseDate(photo.capturedAt)}`
                            : photo.createdAt
                              ? `Tải lên ${formatVietnameseDate(photo.createdAt)}`
                              : 'Xem chi tiết ảnh'}
                        {photo.location && ` tại ${photo.location}`}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid h-full grid-cols-1 md:grid-cols-[2fr,1fr]  ">
                        <div className="relative flex items-center justify-center ">
                            {photo.originalUrl ?  (
                                <img
                                    src={photo.originalUrl}
                                    alt={photo.title ?? 'Ảnh'}
                                    className="max-h-full max-w-full object-contain"
                                />
                            ) : photo.thumbnailUrl ? (
                                <img
                                    src={photo.thumbnailUrl}
                                    alt={photo.title ?? 'Ảnh'}
                                    className="max-h-full max-w-full object-contain"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-muted">
                                    <LayoutGrid className="h-12 w-12 text-muted-foreground" />
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col gap-6 overflow-y-auto border-l border-border bg-background p-6">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    {photo.title ?? 'Ảnh chưa có tiêu đề'}
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Chụp {photo.capturedAt ? formatVietnameseDate(photo.capturedAt) : formatVietnameseDate(photo.createdAt)}
                                </p>
                            </div>

                            <div className="space-y-4 text-sm">
                                <div className="rounded-lg border border-dashed border-border p-4">
                                    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                        Thông tin ảnh
                                    </h3>
                                    <Separator className="my-3" />
                                    <ul className="space-y-2 text-xs text-muted-foreground">
                                        <li>
                                            Kích thước: {photo.width ?? '—'} x {photo.height ?? '—'} px
                                        </li>
                                        <li>
                                            Định dạng: {photo.mediaType.toUpperCase()}
                                        </li>
                                        {photo.location && (
                                            <li>Địa điểm: {photo.location}</li>
                                        )}
                                    </ul>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {photo.originalUrl && (
                                        <Button size="sm" variant="outline" asChild>
                                            <a
                                                href={photo.originalUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Xem bản gốc
                                            </a>
                                        </Button>
                                    )}
                                    <Button
                                        size="sm"
                                        variant={photo.isFavorite ? 'default' : 'outline'}
                                        onClick={() => onToggleFavorite?.(photo)}
                                    >
                                        {photo.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => onDelete?.(photo)}
                                    >
                                        Xoá ảnh
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
            </DialogContent>
        </Dialog>
    );
}

function renderCollectionIcon(key: string) {
    switch (key) {
        case 'faces':
            return <UsersIcon className="h-5 w-5 text-primary" />;
        case 'places':
            return <MapPin className="h-5 w-5 text-primary" />;
        case 'favorites':
            return <Sparkles className="h-5 w-5 text-primary" />;
        case 'recent':
            return <Timer className="h-5 w-5 text-primary" />;
        case 'videos':
            return <Video className="h-5 w-5 text-primary" />;
        default:
            return <Sparkles className="h-5 w-5 text-primary" />;
    }
}

function buildDefaultSmartCollections(): SmartCollection[] {
    return [
        {
            key: 'favorites',
            name: 'Ảnh yêu thích',
            description: 'Tất cả ảnh được bạn đánh dấu yêu thích.',
            count: 0,
            href: route('photos.index', { filter: 'favorites' }),
            accentColor: 'rgba(236,72,153,0.6)',
            icon: 'favorites',
        },
        {
            key: 'recent',
            name: 'Hoạt động gần đây',
            description: 'Ảnh vừa được tải lên hoặc chỉnh sửa trong 30 ngày.',
            count: 0,
            href: route('photos.index', { filter: 'recent' }),
            accentColor: 'rgba(59,130,246,0.6)',
            icon: 'recent',
        },
        {
            key: 'videos',
            name: 'Video & GIF',
            description: 'Toàn bộ video và GIF trong thư viện.',
            count: 0,
            href: route('photos.index', { filter: 'videos' }),
            accentColor: 'rgba(16,185,129,0.6)',
            icon: 'videos',
        },
        {
            key: 'places',
            name: 'Địa điểm nổi bật',
            description: 'Các địa điểm có trong metadata ảnh.',
            count: 0,
            href: route('photos.index', { filter: 'places' }),
            accentColor: 'rgba(249,115,22,0.6)',
            icon: 'places',
        },
    ];
}

function buildStatsFromGroups(groups: PhotoGroupPayload[]): PhotoStats {
    const totals = groups.reduce(
        (acc, group) => {
            group.items.forEach((item) => {
                acc.total += 1;
                if (item.isFavorite) acc.favorites += 1;
                if (item.mediaType !== 'photo') acc.videos += 1;
                if (item.createdAt && isInCurrentMonth(item.createdAt)) {
                    acc.thisMonth += 1;
                }
            });
            return acc;
        },
        { total: 0, favorites: 0, videos: 0, thisMonth: 0 },
    );

    return totals;
}

function isInCurrentMonth(isoDate: string) {
    const date = new Date(isoDate);
    const now = new Date();
    return (
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth()
    );
}

function UsersIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    );
}

function formatVietnameseDate(isoDate: string) {
    return new Date(isoDate).toLocaleString('vi-VN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

