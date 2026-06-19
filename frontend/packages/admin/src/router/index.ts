import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginPage.vue'),
    meta: { title: '管理员登录' },
  },
  {
    path: '/',
    component: () => import('@/views/layout/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: '数据面板' },
      },
      {
        path: '/notes',
        name: 'Notes',
        component: () => import('@/views/NoteReview.vue'),
        meta: { title: '笔记审核' },
      },
      {
        path: '/users',
        name: 'Users',
        component: () => import('@/views/UserManage.vue'),
        meta: { title: '用户管理' },
      },
      {
        path: '/reports',
        name: 'Reports',
        component: () => import('@/views/ReportManage.vue'),
        meta: { title: '举报管理' },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

// 路由守卫：未登录跳转到登录页
router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '后台'} - 小蓝书管理后台`

  if (to.path === '/login') {
    // 已登录则跳过登录页
    const token = localStorage.getItem('adminToken')
    if (token) {
      next('/dashboard')
      return
    }
    next()
    return
  }

  const token = localStorage.getItem('adminToken')
  if (!token) {
    next('/login')
    return
  }

  next()
})

export default router
