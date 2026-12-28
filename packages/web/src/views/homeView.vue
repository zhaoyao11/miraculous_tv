<template>
  <div class="home">
    <!-- 分类筛选 -->
    <div class="category-bar">
      <a-radio-group
        v-model:value="selectedCategoryId"
        button-style="solid"
        @change="handleCategoryChange"
      >
        <a-radio-button :value="0">
          全部
        </a-radio-button>
        <a-radio-button
          v-for="cat in categories"
          :key="cat.id"
          :value="cat.id"
        >
          {{ cat.name }}
        </a-radio-button>
      </a-radio-group>
    </div>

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
import { ref, onMounted } from 'vue';
import { videoApi, categoryApi } from '@/api';
import VideoCard from '@/components/videoCard.vue';
import type { Video, Category } from '@miraculous-tv/shared';

const categories = ref<Category[]>([]);
const videoList = ref<Video[]>([]);
const loading = ref(false);
const selectedCategoryId = ref(0);
const currentPage = ref(1);
const pageSize = 12;
const total = ref(0);

async function fetchCategories() {
  try {
    categories.value = await categoryApi.findAll();
  } catch {
    // 忽略错误，分类不是必须的
  }
}

async function fetchVideos() {
  loading.value = true;
  try {
    const result = await videoApi.getList({
      page: currentPage.value,
      pageSize,
      categoryId: selectedCategoryId.value || undefined,
      sort: 'latest',
    });
    videoList.value = result.list as Video[];
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

function handleCategoryChange() {
  currentPage.value = 1;
  fetchVideos();
}

function handlePageChange(page: number) {
  currentPage.value = page;
  fetchVideos();
}

onMounted(() => {
  fetchCategories();
  fetchVideos();
});
</script>

<style scoped>
.home {
  width: 100%;
}

.category-bar {
  margin-bottom: 24px;
  overflow-x: auto;
  white-space: nowrap;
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
