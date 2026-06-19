const { getDb } = require('../database');

async function getNotifications(userId, type, page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  if (type && type !== 'all') {
    const types = type.split(',');
    const ph = types.map(() => '?').join(',');
    const total = (await db.prepare(`SELECT COUNT(*) as count FROM t_notification WHERE user_id = ? AND type IN (${ph})`).get(userId, ...types)).count;
    const rows = await db.prepare(`SELECT * FROM t_notification WHERE user_id = ? AND type IN (${ph}) ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(userId, ...types, size, offset);
    for (const r of rows) { if (r.sender_id) { const s = await db.prepare('SELECT username, avatar_url FROM t_user WHERE id = ?').get(r.sender_id); if (s) { r.senderName = s.username; r.senderAvatar = s.avatar_url; } } }
    return { total, page, size, records: rows };
  }
  const total = (await db.prepare('SELECT COUNT(*) as count FROM t_notification WHERE user_id = ?').get(userId)).count;
  const rows = await db.prepare('SELECT * FROM t_notification WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?').all(userId, size, offset);
  for (const r of rows) { if (r.sender_id) { const s = await db.prepare('SELECT username, avatar_url FROM t_user WHERE id = ?').get(r.sender_id); if (s) { r.senderName = s.username; r.senderAvatar = s.avatar_url; } } }
  return { total, page, size, records: rows };
}

async function getUnreadCount(userId) {
  const db = getDb();
  return { count: (await db.prepare('SELECT COUNT(*) as count FROM t_notification WHERE user_id = ? AND is_read = 0').get(userId)).count };
}

async function markAsRead(userId, notiId) {
  const db = getDb();
  await db.prepare('UPDATE t_notification SET is_read = 1 WHERE id = ? AND user_id = ?').run(notiId, userId);
}

async function create(noti) {
  const db = getDb();
  await db.prepare('INSERT INTO t_notification (user_id, type, title, content, sender_id, target_id, target_type) VALUES (?, ?, ?, ?, ?, ?, ?)').run(noti.userId, noti.type, noti.title, noti.content, noti.senderId, noti.targetId, noti.targetType);
}

module.exports = { getNotifications, getUnreadCount, markAsRead, create };
