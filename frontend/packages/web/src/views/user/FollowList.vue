<template>
  <div class="follow-list">
    <header class="page-header">
      <el-button text @click="$router.back()"><el-icon><ArrowLeft /></el-icon></el-button>
      <span>{{ isFollowing ? '关注列表' : '粉丝列表' }}</span>
      <div style="width:40px"></div>
    </header>
    <div v-for="item in list" :key="item.id" class="follow-item" @click="$router.push(`/user/${item.id}`)">
      <el-avatar :size="44" :src="item.avatarUrl" />
      <div class="user-info"><span class="name">{{ item.username }}</span><span class="bio">{{ item.bio || '' }}</span></div>
      <el-button v-if="!item.isSelf" size="small" :type="item.isFollowed ? 'default' : 'primary'"
                 @click.stop="toggleFollow(item)">{{ item.isFollowed ? '已关注' : '关注' }}</el-button>
    </div>
    <div v-if="list.length === 0" class="empty"><el-empty :description="isFollowing ? '还没有关注任何人' : '还没有粉丝'" /></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { userApi } from '@/api/user'

const route = useRoute()
const userId = Number(route.params.id)
const isFollowing = computed(() => route.path.includes('following'))
const list = ref<any[]>([])

function toggleFollow(item: any) {
  const method = item.isFollowed ? userApi.unfollow : userApi.follow
  method(item.id).then(() => { item.isFollowed = !item.isFollowed })
}

onMounted(async () => {
  const api = isFollowing.value ? userApi.getFollowing : userApi.getFollowers
  try {
    const res = await api(userId)
    list.value = res.data?.records || []
  } catch { /* ignore */ }
})
</script>

<style scoped>
.follow-list { background: #fff; min-height: 100%; }
.page-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; border-bottom: 1px solid #f5f5f5; font-size: 16px; font-weight: 500; }
.follow-item { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid #f5f5f5; cursor: pointer; }
.user-info { flex: 1; display: flex; flex-direction: column; }
.name { font-size: 15px; font-weight: 500; }
.bio { font-size: 12px; color: #999; }
.empty { padding: 80px 0; }
</style>
