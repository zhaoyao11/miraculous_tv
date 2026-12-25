<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useUserStore } from '@/stores';

const userStore = useUserStore();

/**
 * 页面加载时尝试恢复登录态
 *
 * getProfile 接口为可选鉴权：
 * - 如果 accessToken 还在内存中（SPA 内部导航），直接返回用户信息
 * - 如果 accessToken 丢失（页面刷新）但 refreshToken Cookie 还有效，
 *   请求会 401 → 拦截器自动调 refresh → 重发 getProfile
 * - 如果是游客（没有 refreshToken Cookie），getProfile 返回 null，保持游客状态
 *
 * 因此无需在 App.vue 里主动调 refresh，统一由 fetchProfile + 拦截器处理
 */
onMounted(() => {
  userStore.fetchProfile();
});
</script>
