<template>
  <div class="note-card" @click="$emit('click')">
    <div class="note-cover" v-if="note.images && note.images.length > 0">
      <img :src="note.images[0]" :alt="note.title" loading="lazy" />
      <span v-if="note.images.length > 1" class="image-badge">{{ note.images.length }}图</span>
    </div>
    <div v-else class="note-cover note-cover--text">
      <span class="text-icon">📝</span>
    </div>

    <div class="note-info">
      <h3 class="note-title">{{ note.title }}</h3>
      <div class="note-meta">
        <div class="note-author">
          <el-avatar :size="18" :src="note.authorAvatar" class="author-avatar" />
          <span class="author-name">{{ note.authorName }}</span>
        </div>
        <span class="note-likes">
          <el-icon size="13"><StarFilled /></el-icon>
          {{ formatCount(note.likeCount) }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  note: {
    id: number
    title: string
    images: string[]
    authorName: string
    authorAvatar: string
    likeCount: number
  }
}>()

defineEmits<{ click: [] }>()

function formatCount(c: number): string {
  if (!c) return '0'
  if (c >= 10000) return (c / 10000).toFixed(1) + 'w'
  if (c >= 1000) return (c / 1000).toFixed(1) + 'k'
  return String(c)
}
</script>

<style scoped>
.note-card {
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1),
              box-shadow 0.25s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.note-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
}

.note-card:active {
  transform: scale(0.975);
}

.note-cover {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.note-cover img {
  width: 100%;
  display: block;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}

.note-cover--text {
  aspect-ratio: 1 / 1;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8ecf0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.text-icon {
  font-size: 32px;
  opacity: 0.5;
}

.image-badge {
  position: absolute;
  bottom: 6px;
  right: 6px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 10px;
  backdrop-filter: blur(4px);
}

.note-info {
  padding: 10px 10px 12px;
}

.note-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
  color: #2c3e50;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 8px;
  word-break: break-word;
}

.note-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.note-author {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.author-avatar { flex-shrink: 0; }

.author-name {
  font-size: 11px;
  color: #8899aa;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note-likes {
  font-size: 11px;
  color: #b0b8c0;
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
</style>
