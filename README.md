# 小蓝书 — Little Blue Knowledge Sharing Platform

一个知识分享社区平台（对标小红书），采用 **Node.js + Vue 3** 全栈架构。

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| **后端框架** | Express 4.x | Node.js 高性能 Web 框架 |
| **数据库** | SQLite (better-sqlite3) | 零配置、高性能嵌入式数据库 |
| **认证** | JWT (jsonwebtoken) + bcryptjs | 无状态认证，支持 refreshToken |
| **缓存** | node-cache | 内存缓存（验证码、限流） |
| **安全** | Helmet + express-rate-limit | 安全头 + API 限流 |
| **前端** | Vue 3.4 + TypeScript + Vite 5 | 现代化前端开发体验 |
| **UI 库** | Element Plus 2.x | 完善的组件库 |
| **状态管理** | Pinia 2.x | Vue 3 官方推荐 |
| **构建工具** | pnpm workspace | Monorepo 管理 |

## 项目结构

```
Little Blue Knowledge Sharing Platform/
├── backend/                    # Node.js 后端
│   ├── src/
│   │   ├── index.js            # Express 主入口（安全中间件）
│   │   ├── config.js           # 配置（数据库路径、JWT、上传）
│   │   ├── database.js         # SQLite 数据库初始化（10 表）
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT 鉴权中间件
│   │   ├── routes/             # 8 个路由模块
│   │   │   ├── auth.js         # 认证（验证码/密码登录/注册）
│   │   │   ├── user.js         # 用户（个人主页/关注/黑名单）
│   │   │   ├── note.js         # 笔记（发布/草稿/隐私/删除）
│   │   │   ├── feed.js         # Feed 流（推荐/关注/同城）
│   │   │   ├── interaction.js  # 互动（点赞/收藏/评论）
│   │   │   ├── search.js       # 搜索（关键词/热搜/联想）
│   │   │   ├── notification.js # 通知（互动/系统/未读）
│   │   │   └── admin.js        # 管理后台
│   │   └── services/           # 8 个业务服务层
│   ├── Dockerfile              # 后端容器化
│   └── package.json
├── frontend/                   # Vue 3 Monorepo
│   ├── packages/
│   │   ├── web/                # 用户端 (端口 5173)
│   │   │   └── src/views/      # 16 个页面
│   │   └── admin/              # 管理后台 (端口 5174)
│   │       └── src/views/      # 5 个页面
│   └── pnpm-workspace.yaml
├── docker/
│   ├── docker-compose.yml      # 生产部署编排
│   └── nginx/nginx.conf        # Nginx 反向代理
├── Dockerfile.frontend         # 前端多阶段构建镜像
├── start.sh                    # 一键启动（开发）
├── stop.sh                     # 停止所有服务
└── .env.example                # 环境变量模板
```

## 快速开始（开发环境）

### 1. 环境要求

- **Node.js** >= 18
- **pnpm** >= 8 (`npm install -g pnpm@8`)
- 构建工具: gcc, g++, make, python3

### 2. 启动后端

```bash
cd backend
npm install
node src/index.js
# 服务启动在 http://localhost:8080
# 健康检查: http://localhost:8080/api/health
```

### 3. 启动前端

```bash
cd frontend
pnpm install

# 用户端
cd packages/web && npx vite --port 5173
# 管理后台
cd packages/admin && npx vite --port 5174
```

### 4. 一键启动

```bash
./start.sh          # 启动全部服务
./start.sh backend  # 仅启动后端
./start.sh frontend # 仅启动前端
./stop.sh           # 停止全部
```

## 快速开始（Docker 部署）

```bash
# 构建并启动
cd docker
docker compose up -d

# 查看日志
docker compose logs -f backend

# 访问
# 用户端:    http://localhost/web
# 管理后台:  http://localhost/admin
# API:       http://localhost/api/health
```

## 默认账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |

## API 概览

```
认证:    POST   /api/auth/send-code     发送验证码
         POST   /api/auth/login/code     验证码登录
         POST   /api/auth/login/password 密码登录
         POST   /api/auth/register       注册
         POST   /api/auth/refresh        刷新 Token
用户:    GET    /api/user/profile/:id    用户主页
         PUT    /api/user/profile        编辑资料
         POST   /api/user/follow         关注/取关
         GET    /api/user/followers      粉丝列表
         GET    /api/user/following      关注列表
         POST   /api/user/blacklist      拉黑
笔记:    POST   /api/note                发布笔记
         GET    /api/note/:id            笔记详情
         PUT    /api/note/:id            编辑笔记
         DELETE /api/note/:id            删除笔记
         GET    /api/note/drafts         草稿箱
         POST   /api/note/draft          保存草稿
Feed:    GET    /api/feed/recommend      推荐流
         GET    /api/feed/following      关注动态
         GET    /api/feed/nearby         同城流
互动:    POST   /api/interaction/like    点赞/取消
         POST   /api/interaction/collect 收藏
         POST   /api/interaction/comment 评论
         GET    /api/interaction/comments 评论列表
         POST   /api/interaction/comment/pin 置顶评论
搜索:    GET    /api/search              搜索笔记/用户
         GET    /api/search/hot          热搜榜
         GET    /api/search/suggest      搜索联想
通知:    GET    /api/notification        通知列表
         GET    /api/notification/unread-count  未读计数
         PUT    /api/notification/:id/read      标记已读
管理:    GET    /api/admin/dashboard      数据面板
         GET    /api/admin/notes/pending  待审核笔记
         POST   /api/admin/note/approve   通过审核
         POST   /api/admin/note/reject    拒绝笔记
         GET    /api/admin/users          用户管理
         POST   /api/admin/user/ban       封禁用户
```

## 部署方案

### 方案 A：Docker Compose（推荐）

适用于轻量云服务器（阿里云/腾讯云 2C4G 起）。

```bash
# 1. 在服务器上克隆项目
git clone <repo-url> && cd Little\ Blue\ Knowledge\ Sharing\ Platform

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env，修改 JWT_SECRET

# 3. 构建并启动
cd docker
docker compose up -d
```

### 方案 B：Vercel + Turso（免费方案）

- **前端**: Vercel（免费，自动 HTTPS + CDN）
- **后端**: Render / Fly.io（Express 部署）
- **数据库**: Turso（SQLite 兼容，免费 500 数据库 9GB 存储）

### 方案 C：微信云托管

适合对接微信小程序的场景，支持自动扩缩容。

## 安全特性

- ✅ Helmet 安全头（CSP、X-Frame-Options 等）
- ✅ API 限流（全局 120次/分，登录 10次/分）
- ✅ CORS 白名单
- ✅ JWT 双 Token（accessToken + refreshToken）
- ✅ 密码 bcrypt 加密（salt rounds: 10）
- ✅ 请求日志（Morgan）

## License

MIT
