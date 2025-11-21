<script>
  import { navLinks } from "$lib/data/navLinks.js";

  let isModalOpen = $state(false);
  let searchKeyword = $state("");
  let currentSelectedIndex = $state(0);
  /** @type {HTMLInputElement | undefined} */
  let searchInput;

  // 构建搜索数据
  const searchData = navLinks.flatMap((section) =>
    section.links.map((link) => ({
      name: link.name,
      url: link.url,
      icon: link.icon || "fa-solid fa-globe",
      category: section.title,
    }))
  );

  // 过滤搜索结果
  const filteredResults = $derived(
    searchKeyword.trim()
      ? searchData
          .filter(
            (item) =>
              item.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
              item.category.toLowerCase().includes(searchKeyword.toLowerCase())
          )
          .slice(0, 10)
      : []
  );

  // 打开搜索弹窗
  function openModal() {
    isModalOpen = true;
    document.body.style.overflow = "hidden";
    setTimeout(() => searchInput?.focus(), 100);
  }

  // 关闭搜索弹窗
  function closeModal() {
    isModalOpen = false;
    document.body.style.overflow = "";
    searchKeyword = "";
    currentSelectedIndex = 0;
  }

  // 键盘导航
  /** @param {KeyboardEvent} e */
  function handleKeydown(e) {
    if (!isModalOpen || filteredResults.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      currentSelectedIndex =
        (currentSelectedIndex + 1) % filteredResults.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      currentSelectedIndex =
        (currentSelectedIndex - 1 + filteredResults.length) %
        filteredResults.length;
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredResults[currentSelectedIndex]) {
        window.open(filteredResults[currentSelectedIndex].url, "_blank");
        closeModal();
      }
    } else if (e.key === "Escape") {
      closeModal();
    }
  }

  // 点击结果项
  /** @param {string} url */
  function handleResultClick(url) {
    window.open(url, "_blank");
    closeModal();
  }

  // 重置选中索引
  $effect(() => {
    if (searchKeyword) {
      currentSelectedIndex = 0;
    }
  });
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- 搜索触发按钮 -->
<button class="search-trigger" onclick={openModal} aria-label="打开搜索">
  <i class="fa-solid fa-magnifying-glass"></i>
  <span>搜索</span>
</button>

<!-- 搜索弹窗 -->
{#if isModalOpen}
  <div class="search-modal active">
    <div
      class="search-modal-overlay"
      onclick={closeModal}
      role="button"
      tabindex="-1"
      aria-label="关闭搜索"
    ></div>
    <div class="search-modal-content">
      <div class="search-modal-header">
        <input
          bind:this={searchInput}
          bind:value={searchKeyword}
          type="text"
          class="search-modal-input"
          placeholder="搜索导航链接..."
          autocomplete="off"
        />
        <button
          class="search-modal-close"
          onclick={closeModal}
          aria-label="关闭搜索"
        >
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="search-results">
        {#if !searchKeyword.trim()}
          <div class="search-empty">请输入关键词进行搜索</div>
        {:else if filteredResults.length === 0}
          <div class="search-empty">未找到相关结果</div>
        {:else}
          {#each filteredResults as item, index}
            <div
              class="search-result-item {index === currentSelectedIndex
                ? 'selected'
                : ''}"
              onclick={() => handleResultClick(item.url)}
              role="button"
              tabindex="0"
              onkeydown={(e) =>
                e.key === "Enter" && handleResultClick(item.url)}
            >
              <i class="{item.icon} search-result-icon"></i>
              <div class="search-result-info">
                <div class="search-result-name">{item.name}</div>
                <div class="search-result-category">{item.category}</div>
              </div>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}

<style>
  /* 组件样式继承自全局 CSS */
</style>
