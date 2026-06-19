<template>
  <div class="collection-list-page">
    <header class="page-header">
      <el-button text @click="$router.back()"><el-icon><ArrowLeft /></el-icon></el-button>
      <span>我的收藏</span>
      <el-button text type="primary" size="small" @click="showCreateDialog = true">新建</el-button>
    </header>
    <div v-if="collections.length === 0" class="empty"><el-empty description="还没有收藏夹" /></div>
    <div v-for="col in collections" :key="col.id" class="collection-item" @click="$router.push(`/collections/${col.id}`)">
      <div class="col-cover" v-if="col.coverUrl"><img :src="col.coverUrl" /></div>
      <div v-else class="col-cover placeholder"><el-icon size="28"><Folder /></el-icon></div>
      <div class="col-info"><h4>{{ col.name }}</h4><span>{{ col.count || 0 }} 条内容</span></div>
      <el-tag v-if="!col.isPublic" size="small">私密</el-tag>
    </div>

    <el-dialog v-model="showCreateDialog" title="新建收藏夹" width="90%">
      <el-input v-model="newCollectionName" placeholder="收藏夹名称" />
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="createCollection">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { interactionApi } from '@/api/interaction'

const collections = ref<any[]>([])
const showCreateDialog = ref(false)
const newCollectionName = ref('')

async function createCollection() {
  if (!newCollectionName.value.trim()) { ElMessage.warning('请输入名称'); return }
  await interactionApi.createCollection(newCollectionName.value)
  ElMessage.success('创建成功')
  showCreateDialog.value = false
  newCollectionName.value = ''
  fetchCollections()
}

async function fetchCollections() {
  try {
    const res = await interactionApi.getCollections()
    collections.value = res.data?.records || []
  } catch { /* ignore */ }
}

onMounted(fetchCollections)
</script>

<style scoped>
.collection-list-page { background: #fff; min-height: 100%; }
.page-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; border-bottom: 1px solid #f5f5f5; font-size: 16px; font-weight: 500; }
.collection-item { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #f5f5f5; cursor: pointer; }
.col-cover { width: 56px; height: 56px; border-radius: 8px; overflow: hidden; }
.col-cover img { width: 100%; height: 100%; object-fit: cover; }
.col-cover.placeholder { background: #f5f5f5; display: flex; align-items: center; justify-content: center; color: #ccc; }
.col-info { flex: 1; }
.col-info h4 { font-size: 15px; margin-bottom: 2px; }
.col-info span { font-size: 12px; color: #999; }
.empty { padding: 80px 0; }
</style>
