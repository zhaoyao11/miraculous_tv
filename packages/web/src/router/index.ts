import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { message } from 'ant-design-vue';
import { useUserStore } from '@/stores';
import { isLoggedIn } from '@/utils/token';
import { watch } from 'vue';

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
      {
        path: 'video/:id',
        name: 'VideoDetail',
        component: () => import('@/views/videoDetailView.vue'),
        meta: { title: '视频详情' },
      },
      {
        path: 'upload',
        name: 'Upload',
        component: () => import('@/views/uploadView.vue'),
        meta: { title: '上传视频', requiresAuth: true },
      },
      {
        path: 'my-videos',
        name: 'MyVideos',
        component: () => import('@/views/myVideosView.vue'),
        meta: { title: '我的视频', requiresAuth: true },
      },
    ],
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAdmin: true },
    children: [
      {
        path: '',
        redirect: { name: 'AdminCategory' },
      },
      {
        path: 'categories',
        name: 'AdminCategory',
        component: () => import('@/views/admin/categoryManageView.vue'),
        meta: { title: '分类管理', requiresAdmin: true },
      },
      {
        path: 'users',
        name: 'AdminUser',
        component: () => import('@/views/admin/userManageView.vue'),
        meta: { title: '人员管理', requiresAdmin: true },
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
 * - requiresAuth：需要登录才能访问 → 未登录则跳首页 + 弹登录弹窗 + 提示
 * - requiresAdmin：需要管理员权限 → 非管理员则提示无权限 + 跳首页
 *
 * 页面刷新时 fetchProfile 是异步的，路由守卫需等待 initialized = true
 * 后再判断登录状态，否则会在 accessToken 还未恢复时误判为未登录。
 */
router.beforeEach(async (to, _from, next) => {
  const userStore = useUserStore();

  // 等待应用初始化完成（fetchProfile 恢复登录态）
  if (!userStore.initialized) {
    await new Promise<void>((resolve) => {
      if (userStore.initialized) {
        resolve();
      } else {
        const stop = watch(
          () => userStore.initialized,
          (val) => {
            if (val) {
              stop();
              resolve();
            }
          },
        );
      }
    });
  }

  // 设置页面标题
  if (to.meta.title) {
    document.title = 'Miraculous TV';
  }

  const needAuth = to.meta.requiresAuth as boolean;
  const needAdmin = to.meta.requiresAdmin as boolean;

  // 需要管理员但不是管理员 → 提示无权限，跳首页
  if (needAdmin && !userStore.isAdmin()) {
    message.error('无权限访问该页面');
    next({ name: 'Home' });
    return;
  }

  // 需要登录但未登录 → 提示请先登录，跳首页并弹出登录弹窗
  if (needAuth && !isLoggedIn()) {
    message.warning('请先登录');
    userStore.openAuthModal();
    next({ name: 'Home' });
    return;
  }

  next();
});

export default router;
