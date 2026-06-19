const { getDb } = require('../database');

function uRow(u) { return { id: u.id, phone: u.phone, username: u.username, avatarUrl: u.avatar_url ? `/api/user/avatar/${u.id}` : null, bio: u.bio, gender: u.gender, location: u.location, followerCount: u.follower_count, followingCount: u.following_count, noteCount: u.note_count, totalLikes: u.total_likes, createdAt: u.created_at }; }

async function getProfile(userId, currentUserId) { const db = getDb(); const u = await db.prepare('SELECT * FROM t_user WHERE id = ?').get(userId); if (!u) throw { code: 404, message: '用户不存在' }; let isFollowed = false; if (currentUserId && currentUserId !== userId) { const followRow = await db.prepare('SELECT id FROM t_user_relation WHERE follower_id = ? AND followee_id = ? AND status = 1').get(currentUserId, userId); isFollowed = !!followRow; } return { ...uRow(u), isFollowed }; }

async function updateProfile(userId, updates) {
  const db = getDb();
  const user = await db.prepare('SELECT * FROM t_user WHERE id = ?').get(userId);
  if (!user) throw { code: 404, message: '用户不存在' };
  const map = { username: 'username', bio: 'bio', gender: 'gender', location: 'location', avatarUrl: 'avatar_url' };
  for (const [k, v] of Object.entries(updates)) {
    if (map[k]) {
      if (k === 'username' && v !== user.username && await db.prepare('SELECT id FROM t_user WHERE username = ? AND id != ?').get(v, userId)) throw { code: 400, message: '用户名已被占用' };
      await db.prepare(`UPDATE t_user SET ${map[k]} = ?, updated_at = datetime('now','localtime') WHERE id = ?`).run(v, userId);
    }
  }
}

async function follow(followerId, followeeId) {
  const db = getDb();
  if (followerId === followeeId) throw { code: 400, message: '不能关注自己' };
  if (!await db.prepare('SELECT id FROM t_user WHERE id = ?').get(followeeId)) throw { code: 404, message: '目标用户不存在' };
  const exist = await db.prepare('SELECT * FROM t_user_relation WHERE follower_id = ? AND followee_id = ?').get(followerId, followeeId);
  if (exist) {
    if (exist.status === 3) throw { code: 400, message: '已加入黑名单，无法关注' };
    if (exist.status === 1) return;
    await db.prepare("UPDATE t_user_relation SET status = 1, updated_at = datetime('now','localtime') WHERE id = ?").run(exist.id);
  } else {
    await db.prepare('INSERT INTO t_user_relation (follower_id, followee_id, status) VALUES (?, ?, 1)').run(followerId, followeeId);
  }
  await db.prepare('UPDATE t_user SET follower_count = follower_count + 1 WHERE id = ?').run(followeeId);
  await db.prepare('UPDATE t_user SET following_count = following_count + 1 WHERE id = ?').run(followerId);
}

async function unfollow(followerId, followeeId) {
  const db = getDb();
  const exist = await db.prepare('SELECT * FROM t_user_relation WHERE follower_id = ? AND followee_id = ? AND status = 1').get(followerId, followeeId);
  if (!exist) return;
  await db.prepare("UPDATE t_user_relation SET status = 2, updated_at = datetime('now','localtime') WHERE id = ?").run(exist.id);
  await db.prepare('UPDATE t_user SET follower_count = MAX(0, follower_count - 1) WHERE id = ?').run(followeeId);
  await db.prepare('UPDATE t_user SET following_count = MAX(0, following_count - 1) WHERE id = ?').run(followerId);
}

async function getFollowers(userId, page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  const total = (await db.prepare('SELECT COUNT(*) as count FROM t_user_relation WHERE followee_id = ? AND status = 1').get(userId)).count;
  const rows = await db.prepare('SELECT u.* FROM t_user_relation r JOIN t_user u ON r.follower_id = u.id WHERE r.followee_id = ? AND r.status = 1 ORDER BY r.created_at DESC LIMIT ? OFFSET ?').all(userId, size, offset);
  return { total, page, size, records: rows.map(uRow) };
}

async function getFollowing(userId, page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  const total = (await db.prepare('SELECT COUNT(*) as count FROM t_user_relation WHERE follower_id = ? AND status = 1').get(userId)).count;
  const rows = await db.prepare('SELECT u.* FROM t_user_relation r JOIN t_user u ON r.followee_id = u.id WHERE r.follower_id = ? AND r.status = 1 ORDER BY r.created_at DESC LIMIT ? OFFSET ?').all(userId, size, offset);
  return { total, page, size, records: rows.map(uRow) };
}

async function addToBlacklist(userId, targetId) {
  const db = getDb();
  const exist = await db.prepare('SELECT * FROM t_user_relation WHERE follower_id = ? AND followee_id = ?').get(userId, targetId);
  if (exist) await db.prepare("UPDATE t_user_relation SET status = 3, updated_at = datetime('now','localtime') WHERE id = ?").run(exist.id);
  else await db.prepare('INSERT INTO t_user_relation (follower_id, followee_id, status) VALUES (?, ?, 3)').run(userId, targetId);
  await unfollow(targetId, userId);
}

module.exports = { getProfile, updateProfile, follow, unfollow, getFollowers, getFollowing, addToBlacklist };
