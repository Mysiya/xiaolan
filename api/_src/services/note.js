const { getDb } = require('../database');

async function create(userId, data) {
  const db = getDb();
  const result = await db.prepare(`INSERT INTO t_note (user_id, title, content, images, tags, location, privacy, status, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now','localtime'))`)
    .run(userId, data.title || '', data.content || '', JSON.stringify(data.images || []), JSON.stringify(data.tags || []), data.location || '', data.privacy || 1);
  if (data.draftId) await db.prepare('DELETE FROM t_note_draft WHERE id = ? AND user_id = ?').run(data.draftId, userId);
  await db.prepare('UPDATE t_user SET note_count = note_count + 1 WHERE id = ?').run(userId);
  return await db.prepare('SELECT * FROM t_note WHERE id = ?').get(result.lastInsertRowid);
}

async function update(userId, noteId, data) {
  const db = getDb();
  const note = await db.prepare('SELECT * FROM t_note WHERE id = ? AND status != 5').get(noteId);
  if (!note) throw { code: 404, message: '笔记不存在' };
  if (note.user_id !== userId) throw { code: 403, message: '无权编辑此笔记' };
  const map = { title: 'title', content: 'content', location: 'location', privacy: 'privacy' };
  for (const [k, v] of Object.entries(data)) {
    if (k === 'images') await db.prepare("UPDATE t_note SET images = ?, updated_at = datetime('now','localtime') WHERE id = ?").run(JSON.stringify(v), noteId);
    else if (k === 'tags') await db.prepare("UPDATE t_note SET tags = ?, updated_at = datetime('now','localtime') WHERE id = ?").run(JSON.stringify(v), noteId);
    else if (map[k]) await db.prepare(`UPDATE t_note SET ${map[k]} = ?, updated_at = datetime('now','localtime') WHERE id = ?`).run(v, noteId);
  }
}

async function remove(userId, noteId) {
  const db = getDb();
  const note = await db.prepare('SELECT * FROM t_note WHERE id = ? AND status != 5').get(noteId);
  if (!note) throw { code: 404, message: '笔记不存在' };
  if (note.user_id !== userId) throw { code: 403, message: '无权删除此笔记' };
  await db.prepare("UPDATE t_note SET status = 5, updated_at = datetime('now','localtime') WHERE id = ?").run(noteId);
}

async function getDetail(noteId, currentUserId) {
  const db = getDb();
  const note = await db.prepare('SELECT * FROM t_note WHERE id = ? AND status != 5').get(noteId);
  if (!note) throw { code: 404, message: '笔记不存在' };
  await db.prepare('UPDATE t_note SET view_count = view_count + 1 WHERE id = ?').run(noteId);
  const author = await db.prepare('SELECT id, username, avatar_url FROM t_user WHERE id = ?').get(note.user_id);
  let isFollowed = false, isLiked = false, isCollected = false;
  if (currentUserId) {
    const followRow = await db.prepare('SELECT id FROM t_user_relation WHERE follower_id = ? AND followee_id = ? AND status = 1').get(currentUserId, note.user_id);
    isFollowed = !!followRow;
    const likeRow = await db.prepare('SELECT id FROM t_like WHERE user_id = ? AND target_type = ? AND target_id = ? AND status = 1').get(currentUserId, 'note', noteId);
    isLiked = !!likeRow;
    const colRow = await db.prepare('SELECT id FROM t_collection_item WHERE collection_id IN (SELECT id FROM t_collection WHERE user_id = ?) AND note_id = ?').get(currentUserId, noteId);
    isCollected = !!colRow;
  }
  return { ...note, images: JSON.parse(note.images || '[]'), tags: JSON.parse(note.tags || '[]'), authorName: author?.username || '未知用户', authorAvatar: author?.avatar_url ? `/api/user/avatar/${author.id}` : null, isFollowed, isLiked, isCollected };
}

async function getDrafts(userId, page, size) {
  const db = getDb();
  const offset = (page - 1) * size;
  const total = (await db.prepare('SELECT COUNT(*) as count FROM t_note_draft WHERE user_id = ?').get(userId)).count;
  const rows = await db.prepare("SELECT * FROM t_note_draft WHERE user_id = ? ORDER BY updated_at DESC LIMIT ? OFFSET ?").all(userId, size, offset);
  return { total, page, size, records: rows };
}

async function saveDraft(userId, data) {
  const db = getDb();
  if (data.draftId) {
    await db.prepare("UPDATE t_note_draft SET title=?, content=?, images=?, tags=?, location=?, updated_at=datetime('now','localtime') WHERE id=? AND user_id=?")
      .run(data.title || '', data.content || '', JSON.stringify(data.images || []), JSON.stringify(data.tags || []), data.location || '', data.draftId, userId);
    return await db.prepare('SELECT * FROM t_note_draft WHERE id = ?').get(data.draftId);
  }
  const result = await db.prepare("INSERT INTO t_note_draft (user_id, title, content, images, tags, location) VALUES (?, ?, ?, ?, ?, ?)")
    .run(userId, data.title || '', data.content || '', JSON.stringify(data.images || []), JSON.stringify(data.tags || []), data.location || '');
  return await db.prepare('SELECT * FROM t_note_draft WHERE id = ?').get(result.lastInsertRowid);
}

async function getDraft(userId, draftId) {
  const db = getDb();
  const draft = await db.prepare('SELECT * FROM t_note_draft WHERE id = ? AND user_id = ?').get(draftId, userId);
  if (!draft) throw { code: 404, message: '草稿不存在' };
  return { ...draft, images: JSON.parse(draft.images || '[]'), tags: JSON.parse(draft.tags || '[]') };
}

module.exports = { create, update, remove, getDetail, getDrafts, saveDraft, getDraft };
