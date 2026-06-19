<template>
  <div class="notification-list">
    <header class="page-header">
      <el-button text @click="$router.back()"><el-icon><ArrowLeft /></el-icon></el-button>
      <span>{{ isSystem ? '系统通知' : '互动通知' }}</span>
      <div style="width:40px"></div>
    </header>
    <div v-if="notifications.length === 0" class="empty"><el-empty description="暂无通知" /></div>
    <div v-for="item in notifications" :key="item.id" class="notification-item" :class="{ unread: !item.isRead }"
         @click="handleClick(item)">
      <div class="notif-icon">
        <el-avatar v-if="item.senderAvatar" :size="40" :src="item.senderAvatar" />
        <el-icon v-else size="20" color="#4A90D9"><Bell /></el-icon>
      </div>
      <div class="notif-body">
        <div class="notif-title">{{ item.title }}</div>
        <div class="notif-content">{{ item.content }}</div>
        <div class="notif-time">{{ formatTime(item.createdAt) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { notificationApi } from '@/api/notification'

const route = useRoute()
const router = useRouter()
const isSystem = computed(() => route.path.includes('system'))
const notifications = ref<any[]>([])

function handleClick(item: any) {
  notificationApi.markAsRead(item.id)
  item.isRead = true
  if (item.targetType === 'note' && item.targetId) {
    router.push(`/note/${item.targetId}`)
  } else if (item.targetType === 'user' && item.senderId) {
    router.push(`/user/${item.senderId}`)
  }
}

function formatTime(time: string) {
  if (!time) return ''
  const d = new Date(time)
  const diff = Date.now() - d.getTime()
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  return d.toLocaleDateString()
}

onMounted(async () => {
  try {
    const res = await notificationApi.getList({
      type: isSystem.value ? 'system' : 'like,collect,comment,reply,follow',
    })
    notifications.value = res.data?.records || []
  } catch { /* ignore */ }
})
</script>

<style scoped>
.notification-list { background: #fff; min-height: 100%; }
.page-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; border-bottom: 1px solid #f5f5f5; font-size: 16px; font-weight: 500; }
.notification-item { display: flex; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #f5f5f5; cursor: pointer; }
.notification-item.unread { background: #f0f7ff; }
.notif-body { flex: 1; }
.notif-title { font-size: 14px; font-weight: 500; margin-bottom: 4px; }
.notif-content { font-size: 13px; color: #666; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.notif-time { font-size: 11px; color: #bbb; margin-top: 4px; }
.empty { padding: 80px 0; }
</style>
