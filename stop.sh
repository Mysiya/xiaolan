#!/bin/bash
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo -e "\033[0;31m停止小蓝书所有服务...\033[0m"

# 停止端口服务
for port in 5173 5174 8080; do
    pid=$(lsof -ti:$port 2>/dev/null || true)
    if [ -n "$pid" ]; then
        kill "$pid" 2>/dev/null && echo "  停止端口 $port (pid: $pid)"
    fi
done

sleep 1

# 清理 PID 文件
rm -rf "$PROJECT_DIR/.pids"
echo ""
echo -e "\033[0;32m  所有服务已停止\033[0m"
