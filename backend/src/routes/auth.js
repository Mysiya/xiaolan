const express = require('express');
const router = express.Router();
const authService = require('../services/auth');

router.post('/send-code', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ code: 400, message: '手机号不能为空', data: null });
    const result = await authService.sendCode(phone);
    res.json({ code: 200, message: 'success', data: { code: result.code } });
  } catch (e) {
    res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null });
  }
});

router.post('/login/code', async (req, res) => {
  try {
    const { phone, code } = req.body;
    if (!phone || !code) return res.status(400).json({ code: 400, message: '手机号和验证码不能为空', data: null });
    res.json({ code: 200, message: 'success', data: await authService.loginByCode(phone, code) });
  } catch (e) {
    res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null });
  }
});

router.post('/login/password', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ code: 400, message: '用户名和密码不能为空', data: null });
    res.json({ code: 200, message: 'success', data: await authService.loginByPassword(username, password) });
  } catch (e) {
    res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { phone, code, username, password } = req.body;
    if (!phone || !code || !username || !password) return res.status(400).json({ code: 400, message: '请填写完整信息', data: null });
    res.json({ code: 200, message: 'success', data: await authService.register(phone, code, username, password) });
  } catch (e) {
    res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ code: 400, message: 'refreshToken 不能为空', data: null });
    res.json({ code: 200, message: 'success', data: await authService.refreshToken(refreshToken) });
  } catch (e) {
    res.status(e.code || 500).json({ code: e.code || 500, message: e.message, data: null });
  }
});

module.exports = router;
