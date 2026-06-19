import { defineStore } from 'pinia'
import { ref } from 'vue'
import { notificationApi } from '@/api/notification'
import { useUserStore } from './user'

export const useAppStore = defineStore('app', () => {
  const unreadCount = ref(0)
  const tabBarVisible = ref(true)

  function setTabBarVisible(visible: boolean) {
    tabBarVisible.value = visible
  }

  async function fetchUnreadCount() {
    const userStore = useUserStore()
    if (!userStore.isLoggedIn) {
      unreadCount.value = 0
      return
    }
    try {
      const res = await notificationApi.getUnreadCount()
      unreadCount.value = res.data?.count || 0
    } catch {
      // ignore
    }
  }

  return {
    unreadCount,
    tabBarVisible,
    setTabBarVisible,
    fetchUnreadCount,
  }
})
