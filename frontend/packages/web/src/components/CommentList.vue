<template>
  <div class="comment-list">
    <!-- 评论输入框 -->
    <div class="comment-input-bar" v-if="userStore.isLoggedIn">
      <el-avatar :size="32" :src="userStore.userInfo?.avatarUrl" />
      <el-input v-model="commentText" placeholder="说点什么..." size="small" @keyup.enter="submitComment" />
      <el-button size="small" type="primary" @click="submitComment" :disabled="!commentText.trim()">发送</el-button>
    </div>
    <div v-else class="login-hint">
      <el-button text type="primary" @click="$router.push('/login')">登录</el-button>后参与评论
    </div>

    <!-- 评论列表 -->
    <div v-if="comments.length === 0" class="no-comments">
      <p>暂无评论，快来抢沙发吧~</p>
    </div>
    <div v-for="comment in comments" :key="comment.id" class="comment-item">
      <CommentItem :comment="comment" :note-id="props.noteId" @reply="handleReply" />
      <!-- 楼中楼（子评论） -->
      <div v-if="comment.children?.length" class="sub-comments">
        <CommentItem v-for="child in comment.children" :key="child.id"
                     :comment="child" :note-id="props.noteId" is-sub />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { interactionApi } from '@/api/interaction'
import CommentItem from './CommentItem.vue'
import { ElMessage } from 'element-plus'

const props = defineProps<{ noteId: number }>()
const userStore = useUserStore()
const commentText = ref('')
const comments = ref<any[]>([])
const replyTo = ref<{ commentId: number; userId: number; username: string } | null>(null)

async function fetchComments() {
  try {
    const res = await interactionApi.getComments(props.noteId)
    comments.value = res.data?.records || []
  } catch { /* ignore */ }
}

async function submitComment() {
  if (!commentText.value.trim()) return
  try {
    const data: any = { noteId: props.noteId, content: commentText.value }
    if (replyTo.value) {
      data.parentCommentId = replyTo.value.commentId
      data.replyToUserId = replyTo.value.userId
    }
    await interactionApi.addComment(data)
    commentText.value = ''
    replyTo.value = null
    ElMessage.success('评论成功')
    // 重新加载评论
    await fetchComments()
  } catch { /* ignore */ }
}

function handleReply(comment: any) {
  replyTo.value = { commentId: comment.id, userId: comment.userId, username: comment.username }
  commentText.value = `回复 @${comment.username}: `
}

onMounted(fetchComments)
</script>

<style scoped>
.comment-list { padding: 0; }
.comment-input-bar { display: flex; gap: 8px; align-items: center; margin-bottom: 20px; }
.comment-input-bar .el-input { flex: 1; }
.login-hint { text-align: center; padding: 20px; color: #999; font-size: 14px; }
.no-comments { text-align: center; padding: 40px; color: #999; }
.comment-item { margin-bottom: 16px; }
.sub-comments { margin-left: 40px; padding: 8px 0; border-left: 2px solid #f0f0f0; padding-left: 12px; }
</style>
