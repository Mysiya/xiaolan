const { getDb } = require('../database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const NodeCache = require('node-cache');
const config = require('../config');

const smsCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });
const rateCache = new NodeCache({ stdTTL: 60, checkperiod: 30 });

function sendCode(phone) {
  if (rateCache.get(phone)) throw { code: 429, message: '发送过于频繁，请稍后再试' };
  const code = String(Math.floor(100000 + Math.random() * 900000));
  smsCache.set(phone, code);
  rateCache.set(phone, true);
  console.log(`[SMS] ${phone}: ${code}`);
  return { success: true, code };
}

async function loginByCode(phone, code) {
  const db = getDb();
  const cached = smsCache.get(phone);
  if (!cached) throw { code: 400, message: '验证码已过期' };
  if (cached !== code) throw { code: 400, message: '验证码错误' };
  smsCache.del(phone);

  let user = await db.prepare('SELECT * FROM t_user WHERE phone = ?').get(phone);
  if (!user) {
    const hash = bcrypt.hashSync(phone, 10);
    const result = await db.prepare("INSERT INTO t_user (phone, username, password_hash, status) VALUES (?, ?, ?, 1)").run(phone, '用户' + phone.slice(-4), hash);
    user = await db.prepare('SELECT * FROM t_user WHERE id = ?').get(result.lastInsertRowid);
  }
  if (user.status !== 1) throw { code: 403, message: '账号已被禁用' };
  return buildLoginResponse(user);
}

async function loginByPassword(username, password) {
  const db = getDb();
  const user = await db.prepare('SELECT * FROM t_user WHERE username = ? OR phone = ?').get(username, username);
  if (!user) throw { code: 400, message: '用户不存在' };
  if (!bcrypt.compareSync(password, user.password_hash)) throw { code: 400, message: '密码错误' };
  if (user.status !== 1) throw { code: 403, message: '账号已被禁用' };
  return buildLoginResponse(user);
}

async function register(phone, code, username, password) {
  const db = getDb();
  const cached = smsCache.get(phone);
  if (!cached) throw { code: 400, message: '验证码已过期' };
  if (cached !== code) throw { code: 400, message: '验证码错误' };
  smsCache.del(phone);
  if (await db.prepare('SELECT id FROM t_user WHERE phone = ?').get(phone)) throw { code: 400, message: '该手机号已注册' };
  if (await db.prepare('SELECT id FROM t_user WHERE username = ?').get(username)) throw { code: 400, message: '该用户名已被占用' };
  const hash = bcrypt.hashSync(password, 10);
  const result = await db.prepare("INSERT INTO t_user (phone, username, password_hash, status) VALUES (?, ?, ?, 1)").run(phone, username, hash);
  const user = await db.prepare('SELECT * FROM t_user WHERE id = ?').get(result.lastInsertRowid);
  return buildLoginResponse(user);
}

async function refreshToken(refreshToken) {
  const db = getDb();
  let payload;
  try { payload = jwt.verify(refreshToken, config.jwt.secret); }
  catch { throw { code: 401, message: 'Token 已过期' }; }
  const user = await db.prepare('SELECT * FROM t_user WHERE id = ?').get(payload.userId);
  if (!user || user.status !== 1) throw { code: 401, message: '用户不存在或已禁用' };
  return buildLoginResponse(user);
}

function buildLoginResponse(user) {
  const token = jwt.sign({ userId: user.id, username: user.username }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
  const rt = jwt.sign({ userId: user.id }, config.jwt.secret, { expiresIn: config.jwt.refreshExpiresIn });
  return {
    token, refreshToken: rt,
    user: {
      id: user.id, phone: user.phone, username: user.username,
      avatarUrl: user.avatar_url ? `/api/user/avatar/${user.id}` : null,
      bio: user.bio, gender: user.gender, location: user.location,
      followerCount: user.follower_count, followingCount: user.following_count,
      noteCount: user.note_count, totalLikes: user.total_likes,
    }
  };
}

module.exports = { sendCode, loginByCode, loginByPassword, register, refreshToken };
