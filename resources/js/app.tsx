import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { router } from '@inertiajs/react';
import { ThemeProvider } from '@/Providers/theme-provider';
import { TooltipProvider } from '@/Components/ui/tooltip';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Cấu hình Inertia để tự động gửi CSRF token với mọi request
if (typeof window !== 'undefined') {
    const getCsrfToken = () => {
        const meta = document.querySelector('meta[name="csrf-token"]');
        return meta ? meta.getAttribute('content') : '';
    };

    const updateCsrfToken = (token: string) => {
        const meta = document.querySelector('meta[name="csrf-token"]');
        if (meta) {
            meta.setAttribute('content', token);
        }
    };

    // Override router methods để tự động thêm CSRF token
    const originalPost = router.post;
    const originalPut = router.put;
    const originalPatch = router.patch;
    const originalDelete = router.delete;

    const addCsrfToken = (options: any) => {
        const token = getCsrfToken();
        if (token) {
            if (!options.headers) {
                options.headers = {};
            }
            options.headers['X-CSRF-TOKEN'] = token;
        }
        return options;
    };

    router.post = function (url, data, options: any = {}) {
        return originalPost.call(this, url, data, addCsrfToken(options));
    };

    router.put = function (url, data, options: any = {}) {
        return originalPut.call(this, url, data, addCsrfToken(options));
    };

    router.patch = function (url, data, options: any = {}) {
        return originalPatch.call(this, url, data, addCsrfToken(options));
    };

    router.delete = function (url, options: any = {}) {
        return originalDelete.call(this, url, addCsrfToken(options));
    };

    // Listen for Inertia responses để cập nhật CSRF token
    router.on('success', (event: any) => {
        // Cập nhật token từ response nếu có
        const response = event.detail.page;
        if (response?.props?.csrf) {
            updateCsrfToken(String(response.props.csrf));
        }
    });

    // Handle 419 errors - tự động retry với token mới
    router.on('error', (errors: any) => {
        const error = errors.detail;
        if ((error as any)?.status === 419 || (error as any)?.message?.includes('CSRF')) {
            // Lấy token mới từ response header nếu có
            const newToken = (error as any)?.response?.headers?.['x-csrf-token'] ||
                (error as any)?.response?.headers?.['X-CSRF-TOKEN'];
            
            if (newToken) {
                updateCsrfToken(newToken);
                // Retry request với token mới
                setTimeout(() => {
                    router.reload({ only: [], headers: { 'X-CSRF-TOKEN': newToken } });
                }, 100);
                return;
            }
            
            // Nếu không có token mới, reload trang sau 500ms
            setTimeout(() => {
                window.location.reload();
            }, 500);
        }
    });
}

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ThemeProvider defaultTheme="system" storageKey="googlephotos-theme">
                <TooltipProvider>
                    <App {...props} />
                </TooltipProvider>
            </ThemeProvider>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});
