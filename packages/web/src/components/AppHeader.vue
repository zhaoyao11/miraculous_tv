<template>
  <header class="header">
    <div class="header-inner">
      <div class="left-area">
        <div
          class="logo"
          @click="handleToHome"
        >
          Miraculous TV
        </div>
      </div>

      <div class="header-category-container">
        <!-- 分类导航 -->
        <nav class="category-nav">
          <a-radio-group
            v-model:value="selectedCategoryId"
            class="category-radio-group"
            size="small"
            @change="handleCategoryChange"
          >
            <a-radio-button :value="0">
              全部
            </a-radio-button>
            <a-radio-button
              v-for="cat in categories"
              :key="cat.id"
              :value="cat.id"
            >
              {{ cat.name }}
            </a-radio-button>
          </a-radio-group>
        </nav>
      </div>

      <!-- 用户区域 -->
      <div class="user-area">
        <template v-if="userStore.loggedIn">
          <a-space>
            <a-button
              type="text"
              @click="router.push('/upload')"
            >
              <template #icon>
                <UploadOutlined />
              </template>
              上传
            </a-button>
            <a-button
              type="text"
              @click="router.push('/my-videos')"
            >
              我的视频
            </a-button>
            <a-dropdown>
              <span class="username">{{ userStore.userInfo?.username }}</span>
              <template #overlay>
                <a-menu @click="handleMenuClick">
                  <a-menu-item key="profile">
                    个人设置
                  </a-menu-item>
                  <a-menu-item
                    v-if="userStore.isAdmin()"
                    key="admin"
                  >
                    后台管理
                  </a-menu-item>
                  <a-menu-item key="logout">
                    登出
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </a-space>
        </template>
        <template v-else>
          <a-button
            type="primary"
            @click="userStore.openAuthModal()"
          >
            登录 / 注册
          </a-button>
        </template>
      </div>
    </div>

    <!-- 登录/注册弹窗 -->
    <AuthModal
      :open="userStore.authModalVisible"
      @update:open="handleAuthModalUpdate"
      @success="handleAuthSuccess"
    />
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '@/stores';
import { categoryApi } from '@/api';
import AuthModal from '@/components/AuthModal.vue';
import { UploadOutlined } from '@ant-design/icons-vue';
import type { Category } from '@miraculous-tv/shared';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const categories = ref<Category[]>([]);
const selectedCategoryId = ref(Number(route.query.categoryId) || 0);

async function fetchCategories() {
  try {
    categories.value = await categoryApi.findAllPublic();
  } catch {
    // 忽略错误
  }
}

/** 分类切换 → 跳首页并带上 categoryId */
function handleCategoryChange() {
  const query: Record<string, string> = {};
  if (selectedCategoryId.value) {
    query.categoryId = String(selectedCategoryId.value);
  }
  router.push({ name: 'Home', query });
}

/** 路由变化时同步选中分类 */
watch(
  () => route.query.categoryId,
  (val) => {
    selectedCategoryId.value = Number(val) || 0;
  },
);

async function handleMenuClick({ key }: { key: string }) {
  if (key === 'logout') {
    await userStore.logout();
  } else if (key === 'admin') {
    router.push('/admin');
  }
}

/** 登录/注册成功回调 */
function handleAuthSuccess(): void {
  userStore.closeAuthModal();
}

/** 弹窗 open 状态变化回调（用户点击遮罩/ESC 关闭时触发） */
function handleAuthModalUpdate(open: boolean): void {
  if (!open) {
    userStore.closeAuthModal();
  }
}

/** 点击 logo 跳首页（清除分类筛选） */
function handleToHome(): void {
  router.push({ name: 'Home' });
}

onMounted(fetchCategories);
</script>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  height: 56px;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1200px;
  height: 100%;
  margin: 0 auto;
  padding: 0 24px;
}

.left-area {
  display: flex;
  align-items: center;
  gap: 24px;
  min-width: 0;
}

.logo {
  font-size: 18px;
  font-weight: bold;
  color: #1677ff;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}

.category-nav {
  overflow-x: auto;
  white-space: nowrap;
  scrollbar-width: none;
}

.category-nav::-webkit-scrollbar {
  display: none;
}

.username {
  cursor: pointer;
  color: #333;
}

.header-category-container {
  width: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 分类导航：纯文字样式，去掉按钮边框和分隔线 */
.category-radio-group :deep(.ant-radio-button-wrapper) {
  border: 0;
  font-size: 18px;
  margin-left: 20px;
  padding-inline: 4px;
  color: #333;
  transition: color 0.2s;
}

.category-radio-group :deep(.ant-radio-button-wrapper)::before {
  width: 0;
}

.category-radio-group :deep(.ant-radio-button-wrapper:hover) {
  color: #1677ff;
}

/* 选中态：仅字体变蓝，无背景、无阴影 */
.category-radio-group :deep(.ant-radio-button-wrapper-checked) {
  color: #1677ff;
  background: transparent;
  box-shadow: none;
}

.category-radio-group :deep(.ant-radio-button-wrapper-checked:hover) {
  color: #1677ff;
}
</style>
