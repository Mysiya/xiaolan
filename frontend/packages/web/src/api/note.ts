import request from './index'

export const noteApi = {
  create(data: any) {
    return request.post('/note', data)
  },

  update(id: number, data: any) {
    return request.put(`/note/${id}`, data)
  },

  delete(id: number) {
    return request.delete(`/note/${id}`)
  },

  getDetail(id: number) {
    return request.get(`/note/${id}`)
  },

  getDraft(id: number) {
    return request.get(`/note/draft/${id}`)
  },

  getDrafts(page = 1, size = 20) {
    return request.get('/note/drafts', { params: { page, size } })
  },

  uploadImage(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return request.post('/note/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
