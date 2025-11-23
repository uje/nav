<script>
  import { onMount } from "svelte";

  /**
   * 导航卡片组件
   * @type {{link: {name: string, url: string, icon: string, description?: string}, index: number}}
   */
  let { link, index } = $props();

  let isExpanded = $state(false);
  let faviconLoaded = $state(true);
  let expandDirection = $state("right"); // 'left', 'right', 'both'
  /** @type {HTMLAnchorElement | null} */
  let cardElement = $state(null);
  let siteInfo = $state({
    title: link.name,
    description: "",
    image: "",
    loading: false,
  });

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

  /**
   * 获取网站描述
   * @param {string} url
   * @returns {string}
   */
  const getDescription = (url) => {
    try {
      const urlObj = new URL(url);
      return `访问 ${urlObj.hostname}`;
    } catch (e) {
      return "点击访问网站";
    }
  };

  const domain = getDomain(link.url);
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

  /**
   * 处理图片加载错误
   */
  function handleImageError() {
    console.log(
      "Favicon error for:",
      link.name,
      "Setting faviconLoaded to false"
    );
    // 使用赋值触发响应式更新
    faviconLoaded = false;
    // 强制触发重新渲染
    console.log("faviconLoaded is now:", faviconLoaded);
  }

  /**
   * 处理图片加载成功，检查是否是真实图标
   * @param {Event} e
   */
  function handleImageLoad(e) {
    const img = /** @type {HTMLImageElement} */ (e.target);
    console.log(
      "Favicon loaded for:",
      link.name,
      `Size: ${img.naturalWidth}x${img.naturalHeight}`
    );
    // Google Favicon 服务对于无效域名会返回一个很小的占位图
    // 如果图片太小（小于 16x16），认为加载失败
    if (img.naturalWidth < 16 || img.naturalHeight < 16) {
      console.log(
        "Favicon too small for:",
        link.name,
        `${img.naturalWidth}x${img.naturalHeight}`
      );
      faviconLoaded = false;
      console.log("faviconLoaded is now:", faviconLoaded);
    } else {
      console.log("Favicon OK for:", link.name);
    }
  }

  /**
   * 计算展开方向和位置
   */
  function calculateExpandDirection() {
    if (!cardElement) return;

    // 获取卡片的父元素（.col-xs-4）和祖父元素（.row）
    const colElement = cardElement.parentElement;
    const rowElement = colElement?.parentElement;

    if (!rowElement) return;

    const cardRect = cardElement.getBoundingClientRect();
    const rowRect = rowElement.getBoundingClientRect();

    // 计算卡片相对于 row 的左侧偏移（正数）
    const offsetLeft = cardRect.left - rowRect.left;

    // 获取 row 的完整宽度
    const rowWidth = rowRect.width;

    // 判断卡片位置
    const isLeftmost = offsetLeft < 10;
    const cardRight = cardRect.right - rowRect.left;
    const isRightmost = Math.abs(cardRight - rowWidth) < 10;
    const isMiddle = !isLeftmost && !isRightmost;

    // 垂直方向检测
    // 假设展开后的高度约为 200px (包括 padding 等)
    const expandedHeight = 200;
    const cardBottom = cardRect.bottom;
    const viewportHeight = window.innerHeight;

    // 如果展开后会超出屏幕底部（留出 20px 缓冲）
    if (cardBottom + expandedHeight > viewportHeight - 20) {
      cardElement.style.setProperty("--expand-top", "auto");
      cardElement.style.setProperty("--expand-bottom", "0");
      cardElement.style.setProperty("--transform-origin-y", "bottom");
    } else {
      cardElement.style.setProperty("--expand-top", "0");
      cardElement.style.setProperty("--expand-bottom", "auto");
      cardElement.style.setProperty("--transform-origin-y", "top");
    }

    if (isRightmost) {
      // 最右边的卡片：从右向左展开，右上角对齐
      expandDirection = "left";
      const expandWidth = offsetLeft + cardRect.width;
      cardElement.style.setProperty("--expand-right", "0px");
      cardElement.style.setProperty("--row-width", `${expandWidth}px`);
    } else if (isMiddle) {
      // 中间的卡片：从中间向两边展开
      expandDirection = "both";
      // 依然覆盖整行，但动画原点不同
      cardElement.style.setProperty("--expand-offset", `-${offsetLeft}px`);
      cardElement.style.setProperty("--row-width", `${rowWidth}px`);

      // 计算卡片中心相对于行的百分比，让动画从卡片中心开始（可选，目前用 center 即可）
      // const centerPercent = ((offsetLeft + cardRect.width / 2) / rowWidth) * 100;
      // cardElement.style.setProperty('--transform-origin', `${centerPercent}% center`);
    } else {
      // 最左边的卡片（或其他情况）：从左向右展开，左上角对齐
      expandDirection = "right";
      cardElement.style.setProperty("--expand-offset", `-${offsetLeft}px`);
      cardElement.style.setProperty("--row-width", `${rowWidth}px`);
    }
  }

  /**
   * 抓取网站元数据
   */
  async function fetchSiteInfo() {
    // 如果已经有描述（来自 navLinks.js），直接使用
    if (link.description) {
      siteInfo.description = link.description;
      // 如果没有图片，仍然可以尝试抓取，或者直接使用 favicon
      if (!siteInfo.image) {
        siteInfo.image = faviconUrl;
      }
      return;
    }

    if (siteInfo.loading || siteInfo.description) return;

    siteInfo.loading = true;

    try {
      // 使用 microlink.io API 获取网站元数据
      const apiUrl = `https://api.microlink.io?url=${encodeURIComponent(link.url)}`;
      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data.status === "success" && data.data) {
        const { title, description, image, logo } = data.data;

        siteInfo.title = title || link.name;
        siteInfo.description =
          description || `探索 ${link.name} 提供的精彩内容`;
        // 优先使用 logo，如果没有则使用 image，最后回退到 favicon
        siteInfo.image = logo?.url || image?.url || faviconUrl;
      } else {
        throw new Error("Failed to fetch metadata");
      }
    } catch (e) {
      console.error("Failed to fetch site info:", e);
      // 回退方案
      siteInfo.description = `访问 ${link.name}，发现更多精彩内容。`;
      siteInfo.image = faviconUrl;
    } finally {
      siteInfo.loading = false;
    }
  }

  /**
   * 检测是否为移动端
   * @returns {boolean}
   */
  function isMobile() {
    return window.innerWidth <= 768;
  }

  /**
   * 处理鼠标进入
   */
  /** @type {any} */
  let hoverTimer;

  function handleMouseEnter() {
    // 移动端不展示详情
    if (isMobile()) return;

    // 延迟 2 秒显示详情
    hoverTimer = setTimeout(() => {
      isExpanded = true;
      calculateExpandDirection();
      fetchSiteInfo();
    }, 2000);
  }

  /**
   * 处理鼠标离开
   */
  function handleMouseLeave() {
    // 移动端不需要处理
    if (isMobile()) return;

    // 清除定时器，防止在 2 秒内移出时仍然展开
    if (hoverTimer) clearTimeout(hoverTimer);
    isExpanded = false;
  }

  onMount(() => {
    // 预先计算一次，虽然主要计算在 hover 时进行
    // calculateExpandDirection();
  });
