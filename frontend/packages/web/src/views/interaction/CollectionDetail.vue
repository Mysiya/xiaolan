<template>
  <div class="collection-detail">
    <header class="page-header">
      <el-button text @click="$router.back()"><el-icon><ArrowLeft /></el-icon></el-button>
      <span>收藏夹</span>
      <div style="width:40px"></div>
    </header>
    <div v-if="notes.length === 0" class="empty"><el-empty description="收藏夹是空的" /></div>
    <div class="waterfall-container">
      <div class="waterfall-column" v-for="col in 2" :key="col">
        <NoteCard v-for="note in getColumnNotes(col)" :key="note.id" :note="note"
                  @click="$router.push(`/note/${note.id}`)" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { interactionApi } from '@/api/interaction'
import NoteCard from '@/components/NoteCard.vue'

const route = useRoute()
const notes = ref<any[]>([])

function getColumnNotes(col: number) { return notes.value.filter((_, i) => i % 2 === col - 1) }

onMounted(async () => {
  try {
    const res = await interactionApi.getCollectionNotes(Number(route.params.id))
    notes.value = res.data?.records || []
  } catch { /* ignore */ }
})
</script>

<style scoped>
.collection-detail { background: #fff; min-height: 100%; }
.page-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; border-bottom: 1px solid #f5f5f5; font-size: 16px; font-weight: 500; }
.waterfall-container { display: flex; gap: 8px; padding: 8px; }
.waterfall-column { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.empty { padding: 80px 0; }
</style>
