import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/views/layout/LayoutMain.vue'),
    redirect: '/home',
    children: [
      {
        path: '/home',
        name: 'Home',
        component: () => import('@/views/home/HomePage.vue'),
        meta: { title: '首页', showTabBar: true },
      },
      {
        path: '/search',
        name: 'Search',
        component: () => import('@/views/search/SearchPage.vue'),
        meta: { title: '搜索', showTabBar: true },
      },
      {
        path: '/publish',
        name: 'Publish',
        component: () => import('@/views/note/PublishNote.vue'),
        meta: { title: '发布', showTabBar: true, requiresAuth: true },
      },
      {
        path: '/messages',
        name: 'Messages',
        component: () => import('@/views/messages/MessagesView.vue'),
        meta: { title: '消息', showTabBar: true, requiresAuth: true },
      },
      {
        path: '/profile',
        name: 'Profile',
        component: () => import('@/views/user/ProfilePage.vue'),
        meta: { title: '我的', showTabBar: true, requiresAuth: true },
      },
    ],
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginPage.vue'),
    meta: { title: '登录' },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/RegisterPage.vue'),
    meta: { title: '注册' },
  },
  {
    path: '/note/:id',
    name: 'NoteDetail',
    component: () => import('@/views/note/NoteDetail.vue'),
    meta: { title: '笔记详情' },
  },
  {
    path: '/note/edit/:id?',
    name: 'NoteEdit',
    component: () => import('@/views/note/PublishNote.vue'),
    meta: { title: '编辑笔记', requiresAuth: true },
  },
  {
    path: '/user/:id',
    name: 'UserProfile',
    component: () => import('@/views/user/UserHomePage.vue'),
    meta: { title: '用户主页' },
  },
  {
    path: '/user/:id/following',
    name: 'FollowingList',
    component: () => import('@/views/user/FollowList.vue'),
    meta: { title: '关注列表' },
  },
  {
    path: '/user/:id/followers',
    name: 'FollowerList',
    component: () => import('@/views/user/FollowList.vue'),
    meta: { title: '粉丝列表' },
  },
  {
    path: '/search/result',
    name: 'SearchResult',
    component: () => import('@/views/search/SearchResultPage.vue'),
    meta: { title: '搜索结果' },
  },
  {
    path: '/messages/notifications',
    name: 'Notifications',
    component: () => import('@/views/messages/NotificationList.vue'),
    meta: { title: '互动通知', requiresAuth: true },
  },
  {
    path: '/messages/system',
    name: 'SystemNotifications',
    component: () => import('@/views/messages/NotificationList.vue'),
    meta: { title: '系统通知', requiresAuth: true },
  },
  {
    path: '/profile/edit',
    name: 'ProfileEdit',
    component: () => import('@/views/user/ProfileEdit.vue'),
    meta: { title: '编辑资料', requiresAuth: true },
  },
  {
    path: '/drafts',
    name: 'Drafts',
    component: () => import('@/views/note/DraftList.vue'),
    meta: { title: '草稿箱', requiresAuth: true },
  },
  {
    path: '/collections',
    name: 'Collections',
    component: () => import('@/views/interaction/CollectionList.vue'),
    meta: { title: '我的收藏', requiresAuth: true },
  },
  {
    path: '/collections/:id',
    name: 'CollectionDetail',
    component: () => import('@/views/interaction/CollectionDetail.vue'),
    meta: { title: '收藏夹', requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '小蓝书'} - 小蓝书`

  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('token')
    if (!token) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }
  }
  next()
})

export default router
