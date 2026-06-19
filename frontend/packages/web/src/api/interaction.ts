import request from './index'

export const interactionApi = {
  like(targetType: string, targetId: number) {
    return request.post('/interaction/like', { targetType, targetId })
  },

  unlike(targetType: string, targetId: number) {
    return request.delete('/interaction/like', { data: { targetType, targetId } })
  },

  collect(noteId: number, collectionId?: number) {
    return request.post('/interaction/collect', { noteId, collectionId })
  },

  uncollect(noteId: number, collectionId: number) {
    return request.delete('/interaction/collect', { data: { noteId, collectionId } })
  },

  getCollections(page = 1, size = 20) {
    return request.get('/interaction/collections', { params: { page, size } })
  },

  getCollectionNotes(id: number, page = 1, size = 20) {
    return request.get(`/interaction/collections/${id}/notes`, { params: { page, size } })
  },

  createCollection(name: string, isPublic = true) {
    return request.post('/interaction/collection', { name, isPublic })
  },

  getComments(noteId: number, page = 1, size = 20) {
    return request.get(`/interaction/comments/${noteId}`, { params: { page, size } })
  },

  addComment(data: { noteId: number; content: string; parentCommentId?: number; replyToUserId?: number }) {
    return request.post('/interaction/comment', data)
  },

  deleteComment(commentId: number) {
    return request.delete(`/interaction/comment/${commentId}`)
  },

  pinComment(commentId: number) {
    return request.post(`/interaction/comment/pin/${commentId}`)
  },
}
