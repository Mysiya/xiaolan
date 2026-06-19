import request from './index'

export const searchApi = {
  search(params: { q: string; type?: string; page?: number; size?: number }) {
    return request.get('/search', { params })
  },

  getHotSearch() {
    return request.get('/search/hot')
  },

  getSuggest(q: string) {
    return request.get('/search/suggest', { params: { q } })
  },

  getHistory() {
    return request.get('/search/history')
  },

  clearHistory() {
    return request.delete('/search/history')
  },
}
