<template>
  <div class="search-result-page">
    <header class="search-header">
      <el-input v-model="keyword" placeholder="搜索..." size="large" @keyup.enter="doSearch" clearable>
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-button text @click="$router.back()">取消</el-button>
    </header>

    <el-tabs v-model="searchType" @tab-change="doSearch">
      <el-tab-pane label="笔记" name="note" />
      <el-tab-pane label="用户" name="user" />
      <el-tab-pane label="话题" name="tag" />
    </el-tabs>

    <div v-loading="loading" class="search-results">
      <div v-if="results.length === 0 && !loading" class="empty">
        <el-empty description="未找到相关内容" />
      </div>

      <!-- 笔记结果 -->
      <template v-if="searchType === 'note'">
        <NoteCard v-for="note in results" :key="note.id" :note="note"
                  @click="$router.push(`/note/${note.id}`)" />
      </template>

      <!-- 用户结果 -->
      <template v-if="searchType === 'user'">
        <div v-for="user in results" :key="user.id" class="user-item"
             @click="$router.push(`/user/${user.id}`)">
          <el-avatar :size="44" :src="user.avatarUrl" />
          <div class="user-info">
            <span class="username">{{ user.username }}</span>
            <span class="user-bio">{{ user.bio || '这个人很懒，什么都没写~' }}</span>
          </div>
        </div>
      </template>

      <div v-if="hasMore" class="load-more">
        <el-button text @click="loadMore" :loading="loadingMore">加载更多</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { searchApi } from '@/api/search'
import NoteCard from '@/components/NoteCard.vue'

const route = useRoute()
const keyword = ref((route.query.q as string) || '')
const searchType = ref('note')
const results = ref<any[]>([])
const loading = ref(false)
const loadingMore = ref(false)
const page = ref(1)
const hasMore = ref(false)

async function doSearch() {
  loading.value = true
  page.value = 1
  try {
    const res = await searchApi.search({ q: keyword.value, type: searchType.value, page: 1, size: 20 })
    results.value = res.data?.records || []
    hasMore.value = (res.data?.records?.length || 0) >= 20
  } catch { /* ignore */ }
  finally { loading.value = false }
}

async function loadMore() {
  loadingMore.value = true
  try {
    const res = await searchApi.search({ q: keyword.value, type: searchType.value, page: page.value + 1, size: 20 })
    results.value.push(...(res.data?.records || []))
    page.value++
    hasMore.value = (res.data?.records?.length || 0) >= 20
  } catch { /* ignore */ }
  finally { loadingMore.value = false }
}

watch(() => route.query.q, (val) => {
  if (val) { keyword.value = val as string; doSearch() }
}, { immediate: true })
</script>

<style scoped>
.search-result-page { background: #fff; min-height: 100%; }
.search-header { display: flex; gap: 10px; padding: 12px 16px; align-items: center; }
.search-results { padding: 0 16px; }
.user-item { display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid #f5f5f5; cursor: pointer; align-items: center; }
.user-info { display: flex; flex-direction: column; gap: 4px; }
.username { font-size: 15px; font-weight: 500; }
.user-bio { font-size: 12px; color: #999; }
.load-more { text-align: center; padding: 20px; }
.empty { padding: 60px 0; }
</style>
