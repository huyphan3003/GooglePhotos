import InputError from '@/Components/InputError';
import GuestLayout from '@/Layouts/GuestLayout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout
            title="Quên mật khẩu"
            description="Nhập email để nhận liên kết đặt lại mật khẩu và tiếp tục trải nghiệm Google Photos Clone."
        >
            <Head title="Quên mật khẩu" />

            {status && (
                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                <div className="space-y-1">
                    <Label htmlFor="email" className="text-sm font-semibold text-foreground">
                        Email đăng ký
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoFocus
                        placeholder="you@example.com"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} className="text-xs text-destructive" />
                </div>

                <Button type="submit" className="w-full" disabled={processing}>
                    Gửi liên kết đặt lại mật khẩu
                </Button>
            </form>
        </GuestLayout>
    );
}
