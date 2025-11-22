<script>
  import { onMount } from "svelte";

  /**
   * 导航卡片组件
   * @type {{link: {name: string, url: string, icon: string}, index: number}}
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

    // 判断卡片是否在行的最右边
    // 如果卡片的右边缘接近行的右边缘（误差在 10px 内），认为是最右边的卡片
    const cardRight = cardRect.right - rowRect.left;
    const isRightmost = Math.abs(cardRight - rowWidth) < 10;

    if (isRightmost) {
      // 最右边的卡片：从右向左展开，右上角对齐
      expandDirection = "left";
      // 使用 right 定位，从卡片右边缘向左扩展到行左边缘
      const expandWidth = offsetLeft + cardRect.width;
      cardElement.style.setProperty("--expand-right", "0px");
      cardElement.style.setProperty("--row-width", `${expandWidth}px`);
    } else {
      // 其他卡片：从左向右展开，左上角对齐
      expandDirection = "right";
      // 使用 left 定位
      cardElement.style.setProperty("--expand-offset", `-${offsetLeft}px`);
      cardElement.style.setProperty("--row-width", `${rowWidth}px`);
    }
  }

  /**
   * 抓取网站元数据（使用 Open Graph 或其他元标签）
   */
  async function fetchSiteInfo() {
    if (siteInfo.loading || siteInfo.description) return;

    siteInfo.loading = true;

    try {
      // 使用代理服务或直接尝试获取（可能会有 CORS 限制）
      // 这里我们使用一个简单的方法：基于域名生成描述
      const urlObj = new URL(link.url);

      // 模拟异步加载
      await new Promise((resolve) => setTimeout(resolve, 300));

      siteInfo = {
        ...siteInfo,
        title: link.name,
        description: `探索 ${link.name} 提供的精彩内容`,
        image: faviconUrl,
        loading: false,
      };
    } catch (error) {
      siteInfo = {
        ...siteInfo,
        description: getDescription(link.url),
        loading: false,
      };
    }
  }

  /**
   * 处理鼠标进入
   */
  function handleMouseEnter() {
    calculateExpandDirection();
    fetchSiteInfo();
    isExpanded = true;
  }

  /**
   * 处理鼠标离开
   */
  function handleMouseLeave() {
    isExpanded = false;
  }

  onMount(() => {
    calculateExpandDirection();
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
