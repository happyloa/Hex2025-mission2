<script setup>
/**
 * @typedef {Object} Props
 * @property {Boolean} hidePreview - 隱藏摘要跟閱讀內文按鈕
 */
defineProps({
  hidePreview: {
    type: Boolean,
    default: false,
  },
  post: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <!-- 部落格主視覺：顯示傳入文章的封面、標題與摘要 -->
  <section
    v-if="post"
    class="mx-auto flex max-w-[1920px] flex-col border border-secondary lg:flex-row"
  >
    <figure class="w-full overflow-hidden lg:w-1/2 lg:shrink-0">
      <picture>
        <source
          media="(max-width: 768px)"
          :srcset="post.mobileCover"
          width="375"
          height="375"
        />
        <img
          :src="post.desktopCover"
          :alt="post.title + '文章圖片'"
          width="948"
          height="640"
          class="block aspect-[948/640] w-full object-cover transition-transform duration-300 ease-in-out hover:scale-110 hover:rotate-2 max-[768px]:aspect-square"
          :loading="hidePreview ? 'eager' : 'lazy'"
          :fetchpriority="hidePreview ? 'high' : 'auto'"
          decoding="async"
        />
      </picture>
    </figure>
    <div class="min-w-0 flex-1 content-center px-3 py-12 lg:px-6 lg:py-0">
      <time class="mb-1 block text-fs-6">
        {{ useFormatDate(post.date) }}
      </time>
      <ul class="mb-2 flex flex-wrap items-center gap-y-1">
        <li
          v-for="(tag, idx) in post.tags"
          :key="idx"
          class="text-fs-4 text-blue"
        >
          <span>{{ tag }}</span>
          <span v-if="idx < post.tags.length - 1" class="mx-1">x</span>
        </li>
        <li
          v-if="!hidePreview"
          class="ml-2 rounded-full bg-blue px-3 py-1.5 text-fs-6-bold text-white"
        >
          最新文章
        </li>
      </ul>
      <NuxtLink :to="post.slug" class="group block">
        <component :is="hidePreview ? 'h1' : 'h2'" class="mb-2 text-fs-3-bold">
          {{ post.title }}
        </component>
        <p
          v-if="!hidePreview"
          data-aos="fade-up"
          data-aos-delay="200"
          class="line-clamp | mb-4 text-fs-6 lg:max-w-[636px]"
        >
          {{ post.description }}
        </p>
        <span
          data-aos="fade-up"
          data-aos-delay="250"
          v-if="!hidePreview"
          class="inline-block rounded-full border border-black px-4 py-2 text-fs-6 text-content transition group-hover:bg-content group-hover:text-white"
        >
          閱讀內文
        </span>
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.line-clamp {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}
</style>
