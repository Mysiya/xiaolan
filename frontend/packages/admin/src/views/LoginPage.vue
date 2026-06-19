<template>
  <div class="admin-login">
    <div class="login-card">
      <h1>小蓝书后台</h1>
      <p class="subtitle">管理员登录</p>
      <el-form size="large" @submit.prevent="handleLogin">
        <el-form-item>
          <el-input v-model="username" placeholder="用户名">
            <template #prefix><el-icon><User /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input v-model="password" type="password" placeholder="密码" show-password>
            <template #prefix><el-icon><Lock /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-button type="primary" size="large" block @click="handleLogin" :loading="loading">登录</el-button>
      </el-form>
      <p class="hint">默认账号：admin / admin123</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { adminApi } from '@/api'

const router = useRouter()
const username = ref('')
const password = ref('')
const loading = ref(false)

async function handleLogin() {
  if (!username.value || !password.value) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  loading.value = true
  try {
    const res = await adminApi.login(username.value, password.value)
    const { token, username: name } = res.data
    localStorage.setItem('adminToken', token)
    localStorage.setItem('adminUser', name)
    ElMessage.success('登录成功')
    router.replace('/dashboard')
  } catch {
    // error handled by interceptor
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.admin-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #304156 0%, #4A90D9 100%);
}

.login-card {
  width: 100%;
  max-width: 380px;
  background: #fff;
  border-radius: 12px;
  padding: 48px 36px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.login-card h1 {
  text-align: center;
  font-size: 24px;
  color: #304156;
  margin-bottom: 4px;
}

.subtitle {
  text-align: center;
  color: #999;
  font-size: 14px;
  margin-bottom: 32px;
}

.hint {
  text-align: center;
  color: #bbb;
  font-size: 12px;
  margin-top: 20px;
}
</style>
