<script>
  import NavCard from "./NavCard.svelte";

  /**
   * 导航分组组件
   * @type {{section: {title: string, links: Array<{name: string, url: string, icon: string}>}, index: number}}
   */
  let { section, index } = $props();
</script>

<div class="col-sm-6 col-md-4 mb-4 dh" style="animation-delay: {index * 0.1}s">
  <div class="row">
    <div class="col-xs-12">
      <strong class="dhname" id={index + 1}>{section.title}</strong>
    </div>
    {#each section.links as link, i}
      <div class="col-xs-4">
        <NavCard {link} index={i} />
      </div>
    {/each}
  </div>
</div>

<style>
  /* 组件样式继承自全局 CSS */
</style>
