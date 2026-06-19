import axios from 'axios'
import type { AxiosInstance, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const instance: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// 请求拦截器：附加 admin token
instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器
instance.interceptors.response.use(
  (response: AxiosResponse) => {
    const { data } = response
    if (data.code === 401) {
      localStorage.removeItem('adminToken')
      localStorage.removeItem('adminUser')
      router.replace('/login')
      ElMessage.error('登录已过期')
    }
    return data
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken')
      localStorage.removeItem('adminUser')
      router.replace('/login')
      ElMessage.error('登录已过期，请重新登录')
    } else {
      const msg = error.response?.data?.message || error.message || '网络错误'
      ElMessage.error(msg)
    }
    return Promise.reject(error)
  },
)

export default instance

// ---- Admin API ----

export const adminApi = {
  /** 管理员登录 */
  login(username: string, password: string) {
    return instance.post('/admin/login', { username, password })
  },

  /** 数据面板 */
  getDashboard() {
    return instance.get('/admin/dashboard')
  },

  /** 待审核笔记列表 */
  getPendingNotes(page = 1, size = 20) {
    return instance.get('/admin/notes/pending', { params: { page, size } })
  },

  /** 通过笔记 */
  approveNote(id: number) {
    return instance.post(`/admin/notes/${id}/approve`)
  },

  /** 拒绝笔记 */
  rejectNote(id: number) {
    return instance.post(`/admin/notes/${id}/reject`)
  },

  /** 用户列表 */
  getUsers(params: { page?: number; size?: number; keyword?: string } = {}) {
    return instance.get('/admin/users', { params })
  },

  /** 封禁用户 */
  banUser(id: number) {
    return instance.post(`/admin/users/${id}/ban`)
  },
}
