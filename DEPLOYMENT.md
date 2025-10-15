# Kiosk System - Deployment Guide

This guide covers deploying the Kiosk System to production environments.

## Table of Contents

1. [Overview](#overview)
2. [Server Deployment](#server-deployment)
3. [Content Manager Deployment](#content-manager-deployment)
4. [Display Kiosk Deployment](#display-kiosk-deployment)
5. [Security Considerations](#security-considerations)
6. [Monitoring and Maintenance](#monitoring-and-maintenance)
7. [Backup and Recovery](#backup-and-recovery)
8. [Scaling](#scaling)

## Overview

The Kiosk System consists of three deployable components:

1. **Kiosk Server**: Backend server (Node.js) - Deploy to cloud VPS or on-premise server
2. **Content Manager**: Web UI (React static files) - Deploy to CDN or web server
3. **Display Kiosk**: Electron app - Deploy to Raspberry Pi or desktop computers

## Server Deployment

### Option 1: Cloud VPS (DigitalOcean, AWS EC2, Linode)

#### Prerequisites

- Ubuntu 22.04 LTS (or similar)
- 1GB RAM minimum (2GB recommended)
- 20GB disk space
- Node.js 18+

#### Step 1: Set Up Server

```bash
# SSH into your server
ssh user@your-server.com

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version
npm --version

# Install PM2 (process manager)
sudo npm install -g pm2
```

#### Step 2: Deploy Application

```bash
# Create application directory
sudo mkdir -p /opt/kiosk-server
sudo chown $USER:$USER /opt/kiosk-server

# Clone repository or copy files
cd /opt/kiosk-server
# (Copy packages/server/* to this directory)

# Install dependencies
npm install --production

# Create uploads directory
mkdir -p uploads

# Set permissions
chmod 755 uploads
```

#### Step 3: Configure Environment

```bash
# Create .env file
cat > .env << EOF
PORT=3000
NODE_ENV=production
EOF
```

#### Step 4: Start with PM2

```bash
# Start server with PM2
pm2 start src/index.js --name kiosk-server

# Save PM2 config
pm2 save

# Set up PM2 to start on boot
pm2 startup
# Follow the command output
```

#### Step 5: Configure Firewall

```bash
# Allow port 3000
sudo ufw allow 3000/tcp
sudo ufw enable
```

#### Step 6: Set Up Nginx Reverse Proxy (Optional but Recommended)

```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/kiosk
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Static file uploads
    location /uploads {
        alias /opt/kiosk-server/uploads;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API endpoints
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # WebSocket endpoint
    location /ws {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 86400;
    }
}
```

Enable the site:

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/kiosk /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

#### Step 7: Set Up SSL with Let's Encrypt (Recommended)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d your-domain.com

# Certbot will automatically configure Nginx for HTTPS
# Certificates auto-renew via cron job
```

### Option 2: Docker Deployment

#### Create Dockerfile

Create `packages/server/Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy application files
COPY src ./src

# Create uploads directory
RUN mkdir -p uploads

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "src/index.js"]
```

#### Create docker-compose.yml

In project root:

```yaml
version: '3.8'

services:
  kiosk-server:
    build:
      context: ./packages/server
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    volumes:
      - ./data/uploads:/app/uploads
      - ./data/kiosk.db:/app/kiosk.db
    environment:
      - NODE_ENV=production
      - PORT=3000
    restart: unless-stopped
```

#### Deploy with Docker

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f kiosk-server

# Stop
docker-compose down
```

## Content Manager Deployment

The Content Manager is a static React application. Deploy the built files to any web server or CDN.

### Build for Production

```bash
cd packages/content-manager
npm run build
# Output: dist/
```

### Option 1: Nginx Static Hosting

```bash
# Copy built files to web server
sudo cp -r dist/* /var/www/html/kiosk-manager/

# Nginx configuration
sudo nano /etc/nginx/sites-available/kiosk-manager
```

Add configuration:

```nginx
server {
    listen 80;
    server_name manager.your-domain.com;

    root /var/www/html/kiosk-manager;
    index index.html;

    # React Router support (SPA)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to backend
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable and restart:

```bash
sudo ln -s /etc/nginx/sites-available/kiosk-manager /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Option 2: Vercel/Netlify Deployment

#### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd packages/content-manager
vercel --prod
```

Create `vercel.json`:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

#### Netlify

Create `packages/content-manager/netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

Deploy via Netlify CLI or Git integration.

### Option 3: AWS S3 + CloudFront

```bash
# Build
cd packages/content-manager
npm run build

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name/

# Configure CloudFront distribution
# Point to S3 bucket
# Set default root object: index.html
# Set error pages: 404 -> /index.html (for SPA routing)
```

## Display Kiosk Deployment

### Option 1: Raspberry Pi

#### Step 1: Prepare SD Card

```bash
# Download Raspberry Pi OS Lite
# Flash to SD card using Raspberry Pi Imager

# Boot Pi and SSH in
ssh pi@raspberrypi.local
```

#### Step 2: Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install X server (for GUI)
sudo apt install -y xorg openbox

# Install dependencies for Electron
sudo apt install -y \
  libgtk-3-0 \
  libnotify4 \
  libnss3 \
  libxss1 \
  libxtst6 \
  xdg-utils \
  libatspi2.0-0 \
  libdrm2 \
  libgbm1 \
  libasound2
```

#### Step 3: Deploy Application

```bash
# Create application directory
mkdir -p ~/kiosk-display

# Copy files or clone repository
cd ~/kiosk-display
# (Copy packages/display-kiosk/* to this directory)

# Install dependencies
npm install --production

# Configure server URL
cat > config.json << EOF
{
  "serverUrl": "ws://your-server.com/ws",
  "kioskName": "Lobby Display"
}
EOF
```

#### Step 4: Auto-Start on Boot

Create autostart script:

```bash
# Create openbox autostart directory
mkdir -p ~/.config/openbox

# Create autostart script
cat > ~/.config/openbox/autostart << EOF
#!/bin/bash

# Disable screen blanking
xset s off
xset -dpms
xset s noblank

# Hide mouse cursor after 5 seconds of inactivity
unclutter -idle 5 &

# Start kiosk application
cd ~/kiosk-display
npm start
EOF

# Make executable
chmod +x ~/.config/openbox/autostart
```

Configure auto-login:

```bash
# Edit getty service
sudo systemctl edit getty@tty1
```

Add:

```ini
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin pi --noclear %I $TERM
```

Configure auto-start X:

```bash
# Add to .bash_profile
cat >> ~/.bash_profile << EOF

# Start X on login
if [ -z "\$DISPLAY" ] && [ "\$(tty)" = "/dev/tty1" ]; then
    startx
fi
EOF
```

#### Step 5: Optimize for Kiosk Use

```bash
# Disable unnecessary services
sudo systemctl disable bluetooth
sudo systemctl disable wifi-country
sudo systemctl disable ModemManager

# Configure network (if using WiFi)
sudo raspi-config
# Network Options > Wi-Fi
```

### Option 2: Desktop/Laptop Computer

#### Windows

1. Build the application:
   ```bash
   cd packages/display-kiosk
   npm run build
   ```

2. Install the built executable (`.exe` file)

3. Configure to start on boot:
   - Press `Win + R`
   - Type `shell:startup`
   - Create shortcut to the application

4. Configure server URL via environment variable or config file

#### macOS

1. Build the application:
   ```bash
   cd packages/display-kiosk
   npm run build
   ```

2. Install the built `.app` file

3. Add to Login Items:
   - System Preferences > Users & Groups
   - Login Items > Add application

4. Configure server URL

#### Linux

1. Build as AppImage or DEB package

2. Create systemd service:
   ```bash
   sudo nano /etc/systemd/system/kiosk-display.service
   ```

   ```ini
   [Unit]
   Description=Kiosk Display
   After=graphical.target

   [Service]
   Type=simple
   User=kiosk
   Environment="DISPLAY=:0"
   ExecStart=/opt/kiosk-display/kiosk-display
   Restart=always

   [Install]
   WantedBy=graphical.target
   ```

3. Enable service:
   ```bash
   sudo systemctl enable kiosk-display
   sudo systemctl start kiosk-display
   ```

## Security Considerations

### Server Security

1. **Use HTTPS/WSS**:
   - Use Let's Encrypt for free SSL certificates
   - Configure WebSocket to use WSS (secure WebSocket)

2. **Firewall**:
   ```bash
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw allow ssh
   sudo ufw enable
   ```

3. **Rate Limiting** (add to Nginx):
   ```nginx
   limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

   location /api {
       limit_req zone=api burst=20;
       # ... proxy settings
   }
   ```

4. **Environment Variables**:
   - Never commit secrets to Git
   - Use `.env` files or environment variables
   - Use different credentials for production

5. **Database**:
   - Consider migrating to PostgreSQL for production
   - Regular backups
   - Restrict database access

### Display Kiosk Security

1. **Lock Down System**:
   - Disable unused services
   - Use read-only filesystem (Raspberry Pi)
   - Disable USB ports if not needed

2. **Network**:
   - Use VLAN for kiosk network
   - Whitelist only necessary outbound connections
   - VPN for remote management

3. **Physical Security**:
   - Lock device in cabinet
   - Disable keyboard/mouse
   - Secure power supply

## Monitoring and Maintenance

### Server Monitoring

#### PM2 Monitoring

```bash
# View status
pm2 status

# View logs
pm2 logs kiosk-server

# Monitor resources
pm2 monit
```

#### Set Up Logging

Install Winston logger:

```bash
npm install winston
```

Configure in `src/index.js`:

```javascript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

#### Health Checks

Add health endpoint (already exists):

```javascript
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});
```

Monitor with UptimeRobot, Pingdom, or custom script:

```bash
#!/bin/bash
curl -f http://your-server.com/api/health || \
  echo "Server health check failed!" | mail -s "Alert" admin@example.com
```

### Display Kiosk Monitoring

1. **Remote Monitoring**:
   - Kiosks report status via heartbeat
   - Monitor in Content Manager dashboard

2. **Screenshots**:
   - Implement screenshot capture via WebSocket command
   - View what's currently displayed remotely

3. **Logs**:
   - Collect logs from display kiosks
   - Send to centralized logging system

## Backup and Recovery

### Server Backup

#### Database Backup

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backups/kiosk"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
cp /opt/kiosk-server/kiosk.db $BACKUP_DIR/kiosk_$DATE.db

# Backup uploads
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /opt/kiosk-server/uploads

# Delete backups older than 30 days
find $BACKUP_DIR -type f -mtime +30 -delete
```

Schedule with cron:

```bash
# Run daily at 2 AM
crontab -e

0 2 * * * /opt/kiosk-server/backup.sh
```

#### Restore from Backup

```bash
# Stop server
pm2 stop kiosk-server

# Restore database
cp /backups/kiosk/kiosk_20241011_020000.db /opt/kiosk-server/kiosk.db

# Restore uploads
tar -xzf /backups/kiosk/uploads_20241011_020000.tar.gz -C /

# Start server
pm2 start kiosk-server
```

## Scaling

### Horizontal Scaling (Multiple Servers)

#### Option 1: Load Balancer + Shared Database

```
┌──────────────┐
│ Load Balancer│
│   (Nginx)    │
└──────┬───────┘
       │
   ┌───┴────┬──────────┐
   │        │          │
┌──▼───┐ ┌──▼───┐ ┌───▼───┐
│Server│ │Server│ │Server │
│  1   │ │  2   │ │   3   │
└──┬───┘ └──┬───┘ └───┬───┘
   │        │          │
   └────────┴──────────┘
           │
    ┌──────▼──────┐
    │ PostgreSQL  │
    │   Cluster   │
    └─────────────┘
```

1. Migrate to PostgreSQL (shared database)
2. Set up Redis for session storage
3. Use Nginx for load balancing
4. Share uploads via NFS or S3

#### Option 2: Geographic Distribution

Deploy server instances in multiple regions:
- North America
- Europe
- Asia

Use GeoDNS to route kiosks to nearest server.

### Database Scaling

#### Migrate to PostgreSQL

1. Export SQLite data
2. Set up PostgreSQL
3. Import data
4. Update connection strings
5. Test thoroughly

#### Add Read Replicas

For read-heavy workloads, add PostgreSQL read replicas.

## Troubleshooting

### Common Issues

**Issue**: Kiosks can't connect to server

- Check firewall rules
- Verify server is running
- Check WebSocket endpoint
- Verify DNS resolution

**Issue**: High server load

- Check number of active connections
- Monitor CPU/memory usage
- Consider scaling horizontally
- Optimize database queries

**Issue**: Content not updating

- Check WebSocket connections
- Verify schedules are active
- Check kiosk groups/targeting
- Review server logs

**Issue**: Display kiosk crashes

- Check system resources (RAM, disk)
- Review electron logs
- Update Electron version
- Check for memory leaks

## Support

For additional help:

- Review [README.md](./README.md)
- Check [DEVELOPMENT.md](./DEVELOPMENT.md)
- Open an issue on GitHub
- Contact system administrator

---

**Security First**: Always use HTTPS in production, keep dependencies updated, and follow security best practices.
