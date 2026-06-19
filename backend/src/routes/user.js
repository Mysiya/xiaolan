const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authRequired } = require('../middleware/auth');
const userService = require('../services/user');

// 头像上传配置
const avatarStorage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads', 'avatars'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${req.userId}-${Date.now()}${ext}`);
  },
});
const avatarUpload = multer({
  storage: avatarStorage,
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

// 头像上传
router.post('/upload-avatar', authRequired, avatarUpload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ code: 400, message: '请选择文件', data: null });
    const url = `/files/avatars/${req.file.filename}`;
    await userService.updateProfile(req.userId, { avatarUrl: url });
    res.json({ code: 200, message: 'success', data: { url } });
  } catch (e) {
    res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null });
  }
});

module.exports = router;
