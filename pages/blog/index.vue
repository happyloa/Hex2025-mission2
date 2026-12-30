<script setup>
useSeoMeta({
  title: "部落格 | 體驗營最終任務 - 個人品牌網站",
  ogTitle: "部落格 | 體驗營最終任務 - 個人品牌網站",
  description:
    "Alyse Wang — 專精於 React 與 Vue 的前端工程師與技術顧問，提供履歷健檢、線上諮詢、實務開發與企業內訓等專業服務，幫助你提升技術力與職涯競爭力。",
  ogDescription:
    "Alyse Wang — 專精於 React 與 Vue 的前端工程師與技術顧問，提供履歷健檢、線上諮詢、實務開發與企業內訓等專業服務，幫助你提升技術力與職涯競爭力。",
});

// 從 Content API 讀出的所有文章
const { data: posts } = await useAsyncData("posts", () =>
  queryCollection("blog")
    .select(
      "title",
      "description",
      "date",
      "desktopCover",
      "mobileCover",
      "slug",
      "tags",
      "isPopular",
    )
    .order("date", "DESC")
    .all(),
);

// 搜尋關鍵字
const searchTerm = ref("");

// 計算篩選後的文章清單（大小寫不分）
const filteredPosts = computed(() => {
  const list = posts.value ?? [];
  const key = searchTerm.value.trim().toLowerCase();
  // 1. 如果沒有關鍵字，排除已顯示在主視覺的最新一筆
  if (!key) return list.slice(1);
  // 2. 有關鍵字時，搜尋所有文章
  return list.filter((post) => post.title.toLowerCase().includes(key));
});
</script>

<template>
  <CommonHero noIntro title="BLOG" subtitle="前端工程師 & 職涯諮詢師" />
  <CommonHeroBlog v-if="posts?.[0]" :post="posts[0]" isLatest />
  <LayoutContainer>
    <div data-aos="fade-up" class="relative mb-10">
      <img
        src="/icon/search.webp"
        alt="搜尋"
        class="absolute top-1/2 left-4 -translate-y-1/2"
        loading="lazy"
        width="24"
        height="24"
        decoding="async"
      />
      <input
        v-model="searchTerm"
        type="text"
        name="search"
        id="search"
        aria-label="搜尋文章"
        placeholder="搜尋你感興趣的文章"
        class="w-full rounded-full border border-content py-4 pr-12 pl-[50px] text-fs-6 text-content placeholder:text-content sm:max-w-[416px]"
      />
    </div>
    <div class="mb-10" data-testid="blog-results">
      <ul
        v-if="filteredPosts.length > 0"
        class="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-20"
      >
        <li
          v-for="(post, index) in filteredPosts"
          :key="post.slug"
          data-aos="fade-up"
          :data-aos-delay="index === 0 ? 0 : index * 50"
        >
          <CommonPostCard :post="post" />
        </li>
      </ul>
      <p v-else class="py-10 text-center text-fs-2 text-content">
        沒有找到符合「{{ searchTerm }}」的文章，請試試其他關鍵字。
      </p>
    </div>
    <nav class="mx-auto max-w-[328px] rounded-full bg-white px-5 py-4">
      <ul class="flex justify-between text-center text-fs-6 text-content">
        <li>
          <img
            src="/icon/prev.webp"
            alt="上一頁"
            class="cursor-pointer"
            loading="lazy"
            width="24"
            height="24"
            decoding="async"
          />
        </li>
        <li class="w-10 cursor-pointer text-blue" aria-current="page">1</li>
        <li class="w-10 cursor-pointer">2</li>
        <li class="w-10 cursor-pointer">3</li>
        <li class="w-10 cursor-pointer">4</li>
        <li class="w-10 cursor-pointer">5</li>
        <li class="w-10 cursor-pointer">...</li>
        <li>
          <img
            src="/icon/next.webp"
            alt="下一頁"
            class="cursor-pointer"
            loading="lazy"
            width="24"
            height="24"
            decoding="async"
          />
        </li>
      </ul>
    </nav>
  </LayoutContainer>
  <CommonSocialLinks />
</template>
