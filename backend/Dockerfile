# ---- 小蓝书后端 Dockerfile ----
FROM node:20-alpine

WORKDIR /app

# 安装依赖
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# 复制源码
COPY src/ ./src/

# 创建数据/上传目录
RUN mkdir -p /app/uploads /app/data

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD node -e "require('http').get('http://localhost:8080/api/health',r=>{process.exit(r.statusCode===200?0:1)})"

CMD ["node", "src/index.js"]
