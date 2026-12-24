<template>
  <div class="layout">
    <!-- 顶部导航栏 -->
    <header class="header">
      <div class="header-inner">
        <div class="logo">
          Miraculous TV
        </div>

        <!-- 用户区域 -->
        <div class="user-area">
          <template v-if="userStore.loggedIn">
            <a-dropdown>
              <span class="username">{{ userStore.userInfo?.username }}</span>
              <template #overlay>
                <a-menu @click="handleMenuClick">
                  <a-menu-item key="profile">
                    个人设置
                  </a-menu-item>
                  <a-menu-item key="logout">
                    登出
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </template>
          <template v-else>
            <a-button
              type="primary"
              @click="authModalOpen = true"
            >
              登录 / 注册
            </a-button>
          </template>
        </div>
      </div>
    </header>

    <!-- 内容区 -->
    <main class="content">
      <router-view />
    </main>

    <!-- 登录/注册弹窗 -->
    <AuthModal
      v-model:open="authModalOpen"
      @success="authModalOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useUserStore } from '@/stores';
import AuthModal from '@/components/AuthModal.vue';

const userStore = useUserStore();
const authModalOpen = ref(false);

async function handleMenuClick({ key }: { key: string }) {
  if (key === 'logout') {
    await userStore.logout();
  }
}
</script>

<style scoped>
.layout {
  width: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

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

.logo {
  font-size: 18px;
  font-weight: bold;
  color: #1677ff;
}

.username {
  cursor: pointer;
  color: #333;
}

.content {
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}
</style>
