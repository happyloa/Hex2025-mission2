<script setup>
import { NuxtLink } from "#components";

const route = useRoute();

definePageMeta({
  key: (currentRoute) => currentRoute.path,
});

// 用 useAsyncData + queryCollection 拿單篇文章
//   - .path() 直接過濾 collection 裡 path 等於 route.path 的文件
//   - .first() 把結果回傳成一個物件而不是陣列
const { data: post } = await useAsyncData(
  `post-${route.path}`,
  () => queryCollection("blog").path(route.path).first(),
  {
    watch: [() => route.path],
  },
);

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: "Article not found" });
}

useSeoMeta({
  title: `${post.value.title} | 體驗營最終任務 - 個人品牌網站`,
  ogTitle: post.value.title,
  description: post.value.description,
  ogDescription: post.value.description,
});

// 抓取所有文章列表，依日期由新到舊排序，用於計算上一篇 / 下一篇
const { data: postList } = await useAsyncData(
  "post-surroundings",
  () =>
    queryCollection("blog")
      .select("slug", "path", "date")
      .order("date", "DESC")
      .all(),
  {
    default: () => [],
  },
);

const currentIndex = computed(() =>
  (postList.value ?? []).findIndex(
    (item) => item.slug === route.path || item.path === route.path,
  ),
);

const prevItem = computed(() => {
  const index = currentIndex.value;
  if (index === -1) return null;
  return postList.value?.[index + 1] ?? null;
});

const nextItem = computed(() => {
  const index = currentIndex.value;
  if (index <= 0) return null;
  return postList.value?.[index - 1] ?? null;
});
</script>

<template>
  <CommonHeroBlog :post="post" :isLatest="currentIndex === 0" hidePreview />
  <LayoutContainer>
    <!-- 正文，ContentRenderer 會自動把 Markdown 轉成 HTML + Vue 元件 -->
    <ContentRenderer
      :value="post"
      tag="article"
      class="prose mx-auto mb-12 max-w-[636px]"
    />
    <nav
      data-aos="fade-up"
      class="mx-auto flex max-w-[636px] flex-wrap items-center justify-between gap-6 text-fs-6 whitespace-nowrap text-content"
    >
      <!-- 沒有上一篇 / 下一篇時改用 span，顯示但不可點也不可聚焦 -->
      <component
        :is="prevItem ? NuxtLink : 'span'"
        :to="prevItem?.slug"
        :role="prevItem ? undefined : 'link'"
        :aria-disabled="prevItem ? undefined : true"
        class="flex items-center gap-1 rounded-full border border-black px-4 py-2 transition-all hover:-translate-x-1"
        :class="prevItem ? '' : 'pointer-events-none opacity-25'"
      >
        <img
          src="/icon/prev.webp"
          alt=""
          loading="lazy"
          width="24"
          height="24"
          decoding="async"
        />
        上一篇
      </component>
      <component
        :is="nextItem ? NuxtLink : 'span'"
        :to="nextItem?.slug"
        :role="nextItem ? undefined : 'link'"
        :aria-disabled="nextItem ? undefined : true"
        class="flex items-center gap-1 rounded-full border border-black px-4 py-2 transition-all hover:translate-x-1"
        :class="nextItem ? '' : 'pointer-events-none opacity-25'"
      >
        下一篇
        <img
          src="/icon/next.webp"
          alt=""
          loading="lazy"
          width="24"
          height="24"
          decoding="async"
        />
      </component>
    </nav>
  </LayoutContainer>
  <CommonSocialLinks />
</template>
