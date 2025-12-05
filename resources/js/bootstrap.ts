import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Hàm lấy CSRF token từ meta tag
function getCsrfToken(): string | null {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || null;
}

// Hàm cập nhật CSRF token trong meta tag
function updateCsrfToken(token: string): void {
    const metaTag = document.querySelector('meta[name="csrf-token"]');
    if (metaTag) {
        metaTag.setAttribute('content', token);
    }
}

// Tự động thêm CSRF token vào header cho mọi request
window.axios.interceptors.request.use((config) => {
    const token = getCsrfToken();
    if (token) {
        config.headers['X-CSRF-TOKEN'] = token;
    }
    return config;
});

// Đảm bảo gửi cookies với mọi request
window.axios.defaults.withCredentials = true;

// Cập nhật CSRF token sau mỗi response (nếu Laravel trả về token mới)
window.axios.interceptors.response.use(
    (response) => {
        // Kiểm tra xem response có chứa CSRF token mới không
        const newToken = response.headers['x-csrf-token'];
        if (newToken) {
            updateCsrfToken(newToken);
        }
        return response;
    },
    (error) => {
        // Nếu lỗi 419, thử lấy token mới từ response header
        if (error.response?.status === 419) {
            const newToken = error.response.headers['x-csrf-token'];
            if (newToken) {
                updateCsrfToken(newToken);
                // Retry request với token mới
                const config = error.config;
                if (config && !config._retry) {
                    config._retry = true;
                    config.headers['X-CSRF-TOKEN'] = newToken;
                    return window.axios(config);
                }
            } else {
                // Nếu không có token mới, reload trang
                window.location.reload();
            }
        }
        return Promise.reject(error);
    }
);
