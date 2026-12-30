<script setup lang="ts">
const socials = [
  { icon: "youtube", name: "YouTube" },
  { icon: "podcast", name: "Podcast" },
  { icon: "facebook", name: "Facebook" },
  { icon: "linkedin", name: "LinkedIn" },
  { icon: "instagram", name: "Instagram" },
];
</script>

<template>
  <!-- 社群連結列：集中管理所有社群網站的導向按鈕 -->
  <ul class="flex gap-1">
    <li
      v-for="{ icon, name } in socials"
      :key="icon"
      class="transition-all hover:-translate-y-1"
    >
      <a href="#" target="_blank"
        ><img
          :src="`/icon/${icon}.webp`"
          :alt="name"
          loading="lazy"
          width="44"
          height="44"
          decoding="async"
      /></a>
    </li>
  </ul>
</template>
