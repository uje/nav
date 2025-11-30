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
    <div class="nav-card-front">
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
      <span class="nav-text">{link.name}</span>
    </div>
  </div>
</a>

<style>
  /* 组件样式继承自全局 CSS */
</style>
