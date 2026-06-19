<template>
  <div class="publish-note">
    <header class="publish-header">
      <el-button text @click="handleBack">取消</el-button>
      <span class="header-title">{{ isDraft ? '编辑草稿' : isEdit ? '编辑笔记' : '发布笔记' }}</span>
      <el-button type="primary" size="small" @click="publish" :loading="submitting" :disabled="!form.title.trim()">
        发布
      </el-button>
    </header>

    <div class="publish-form">
      <!-- 标题 -->
      <el-input
        v-model="form.title"
        placeholder="添加标题..."
        size="large"
        class="title-input"
        maxlength="50"
        show-word-limit
      />

      <!-- 正文 -->
      <div class="editor-wrapper">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="10"
          placeholder="分享你的知识、经验和见解..."
          resize="none"
        />
      </div>

      <!-- 图片上传 -->
      <div class="image-section">
        <div class="image-list">
          <div v-for="(img, i) in form.images" :key="i" class="image-item">
            <img :src="img" />
            <div class="remove-btn" @click="removeImage(i)">
              <el-icon><CircleCloseFilled /></el-icon>
            </div>
          </div>
          <el-upload
            v-if="form.images.length < 9"
            :show-file-list="false"
            :http-request="handleImageUpload"
            :before-upload="beforeImageUpload"
            accept="image/*"
            class="upload-trigger"
          >
            <div class="upload-btn">
              <el-icon size="28"><Plus /></el-icon>
              <span class="upload-hint">{{ form.images.length }}/9</span>
            </div>
          </el-upload>
        </div>
      </div>

      <!-- 话题标签 -->
      <div class="form-extras">
        <el-input
          v-model="newTag"
          placeholder="添加话题标签，回车确认"
          size="small"
          @keyup.enter="addTag"
        >
          <template #prefix>#</template>
        </el-input>
        <div class="tag-list" v-if="form.tags.length > 0">
          <el-tag
            v-for="(tag, i) in form.tags"
            :key="i"
            closable
            round
            @close="form.tags.splice(i, 1)"
          >{{ tag }}</el-tag>
        </div>

        <!-- 位置 -->
        <el-input
          v-model="form.location"
          placeholder="添加位置（选填）"
          size="small"
        >
          <template #prefix><el-icon><Location /></el-icon></template>
        </el-input>
      </div>

      <!-- 隐私设置 -->
      <div class="privacy-setting">
        <span class="privacy-label">谁可以看</span>
        <el-radio-group v-model="form.privacy" size="small">
          <el-radio-button :value="1">公开</el-radio-button>
          <el-radio-button :value="2">好友</el-radio-button>
          <el-radio-button :value="3">私密</el-radio-button>
        </el-radio-group>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadProps } from 'element-plus'
import { noteApi } from '@/api/note'

const route = useRoute()
const router = useRouter()
const isEdit = ref(!!route.params.id)
const isDraft = ref(route.query.from === 'draft')
const submitting = ref(false)
const newTag = ref('')
const uploadingImages = ref(false)

const form = reactive({
  title: '',
  content: '',
  images: [] as string[],
  tags: [] as string[],
  location: '',
  privacy: 1,
})

function handleBack() {
  if (form.title.trim() || form.content.trim() || form.images.length > 0) {
    ElMessageBox.confirm('内容尚未发布，确定离开吗？', '提示', { type: 'warning' })
      .then(() => router.back())
      .catch(() => {})
  } else {
    router.back()
  }
}

const beforeImageUpload: UploadProps['beforeUpload'] = (rawFile) => {
  if (!rawFile.type.startsWith('image/')) {
    ElMessage.error('只能上传图片')
    return false
  }
  if (rawFile.size > 10 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 10MB')
    return false
  }
  return true
}

async function handleImageUpload(options: any) {
  uploadingImages.value = true
  try {
    const res = await noteApi.uploadImage(options.file)
    const url = res.data?.url
    if (url) {
      form.images.push(url)
    }
  } catch {
    // error handled by interceptor
  } finally {
    uploadingImages.value = false
  }
}

function removeImage(index: number) {
  form.images.splice(index, 1)
}

function addTag() {
  const tag = newTag.value.trim()
  if (tag && !form.tags.includes(tag)) {
    form.tags.push(tag)
  }
  newTag.value = ''
}

async function publish() {
  if (!form.title.trim()) {
    ElMessage.warning('请输入标题')
    return
  }
  submitting.value = true
  try {
    if (isDraft.value) {
      // 从草稿发布 → 创建新笔记并删除草稿
      await noteApi.create({ ...form, draftId: Number(route.params.id) })
      ElMessage.success('发布成功')
    } else if (isEdit.value) {
      await noteApi.update(Number(route.params.id), form)
      ElMessage.success('已更新')
    } else {
      await noteApi.create(form)
      ElMessage.success('发布成功')
    }
    router.back()
  } catch {
    // error handled by interceptor
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  if (isEdit.value) {
    try {
      if (isDraft.value) {
        const res = await noteApi.getDraft(Number(route.params.id))
        Object.assign(form, res.data)
      } else {
        const res = await noteApi.getDetail(Number(route.params.id))
        Object.assign(form, res.data)
      }
    } catch {
      ElMessage.error(isDraft.value ? '加载草稿失败' : '加载笔记失败')
      router.back()
    }
  }
})
</script>

<style scoped>
.publish-note {
  background: #fff;
  min-height: 100%;
}

.publish-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid #f5f5f5;
  position: sticky;
  top: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  z-index: 50;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
}

.publish-form {
  padding: 20px 16px;
}

.title-input {
  margin-bottom: 16px;
}

.title-input :deep(.el-input__inner) {
  font-size: 20px;
  font-weight: 700;
  border: none;
  padding: 0;
  box-shadow: none;
}

.editor-wrapper {
  margin-bottom: 20px;
}

.editor-wrapper :deep(.el-textarea__inner) {
  border: none;
  padding: 0;
  font-size: 16px;
  line-height: 1.8;
  box-shadow: none;
}

/* 图片 */
.image-section {
  margin-bottom: 20px;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.image-item {
  width: 100px;
  height: 100px;
  position: relative;
  border-radius: 10px;
  overflow: hidden;
}

.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-btn {
  position: absolute;
  top: -6px;
  right: -6px;
  color: #f56c6c;
  cursor: pointer;
  background: #fff;
  border-radius: 50%;
  font-size: 20px;
  line-height: 1;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.upload-btn {
  width: 100px;
  height: 100px;
  border: 2px dashed #ddd;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #999;
  cursor: pointer;
  transition: border-color 0.2s;
}

.upload-btn:hover {
  border-color: #4A90D9;
  color: #4A90D9;
}

.upload-hint {
  font-size: 11px;
}

/* 额外设置 */
.form-extras {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 24px;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.privacy-setting {
  display: flex;
  align-items: center;
  gap: 16px;
}

.privacy-label {
  font-size: 14px;
  color: #666;
  flex-shrink: 0;
}
</style>
