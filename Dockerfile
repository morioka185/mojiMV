# ===========================================
# 本番用 Dockerfile（マルチステージビルド）
# Traefik経由で /mojimv パスで公開
# ===========================================

# ステージ1: ビルド
FROM node:20-alpine AS builder

WORKDIR /app

# 依存関係のインストール
COPY package*.json ./
RUN npm ci

# ソースコードのコピー
COPY . .

# 本番用ビルド（/mojimv パスで公開）
ENV VITE_BASE_URL=/mojimv/
RUN npm run build

# ステージ2: 本番環境（nginx）
FROM nginx:alpine AS production

# nginxの設定をコピー
COPY nginx.conf /etc/nginx/conf.d/default.conf

# ビルド成果物をnginxにコピー
COPY --from=builder /app/dist /usr/share/nginx/html

# ファイルパーミッション修正（nginxユーザーが読めるように）
RUN chmod -R 755 /usr/share/nginx/html && \
    find /usr/share/nginx/html -type f -exec chmod 644 {} \;

# ヘルスチェック用
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1/mojimv/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
