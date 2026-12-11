#!/usr/bin/env bash
set -euo pipefail

echo "============================================================"
echo "  Bikri Bazar - DigitalOcean Ubuntu 24.04 Production Setup"
echo "============================================================"

if [ "$(id -u)" -ne 0 ]; then
  echo "Please run as root (e.g. sudo bash deploy/setup-vps.sh)"
  exit 1
fi

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DOMAIN="${1:-}"
if [ -z "$DOMAIN" ]; then
  read -rp "Enter your domain name (without https://, e.g. myshop.com): " DOMAIN
fi
DOMAIN="$(echo "$DOMAIN" | sed 's~https\?://~~; s~/.*~~; s/^www\.//' | tr '[:upper:]' '[:lower:]')"
if [ -z "$DOMAIN" ]; then
  echo "ERROR: Domain name is required."
  exit 1
fi

read -rsp "Set Admin Dashboard initial password (min 8 chars, leave empty for random): " ADMIN_PASS
echo ""
if [ -z "$ADMIN_PASS" ]; then
  ADMIN_PASS="BB_$(openssl rand -hex 6)"
  echo "Generated Admin Password (SAVE THIS!): $ADMIN_PASS"
fi

DB_NAME="bikri_bazar"
DB_USER="bikri_app"
DB_PASS="$(openssl rand -hex 16)"
AUTH_SECRET="$(openssl rand -hex 32)"

echo "[1/7] Ensuring 2GB swap & installing Node.js 20, MySQL, Nginx, Certbot..."
if ! swapon --show | grep -q '/swapfile'; then
  fallocate -l 2G /swapfile 2>/dev/null || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  if ! grep -q '^/swapfile ' /etc/fstab; then
    echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl gnupg2 ca-certificates lsb-release git ufw mysql-server nginx certbot python3-certbot-nginx

if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d'.' -f1 | tr -d 'v')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi

npm install -g pm2

echo "[2/7] Configuring MySQL database & packet limits..."
systemctl enable --now mysql

cat >/etc/mysql/mysql.conf.d/99-bikribazar.cnf <<'EOF'
[mysqld]
max_allowed_packet = 64M
EOF
systemctl restart mysql

mysql <<EOF
CREATE DATABASE IF NOT EXISTS ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
ALTER USER '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'localhost';
FLUSH PRIVILEGES;
EOF

echo "[3/7] Writing production .env file..."
cd "$APP_DIR"
cat >"$APP_DIR/.env" <<EOF
DATABASE_URL="mysql://${DB_USER}:${DB_PASS}@localhost:3306/${DB_NAME}"
AUTH_SECRET="${AUTH_SECRET}"
NEXT_PUBLIC_APP_URL="https://${DOMAIN}"
ADMIN_DEFAULT_EMAIL="admin@${DOMAIN}"
ADMIN_DEFAULT_PASSWORD="${ADMIN_PASS}"
EOF
chmod 600 "$APP_DIR/.env"

echo "[4/7] Installing dependencies, pushing Prisma schema & building Next.js..."
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run build

echo "[5/7] Starting Next.js app with PM2..."
pm2 delete bikribazar >/dev/null 2>&1 || true
pm2 start npm --name "bikribazar" -- start
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true

echo "[6/7] Configuring Nginx & UFW Firewall..."
sed "s/__DOMAIN__/${DOMAIN}/g" "$APP_DIR/deploy/nginx.conf.template" >/etc/nginx/sites-available/bikribazar
ln -sf /etc/nginx/sites-available/bikribazar /etc/nginx/sites-enabled/bikribazar
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

echo "[7/7] Issuing Free HTTPS SSL certificate via Let's Encrypt..."
if certbot --nginx -d "${DOMAIN}" -d "www.${DOMAIN}" --non-interactive --agree-tos -m "admin@${DOMAIN}" --redirect; then
  echo "HTTPS SSL enabled for https://${DOMAIN} and https://www.${DOMAIN}!"
elif certbot --nginx -d "${DOMAIN}" --non-interactive --agree-tos -m "admin@${DOMAIN}" --redirect; then
  echo "HTTPS SSL enabled for https://${DOMAIN}!"
else
  echo "WARNING: SSL failed (probably DNS A record for ${DOMAIN} has not propagated yet)."
  echo "Once DNS points to this server IP, run:"
  echo "  certbot --nginx -d ${DOMAIN} -d www.${DOMAIN}"
fi

echo ""
echo "============================================================"
echo "  DEPLOYMENT COMPLETE!"
echo "  Storefront : https://${DOMAIN}"
echo "  Admin URL  : https://${DOMAIN}/admin"
echo "  Admin Email: admin@${DOMAIN}"
echo "  Admin Pass : ${ADMIN_PASS}"
echo "  (Please change this password or save it safely!)"
echo "============================================================"
