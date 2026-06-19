# 🚀 小蓝书 Vercel 部署指南

## 一、准备工作（5 分钟）

### 1. 账号注册

| 平台 | 注册地址 | 说明 |
|------|----------|------|
| **Vercel** | https://vercel.com/signup | 用 GitHub 账号登录（推荐） |
| **Turso** | 通过 Vercel Marketplace 安装（免费） | 或者在 https://turso.tech 注册 |

### 2. 安装 CLI（在你的电脑上）

```bash
# Vercel CLI
npm install -g vercel

# Turso CLI（可选，也可以通过 Vercel 网页安装）
curl -sSfL https://get.turso.tech/install.sh | bash
```

---

## 二、部署步骤

### 方案 A：全自动部署（推荐）⭐

1. **把这个项目推送到 GitHub**

```bash
# 在项目目录下
git remote add origin https://github.com/你的用户名/xiaolan.git
git branch -M main
git push -u origin main
```

2. **在 Vercel 网页导入项目**

   - 打开 https://vercel.com/new
   - 导入 GitHub 仓库
   - Framework 选择 **Vite**
   - Root Directory 设为 `frontend/packages/web`
   - Build Command: `cd ../.. && pnpm install && cd packages/web && npx vite build`
   - Output Directory: `dist`

3. **添加 Turso 数据库**

   - 在 Vercel 项目 → Storage → 搜索 Turso → Install
   - 点击 Create Database → 选择免费计划
   - 自动注入环境变量：`TURSO_DATABASE_URL` 和 `TURSO_AUTH_TOKEN`

4. **初始化数据库表**

```bash
# 从本地执行（需要有 TURSO_DATABASE_URL 和 TURSO_AUTH_TOKEN）
cd backend
TURSO_DATABASE_URL="libsql://your-db.turso.io" \
TURSO_AUTH_TOKEN="your-token" \
node -e "
const {initDatabase} = require('./src/database');
initDatabase().then(() => console.log('✅ 数据库表已创建'));
"
```

5. **部署完成！**

   - 用户端：`https://你的项目.vercel.app`
   - API：`https://你的项目.vercel.app/api/health`

### 方案 B：CLI 部署

```bash
# 1. 登录
vercel login

# 2. 部署（在项目根目录）
vercel

# 3. 按提示操作：
#    - Set up and deploy: Y
#    - Which scope: 选择你的账户
#    - Link to existing project: N
#    - Project name: xiaolan (或自定义)
#    - Root directory: ./
#    - Override settings: N

# 4. 部署完成后，在 Vercel Dashboard 添加 Turso 集成

# 5. 生产部署
vercel --prod
```

---

## 三、环境变量配置

在 Vercel Dashboard → Settings → Environment Variables 添加：

| 变量名 | 值 | 说明 |
|--------|-----|------|
| `TURSO_DATABASE_URL` | `libsql://...` | Turso 数据库地址 |
| `TURSO_AUTH_TOKEN` | `...` | Turso 认证令牌 |
| `JWT_SECRET` | `随机字符串` | JWT 签名密钥（务必修改） |
| `NODE_ENV` | `production` | 生产模式 |

---

## 四、管理后台部署

管理后台建议部署为独立的 Vercel 项目：

```bash
cd frontend/packages/admin
vercel --prod
```

或者在同一项目的 `/admin` 子路径下部署（需要额外配置）。

---

## 五、验证部署

```bash
# 健康检查
curl https://你的域名.vercel.app/api/health

# 测试注册
curl -X POST https://你的域名.vercel.app/api/auth/send-code \
  -H "Content-Type: application/json" \
  -d '{"phone":"13800000001"}'

# 查看管理后台
open https://你的域名.vercel.app
# 默认账号: admin / admin123
```

---

## 六、自定义域名

1. 在 Vercel Dashboard → Settings → Domains
2. 添加你的域名（如 `xiaolan.app`）
3. 按指引配置 DNS

---

## 常见问题

**Q: Turso 免费额度够用吗？**
A: 免费版提供 500 个数据库、9GB 存储、10 亿行读取/月，MVP 阶段完全够用。

**Q: 本地开发怎么办？**
A: 本地开发仍使用 SQLite。不设置 Turso 环境变量时，自动回退到本地 SQLite 文件。

**Q: 图片上传存哪里？**
A: 建议接入 Vercel Blob Storage（免费 10GB），或阿里云 OSS。

**Q: 数据库如何迁移？**
A: Turso 就是 SQLite，与本地开发完全兼容——无需迁移！
