import request from './index'

export const userApi = {
  getProfile(userId: number) {
    return request.get(`/user/profile/${userId}`)
  },

  updateProfile(data: any) {
    return request.put('/user/profile', data)
  },

  follow(userId: number) {
    return request.post(`/user/follow/${userId}`)
  },

  unfollow(userId: number) {
    return request.delete(`/user/follow/${userId}`)
  },

  getFollowers(userId: number, page = 1, size = 20) {
    return request.get(`/user/followers/${userId}`, { params: { page, size } })
  },

  getFollowing(userId: number, page = 1, size = 20) {
    return request.get(`/user/following/${userId}`, { params: { page, size } })
  },

  addToBlacklist(userId: number) {
    return request.post(`/user/blacklist/${userId}`)
  },

  uploadAvatar(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return request.post('/user/upload-avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
