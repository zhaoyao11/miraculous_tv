<template>
  <a-modal
    v-model:open="visible"
    :footer="null"
    :width="400"
    centered
    @cancel="handleClose"
  >
    <a-tabs
      v-model:active-key="activeTab"
      centered
    >
      <!-- 登录 Tab -->
      <a-tab-pane
        key="login"
        tab="登录"
      >
        <a-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          layout="vertical"
          @finish="handleLogin"
        >
          <a-form-item
            label="用户名"
            name="username"
          >
            <a-input
              v-model:value="loginForm.username"
              placeholder="请输入用户名"
              :maxlength="20"
            />
          </a-form-item>

          <a-form-item
            label="密码"
            name="password"
          >
            <a-input-password
              v-model:value="loginForm.password"
              placeholder="请输入密码"
              :maxlength="20"
            />
          </a-form-item>

          <a-form-item>
            <a-button
              type="primary"
              html-type="submit"
              block
              :loading="loading"
            >
              登录
            </a-button>
          </a-form-item>
        </a-form>
      </a-tab-pane>

      <!-- 注册 Tab -->
      <a-tab-pane
        key="register"
        tab="注册"
      >
        <a-form
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          layout="vertical"
          @finish="handleRegister"
        >
          <a-form-item
            label="用户名"
            name="username"
          >
            <a-input
              v-model:value="registerForm.username"
              placeholder="3-20 位字母、数字或下划线"
              :maxlength="20"
            />
          </a-form-item>

          <a-form-item
            label="密码"
            name="password"
          >
            <a-input-password
              v-model:value="registerForm.password"
              placeholder="6-20 位密码"
              :maxlength="20"
            />
          </a-form-item>

          <a-form-item
            label="确认密码"
            name="confirmPassword"
          >
            <a-input-password
              v-model:value="registerForm.confirmPassword"
              placeholder="请再次输入密码"
              :maxlength="20"
            />
          </a-form-item>

          <a-form-item>
            <a-button
              type="primary"
              html-type="submit"
              block
              :loading="loading"
            >
              注册
            </a-button>
          </a-form-item>
        </a-form>
      </a-tab-pane>
    </a-tabs>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue';
import { message } from 'ant-design-vue';
import type { FormInstance, Rule } from 'ant-design-vue/es/form';
import { useUserStore } from '@/stores';

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
  success: [];
}>();

const userStore = useUserStore();

const visible = ref(props.open);
const activeTab = ref<'login' | 'register'>('login');
const loading = ref(false);
const loginFormRef = ref<FormInstance>();
const registerFormRef = ref<FormInstance>();

const loginForm = reactive({
  username: '',
  password: '',
});

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
});

// ==================== 表单校验规则 ====================
const loginRules: Record<string, Rule[]> = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

const registerRules: Record<string, Rule[]> = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9_]{3,20}$/,
      message: '3-20 位字母、数字或下划线',
      trigger: 'blur',
    },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度 6-20 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (_rule: Rule, value: string) => {
        if (value !== registerForm.password) {
          return Promise.reject('两次输入的密码不一致');
        }
        return Promise.resolve();
      },
      trigger: 'blur',
    },
  ],
};

// ==================== 事件处理 ====================
watch(
  () => props.open,
  (val) => {
    visible.value = val;
  },
);

async function handleLogin(): Promise<void> {
  loading.value = true;
  try {
    await userStore.login(loginForm.username, loginForm.password);
    message.success('登录成功');
    resetForms();
    emit('success');
  } catch {
    // 错误信息由响应拦截器统一处理
  } finally {
    loading.value = false;
  }
}

async function handleRegister(): Promise<void> {
  loading.value = true;
  try {
    await userStore.register(registerForm.username, registerForm.password);
    message.success('注册成功');
    resetForms();
    emit('success');
  } catch {
    // 错误信息由响应拦截器统一处理
  } finally {
    loading.value = false;
  }
}

/** 仅重置表单，不关闭弹窗 */
function resetForms(): void {
  loginFormRef.value?.resetFields();
  registerFormRef.value?.resetFields();
  activeTab.value = 'login';
}

/** 用户主动关闭弹窗（点击遮罩/ESC/取消） */
function handleClose(): void {
  emit('update:open', false);
  resetForms();
}
</script>
