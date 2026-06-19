const jwt = require('jsonwebtoken');
const config = require('../config');

// JWT 鉴权中间件（用户端）
function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: '未登录', data: null });
  }
  try {
    const payload = jwt.verify(header.substring(7), config.jwt.secret);
    req.userId = payload.userId;
    req.username = payload.username;
    next();
  } catch {
    return res.status(401).json({ code: 401, message: 'Token 已过期或无效', data: null });
  }
}

// 可选鉴权（未登录也放行）
function authOptional(req, res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(header.substring(7), config.jwt.secret);
      req.userId = payload.userId;
      req.username = payload.username;
    } catch { /* ignore */ }
  }
  next();
}

// 管理端鉴权
function adminAuth(req, res, next) {
  if (req.path === '/api/admin/login') return next();
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: '未登录', data: null });
  }
  try {
    jwt.verify(header.substring(7), config.jwt.secret);
    next();
  } catch {
    return res.status(401).json({ code: 401, message: 'Token 已过期或无效', data: null });
  }
}

module.exports = { authRequired, authOptional, adminAuth };
