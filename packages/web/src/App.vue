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
 * 读取 Cookie 值（仅适用于非 httpOnly Cookie）
 * 用于检查 logged_in 标记 Cookie，判断是否曾经登录过
 */
function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * 页面加载时尝试恢复登录态
 *
 * accessToken 存内存，刷新页面后丢失
 * 先检查 logged_in 标记 Cookie（非 httpOnly，JS 可读）：
 *   - 存在 → 曾经登录过，调 /auth/refresh 尝试恢复
 *   - 不存在 → 游客，跳过 refresh 请求
 */
onMounted(async () => {
  if (isLoggedIn()) return;

  // 游客没有 logged_in Cookie，直接跳过，避免无效请求
  if (!getCookie('logged_in')) return;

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
