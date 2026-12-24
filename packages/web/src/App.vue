<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useUserStore } from '@/stores';
import { setAccessToken, isLoggedIn } from '@/utils/token';
import { authApi } from '@/api';
import { ApiCode } from '@miraculous-tv/shared';
import axios from 'axios';
import type { ApiResponse } from '@miraculous-tv/shared';

const userStore = useUserStore();

/**
 * 页面加载时尝试恢复登录态
 *
 * accessToken 存内存，刷新页面后丢失
 * 如果 refreshToken Cookie 还有效，调 /auth/refresh 获取新的 accessToken
 */
onMounted(async () => {
  if (isLoggedIn()) return;

  try {
    // 直接用 axios 调，不走封装的 request（避免触发 401 重试逻辑）
    const res = await axios.post<ApiResponse<{ accessToken: string }>>(
      '/api/auth/refresh',
      {},
      { withCredentials: true },
    );

    if (res.data.code === ApiCode.SUCCESS) {
      setAccessToken(res.data.data.accessToken);
      userStore.loggedIn = true;
      await userStore.fetchProfile();
    }
  } catch {
    // refreshToken 不存在或已过期，保持未登录状态
  }
});
</script>
