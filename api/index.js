// Vercel Serverless Function — API 入口
// 所有 /api/* 请求由该函数处理

const { createApp } = require('../backend/src/index');

// 懒加载：首次请求时初始化数据库
let appPromise = null;

async function getApp() {
  if (!appPromise) {
    const { initDatabase } = require('../backend/src/index');
    console.log('[Vercel] 正在初始化数据库...');
    await initDatabase();
    appPromise = createApp();
  }
  return appPromise;
}

module.exports = async (req, res) => {
  try {
    const app = await getApp();
    // 将请求传递给 Express 处理
    return new Promise((resolve, reject) => {
      app(req, res);
      res.on('finish', resolve);
      res.on('error', reject);
    });
  } catch (err) {
    console.error('[Vercel] 错误:', err);
    res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
  }
};
