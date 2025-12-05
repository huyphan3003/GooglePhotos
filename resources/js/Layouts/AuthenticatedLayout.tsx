import ApplicationLogo from '@/Components/ApplicationLogo';
import { SearchInput } from '@/Components/SearchInput';
import { ModeToggle } from '@/Components/ModeToggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { ScrollArea } from '@/Components/ui/scroll-area';
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from '@/Components/ui/sheet';
import { Separator } from '@/Components/ui/separator';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Album,
    Bell,
    Cloud,
    Images,
    LogOut,
    Menu,
    Settings,
    Share2,
    Star,
    Trash2,
    UploadCloud,
    UsersRound,
} from 'lucide-react';
import { PropsWithChildren, ReactNode, useMemo, useState } from 'react';

type LayoutProps = PropsWithChildren<{
    header?: ReactNode;
    title?: string;
    actions?: ReactNode;
}>;

interface NavItem {
    label: string;
    href: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    badge?: string;
    isActive: boolean;
}

export default function AuthenticatedLayout({
    children,
    header,
    title,
    actions,
}: LayoutProps) {
    const { auth, meta, unreadNotifications: unreadCount } = usePage<PageProps>().props;
    const storage = meta?.storage ?? {
        usedBytes: auth.user?.storage_used_bytes ?? 0,
        limitBytes: auth.user?.storage_limit_bytes ?? null,
    };
    const unreadNotifications = (unreadCount as number) ?? 0;

    const navItems = useMemo<NavItem[]>(() => {
        const current = route().current();
        return [
            {
                label: 'Thư viện',
                href: route('photos.index'),
                icon: Images,
                isActive: !!current?.startsWith('photos.'),
            },
            {
                label: 'Album',
                href: route('albums.index'),
                icon: Album,
                isActive: !!current?.startsWith('albums.'),
            },
            {
                label: 'Ưa thích',
                href: route('photos.favorites'),
                icon: Star,
                isActive: !!current?.startsWith('photos.favorites'),
            },
            {
                label: 'Đã chia sẻ',
                href: route('shared.index'),
                icon: Share2,
                isActive: !!current?.startsWith('shared.'),
            },
            {
                label: 'Bạn bè',
                href: route('friends.index'),
                icon: UsersRound,
                isActive: !!current?.startsWith('friends.'),
            },
            {
                label: 'Thùng rác',
                href: route('trash.index'),
                icon: Trash2,
                isActive: !!current?.startsWith('trash.'),
            },
        ];
    }, []);

    const storagePercent =
        storage.limitBytes && storage.limitBytes > 0
            ? Math.min(
                  100,
                  Math.round((storage.usedBytes / storage.limitBytes) * 100),
              )
            : 0;

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <aside className="hidden w-72 border-r border-border bg-background/95 lg:flex lg:flex-col">
                <div className="flex h-16 items-center gap-2 border-b px-6">
                    <ApplicationLogo className="h-8 w-8 text-primary" />
                    <div>
                        <p className="text-sm font-semibold">Google Photos Clone</p>
                        <p className="text-xs text-muted-foreground">
                            Lưu trữ và chia sẻ kỷ niệm
                        </p>
                    </div>
                </div>
                <ScrollArea className="flex-1">
                    <nav className="space-y-6 px-4 py-6">
                        <div className="space-y-1">
                            {navItems.map((item) => (
                                <NavItemLink key={item.label} item={item} />
                            ))}
                        </div>
                        <div className="space-y-1">
                            <SidebarSectionHeading>Thông tin nhanh</SidebarSectionHeading>
                            <Link
                                href={route('notifications.index')}
                                className={cn(
                                    'flex items-center justify-between rounded-lg px-3 py-2 text-sm transition hover:bg-accent',
                                )}
                            >
                                <div className="flex items-center gap-2">
                                    <Bell className="h-4 w-4 text-muted-foreground" />
                                    Thông báo
                                </div>
                                {unreadNotifications > 0 && (
                                    <Badge variant="secondary">{unreadNotifications}</Badge>
                                )}
                            </Link>
                            <Link
                                href={route('profile.edit')}
                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition hover:bg-accent"
                            >
                                <Settings className="h-4 w-4 text-muted-foreground" />
                                Cài đặt
                            </Link>
                        </div>
                    </nav>
                </ScrollArea>
                <div className="border-t px-6 py-5">
                    <div className="flex items-center justify-between text-xs font-medium uppercase text-muted-foreground">
                        <span>Dung lượng</span>
                        <span>
                            {formatBytes(storage.usedBytes)}{' '}
                            /{' '}
                            {storage.limitBytes
                                ? formatBytes(storage.limitBytes)
                                : 'Không giới hạn'}
                        </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-muted">
                        <div
                            className="h-2 rounded-full bg-primary transition-all"
                            style={{ width: `${storagePercent}%` }}
                        />
                    </div>
                    <Button
                        asChild
                        variant="secondary"
                        className="mt-4 w-full justify-start gap-2"
                    >
                        <Link href={route('uploads.create')}>
                            <UploadCloud className="h-4 w-4" />
                            Tải ảnh lên
                        </Link>
                    </Button>
                    <Button
                        variant="ghost"
                        className="mt-3 w-full justify-start gap-2 text-destructive hover:text-destructive"
                        onClick={() => router.post(route('logout'))}
                    >
                        <LogOut className="h-4 w-4" />
                        Đăng xuất
                    </Button>
                </div>
            </aside>

            <Sheet>
                <SheetTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute left-4 top-4 z-50 mb-2 h-10 w-10 border lg:hidden"
                    >
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Mở menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-0">
                    <div className="flex h-16 items-center gap-2 border-b px-6">
                        <ApplicationLogo className="h-8 w-8 text-primary" />
                        <div>
                            <p className="text-sm font-semibold">Google Photos Clone</p>
                            <p className="text-xs text-muted-foreground">
                                Lưu trữ và chia sẻ kỷ niệm
                            </p>
                        </div>
                    </div>
                    <ScrollArea className="h-full">
                        <nav className="space-y-6 px-4 py-6">
                            <div className="space-y-1">
                                {navItems.map((item) => (
                                    <NavItemLink key={item.label} item={item} />
                                ))}
                            </div>
                            <Separator />
                            <div className="space-y-1 px-1 text-sm">
                                <div className="flex items-center justify-between text-xs font-medium uppercase text-muted-foreground">
                                    <span>Dung lượng</span>
                                    <span>
                                        {formatBytes(storage.usedBytes)} /{' '}
                                        {storage.limitBytes
                                            ? formatBytes(storage.limitBytes)
                                            : '∞'}
                                    </span>
                                </div>
                                <div className="mt-2 h-2 w-full rounded-full bg-muted">
                                    <div
                                        className="h-2 rounded-full bg-primary transition-all"
                                        style={{ width: `${storagePercent}%` }}
                                    />
                                </div>
                            </div>
                        </nav>
                    </ScrollArea>
                    <div className="border-t px-4 py-4">
                        <Button
                            variant="ghost"
                            className="w-full justify-start gap-2 text-destructive hover:text-destructive"
                            onClick={() => router.post(route('logout'))}
                        >
                            <LogOut className="h-4 w-4" />
                            Đăng xuất
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>

            <div className="flex min-h-screen flex-1 flex-col">
                <TopNavigation
                    user={auth.user}
                    title={title}
                    actions={actions}
                    unreadNotifications={unreadNotifications}
                />
                {header && <PageHeader>{header}</PageHeader>}
                <main className="flex-1 bg-background px-4 pb-10 pt-4 md:px-8">
                    {children}
                </main>
            </div>
        </div>
    );
}

