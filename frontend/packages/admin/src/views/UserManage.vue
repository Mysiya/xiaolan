<template>
  <div class="user-manage">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">用户管理</span>
          <div class="header-actions">
            <el-input
              v-model="keyword"
              placeholder="搜索用户名/手机号"
              size="small"
              clearable
              style="width: 220px"
              @keyup.enter="search"
              @clear="search"
            >
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-button size="small" type="primary" @click="search">搜索</el-button>
          </div>
        </div>
      </template>

      <el-table :data="users" v-loading="loading" empty-text="暂无用户数据" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : row.status === 2 ? 'danger' : 'info'" size="small">
              {{ statusMap[row.status] || '未知' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="note_count" label="笔记数" width="80" />
        <el-table-column prop="follower_count" label="粉丝" width="80" />
        <el-table-column prop="created_at" label="注册时间" width="160">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 1"
              size="small"
              type="danger"
              @click="banUser(row)"
              :loading="row._banning"
            >
              封禁
            </el-button>
            <el-tag v-else-if="row.status === 2" type="danger" size="small">已封禁</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap" v-if="total > pageSize">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next"
          @current-change="fetchUsers"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '@/api'

const users = ref<any[]>([])
const loading = ref(false)
const keyword = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

const statusMap: Record<number, string> = { 1: '正常', 2: '封禁', 3: '注销' }

async function fetchUsers() {
  loading.value = true
  try {
    const res = await adminApi.getUsers({
      page: currentPage.value,
      size: pageSize.value,
      keyword: keyword.value || undefined,
    })
    users.value = (res.data?.records || []).map((u: any) => ({ ...u, _banning: false }))
    total.value = res.data?.total || 0
  } catch {
    // handled by interceptor
  } finally {
    loading.value = false
  }
}

function search() {
  currentPage.value = 1
  fetchUsers()
}

async function banUser(row: any) {
  try {
    await ElMessageBox.confirm(`确定封禁用户「${row.username}」？`, '封禁确认', { type: 'warning' })
  } catch { return }

  row._banning = true
  try {
    await adminApi.banUser(row.id)
    ElMessage.success('已封禁')
    row.status = 2
  } catch {
    // handled by interceptor
  } finally {
    row._banning = false
  }
}

function formatTime(time: string) {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

fetchUsers()
</script>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}
</style>
