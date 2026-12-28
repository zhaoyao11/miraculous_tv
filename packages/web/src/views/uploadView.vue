<template>
  <div class="upload-page">
    <h2 class="page-title">
      上传视频
    </h2>

    <!-- 上传区域 -->
    <a-upload-dragger
      :before-upload="handleBeforeUpload"
      :show-upload-list="false"
      accept="video/*"
    >
      <p class="ant-upload-drag-icon">
        <InboxOutlined />
      </p>
      <p class="ant-upload-text">
        点击或拖拽文件到此处上传
      </p>
      <p class="ant-upload-hint">
        支持 MP4、AVI、MOV、MKV 等格式，单个文件不超过 500MB
      </p>
    </a-upload-dragger>

    <!-- 上传进度 -->
    <div
      v-if="uploading"
      class="upload-progress"
    >
      <a-progress
        :percent="uploadPercent"
        status="active"
      />
      <p class="progress-text">
        {{ uploadStatusText }}
      </p>
    </div>

    <!-- 上传成功后填写信息 -->
    <div
      v-if="uploadedVideoId"
      class="video-form"
    >
      <a-alert
        message="视频上传成功，正在转码中"
        type="success"
        show-icon
        style="margin-bottom: 16px"
      />
      <p class="form-hint">
        转码完成后可填写信息并发布
      </p>

      <a-form layout="vertical">
        <a-form-item
          label="视频标题"
          required
        >
          <a-input
            v-model:value="form.title"
            placeholder="请输入视频标题"
            :maxlength="200"
            show-count
          />
        </a-form-item>

        <a-form-item label="视频描述">
          <a-textarea
            v-model:value="form.description"
            placeholder="请输入视频描述"
            :rows="4"
            :maxlength="2000"
            show-count
          />
        </a-form-item>

        <a-form-item label="分类">
          <a-select
            v-model:value="form.categoryId"
            placeholder="选择分类（可选）"
            allow-clear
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

        <a-space>
          <a-button @click="handleSaveDraft">
            存草稿
          </a-button>
          <a-button
            type="primary"
            :loading="publishing"
            @click="handlePublish"
          >
            发布
          </a-button>
        </a-space>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { InboxOutlined } from '@ant-design/icons-vue';
import { videoApi, categoryApi } from '@/api';
import { useUserStore } from '@/stores';
import type { Category } from '@miraculous-tv/shared';

const router = useRouter();
const userStore = useUserStore();

const uploading = ref(false);
const uploadPercent = ref(0);
const uploadStatusText = ref('');
const uploadedVideoId = ref<number | null>(null);
const publishing = ref(false);
const categories = ref<Category[]>([]);

const form = ref({
  title: '',
  description: '',
  categoryId: undefined as number | undefined,
});

function handleBeforeUpload(file: File): boolean {
  // 校验文件大小
  const maxSize = 500 * 1024 * 1024; // 500MB
  if (file.size > maxSize) {
    message.error('文件大小不能超过 500MB');
    return false;
  }

  // 校验登录状态
  if (!userStore.loggedIn) {
    message.warning('请先登录');
    return false;
  }

  doUpload(file);
  return false; // 阻止 antd 默认上传行为
}

async function doUpload(file: File) {
  uploading.value = true;
  uploadPercent.value = 0;
  uploadStatusText.value = '正在上传...';

  try {
    const result = await videoApi.upload(file, (percent) => {
      uploadPercent.value = percent;
      uploadStatusText.value = `正在上传... ${percent}%`;
    });

    uploadedVideoId.value = result.id;
    form.value.title = result.title;
    uploadStatusText.value = '上传完成，正在转码...';
    message.success('上传成功，正在转码');
  } catch {
    message.error('上传失败');
  } finally {
    uploading.value = false;
  }
}

async function handleSaveDraft() {
  if (!uploadedVideoId.value) return;
  if (!form.value.title) {
    message.warning('请输入视频标题');
    return;
  }

  try {
    await videoApi.update(uploadedVideoId.value, {
      title: form.value.title,
      description: form.value.description,
      categoryId: form.value.categoryId,
    });
    message.success('草稿已保存');
    router.push('/my-videos');
  } catch {
    // 错误已由拦截器提示
  }
}

async function handlePublish() {
  if (!uploadedVideoId.value) return;
  if (!form.value.title) {
    message.warning('请输入视频标题');
    return;
  }

  publishing.value = true;
  try {
    await videoApi.publish(uploadedVideoId.value, {
      title: form.value.title,
      description: form.value.description,
      categoryId: form.value.categoryId,
    });
    message.success('发布成功');
    router.push('/my-videos');
  } catch {
    // 错误已由拦截器提示
  } finally {
    publishing.value = false;
  }
}

onMounted(() => {
  categoryApi.findAllPublic().then((list) => {
    categories.value = list;
  });
});
</script>

<style scoped>
.upload-page {
  width: 100%;
  max-width: 700px;
  margin: 0 auto;
}

.page-title {
  margin-bottom: 24px;
}

.upload-progress {
  margin-top: 24px;
}

.progress-text {
  margin-top: 8px;
  text-align: center;
  color: #999;
  font-size: 13px;
}

.video-form {
  margin-top: 32px;
}

.form-hint {
  color: #999;
  font-size: 13px;
  margin-bottom: 16px;
}
</style>
