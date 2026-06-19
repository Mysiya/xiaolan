<template>
  <div class="home-page">
    <header class="home-header">
      <h1 class="app-logo">小蓝书</h1>
      <div class="header-tabs">
        <span
          v-for="tab in tabs"
          :key="tab.key"
          class="feed-tab"
          :class="{ active: activeTab === tab.key }"
          @click="switchTab(tab.key)"
        >{{ tab.label }}</span>
      </div>
    </header>

    <div class="waterfall-feed" v-loading="loading">
      <div v-if="notes.length === 0 && !loading" class="empty-state">
        <el-empty :description="emptyText" />
      </div>

      <div class="waterfall-container" v-else>
        <div class="waterfall-column" v-for="col in 2" :key="col">
          <transition-group name="note-stagger">
            <NoteCard
              v-for="(note, idx) in getColumnNotes(col)"
              :key="note.id"
              :note="note"
              :style="{ transitionDelay: `${idx * 0.05}s` }"
              @click="$router.push(`/note/${note.id}`)"
            />
          </transition-group>
        </div>
      </div>
    </div>

    <div class="load-more" v-if="hasMore && notes.length > 0">
      <el-button text @click="loadMore" :loading="loadingMore">
        {{ loadingMore ? '' : '加载更多' }}
      </el-button>
    </div>
    <div class="load-end" v-if="!hasMore && notes.length > 0">
      <span>— 已经到底了 —</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { feedApi } from '@/api/feed'
import NoteCard from '@/components/NoteCard.vue'

const activeTab = ref('recommend')
const notes = ref<any[]>([])
const page = ref(1)
const loading = ref(false)
const loadingMore = ref(false)
const hasMore = ref(true)

const tabs = [
  { key: 'recommend', label: '推荐' },
  { key: 'following', label: '关注' },
  { key: 'nearby', label: '附近' },
]

const emptyText = computed(() => {
  if (activeTab.value === 'following') return '关注一些有趣的人吧'
  if (activeTab.value === 'nearby') return '附近暂无内容'
  return '还没有笔记，来写第一篇吧'
})

function getApi() {
  if (activeTab.value === 'following') return feedApi.getFollowing
  if (activeTab.value === 'nearby') return feedApi.getNearby
  return feedApi.getRecommend
}

function getColumnNotes(col: number) {
  return notes.value.filter((_, i) => i % 2 === col - 1)
}

function switchTab(tab: string) {
  if (activeTab.value === tab) return
  activeTab.value = tab
}

async function loadFeed() {
  loading.value = true
  page.value = 1
  try {
    const res = await getApi()(1, 20)
    notes.value = res.data?.records || []
    hasMore.value = (res.data?.records?.length || 0) >= 20
  } catch { /* interceptor handles */ }
  finally { loading.value = false }
}

async function loadMore() {
  if (loadingMore.value || !hasMore.value) return
  loadingMore.value = true
  try {
    const nextPage = page.value + 1
    const res = await getApi()(nextPage, 20)
    const newNotes = res.data?.records || []
    if (newNotes.length > 0) {
      notes.value.push(...newNotes)
      page.value = nextPage
    }
    hasMore.value = newNotes.length >= 20
  } catch { /* interceptor handles */ }
  finally { loadingMore.value = false }
}

watch(activeTab, () => loadFeed())

onMounted(() => loadFeed())
</script>

<style scoped>
.home-page {
  min-height: 100%;
}

.home-header {
  position: sticky;
  top: 0;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  padding: 14px 18px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  z-index: 50;
  border-bottom: 1px solid #e8ecf0;
}

.app-logo {
  font-size: 22px;
  font-weight: 700;
  color: #2c3e50;
  letter-spacing: 1px;
}

.header-tabs {
  display: flex;
  gap: 22px;
}

.feed-tab {
  font-size: 14px;
  color: #8899aa;
  cursor: pointer;
  padding: 4px 0;
  position: relative;
  transition: color 0.2s;
  user-select: none;
}

.feed-tab::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 50%;
  width: 0;
  height: 2px;
  background: #2c3e50;
  border-radius: 2px;
  transition: all 0.25s ease;
  transform: translateX(-50%);
}

.feed-tab:hover { color: #2c3e50; }

.feed-tab.active {
  color: #2c3e50;
  font-weight: 600;
}

.feed-tab.active::after {
  width: 100%;
}

/* ---- 瀑布流 ---- */
.waterfall-container {
  display: flex;
  gap: 10px;
  padding: 10px;
}

.waterfall-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.empty-state { padding: 120px 0; }

.load-more { text-align: center; padding: 20px; }
.load-end { text-align: center; padding: 20px; color: #c0c8d0; font-size: 13px; }

/* ---- 列表入场 ---- */
.note-stagger-enter-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.note-stagger-enter-from {
  opacity: 0;
  transform: translateY(16px);
}
</style>
