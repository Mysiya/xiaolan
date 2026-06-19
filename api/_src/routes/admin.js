const express = require('express');
const router = express.Router();
const { adminAuth } = require('../middleware/auth');
const adminService = require('../services/admin');

router.post('/login', async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await adminService.login(req.body.username, req.body.password) }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.get('/notes/pending', adminAuth, async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await adminService.getPendingNotes(+page, +size) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.post('/notes/:id/approve', adminAuth, async (req, res) => {
  try { await adminService.approveNote(Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.post('/notes/:id/reject', adminAuth, async (req, res) => {
  try { await adminService.rejectNote(Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, size = 20, keyword } = req.query;
    res.json({ code: 200, message: 'success', data: await adminService.getUsers(+page, +size, keyword) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.post('/users/:id/ban', adminAuth, async (req, res) => {
  try { await adminService.banUser(Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/dashboard', adminAuth, async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await adminService.getDashboard() }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

module.exports = router;
