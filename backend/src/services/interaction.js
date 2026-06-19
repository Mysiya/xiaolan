const { getDb } = require('../database');

async function toggleLike(userId, targetType, targetId) {
  const db = getDb();
  const exist = await db.prepare('SELECT * FROM t_like WHERE user_id = ? AND target_type = ? AND target_id = ?').get(userId, targetType, targetId);
  if (exist && exist.status === 1) {
    await db.prepare("UPDATE t_like SET status = 2, updated_at = datetime('now','localtime') WHERE id = ?").run(exist.id);
    if (targetType === 'note') await db.prepare('UPDATE t_note SET like_count = MAX(0, like_count - 1) WHERE id = ?').run(targetId);
    return false;
  } else if (exist && exist.status === 2) {
    await db.prepare("UPDATE t_like SET status = 1, updated_at = datetime('now','localtime') WHERE id = ?").run(exist.id);
    if (targetType === 'note') await db.prepare('UPDATE t_note SET like_count = like_count + 1 WHERE id = ?').run(targetId);
    return true;
  } else {
    await db.prepare('INSERT OR IGNORE INTO t_like (user_id, target_type, target_id, status) VALUES (?, ?, ?, 1)').run(userId, targetType, targetId);
    if (targetType === 'note') await db.prepare('UPDATE t_note SET like_count = like_count + 1 WHERE id = ?').run(targetId);
    return true;
  }
}

async function collect(userId, noteId, collectionId) {
  const db = getDb();
  if (!collectionId) {
    let defCol = await db.prepare("SELECT id FROM t_collection WHERE user_id = ? AND name = '默认收藏夹'").get(userId);
    if (!defCol) { await db.prepare("INSERT INTO t_collection (user_id, name, is_public) VALUES (?, '默认收藏夹', 0)").run(userId); defCol = await db.prepare('SELECT id FROM t_collection WHERE id = (SELECT last_insert_rowid())').get(); }
    collectionId = defCol.id;
  }
  if (await db.prepare('SELECT id FROM t_collection_item WHERE collection_id = ? AND note_id = ?').get(collectionId, noteId)) return;
  await db.prepare('INSERT OR IGNORE INTO t_collection_item (collection_id, note_id) VALUES (?, ?)').run(collectionId, noteId);
  await db.prepare('UPDATE t_collection SET count = count + 1 WHERE id = ?').run(collectionId);
  await db.prepare('UPDATE t_note SET collect_count = collect_count + 1 WHERE id = ?').run(noteId);
}

async function uncollect(noteId, collectionId) {
  const db = getDb();
  await db.prepare('DELETE FROM t_collection_item WHERE collection_id = ? AND note_id = ?').run(collectionId, noteId);
  await db.prepare('UPDATE t_collection SET count = MAX(0, count - 1) WHERE id = ?').run(collectionId);
  await db.prepare('UPDATE t_note SET collect_count = MAX(0, collect_count - 1) WHERE id = ?').run(noteId);
}

async function getCollections(userId, page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  const total = (await db.prepare('SELECT COUNT(*) as count FROM t_collection WHERE user_id = ?').get(userId)).count;
  const rows = await db.prepare('SELECT * FROM t_collection WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?').all(userId, size, offset);
  return { total, page, size, records: rows };
}

async function createCollection(userId, name, isPublic) {
  const db = getDb();
  await db.prepare('INSERT INTO t_collection (user_id, name, is_public) VALUES (?, ?, ?)').run(userId, name, isPublic ? 1 : 0);
  return await db.prepare('SELECT * FROM t_collection WHERE id = (SELECT last_insert_rowid())').get();
}

async function addComment(userId, noteId, content, parentCommentId, replyToUserId) {
  const db = getDb();
  await db.prepare('INSERT INTO t_comment (note_id, user_id, content, parent_comment_id, reply_to_user_id, status) VALUES (?, ?, ?, ?, ?, 1)').run(noteId, userId, content, parentCommentId || null, replyToUserId || null);
  await db.prepare('UPDATE t_note SET comment_count = comment_count + 1 WHERE id = ?').run(noteId);
  return await db.prepare('SELECT * FROM t_comment WHERE id = (SELECT last_insert_rowid())').get();
}

async function deleteComment(userId, commentId) {
  const db = getDb();
  const c = await db.prepare('SELECT * FROM t_comment WHERE id = ?').get(commentId);
  if (!c || c.user_id !== userId) throw { code: 403, message: '无权删除' };
  await db.prepare('UPDATE t_comment SET status = 2 WHERE id = ?').run(commentId);
}

async function getComments(noteId, page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  const total = (await db.prepare("SELECT COUNT(*) as count FROM t_comment WHERE note_id = ? AND parent_comment_id IS NULL AND status = 1").get(noteId)).count;
  const rows = await db.prepare("SELECT c.*, u.username, u.avatar_url FROM t_comment c JOIN t_user u ON c.user_id = u.id WHERE c.note_id = ? AND c.parent_comment_id IS NULL AND c.status = 1 ORDER BY c.is_pinned DESC, c.created_at DESC LIMIT ? OFFSET ?").all(noteId, size, offset);
  for (const row of rows) {
    row.children = await db.prepare("SELECT c.*, u.username, u.avatar_url FROM t_comment c JOIN t_user u ON c.user_id = u.id WHERE c.parent_comment_id = ? AND c.status = 1 ORDER BY c.created_at ASC").all(row.id);
    if (row.reply_to_user_id) { const ru = await db.prepare('SELECT username FROM t_user WHERE id = ?').get(row.reply_to_user_id); row.replyToUsername = ru?.username || null; }
  }
  return { total, page, size, records: rows };
}

async function pinComment(noteId, commentId) {
  const db = getDb();
  if (!(await db.prepare('SELECT * FROM t_comment WHERE id = ? AND note_id = ?').get(commentId, noteId))) throw { code: 404, message: '评论不存在' };
  await db.prepare('UPDATE t_comment SET is_pinned = 0 WHERE note_id = ? AND is_pinned = 1').run(noteId);
  await db.prepare('UPDATE t_comment SET is_pinned = 1 WHERE id = ?').run(commentId);
}

module.exports = { toggleLike, collect, uncollect, getCollections, createCollection, addComment, deleteComment, getComments, pinComment };
