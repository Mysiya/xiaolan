-- 小蓝书知识分享平台 — 数据库初始化脚本
-- Database: xiaolan
-- Engine: InnoDB, Charset: utf8mb4

-- =====================================================
-- 用户表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_user` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `username` VARCHAR(64) NOT NULL COMMENT '用户名',
  `password_hash` VARCHAR(256) NOT NULL COMMENT '密码哈希 (BCrypt)',
  `avatar_url` VARCHAR(512) DEFAULT NULL COMMENT '头像URL',
  `bio` VARCHAR(512) DEFAULT NULL COMMENT '个人简介',
  `gender` TINYINT DEFAULT 0 COMMENT '性别: 0未知 1男 2女',
  `birthday` DATE DEFAULT NULL COMMENT '生日',
  `location` VARCHAR(128) DEFAULT NULL COMMENT '所在地',
  `follower_count` INT DEFAULT 0 COMMENT '粉丝数',
  `following_count` INT DEFAULT 0 COMMENT '关注数',
  `note_count` INT DEFAULT 0 COMMENT '笔记数',
  `total_likes` INT DEFAULT 0 COMMENT '获赞总数',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 1正常 2封禁 3注销',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  UNIQUE KEY `uk_username` (`username`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- =====================================================
-- 管理员表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_admin` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(64) NOT NULL COMMENT '用户名',
  `password_hash` VARCHAR(256) NOT NULL COMMENT '密码哈希 (BCrypt)',
  `role` VARCHAR(32) DEFAULT 'admin' COMMENT '角色: admin/super_admin',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 1正常 2禁用',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员表';

-- 默认管理员: admin / admin123
INSERT INTO `t_admin` (username, password_hash, role) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5Eh', 'super_admin');

-- =====================================================
-- 用户关系表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_user_relation` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `follower_id` BIGINT NOT NULL COMMENT '关注者ID',
  `followee_id` BIGINT NOT NULL COMMENT '被关注者ID',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 1关注中 2已取关 3黑名单',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_follower_followee` (`follower_id`, `followee_id`),
  KEY `idx_followee` (`followee_id`),
  KEY `idx_follower` (`follower_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户关系表';

-- =====================================================
-- 笔记表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_note` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL COMMENT '作者ID',
  `title` VARCHAR(256) NOT NULL COMMENT '笔记标题',
  `content` TEXT NOT NULL COMMENT '笔记正文 (富文本)',
  `images` JSON DEFAULT NULL COMMENT '图片URL列表',
  `tags` JSON DEFAULT NULL COMMENT '标签/话题列表',
  `location` VARCHAR(256) DEFAULT NULL COMMENT '发布位置描述',
  `longitude` DECIMAL(10,7) DEFAULT NULL COMMENT '经度',
  `latitude` DECIMAL(10,7) DEFAULT NULL COMMENT '纬度',
  `privacy` TINYINT DEFAULT 1 COMMENT '隐私: 1公开 2仅好友可见 3仅自己可见',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 1正常 2草稿 3审核中 4已下架 5已删除',
  `like_count` INT DEFAULT 0 COMMENT '点赞数',
  `collect_count` INT DEFAULT 0 COMMENT '收藏数',
  `comment_count` INT DEFAULT 0 COMMENT '评论数',
  `share_count` INT DEFAULT 0 COMMENT '分享数',
  `view_count` INT DEFAULT 0 COMMENT '浏览数',
  `published_at` DATETIME DEFAULT NULL COMMENT '发布时间',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_published_at` (`published_at`),
  KEY `idx_location` (`longitude`, `latitude`),
  FULLTEXT KEY `ft_title_content` (`title`, `content`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记表';

-- =====================================================
-- 笔记草稿表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_note_draft` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL COMMENT '作者ID',
  `note_id` BIGINT DEFAULT NULL COMMENT '关联笔记ID (编辑已有笔记时)',
  `title` VARCHAR(256) DEFAULT '' COMMENT '笔记标题',
  `content` TEXT DEFAULT NULL COMMENT '笔记正文',
  `images` JSON DEFAULT NULL COMMENT '图片URL列表',
  `tags` JSON DEFAULT NULL COMMENT '标签列表',
  `location` VARCHAR(256) DEFAULT NULL COMMENT '位置',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记草稿表';

-- =====================================================
-- 评论表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_comment` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `note_id` BIGINT NOT NULL COMMENT '笔记ID',
  `user_id` BIGINT NOT NULL COMMENT '评论者ID',
  `parent_comment_id` BIGINT DEFAULT NULL COMMENT '父评论ID (楼中楼)',
  `reply_to_user_id` BIGINT DEFAULT NULL COMMENT '回复目标用户ID',
  `content` VARCHAR(1024) NOT NULL COMMENT '评论内容',
  `like_count` INT DEFAULT 0 COMMENT '评论点赞数',
  `is_pinned` TINYINT DEFAULT 0 COMMENT '是否置顶: 0否 1是',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 1正常 2已删除',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_note_id` (`note_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_parent_comment_id` (`parent_comment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评论表';

-- =====================================================
-- 点赞表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_like` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `target_type` VARCHAR(32) NOT NULL COMMENT '目标类型: note/comment',
  `target_id` BIGINT NOT NULL COMMENT '目标ID',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 1已赞 2已取消',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_target` (`user_id`, `target_type`, `target_id`),
  KEY `idx_target` (`target_type`, `target_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='点赞表';

-- =====================================================
-- 收藏夹表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_collection` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `name` VARCHAR(128) NOT NULL COMMENT '收藏夹名称',
  `cover_url` VARCHAR(512) DEFAULT NULL COMMENT '封面图URL',
  `is_public` TINYINT DEFAULT 1 COMMENT '是否公开: 0私有 1公开',
  `count` INT DEFAULT 0 COMMENT '收藏夹内容数',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏夹表';

-- =====================================================
-- 收藏夹条目表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_collection_item` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `collection_id` BIGINT NOT NULL COMMENT '收藏夹ID',
  `note_id` BIGINT NOT NULL COMMENT '笔记ID',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_collection_note` (`collection_id`, `note_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏夹条目表';

-- =====================================================
-- 通知表
-- =====================================================
CREATE TABLE IF NOT EXISTS `t_notification` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL COMMENT '接收者ID',
  `type` VARCHAR(32) NOT NULL COMMENT '通知类型: like/collect/comment/reply/follow/system',
  `title` VARCHAR(256) NOT NULL COMMENT '通知标题',
  `content` VARCHAR(1024) DEFAULT NULL COMMENT '通知内容',
  `sender_id` BIGINT DEFAULT NULL COMMENT '触发者ID',
  `target_id` BIGINT DEFAULT NULL COMMENT '目标ID (笔记/评论等)',
  `target_type` VARCHAR(32) DEFAULT NULL COMMENT '目标类型',
  `is_read` TINYINT DEFAULT 0 COMMENT '是否已读: 0未读 1已读',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_read` (`user_id`, `is_read`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知表';
