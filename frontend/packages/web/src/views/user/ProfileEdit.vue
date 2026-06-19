<template>
  <div class="profile-edit">
    <header class="edit-header">
      <el-button text @click="$router.back()">
        <el-icon size="20"><ArrowLeft /></el-icon>
      </el-button>
      <span class="header-title">编辑资料</span>
      <el-button text type="primary" @click="save" :loading="saving">保存</el-button>
    </header>

    <div class="edit-form">
      <!-- 头像 -->
      <div class="avatar-section">
        <el-upload
          class="avatar-uploader"
          :show-file-list="false"
          :before-upload="beforeAvatarUpload"
          :http-request="handleAvatarUpload"
          accept="image/*"
        >
          <div class="avatar-wrapper" :class="{ uploading: avatarUploading }">
            <el-avatar :size="88" :src="form.avatarUrl" class="avatar-img" />
            <div class="avatar-overlay">
              <el-icon size="28"><Camera /></el-icon>
              <span>{{ avatarUploading ? '上传中...' : '更换头像' }}</span>
            </div>
          </div>
        </el-upload>
        <p class="avatar-hint">支持 JPG、PNG，不超过 5MB</p>
      </div>

      <!-- 表单 -->
      <el-form label-position="top" class="edit-form-body">
        <el-form-item label="用户名">
          <el-input v-model="form.username" maxlength="20" placeholder="给自己起个名字" />
        </el-form-item>
        <el-form-item label="个人简介">
          <el-input
            v-model="form.bio"
            type="textarea"
            :rows="3"
            maxlength="200"
            show-word-limit
            placeholder="介绍一下自己..."
          />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio-button :value="0">未设置</el-radio-button>
            <el-radio-button :value="1">男</el-radio-button>
            <el-radio-button :value="2">女</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="所在地">
          <el-input v-model="form.location" placeholder="填写所在城市" />
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { UploadProps } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/api/user'

const router = useRouter()
const userStore = useUserStore()
const saving = ref(false)
const avatarUploading = ref(false)

const form = reactive({
  avatarUrl: userStore.userInfo?.avatarUrl || '',
  username: userStore.userInfo?.username || '',
  bio: userStore.userInfo?.bio || '',
  gender: userStore.userInfo?.gender || 0,
  location: userStore.userInfo?.location || '',
})

const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
  if (!rawFile.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (rawFile.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 5MB')
    return false
  }
  return true
}

async function handleAvatarUpload(options: any) {
  avatarUploading.value = true
  try {
    const res = await userApi.uploadAvatar(options.file)
    const url = res.data?.url
    if (url) {
      form.avatarUrl = url
      // 即时更新 store
      userStore.setUserInfo({ ...userStore.userInfo!, avatarUrl: url })
      ElMessage.success('头像已更新')
    }
  } catch {
    // error handled by interceptor
  } finally {
    avatarUploading.value = false
  }
}

async function save() {
  if (!form.username.trim()) {
    ElMessage.warning('用户名不能为空')
    return
  }
  saving.value = true
  try {
    await userApi.updateProfile({
      username: form.username,
      bio: form.bio,
      gender: form.gender,
      location: form.location,
    })
    userStore.setUserInfo({ ...userStore.userInfo!, ...form })
    ElMessage.success('保存成功')
    router.back()
  } catch {
    // error handled by interceptor
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.profile-edit {
  background: #f8f9fa;
  min-height: 100%;
}

.edit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  position: sticky;
  top: 0;
  z-index: 50;
}

.header-title {
  font-size: 17px;
  font-weight: 600;
  color: #2c3e50;
}

/* ---- 头像 ---- */
.avatar-section {
  text-align: center;
  padding: 28px 20px 12px;
  background: #fff;
  margin-bottom: 10px;
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
  cursor: pointer;
  border-radius: 50%;
  transition: transform 0.2s;
}

.avatar-wrapper:hover {
  transform: scale(1.02);
}

.avatar-wrapper.uploading {
  pointer-events: none;
  opacity: 0.7;
}

.avatar-img {
  border: 3px solid #e8e8e8;
}

.avatar-overlay {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.avatar-wrapper:hover .avatar-overlay {
  opacity: 1;
}

.avatar-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
}

/* ---- 表单 ---- */
.edit-form-body {
  background: #fff;
  padding: 10px 20px 30px;
}

.edit-form-body :deep(.el-form-item__label) {
  font-size: 13px;
  color: #666;
  font-weight: 500;
}

.edit-form-body :deep(.el-input__inner),
.edit-form-body :deep(.el-textarea__inner) {
  border-radius: 8px;
}
</style>
