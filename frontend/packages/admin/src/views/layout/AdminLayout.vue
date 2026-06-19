<template>
  <el-container class="admin-layout">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="admin-aside">
      <div class="aside-header">
        <span v-if="!isCollapse" class="logo-text">小蓝书后台</span>
        <span v-else class="logo-icon">📘</span>
      </div>
      <el-menu
        :default-active="route.path"
        :collapse="isCollapse"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#4A90D9"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataAnalysis /></el-icon>
          <template #title>数据面板</template>
        </el-menu-item>
        <el-menu-item index="/notes">
          <el-icon><Document /></el-icon>
          <template #title>笔记审核</template>
        </el-menu-item>
        <el-menu-item index="/users">
          <el-icon><User /></el-icon>
          <template #title>用户管理</template>
        </el-menu-item>
        <el-menu-item index="/reports">
          <el-icon><Warning /></el-icon>
          <template #title>举报管理</template>
        </el-menu-item>
      </el-menu>
      <div class="aside-footer">
        <el-button text class="collapse-btn" @click="isCollapse = !isCollapse">
          <el-icon><Fold v-if="!isCollapse" /><Expand v-else /></el-icon>
        </el-button>
      </div>
    </el-aside>

    <!-- 主体 -->
    <el-container>
      <el-header class="admin-header">
        <div class="header-left">
          <h2>{{ route.meta.title }}</h2>
        </div>
        <div class="header-right">
          <span class="admin-name">{{ adminUser }}</span>
          <el-button type="danger" text size="small" @click="handleLogout">退出</el-button>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const isCollapse = ref(false)
const adminUser = ref(localStorage.getItem('adminUser') || 'Admin')

onMounted(() => {
  const token = localStorage.getItem('adminToken')
  if (!token) {
    router.replace('/login')
  }
})

async function handleLogout() {
  try {
    await ElMessageBox.confirm('确定退出后台？', '提示')
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUser')
    router.replace('/login')
  } catch { /* cancelled */ }
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  overflow: hidden;
}

.admin-aside {
  background: #304156;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
  overflow: hidden;
}

.aside-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.logo-text {
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
}

.logo-icon {
  font-size: 24px;
}

.aside-footer {
  margin-top: auto;
  padding: 8px;
  text-align: center;
  border-top: 1px solid rgba(255,255,255,0.1);
}

.collapse-btn {
  color: #bfcbd9;
  width: 100%;
}

.admin-header {
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 56px;
}

.admin-header h2 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.admin-name {
  font-size: 14px;
  color: #666;
}

.el-main {
  background: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}
</style>
