const { neon } = require('@neondatabase/serverless');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const config = require('./config');

// 加载本地 SQLite 兜底（开发环境）
let betterSqlite3 = null;
try { betterSqlite3 = require('better-sqlite3'); } catch(e) { /* Vercel 环境不可用 */ }

// ---------- 初始化 ----------
let db;

async function initDatabase() {
  const pgUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL;

  if (pgUrl) {
    // ---- Neon Postgres 模式（Vercel / 生产）----
    console.log('[DB] 使用 Neon Postgres');
    const sql = neon(pgUrl);
    db = createPgWrapper(sql);
    db._type = 'postgres';

    // 同步建表
    await initPgTables(db);
  } else if (betterSqlite3) {
    // ---- 本地 SQLite 模式（开发）----
    const dbDir = path.dirname(config.dbPath);
    if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

    console.log('[DB] 使用本地 SQLite:', config.dbPath);
    const rawDb = new betterSqlite3(config.dbPath);
    rawDb.pragma('journal_mode = WAL');
    rawDb.pragma('foreign_keys = ON');
    db = createLiteWrapper(rawDb);
    db._type = 'sqlite';

    // 同步建表
    initLiteTables(db);
  } else {
    throw new Error('无数据库可用：请设置 POSTGRES_URL 或 POSTGRES_DATABASE 环境变量');
  }

  console.log('[DB] 初始化完成 (' + db._type + ')');
  return db;
}

// ============================================================
//  PostgreSQL 包装器 (Neon)
// ============================================================
// SQL 转换：SQLite ? 占位符 → PostgreSQL $1, $2, $3...
let _pgCounter = 0;
function pgSql(stmt) {
  _pgCounter = 0;
  let result = stmt;

  // SQLite INSERT OR IGNORE → PostgreSQL INSERT ... ON CONFLICT DO NOTHING
  const wasInsertOrIgnore = /INSERT\s+OR\s+IGNORE\s+/i.test(result);
  result = result.replace(/INSERT\s+OR\s+IGNORE\s+/i, 'INSERT ');

  // 替换占位符
  result = result.replace(/\?/g, () => '$' + (++_pgCounter));

  // SQLite MAX(0, expr) → PostgreSQL GREATEST(0, expr)
  result = result.replace(/MAX\(0,\s*/g, 'GREATEST(0, ');

  // SQLite datetime('now','localtime') → PostgreSQL NOW()
  result = result.replace(/datetime\('now','localtime'\)/g, 'NOW()');

  // SQLite date('now','localtime') → PostgreSQL CURRENT_DATE
  result = result.replace(/date\('now','localtime'\)/g, 'CURRENT_DATE');

  // SQLite last_insert_rowid() → NULL (should never be used; caller uses result.lastInsertRowid)
  result = result.replace(/\(\s*SELECT\s+last_insert_rowid\(\)\s*\)/gi, '(NULL)');

  // 为 INSERT OR IGNORE 添加 ON CONFLICT DO NOTHING
  if (wasInsertOrIgnore) {
    result = result.trimEnd() + ' ON CONFLICT DO NOTHING';
  }

  return result;
}

function createPgWrapper(sql) {
  return {
    _type: 'postgres',
    exec(stmt) {
      return sql.query(pgSql(stmt));
    },
    prepare(stmt) {
      const pgStmt = pgSql(stmt);
      return {
        async get(...params) {
          const rows = await sql.query(pgStmt, params);
          return rows[0] || null;
        },
        async all(...params) {
          return await sql.query(pgStmt, params);
        },
        async run(...params) {
          // INSERT 自动追加 RETURNING id（确保跨 HTTP 请求能获取自增 ID）
          let runStmt = pgStmt;
          if (/^\s*INSERT\s+/i.test(runStmt) && !/RETURNING\s+/i.test(runStmt)) {
            runStmt = runStmt.trimEnd() + ' RETURNING id';
          }
          const rows = await sql.query(runStmt, params);
          const lastId = rows.length > 0 && rows[0] && rows[0].id != null ? rows[0].id : 0;
          return { lastInsertRowid: lastId, changes: rows.length || 0 };
        },
      };
    },
  };
}

// ============================================================
//  SQLite 包装器 (本地开发)
// ============================================================
function createLiteWrapper(rawDb) {
  return {
    _type: 'sqlite',
    exec(stmt) {
      return rawDb.exec(stmt);
    },
    prepare(stmt) {
      const compiled = rawDb.prepare(stmt);
      return {
        get(...params) { return compiled.get(...params); },
        all(...params) { return compiled.all(...params); },
        run(...params) { return compiled.run(...params); },
      };
    },
  };
}

// ============================================================
//  PostgreSQL 建表
// ============================================================
async function initPgTables(db) {
  // 用户表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_user (
      id SERIAL PRIMARY KEY,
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
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  // 管理员表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_admin (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      status INTEGER DEFAULT 1,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  // 关注关系表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_user_relation (
      id SERIAL PRIMARY KEY,
      follower_id INTEGER NOT NULL,
      followee_id INTEGER NOT NULL,
      status INTEGER DEFAULT 1,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(follower_id, followee_id)
    )
  `);

  // 笔记表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_note (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT DEFAULT '',
      images TEXT DEFAULT '[]',
      tags TEXT DEFAULT '[]',
      location TEXT,
      longitude DOUBLE PRECISION,
      latitude DOUBLE PRECISION,
      privacy INTEGER DEFAULT 1,
      status INTEGER DEFAULT 1,
      like_count INTEGER DEFAULT 0,
      collect_count INTEGER DEFAULT 0,
      comment_count INTEGER DEFAULT 0,
      share_count INTEGER DEFAULT 0,
      view_count INTEGER DEFAULT 0,
      published_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  // 草稿表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_note_draft (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL,
      note_id INTEGER,
      title TEXT DEFAULT '',
      content TEXT,
      images TEXT DEFAULT '[]',
      tags TEXT DEFAULT '[]',
      location TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  // 评论表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_comment (
      id SERIAL PRIMARY KEY,
      note_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      parent_comment_id INTEGER,
      reply_to_user_id INTEGER,
      content TEXT NOT NULL,
      like_count INTEGER DEFAULT 0,
      is_pinned INTEGER DEFAULT 0,
      status INTEGER DEFAULT 1,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  // 点赞表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_like (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL,
      target_type TEXT NOT NULL,
      target_id INTEGER NOT NULL,
      status INTEGER DEFAULT 1,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, target_type, target_id)
    )
  `);

  // 收藏夹表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_collection (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      cover_url TEXT,
      is_public INTEGER DEFAULT 1,
      count INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  // 收藏内容表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_collection_item (
      id SERIAL PRIMARY KEY,
      collection_id INTEGER NOT NULL,
      note_id INTEGER NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(collection_id, note_id)
    )
  `);

  // 通知表
  await db.exec(`
    CREATE TABLE IF NOT EXISTS t_notification (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      sender_id INTEGER,
      target_id INTEGER,
      target_type TEXT,
      is_read INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  // 索引
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_note_user ON t_note(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_note_status ON t_note(status)',
    'CREATE INDEX IF NOT EXISTS idx_comment_note ON t_comment(note_id)',
    'CREATE INDEX IF NOT EXISTS idx_notification_user ON t_notification(user_id, is_read)',
    'CREATE INDEX IF NOT EXISTS idx_relation_follower ON t_user_relation(follower_id)',
    'CREATE INDEX IF NOT EXISTS idx_relation_followee ON t_user_relation(followee_id)',
  ];
  for (const idx of indexes) {
    await db.exec(idx);
  }

  // 默认管理员
  const existing = await db.prepare('SELECT id FROM t_admin WHERE username = $1').get('admin');
  if (!existing) {
    const hash = bcrypt.hashSync('admin123', 10);
    await db.prepare('INSERT INTO t_admin (username, password_hash, role) VALUES ($1, $2, $3)').run('admin', hash, 'super_admin');
    console.log('[DB] 默认管理员: admin / admin123');
  }
}