</script>

<a
  bind:this={cardElement}
  href={link.url}
  target="_blank"
  rel="noopener noreferrer"
  class="nav-card"
  class:expanded={isExpanded}
  data-expand-direction={expandDirection}
  style="animation-delay: {index * 0.05}s"
  onmouseenter={handleMouseEnter}
  onmouseleave={handleMouseLeave}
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

    <div class="nav-card-expanded">
      <div class="nav-expanded-content">
        {#if siteInfo.image && faviconLoaded}
          <div class="nav-expanded-image">
            <img src={siteInfo.image} alt={siteInfo.title} />
          </div>
        {:else}
          <div class="nav-expanded-icon">
            <i class={link.icon}></i>
          </div>
        {/if}

        <div class="nav-expanded-info">
          <h3 class="nav-expanded-title">{siteInfo.title}</h3>
          <p class="nav-expanded-description">
            {siteInfo.loading
              ? "加载中..."
              : siteInfo.description || getDescription(link.url)}
          </p>
          <span class="nav-expanded-url">{domain}</span>
        </div>

        <div class="nav-expanded-action">
          <i class="fa-solid fa-arrow-up-right-from-square"></i>
        </div>
      </div>
    </div>
  </div>
</a>

<style>
  /* 组件样式继承自全局 CSS */
</style>
