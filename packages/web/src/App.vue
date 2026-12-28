<template>
  <a-config-provider
    :locale="zhCN"
    :modal="{ okText: '确定', cancelText: '取消' }"
  >
    <router-view />
  </a-config-provider>
</template>

<script setup lang="ts">
import zhCN from 'ant-design-vue/es/locale/zh_CN';
</script>
