const express = require('express');
const router = express.Router();
const { authRequired } = require('../middleware/auth');
const notificationService = require('../services/notification');

router.get('/', authRequired, async (req, res) => {
  try {
    const { type, page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await notificationService.getNotifications(req.userId, type, +page, +size) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/unread-count', authRequired, async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await notificationService.getUnreadCount(req.userId) }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.put('/:id/read', authRequired, async (req, res) => {
  try { await notificationService.markAsRead(req.userId, Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

module.exports = router;
