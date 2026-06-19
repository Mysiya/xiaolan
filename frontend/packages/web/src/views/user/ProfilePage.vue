<template>
  <div class="profile-page">
    <!-- 未登录 -->
    <div v-if="!userStore.isLoggedIn" class="not-logged-in">
      <el-empty description="登录后查看个人信息">
        <el-button type="primary" @click="$router.push('/login')">去登录</el-button>
      </el-empty>
    </div>

    <!-- 已登录 -->
    <div v-else class="profile-content">
      <!-- 个人信息卡片 -->
      <div class="profile-card">
        <div class="card-bg"></div>
        <div class="card-body">
          <el-avatar :size="72" :src="userStore.userInfo?.avatarUrl" class="avatar" />
          <h2 class="username">{{ userStore.userInfo?.username }}</h2>
          <p class="bio">{{ userStore.userInfo?.bio || '编辑个人简介，让大家更了解你~' }}</p>
          <div class="stats">
            <div class="stat" @click="$router.push(`/user/${userStore.userInfo?.id}`)">
              <span class="num">{{ userStore.userInfo?.noteCount || 0 }}</span>
              <span class="label">笔记</span>
            </div>
            <div class="stat" @click="$router.push(`/user/${userStore.userInfo?.id}/followers`)">
              <span class="num">{{ userStore.userInfo?.followerCount || 0 }}</span>
              <span class="label">粉丝</span>
            </div>
            <div class="stat" @click="$router.push(`/user/${userStore.userInfo?.id}/following`)">
              <span class="num">{{ userStore.userInfo?.followingCount || 0 }}</span>
              <span class="label">关注</span>
            </div>
            <div class="stat">
              <span class="num">{{ userStore.userInfo?.totalLikes || 0 }}</span>
              <span class="label">获赞</span>
            </div>
          </div>
          <el-button round class="edit-btn" @click="$router.push('/profile/edit')">
            <el-icon><Edit /></el-icon> 编辑资料
          </el-button>
        </div>
      </div>

      <!-- 功能菜单 -->
      <div class="menu-list">
        <div class="menu-item" @click="$router.push(`/user/${userStore.userInfo?.id}`)">
          <div class="menu-left">
            <el-icon size="20" color="#4A90D9"><HomeFilled /></el-icon>
            <span>我的主页</span>
          </div>
          <el-icon><ArrowRight /></el-icon>
        </div>
        <div class="menu-item" @click="$router.push('/drafts')">
          <div class="menu-left">
            <el-icon size="20" color="#67C23A"><Edit /></el-icon>
            <span>草稿箱</span>
          </div>
          <el-icon><ArrowRight /></el-icon>
        </div>
        <div class="menu-item" @click="$router.push('/collections')">
          <div class="menu-left">
            <el-icon size="20" color="#E6A23C"><Folder /></el-icon>
            <span>我的收藏</span>
          </div>
          <el-icon><ArrowRight /></el-icon>
        </div>
        <div class="menu-item" @click="$router.push('/messages/notifications')">
          <div class="menu-left">
            <el-icon size="20" color="#409EFF"><Bell /></el-icon>
            <span>互动通知</span>
            <el-badge v-if="appUnread > 0" :value="appUnread" :max="99" class="badge" />
          </div>
          <el-icon><ArrowRight /></el-icon>
        </div>
        <div class="menu-divider"></div>
        <div class="menu-item" @click="logout">
          <div class="menu-left">
            <el-icon size="20" color="#f56c6c"><SwitchButton /></el-icon>
            <span class="logout-text">退出登录</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { useAppStore } from '@/stores/app'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const appStore = useAppStore()
const router = useRouter()
const appUnread = computed(() => appStore.unreadCount)

async function logout() {
  try {
    await ElMessageBox.confirm('确定退出登录？', '提示')
    userStore.logout()
    ElMessage.success('已退出')
    router.push('/')
  } catch { /* cancelled */ }
}
</script>

<style scoped>
.profile-page {
  background: #f5f5f5;
  min-height: 100%;
}

.not-logged-in {
  padding: 120px 0;
  background: #fff;
}

/* ---- 个人信息卡片 ---- */
.profile-card {
  background: #fff;
  overflow: hidden;
}

.card-bg {
  height: 80px;
  background: linear-gradient(135deg, #4A90D9 0%, #63B8FF 100%);
}

.card-body {
  text-align: center;
  padding: 0 24px 24px;
  margin-top: -36px;
}

.avatar {
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.username {
  margin-top: 10px;
  font-size: 20px;
  font-weight: 600;
}

.bio {
  color: #999;
  font-size: 13px;
  margin: 6px 0 16px;
  padding: 0 20px;
}

.stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 20px;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  padding: 0 12px;
}

.stat .num {
  font-size: 20px;
  font-weight: 700;
  color: #333;
}

.stat .label {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}

.edit-btn {
  padding: 8px 32px;
}

/* ---- 菜单 ---- */
.menu-list {
  background: #fff;
  margin-top: 10px;
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background 0.15s;
}

.menu-item:active {
  background: #f9f9f9;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
}

.badge {
  margin-left: 4px;
}

.menu-divider {
  height: 8px;
  background: #f5f5f5;
}

.logout-text {
  color: #f56c6c;
}
</style>
