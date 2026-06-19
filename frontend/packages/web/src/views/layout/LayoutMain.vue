<template>
  <div class="layout-main">
    <main class="layout-content">
      <router-view v-slot="{ Component, route: r }">
        <transition name="page-fade" mode="out-in">
          <component :is="Component" :key="r.path" />
        </transition>
      </router-view>
    </main>

    <!-- 底部导航栏 -->
    <nav v-if="showTabBar" class="tab-bar">
      <router-link to="/home" class="tab-item" active-class="tab-item--active">
        <el-icon size="22"><HomeFilled /></el-icon>
        <span>首页</span>
      </router-link>
      <router-link to="/search" class="tab-item" active-class="tab-item--active">
        <el-icon size="22"><Search /></el-icon>
        <span>搜索</span>
      </router-link>
      <router-link to="/publish" class="tab-item" active-class="tab-item--active">
        <div class="tab-publish-btn">
          <el-icon size="22"><Plus /></el-icon>
        </div>
        <span>发布</span>
      </router-link>
      <router-link to="/messages" class="tab-item" active-class="tab-item--active">
        <el-badge :value="appStore.unreadCount" :hidden="appStore.unreadCount === 0" :max="99">
          <el-icon size="22"><Bell /></el-icon>
        </el-badge>
        <span>消息</span>
      </router-link>
      <router-link to="/profile" class="tab-item" active-class="tab-item--active">
        <el-icon size="22"><UserFilled /></el-icon>
        <span>我的</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const appStore = useAppStore()

const showTabBar = computed(() => route.meta.showTabBar !== false)
</script>

<style scoped>
.layout-main {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  max-width: 768px;
  margin: 0 auto;
  background: #fff;
  box-shadow: 0 0 40px rgba(0, 0, 0, 0.04);
}

.layout-content {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 62px;
  background: #f8f9fa;
}

/* ---- 底部导航 ---- */
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 768px;
  height: 56px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid #e8ecf0;
  display: flex;
  align-items: center;
  justify-content: space-around;
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom, 0);
}

/* 大屏适配 */
@media (min-width: 1024px) {
  .layout-main {
    max-width: 960px;
  }
  .tab-bar {
    max-width: 960px;
  }
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  font-size: 10px;
  color: #8899aa;
  text-decoration: none;
  flex: 1;
  height: 100%;
  transition: color 0.2s;
  -webkit-tap-highlight-color: transparent;
}

.tab-item--active {
  color: #2c3e50;
  font-weight: 600;
}

.tab-publish-btn {
  width: 38px;
  height: 38px;
  background: #2c3e50;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 4px 10px rgba(44, 62, 80, 0.25);
  transition: transform 0.2s, box-shadow 0.2s;
}

.tab-publish-btn:active {
  transform: scale(0.9);
  box-shadow: 0 2px 6px rgba(44, 62, 80, 0.15);
}

/* ---- 页面过渡 ---- */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
