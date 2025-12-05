import InputError from '@/Components/InputError';
import GuestLayout from '@/Layouts/GuestLayout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout
            title="Tạo tài khoản mới"
            description="Khởi tạo không gian lưu trữ riêng tư để quản lý mọi bức ảnh và video của bạn."
        >
            <Head title="Đăng ký" />

            <form onSubmit={submit} className="space-y-5">
                <div className="space-y-1">
                    <Label htmlFor="name" className="text-sm font-semibold text-foreground">
                        Họ và tên
                    </Label>
                    <Input
                        id="name"
                        name="name"
                        value={data.name}
                        autoComplete="name"
                        autoFocus
                        placeholder="Trần Minh Anh"
                        onChange={(e) => setData('name', e.target.value)}
                        required
                    />
                    <InputError message={errors.name} className="text-xs text-destructive" />
                </div>

                <div className="space-y-1">
                    <Label htmlFor="email" className="text-sm font-semibold text-foreground">
                        Email
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        placeholder="you@example.com"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} className="text-xs text-destructive" />
                </div>

                <div className="space-y-1">
                    <Label htmlFor="password" className="text-sm font-semibold text-foreground">
                        Mật khẩu
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                    />
                    <InputError message={errors.password} className="text-xs text-destructive" />
                </div>

                <div className="space-y-1">
                    <Label
                        htmlFor="password_confirmation"
                        className="text-sm font-semibold text-foreground"
                    >
                        Xác nhận mật khẩu
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        autoComplete="new-password"
                        placeholder="Nhập lại mật khẩu"
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        required
                    />
                    <InputError
                        message={errors.password_confirmation}
                        className="text-xs text-destructive"
                    />
                </div>

                <Button type="submit" className="w-full" disabled={processing}>
                    Tạo tài khoản
                </Button>
            </form>

            <div className="mt-6 rounded-xl border border-dashed border-border/60 bg-background/50 px-4 py-3 text-center text-xs text-muted-foreground">
                Đã có tài khoản?{' '}
                <Link
                    href={route('login')}
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                    Đăng nhập
                </Link>
            </div>
        </GuestLayout>
    );
}