// ============================================================
//  SQLite 建表（本地开发，保持原样）
// ============================================================
function initLiteTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS t_user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT UNIQUE, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
      avatar_url TEXT, bio TEXT, gender INTEGER DEFAULT 0, birthday TEXT,
      location TEXT, follower_count INTEGER DEFAULT 0, following_count INTEGER DEFAULT 0,
      note_count INTEGER DEFAULT 0, total_likes INTEGER DEFAULT 0, status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS t_admin (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'admin', status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS t_user_relation (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      follower_id INTEGER NOT NULL, followee_id INTEGER NOT NULL,
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(follower_id, followee_id)
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS t_note (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL,
      title TEXT NOT NULL, content TEXT DEFAULT '', images TEXT DEFAULT '[]',
      tags TEXT DEFAULT '[]', location TEXT, longitude REAL, latitude REAL,
      privacy INTEGER DEFAULT 1, status INTEGER DEFAULT 1,
      like_count INTEGER DEFAULT 0, collect_count INTEGER DEFAULT 0,
      comment_count INTEGER DEFAULT 0, share_count INTEGER DEFAULT 0,
      view_count INTEGER DEFAULT 0, published_at TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS t_note_draft (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, note_id INTEGER,
      title TEXT DEFAULT '', content TEXT, images TEXT DEFAULT '[]',
      tags TEXT DEFAULT '[]', location TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS t_comment (
      id INTEGER PRIMARY KEY AUTOINCREMENT, note_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL, parent_comment_id INTEGER,
      reply_to_user_id INTEGER, content TEXT NOT NULL,
      like_count INTEGER DEFAULT 0, is_pinned INTEGER DEFAULT 0,
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS t_like (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL,
      target_type TEXT NOT NULL, target_id INTEGER NOT NULL,
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(user_id, target_type, target_id)
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS t_collection (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL,
      name TEXT NOT NULL, cover_url TEXT, is_public INTEGER DEFAULT 1,
      count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS t_collection_item (
      id INTEGER PRIMARY KEY AUTOINCREMENT, collection_id INTEGER NOT NULL,
      note_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(collection_id, note_id)
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS t_notification (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL,
      type TEXT NOT NULL, title TEXT NOT NULL, content TEXT,
      sender_id INTEGER, target_id INTEGER, target_type TEXT,
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    )
  `);

  db.exec('CREATE INDEX IF NOT EXISTS idx_note_user ON t_note(user_id)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_note_status ON t_note(status)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_comment_note ON t_comment(note_id)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_notification_user ON t_notification(user_id, is_read)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_relation_follower ON t_user_relation(follower_id)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_relation_followee ON t_user_relation(followee_id)');

  const existing = db.prepare('SELECT id FROM t_admin WHERE username = ?').get('admin');
  if (!existing) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO t_admin (username, password_hash, role) VALUES (?, ?, ?)').run('admin', hash, 'super_admin');
    console.log('[DB] 默认管理员: admin / admin123');
  }
}

// 获取数据库实例
function getDb() {
  if (!db) throw new Error('数据库未初始化，请先调用 initDatabase()');
  return db;
}

module.exports = { initDatabase, getDb };
