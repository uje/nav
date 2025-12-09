// PWA 注册和管理脚本
export function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', async () => {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js', {
                    scope: '/'
                });

                console.log('✅ Service Worker 注册成功:', registration.scope);

                // 检查更新
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    if (!newWorker) return;

                    console.log('🔄 发现新的 Service Worker');

                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // 新的 Service Worker 已安装，提示用户刷新
                            console.log('✨ 新版本可用，请刷新页面');
                            showUpdateNotification();
                        }
                    });
                });

                // 定期检查更新（每小时）
                setInterval(() => {
                    registration.update();
                }, 60 * 60 * 1000);

            } catch (error) {
                console.error('❌ Service Worker 注册失败:', error);
            }
        });
    }
}

// 显示更新通知
function showUpdateNotification() {
    const event = new CustomEvent('sw-update-available');
    window.dispatchEvent(event);
}

// 检查是否可以安装 PWA
export function checkPWAInstallable() {
    /** @type {any} */
    let deferredPrompt = null;

    window.addEventListener('beforeinstallprompt', (e) => {
        // 阻止默认的安装提示
        e.preventDefault();
        deferredPrompt = e;

        // 触发自定义事件，通知应用可以安装
        const event = new CustomEvent('pwa-installable', { detail: { prompt: deferredPrompt } });
        window.dispatchEvent(event);
    });

    window.addEventListener('appinstalled', () => {
        console.log('✅ PWA 已安装');
        deferredPrompt = null;

        // 触发安装完成事件
        const event = new CustomEvent('pwa-installed');
        window.dispatchEvent(event);
    });

    return {
        showInstallPrompt: async () => {
            if (!deferredPrompt) {
                return false;
            }

            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log(`用户选择: ${outcome}`);
            deferredPrompt = null;
            return outcome === 'accepted';
        }
    };
}

// 检测是否在 PWA 模式下运行
export function isPWAMode() {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    // @ts-ignore - iOS Safari specific property
    const isIOSStandalone = window.navigator.standalone === true;
    return isStandalone || isIOSStandalone;
}

// 获取网络状态
export function getNetworkStatus() {
    // @ts-ignore - Network Information API
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    return {
        online: navigator.onLine,
        effectiveType: connection?.effectiveType || 'unknown',
        saveData: connection?.saveData || false
    };
}

// 监听网络状态变化
/**
 * @param {(status: {online: boolean, effectiveType: string, saveData: boolean}) => void} callback
 */
export function watchNetworkStatus(callback) {
    const updateStatus = () => {
        callback(getNetworkStatus());
    };

    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);

    // @ts-ignore - Network Information API
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    connection?.addEventListener('change', updateStatus);

    // 返回清理函数
    return () => {
        window.removeEventListener('online', updateStatus);
        window.removeEventListener('offline', updateStatus);
        connection?.removeEventListener('change', updateStatus);
    };
}
