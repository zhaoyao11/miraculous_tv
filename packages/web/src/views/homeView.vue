<template>
  <div class="home">
    <!-- 视频列表 -->
    <a-spin :spinning="loading">
      <div
        v-if="videoList.length > 0"
        class="video-grid"
      >
        <VideoCard
          v-for="video in videoList"
          :key="video.id"
          :video="video"
        />
      </div>
      <a-empty
        v-else-if="!loading"
        description="暂无视频"
      />
    </a-spin>

    <!-- 分页 -->
    <div
      v-if="total > pageSize"
      class="pagination"
    >
      <a-pagination
        v-model:current="currentPage"
        :total="total"
        :page-size="pageSize"
        show-less-items
        @change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { videoApi } from '@/api';
import VideoCard from '@/components/videoCard.vue';
import type { Video } from '@miraculous-tv/shared';

const route = useRoute();
const videoList = ref<Video[]>([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = 12;
const total = ref(0);

/** 从路由 query 读取分类筛选（由 header 中的分类导航设置） */
function getCategoryId(): number {
  return Number(route.query.categoryId) || 0;
}

async function fetchVideos() {
  loading.value = true;
  try {
    const categoryId = getCategoryId();
    const result = await videoApi.getList({
      page: currentPage.value,
      pageSize,
      categoryId: categoryId || undefined,
      sort: 'latest',
    });
    videoList.value = result.list as Video[];
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

function handlePageChange(page: number) {
  currentPage.value = page;
  fetchVideos();
}

/** 路由 query 变化时重新加载视频（分类切换 / 页面刷新） */
watch(
  () => route.query.categoryId,
  () => {
    currentPage.value = 1;
    fetchVideos();
  },
);

onMounted(fetchVideos);
</script>

<style scoped>
.home {
  width: 100%;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}

.pagination {
  margin-top: 32px;
  display: flex;
  justify-content: center;
}
</style>
