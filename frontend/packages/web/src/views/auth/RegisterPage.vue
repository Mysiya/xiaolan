<template>
  <div class="register-page">
    <div class="register-card">
      <h1>加入小蓝书</h1>
      <p class="subtitle">开始你的知识分享之旅</p>

      <el-form size="large" @submit.prevent="doRegister">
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
        <el-form-item>
          <el-input v-model="username" placeholder="设置用户名（2-20字）" maxlength="20" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="password" type="password" placeholder="设置密码（6-20位）" show-password maxlength="20" />
        </el-form-item>
        <el-button type="primary" size="large" block @click="doRegister" :loading="loading">注册</el-button>
      </el-form>

      <div class="footer">
        <el-button text @click="$router.push('/login')">已有账号？去登录</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { authApi } from '@/api/auth'

const router = useRouter()
const userStore = useUserStore()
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

async function doRegister() {
  if (!phone.value || !code.value || !username.value || !password.value) {
    ElMessage.warning('请填写完整信息'); return
  }
  if (!/^1\d{10}$/.test(phone.value)) { ElMessage.warning('手机号格式不正确'); return }
  if (username.value.length < 2) { ElMessage.warning('用户名至少 2 个字'); return }
  if (password.value.length < 6) { ElMessage.warning('密码至少 6 位'); return }
  loading.value = true
  try {
    await userStore.register({
      phone: phone.value, code: code.value,
      username: username.value, password: password.value,
    })
    ElMessage.success('注册成功，欢迎加入')
    router.push('/')
  } catch { /* interceptor */ }
  finally { loading.value = false }
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
  padding: 20px;
}

.register-card {
  width: 100%;
  max-width: 380px;
  background: #fff;
  border-radius: 16px;
  padding: 44px 32px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
}

h1 {
  text-align: center;
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
}

.subtitle {
  text-align: center;
  font-size: 14px;
  color: #8899aa;
  margin: 6px 0 28px;
}

.code-btn {
  padding: 0 14px;
  height: 100%;
  color: #2c3e50;
  white-space: nowrap;
  font-size: 13px;
}

.footer { text-align: center; margin-top: 24px; }
</style>
