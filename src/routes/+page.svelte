<script>
  import { navLinks } from "$lib/data/navLinks.js";
  import NavSection from "$lib/components/NavSection.svelte";
  import Search from "$lib/components/Search.svelte";
  import ThemeToggle from "$lib/components/ThemeToggle.svelte";

  // Extract categories from navLinks
  const categories = navLinks.map((section) => section.title);

  // State for selected category - default to "在线影视"
  let selectedCategory = $state("在线影视");

  // Filter sections based on selected category
  const filteredSections = $derived(
    navLinks.filter((section) => section.title === selectedCategory),
  );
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

      <!-- Category Navigation in Header -->
      <div class="category-tabs">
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

      <Search />
      <ThemeToggle />
    </div>
  </div>
  <div class="not_operational"></div>
</header>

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

<style>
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
    gap: 50px;
    flex-wrap: wrap;
  }

  :global(header .logo) {
    flex-shrink: 0;
  }

  .category-tabs {
    display: flex;
    gap: 30px;
    overflow-x: auto;
    flex: 1;
    max-width: 600px;
    scrollbar-width: thin;
    scrollbar-color: rgba(79, 172, 254, 0.3) transparent;
    padding: 5px 0;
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
    padding: 6px 16px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 600;
    color: var(--category-tab-color);
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    white-space: nowrap;
    letter-spacing: 0.3px;
    background: none;
    border: none;
  }

  .category-tab:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(79, 172, 254, 0.3);
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }

  .category-tab.active {
    background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
    color: white;
    border-color: rgba(79, 172, 254, 0.5);
    box-shadow: 0 2px 10px rgba(79, 172, 254, 0.4);
  }

  @media (max-width: 1024px) {
    .category-tabs {
      max-width: 400px;
    }
  }

  @media (max-width: 768px) {
    :global(#content .content-box) {
      padding: 0 15px;
    }

    :global(header .main) {
      gap: 10px;
    }

    .category-tabs {
      order: 3;
      width: 100%;
      max-width: 100%;
      margin-top: 5px;
    }

    .category-tab {
      padding: 5px 12px;
      font-size: 12px;
    }
  }
</style>
