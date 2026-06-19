const { getDb } = require('../database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');

async function login(username, password) {
  const db = getDb();
  const admin = await db.prepare('SELECT * FROM t_admin WHERE username = ? AND status = 1').get(username);
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) throw { code: 401, message: '用户名或密码错误' };
  const token = jwt.sign({ userId: admin.id, username: admin.username, role: admin.role }, config.jwt.secret, { expiresIn: '24h' });
  return { token, username: admin.username, role: admin.role };
}

async function getPendingNotes(page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  const total = (await db.prepare('SELECT COUNT(*) as count FROM t_note WHERE status = 3').get()).count;
  const rows = await db.prepare("SELECT n.*, u.username as author_name FROM t_note n JOIN t_user u ON n.user_id = u.id WHERE n.status = 3 ORDER BY n.created_at ASC LIMIT ? OFFSET ?").all(size, offset);
  return { total, page, size, records: rows };
}

async function approveNote(noteId) {
  const db = getDb();
  if (!(await db.prepare('SELECT * FROM t_note WHERE id = ?').get(noteId))) throw { code: 404, message: '笔记不存在' };
  await db.prepare("UPDATE t_note SET status = 1, updated_at = datetime('now','localtime') WHERE id = ?").run(noteId);
}

async function rejectNote(noteId) {
  const db = getDb();
  if (!(await db.prepare('SELECT * FROM t_note WHERE id = ?').get(noteId))) throw { code: 404, message: '笔记不存在' };
  await db.prepare("UPDATE t_note SET status = 4, updated_at = datetime('now','localtime') WHERE id = ?").run(noteId);
}

async function getUsers(page, size, keyword) {
  const db = getDb();
  const offset = (page - 1) * size;
  if (keyword) {
    const total = (await db.prepare('SELECT COUNT(*) as count FROM t_user WHERE username LIKE ? OR phone LIKE ?').get(`%${keyword}%`, `%${keyword}%`)).count;
    const rows = await db.prepare('SELECT * FROM t_user WHERE username LIKE ? OR phone LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?').all(`%${keyword}%`, `%${keyword}%`, size, offset);
    return { total, page, size, records: rows };
  }
  const total = (await db.prepare('SELECT COUNT(*) as count FROM t_user').get()).count;
  const rows = await db.prepare('SELECT * FROM t_user ORDER BY created_at DESC LIMIT ? OFFSET ?').all(size, offset);
  return { total, page, size, records: rows };
}

async function banUser(userId) {
  const db = getDb();
  if (!(await db.prepare('SELECT * FROM t_user WHERE id = ?').get(userId))) throw { code: 404, message: '用户不存在' };
  await db.prepare('UPDATE t_user SET status = 2 WHERE id = ?').run(userId);
}

async function getDashboard() {
  const db = getDb();
  return {
    userCount: (await db.prepare('SELECT COUNT(*) as count FROM t_user').get()).count,
    noteCount: (await db.prepare('SELECT COUNT(*) as count FROM t_note WHERE status != 5').get()).count,
    pendingCount: (await db.prepare('SELECT COUNT(*) as count FROM t_note WHERE status = 3').get()).count,
    todayNotes: (await db.prepare("SELECT COUNT(*) as count FROM t_note WHERE date(created_at) = date('now','localtime')").get()).count,
  };
}

module.exports = { login, getPendingNotes, approveNote, rejectNote, getUsers, banUser, getDashboard };
