<script setup lang="ts">
/**
 * @typedef {Object} Props
 * @property {Boolean} reverse - 是否將卡片內容翻轉顯示
 * @property {string} image - 圖片內容
 * @property {string} title - 服務內容標題
 * @property {string} description - 服務說明文字
 */
defineProps({
  reverse: {
    type: Boolean,
    default: false,
  },
  image: {
    type: String,
    default: "service1",
  },
  title: {
    type: String,
    default: "請輸入服務內容",
  },
  description: {
    type: String,
    default: "請輸入服務說明",
  },
});
</script>

<template>
  <!-- 服務卡片：切換左右配置展示每項服務內容 -->
  <article
    class="relative flex flex-col"
    :class="reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'"
  >
    <figure class="lg:w-[636px]">
      <picture>
        <source
          media="(max-width: 1023px)"
          :srcset="`/mobile/home/${image}.webp`"
          width="351"
          height="176"
        />
        <img
          :src="`/desktop/home/${image}.webp`"
          :alt="`${title}圖片`"
          width="636"
          height="320"
          class="h-auto w-full"
          loading="lazy"
          decoding="async"
        />
      </picture>
    </figure>
    <div
      class="top-1/2 w-full bg-white p-6 lg:absolute lg:max-w-[480px] lg:-translate-y-1/2"
      :class="reverse ? 'left-0' : 'right-0'"
    >
      <img
        src="/icon/dash.png"
        alt=""
        loading="lazy"
        width="40"
        height="40"
        decoding="async"
      />
      <h3 class="mb-2 text-fs-3-bold">{{ title }}</h3>
      <p class="text-fs-6 text-content">
        {{ description }}
      </p>
    </div>
  </article>
</template>
