import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'
import { userApi } from '@/api/user'

export interface UserInfo {
  id: number
  phone: string
  username: string
  avatarUrl: string
  bio: string
  gender: number
  location: string
  followerCount: number
  followingCount: number
  noteCount: number
  totalLikes: number
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const refreshToken = ref<string>(localStorage.getItem('refreshToken') || '')
  const userInfo = ref<UserInfo | null>(
    JSON.parse(localStorage.getItem('userInfo') || 'null')
  )

  const isLoggedIn = computed(() => !!token.value)

  function setAuth(t: string, rt: string) {
    token.value = t
    refreshToken.value = rt
    localStorage.setItem('token', t)
    localStorage.setItem('refreshToken', rt)
  }

  function setUserInfo(info: UserInfo) {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  async function loginByCode(phone: string, code: string) {
    const res = await authApi.loginByCode(phone, code)
    const { token: t, refreshToken: rt, user } = res.data
    setAuth(t, rt)
    setUserInfo(user)
    return user
  }

  async function loginByPassword(username: string, password: string) {
    const res = await authApi.loginByPassword(username, password)
    const { token: t, refreshToken: rt, user } = res.data
    setAuth(t, rt)
    setUserInfo(user)
    return user
  }

  async function register(data: { phone: string; code: string; username: string; password: string }) {
    const res = await authApi.register(data)
    const { token: t, refreshToken: rt, user } = res.data
    setAuth(t, rt)
    setUserInfo(user)
    return user
  }

  async function fetchProfile() {
    if (!userInfo.value) return
    const res = await userApi.getProfile(userInfo.value.id)
    setUserInfo(res.data)
  }

  function logout() {
    token.value = ''
    refreshToken.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('userInfo')
  }

  return {
    token,
    refreshToken,
    userInfo,
    isLoggedIn,
    setAuth,
    setUserInfo,
    loginByCode,
    loginByPassword,
    register,
    fetchProfile,
    logout,
  }
})
