<script>
  import { onMount } from "svelte";
  import { navLinks } from "$lib/data/navLinks.js";
  import NavSection from "$lib/components/NavSection.svelte";
  import Search from "$lib/components/Search.svelte";
  import ThemeToggle from "$lib/components/ThemeToggle.svelte";
  import PWANotification from "$lib/components/PWANotification.svelte";
  import { registerServiceWorker, checkPWAInstallable } from "$lib/pwa.js";

  // Extract categories from navLinks
  const categories = navLinks.map((section) => section.title);

  // State for selected category - default to "在线影视"
  let selectedCategory = $state("在线影视");

  // State for mobile category menu
  let isCategoryMenuOpen = $state(false);
  let showCategorySheet = $state(false);

  // Filter sections based on selected category
  const filteredSections = $derived(
    navLinks.filter((section) => section.title === selectedCategory),
  );

  // Toggle category menu
  function toggleCategoryMenu() {
    if (!isCategoryMenuOpen) {
      // Opening
      showCategorySheet = true;
      setTimeout(() => {
        isCategoryMenuOpen = true;
      }, 10);
      document.body.style.overflow = "hidden";
    } else {
      // Closing
      isCategoryMenuOpen = false;
      setTimeout(() => {
        showCategorySheet = false;
        document.body.style.overflow = "";
      }, 300);
    }
  }

  // Select category and close menu
  /**
   * @param {string} category
   */
  function selectCategory(category) {
    selectedCategory = category;
    toggleCategoryMenu();
  }

  // Close menu when clicking overlay
  function closeCategoryMenu() {
    toggleCategoryMenu();
  }

  // Initialize PWA on mount
  onMount(() => {
    // Register Service Worker
    registerServiceWorker();

    // Check PWA installability
    checkPWAInstallable();
  });
</script>

<svelte:head>
  <title>星云导航</title>
  <meta name="keywords" content="星云导航,导航,网址导航" />
  <meta name="description" content="星云导航 - 发现互联网优质资源" />
</svelte:head>

