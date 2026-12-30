<script setup lang="ts">
// 定義 ProseA 會收到的 props，對應 Markdown 語法裡的 [text](href){target=_blank} 等
const props = defineProps<{
  href: string;
  target?: "_blank" | "_self" | "_parent" | "_top";
  rel?: string;
}>();

// 只有 http(s) 連結才另開分頁，mailto: 等連結維持瀏覽器預設行為
const isExternal = /^https?:/.test(props.href);
</script>

<template>
  <!-- 文章連結：依據內外部連結自動切換 NuxtLink 或 <a> -->
  <!-- 如果 href 是以 "/" 開頭，就當成內部路由，使用 NuxtLink -->
  <NuxtLink
    v-if="props.href.startsWith('/')"
    :to="props.href"
    class="text-fs-6 text-blue hover:underline"
  >
    <slot />
  </NuxtLink>

  <!-- 否則用 <a> 並支援 target -->
  <a
    v-else
    :href="props.href"
    :target="props.target || (isExternal ? '_blank' : undefined)"
    :rel="
      isExternal
        ? [props.rel, 'noopener noreferrer'].filter(Boolean).join(' ')
        : props.rel
    "
    class="text-fs-6 text-blue hover:underline"
  >
    <slot />
  </a>
</template>
