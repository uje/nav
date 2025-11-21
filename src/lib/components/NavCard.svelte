<script>
  /**
   * 导航卡片组件
   * @type {{link: {name: string, url: string, icon: string}, index: number}}
   */
  let { link, index } = $props();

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
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

  /**
   * 处理图片加载错误
   * @param {Event} e
   */
  function handleImageError(e) {
    const img = /** @type {HTMLImageElement} */ (e.target);
    img.style.display = "none";
    const fallback = /** @type {HTMLElement} */ (img.nextElementSibling);
    if (fallback) {
      fallback.style.display = "block";
    }
  }
</script>

<a
  href={link.url}
  target="_blank"
  class="nav-card"
  style="animation-delay: {index * 0.05}s"
>
  <div class="nav-icon-wrapper">
    <img
      src={faviconUrl}
      alt={link.name}
      class="nav-favicon"
      loading="lazy"
      onerror={handleImageError}
    />
    <i class="{link.icon} nav-icon-fallback"></i>
  </div>
  <span class="nav-text">{link.name}</span>
</a>

<style>
  /* 组件样式继承自全局 CSS */
</style>
