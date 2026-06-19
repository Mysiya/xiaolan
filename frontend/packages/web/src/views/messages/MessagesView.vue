<template>
  <div class="messages-page">
    <header class="page-header"><span>消息中心</span></header>
    <div class="message-categories">
      <router-link to="/messages/notifications" class="msg-category">
        <el-icon size="24" color="#4A90D9"><Bell /></el-icon>
        <div class="category-info"><span class="title">互动通知</span><span class="desc">点赞、评论、关注提醒</span></div>
        <el-badge v-if="unreadCount > 0" :value="unreadCount" :max="99" />
      </router-link>
      <router-link to="/messages/system" class="msg-category">
        <el-icon size="24" color="#67C23A"><Message /></el-icon>
        <div class="category-info"><span class="title">系统通知</span><span class="desc">官方公告、审核通知</span></div>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
const appStore = useAppStore()
const unreadCount = computed(() => appStore.unreadCount)
</script>

<style scoped>
.messages-page { background: #fff; min-height: 100%; }
.page-header { padding: 12px 20px; font-size: 18px; font-weight: 600; border-bottom: 1px solid #f5f5f5; }
.message-categories { padding: 16px; }
.msg-category { display: flex; align-items: center; gap: 14px; padding: 16px; border-radius: 12px; background: #f8f8f8; margin-bottom: 12px; text-decoration: none; }
.category-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.title { font-size: 15px; font-weight: 500; color: #333; }
.desc { font-size: 12px; color: #999; }
</style>