function NavItemLink({ item }: { item: NavItem }) {
    const { label, href, icon: Icon, isActive } = item;
    return (
        <Link
            href={href}
            className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-accent',
                isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground',
            )}
        >
            <Icon className="h-4 w-4" />
            {label}
        </Link>
    );
}

function SidebarSectionHeading({ children }: { children: ReactNode }) {
    return (
        <p className="px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {children}
        </p>
    );
}

interface TopNavigationProps {
    user: PageProps['auth']['user'];
    title?: string;
    actions?: ReactNode;
    unreadNotifications: number;
}

function TopNavigation({
    user,
    title,
    actions,
    unreadNotifications,
}: TopNavigationProps) {
    const [searchValue, setSearchValue] = useState('');

    return (
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex flex-col gap-4 px-4 py-4 md:px-8 md:py-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex flex-1 items-center gap-3 md:max-w-xl">
                        <div className="relative hidden w-full md:block">
                            <SearchInput
                                value={searchValue}
                                onChange={setSearchValue}
                                onSubmit={(query) => {
                                    const searchValue = query?.trim() || '';
                                    if (searchValue) {
                                        router.get(route('photos.index'), { q: searchValue });
                                    }
                                }}
                                onSuggestionClick={(suggestion) => {
                                    if (suggestion.type === 'photo' && suggestion.uuid) {
                                        router.get(route('photos.index'), {
                                            q: suggestion.text || undefined,
                                            highlight: suggestion.uuid,
                                        });
                                    } else if (suggestion.type === 'album' && suggestion.uuid) {
                                        router.get(route('albums.show', suggestion.uuid));
                                    } else if (suggestion.type === 'friend') {
                                        router.get(route('friends.index'), { q: suggestion.text });
                                    }
                                }}
                                onClear={() => {
                                    setSearchValue('');
                                }}
                                placeholder="Tìm kiếm ảnh, album, bạn bè..."
                                suggestionsUrl={route('search.suggestions')}
                                searchRoute={route('photos.index')}
                                className="w-full"
                            />
                        </div>
                        <div className="flex flex-col md:hidden">
                            <span className="text-sm font-semibold leading-tight">
                                {title ?? 'Thư viện ảnh'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                Chào mừng trở lại, {user.name}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {actions}
                        <Button
                            asChild
                            className="hidden gap-2 md:flex"
                        >
                            <Link href={route('uploads.create')}>
                                <UploadCloud className="h-4 w-4" />
                                Tải lên
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="md:hidden"
                        >
                            <Link href={route('uploads.create')}>
                                <UploadCloud className="h-4 w-4" />
                            </Link>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative"
                            asChild
                        >
                            <Link href={route('notifications.index')}>
                                <Bell className="h-4 w-4" />
                                {unreadNotifications > 0 && (
                                    <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                                        {unreadNotifications}
                                    </span>
                                )}
                            </Link>
                        </Button>
                        <ModeToggle />
                        <Button asChild variant="ghost" className="hidden items-center gap-2 md:flex">
                            <Link href={route('profile.edit')}>
                                <Cloud className="h-4 w-4" />
                                Quản lý
                            </Link>
                        </Button>
                        <Button
                            variant="ghost"
                            className="hidden items-center gap-2 text-destructive md:flex"
                            onClick={() => router.post(route('logout'))}
                        >
                            <LogOut className="h-4 w-4" />
                            Đăng xuất
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive md:hidden"
                            onClick={() => router.post(route('logout'))}
                        >
                            <LogOut className="h-4 w-4" />
                        </Button>
                        <UserProfileButton user={user} />
                    </div>
                </div>

                <div className="md:hidden">
                    <SearchInput
                        value={searchValue}
                        onChange={setSearchValue}
                        onSubmit={(query) => {
                            const searchValue = query?.trim() || '';
                            if (searchValue) {
                                router.get(route('photos.index'), { q: searchValue });
                            }
                        }}
                        onSuggestionClick={(suggestion) => {
                            if (suggestion.type === 'photo' && suggestion.uuid) {
                                router.get(route('photos.index'), {
                                    q: suggestion.text || undefined,
                                    highlight: suggestion.uuid,
                                });
                            } else if (suggestion.type === 'album' && suggestion.uuid) {
                                router.get(route('albums.show', suggestion.uuid));
                            } else if (suggestion.type === 'friend') {
                                router.get(route('friends.index'), { q: suggestion.text });
                            }
                        }}
                        onClear={() => {
                            setSearchValue('');
                        }}
                        placeholder="Tìm kiếm ảnh, album, bạn bè..."
                        suggestionsUrl={route('search.suggestions')}
                        searchRoute={route('photos.index')}
                        className="w-full"
                    />
                </div>

                {title && (
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <h1 className="text-lg font-semibold md:text-xl">{title}</h1>
                            <Badge variant="secondary" className="flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-primary" />
                                Đang đồng bộ
                            </Badge>
                        </div>
                        <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
                            <ClockIcon />
                            <span>Đồng bộ gần nhất 5 phút trước</span>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}

function PageHeader({ children }: { children: ReactNode }) {
    return <div className="px-4 pt-4 md:px-8 md:pt-6">{children}</div>;
}

function UserProfileButton({ user }: { user: PageProps['auth']['user'] }) {
    const initials = user.name
        .split(' ')
        .map((part) => part.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <Button
            asChild
            variant="outline"
            className="flex items-center gap-2 rounded-full border border-border px-2 pr-3"
        >
            <Link href={route('profile.edit')}>
                <Avatar className="h-8 w-8">
                    {user.avatar_url ? (
                        <AvatarImage src={user.avatar_url} alt={user.name} />
                    ) : (
                        <AvatarFallback>{initials}</AvatarFallback>
                    )}
                </Avatar>
                <span className="hidden text-sm font-medium md:inline">
                    {user.name}
                </span>
            </Link>
        </Button>
    );
}

function formatBytes(bytes: number): string {
    if (!bytes || bytes <= 0) {
        return '0 B';
    }

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const exponent = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1,
    );
    const value = bytes / Math.pow(1024, exponent);
    return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

function ClockIcon() {
    return (
        <div className="relative flex h-5 w-5 items-center justify-center rounded-full border border-dashed border-muted-foreground/60">
            <span className="absolute h-2 w-[2px] rounded-full bg-muted-foreground/80" />
            <span className="absolute h-[2px] w-2 rounded-full bg-muted-foreground/80" />
        </div>
    );
}
