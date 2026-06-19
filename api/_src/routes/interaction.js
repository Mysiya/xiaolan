const express = require('express');
const router = express.Router();
const { authRequired } = require('../middleware/auth');
const interactionService = require('../services/interaction');

router.post('/like', authRequired, async (req, res) => {
  try {
    const { targetType, targetId } = req.body;
    const liked = await interactionService.toggleLike(req.userId, targetType, targetId);
    res.json({ code: 200, message: 'success', data: { liked } });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.delete('/like', authRequired, async (req, res) => {
  try { await interactionService.toggleLike(req.userId, req.body.targetType, req.body.targetId); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.post('/collect', authRequired, async (req, res) => {
  try { await interactionService.collect(req.userId, req.body.noteId, req.body.collectionId); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.delete('/collect', authRequired, async (req, res) => {
  try { await interactionService.uncollect(req.body.noteId, req.body.collectionId); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/collections', authRequired, async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await interactionService.getCollections(req.userId, +page, +size) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/collections/:id/notes', async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await interactionService.getCollectionNotes(Number(req.params.id), +page, +size) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.post('/collection', authRequired, async (req, res) => {
  try {
    const r = await interactionService.createCollection(req.userId, req.body.name, req.body.isPublic !== false);
    res.json({ code: 200, message: 'success', data: r });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.get('/comments/:noteId', async (req, res) => {
  try {
    const { page = 1, size = 20 } = req.query;
    res.json({ code: 200, message: 'success', data: await interactionService.getComments(Number(req.params.noteId), +page, +size) });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.post('/comment', authRequired, async (req, res) => {
  try {
    const r = await interactionService.addComment(req.userId, req.body.noteId, req.body.content, req.body.parentCommentId, req.body.replyToUserId);
    res.json({ code: 200, message: 'success', data: r });
  } catch (e) { res.status(500).json({ code: 500, message: e.message, data: null }); }
});

router.delete('/comment/:id', authRequired, async (req, res) => {
  try { await interactionService.deleteComment(req.userId, Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

router.post('/comment/pin/:id', authRequired, async (req, res) => {
  try { await interactionService.pinComment(req.body.noteId, Number(req.params.id)); res.json({ code: 200, message: 'success', data: null }); }
  catch (e) { res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null }); }
});

module.exports = router;
