<script setup lang="ts">
useSeoMeta({
  ogImage: "https://hex2025.worksbyaaron.com/ogImage.webp",
  twitterCard: "summary_large_image",
});
</script>

<template>
  <NuxtRouteAnnouncer />
  <a href="#main-content" class="skip-link">跳至主要內容</a>
  <LayoutHeader />
  <main id="main-content">
    <NuxtPage />
  </main>
  <LayoutFooter />
</template>
