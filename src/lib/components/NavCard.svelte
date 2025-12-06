<script>
  /**
   * 导航卡片组件
   * @type {{link: {name: string, url: string, icon: string, iconUrl?: string, description?: string}, index: number}}
   */
  let { link, index } = $props();

  let faviconLoaded = $state(true);

  /**
   * 获取域名用于 Google Favicon
   * @param {string} url
   * @returns {string}
   */
  const getDomain = (url) => {
    try {
      return new URL(url).hostname;
    } catch (e) {
      return "";
    }
  };

  const domain = getDomain(link.url);
  // 优先使用上传到图床的图标，如果没有则使用 Google Favicon 服务
  const faviconUrl =
    link.iconUrl || `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

  /**
   * 处理图片加载错误
   */
  function handleImageError() {
    faviconLoaded = false;
  }

  /**
   * 处理图片加载成功，检查是否是真实图标
   * @param {Event} e
   */
  function handleImageLoad(e) {
    const img = /** @type {HTMLImageElement} */ (e.target);
    // Google Favicon 服务对于无效域名会返回一个很小的占位图
    // 如果图片太小（小于 16x16），认为加载失败
    if (img.naturalWidth < 16 || img.naturalHeight < 16) {
      faviconLoaded = false;
    }
  }
</script>

<a
  href={link.url}
  target="_blank"
  rel="noopener noreferrer"
  class="nav-card"
  style="animation-delay: {index * 0.05}s"
>
  <div class="nav-card-content">
    <div class="nav-icon-wrapper">
      {#key faviconLoaded}
        {#if faviconLoaded}
          <img
            src={faviconUrl}
            alt={link.name}
            class="nav-favicon"
            loading="lazy"
            onload={handleImageLoad}
            onerror={(e) => {
              console.log("Favicon load error for:", link.name);
              handleImageError();
            }}
          />
        {:else}
          <i class="{link.icon} nav-icon-fallback"></i>
        {/if}
      {/key}
    </div>
    <div class="nav-info">
      <span class="nav-title">{link.name}</span>
      <span class="nav-description">{link.description}</span>
    </div>
  </div>
</a>

<style>
  .nav-card {
    width: 280px;
    height: 80px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background: var(--card-bg);
    border-radius: 8px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid var(--card-border);
    opacity: 0;
    animation: fadeInUp 0.5s ease forwards;
    backdrop-filter: blur(10px);
  }

  .nav-card:hover {
    transform: translateY(-2px);
    border-color: rgba(79, 172, 254, 0.3);
    box-shadow: var(--shadow-hover);
  }

  .nav-card-content {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 100%;
    text-align: left;
  }

  .nav-icon-wrapper {
    width: 48px;
    height: 48px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    overflow: hidden;
  }

  .nav-favicon {
    width: 32px;
    height: 32px;
    object-fit: contain;
  }

  .nav-icon-fallback {
    font-size: 24px;
    color: white;
  }

  .nav-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .nav-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--text-title);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .nav-description {
    font-size: 12px;
    color: var(--text-secondary);
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    min-height: 33px;
  }

  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 768px) {
    .nav-card {
      width: calc(50% - 6px);
      height: 90px;
      padding: 10px 12px;
    }

    .nav-icon-wrapper {
      width: 40px;
      height: 40px;
    }

    .nav-favicon {
      width: 28px;
      height: 28px;
    }

    .nav-icon-fallback {
      font-size: 20px;
    }

    .nav-title {
      font-size: 14px;
    }

    .nav-description {
      font-size: 11px;
      -webkit-line-clamp: 1;
    }
  }

  @media (max-width: 480px) {
    .nav-card {
      width: 100%;
    }
  }
</style>
