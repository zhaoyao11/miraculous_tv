<template>
  <div class="admin-layout">
    <!-- 左侧菜单（固定宽度） -->
    <aside class="sidebar">
      <div
        class="sidebar-logo"
        @click="router.push('/')"
      >
        Miraculous TV
      </div>
      <a-menu
        v-model:selected-keys="selectedKeys"
        mode="inline"
        :items="menuItems"
        @click="handleMenuClick"
      />
    </aside>

    <!-- 右侧区域 -->
    <div class="main-area">
      <!-- 右侧顶部 Header -->
      <header class="admin-header">
        <div class="header-left">
          <span class="page-title">{{ currentTitle }}</span>
        </div>
        <div class="header-right">
          <a-button
            type="text"
            size="small"
            @click="router.push('/')"
          >
            返回前台
          </a-button>
          <a-dropdown>
            <span class="username">{{
              userStore.userInfo?.nickname || userStore.userInfo?.username
            }}</span>
            <template #overlay>
              <a-menu @click="handleUserMenuClick">
                <a-menu-item key="logout">
                  登出
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </header>

      <!-- 右侧内容区 -->
      <main class="admin-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '@/stores';
import { message } from 'ant-design-vue';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const selectedKeys = ref<string[]>([route.name as string]);

/** 侧边栏菜单项（key 与路由 name 对应） */
interface AdminMenuItem {
  key: string;
  label: string;
}

const menuItems: AdminMenuItem[] = [
  { key: 'AdminCategory', label: '分类管理' },
  { key: 'AdminUser', label: '人员管理' },
];

const currentTitle = computed(() => {
  const found = menuItems.find((item) => item.key === selectedKeys.value[0]);
  return found?.label || '后台管理';
});

/** 路由变化时同步菜单选中 */
watch(
  () => route.name,
  (name) => {
    if (name) {
      selectedKeys.value = [name as string];
    }
  },
);

function handleMenuClick({ key }: { key: string }) {
  router.push({ name: key });
}

async function handleUserMenuClick({ key }: { key: string }) {
  if (key === 'logout') {
    await userStore.logout();
    message.success('已登出');
    router.push('/');
  }
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  width: 100%;
  min-height: 100vh;
}

.sidebar {
  width: 200px;
  flex-shrink: 0;
  background-color: #001529;
  display: flex;
  flex-direction: column;
}

.sidebar-logo {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: bold;
  color: #fff;
  cursor: pointer;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  white-space: nowrap;
}

.sidebar :deep(.ant-menu) {
  background-color: transparent;
  border-inline-end: none !important;
}

.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.admin-header {
  height: 56px;
  flex-shrink: 0;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.header-left {
  display: flex;
  align-items: center;
}

.page-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f1f1f;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.username {
  cursor: pointer;
  color: #333;
  font-size: 14px;
}

.admin-content {
  flex: 1;
  padding: 24px;
  background-color: #f5f5f5;
  overflow-y: auto;
}
</style>
