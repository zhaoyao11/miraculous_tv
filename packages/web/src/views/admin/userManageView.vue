<template>
  <div class="user-manage">
    <div class="page-header">
      <h2>人员管理</h2>
      <div class="search-area">
        <a-input-search
          v-model:value="keyword"
          placeholder="搜索用户名或昵称"
          style="width: 250px"
          allow-clear
          @search="handleSearch"
        />
      </div>
    </div>

    <a-table
      :data-source="userList"
      :columns="columns"
      :loading="loading"
      row-key="id"
      :pagination="paginationConfig"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'avatar'">
          <a-avatar
            v-if="record.avatar"
            :src="record.avatar"
            size="small"
          />
          <span v-else>-</span>
        </template>
        <template v-else-if="column.key === 'username'">
          {{ formatEmpty(record.username) }}
        </template>
        <template v-else-if="column.key === 'nickname'">
          {{ formatEmpty(record.nickname) }}
        </template>
        <template v-else-if="column.key === 'role'">
          <a-tag :color="record.role === 'admin' ? 'red' : 'blue'">
            {{ record.role === 'admin' ? '管理员' : '普通用户' }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'bio'">
          {{ formatEmpty(record.bio) }}
        </template>
        <template v-else-if="column.key === 'createdAt'">
          {{ formatDateTime(record.createdAt) }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button
              type="link"
              size="small"
              :disabled="record.id === currentUserId"
              @click="handleEditRole(record)"
            >
              修改角色
            </a-button>
            <a-popconfirm
              title="确定删除该用户吗？"
              description="删除后该用户将无法登录，数据仍保留在数据库中。"
              ok-text="确定"
              cancel-text="取消"
              :disabled="record.id === currentUserId"
              @confirm="handleDelete(record)"
            >
              <a-button
                type="link"
                danger
                size="small"
                :disabled="record.id === currentUserId"
              >
                删除
              </a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 修改角色弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      title="修改用户角色"
      :confirm-loading="submitting"
      ok-text="确定"
      cancel-text="取消"
      @ok="handleSubmitRole"
    >
      <div class="role-edit-form">
        <p class="user-info-text">
          用户：{{ editingUser?.username }}（{{ formatEmpty(editingUser?.nickname) }}）
        </p>
        <a-form layout="vertical">
          <a-form-item label="角色">
            <a-radio-group v-model:value="editingRole">
              <a-radio value="user">
                普通用户
              </a-radio>
              <a-radio value="admin">
                管理员
              </a-radio>
            </a-radio-group>
          </a-form-item>
        </a-form>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import type { TableColumnsType, TableProps } from 'ant-design-vue';
import { userApi } from '@/api';
import { useUserStore } from '@/stores';
import { formatDateTime, formatEmpty } from '@/utils';
import { Role } from '@miraculous-tv/shared';
import type { User } from '@miraculous-tv/shared';

const userStore = useUserStore();

const currentUserId = computed(() => userStore.userInfo?.id);

const userList = ref<User[]>([]);
const loading = ref(false);
const keyword = ref('');
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

const modalVisible = ref(false);
const submitting = ref(false);
const editingUser = ref<User | null>(null);
const editingRole = ref<Role>(Role.USER);

const columns: TableColumnsType = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '头像', key: 'avatar', width: 70 },
  { title: '用户名', dataIndex: 'username', key: 'username' },
  { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
  { title: '角色', key: 'role', width: 120 },
  { title: '简介', dataIndex: 'bio', key: 'bio', ellipsis: true },
  { title: '注册时间', dataIndex: 'createdAt', key: 'createdAt', width: 190 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
];

const paginationConfig = computed(() => ({
  current: currentPage.value,
  pageSize: pageSize.value,
  total: total.value,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (t: number) => `共 ${t} 条`,
}));

async function fetchList() {
  loading.value = true;
  try {
    const result = await userApi.findAll({
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: keyword.value || undefined,
    });
    userList.value = result.list;
    total.value = result.total;
  } catch {
    message.error('获取用户列表失败');
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  currentPage.value = 1;
  fetchList();
}

const handleTableChange: TableProps['onChange'] = (pag) => {
  currentPage.value = pag.current ?? 1;
  pageSize.value = pag.pageSize ?? 10;
  fetchList();
};

function handleEditRole(record: User) {
  editingUser.value = record;
  editingRole.value = record.role;
  modalVisible.value = true;
}

async function handleSubmitRole() {
  if (!editingUser.value) return;

  submitting.value = true;
  try {
    await userApi.update(editingUser.value.id, { role: editingRole.value });
    message.success('角色修改成功');
    modalVisible.value = false;
    fetchList();
  } catch (err) {
    const error = err as Error;
    message.error(error.message || '操作失败');
  } finally {
    submitting.value = false;
  }
}

async function handleDelete(record: User) {
  try {
    await userApi.delete(record.id);
    message.success('删除成功');
    // 当前页删空时自动回退一页
    if (userList.value.length === 1 && currentPage.value > 1) {
      currentPage.value -= 1;
    }
    fetchList();
  } catch (err) {
    const error = err as Error;
    message.error(error.message || '删除失败');
  }
}

onMounted(fetchList);
</script>

<style scoped>
.user-manage {
  width: 100%;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.role-edit-form {
  padding: 8px 0;
}

.user-info-text {
  color: #666;
  margin-bottom: 16px;
}
</style>
