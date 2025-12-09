<script>
  import NavCard from "./NavCard.svelte";

  /**
   * 导航分组组件
   * @type {{section: {title: string, links: Array<{name: string, url: string, icon: string}>}, index: number, hideTitle?: boolean}}
   */
  let { section, index, hideTitle = false } = $props();
</script>

<div class="nav-section" style="animation-delay: {index * 0.1}s">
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
    opacity: 0;
    animation: fadeInUp 0.6s ease forwards;
  }

  .nav-cards-container {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    width: 100%;
  }

  @media (max-width: 768px) {
    .nav-cards-container {
      padding: 0 15px;
    }
  }

  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
