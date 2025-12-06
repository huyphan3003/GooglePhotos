import { useMemo } from 'react';
import { CheckCircle2, ExternalLink, Heart, HeartOff, Share2, Trash2, Undo2, Video } from 'lucide-react';

import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';

export interface PhotoItem {
    id: number;
    uuid: string;
    title?: string | null;
    description?: string | null;
    capturedAt?: string | null;
    createdAt: string;
    thumbnailUrl?: string | null;
    optimizedUrl?: string | null;
    originalUrl?: string;
    location?: string | null;
    mediaType: 'photo' | 'video' | 'gif';
    durationSeconds?: number | null;
    isFavorite: boolean;
    isShared?: boolean;
    sharedWithCount?: number;
    tags?: string[];
    dominantColor?: string | null;
    width?: number | null;
    height?: number | null;
}

interface PhotoCardProps {
    photo: PhotoItem;
    selected?: boolean;
    onClick?: (photo: PhotoItem) => void;
    onToggleSelect?: (photo: PhotoItem) => void;
    onToggleFavorite?: (photo: PhotoItem) => void;
    onDelete?: (photo: PhotoItem) => void;
    onRestore?: (photo: PhotoItem) => void;
    onForceDelete?: (photo: PhotoItem) => void;
    variant?: 'library' | 'trash';
}

export function PhotoCard({
    photo,
    selected,
    onClick,
    onToggleSelect,
    onToggleFavorite,
    onDelete,
    onRestore,
    onForceDelete,
    variant = 'library',
}: PhotoCardProps) {
    const aspectRatio = useMemo(() => {
        if (photo.width && photo.height) {
            return photo.width / photo.height;
        }
        return 1;
    }, [photo.width, photo.height]);

    const hasLocation = Boolean(photo.location);

    // Determine which image URL to use (thumbnail > optimized > original)
    const imageUrl = useMemo(() => {
        return  photo.originalUrl ;
    }, [ photo.originalUrl]);

    const actionButtons = variant === 'trash'
        ? [
              {
                  key: 'restore',
                  icon: <Undo2 className="h-4 w-4" />,
                  label: 'Khôi phục',
                  handler: onRestore,
                  tone: 'default' as const,
              },
              {
                  key: 'force-delete',
                  icon: <Trash2 className="h-4 w-4" />,
                  label: 'Xoá vĩnh viễn',
                  handler: onForceDelete,
                  tone: 'destructive' as const,
              },
          ]
        : [
              {
                  key: 'favorite',
                  icon: photo.isFavorite ? (
                      <Heart className="h-4 w-4 fill-primary text-primary" />
                  ) : (
                      <HeartOff className="h-4 w-4" />
                  ),
                  label: photo.isFavorite ? 'Bỏ yêu thích' : 'Yêu thích',
                  handler: onToggleFavorite,
                  tone: 'default' as const,
              },
              {
                  key: 'delete',
                  icon: <Trash2 className="h-4 w-4" />,
                  label: 'Xoá',
                  handler: onDelete,
                  tone: 'destructive' as const,
              },
          ];

    return (
        <div
            className={cn(
                'group relative overflow-hidden rounded-xl border border-border bg-card shadow-sm transition hover:shadow-lg',
                selected && 'ring-2 ring-primary ring-offset-2',
            )}
        >
            {onToggleSelect && (
                <button
                    type="button"
                    className="absolute left-3 top-3 z-20 rounded-full bg-background/90 p-1 opacity-0 transition group-hover:opacity-100"
                    onClick={(event) => {
                        event.stopPropagation();
                        onToggleSelect?.(photo);
                    }}
                >
                    <CheckCircle2
                        className={cn(
                            'h-5 w-5',
                            selected ? 'text-primary' : 'text-muted-foreground',
                        )}
                        fill={selected ? 'currentColor' : 'transparent'}
                    />
                </button>
            )}
            <div
                className="relative cursor-zoom-in"
                onClick={() => onClick?.(photo)}
                style={{ aspectRatio }}
            >
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={photo.title ?? 'Ảnh'}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                        loading="lazy"
                    />
                ) : (
                    <div
                        className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted/60 text-muted-foreground"
                            style={photo.dominantColor
                                ? {
                                    background: `linear-gradient(135deg, ${photo.dominantColor}, rgba(255,255,255,0.7))`,
                                }
                                : undefined
                        }
                    >
                        <ImagesIcon className="h-10 w-10 opacity-70" />
                    </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/20 opacity-0 transition group-hover:opacity-100" />
                {photo.mediaType !== 'photo' && (
                    <Badge
                        variant="secondary"
                        className="absolute bottom-3 left-3 z-20 flex items-center gap-1 bg-background/90"
                    >
                        <Video className="h-3.5 w-3.5" />
                        {photo.mediaType === 'gif' ? 'GIF' : formatDuration(photo.durationSeconds)}
                    </Badge>
                )}
                {photo.isFavorite && variant === 'library' && (
                    <Badge
                        variant="secondary"
                        className="absolute bottom-3 right-3 z-20 flex items-center gap-1 bg-background/90"
                    >
                        <Heart className="h-3.5 w-3.5 fill-primary text-primary" />
                        Yêu thích
                    </Badge>
                )}
            </div>
            <div className="flex flex-col gap-2 p-3">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="line-clamp-1 text-sm font-semibold">
                            {photo.title ?? 'Ảnh không tiêu đề'}
                        </p>
                        <p className="line-clamp-1 text-xs text-muted-foreground">
                            {photo.capturedAt
                                ? formatDateTime(photo.capturedAt)
                                : formatDateTime(photo.createdAt)}
                            {hasLocation && ` • ${photo.location}`}
                        </p>
                    </div>
                    <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                        {actionButtons.map(({ key, icon, handler, tone, label }) => (
                            <Button
                                key={key}
                                variant="ghost"
                                size="icon"
                                className={cn('h-8 w-8', tone === 'destructive' && 'text-destructive')}
                                onClick={(event) => {
                                    event.stopPropagation();
                                    handler?.(photo);
                                }}
                            >
                                <span className="sr-only">{label}</span>
                                {icon}
                            </Button>
                        ))}
                    </div>
                </div>
                {photo.tags && photo.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                        {photo.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                                #{tag}
                            </Badge>
                        ))}
                        {photo.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                                +{photo.tags.length - 3}
                            </Badge>
                        )}
                    </div>
                )}
                {photo.isShared && variant === 'library' && (
                    <div className="flex items-center gap-2 rounded-lg border border-dashed border-primary/30 bg-primary/5 px-3 py-2 text-xs text-muted-foreground transition group-hover:border-primary/60">
                        <ExternalLink className="h-3.5 w-3.5 text-primary" />
                        <span>
                            Đã chia sẻ{' '}
                            {photo.sharedWithCount
                                ? `cho ${photo.sharedWithCount} người`
                                : 'qua liên kết'}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

function formatDateTime(input: string) {
    const date = new Date(input);
    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function formatDuration(durationSeconds?: number | null) {
    if (!durationSeconds) {
        return 'Video';
    }
    const minutes = Math.floor(durationSeconds / 60);
    const seconds = durationSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function ImagesIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
        >
            <rect width="18" height="14" x="3" y="5" rx="2" />
            <circle cx="8.5" cy="10.5" r="1.5" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L9 18" />
        </svg>
    );
}

