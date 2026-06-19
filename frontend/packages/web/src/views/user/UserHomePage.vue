<template>
  <div class="user-home">
    <header class="user-header">
      <el-button text @click="$router.back()"><el-icon><ArrowLeft /></el-icon></el-button>
      <span>{{ user.username }}</span>
      <div style="width:40px"></div>
    </header>
    <div v-loading="loading">
      <div class="user-info-card">
        <el-avatar :size="72" :src="user.avatarUrl" />
        <h2>{{ user.username }}</h2>
        <p class="bio">{{ user.bio || '这个人很懒，什么都没写~' }}</p>
        <div class="stats">
          <div class="stat-item"><span class="num">{{ user.noteCount || 0 }}</span><span>笔记</span></div>
          <div class="stat-item" @click="$router.push(`/user/${userId}/followers`)"><span class="num">{{ user.followerCount || 0 }}</span><span>粉丝</span></div>
          <div class="stat-item" @click="$router.push(`/user/${userId}/following`)"><span class="num">{{ user.followingCount || 0 }}</span><span>关注</span></div>
          <div class="stat-item"><span class="num">{{ user.totalLikes || 0 }}</span><span>获赞</span></div>
        </div>
        <div class="actions" v-if="!isSelf">
          <el-button type="primary" @click="toggleFollow">{{ user.isFollowed ? '已关注' : '+ 关注' }}</el-button>
          <el-button @click="sendMessage">私信</el-button>
        </div>
      </div>
      <div class="user-notes">
        <div class="waterfall-container">
          <div class="waterfall-column" v-for="col in 2" :key="col">
            <NoteCard v-for="note in getColumnNotes(col)" :key="note.id" :note="note"
                      @click="$router.push(`/note/${note.id}`)" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/api/user'
import { ElMessage } from 'element-plus'
import NoteCard from '@/components/NoteCard.vue'

const route = useRoute()
const userStore = useUserStore()
const userId = computed(() => Number(route.params.id))
const isSelf = computed(() => userStore.userInfo?.id === userId.value)
const user = ref<any>({})
const notes = ref<any[]>([])
const loading = ref(true)

function getColumnNotes(col: number) { return notes.value.filter((_, i) => i % 2 === col - 1) }

async function toggleFollow() {
  const method = user.value.isFollowed ? userApi.unfollow : userApi.follow
  await method(userId.value)
  user.value.isFollowed = !user.value.isFollowed
  user.value.followerCount += user.value.isFollowed ? 1 : -1
}

function sendMessage() { ElMessage.info('私信功能开发中') }

onMounted(async () => {
  try {
    const res = await userApi.getProfile(userId.value)
    user.value = res.data || {}
  } catch { /* ignore */ }
  finally { loading.value = false }
})
</script>

<style scoped>
.user-home { background: #fff; min-height: 100%; }
.user-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; border-bottom: 1px solid #f5f5f5; font-size: 16px; font-weight: 500; }
.user-info-card { text-align: center; padding: 30px 20px; border-bottom: 1px solid #f5f5f5; }
.user-info-card h2 { margin: 12px 0 4px; font-size: 20px; }
.bio { color: #999; font-size: 13px; margin-bottom: 16px; }
.stats { display: flex; justify-content: space-around; margin-bottom: 20px; }
.stat-item { display: flex; flex-direction: column; font-size: 12px; color: #999; cursor: pointer; }
.stat-item .num { font-size: 18px; font-weight: 700; color: #333; }
.actions { display: flex; gap: 12px; justify-content: center; }
.user-notes { padding: 8px; }
.waterfall-container { display: flex; gap: 8px; }
.waterfall-column { flex: 1; display: flex; flex-direction: column; gap: 8px; }
</style>
