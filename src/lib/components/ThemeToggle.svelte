<script lang="ts">
    import { onMount } from "svelte";

    // 主题状态
    let isDark = $state(false);

    // 从 localStorage 加载主题设置
    onMount(() => {
        const savedTheme = localStorage.getItem("theme");
        isDark =
            savedTheme === "dark" ||
            (!savedTheme &&
                window.matchMedia("(prefers-color-scheme: dark)").matches);
        applyTheme(isDark);
    });

    // 应用主题
    function applyTheme(dark: boolean) {
        if (dark) {
            document.documentElement.setAttribute("data-theme", "dark");
            // 更新状态栏颜色为暗色
            updateThemeColor("#1a1a1a");
        } else {
            document.documentElement.removeAttribute("data-theme");
            // 更新状态栏颜色为亮色
            updateThemeColor("#ffffff");
        }
    }

    // 更新状态栏颜色
    function updateThemeColor(color: string) {
        // 更新所有 theme-color meta 标签
        const metaTags = document.querySelectorAll('meta[name="theme-color"]');
        metaTags.forEach((tag) => {
            tag.setAttribute("content", color);
        });

        // 如果没有 theme-color 标签，创建一个
        if (metaTags.length === 0) {
            const meta = document.createElement("meta");
            meta.name = "theme-color";
            meta.content = color;
            document.head.appendChild(meta);
        }
    }

    // 切换主题
    function toggleTheme() {
        isDark = !isDark;
        applyTheme(isDark);
        localStorage.setItem("theme", isDark ? "dark" : "light");
    }
</script>

<button class="theme-toggle" onclick={toggleTheme} aria-label="切换主题">
    <div class="toggle-track">
        <div class="toggle-thumb" class:dark={isDark}>
            {#if isDark}
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                >
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
                    ></path>
                </svg>
            {:else}
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                >
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
            {/if}
        </div>
    </div>
</button>

<style>
    .theme-toggle {
        position: relative;
        background: none;
        border: none;
        cursor: pointer;
        padding: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        -webkit-tap-highlight-color: transparent;
        transition: transform 0.2s ease;
    }

    .theme-toggle:active {
        transform: scale(0.95);
    }

    .toggle-track {
        width: 52px;
        height: 28px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 14px;
        position: relative;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .theme-toggle:hover .toggle-track {
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        transform: scale(1.05);
    }

    .toggle-thumb {
        position: absolute;
        top: 2px;
        left: 2px;
        width: 24px;
        height: 24px;
        background: white;
        border-radius: 50%;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #667eea;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .toggle-thumb.dark {
        transform: translateX(24px);
        color: #764ba2;
    }

    .toggle-thumb svg {
        transition: all 0.3s ease;
    }

    @media (max-width: 768px) {
        .theme-toggle {
            padding: 0;
        }

        /* 移动端禁用 hover 效果 */
        .theme-toggle:hover .toggle-track {
            transform: none;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .toggle-track {
            width: 42px;
            height: 24px;
        }

        .toggle-thumb {
            width: 20px;
            height: 20px;
        }

        .toggle-thumb.dark {
            transform: translateX(18px);
        }

        .toggle-thumb svg {
            width: 12px;
            height: 12px;
        }
    }

    @media (max-width: 480px) {
        .toggle-track {
            width: 38px;
            height: 22px;
        }

        .toggle-thumb {
            width: 18px;
            height: 18px;
        }

        .toggle-thumb.dark {
            transform: translateX(16px);
        }

        .toggle-thumb svg {
            width: 11px;
            height: 11px;
        }
    }
</style>
