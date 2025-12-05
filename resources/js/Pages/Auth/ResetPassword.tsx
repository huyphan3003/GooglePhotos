import InputError from '@/Components/InputError';
import GuestLayout from '@/Layouts/GuestLayout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ResetPassword({
    token,
    email,
}: {
    token: string;
    email: string;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout
            title="Đặt lại mật khẩu"
            description="Tạo mật khẩu mới để tiếp tục truy cập vào kho ảnh cá nhân của bạn."
        >
            <Head title="Đặt lại mật khẩu" />

            <form onSubmit={submit} className="space-y-5">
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
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} className="text-xs text-destructive" />
                </div>

                <div className="space-y-1">
                    <Label htmlFor="password" className="text-sm font-semibold text-foreground">
                        Mật khẩu mới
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
                    Xác nhận đặt lại
                </Button>
            </form>
        </GuestLayout>
    );
}
