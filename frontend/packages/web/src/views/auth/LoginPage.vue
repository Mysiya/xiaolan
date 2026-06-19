<template>
  <div class="login-page">
    <div class="login-card">
      <h1 class="app-title">小蓝书</h1>
      <p class="app-subtitle">知识分享，沉淀价值</p>

      <el-tabs v-model="loginType" class="login-tabs">
        <el-tab-pane label="验证码登录" name="code">
          <el-form size="large" @submit.prevent="loginByCode">
            <el-form-item>
              <el-input v-model="phone" placeholder="手机号" maxlength="11" />
            </el-form-item>
            <el-form-item>
              <el-input v-model="code" placeholder="验证码" maxlength="6">
                <template #append>
                  <el-button :disabled="countdown > 0" @click="sendCode" text class="code-btn">
                    {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
            <el-button type="primary" size="large" block @click="loginByCode" :loading="loading">
              登录
            </el-button>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="密码登录" name="password">
          <el-form size="large" @submit.prevent="loginByPassword">
            <el-form-item>
              <el-input v-model="username" placeholder="用户名 / 手机号" />
            </el-form-item>
            <el-form-item>
              <el-input v-model="password" type="password" placeholder="密码" show-password />
            </el-form-item>
            <el-button type="primary" size="large" block @click="loginByPassword" :loading="loading">
              登录
            </el-button>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div class="login-footer">
        <el-button text @click="$router.push('/register')">还没有账号？立即注册</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { authApi } from '@/api/auth'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loginType = ref<'code' | 'password'>('code')
const phone = ref('')
const code = ref('')
const username = ref('')
const password = ref('')
const countdown = ref(0)
const loading = ref(false)

async function sendCode() {
  if (!phone.value) { ElMessage.warning('请输入手机号'); return }
  if (!/^1\d{10}$/.test(phone.value)) { ElMessage.warning('手机号格式不正确'); return }
  try {
    const res = await authApi.sendCode(phone.value)
    if (res.data?.code) {
      ElMessage.success({ message: `验证码：${res.data.code}`, duration: 15000 })
    }
    countdown.value = 60
    const t = setInterval(() => { countdown.value--; if (countdown.value <= 0) clearInterval(t) }, 1000)
  } catch { /* interceptor */ }
}

async function loginByCode() {
  if (!phone.value || !code.value) { ElMessage.warning('请填写手机号和验证码'); return }
  loading.value = true
  try {
    await userStore.loginByCode(phone.value, code.value)
    ElMessage.success('登录成功')
    router.push((route.query.redirect as string) || '/')
  } catch { /* interceptor */ }
  finally { loading.value = false }
}

async function loginByPassword() {
  if (!username.value || !password.value) { ElMessage.warning('请填写用户名和密码'); return }
  loading.value = true
  try {
    await userStore.loginByPassword(username.value, password.value)
    ElMessage.success('登录成功')
    router.push((route.query.redirect as string) || '/')
  } catch { /* interceptor */ }
  finally { loading.value = false }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 380px;
  background: #fff;
  border-radius: 16px;
  padding: 44px 32px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
}

.app-title {
  text-align: center;
  font-size: 28px;
  font-weight: 700;
  color: #2c3e50;
  letter-spacing: 2px;
}

.app-subtitle {
  text-align: center;
  font-size: 14px;
  color: #8899aa;
  margin: 6px 0 32px;
}

.login-tabs { margin-bottom: 8px; }

.login-tabs :deep(.el-tabs__nav-wrap::after) { height: 1px; }
.login-tabs :deep(.el-tabs__active-bar) { background: #2c3e50; }
.login-tabs :deep(.el-tabs__item.is-active) { color: #2c3e50; font-weight: 600; }

.code-input :deep(.el-input-group__append) { padding: 0; }

.code-btn {
  padding: 0 14px;
  height: 100%;
  color: #2c3e50;
  white-space: nowrap;
  font-size: 13px;
}

.login-footer { text-align: center; margin-top: 24px; }
</style>
