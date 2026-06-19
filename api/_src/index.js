const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const config = require('./config');
const { initDatabase } = require('./database');
const { authOptional } = require('./middleware/auth');

// 创建 Express 应用
function createApp() {
  const app = express();

  // ---- 安全中间件 ----
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  // CORS
  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map(s => s.trim())
    : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:80'];
  app.use(cors({
    origin: (origin, callback) => {
      // 无 origin（如 curl/Postman）、开发模式、或列表中匹配的都放行
      if (!origin || process.env.NODE_ENV !== 'production') {
        callback(null, true);
      } else if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else if (/^https?:\/\/.*\.vercel\.app$/.test(origin)) {
        // 允许所有 Vercel 预览 + 生产域名
        callback(null, true);
      } else {
        callback(new Error('不允许的来源'));
      }
    },
    credentials: true,
  }));

  // 全局速率限制
  app.use('/api', rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: 429, message: '请求过于频繁，请稍后再试', data: null },
  }));

  // 登录/注册速率限制
  app.use('/api/auth', rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: 429, message: '操作过于频繁，请稍后再试', data: null },
  }));

  // 日志
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  // Body 解析
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // 确保上传目录存在（Vercel /tmp 每次冷启动都会清空）
  const fs = require('fs');
  const uploadDir = config.upload.uploadDir;
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  if (!fs.existsSync(uploadDir + '/avatars')) fs.mkdirSync(uploadDir + '/avatars', { recursive: true });

  // 静态文件
  app.use('/files', express.static(uploadDir));

  // 鉴权中间件
  app.use('/api', authOptional);

  // 路由注册
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/user', require('./routes/user'));
  app.use('/api/note', require('./routes/note'));
  app.use('/api/feed', require('./routes/feed'));
  app.use('/api/interaction', require('./routes/interaction'));
  app.use('/api/search', require('./routes/search'));
  app.use('/api/notification', require('./routes/notification'));
  app.use('/api/admin', require('./routes/admin'));

  // 健康检查
  app.get('/api/health', (req, res) => {
    res.json({
      code: 200,
      message: '小蓝书服务运行中',
      data: {
        uptime: process.uptime(),
        version: '1.0.0',
        nodeVersion: process.version,
      },
    });
  });

  // 404
  app.use((req, res) => {
    res.status(404).json({ code: 404, message: '接口不存在', data: null });
  });

  // 全局错误处理
  app.use((err, req, res, next) => {
    console.error('[ERROR]', err.message || err);
    res.status(err.status || 500).json({
      code: err.status || 500,
      message: err.status ? err.message : '服务器内部错误',
      data: null,
    });
  });

  return app;
}

// 启动服务（本地开发用）
async function main() {
  console.log('[INIT] 正在初始化数据库...');
  await initDatabase();

  const app = createApp();

  app.listen(config.port, () => {
    console.log('');
    console.log('  ╔══════════════════════════════════╗');
    console.log('  ║   小蓝书知识分享平台  v1.0.0   ║');
    console.log('  ╚══════════════════════════════════╝');
    console.log('');
    console.log(`  🚀 服务已启动:  http://localhost:${config.port}`);
    console.log(`  📋 健康检查:    http://localhost:${config.port}/api/health`);
    console.log(`  👤 管理后台:    http://localhost:5174  (admin / admin123)`);
    console.log(`  🌐 用户端:      http://localhost:5173`);
    console.log('');
  });

  return app;
}

// 直接运行时启动
if (require.main === module) {
  main().catch(err => {
    console.error('启动失败:', err);
    process.exit(1);
  });
}

// 导出供 Vercel Serverless 使用
module.exports = { createApp, initDatabase };
