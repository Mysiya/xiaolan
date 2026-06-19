import request from './index'

export const authApi = {
  sendCode(phone: string) {
    return request.post('/auth/send-code', { phone })
  },

  loginByCode(phone: string, code: string) {
    return request.post('/auth/login/code', { phone, code })
  },

  loginByPassword(username: string, password: string) {
    return request.post('/auth/login/password', { username, password })
  },

  register(data: { phone: string; code: string; username: string; password: string }) {
    return request.post('/auth/register', data)
  },

  refreshToken(refreshToken: string) {
    return request.post('/auth/refresh', { refreshToken })
  },
}
