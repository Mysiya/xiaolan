<template>
  <div class="note-detail" v-loading="loading">
    <header class="detail-header">
      <el-button text @click="$router.back()">
        <el-icon size="20"><ArrowLeft /></el-icon>
      </el-button>
      <span class="header-title">笔记详情</span>
      <el-dropdown trigger="click">
        <el-button text><el-icon size="20"><MoreFilled /></el-icon></el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="shareNote"><el-icon><Share /></el-icon> 分享</el-dropdown-item>
            <el-dropdown-item v-if="isOwner" @click="$router.push(`/note/edit/${note.id}`)">
              <el-icon><Edit /></el-icon> 编辑
            </el-dropdown-item>
            <el-dropdown-item v-if="isOwner" @click="deleteNote">
              <el-icon><Delete /></el-icon> 删除
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </header>

    <div v-if="note.id" class="note-body">
      <!-- 作者 -->
      <div class="author-bar" @click="$router.push(`/user/${note.userId}`)">
        <el-avatar :size="44" :src="note.authorAvatar" />
        <div class="author-info">
          <span class="author-name">{{ note.authorName }}</span>
          <span class="publish-time">{{ formatTime(note.createdAt) }}</span>
        </div>
        <el-button
          v-if="!isOwner" size="small" round
          :type="note.isFollowed ? 'default' : 'primary'"
          @click.stop="toggleFollow"
        >{{ note.isFollowed ? '已关注' : '+ 关注' }}</el-button>
      </div>

      <h1 class="note-title">{{ note.title }}</h1>

      <div class="note-content" v-html="note.content"></div>

      <div class="note-images" v-if="note.images?.length">
        <img v-for="(img, i) in note.images" :key="i" :src="img"
             @click="previewImage(i)" loading="lazy" />
      </div>

      <div class="note-tags" v-if="note.tags?.length">
        <el-tag v-for="(tag, i) in note.tags" :key="i" size="small" effect="plain" round>
          #{{ tag }}
        </el-tag>
      </div>

      <div class="note-location" v-if="note.location">
        <el-icon><Location /></el-icon> {{ note.location }}
      </div>

      <!-- 互动栏 -->
      <div class="interaction-bar">
        <div class="action-btn" @click="toggleLike">
          <el-icon :class="{ liked: note.isLiked }" size="22">
            <component :is="note.isLiked ? 'StarFilled' : 'Star'" />
          </el-icon>
          <span>{{ formatCount(note.likeCount) }}</span>
        </div>
        <div class="action-btn" @click="scrollToComment">
          <el-icon size="22"><ChatDotRound /></el-icon>
          <span>{{ formatCount(note.commentCount) }}</span>
        </div>
        <div class="action-btn" @click="toggleCollect">
          <el-icon :class="{ collected: note.isCollected }" size="22">
            <component :is="note.isCollected ? 'FolderChecked' : 'Folder'" />
          </el-icon>
          <span>{{ formatCount(note.collectCount) }}</span>
        </div>
        <div class="action-btn" @click="shareNote">
          <el-icon size="22"><Share /></el-icon>
          <span>分享</span>
        </div>
      </div>

      <div class="comment-section" ref="commentSectionRef">
        <h3>评论<span v-if="note.commentCount"> ({{ note.commentCount }})</span></h3>
        <CommentList :note-id="note.id" />
      </div>
    </div>

    <!-- 图片预览 -->
    <el-image-viewer
      v-if="previewVisible"
      :url-list="note.images"
      :initial-index="previewIndex"
      @close="previewVisible = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { noteApi } from '@/api/note'
import { interactionApi } from '@/api/interaction'
import { userApi } from '@/api/user'
import { useUserStore } from '@/stores/user'
import CommentList from '@/components/CommentList.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const note = ref<any>({})
const loading = ref(true)
const commentSectionRef = ref<HTMLElement>()
const previewVisible = ref(false)
const previewIndex = ref(0)

const isOwner = computed(() => userStore.userInfo?.id === note.value.userId)

