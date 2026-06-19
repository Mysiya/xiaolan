<template>
  <div class="search-page">
    <div class="search-bar-wrapper">
      <el-input
        v-model="keyword"
        placeholder="搜索笔记、用户、话题..."
        size="large"
        clearable
        @keyup.enter="doSearch"
        @clear="keyword = ''"
      >
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-button type="primary" @click="doSearch" :disabled="!keyword.trim()">搜索</el-button>
    </div>
    <div v-if="!keyword" class="search-default">
      <div class="hot-section" v-if="hotList.length > 0">
        <h3>🔥 热门搜索</h3>
        <div class="hot-tags">
          <span v-for="(item, i) in hotList" :key="i" class="hot-tag"
                :class="{ 'top3': i < 3 }"
                @click="keyword = item.word; doSearch()">
            <em v-if="i < 3" class="rank">{{ i + 1 }}</em>
            {{ item.word }}
          </span>
        </div>
      </div>
      <div class="history-section" v-if="history.length > 0">
        <div class="section-header">
          <h3>📋 搜索历史</h3>
          <el-button text size="small" @click="clearHistory">清空</el-button>
        </div>
        <div class="history-tags">
          <el-tag v-for="(item, i) in history" :key="i" closable @click="keyword = item; doSearch()"
                  @close="removeHistoryItem(i)">{{ item }}</el-tag>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { searchApi } from '@/api/search'

const router = useRouter()
const keyword = ref('')
const hotList = ref<any[]>([])
const history = ref<string[]>([])

function doSearch() {
  if (!keyword.value.trim()) return
  // 保存到历史
  if (!history.value.includes(keyword.value)) {
    history.value.unshift(keyword.value)
    if (history.value.length > 20) history.value.pop()
    localStorage.setItem('searchHistory', JSON.stringify(history.value))
  }
  router.push({ name: 'SearchResult', query: { q: keyword.value } })
}

async function loadHotSearch() {
  try {
    const res = await searchApi.getHotSearch()
    hotList.value = res.data || []
  } catch { /* ignore */ }
}

function clearHistory() {
  history.value = []
  localStorage.removeItem('searchHistory')
}

function removeHistoryItem(index: number) {
  history.value.splice(index, 1)
  localStorage.setItem('searchHistory', JSON.stringify(history.value))
}

onMounted(() => {
  loadHotSearch()
  const saved = localStorage.getItem('searchHistory')
  if (saved) history.value = JSON.parse(saved)
})
</script>

<style scoped>
.search-page { padding: 16px; background: #fff; min-height: 100%; }
.search-bar-wrapper { display: flex; gap: 10px; }
.hot-section, .history-section { margin-top: 24px; }
h3 { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
.hot-tags { display: flex; flex-wrap: wrap; gap: 10px; }
.hot-tag { font-size: 14px; color: #333; cursor: pointer; padding: 6px 12px; background: #f5f5f5; border-radius: 16px; }
.hot-tag.top3 { color: #e74c3c; font-weight: 600; }
.rank { font-style: normal; margin-right: 4px; }
.history-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
</style>
