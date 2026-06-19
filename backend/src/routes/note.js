const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authRequired } = require('../middleware/auth');
const noteService = require('../services/note');

// 文件上传配置
const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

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
  try { res.json({ code: 200, message: 'success', data: await noteService.getDetail(Number(req.params.id)) }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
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

// 图片上传
router.post('/upload-image', authRequired, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ code: 400, message: '请选择文件', data: null });
  const url = `/files/${req.file.filename}`;
  res.json({ code: 200, message: 'success', data: { url } });
});

// 静态文件服务
router.use('/files', express.static(path.join(__dirname, '..', '..', 'uploads')));

module.exports = router;
