<script>
  import { navLinks } from "$lib/data/navLinks.js";
  import NavSection from "$lib/components/NavSection.svelte";
  import Search from "$lib/components/Search.svelte";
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
      <Search />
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
      <div class="row dh">
        {#each navLinks as section, index}
          <NavSection {section} {index} />
        {/each}
      </div>
    </div>
  </div>
</div>

<footer class="footer text-center bg-white">
  <div class="container">
    <span id="hitokoto">@星云导航</span>
  </div>
</footer>
