import { defineStore } from 'pinia';
import { ref } from 'vue';
import { authApi } from '@/api';
import { setAccessToken, clearAccessToken, isLoggedIn, getAccessToken } from '@/utils/token';
import type { User } from '@miraculous-tv/shared';

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<User | null>(null);
  const loggedIn = ref(isLoggedIn());

  /** 登录弹窗可见状态 */
  const authModalVisible = ref(false);

  /**
   * 应用初始化标记
   *
   * 页面刷新时需要先调 fetchProfile 恢复登录态，
   * 路由守卫需等待 initialized = true 后再判断登录状态，
   * 否则会在 accessToken 还未恢复时误判为未登录。
   */
  const initialized = ref(false);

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
   * 获取当前用户信息，恢复登录态
   *
   * 场景说明：
   * 1. accessToken 在 localStorage 中，页面刷新后仍在
   * 2. 调 getProfile 带上 accessToken：
   *    - token 有效 → 后端返回用户信息，登录态恢复
   *    - token 过期 → 后端白名单可选鉴权不返回 401，而是返回 null
   *      → 检测到 localStorage 有 token 但返回 null，主动调 refresh
   *    - refresh 成功 → 用新 token 重发 getProfile，恢复登录态
   *    - refresh 失败 → refreshToken 也过期了，清除登录态
   * 3. localStorage 无 token → 游客，getProfile 返回 null
   */
  async function fetchProfile() {
    try {
      let user = (await authApi.getProfile()) as User | null;

      // localStorage 有 token 但 getProfile 返回 null → token 过期，主动 refresh
      if (!user && getAccessToken()) {
        const refreshRes = await authApi.refresh();
        setAccessToken(refreshRes.accessToken);
        user = (await authApi.getProfile()) as User;
      }

      if (user) {
        userInfo.value = user;
        loggedIn.value = true;
      } else {
        userInfo.value = null;
        loggedIn.value = false;
      }
    } catch {
      // refresh 失败或网络错误，清除登录态
      clearAccessToken();
      userInfo.value = null;
      loggedIn.value = false;
    } finally {
      initialized.value = true;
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

  /** 打开登录弹窗 */
  function openAuthModal(): void {
    authModalVisible.value = true;
  }

  /** 关闭登录弹窗 */
  function closeAuthModal(): void {
    authModalVisible.value = false;
  }

  return {
    userInfo,
    loggedIn,
    authModalVisible,
    initialized,
    login,
    register,
    fetchProfile,
    logout,
    isAdmin,
    openAuthModal,
    closeAuthModal,
  };
});
