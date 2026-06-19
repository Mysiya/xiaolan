<template>
  <div class="comment-item-comp" :class="{ 'is-sub': isSub }">
    <el-avatar :size="isSub ? 28 : 32" :src="comment.avatarUrl" />
    <div class="comment-body">
      <div class="comment-header">
        <span class="comment-username">{{ comment.username }}</span>
        <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
      </div>
      <div class="comment-content">
        <span v-if="comment.replyToUsername" class="reply-to">回复 @{{ comment.replyToUsername }}: </span>
        {{ comment.content }}
      </div>
      <div class="comment-actions">
        <span @click="likeComment"><el-icon size="12"><Star /></el-icon> {{ comment.likeCount || '' }}</span>
        <span @click="$emit('reply', comment)">回复</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { interactionApi } from '@/api/interaction'

const props = defineProps<{
  comment: any
  isSub?: boolean
}>()

defineEmits<{ reply: [comment: any] }>()

function likeComment() {
  interactionApi.like('comment', props.comment.id)
}

function formatTime(time: string) {
  if (!time) return ''
  const diff = Date.now() - new Date(time).getTime()
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  return new Date(time).toLocaleDateString()
}
</script>

<style scoped>
.comment-item-comp { display: flex; gap: 8px; }
.comment-body { flex: 1; }
.comment-header { display: flex; gap: 8px; align-items: center; margin-bottom: 4px; }
.comment-username { font-size: 13px; font-weight: 500; color: #666; }
.comment-time { font-size: 11px; color: #bbb; }
.comment-content { font-size: 14px; line-height: 1.6; color: #333; }
.reply-to { color: #4A90D9; }
.comment-actions { display: flex; gap: 16px; margin-top: 6px; font-size: 12px; color: #999; cursor: pointer; }
</style>
