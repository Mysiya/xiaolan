const { getDb } = require('../database');
const NodeCache = require('node-cache');

const searchCache = new NodeCache({ stdTTL: 600 });
const historyCache = new NodeCache({ stdTTL: 86400 });

async function search(keyword, type, page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  logSearch(keyword);
  if (type === 'user') {
    const total = (await db.prepare('SELECT COUNT(*) as count FROM t_user WHERE username LIKE ? AND status = 1').get(`%${keyword}%`)).count;
    const rows = await db.prepare('SELECT * FROM t_user WHERE username LIKE ? AND status = 1 ORDER BY follower_count DESC LIMIT ? OFFSET ?').all(`%${keyword}%`, size, offset);
    return { total, page, size, records: rows.map(u => ({ id: u.id, username: u.username, avatarUrl: u.avatar_url, bio: u.bio, followerCount: u.follower_count })) };
  }
  const total = (await db.prepare('SELECT COUNT(*) as count FROM t_note WHERE (title LIKE ? OR content LIKE ?) AND status = 1 AND privacy = 1').get(`%${keyword}%`, `%${keyword}%`)).count;
  const rows = await db.prepare(`SELECT n.*, u.username as author_name, u.avatar_url as author_avatar FROM t_note n JOIN t_user u ON n.user_id = u.id
    WHERE (n.title LIKE ? OR n.content LIKE ?) AND n.status = 1 AND n.privacy = 1 ORDER BY n.like_count DESC LIMIT ? OFFSET ?`).all(`%${keyword}%`, `%${keyword}%`, size, offset);
  return { total, page, size, records: rows.map(n => ({ id: n.id, userId: n.user_id, title: n.title, content: n.content, images: JSON.parse(n.images || '[]'), tags: JSON.parse(n.tags || '[]'), likeCount: n.like_count, commentCount: n.comment_count, authorName: n.author_name, authorAvatar: n.author_avatar, createdAt: n.created_at })) };
}

function logSearch(kw) { const hot = searchCache.get('hot') || {}; hot[kw] = (hot[kw] || 0) + 1; searchCache.set('hot', hot); }
function getHotSearch() { const hot = searchCache.get('hot') || {}; return Object.entries(hot).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([word, score]) => ({ word, score })); }
function getSuggest(kw) { const hot = searchCache.get('hot') || {}; return Object.keys(hot).filter(w => w.includes(kw)).slice(0, 10); }

function getSearchHistory(uid) { return historyCache.get(`h_${uid}`) || []; }
function saveSearchHistory(uid, kw) { const key = `h_${uid}`; let h = historyCache.get(key) || []; h = h.filter(x => x !== kw); h.unshift(kw); if (h.length > 50) h = h.slice(0, 50); historyCache.set(key, h); }
function clearSearchHistory(uid) { historyCache.del(`h_${uid}`); }

module.exports = { search, getHotSearch, getSuggest, getSearchHistory, saveSearchHistory, clearSearchHistory };
