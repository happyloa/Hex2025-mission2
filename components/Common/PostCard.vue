<script setup lang="ts">
import type { BlogCollectionItem } from "@nuxt/content";

/**
 * @typedef {Object} Props
 * @property {Object} post - 文章資料
 * @property {Boolean} isLatest - 是否顯示最新文章標籤
 * @property {string} imageClass - 封面圖片的額外 class
 * @property {string} tagsClass - 標籤列的額外 class
 */
defineProps<{
  post: Pick<
    BlogCollectionItem,
    | "title"
    | "description"
    | "date"
    | "desktopCover"
    | "mobileCover"
    | "slug"
    | "tags"
    | "isPopular"
  >;
  isLatest?: boolean;
  imageClass?: string;
  tagsClass?: string;
}>();
</script>

<template>
  <!-- 文章卡片：顯示封面、日期、標籤與摘要，整張卡片連往文章 -->
  <NuxtLink :to="post.slug">
    <article class="group">
      <figure class="mb-4 overflow-hidden border border-bgc-dark">
        <picture>
          <source
            media="(max-width: 1024px)"
            :srcset="post.mobileCover"
            width="351"
            height="200"
          />
          <img
            :src="post.desktopCover"
            :alt="post.title + '文章圖片'"
            width="416"
            height="200"
            class="block w-full transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:rotate-2"
            :class="imageClass"
            loading="lazy"
            decoding="async"
          />
        </picture>
      </figure>
      <time class="mb-1 text-fs-6">{{ useFormatDate(post.date) }}</time>
      <ul class="flex flex-wrap gap-x-2 gap-y-1" :class="tagsClass">
        <li v-for="tag in post.tags" :key="tag" class="text-fs-4 text-blue">
          #{{ tag }}
        </li>
        <li
          v-if="post.isPopular"
          class="rounded-full bg-blue px-3 py-1.5 text-fs-6-bold text-white"
        >
          人氣文章
        </li>
        <li
          v-if="isLatest"
          class="rounded-full bg-blue px-3 py-1.5 text-fs-6-bold text-white"
        >
          最新文章
        </li>
      </ul>
      <h3 class="mb-2 text-fs-3-bold">{{ post.title }}</h3>
      <p class="mb-4 line-clamp-2 text-fs-6 text-content">
        {{ post.description }}
      </p>
      <span
        class="inline-block rounded-full border border-black px-4 py-2 text-fs-6 text-content transition group-hover:bg-content group-hover:text-white"
      >
        閱讀內文
      </span>
    </article>
  </NuxtLink>
</template>
