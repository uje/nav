<script>
  import { inject } from "@vercel/analytics";
  import { injectSpeedInsights } from "@vercel/speed-insights/sveltekit-next";
  import "../app.scss";

  // 注入 Vercel Analytics
  inject();

  // 注入 Speed Insights
  injectSpeedInsights();
</script>

<slot />
