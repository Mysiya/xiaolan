const path = require('path');

module.exports = {
  port: process.env.PORT || 8080,
  jwt: {
    secret: process.env.JWT_SECRET || 'xiaolan-platform-secret-key-2024',
    expiresIn: '24h',
    refreshExpiresIn: '7d',
  },
  // 数据库路径（可通过环境变量覆盖）
  dbPath: process.env.DB_PATH || path.join(__dirname, '..', 'xiaolan.db'),
  upload: {
    maxFileSize: 50 * 1024 * 1024, // 50MB
    uploadDir: process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads'),
  },
  cache: {
    stdTTL: 600,       // 默认 10 分钟
    checkperiod: 120,  // 每 2 分钟检查过期
  },
}
