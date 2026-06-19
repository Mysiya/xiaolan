import request from './index'

export const feedApi = {
  getRecommend(page = 1, size = 20) {
    return request.get('/feed/recommend', { params: { page, size } })
  },

  getFollowing(page = 1, size = 20) {
    return request.get('/feed/following', { params: { page, size } })
  },

  getNearby(page = 1, size = 20, longitude?: number, latitude?: number) {
    return request.get('/feed/nearby', { params: { page, size, longitude, latitude } })
  },
}
