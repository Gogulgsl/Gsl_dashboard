---
title: GSL Dashboard - Azure VM Deployment Guide
---

# GSL Dashboard - Azure VM Deployment Guide

## Overview

This guide covers deploying the GSL Programme Dashboard to an Azure Linux VM. The app runs as a Node.js server serving both the API and the React frontend, with PostgreSQL as the database.

### Architecture

```
Browser --> Nginx (port 80) --> Node.js/Express (port 4000) --> PostgreSQL
                                    |
                                Serves React frontend
                                    +
                                REST API (/api/*)
```

---

## 1. Azure VM Requirements

| Requirement | Minimum |
|------------|---------|
| OS | Ubuntu 22.04 LTS |
| CPU | 2 vCPU |
| RAM | 4 GB |
| Disk | 20 GB SSD |
| Ports Open | 22 (SSH), 80 (HTTP), 443 (HTTPS - for SSL later) |

### Open Ports in Azure

1. Go to Azure Portal > Your VM > Networking
2. Click "Add inbound port rule"
3. Add rules for ports 80 (HTTP) and 443 (HTTPS)
4. Port 22 (SSH) should already be open

---

## 2. SSH Into Your Azure VM

```bash
ssh your-username@your-azure-vm-ip
```

All remaining commands run on the Azure VM.

---

## 3. Install Prerequisites