<header>
  <div class="container content-box">
    <div class="main">
      <h1 class="logo">
        <a href="/">
          <img src="/favicon.svg" alt="星云导航" />
          <span>星云导航</span>
        </a>
      </h1>

      <!-- Desktop Category Navigation -->
      <div class="category-tabs desktop-only">
        {#each categories as category}
          <button
            class="category-tab"
            class:active={selectedCategory === category}
            onclick={() => (selectedCategory = category)}
          >
            {category}
          </button>
        {/each}
      </div>

      <!-- Mobile Right Icons -->
      <div class="header-actions">
        <Search />
        <ThemeToggle />
        <!-- Mobile Category Menu Button -->
        <button
          class="mobile-category-trigger mobile-only"
          onclick={toggleCategoryMenu}
          aria-label="打开分类菜单"
        >
          <i class="fa-solid fa-bars"></i>
        </button>
      </div>
    </div>
  </div>
  <div class="not_operational"></div>
</header>

<!-- Mobile Category Action Sheet -->
{#if showCategorySheet}
  <div class="category-action-sheet" class:active={isCategoryMenuOpen}>
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <div
      class="action-sheet-overlay"
      onclick={closeCategoryMenu}
      role="button"
      tabindex="-1"
      aria-label="关闭分类菜单"
    ></div>
    <div class="action-sheet-content">
      <div class="action-sheet-header">
        <h3>选择分类</h3>
        <button
          class="action-sheet-close"
          onclick={closeCategoryMenu}
          aria-label="关闭"
        >
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="action-sheet-body">
        {#each categories as category}
          <button
            class="action-sheet-item"
            class:active={selectedCategory === category}
            onclick={() => selectCategory(category)}
          >
            <span>{category}</span>
            {#if selectedCategory === category}
              <i class="fa-solid fa-check"></i>
            {/if}
          </button>
        {/each}
      </div>
    </div>
  </div>
{/if}

<div
  id="content"
  data-customize="true"
  data-customtheme="true"
  class="default-bg"
>
  <div class="main-index">
    <div class="container content-box">
      <div class="nav-sections-wrapper">
        {#each filteredSections as section, index}
          <NavSection {section} {index} hideTitle={true} />
        {/each}
      </div>
    </div>
  </div>
</div>

<footer class="footer text-center bg-white">
  <div class="container"></div>
</footer>

<!-- PWA Notification Component -->
<PWANotification />

<style>
  /* Desktop/Mobile visibility toggles */
  .desktop-only {
    display: flex !important;
  }

  .mobile-only {
    display: none !important;
  }

  @media (max-width: 768px) {
    .desktop-only {
      display: none !important;
    }

    .mobile-only {
      display: flex !important;
    }
  }

  /* Header Actions Container */
  .header-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-left: auto; /* 右对齐 */
    flex-shrink: 0; /* 防止被压缩 */
  }

  /* Mobile Category Trigger Button */
  .mobile-category-trigger {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 8px;
    color: var(--text-main);
    font-size: 18px;
    cursor: pointer;
    transition: all 0.3s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .mobile-category-trigger:active {
    transform: scale(0.95);
    background: var(--card-hover-bg);
  }

  /* Category Action Sheet */
  .category-action-sheet {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 10000;
    display: flex;
    align-items: flex-end;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;
  }

  .category-action-sheet.active {
    opacity: 1;
    pointer-events: all;
  }

  .action-sheet-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  .action-sheet-content {
    position: relative;
    width: 100%;
    max-height: 70vh;
    background: var(--card-bg);
    border-radius: 20px 20px 0 0;
    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
    transform: translateY(100%);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    overflow: hidden;
  }

  .category-action-sheet.active .action-sheet-content {
    transform: translateY(0);
  }

  .action-sheet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px;
    border-bottom: 1px solid var(--card-border);
  }

  .action-sheet-header h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    color: var(--text-main);
  }

  .action-sheet-close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: none;
    border: none;
    border-radius: 50%;
    color: var(--text-secondary);
    font-size: 20px;
    cursor: pointer;
    transition: all 0.2s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .action-sheet-close:active {
    background: var(--card-hover-bg);
    transform: scale(0.9);
  }

  .action-sheet-body {
    max-height: calc(70vh - 73px);
    overflow-y: auto;
    padding: 8px;
    -webkit-overflow-scrolling: touch;
  }

  .action-sheet-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 16px 20px;
    background: none;
    border: none;
    border-radius: 12px;
    color: var(--text-main);
    font-size: 16px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition: all 0.2s ease;
    -webkit-tap-highlight-color: transparent;
    margin-bottom: 4px;
  }

  .action-sheet-item:active {
    background: var(--card-hover-bg);
    transform: scale(0.98);
  }

  .action-sheet-item.active {
    background: linear-gradient(
      90deg,
      rgba(79, 172, 254, 0.1) 0%,
      rgba(0, 242, 254, 0.1) 100%
    );
    color: #4facfe;
    font-weight: 600;
  }

  .action-sheet-item i {
    font-size: 18px;
    color: #4facfe;
  }

  :global(#content .content-box) {
    max-width: 100%;
    width: 100%;
    padding: 0 30px;
  }

  .nav-sections-wrapper {
    width: 100%;
  }

  :global(header .main) {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  :global(header .logo) {
    flex-shrink: 0;
  }

  .category-tabs {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    overflow-y: hidden;
    flex: 1;
    max-width: 600px;
    scrollbar-width: thin;
    scrollbar-color: rgba(79, 172, 254, 0.3) transparent;
    padding: 5px 0;
    -webkit-overflow-scrolling: touch;
    scroll-behavior: smooth;
  }

  .category-tabs::-webkit-scrollbar {
    height: 4px;
  }

  .category-tabs::-webkit-scrollbar-track {
    background: transparent;
  }

  .category-tabs::-webkit-scrollbar-thumb {
    background: rgba(79, 172, 254, 0.3);
    border-radius: 2px;
  }

  .category-tab {
    flex-shrink: 0;
    padding: 8px 18px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 600;
    color: var(--category-tab-color);
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    white-space: nowrap;
    letter-spacing: 0.3px;
    background: none;
    border: none;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
  }

  .category-tab:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(79, 172, 254, 0.3);
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }

  .category-tab:active {
    transform: scale(0.95);
  }

  .category-tab.active {
    background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
    color: white;
    box-shadow: 0 2px 10px rgba(79, 172, 254, 0.4);
  }

  @media (max-width: 1024px) {
    .category-tabs {
      max-width: 450px;
    }
  }

  @media (max-width: 768px) {
    :global(#content .content-box) {
      padding: 0;
    }

    .header-actions {
      gap: 6px; /* 进一步减小间距 */
    }

    .mobile-category-trigger {
      width: 34px;
      height: 34px;
      font-size: 16px;
    }
  }

  @media (max-width: 480px) {
    .mobile-category-trigger {
      width: 32px;
      height: 32px;
      font-size: 16px;
    }

    .header-actions {
      gap: 6px; /* 更小的间距 */
    }
  }
</style>
