import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useUserStore } from '@/stores';
import { isLoggedIn } from '@/utils/token';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/DefaultLayout.vue'),
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/homeView.vue'),
        meta: { title: '首页' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

/**
 * 全局前置守卫
 *
 * - requiresAuth：需要登录才能访问
 * - requiresAdmin：需要管理员权限
 * - guestOnly：已登录用户不能访问（如登录/注册页）
 */
router.beforeEach(async (to, _from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - Miraculous TV`;
  }

  const userStore = useUserStore();

  // 已登录但 store 里没有 userInfo（页面刷新），拉取一次
  if (isLoggedIn() && !userStore.userInfo) {
    await userStore.fetchProfile();
  }

  const needAuth = to.meta.requiresAuth as boolean;
  const needAdmin = to.meta.requiresAdmin as boolean;
  const guestOnly = to.meta.guestOnly as boolean;

  // 需要登录但未登录 → 跳登录页
  if (needAuth && !isLoggedIn()) {
    next({ name: 'Login', query: { redirect: to.fullPath } });
    return;
  }

  // 需要管理员但不是管理员 → 跳首页
  if (needAdmin && !userStore.isAdmin()) {
    next({ name: 'Home' });
    return;
  }

  // 仅游客可访问，已登录 → 跳首页
  if (guestOnly && isLoggedIn()) {
    next({ name: 'Home' });
    return;
  }

  next();
});

export default router;
