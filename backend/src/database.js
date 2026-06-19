const { createClient } = require('@libsql/client');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const config = require('./config');

// ---------- 初始化 ----------
let db;

function initDatabase() {
  // 确保数据库目录存在（仅本地文件模式）
  if (config.dbPath) {
    const dbDir = path.dirname(config.dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
  }

  // 根据环境选择数据库后端
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  const tursoToken = process.env.TURSO_AUTH_TOKEN;

  if (tursoUrl && tursoToken) {
    // ---- Turso 模式（Vercel / 生产）----
    console.log('[DB] 使用 Turso 远程数据库:', tursoUrl);
    db = createClient({ url: tursoUrl, authToken: tursoToken });
    db._turso = true;
  } else {
    // ---- 本地 SQLite 模式（开发）----
    console.log('[DB] 使用本地 SQLite:', config.dbPath);
    db = createClient({ url: 'file:' + config.dbPath });
    db._turso = false;
  }

  // 创建兼容包装器
  const wrapper = createWrapper(db);

  // =============================================
  // 建表（同步执行 — 本地和 Turso 都需要）
  // =============================================
  initTables(wrapper);

  console.log('[DB] 初始化完成');
  return wrapper;
}

function createWrapper(client) {
  return {
    // DDL 语句（CREATE TABLE 等）
    exec(sql) {
      return client.execute(sql);
    },

    // 预编译风格的接口（兼容旧代码）
    prepare(sql) {
      return {
        get(...params) {
          return client.execute({ sql, args: params }).then(rs => rs.rows[0] || null);
        },
        all(...params) {
          return client.execute({ sql, args: params }).then(rs => rs.rows);
        },
        run(...params) {
          return client.execute({ sql, args: params }).then(rs => ({
            lastInsertRowid: rs.lastInsertRowid ? Number(rs.lastInsertRowid) : 0,
            changes: rs.rowsAffected || 0,
          }));
        },
      };
    },

    // 批量执行多条 SQL
    async execMultiple(statements) {
      const results = [];
      for (const stmt of statements) {
        results.push(await client.execute(stmt));
      }
      return results;
    },

    // 获取原始 client（用于特殊操作）
    raw: client,
  };
}

// 建表和初始化数据（必须在 initDatabase 之后调用）
async function initTables(wrapper) {
  const tables = [
    `CREATE TABLE IF NOT EXISTS t_user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT UNIQUE,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      avatar_url TEXT,
      bio TEXT,
      gender INTEGER DEFAULT 0,
      birthday TEXT,
      location TEXT,
      follower_count INTEGER DEFAULT 0,
      following_count INTEGER DEFAULT 0,
      note_count INTEGER DEFAULT 0,
      total_likes INTEGER DEFAULT 0,
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    )`,
    `CREATE TABLE IF NOT EXISTS t_admin (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    )`,
    `CREATE TABLE IF NOT EXISTS t_user_relation (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      follower_id INTEGER NOT NULL,
      followee_id INTEGER NOT NULL,
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(follower_id, followee_id)
    )`,
    `CREATE TABLE IF NOT EXISTS t_note (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT DEFAULT '',
      images TEXT DEFAULT '[]',
      tags TEXT DEFAULT '[]',
      location TEXT,
      longitude REAL,
      latitude REAL,
      privacy INTEGER DEFAULT 1,
      status INTEGER DEFAULT 1,
      like_count INTEGER DEFAULT 0,
      collect_count INTEGER DEFAULT 0,
      comment_count INTEGER DEFAULT 0,
      share_count INTEGER DEFAULT 0,
      view_count INTEGER DEFAULT 0,
      published_at TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    )`,
    `CREATE TABLE IF NOT EXISTS t_note_draft (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      note_id INTEGER,
      title TEXT DEFAULT '',
      content TEXT,
      images TEXT DEFAULT '[]',
      tags TEXT DEFAULT '[]',
      location TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    )`,
    `CREATE TABLE IF NOT EXISTS t_comment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      note_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      parent_comment_id INTEGER,
      reply_to_user_id INTEGER,
      content TEXT NOT NULL,
      like_count INTEGER DEFAULT 0,
      is_pinned INTEGER DEFAULT 0,
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    )`,
    `CREATE TABLE IF NOT EXISTS t_like (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      target_type TEXT NOT NULL,
      target_id INTEGER NOT NULL,
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(user_id, target_type, target_id)
    )`,
    `CREATE TABLE IF NOT EXISTS t_collection (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      cover_url TEXT,
      is_public INTEGER DEFAULT 1,
      count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    )`,
    `CREATE TABLE IF NOT EXISTS t_collection_item (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      collection_id INTEGER NOT NULL,
      note_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(collection_id, note_id)
    )`,
    `CREATE TABLE IF NOT EXISTS t_notification (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      sender_id INTEGER,
      target_id INTEGER,
      target_type TEXT,
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    )`,
  ];

  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_note_user ON t_note(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_note_status ON t_note(status)',
    'CREATE INDEX IF NOT EXISTS idx_comment_note ON t_comment(note_id)',
    'CREATE INDEX IF NOT EXISTS idx_notification_user ON t_notification(user_id, is_read)',
    'CREATE INDEX IF NOT EXISTS idx_relation_follower ON t_user_relation(follower_id)',
    'CREATE INDEX IF NOT EXISTS idx_relation_followee ON t_user_relation(followee_id)',
  ];

  // 逐条执行建表
  for (const table of tables) {
    await wrapper.exec(table);
  }
  for (const index of indexes) {
    await wrapper.exec(index);
  }

  // 默认管理员
  const existing = await wrapper.prepare('SELECT id FROM t_admin WHERE username = ?').get('admin');
  if (!existing) {
    const hash = bcrypt.hashSync('admin123', 10);
    await wrapper.prepare('INSERT INTO t_admin (username, password_hash, role) VALUES (?, ?, ?)').run('admin', hash, 'super_admin');
    console.log('[DB] 默认管理员: admin / admin123');
  }
}

// 获取数据库实例（必须在 initDatabase 之后调用）
function getDb() {
  if (!db) throw new Error('数据库未初始化，请先调用 initDatabase()');
  // 返回包装后的 db（兼容旧接口）
  // 注意：每次调用 getDb 返回同一个 wrapper
  if (!getDb._wrapper) {
    getDb._wrapper = createWrapper(db);
  }
  return getDb._wrapper;
}

// 关闭数据库
async function closeDb() {
  if (db && !db._turso) {
    // 本地模式：关闭连接（Turso 不需要）
    db._turso = undefined;
  }
  db = null;
  getDb._wrapper = null;
  console.log('[DB] 数据库已关闭');
}

module.exports = { initDatabase, getDb, closeDb };
