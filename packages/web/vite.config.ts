import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import Components from 'unplugin-vue-components/vite';
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers';
import viteCompression from 'vite-plugin-compression';
import { visualizer } from 'rollup-plugin-visualizer';
import path from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isProd = mode === 'production';
  // 仅在 ANALYZE=true 时生成打包分析报告
  const shouldAnalyze = env.ANALYZE === 'true';

  return {
    plugins: [
      vue(),
      Components({
        resolvers: [
          AntDesignVueResolver({
            importStyle: false, // css in js
          }),
        ],
      }),
      // Gzip 压缩：构建时生成 .gz 文件，Nginx 直接发送预压缩文件
      viteCompression({
        verbose: true,
        disable: !isProd,
        threshold: 10240, // 仅压缩大于 10KB 的文件
        algorithm: 'gzip',
        ext: '.gz',
      }),
      // 打包体积分析（仅在 ANALYZE=true 时生成）
      shouldAnalyze &&
        visualizer({
          filename: 'dist/stats.html',
          open: true,
          gzipSize: true,
          brotliSize: true,
        }),
    ].filter(Boolean),

    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },

    esbuild: {
      // 生产环境移除 console.log 和 debugger
      drop: isProd ? ['console', 'debugger'] : [],
    },

    build: {
      // sourcemap：开发环境开启方便调试；生产环境关闭，防止源码泄露
      sourcemap: !isProd,
      // chunk 大小警告阈值（KB）
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          // 分包策略：按依赖类别拆分，充分利用浏览器缓存
          manualChunks: {
            // Vue 核心全家桶
            'vue-vendor': ['vue', 'vue-router', 'pinia'],
            // Ant Design Vue UI 库
            'antd-vendor': ['ant-design-vue', '@ant-design/icons-vue'],
            // 视频播放器（体积大，只在视频页用到）
            'player-vendor': ['xgplayer', 'xgplayer-hls'],
            // 工具库
            'utils-vendor': ['axios', 'dayjs'],
          },
        },
      },
    },

    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_DEV_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },
  };
});
