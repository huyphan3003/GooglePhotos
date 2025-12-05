import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    FileType,
    Loader2,
    Upload,
    VideoIcon,
    X,
} from 'lucide-react';

import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Separator } from '@/Components/ui/separator';
import { Switch } from '@/Components/ui/switch';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { cn } from '@/lib/utils';

interface PendingFile {
    id: string;
    file: File;
    name: string;
    size: number;
    type: string;
    previewUrl?: string;
    progress: number;
    status: 'pending' | 'uploading' | 'success' | 'error';
}

export default function UploadsCreatePage() {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [files, setFiles] = useState<PendingFile[]>([]);
    const [autoOptimize, setAutoOptimize] = useState(true);
    const [autoAlbum, setAutoAlbum] = useState(true);
    const [isDragging, setIsDragging] = useState(false);

    const form = useForm<{ files: File[] }>({ files: [] });

    const totalSize = useMemo(
        () => files.reduce((acc, item) => acc + item.size, 0),
        [files],
    );

    const addFiles = useCallback((selected: FileList | File[]) => {
        const incoming = Array.from(selected);
        if (!incoming.length) return;

        setFiles((current) => {
            const existingIds = new Set(current.map((item) => item.id));
            const next = incoming
                .filter((file) => file.size > 0)
                .map((file) => {
                    const id = `${file.name}-${file.lastModified}-${file.size}`;
                    return {
                        id,
                        file,
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        previewUrl: file.type.startsWith('image/')
                            ? URL.createObjectURL(file)
                            : undefined,
                        progress: 0,
                        status: 'pending' as const,
                    } satisfies PendingFile;
                })
                .filter((item) => !existingIds.has(item.id));

            return next.length ? [...current, ...next] : current;
        });
    }, []);

    const handleSelect = useCallback(
        (selected: FileList | null) => {
            if (!selected) return;
            addFiles(selected);
            if (inputRef.current) {
                inputRef.current.value = '';
            }
        },
        [addFiles],
    );

    const handleRemove = useCallback((id: string) => {
        setFiles((current) => {
            const target = current.find((item) => item.id === id);
            if (target?.previewUrl) {
                URL.revokeObjectURL(target.previewUrl);
            }
            return current.filter((item) => item.id !== id);
        });
    }, []);

        const startUpload = () => {
        if (!files.length || form.processing) {
            return;
        }

            form.clearErrors();

            const payload = new FormData();
            files.forEach((item) => {
                payload.append('files[]', item.file);
            });

            form.transform(() => payload);

            form.post(route('photos.store'), {
                forceFormData: true,
                preserveScroll: true,
                onProgress: (event) => {
                    if (!event || !event.total) {
                        return;
                    }
                    const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
                    setFiles((current) =>
                        current.map((item) => ({
                            ...item,
                            progress: Math.max(item.progress, percent),
                        })),
                    );
                },
                onBefore: () => {
                    setFiles((current) =>
                        current.map((item) => ({
                            ...item,
                            status: 'uploading',
                            progress: 5,
                        })),
                    );
                },
                onError: () => {
                    setFiles((current) =>
                        current.map((item) => ({
                            ...item,
                            status: 'error',
                            progress: 0,
                        })),
                    );
                },
                onSuccess: () => {
                    setFiles((current) =>
                        current.map((item) => ({
                            ...item,
                            status: 'success',
                            progress: 100,
                        })),
                    );
                    setTimeout(() => setFiles([]), 600);
                },
                onFinish: () => {
                    form.reset();
                    form.transform((data) => data);
                },
            });
    };

    useEffect(() => {
        const handlePaste = (event: ClipboardEvent) => {
            if (event.clipboardData?.files?.length) {
                addFiles(event.clipboardData.files);
            }
        };

        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, [addFiles]);

    useEffect(() => {
        return () => {
            files.forEach((item) => {
                if (item.previewUrl) {
                    URL.revokeObjectURL(item.previewUrl);
                }
            });
        };
    }, [files]);

    useEffect(() => {
        if (files.length > 0 && form.errors.files) {
            form.clearErrors('files');
        }
    }, [files.length, form.errors, form]);

    const dropHandlers = {
        onDragOver: (event: DragEvent<HTMLDivElement>) => {
            event.preventDefault();
            setIsDragging(true);
        },
        onDragLeave: (event: DragEvent<HTMLDivElement>) => {
            event.preventDefault();
            setIsDragging(false);
        },
        onDrop: (event: DragEvent<HTMLDivElement>) => {
            event.preventDefault();
            setIsDragging(false);
            if (event.dataTransfer?.files?.length) {
                addFiles(event.dataTransfer.files);
            }
        },
    };

    return (
        <AuthenticatedLayout title="Tải ảnh & video">
            <Head title="Tải lên" />

            <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
                <Card className="border border-muted/80">
                    <CardHeader>
                        <CardTitle>Kéo thả file vào đây</CardTitle>
                        <CardDescription>
                            Hỗ trợ kéo-thả, chọn file hoặc dán trực tiếp từ clipboard. Định dạng hỗ trợ: JPG, PNG, WebP, GIF, MP4, MOV.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div
                            className={cn(
                                'flex min-h-[220px] cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-muted-foreground/60 bg-muted/70 text-muted-foreground transition hover:border-primary/70 hover:bg-primary/5',
                                isDragging && 'border-primary bg-primary/10 text-primary',
                            )}
                            onClick={() => inputRef.current?.click()}
                            {...dropHandlers}
                        >
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-background shadow">
                                <Upload className="h-8 w-8 text-primary" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-medium text-foreground">
                                    Kéo thả ảnh hoặc video vào đây
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    hoặc bấm để chọn file thủ công
                                </p>
                            </div>
                            <Input
                                ref={inputRef}
                                type="file"
                                className="hidden"
                                multiple
                                accept="image/*,video/*"
                                onChange={(event) => handleSelect(event.target.files)}
                            />
                            <div className="flex items-center gap-4 text-[10px] uppercase tracking-wide text-muted-foreground">
                                <span className="flex items-center gap-1">
                                    <FileType className="h-3 w-3" />
                                    Ảnh
                                </span>
                                <span className="flex items-center gap-1">
                                    <VideoIcon className="h-3 w-3" />
                                    Video
                                </span>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3">
                                <div>
                                    <p className="text-sm font-medium">Tối ưu ảnh tự động</p>
                                    <p className="text-xs text-muted-foreground">
                                        Nén tập tin và tạo thumbnail trong nền.
                                    </p>
                                </div>
                                <Switch
                                    checked={autoOptimize}
                                    onCheckedChange={setAutoOptimize}
                                    disabled
                                />
                            </div>
                            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3">
                                <div>
                                    <p className="text-sm font-medium">Tự động nhóm vào album</p>
                                    <p className="text-xs text-muted-foreground">
                                        Phát hiện chủ đề dựa trên khuôn mặt và địa điểm (đang phát triển).
                                    </p>
                                </div>
                                <Switch checked={autoAlbum} onCheckedChange={setAutoAlbum} disabled />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border border-muted/80">
                    <CardHeader>
                        <CardTitle>Hàng đợi tải lên</CardTitle>
                        <CardDescription>
                            {files.length > 0
                                ? `${files.length} tệp (${formatBytes(totalSize)})` 
                                : 'Chưa có tệp nào. Chọn ảnh để bắt đầu.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {files.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-muted-foreground/40 bg-muted/40 px-4 py-8 text-center text-xs text-muted-foreground">
                                Khi bạn chọn file, chúng sẽ xuất hiện trong hàng đợi để kiểm tra lại trước khi tải lên.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {files.map((file) => (
                                    <div
                                        key={file.id}
                                        className={cn(
                                            'flex items-center gap-3 rounded-lg border border-border bg-muted/20 p-3 transition',
                                            file.status === 'error' && 'border-destructive/60 bg-destructive/10',
                                            file.status === 'success' && 'border-emerald-300 bg-emerald-50/80',
                                            file.status === 'uploading' && 'border-primary/40 bg-primary/10',
                                        )}
                                    >
                                        <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-muted">
                                            {file.previewUrl ? (
                                                <img
                                                    src={file.previewUrl}
                                                    alt={file.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                                                    {file.type.startsWith('video') ? 'Video' : 'File'}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="line-clamp-1 text-xs font-medium text-foreground">
                                                {file.name}
                                            </p>
                                            <p className="text-[10px] text-muted-foreground">
                                                {formatBytes(file.size)} • {file.type || 'Không rõ định dạng'}
                                            </p>
                                            <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
                                                <span
                                                    className={cn(
                                                        'block h-1.5 rounded-full bg-primary transition-all',
                                                        file.status === 'error' && 'bg-destructive',
                                                    )}
                                                    style={{ width: `${file.progress}%` }}
                                                />
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => handleRemove(file.id)}
                                        >
                                            <span className="sr-only">Xoá</span>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {!!form.errors.files && (
                            <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                                {form.errors.files}
                            </div>
                        )}

                        {files.length > 0 && (
                            <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4 text-xs">
                                <div className="flex items-center gap-2 font-medium text-muted-foreground">
                                    <Loader2 className={cn('h-4 w-4 text-primary', form.processing && 'animate-spin')} />
                                    {form.processing ? 'Đang tải lên...' : 'Sẵn sàng tải lên'}
                                </div>
                                <div className="grid gap-2">
                                    <div>
                                        <Label className="text-[10px] uppercase tracking-wide text-muted-foreground">
                                            Chất lượng
                                        </Label>
                                        <p>Giữ nguyên bản gốc, tự động tối ưu bản sao lưu trữ.</p>
                                    </div>
                                    <div>
                                        <Label className="text-[10px] uppercase tracking-wide text-muted-foreground">
                                            Chế độ chia sẻ
                                        </Label>
                                        <p>Mặc định riêng tư. Bạn có thể bật chia sẻ sau.</p>
                                    </div>
                                </div>
                                <Button
                                    className="w-full gap-2"
                                    onClick={startUpload}
                                    disabled={!files.length || form.processing}
                                >
                                    <Upload className="h-4 w-4" />
                                    Bắt đầu tải lên
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

function formatBytes(bytes: number) {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / Math.pow(1024, exponent);
    return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

