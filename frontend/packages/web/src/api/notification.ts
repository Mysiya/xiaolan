import request from './index'

export const notificationApi = {
  getList(params: { type?: string; page?: number; size?: number }) {
    return request.get('/notification', { params })
  },

  getUnreadCount() {
    return request.get('/notification/unread-count')
  },

  markAsRead(notificationId: number) {
    return request.put(`/notification/${notificationId}/read`)
  },
}
