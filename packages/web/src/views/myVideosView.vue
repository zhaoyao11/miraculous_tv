<template>
  <div class="my-videos">
    <div class="header">
      <h2 class="page-title">
        我的视频
      </h2>
      <a-button
        type="primary"
        @click="router.push('/upload')"
      >
        <template #icon>
          <PlusOutlined />
        </template>
        上传视频
      </a-button>
    </div>

    <a-table
      :columns="columns"
      :data-source="videoList"
      :loading="loading"
      :pagination="pagination"
      row-key="id"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <!-- 封面 -->
        <template v-if="column.key === 'cover'">
          <img
            v-if="record.cover"
            :src="record.cover"
            class="cover-thumb"
            alt="封面"
          >
          <span
            v-else
            class="no-cover"
          >无封面</span>
        </template>

        <!-- 标题 -->
        <template v-if="column.key === 'title'">
          <a @click="router.push(`/video/${record.id}`)">{{ record.title }}</a>
        </template>

        <!-- 状态 -->
        <template v-if="column.key === 'status'">
          <a-tag :color="statusColor(record.status)">
            {{ statusText(record.status) }}
          </a-tag>
        </template>

        <!-- 时长 -->
        <template v-if="column.key === 'duration'">
          {{ formatDuration(record.duration) }}
        </template>

        <!-- 操作 -->
        <template v-if="column.key === 'action'">
          <a-space>
            <a
              v-if="canEdit(record.status)"
              @click="handleEdit(record)"
            >编辑</a>
            <a
              v-if="record.status === 'DRAFT'"
              @click="handlePublish(record)"
            >发布</a>
            <a
              v-if="canToggleVisibility(record.status)"
              @click="handleToggleVisibility(record)"
            >
              {{ record.status === 'PUBLISHED' ? '设为不公开' : '设为公开' }}
            </a>
            <a
              v-if="record.status === 'FAILED' || record.status === 'REJECTED'"
              @click="handleRetry(record)"
            >重试</a>
            <a-popconfirm
              title="确定删除此视频？"
              @confirm="handleDelete(record)"
            >
              <a class="danger-link">删除</a>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 发布弹窗 -->
    <a-modal
      v-model:open="publishModalOpen"
      title="发布视频"
      :confirm-loading="publishing"
      @ok="confirmPublish"
    >
      <a-form layout="vertical">
        <a-form-item
          label="标题"
          required
        >
          <a-input
            v-model:value="publishForm.title"
            :maxlength="200"
            show-count
          />
        </a-form-item>
        <a-form-item label="描述">
          <a-textarea
            v-model:value="publishForm.description"
            :rows="4"
            :maxlength="2000"
            show-count
          />
        </a-form-item>
        <a-form-item label="分类">
          <a-select
            v-model:value="publishForm.categoryId"
            allow-clear
            placeholder="选择分类"
          >
            <a-select-option
              v-for="cat in categories"
              :key="cat.id"
              :value="cat.id"
            >
              {{ cat.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import { videoApi, categoryApi } from '@/api';
import type { Video, Category } from '@miraculous-tv/shared';
import { VideoStatus } from '@miraculous-tv/shared';

const router = useRouter();

const videoList = ref<Video[]>([]);
const loading = ref(false);
const categories = ref<Category[]>([]);
const currentPage = ref(1);
const total = ref(0);
const pageSize = 10;

const publishModalOpen = ref(false);
const publishing = ref(false);
const publishForm = ref({
  id: 0,
  title: '',
  description: '',
  categoryId: undefined as number | undefined,
});

const columns = [
  { title: '封面', key: 'cover', width: 120 },
  { title: '标题', key: 'title', ellipsis: true },
  { title: '状态', key: 'status', width: 120 },
  { title: '时长', key: 'duration', width: 80 },
  { title: '观看', dataIndex: 'viewCount', key: 'viewCount', width: 80 },
  {
    title: '创建时间',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 120,
    customRender: ({ text }: { text: string }) => formatDate(text),
  },
  { title: '操作', key: 'action', width: 220 },
];

const pagination = ref({
  current: 1,
  pageSize,
  total: 0,
  showSizeChanger: false,
});

async function fetchVideos() {
  loading.value = true;
  try {
    const result = await videoApi.getMyVideos({ page: currentPage.value, pageSize });
    videoList.value = result.list as Video[];
    total.value = result.total;
    pagination.value.total = result.total;
    pagination.value.current = currentPage.value;
  } finally {
    loading.value = false;
  }
}

function handleTableChange(pag: { current: number }) {
  currentPage.value = pag.current;
  fetchVideos();
}

function statusText(status: VideoStatus): string {
  const map: Record<string, string> = {
    [VideoStatus.PROCESSING]: '转码中',
    [VideoStatus.DRAFT]: '草稿',
    [VideoStatus.PENDING_REVIEW]: '机审中',
    [VideoStatus.PENDING_MANUAL]: '待人工审核',
    [VideoStatus.PUBLISHED]: '已发布',
    [VideoStatus.PRIVATE]: '不公开',
    [VideoStatus.UNPUBLISHED]: '已下架',
    [VideoStatus.REJECTED]: '已拒绝',
    [VideoStatus.FAILED]: '转码失败',
  };
  return map[status] || status;
}

function statusColor(status: VideoStatus): string {
  const map: Record<string, string> = {
    [VideoStatus.PROCESSING]: 'processing',
    [VideoStatus.DRAFT]: 'default',
    [VideoStatus.PENDING_REVIEW]: 'processing',
    [VideoStatus.PENDING_MANUAL]: 'warning',
    [VideoStatus.PUBLISHED]: 'success',
    [VideoStatus.PRIVATE]: 'blue',
    [VideoStatus.UNPUBLISHED]: 'error',
    [VideoStatus.REJECTED]: 'error',
    [VideoStatus.FAILED]: 'error',
  };
  return map[status] || 'default';
}

function canEdit(status: VideoStatus): boolean {
  return [VideoStatus.DRAFT, VideoStatus.PUBLISHED, VideoStatus.PRIVATE].includes(status);
}

function canToggleVisibility(status: VideoStatus): boolean {
  return [VideoStatus.PUBLISHED, VideoStatus.PRIVATE].includes(status);
}

function formatDuration(seconds: number): string {
  if (!seconds) return '--';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}-${d.getDate()}`;
}

function handleEdit(record: Video) {
  // 跳转到编辑页或弹出编辑弹窗，暂时跳到上传页
  router.push(`/video/${record.id}`);
}

function handlePublish(record: Video) {
  publishForm.value = {
    id: record.id,
    title: record.title,
    description: record.description,
    categoryId: record.categoryId || undefined,
  };
  publishModalOpen.value = true;
}

async function confirmPublish() {
  if (!publishForm.value.title) {
    message.warning('请输入标题');
    return;
  }

  publishing.value = true;
  try {
    await videoApi.publish(publishForm.value.id, {
      title: publishForm.value.title,
      description: publishForm.value.description,
      categoryId: publishForm.value.categoryId,
    });
    message.success('发布成功');
    publishModalOpen.value = false;
    fetchVideos();
  } finally {
    publishing.value = false;
  }
}

async function handleToggleVisibility(record: Video) {
  try {
    await videoApi.toggleVisibility(record.id);
    message.success('操作成功');
    fetchVideos();
  } catch {
    // 错误已由拦截器提示
  }
}

async function handleRetry(record: Video) {
  try {
    await videoApi.retry(record.id);
    message.success('已重新提交转码');
    fetchVideos();
  } catch {
    // 错误已由拦截器提示
  }
}

async function handleDelete(record: Video) {
  try {
    await videoApi.delete(record.id);
    message.success('删除成功');
    fetchVideos();
  } catch {
    // 错误已由拦截器提示
  }
}

onMounted(() => {
  categoryApi.findAllPublic().then((list) => {
    categories.value = list;
  });
  fetchVideos();
});
</script>

<style scoped>
.my-videos {
  width: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  margin: 0;
}

.cover-thumb {
  width: 80px;
  height: 45px;
  object-fit: cover;
  border-radius: 4px;
}

.no-cover {
  color: #ccc;
  font-size: 12px;
}

.danger-link {
  color: #ff4d4f;
}
</style>
