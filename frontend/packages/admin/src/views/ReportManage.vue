<template>
  <div class="report-manage">
    <el-card shadow="never">
      <template #header>
        <span class="card-title">举报管理</span>
      </template>

      <el-table :data="reports" v-loading="loading" empty-text="暂无举报数据" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="reason" label="举报原因" min-width="150" show-overflow-tooltip />
        <el-table-column prop="reporter_name" label="举报人" width="120" />
        <el-table-column label="举报对象" min-width="150">
          <template #default="{ row }">
            <span v-if="row.target_type === 'note'">📝 {{ row.target_title || '笔记' }}</span>
            <span v-else-if="row.target_type === 'user'">👤 {{ row.target_name || '用户' }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'warning' : row.status === 1 ? 'success' : 'info'" size="small">
              {{ ['待处理', '已处理', '已忽略'][row.status] || '未知' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="举报时间" width="160">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right" v-if="false">
          <!-- 预留操作按钮：忽略/处理 -->
          <template #default>
            <el-button size="small" type="success">忽略</el-button>
            <el-button size="small" type="danger">处理</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const reports = ref<any[]>([])
const loading = ref(false)

function formatTime(time: string) {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

// TODO: 后端暂无举报列表 API，预留数据加载逻辑
// fetchReports()
</script>

<style scoped>
.card-title {
  font-size: 15px;
  font-weight: 600;
}
</style>
