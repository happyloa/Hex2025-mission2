<script setup lang="ts">
/**
 * @typedef {Object} Props
 * @property {string} title - 主要標題，會顯示於圖片右側的 H1 元素中
 * @property {string} subtitle - 副標題，會顯示於 H1 下方的段落文字
 * @property {Boolean} noIntro - 是否會被 Intro 元件給蓋到
 */
defineProps({
  title: {
    type: String,
    default: "請輸入標題",
  },
  subtitle: {
    type: String,
    default: "請輸入副標題",
  },
  noIntro: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <!-- 首屏橫幅：呈現個人品牌標題與代表圖 -->
  <section class="mx-auto flex max-w-[1920px] flex-col lg:flex-row">
    <figure class="w-full lg:w-1/2 lg:shrink-0">
      <picture>
        <source
          media="(max-width: 640px)"
          srcset="
            /mobile/home/hero-image.webp  375w,
            /desktop/home/hero-image.webp 960w
          "
          sizes="100vw"
          width="375"
          height="375"
        />
        <img
          src="/desktop/home/hero-image.webp"
          alt="人物形象照"
          width="960"
          height="834"
          class="h-auto w-full object-cover max-[640px]:aspect-square"
          loading="eager"
          fetchpriority="high"
          decoding="async"
        />
      </picture>
    </figure>
    <div
      class="min-w-0 flex-1 content-center bg-[url('/mobile/home/hero-deco.webp')] bg-cover text-blue md:bg-[url('/desktop/home/hero-deco.webp')] lg:px-12 lg:py-0 xl:px-20"
      :class="noIntro ? 'p-6' : 'px-6 pt-6 pb-[200px] lg:max-xl:pb-20'"
    >
      <h1
        class="mb-3 text-head-1-sm whitespace-nowrap max-[359px]:whitespace-normal xl:text-[clamp(3.25rem,6.25vw,7.5rem)]"
      >
        {{ title }}
      </h1>
      <p class="text-fs-3-bold break-keep lg:whitespace-nowrap">
        {{ subtitle }}
      </p>
    </div>
  </section>
</template>
