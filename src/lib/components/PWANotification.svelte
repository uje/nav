<script>
    import { onMount } from "svelte";

    let showInstallPrompt = $state(false);
    let showUpdatePrompt = $state(false);
    let isOnline = $state(true);
    /** @type {any} */
    let installPromptEvent = null;

    onMount(() => {
        // 监听 PWA 可安装事件
        /** @param {any} e */
        const handleInstallable = (e) => {
            installPromptEvent = e.detail.prompt;
            // 延迟显示安装提示，避免打扰用户
            setTimeout(() => {
                showInstallPrompt = true;
            }, 3000);
        };

        // 监听 Service Worker 更新事件
        const handleUpdate = () => {
            showUpdatePrompt = true;
        };

        // 监听 PWA 安装完成事件
        const handleInstalled = () => {
            showInstallPrompt = false;
        };

        // 监听网络状态变化
        const handleOnline = () => {
            isOnline = true;
        };

        const handleOffline = () => {
            isOnline = false;
        };

        window.addEventListener("pwa-installable", handleInstallable);
        window.addEventListener("sw-update-available", handleUpdate);
        window.addEventListener("pwa-installed", handleInstalled);
        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        // 初始化网络状态
        isOnline = navigator.onLine;

        return () => {
            window.removeEventListener("pwa-installable", handleInstallable);
            window.removeEventListener("sw-update-available", handleUpdate);
            window.removeEventListener("pwa-installed", handleInstalled);
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    });

    async function handleInstall() {
        if (installPromptEvent) {
            installPromptEvent.prompt();
            const { outcome } = await installPromptEvent.userChoice;
            if (outcome === "accepted") {
                console.log("用户接受安装");
            }
            installPromptEvent = null;
            showInstallPrompt = false;
        }
    }

    function dismissInstallPrompt() {
        showInstallPrompt = false;
        // 记录用户拒绝，7天内不再显示
        localStorage.setItem("pwa-install-dismissed", Date.now().toString());
    }

    function handleUpdate() {
        window.location.reload();
    }

    function dismissUpdatePrompt() {
        showUpdatePrompt = false;
    }
</script>

<!-- 离线状态提示 -->
{#if !isOnline}
    <div class="pwa-notification offline-notification">
        <div class="notification-content">
            <i class="fas fa-wifi-slash"></i>
            <span>当前处于离线状态</span>
        </div>
    </div>
{/if}

<!-- PWA 安装提示 -->
{#if showInstallPrompt}
    <div class="pwa-notification install-notification">
        <div class="notification-content">
            <div class="notification-icon">
                <i class="fas fa-download"></i>
            </div>
            <div class="notification-text">
                <h4>安装应用到桌面</h4>
                <p>快速访问，离线可用</p>
            </div>
            <div class="notification-actions">
                <button class="btn-install" onclick={handleInstall}>
                    安装
                </button>
                <button
                    class="btn-dismiss"
                    onclick={dismissInstallPrompt}
                    aria-label="关闭安装提示"
                >
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    </div>
{/if}

<!-- Service Worker 更新提示 -->
{#if showUpdatePrompt}
    <div class="pwa-notification update-notification">
        <div class="notification-content">
            <div class="notification-icon">
                <i class="fas fa-sync-alt"></i>
            </div>
            <div class="notification-text">
                <h4>发现新版本</h4>
                <p>点击刷新以使用最新版本</p>
            </div>
            <div class="notification-actions">
                <button class="btn-update" onclick={handleUpdate}>
                    刷新
                </button>
                <button
                    class="btn-dismiss"
                    onclick={dismissUpdatePrompt}
                    aria-label="关闭更新提示"
                >
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    </div>
{/if}

<style lang="scss">
    .pwa-notification {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10000;
        max-width: 500px;
        width: calc(100% - 40px);
        background: white;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
        animation: slideUp 0.3s ease-out;

        @media (prefers-color-scheme: dark) {
            background: #2a2a2a;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
        }
    }

    @keyframes slideUp {
        from {
            transform: translateX(-50%) translateY(100px);
            opacity: 0;
        }
        to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
    }

    .notification-content {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px 20px;
    }

    .notification-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        font-size: 20px;
        flex-shrink: 0;
    }

    .notification-text {
        flex: 1;
        min-width: 0;

        h4 {
            margin: 0 0 4px 0;
            font-size: 16px;
            font-weight: 600;
            color: #1a1a1a;

            @media (prefers-color-scheme: dark) {
                color: #ffffff;
            }
        }

        p {
            margin: 0;
            font-size: 14px;
            color: #666;

            @media (prefers-color-scheme: dark) {
                color: #aaa;
            }
        }
    }

    .notification-actions {
        display: flex;
        gap: 8px;
        align-items: center;
    }

    .btn-install,
    .btn-update {
        padding: 10px 20px;
        border: none;
        border-radius: 8px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        &:active {
            transform: translateY(0);
        }
    }

    .btn-dismiss {
        padding: 8px;
        border: none;
        background: transparent;
        color: #999;
        font-size: 18px;
        cursor: pointer;
        transition: all 0.2s ease;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;

        &:hover {
            background: rgba(0, 0, 0, 0.05);
            color: #666;

            @media (prefers-color-scheme: dark) {
                background: rgba(255, 255, 255, 0.1);
                color: #ccc;
            }
        }
    }

    .offline-notification {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);

        .notification-content {
            justify-content: center;
            padding: 12px 20px;
            color: white;
            font-size: 14px;
            font-weight: 500;
            gap: 12px;

            i {
                font-size: 18px;
            }
        }
    }

    @media (max-width: 768px) {
        .pwa-notification {
            bottom: 80px; // 避免遮挡底部导航
            max-width: calc(100% - 32px);
        }

        .notification-content {
            padding: 14px 16px;
            gap: 12px;
        }

        .notification-icon {
            width: 40px;
            height: 40px;
            font-size: 18px;
        }

        .notification-text {
            h4 {
                font-size: 15px;
            }

            p {
                font-size: 13px;
            }
        }

        .btn-install,
        .btn-update {
            padding: 8px 16px;
            font-size: 13px;
        }
    }
</style>
