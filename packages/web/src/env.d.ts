/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent;
  export default component;
}

interface ImportMetaEnv {
  /** API 基础路径 */
  readonly VITE_API_BASE_URL: string;
  /** 后端开发服务器地址（仅 dev proxy 使用） */
  readonly VITE_DEV_PROXY_TARGET: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
