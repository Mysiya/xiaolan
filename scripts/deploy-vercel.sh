#!/bin/bash
# ============================================================
#  小蓝书 Vercel 一键部署脚本
#  在你的电脑上运行: bash scripts/deploy-vercel.sh
# ============================================================
set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${BLUE}[*]${NC} $1"; }
ok()   { echo -e "${GREEN}[✓]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
err()  { echo -e "${RED}[✗]${NC} $1"; }

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"

echo ""
echo -e "${BLUE}╔══════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   小蓝书 · Vercel 一键部署          ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════╝${NC}"
echo ""

# ---- Step 1: 检查依赖 ----
log "Step 1/6: 检查环境..."

if ! command -v node &>/dev/null; then
  err "请先安装 Node.js: https://nodejs.org"
  exit 1
fi
ok "Node.js $(node --version)"

if ! command -v vercel &>/dev/null; then
  warn "安装 Vercel CLI..."
  npm install -g vercel
fi
ok "Vercel CLI $(vercel --version | head -1)"

# ---- Step 2: 登录 Vercel ----
log "Step 2/6: 登录 Vercel..."
echo "  浏览器将打开 Vercel 登录页面..."
vercel login
ok "Vercel 已登录"

# ---- Step 3: 安装 Turso 数据库 ----
log "Step 3/6: 设置 Turso 数据库..."

# 检查 Turso CLI
if ! command -v turso &>/dev/null; then
  warn "安装 Turso CLI..."
  curl -sSfL https://get.turso.tech/install.sh | bash
  # 重新加载 shell
  export PATH="$HOME/.turso/bin:$PATH"
fi
ok "Turso CLI: $(turso --version 2>/dev/null || echo 'ready')"

# 登录 Turso
turso auth login

# 创建数据库
DB_NAME="xiaolan-$(date +%s)"
log "创建 Turso 数据库: $DB_NAME"
turso db create "$DB_NAME" || {
  warn "数据库可能已存在，尝试使用 xiaolan-prod"
  turso db create xiaolan-prod --type dev 2>/dev/null || true
  DB_NAME="xiaolan-prod"
}

# 获取凭据
TURSO_URL=$(turso db show "$DB_NAME" --url 2>/dev/null || echo "")
TURSO_TOKEN=$(turso db tokens create "$DB_NAME" 2>/dev/null || echo "")

if [ -z "$TURSO_URL" ] || [ -z "$TURSO_TOKEN" ]; then
  warn "无法自动获取 Turso 凭据"
  echo "  请访问 https://turso.tech 手动创建数据库"
  echo "  然后设置环境变量:"
  echo "  export TURSO_DATABASE_URL='libsql://...'"
  echo "  export TURSO_AUTH_TOKEN='...'"
else
  ok "Turso 数据库已创建: $DB_NAME"
fi

# ---- Step 4: 环境变量 ----
log "Step 4/6: 配置环境变量..."

# 生成 JWT Secret
if [ ! -f .env.local ]; then
  cp .env.example .env.local
fi
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))")

# 设置 Vercel 环境变量
echo "$JWT_SECRET" | vercel env add JWT_SECRET production 2>/dev/null || warn "JWT_SECRET 设置失败，请在 Dashboard 中手动添加"
[ -n "$TURSO_URL" ] && echo "$TURSO_URL" | vercel env add TURSO_DATABASE_URL production 2>/dev/null
[ -n "$TURSO_TOKEN" ] && echo "$TURSO_TOKEN" | vercel env add TURSO_AUTH_TOKEN production 2>/dev/null
echo "production" | vercel env add NODE_ENV production 2>/dev/null
ok "环境变量已配置"

# ---- Step 5: 初始化数据库 ----
log "Step 5/6: 初始化数据库表..."
if [ -n "$TURSO_URL" ] && [ -n "$TURSO_TOKEN" ]; then
  cd backend
  TURSO_DATABASE_URL="$TURSO_URL" TURSO_AUTH_TOKEN="$TURSO_TOKEN" \
    node -e "
      const {initDatabase} = require('./src/database');
      initDatabase().then(() => {
        console.log('  ✅ 数据库表已创建（默认管理员: admin / admin123）');
        process.exit(0);
      }).catch(e => { console.error(e); process.exit(1); });
    "
  cd ..
else
  warn "跳过数据库初始化（将首次请求时自动建表）"
fi

# ---- Step 6: 部署 ----
log "Step 6/6: 部署到 Vercel..."
echo ""
echo "  现在将部署到 Vercel。按提示操作："
echo "  - Set up and deploy: Y"
echo "  - Which scope: 选择你的账户"
echo "  - Project name: xiaolan (回车确认)"
echo "  - Root directory: ./ (回车)"
echo ""
read -p "  按回车开始部署..."

vercel

# 生产部署
echo ""
read -p "  是否立即发布到生产环境？(Y/n): " PROD
if [ "$PROD" != "n" ] && [ "$PROD" != "N" ]; then
  vercel --prod
  ok "生产部署完成!"
else
  warn "跳过生产部署，之后可运行: vercel --prod"
fi

# ---- 完成 ----
echo ""
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo -e "  ✅ 部署完成！"
echo ""
echo -e "  用户端:    ${BLUE}https://你的项目.vercel.app${NC}"
echo -e "  API:       ${BLUE}https://你的项目.vercel.app/api/health${NC}"
echo -e "  管理后台:  ${BLUE}https://admin-你的项目.vercel.app${NC}"
echo ""
echo -e "  默认管理员: ${YELLOW}admin / admin123${NC}"
echo -e "${GREEN}════════════════════════════════════════${NC}"
