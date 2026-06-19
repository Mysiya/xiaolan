const { getDb } = require('../database');

function fmt(n) { return { id: n.id, userId: n.user_id, title: n.title, content: n.content, images: JSON.parse(n.images || '[]'), tags: JSON.parse(n.tags || '[]'), location: n.location, privacy: n.privacy, likeCount: n.like_count, collectCount: n.collect_count, commentCount: n.comment_count, shareCount: n.share_count, viewCount: n.view_count, publishedAt: n.published_at, createdAt: n.created_at, authorName: n.author_name || '未知用户', authorAvatar: n.author_avatar || null }; }

async function getRecommend(page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  const total = (await db.prepare("SELECT COUNT(*) as count FROM t_note WHERE status = 1 AND privacy = 1").get()).count;
  const rows = await db.prepare("SELECT n.*, u.username as author_name, u.avatar_url as author_avatar FROM t_note n JOIN t_user u ON n.user_id = u.id WHERE n.status = 1 AND n.privacy = 1 ORDER BY n.published_at DESC LIMIT ? OFFSET ?").all(size, offset);
  return { total, page, size, records: rows.map(fmt) };
}

async function getFollowing(userId, page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  const following = (await db.prepare('SELECT followee_id FROM t_user_relation WHERE follower_id = ? AND status = 1').all(userId)).map(r => r.followee_id);
  if (!following.length) return { total: 0, page, size, records: [] };
  const ph = following.map(() => '?').join(',');
  const total = (await db.prepare(`SELECT COUNT(*) as count FROM t_note WHERE status = 1 AND privacy = 1 AND user_id IN (${ph})`).get(...following)).count;
  const rows = await db.prepare(`SELECT n.*, u.username as author_name, u.avatar_url as author_avatar FROM t_note n JOIN t_user u ON n.user_id = u.id WHERE n.status = 1 AND n.privacy = 1 AND n.user_id IN (${ph}) ORDER BY n.published_at DESC LIMIT ? OFFSET ?`).all(...following, size, offset);
  return { total, page, size, records: rows.map(fmt) };
}

async function getNearby(page, size, location) {
  const db = getDb();
  const offset = (page - 1) * size;
  if (location) {
    const total = (await db.prepare("SELECT COUNT(*) as count FROM t_note WHERE status = 1 AND privacy = 1 AND location LIKE ?").get(`%${location}%`)).count;
    const rows = await db.prepare("SELECT n.*, u.username as author_name, u.avatar_url as author_avatar FROM t_note n JOIN t_user u ON n.user_id = u.id WHERE n.status = 1 AND n.privacy = 1 AND n.location LIKE ? ORDER BY n.published_at DESC LIMIT ? OFFSET ?").all(`%${location}%`, size, offset);
    return { total, page, size, records: rows.map(fmt) };
  }
  const total = (await db.prepare("SELECT COUNT(*) as count FROM t_note WHERE status = 1 AND privacy = 1 AND location IS NOT NULL").get()).count;
  const rows = await db.prepare("SELECT n.*, u.username as author_name, u.avatar_url as author_avatar FROM t_note n JOIN t_user u ON n.user_id = u.id WHERE n.status = 1 AND n.privacy = 1 AND n.location IS NOT NULL ORDER BY n.published_at DESC LIMIT ? OFFSET ?").all(size, offset);
  return { total, page, size, records: rows.map(fmt) };
}

module.exports = { getRecommend, getFollowing, getNearby };
