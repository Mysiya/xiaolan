const express = require('express');
const router = express.Router();
const { authRequired } = require('../middleware/auth');
const searchService = require('../services/search');

router.get('/', async (req, res) => {
  try {
    const { q, type = 'note', page = 1, size = 20 } = req.query;
    if (!q) return res.json({ code: 200, message: 'success', data: { total: 0, page: +page, size: +size, records: [] } });
    if (req.userId) await searchService.saveSearchHistory(req.userId, q);
    res.json({ code: 200, message: 'success', data: await searchService.search(q, type, +page, +size) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/hot', async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await searchService.getHotSearch() }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/suggest', async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await searchService.getSuggest(req.query.q || '') }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/history', authRequired, async (req, res) => {
  try { res.json({ code: 200, message: 'success', data: await searchService.getSearchHistory(req.userId) }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.delete('/history', authRequired, async (req, res) => {
  try { await searchService.clearSearchHistory(req.userId); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

module.exports = router;
