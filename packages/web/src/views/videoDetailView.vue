<template>
  <div class="video-detail">
    <a-spin :spinning="loading">
      <template v-if="video">
        <!-- 播放器 -->
        <div class="player-wrapper">
          <div
            v-if="video.playUrl"
            ref="playerContainer"
            class="player-container"
          />
          <div
            v-else
            class="no-play-url"
          >
            <a-empty :description="statusText" />
          </div>
        </div>

        <!-- 视频信息 -->
        <div class="video-info">
          <h1 class="title">
            {{ video.title }}
          </h1>
          <div class="meta">
            <span>{{ formatViews(video.viewCount) }} 次观看</span>
            <span>{{ formatDate(video.createdAt) }}</span>
            <span
              v-if="video.categoryName"
              class="category-tag"
            >{{ video.categoryName }}</span>
          </div>

          <!-- 上传者信息 -->
          <div
            v-if="video.nickname"
            class="author-area"
          >
            <a-avatar
              :src="video.avatar"
              :size="40"
            >
              {{ video.nickname.charAt(0) }}
            </a-avatar>
            <span class="author-name">{{ video.nickname }}</span>
          </div>

          <!-- 描述 -->
          <div
            v-if="video.description"
            class="description"
          >
            {{ video.description }}
          </div>
        </div>
      </template>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue';
import { useRoute } from 'vue-router';
import { videoApi } from '@/api';
import type { Video } from '@miraculous-tv/shared';
import { VideoStatus } from '@miraculous-tv/shared';

const route = useRoute();
const video = ref<Video | null>(null);
const loading = ref(true);
const playerContainer = ref<HTMLElement | null>(null);
let player: { destroy: () => void } | null = null;

const statusText = computed(() => {
  if (!video.value) return '';
  const map: Record<string, string> = {
    [VideoStatus.PROCESSING]: '视频正在转码中，请稍后再来',
    [VideoStatus.DRAFT]: '视频尚未发布',
    [VideoStatus.PENDING_REVIEW]: '视频正在审核中',
    [VideoStatus.PENDING_MANUAL]: '视频正在人工审核中',
    [VideoStatus.PRIVATE]: '该视频为不公开状态',
    [VideoStatus.UNPUBLISHED]: '该视频已被下架',
    [VideoStatus.REJECTED]: '该视频未通过审核',
    [VideoStatus.FAILED]: '视频转码失败',
  };
  return map[video.value.status] || '视频不可用';
});

import { computed } from 'vue';

async function fetchVideo() {
  const id = parseInt(route.params.id as string, 10);
  if (Number.isNaN(id)) return;

  loading.value = true;
  try {
    video.value = await videoApi.getById(id);
    if (video.value.playUrl) {
      await nextTick();
      initPlayer(video.value.playUrl, video.value.cover);
    }
  } catch {
    // 错误已由拦截器提示
  } finally {
    loading.value = false;
  }
}

async function initPlayer(url: string, poster: string) {
  if (!playerContainer.value) return;

  // 动态导入 xgplayer
  try {
    const Player = (await import('xgplayer')).default;
    const HlsPlugin = (await import('xgplayer-hls')).default;

    player = new Player({
      // xgplayer 支持 id（选择器）或 el（DOM 元素），这里传的是 ref 拿到的 DOM 元素
      el: playerContainer.value,
      url,
      poster,
      plugins: [HlsPlugin],
      width: '100%',
      height: 'auto',
      autoplay: false,
      playsinline: true,
    });
  } catch {
    // xgplayer 未安装时回退到 video 标签
    if (playerContainer.value) {
      playerContainer.value.innerHTML = `<video src="${url}" controls poster="${poster}" style="width:100%;border-radius:8px;"></video>`;
    }
  }
}

function destroyPlayer() {
  if (player) {
    player.destroy();
    player = null;
  }
}

function formatViews(count: number): string {
  if (count >= 10000) return (count / 10000).toFixed(1) + '万';
  return String(count);
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

watch(
  () => route.params.id,
  () => {
    destroyPlayer();
    fetchVideo();
  },
);

onMounted(fetchVideo);
onBeforeUnmount(destroyPlayer);
</script>

<style scoped>
.video-detail {
  width: 100%;
}

.player-wrapper {
  width: 100%;
  aspect-ratio: 16 / 9;
  background-color: #000;
  border-radius: 8px;
  overflow: hidden;
}

.player-container {
  width: 100%;
  height: 100%;
}

.no-play-url {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-info {
  margin-top: 20px;
}

.title {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 12px;
}

.meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: #999;
}

.category-tag {
  padding: 2px 10px;
  border-radius: 12px;
  background-color: #f0f0f0;
  color: #666;
}

.author-area {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
}

.author-name {
  font-size: 15px;
  font-weight: 500;
}

.description {
  margin-top: 16px;
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  white-space: pre-wrap;
}
</style>
