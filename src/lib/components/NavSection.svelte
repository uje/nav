<script>
  import NavCard from "./NavCard.svelte";

  /**
   * 导航分组组件
   * @type {{section: {title: string, links: Array<{name: string, url: string, icon: string}>}, index: number, hideTitle?: boolean}}
   */
  let { section, index, hideTitle = false } = $props();
</script>

<div class="nav-section">
  {#if !hideTitle}
    <strong class="dhname" id={index + 1}>{section.title}</strong>
  {/if}
  <div class="nav-cards-container">
    {#each section.links as link, i}
      <NavCard {link} index={i} />
    {/each}
  </div>
</div>

<style>
  .nav-section {
    width: 100%;
    margin-bottom: 30px;
  }

  .nav-cards-container {
    display: flex;
    flex-wrap: wrap;
    justify-content: center; /* 让卡片在数量不足时居中对齐 */
    gap: 24px; /* 增大卡片之间的间隔 */
    width: 100%;
  }

  @media (max-width: 768px) {
    .nav-cards-container {
      padding: 0 15px;
      gap: 12px; /* 移动端减小间距以保证一行两个 */
    }
  }
</style>
