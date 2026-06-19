<template>
  <div class="draft-list-page">
    <header class="page-header">
      <el-button text @click="$router.back()"><el-icon><ArrowLeft /></el-icon></el-button>
      <span>草稿箱</span>
      <div style="width:40px"></div>
    </header>
    <div v-if="drafts.length === 0 && !loading" class="empty"><el-empty description="暂无草稿" /></div>
    <div v-for="draft in drafts" :key="draft.id" class="draft-item" @click="$router.push(`/note/edit/${draft.id}?from=draft`)">
      <div class="draft-info">
        <h4>{{ draft.title || '无标题' }}</h4>
        <p>{{ draft.content?.substring(0, 100) || '空内容' }}</p>
        <span class="draft-time">{{ draft.updatedAt }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { noteApi } from '@/api/note'

const drafts = ref<any[]>([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    const res = await noteApi.getDrafts()
    drafts.value = res.data?.records || []
  } catch { /* ignore */ }
  finally { loading.value = false }
})
</script>

<style scoped>
.draft-list-page { background: #fff; min-height: 100%; }
.page-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; border-bottom: 1px solid #f5f5f5; font-size: 16px; font-weight: 500; }
.draft-item { padding: 16px; border-bottom: 1px solid #f5f5f5; cursor: pointer; }
.draft-item h4 { font-size: 15px; margin-bottom: 4px; }
.draft-item p { font-size: 13px; color: #999; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.draft-time { font-size: 11px; color: #bbb; }
.empty { padding: 80px 0; }
</style>
