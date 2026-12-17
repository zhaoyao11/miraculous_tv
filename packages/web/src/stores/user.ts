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
    const { accessToken } = await authApi.login({ username, password });
    setAccessToken(accessToken);
    loggedIn.value = true;
    await fetchProfile();
  }

  /** 注册 */
  async function register(username: string, password: string, nickname?: string) {
    const { accessToken } = await authApi.register({ username, password, nickname });
    setAccessToken(accessToken);
    loggedIn.value = true;
    await fetchProfile();
  }

  /** 获取用户信息 */
  async function fetchProfile() {
    if (!isLoggedIn()) return;
    try {
      userInfo.value = (await authApi.getProfile()) as User;
    } catch {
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
