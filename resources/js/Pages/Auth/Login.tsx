import InputError from '@/Components/InputError';
import GuestLayout from '@/Layouts/GuestLayout';
import { Button } from '@/Components/ui/button';
import { Checkbox } from '@/Components/ui/checkbox';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const description =
        'Đăng nhập để quản lý, sắp xếp và chia sẻ bộ sưu tập ảnh cá nhân của bạn.';

    return (
        <GuestLayout
            title="Đăng nhập tài khoản"
            description={description}
        >
            <Head title="Đăng nhập" />

            {status && (
                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                    {status}
                </div>
            )}

            <div className="space-y-6">
                <form onSubmit={submit} className="space-y-5">
                    <div className="space-y-1">
                        <Label
                            htmlFor="email"
                            className="text-sm font-semibold text-foreground"
                        >
                            Email
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            autoComplete="username"
                            autoFocus
                            placeholder="you@example.com"
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        <InputError message={errors.email} className="text-xs text-destructive" />
                    </div>

                    <div className="space-y-1">
                        <Label
                            htmlFor="password"
                            className="text-sm font-semibold text-foreground"
                        >
                            Mật khẩu
                        </Label>
                        <Input
                            id="password"
                            type="password"
                            name="password"
                            value={data.password}
                            autoComplete="current-password"
                            placeholder="••••••••"
                            onChange={(e) => setData('password', e.target.value)}
                        />
                        <InputError message={errors.password} className="text-xs text-destructive" />
                    </div>

                    <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="remember"
                                checked={data.remember}
                                onCheckedChange={(checked) =>
                                    setData('remember', checked === true)
                                }
                            />
                            <Label
                                htmlFor="remember"
                                className="text-xs font-medium text-muted-foreground"
                            >
                                Ghi nhớ đăng nhập
                            </Label>
                        </div>

                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
                            >
                                Quên mật khẩu?
                            </Link>
                        )}
                    </div>

                    <Button type="submit" className="w-full" disabled={processing}>
                        Đăng nhập
                    </Button>
                </form>

                <div className="rounded-xl border border-dashed border-border/60 bg-background/50 px-4 py-3 text-center text-xs text-muted-foreground">
                    Chưa có tài khoản?{' '}
                    <Link
                        href={route('register')}
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                    >
                        Đăng ký ngay
                    </Link>
                </div>
            </div>
        </GuestLayout>
    );
}
