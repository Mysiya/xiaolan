#!/bin/bash
set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

PID_DIR="$PROJECT_DIR/.pids"
mkdir -p "$PID_DIR"

log_info()  { echo -e "${BLUE}[INFO]${NC}  $1"; }
log_ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }

echo ""
echo -e "${BLUE}╔══════════════════════════════════════╗${NC}"
echo -e "${BLUE}║      小蓝书 · 一键启动              ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════╝${NC}"
echo ""

# ---------- 1. 后端 ----------
start_backend() {
    log_info "检查后端依赖..."
    cd "$PROJECT_DIR/backend"
    if [ ! -d "node_modules" ]; then
        npm install --silent 2>&1 | tail -1
    fi

    if lsof -ti:8080 &>/dev/null; then
        log_warn "端口 8080 已占用，跳过启动"
        return
    fi

    log_info "启动后端服务 (port 8080)..."
    nohup node src/index.js > "$PID_DIR/backend.log" 2>&1 &
    echo $! > "$PID_DIR/backend.pid"

    # 等待就绪（用 node 代替 curl）
    for i in {1..15}; do
        if node -e "require('http').get('http://localhost:8080/api/health',r=>{process.exit(r.statusCode===200?0:1)})" 2>/dev/null; then
            log_ok "后端启动完成"
            return
        fi
        sleep 1
    done
    log_warn "后端可能仍在启动中，请检查 .pids/backend.log"
}

# ---------- 2. 前端 ----------
start_frontend() {
    log_info "安装前端依赖（pnpm workspace）..."
    cd "$PROJECT_DIR/frontend"
    if [ ! -d "node_modules" ]; then
        pnpm install --silent 2>&1 | tail -3
    fi

    # 用户端
    if lsof -ti:5173 &>/dev/null; then
        log_warn "端口 5173 已占用，跳过用户端"
    else
        log_info "启动用户端 (port 5173)..."
        cd "$PROJECT_DIR/frontend/packages/web"
        nohup npx vite --port 5173 > "$PID_DIR/web.log" 2>&1 &
        echo $! > "$PID_DIR/web.pid"
    fi

    # 管理后台
    if lsof -ti:5174 &>/dev/null; then
        log_warn "端口 5174 已占用，跳过管理后台"
    else
        log_info "启动管理后台 (port 5174)..."
        cd "$PROJECT_DIR/frontend/packages/admin"
        nohup npx vite --port 5174 > "$PID_DIR/admin.log" 2>&1 &
        echo $! > "$PID_DIR/admin.pid"
    fi

    log_ok "前端已启动"
}

# ---------- 主流程 ----------
case "${1:-all}" in
    backend)  start_backend ;;
    frontend) start_frontend ;;
    all)
        start_backend
        echo ""
        start_frontend
        ;;
    *) echo "用法: $0 {backend|frontend|all}"; exit 1 ;;
esac

echo ""
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo -e "  启动完成！"
echo ""
echo -e "  用户端:    ${BLUE}http://localhost:5173${NC}"
echo -e "  管理后台:  ${BLUE}http://localhost:5174${NC}  (admin / admin123)"
echo -e "  API:       ${BLUE}http://localhost:8080/api/health${NC}"
echo ""
echo -e "  停止服务:  ${YELLOW}./stop.sh${NC}"
echo -e "  查看日志:  ${YELLOW}tail -f .pids/*.log${NC}"
echo -e "${GREEN}════════════════════════════════════════${NC}"
