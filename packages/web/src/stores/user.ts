import { defineStore } from 'pinia';
import { ref } from 'vue';
import { authApi } from '@/api';
import { setAccessToken, clearAccessToken, isLoggedIn } from '@/utils/token';
import type { User } from '@miraculous-tv/shared';

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<User | null>(null);
  const loggedIn = ref(isLoggedIn());

  /** 登录 */
  async function login(username: string, password: string) {
    const { accessToken, user } = await authApi.login({ username, password });
    setAccessToken(accessToken);
    userInfo.value = user;
    loggedIn.value = true;
  }

  /** 注册（注册即登录） */
  async function register(username: string, password: string) {
    const { accessToken, user } = await authApi.register({ username, password });
    setAccessToken(accessToken);
    userInfo.value = user;
    loggedIn.value = true;
  }

  /**
   * 获取当前用户信息
   *
   * getProfile 接口为可选鉴权：
   * - 返回用户信息 → 已登录，更新 store
   * - 返回 null → 游客，确保 store 为未登录状态
   *
   * 如果 accessToken 过期，请求会 401 → 拦截器自动 refresh → 重发
   * 如果 refresh 也失败（refreshToken 不存在或过期），静默处理
   */
  async function fetchProfile() {
    try {
      const user = (await authApi.getProfile()) as User | null;
      if (user) {
        userInfo.value = user;
        loggedIn.value = true;
      } else {
        userInfo.value = null;
        loggedIn.value = false;
      }
    } catch {
      // 网络错误或 refresh 失败，保持未登录状态
      logout();
    }
  }

  /** 登出 */
  async function logout() {
    try {
      await authApi.logout();
    } finally {
      clearAccessToken();
      userInfo.value = null;
      loggedIn.value = false;
    }
  }

  function isAdmin(): boolean {
    return userInfo.value?.role === 'admin';
  }

  return {
    userInfo,
    loggedIn,
    login,
    register,
    fetchProfile,
    logout,
    isAdmin,
  };
});
