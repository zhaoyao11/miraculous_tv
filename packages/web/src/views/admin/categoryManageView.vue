<template>
  <div class="category-manage">
    <div class="page-header">
      <h2>分类管理</h2>
      <a-button
        type="primary"
        @click="handleAdd"
      >
        新增分类
      </a-button>
    </div>

    <a-table
      :data-source="categoryList"
      :columns="columns"
      :loading="loading"
      row-key="id"
      :pagination="paginationConfig"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          {{ formatEmpty(record.name) }}
        </template>
        <template v-else-if="column.key === 'visible'">
          <a-switch
            :checked="record.visible"
            checked-children="显示"
            un-checked-children="隐藏"
            @change="(checked: boolean) => handleToggleVisible(record, checked)"
          />
        </template>
        <template v-else-if="column.key === 'createdAt'">
          {{ formatDateTime(record.createdAt) }}
        </template>
        <template v-else-if="column.key === 'updatedAt'">
          {{ formatDateTime(record.updatedAt) }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button
              type="link"
              size="small"
              @click="handleEdit(record)"
            >
              编辑
            </a-button>
            <a-popconfirm
              title="确定删除该分类吗？"
              ok-text="确定"
              cancel-text="取消"
              @confirm="handleDelete(record)"
            >
              <a-button
                type="link"
                danger
                size="small"
              >
                删除
              </a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="editingCategory ? '编辑分类' : '新增分类'"
      :confirm-loading="submitting"
      ok-text="确定"
      cancel-text="取消"
      @ok="handleSubmit"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        layout="vertical"
      >
        <a-form-item
          label="分类名称"
          name="name"
        >
          <a-input
            v-model:value="formData.name"
            placeholder="请输入分类名称"
            :maxlength="50"
          />
        </a-form-item>
        <a-form-item
          label="排序权重"
          name="sort"
          extra="数字越小越靠前"
        >
          <a-input-number
            v-model:value="formData.sort"
            :min="0"
            :max="999"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item
          label="前台展示"
          name="visible"
        >
          <a-switch
            v-model:checked="formData.visible"
            checked-children="显示"
            un-checked-children="隐藏"
          />
          <span class="form-hint">隐藏后前台 Header 不显示该分类，但分类本身保留</span>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import type { TableColumnsType, TableProps } from 'ant-design-vue';
import type { FormInstance } from 'ant-design-vue';
import { categoryApi } from '@/api';
import { formatDateTime, formatEmpty } from '@/utils';
import type { Category } from '@miraculous-tv/shared';

const categoryList = ref<Category[]>([]);
const loading = ref(false);
const modalVisible = ref(false);
const submitting = ref(false);
const editingCategory = ref<Category | null>(null);
const formRef = ref<FormInstance>();

/** 分页（分类总量少，接口一次返回全量，前端分页） */
const currentPage = ref(1);
const pageSize = ref(10);

const formData = ref({
  name: '',
  sort: 0,
  visible: true,
});

const rules = {
  name: [{ required: true, message: '请输入分类名称' }],
};

const columns: TableColumnsType = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '分类名称', dataIndex: 'name', key: 'name' },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 100 },
  { title: '前台展示', key: 'visible', width: 120 },
  { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 190 },
  { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 190 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
];

const paginationConfig = computed(() => ({
  current: currentPage.value,
  pageSize: pageSize.value,
  total: categoryList.value.length,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (t: number) => `共 ${t} 条`,
}));

async function fetchList() {
  loading.value = true;
  try {
    categoryList.value = await categoryApi.findAllAdmin();
  } catch {
    message.error('获取分类列表失败');
  } finally {
    loading.value = false;
  }
}

const handleTableChange: TableProps['onChange'] = (pag) => {
  currentPage.value = pag.current ?? 1;
  pageSize.value = pag.pageSize ?? 10;
};

function handleAdd() {
  editingCategory.value = null;
  formData.value = { name: '', sort: 0, visible: true };
  modalVisible.value = true;
}

function handleEdit(record: Category) {
  editingCategory.value = record;
  formData.value = {
    name: record.name,
    sort: record.sort,
    visible: record.visible,
  };
  modalVisible.value = true;
}

async function handleSubmit() {
  try {
    await formRef.value?.validateFields();
  } catch {
    return;
  }

  submitting.value = true;
  try {
    if (editingCategory.value) {
      await categoryApi.update(editingCategory.value.id, formData.value);
      message.success('更新成功');
    } else {
      await categoryApi.create(formData.value);
      message.success('创建成功');
    }
    modalVisible.value = false;
    fetchList();
  } catch (err) {
    const error = err as Error;
    message.error(error.message || '操作失败');
  } finally {
    submitting.value = false;
  }
}

async function handleDelete(record: Category) {
  try {
    await categoryApi.delete(record.id);
    message.success('删除成功');
    // 当前页删空时自动回退一页
    if (categoryList.value.length === 1 && currentPage.value > 1) {
      currentPage.value -= 1;
    }
    fetchList();
  } catch (err) {
    const error = err as Error;
    message.error(error.message || '删除失败');
  }
}

async function handleToggleVisible(record: Category, checked: boolean) {
  try {
    await categoryApi.update(record.id, { visible: checked });
    record.visible = checked;
    message.success(checked ? '已设为显示' : '已设为隐藏');
  } catch {
    message.error('操作失败');
  }
}

onMounted(fetchList);
</script>

<style scoped>
.category-manage {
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

.form-hint {
  margin-left: 12px;
  color: #999;
  font-size: 13px;
}
</style>
