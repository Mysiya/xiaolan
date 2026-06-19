const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authRequired } = require('../middleware/auth');
const noteService = require('../services/note');

// 文件上传配置（内存存储 → base64 返回，兼容 Vercel 无状态）
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

// 图片上传（base64 返回，兼容 Vercel 无状态）
router.post('/upload-image', authRequired, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ code: 400, message: '请选择文件', data: null });
  const b64 = req.file.buffer.toString('base64');
  const dataUrl = `data:${req.file.mimetype};base64,${b64}`;
  res.json({ code: 200, message: 'success', data: { url: dataUrl } });
});

// 获取单个草稿（必须在 /:id 之前）
router.get('/draft/:id', authRequired, async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await noteService.getDraft(req.userId, Number(req.params.id)) }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.post('/', authRequired, async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await noteService.create(req.userId, req.body) }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.put('/:id', authRequired, async (req, res) => {
  try { await noteService.update(req.userId, Number(req.params.id), req.body); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.delete('/:id', authRequired, async (req, res) => {
  try { await noteService.remove(req.userId, Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.get('/:id', async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await noteService.getDetail(Number(req.params.id), req.userId) }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.get('/drafts', authRequired, async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await noteService.getDrafts(req.userId, +page, +size) });
  } catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.get('/', authRequired, async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await noteService.getDrafts(req.userId, +page, +size) });
  } catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.post('/draft', authRequired, async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await noteService.saveDraft(req.userId, req.body) }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

module.exports = router;
