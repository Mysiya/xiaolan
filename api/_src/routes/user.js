const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authRequired } = require('../middleware/auth');
const userService = require('../services/user');
const config = require('../config');

// 头像上传配置（使用内存存储 → base64 存入数据库，兼容 Vercel 无状态环境）
const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('只能上传图片文件'));
    } else {
      cb(null, true);
    }
  },
});

router.get('/profile/:id', async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await userService.getProfile(Number(req.params.id)) }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.put('/profile', authRequired, async (req, res) => {
  try { await userService.updateProfile(req.userId, req.body); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.post('/follow/:id', authRequired, async (req, res) => {
  try { await userService.follow(req.userId, Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.delete('/follow/:id', authRequired, async (req, res) => {
  try { await userService.unfollow(req.userId, Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.get('/followers/:id', async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await userService.getFollowers(Number(req.params.id), +page, +size) });
  } catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.get('/following/:id', async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await userService.getFollowing(Number(req.params.id), +page, +size) });
  } catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.post('/blacklist/:id', authRequired, async (req, res) => {
  try { await userService.addToBlacklist(req.userId, Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

// 头像上传（base64 存入数据库，兼容 Vercel 无状态）
router.post('/upload-avatar', authRequired, avatarUpload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ code: 400, message: '请选择文件', data: null });
    const b64 = req.file.buffer.toString('base64');
    const dataUrl = `data:${req.file.mimetype};base64,${b64}`;
    await userService.updateProfile(req.userId, { avatarUrl: dataUrl });
    res.json({ code: 200, message: 'success', data: { url: `/api/user/avatar/${req.userId}` } });
  } catch (e) {
    res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null });
  }
});

// 获取头像（从 DB base64 读取，兼容旧 /files/ 路径）
router.get('/avatar/:id', async (req, res) => {
  try {
    const { getDb } = require('../database');
    const db = getDb();
    const user = await db.prepare('SELECT avatar_url FROM t_user WHERE id = ?').get(Number(req.params.id));
    if (!user || !user.avatar_url) {
      // 返回 1x1 透明 PNG 作为默认头像
      const blankPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600' });
      return res.end(blankPng);
    }
    const avatar = user.avatar_url;
    if (avatar.startsWith('data:')) {
      // base64 data URL → 直接返回图片数据
      const mime = avatar.match(/^data:(image\/\w+);base64,/);
      const b64 = avatar.split(',')[1];
      if (b64) {
        const img = Buffer.from(b64, 'base64');
        res.writeHead(200, { 'Content-Type': mime ? mime[1] : 'image/png', 'Cache-Control': 'public, max-age=86400' });
        return res.end(img);
      }
    }
    // 旧格式 /files/... — 重定向（Vercel 上可能不存在）
    res.writeHead(302, { Location: avatar });
    res.end();
  } catch (e) {
    res.status(500).json({ code: 500, message: e.message, data: null });
  }
});

module.exports = router;
