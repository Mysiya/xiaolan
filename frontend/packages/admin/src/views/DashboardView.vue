<template>
  <div class="dashboard" v-loading="loading">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="12" :sm="6" v-for="card in statCards" :key="card.label">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-inner">
            <div class="stat-icon" :style="{ background: card.bg }">
              <el-icon :size="28"><component :is="card.icon" /></el-icon>
            </div>
            <div class="stat-body">
              <span class="stat-label">{{ card.label }}</span>
              <span class="stat-value">{{ card.value }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-card class="quick-actions" shadow="never">
      <template #header><span class="card-title">快捷操作</span></template>
      <el-space wrap>
        <el-button type="primary" @click="$router.push('/notes')">
          <el-icon><Document /></el-icon> 笔记审核
        </el-button>
        <el-button type="info" @click="$router.push('/users')">
          <el-icon><User /></el-icon> 用户管理
        </el-button>
        <el-button type="warning" @click="$router.push('/reports')">
          <el-icon><Warning /></el-icon> 举报管理
        </el-button>
      </el-space>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { adminApi } from '@/api'

interface StatCard {
  label: string
  value: number
  icon: string
  bg: string
}

const loading = ref(false)
const statCards = reactive<StatCard[]>([
  { label: '总用户数', value: 0, icon: 'UserFilled', bg: '#ecf5ff' },
  { label: '总笔记数', value: 0, icon: 'Document', bg: '#f0f9eb' },
  { label: '今日新增', value: 0, icon: 'TrendCharts', bg: '#fdf6ec' },
  { label: '待审核', value: 0, icon: 'WarningFilled', bg: '#fef0f0' },
])

onMounted(async () => {
  loading.value = true
  try {
    const res = await adminApi.getDashboard()
    const data = res.data
    statCards[0].value = data.userCount ?? 0
    statCards[1].value = data.noteCount ?? 0
    statCards[2].value = data.todayNotes ?? 0
    statCards[3].value = data.pendingCount ?? 0
  } catch {
    // error handled by interceptor
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
}

.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-inner {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4A90D9;
  flex-shrink: 0;
}

.stat-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 13px;
  color: #999;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  line-height: 1;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
}
</style>
