<template>
  <div class="note-review">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">待审核笔记</span>
          <el-button text @click="fetchNotes" :loading="loading">
            <el-icon><Refresh /></el-icon> 刷新
          </el-button>
        </div>
      </template>

      <el-table :data="notes" v-loading="loading" empty-text="暂无待审核笔记" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="title" label="标题" min-width="150" show-overflow-tooltip />
        <el-table-column prop="author_name" label="作者" width="120" />
        <el-table-column label="内容预览" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="content-preview">{{ row.content?.substring(0, 80) || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="提交时间" width="160">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="success" @click="approve(row)" :loading="row._approving">
              <el-icon><Select /></el-icon> 通过
            </el-button>
            <el-button size="small" type="danger" @click="reject(row)" :loading="row._rejecting">
              <el-icon><CloseBold /></el-icon> 拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrap" v-if="total > pageSize">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next"
          @current-change="fetchNotes"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '@/api'

const notes = ref<any[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

async function fetchNotes() {
  loading.value = true
  try {
    const res = await adminApi.getPendingNotes(currentPage.value, pageSize.value)
    notes.value = (res.data?.records || []).map((n: any) => ({ ...n, _approving: false, _rejecting: false }))
    total.value = res.data?.total || 0
  } catch {
    // handled by interceptor
  } finally {
    loading.value = false
  }
}

async function approve(row: any) {
  try {
    await ElMessageBox.confirm(`确定通过笔记「${row.title}」？`, '审核确认')
  } catch { return }

  row._approving = true
  try {
    await adminApi.approveNote(row.id)
    ElMessage.success('已通过')
    notes.value = notes.value.filter(n => n.id !== row.id)
    total.value--
  } catch {
    // handled by interceptor
  } finally {
    row._approving = false
  }
}

async function reject(row: any) {
  try {
    await ElMessageBox.confirm(`确定拒绝笔记「${row.title}」？`, '审核确认', { type: 'warning' })
  } catch { return }

  row._rejecting = true
  try {
    await adminApi.rejectNote(row.id)
    ElMessage.success('已拒绝')
    notes.value = notes.value.filter(n => n.id !== row.id)
    total.value--
  } catch {
    // handled by interceptor
  } finally {
    row._rejecting = false
  }
}

function formatTime(time: string) {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

// 初始化加载
fetchNotes()
</script>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
}

.content-preview {
  color: #999;
  font-size: 13px;
}

.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}
</style>
