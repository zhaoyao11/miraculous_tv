<template>
  <div
    class="video-card"
    @click="goToDetail"
  >
    <!-- 缩略图 -->
    <div class="thumbnail">
      <img
        v-if="video.cover"
        :src="video.cover"
        :alt="video.title"
      >
      <div
        v-else
        class="thumbnail-placeholder"
      >
        <PictureOutlined />
      </div>
      <span class="duration">{{ formatDuration(video.duration) }}</span>
    </div>

    <!-- 文本区 -->
    <div class="info">
      <h3
        class="title"
        :title="video.title"
      >
        {{ video.title }}
      </h3>
      <div class="meta">
        <span
          v-if="video.nickname"
          class="author"
        >{{ video.nickname }}</span>
        <span class="views">{{ formatViews(video.viewCount) }} 次观看</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { PictureOutlined } from '@ant-design/icons-vue';
import type { Video } from '@miraculous-tv/shared';

const props = defineProps<{
  video: Video;
}>();

const router = useRouter();

function goToDetail() {
  router.push(`/video/${props.video.id}`);
}

function formatDuration(seconds: number): string {
  if (!seconds) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatViews(count: number): string {
  if (count >= 10000) return (count / 10000).toFixed(1) + '万';
  return String(count);
}
</script>

<style scoped>
.video-card {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s;
}

.video-card:hover {
  transform: translateY(-2px);
}

.thumbnail {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f0f0f0;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ccc;
  font-size: 32px;
}

.duration {
  position: absolute;
  bottom: 6px;
  right: 6px;
  padding: 1px 6px;
  border-radius: 4px;
  background-color: rgba(0, 0, 0, 0.7);
  color: #fff;
  font-size: 12px;
}

.info {
  padding: 8px 4px 0;
}

.title {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  color: #1a1a1a;
}

.meta {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #999;
}

.author {
  color: #666;
}
</style>
