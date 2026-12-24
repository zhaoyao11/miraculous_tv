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
