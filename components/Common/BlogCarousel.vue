<script setup lang="ts">
/* ---------- 1. 讀取文章 ---------- */
const { data: posts } = await useAsyncData("blog-carousel", () =>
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
    .limit(10)
    .all(),
);

/* ---------- 2. DOM 參考 & 狀態 ---------- */
const container = ref<HTMLElement | null>(null);
const trackRef = ref<HTMLElement | null>(null);
const slideWidth = ref(0);
const isMounted = ref(false); // 未執行 JS 時，畫面外的卡片仍可操作
let resizeObserver: ResizeObserver | undefined;
let resizeFrame = 0;

/* ---------- 3. 依斷點決定一次顯示張數 ---------- */
const perView = ref(1);

/* ---------- 4. 直接使用文章陣列 ---------- */
const slides = computed(() => posts.value ?? []);

/* ---------- 5. 目前起始索引 ---------- */
const current = ref(0);

/* ---------- 6. 斷點切換時調整 ---------- */
/* ---------- 7. 計算尺寸 ---------- */
function updateDims() {
  perView.value = window.matchMedia("(min-width: 1024px)").matches
    ? 3
    : window.matchMedia("(min-width: 640px)").matches
      ? 2
      : 1;
  if (container.value) {
    slideWidth.value = container.value.clientWidth / perView.value;
  }
  current.value = Math.min(
    current.value,
    Math.max(0, slides.value.length - perView.value),
  );
}

/* ---------- 8. Prev / Next ---------- */
function next() {
  if (!isLast.value) current.value++;
}
function prev() {
  if (!isFirst.value) current.value--;
}
async function keyHandler(e: KeyboardEvent) {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    const slide = (e.target as HTMLElement).closest("li");
    if (e.key === "ArrowLeft") prev();
    else next();
    // 焦點所在的卡片移出畫面後會變成 inert，把焦點交回輪播容器
    await nextTick();
    if (slide?.inert) container.value?.focus({ preventScroll: true });
  }
}

/* ---------- 9. 拖曳狀態 ---------- */
const isDragging = ref(false);
const startX = ref(0);
const dragDelta = ref(0);
const enableTran = ref(true);

const movedEnough = ref(false); // 達到拖曳門檻？
let dragStartPx = 8; // 拖曳門檻
const capturedId = ref<number | null>(null); // 目前是否有 capture

function onPointerDown(e: PointerEvent) {
  if (!e.isPrimary || e.button !== 0) return;
  isDragging.value = true;
  startX.value = e.clientX;
  dragDelta.value = 0;
  movedEnough.value = false;
  enableTran.value = false;
  dragStartPx = e.pointerType === "mouse" ? 8 : 14;
  capturedId.value = null;
}

function onPointerMove(e: PointerEvent) {
  if (!isDragging.value) return;
  dragDelta.value = e.clientX - startX.value;

  // 一旦判定為拖曳，這時才開始 capture，確保之後 move/up 都穩定送到軌道
  if (!movedEnough.value && Math.abs(dragDelta.value) >= dragStartPx) {
    movedEnough.value = true;
    if (capturedId.value == null) {
      trackRef.value?.setPointerCapture(e.pointerId);
      capturedId.value = e.pointerId;
    }
  }
}

function onPointerUp(e: PointerEvent) {
  if (!isDragging.value) return;
  isDragging.value = false;
  enableTran.value = true;

  if (e.type === "pointerup") {
    const threshold = slideWidth.value / 4;
    if (dragDelta.value > threshold && !isFirst.value) {
      prev();
    } else if (dragDelta.value < -threshold && !isLast.value) {
      next();
    }
  }

  dragDelta.value = 0;

  // 只有在真的有 capture 時才釋放
  if (capturedId.value != null) {
    try {
      trackRef.value?.releasePointerCapture(capturedId.value);
    } catch {}
    capturedId.value = null;
  }

  movedEnough.value = false;
}

/* ---------- 10. mounted / unmounted ---------- */
onMounted(() => {
  updateDims();
  isMounted.value = true;
  resizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(updateDims);
  });
  if (container.value) resizeObserver.observe(container.value);
});
onUnmounted(() => {
  resizeObserver?.disconnect();
  cancelAnimationFrame(resizeFrame);
});

/* ---------- 11. 軌道樣式 ---------- */
const offsetX = computed(
  () => -current.value * slideWidth.value + dragDelta.value,
);
const trackStyle = computed(() => ({
  transform: `translateX(${offsetX.value}px)`,
  transition: enableTran.value ? "transform .5s ease" : "none",
}));

/* ---------- 12. 邊界判斷 ---------- */
const isFirst = computed(() => current.value === 0);
const isLast = computed(
  () => current.value >= slides.value.length - perView.value,
);
</script>

<template>
  <!-- 文章輪播：滑動瀏覽近期文章並支援拖曳操作 -->
  <div
    ref="container"
    role="region"
    aria-label="部落格精選"
    aria-roledescription="輪播"
    tabindex="0"
    class="relative -mx-3 pb-[76px] 2xl:pb-0"
    @keydown="keyHandler"
  >
    <!-- 上一張按鈕 -->
    <button
      class="absolute right-20 bottom-0 z-10 h-[44px] w-[44px] rounded-full shadow-sm transition-all 2xl:top-1/2 2xl:-left-12 2xl:-translate-y-1/2"
      :class="{
        'pointer-events-none opacity-25': isFirst,
        'opacity-100': !isFirst,
      }"
      @click="prev"
      :disabled="isFirst"
    >
      <img
        src="/icon/left-arrow.webp"
        alt="上一張"
        loading="lazy"
        width="44"
        height="44"
        decoding="async"
      />
    </button>
    <!-- 下一張按鈕 -->
    <button
      class="absolute right-3 bottom-0 z-10 h-[44px] w-[44px] rounded-full shadow-sm transition-all 2xl:top-1/2 2xl:-right-12 2xl:-translate-y-1/2"
      :class="{
        'pointer-events-none opacity-25': isLast,
        'opacity-100': !isLast,
      }"
      @click="next"
      :disabled="isLast"
    >
      <img
        src="/icon/right-arrow.webp"
        alt="下一張"
        loading="lazy"
        width="44"
        height="44"
        decoding="async"
      />
    </button>

    <div class="overflow-hidden">
      <!-- 輪播軌道 -->
      <ul
        ref="trackRef"
        class="flex cursor-grab select-none active:cursor-grabbing"
        :style="trackStyle"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @pointerleave="onPointerUp"
        @dragstart.prevent
        style="touch-action: pan-y"
      >
        <li
          v-for="(post, idx) in slides"
          :key="idx"
          :inert="isMounted && (idx < current || idx >= current + perView)"
          class="w-full shrink-0 px-3 sm:w-1/2 lg:w-1/3"
        >
          <CommonPostCard
            :post="post"
            :is-latest="idx === 0"
            image-class="aspect-[3/2] object-cover lg:aspect-[16/9]"
            tags-class="mb-1"
            draggable="false"
          />
        </li>
      </ul>
    </div>
  </div>
</template>
