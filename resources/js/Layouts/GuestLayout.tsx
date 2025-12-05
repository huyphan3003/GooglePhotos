import ApplicationLogo from '@/Components/ApplicationLogo';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

type GuestLayoutProps = PropsWithChildren<{
    title?: string;
    description?: string;
    className?: string;
}>;

export default function GuestLayout({
    children,
    title,
    description,
    className,
}: GuestLayoutProps) {
    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/20">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.12),_transparent_45%),_radial-gradient(circle_at_bottom,_rgba(56,189,248,0.2),_transparent_35%)]" />
            <div className="absolute inset-0 opacity-30 mix-blend-overlay">
                <div className="mx-auto h-full max-w-5xl bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            </div>
            <div className="relative z-10 flex w-full max-w-6xl flex-col gap-10 px-4 py-12 md:flex-row md:items-center md:justify-between md:px-10">
                <div className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 text-center md:text-left">
                    <Link href="/" className="mx-auto md:mx-0">
                        <ApplicationLogo className="h-12 w-12 text-primary drop-shadow-lg" />
                    </Link>
                    <div className="space-y-4">
                        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                            {title ?? 'Chào mừng tới Google Photos Clone'}
                        </h1>
                        <p className="text-sm text-muted-foreground sm:text-base">
                            {description ??
                                'Quản lý, tìm kiếm và chia sẻ khoảnh khắc của bạn với giao diện hiện đại, dễ sử dụng.'}
                        </p>
                    </div>
                    <div className="hidden space-y-3 text-left text-xs text-muted-foreground md:block">
                        <p className="font-semibold uppercase tracking-wide text-primary">
                            Tính năng nổi bật
                        </p>
                        <ul className="grid grid-cols-2 gap-2">
                            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
                                Tải ảnh/video nhanh chóng
                            </li>
                            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
                                Album tự động theo metadata
                            </li>
                            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
                                Chia sẻ bảo mật với bạn bè
                            </li>
                            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
                                Tìm kiếm thông minh
                            </li>
                        </ul>
                    </div>
                </div>
                <div
                    className={cn(
                        'relative mx-auto w-full max-w-md rounded-3xl border border-border bg-background/90 p-8 shadow-xl backdrop-blur',
                        className,
                    )}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}