async function fetchNote() {
  loading.value = true
  try {
    const res = await noteApi.getDetail(Number(route.params.id))
    note.value = res.data || {}
  } catch { /* interceptor */ }
  finally { loading.value = false }
}

function toggleLike() {
  if (!userStore.isLoggedIn) { router.push('/login'); return }
  const method = note.value.isLiked ? interactionApi.unlike : interactionApi.like
  method('note', note.value.id).then(() => {
    note.value.isLiked = !note.value.isLiked
    note.value.likeCount += note.value.isLiked ? 1 : -1
  }).catch(() => {})
}

function toggleCollect() {
  if (!userStore.isLoggedIn) { router.push('/login'); return }
  if (note.value.isCollected) {
    interactionApi.uncollect(note.value.id, 0).then(() => {
      note.value.isCollected = false
      note.value.collectCount--
    }).catch(() => {})
  } else {
    router.push({ name: 'Collections', query: { noteId: String(note.value.id) } })
  }
}

function toggleFollow() {
  const method = note.value.isFollowed ? userApi.unfollow : userApi.follow
  method(note.value.userId).then(() => {
    note.value.isFollowed = !note.value.isFollowed
  }).catch(() => {})
}

function scrollToComment() {
  commentSectionRef.value?.scrollIntoView({ behavior: 'smooth' })
}

async function deleteNote() {
  try {
    await ElMessageBox.confirm('确定删除这篇笔记吗？', '提示', { type: 'warning' })
    await noteApi.delete(note.value.id)
    ElMessage.success('已删除')
    router.back()
  } catch { /* cancelled */ }
}

function shareNote() { ElMessage.info('分享功能开发中') }

function previewImage(index: number) {
  previewIndex.value = index
  previewVisible.value = true
}

function formatTime(time: string) {
  if (!time) return ''
  const diff = Date.now() - new Date(time).getTime()
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  return new Date(time).toLocaleDateString()
}

function formatCount(c: number) {
  if (!c) return '0'
  if (c >= 10000) return (c / 10000).toFixed(1) + 'w'
  if (c >= 1000) return (c / 1000).toFixed(1) + 'k'
  return String(c)
}

onMounted(fetchNote)
</script>

<style scoped>
.note-detail { background: #fff; min-height: 100%; }

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  border-bottom: 1px solid #e8ecf0;
  position: sticky;
  top: 0;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(10px);
  z-index: 50;
}

.header-title { font-size: 16px; font-weight: 600; color: #2c3e50; }

.note-body { padding: 20px 18px; }

.author-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 22px;
  cursor: pointer;
}

.author-info { flex: 1; display: flex; flex-direction: column; }
.author-name { font-size: 16px; font-weight: 600; color: #2c3e50; }
.publish-time { font-size: 12px; color: #8899aa; margin-top: 2px; }

.note-title {
  font-size: 23px;
  font-weight: 700;
  color: #1a2634;
  margin-bottom: 18px;
  line-height: 1.4;
}

.note-content {
  font-size: 16px;
  line-height: 1.9;
  color: #3a4a5a;
  margin-bottom: 24px;
  word-break: break-word;
}

.note-images {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  margin-bottom: 20px;
}

.note-images img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 6px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.note-images img:hover { opacity: 0.85; }

.note-tags { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }

.note-location {
  font-size: 13px;
  color: #667788;
  margin-bottom: 22px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.interaction-bar {
  display: flex;
  justify-content: space-around;
  padding: 18px 0;
  border-top: 1px solid #e8ecf0;
  border-bottom: 1px solid #e8ecf0;
  margin-bottom: 28px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #667788;
  cursor: pointer;
  transition: transform 0.15s, color 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.action-btn:active { transform: scale(0.88); }
.liked { color: #c0392b; }
.collected { color: #e67e22; }

.comment-section { padding-top: 8px; }
.comment-section h3 { margin-bottom: 18px; font-size: 17px; font-weight: 600; color: #2c3e50; }
</style>
