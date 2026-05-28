#!/bin/bash
set -e

echo "=== GSL Dashboard Deployment ==="

# 1. Install dependencies
echo "[1/5] Installing dependencies..."
npm install --production=false

# 2. Build frontend
echo "[2/5] Building frontend..."
npm run build -w client

# 3. Build backend
echo "[3/5] Building backend..."
npm run build -w server

# 4. Run migrations
echo "[4/5] Running database migrations..."
npm run db:migrate

# 5. Run seeds (idempotent)
echo "[5/5] Running database seeds..."
npm run db:seed

echo ""
echo "=== Build complete ==="
echo ""
echo "To start with PM2:"
echo "  pm2 start ecosystem.config.cjs"
echo "  pm2 save"
echo ""
echo "To start without PM2:"
echo "  NODE_ENV=production node server/dist/index.js"
echo ""
echo "App will be available on port ${PORT:-4000}"