### Node.js 18+

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node --version    # should show v18.x or higher
```

### PostgreSQL

```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql
sudo systemctl start postgresql
```

### Nginx

```bash
sudo apt install -y nginx
sudo systemctl enable nginx
```

### PM2 (Process Manager)

```bash
sudo npm install -g pm2
```

### Git

```bash
sudo apt install -y git
```

---

## 4. Set Up PostgreSQL Database

### Create the production database and user

```bash
sudo -u postgres psql
```

Inside the PostgreSQL prompt, run:

```sql
CREATE USER gogul WITH PASSWORD 'yp@2026';
CREATE DATABASE yp_gsl_production OWNER gogul;
GRANT ALL PRIVILEGES ON DATABASE yp_gsl_production TO gogul;
\q
```

### Allow password authentication

```bash
sudo bash -c 'echo "host all gogul 127.0.0.1/32 md5" >> /etc/postgresql/*/main/pg_hba.conf'
sudo systemctl restart postgresql
```

### Verify connection

```bash
psql -h 127.0.0.1 -U gogul -d yp_gsl_production -c "SELECT 1;"
```

It should prompt for the password (yp@2026) and return 1.

---

## 5. Get the Application Code

### Option A: Git Clone (recommended)

```bash
cd /home/your-username
git clone <your-repo-url> yp_dashboard
cd yp_dashboard
```

### Option B: SCP from Local Machine

Run this on your **local machine** (not the VM):

```bash
scp -r /home/gogul/yp_dashboard your-username@your-azure-vm-ip:/home/your-username/
```

Then on the VM:

```bash
cd /home/your-username/yp_dashboard
```

---

## 6. Configure Environment

### Create the production .env file

```bash
cp .env.production.example .env
```

### Edit the .env file

```bash
nano .env
```

Set these values:

```
DATABASE_URL=postgresql://gogul:yp@2026@127.0.0.1:5432/yp_gsl_production
PORT=4000
NODE_ENV=production
JWT_SECRET=change-this-to-a-random-string-at-least-32-chars
VITE_API_URL=/api
```

**Important**: Change the JWT_SECRET to a unique random string. You can generate one with:

```bash
openssl rand -hex 32
```

Save and close the file (Ctrl+X, Y, Enter in nano).

---

## 7. Build and Deploy

### Run the deployment script

```bash
bash deploy.sh
```

This script does the following:

1. Installs all npm dependencies
2. Builds the React frontend (client/dist/)
3. Compiles the TypeScript server (server/dist/)
4. Runs database migrations (creates all 11 tables)
5. Runs database seeds (loads all data from Excel files)

### Expected output

```
=== GSL Dashboard Deployment ===
[1/5] Installing dependencies...
[2/5] Building frontend...
[3/5] Building backend...
[4/5] Running database migrations...
Batch 1 run: 1 migrations
Batch 2 run: 1 migrations
Batch 3 run: 1 migrations
[5/5] Running database seeds...
[backfill 2025-26] documentation_items: 24 updated, 0 unmatched
[stem] Final: 26 YP schools, 116 STEM schools
[auth] admin user created
=== Build complete ===
```

---

## 8. Start the Application with PM2

### Start the app

```bash
pm2 start ecosystem.config.cjs
```

### Verify it is running

```bash
pm2 status
```

You should see:

```
| Name           | Status | CPU | Memory |
|----------------|--------|-----|--------|
| gsl-dashboard  | online | 0%  | ~80MB  |
```

### Test the API

```bash
curl http://localhost:4000/api/health
```

Should return: `{"status":"ok"}`

### Set up auto-start on reboot

```bash
pm2 save
pm2 startup
```

Follow the command it prints (copy and run it with sudo).

---

## 9. Configure Nginx (Reverse Proxy)

### Create the Nginx config

```bash
sudo cp nginx.conf.example /etc/nginx/sites-available/gsl-dashboard
```

### Edit the config

```bash
sudo nano /etc/nginx/sites-available/gsl-dashboard
```

Change `server_name` to your domain or VM's public IP:

```nginx
server {
    listen 80;
    server_name your-domain.com;   # or your VM's public IP

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Enable the config

```bash
sudo ln -sf /etc/nginx/sites-available/gsl-dashboard /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
```

### Test and restart Nginx

```bash
sudo nginx -t
sudo systemctl restart nginx
```

---

## 10. Verify Deployment

Open your browser and go to:

```
http://your-azure-vm-ip
```

You should see the GSL Dashboard login page.

### Login credentials

- **Username**: admin
- **Password**: gsl@2025

---

## 11. SSL with Let's Encrypt (Optional - Do After Deployment)

**Prerequisite**: A domain name pointing to your VM's public IP.

### Install Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
```

### Get SSL certificate

```bash
sudo certbot --nginx -d your-domain.com
```

Follow the prompts. Certbot will:

1. Obtain a free SSL certificate
2. Auto-configure Nginx for HTTPS
3. Set up automatic renewal

### Verify auto-renewal

```bash
sudo certbot renew --dry-run
```

Your site will now be accessible at `https://your-domain.com`.

---

## Common Operations

### View application logs

```bash
pm2 logs gsl-dashboard
```

### Restart the application

```bash
pm2 restart gsl-dashboard
```

### Stop the application

```bash
pm2 stop gsl-dashboard
```

### Update the application (after code changes)

```bash
cd /home/your-username/yp_dashboard
git pull                    # if using git
bash deploy.sh              # rebuild everything
pm2 restart gsl-dashboard   # restart with new code
```

### Re-seed the database (reload all data)

```bash
npm run db:seed
pm2 restart gsl-dashboard
```

### Backup the database

```bash
pg_dump -h 127.0.0.1 -U gogul yp_gsl_production > backup_$(date +%Y%m%d).sql
```

### Restore from backup

```bash
psql -h 127.0.0.1 -U gogul yp_gsl_production < backup_20260528.sql
```

---

## Troubleshooting

### App not starting?

```bash
pm2 logs gsl-dashboard --lines 50
```

### Database connection error?

```bash
psql -h 127.0.0.1 -U gogul -d yp_gsl_production -c "SELECT 1;"
```

Check that .env has the correct DATABASE_URL.

### Nginx 502 Bad Gateway?

The Node.js app is not running. Check:

```bash
pm2 status
pm2 restart gsl-dashboard
```

### Port 80 not accessible?

Check Azure NSG rules:

1. Azure Portal > Your VM > Networking
2. Ensure port 80 inbound rule exists and is set to Allow

### Need to change admin password?

```bash
cd /home/your-username/yp_dashboard
node -e "
const bcrypt = require('bcryptjs');
const knex = require('./server/dist/db/knex.js').default;
bcrypt.hash('new-password-here', 10).then(hash => {
  knex('users').where({username:'admin'}).update({password_hash: hash})
  .then(() => { console.log('Password updated'); process.exit(0); });
});
"
```

---

## Quick Reference

| Item | Value |
|------|-------|
| App URL | http://your-vm-ip (or https://your-domain.com) |
| App Port | 4000 (behind Nginx on port 80) |
| Database | yp_gsl_production on PostgreSQL |
| DB User | gogul |
| DB Password | yp@2026 |
| Admin Login | admin / gsl@2025 |
| Process Manager | PM2 |
| Logs | pm2 logs gsl-dashboard |
| Config File | /home/your-username/yp_dashboard/.env |

---

*Document generated on 2026-05-28*
*GSL Programme Dashboard - GetSetLearn*
