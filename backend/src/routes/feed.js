const express = require('express');
const router = express.Router();
const { authRequired, authOptional } = require('../middleware/auth');
const feedService = require('../services/feed');

router.get('/recommend', async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await feedService.getRecommend(+page, +size) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/following', authRequired, async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await feedService.getFollowing(req.userId, +page, +size) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/nearby', async (req, res) => {
  try {
    const { page = 1, size = 20, location } = req.query;
    res.json({ code: 200, message: 'success', data: await feedService.getNearby(+page, +size, location) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

module.exports = router;
