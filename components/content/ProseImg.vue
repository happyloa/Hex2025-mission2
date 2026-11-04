<script setup lang="ts">
/**
 * Nuxt Content 傳進來的 props：
 * - src：Markdown 圖片路徑
 * - alt：替代文字
 */
const props = defineProps<{
  src: string;
  alt?: string;
}>();

const mobileSrc = computed(() => {
  return props.src.includes("/desktop/")
    ? props.src.replace("/desktop/", "/mobile/")
    : props.src;
});
</script>

<template>
  <!-- 文章圖片：提供桌機與行動版切換的圖片來源 -->
  <figure class="mb-6">
    <picture>
      <source
        media="(max-width: 768px)"
        :srcset="mobileSrc"
        width="351"
        height="320"
      />
      <img
        class="block h-auto w-full"
        width="636"
        height="320"
        loading="lazy"
        decoding="async"
        :src="props.src"
        :alt="props.alt || ''"
      />
    </picture>
  </figure>
</template>
