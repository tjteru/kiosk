# 🚀 Kiosk System - START HERE

Welcome to the Kiosk System! This document will guide you to the right place based on what you want to do.

## What is This?

The Kiosk System is a complete digital signage solution that lets you display images, videos, webpages, and text on one or more screens. It's perfect for lobbies, conference rooms, retail displays, information boards, and more.

**Current Status**: ✅ MVP Complete and Ready to Use

## I Want To...

### 🎯 Get Started Quickly (5 minutes)

**→ Read [QUICKSTART.md](./QUICKSTART.md)**

This guide will get you running in 5 minutes with a working system.

Perfect for:
- First-time users
- Quick demonstrations
- Proof of concept
- Learning the system

---

### 📖 Understand the System

**→ Read [README.md](./README.md)**

Complete documentation covering:
- Architecture overview
- All features
- Configuration options
- API reference
- Troubleshooting

Perfect for:
- Understanding how it works
- Learning all features
- Configuration details
- API integration

---

### 💻 Develop and Contribute

**→ Read [DEVELOPMENT.md](./DEVELOPMENT.md)**

Developer guide covering:
- Code structure
- Development workflow
- Database schema
- API details
- How to add features

Perfect for:
- Developers
- Contributors
- Custom modifications
- Understanding the codebase

---

### 🚢 Deploy to Production

**→ Read [DEPLOYMENT.md](./DEPLOYMENT.md)**

Deployment guide covering:
- Server deployment (Cloud, Docker, VPS)
- Content Manager deployment
- Display Kiosk deployment (Raspberry Pi, Desktop)
- Security considerations
- Monitoring and backups

Perfect for:
- Production deployment
- System administrators
- DevOps engineers
- Scaling the system

---

### 📋 See What's Built

**→ Read [BUILD_STATUS.md](./BUILD_STATUS.md)**

Current status report covering:
- What's been implemented
- What's working
- Technology choices
- Next steps

Perfect for:
- Project managers
- Stakeholders
- Understanding completion status
- Planning next steps

---

### 📝 Review the Specification

**→ Read [kiosk.md](./kiosk.md)**

Complete system specification (15 sections):
- System architecture
- Component specifications
- Data models
- Technical requirements
- Future enhancements

Perfect for:
- Technical architects
- Deep understanding
- Planning features
- System design

---

### 📅 See the Roadmap

**→ Read [todo.md](./todo.md)**

Detailed execution strategy:
- Implementation phases
- Task checklists
- Technology stack
- Timeline estimates

Perfect for:
- Project planning
- Understanding priorities
- Feature roadmap
- Development timeline

---

## Quick Links

| Document | Purpose | Audience |
|----------|---------|----------|
| [QUICKSTART.md](./QUICKSTART.md) | Get running in 5 minutes | Everyone |
| [README.md](./README.md) | Complete documentation | Users, Admins |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Developer guide | Developers |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Production deployment | DevOps, Admins |
| [BUILD_STATUS.md](./BUILD_STATUS.md) | Current build status | Stakeholders |
| [kiosk.md](./kiosk.md) | Full specification | Architects |
| [todo.md](./todo.md) | Implementation roadmap | PMs, Developers |
| [CLAUDE.md](./CLAUDE.md) | AI assistant guidance | AI Assistants |

---

## Quick Start Commands

Already familiar with the system? Here are the commands you need:

```bash
# Install everything
npm install

# Start server (Terminal 1)
npm run server

# Start content manager (Terminal 2)
npm run manager

# Start display kiosk (Terminal 3)
npm run display
```

Then open your browser to **http://localhost:5173**

---

## System Overview

```
┌──────────────────────┐
│  Content Manager     │  ← Upload content, create schedules
│  (Web Browser)       │     http://localhost:5173
└──────────┬───────────┘
           │
           │ REST API
           │
┌──────────▼───────────┐
│   Kiosk Server       │  ← Manages everything
│   (Node.js)          │     Port 3000
└──────────┬───────────┘
           │
           │ WebSocket
           │
    ┌──────┴──────┬──────────────┐
    │             │              │
┌───▼────┐   ┌───▼────┐    ┌───▼────┐
│Display │   │Display │    │Display │  ← Shows content
│Kiosk 1 │   │Kiosk 2 │    │Kiosk N │     Electron apps
└────────┘   └────────┘    └────────┘
```

## Key Features

- ✅ **Multi-Kiosk**: One server, many displays
- ✅ **Multiple Content Types**: Images, videos, webpages, markdown
- ✅ **Smart Scheduling**: Time-based, rotation weights
- ✅ **Groups**: Target content to specific kiosks
- ✅ **Real-Time**: Instant updates via WebSocket
- ✅ **Auto-Reconnect**: Resilient to network issues
- ✅ **Video Control**: Segments, audio on/off
- ✅ **Cross-Platform**: Works on Raspberry Pi, Windows, Mac, Linux

## Project Structure

```
kiosk/
├── packages/
│   ├── server/            # Backend (Node.js + Express + SQLite)
│   ├── display-kiosk/     # Client (Electron)
│   ├── content-manager/   # Web UI (React + Vite)
│   └── shared/            # TypeScript types
│
├── START_HERE.md          # This file - your starting point
├── QUICKSTART.md          # 5-minute getting started guide
├── README.md              # Complete documentation
├── DEVELOPMENT.md         # Developer guide
├── DEPLOYMENT.md          # Production deployment guide
├── BUILD_STATUS.md        # Current status report
├── kiosk.md               # Full system specification
├── todo.md                # Implementation roadmap
└── CLAUDE.md              # AI assistant guidance
```

## Common Questions

### How do I get started?

Follow the [QUICKSTART.md](./QUICKSTART.md) guide. You'll be running in 5 minutes.

### Is this ready for production?

The MVP is complete and functional. See [BUILD_STATUS.md](./BUILD_STATUS.md) for details. For production deployment, read [DEPLOYMENT.md](./DEPLOYMENT.md).

### Can I run multiple displays?

Yes! Run `npm run display` multiple times to start multiple kiosk windows. They all connect to the same server.

### What content types are supported?

- Images (JPG, PNG, GIF, SVG, WebP)
- Videos (MP4, WebM, OGG)
- Webpages (any URL)
- Markdown text

### How do I target content to specific displays?

1. Create kiosk groups
2. Assign kiosks to groups
3. When creating a schedule, select which group or kiosk to target

### Can I schedule content for specific times?

Yes! When creating a schedule, you can specify:
- Time ranges (e.g., 9 AM - 5 PM)
- Days of week (e.g., Monday-Friday)
- Start and end dates

### How do I deploy this?

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment instructions for all components.

### Where can I learn more?

Start with [QUICKSTART.md](./QUICKSTART.md), then read [README.md](./README.md) for complete documentation.

---

## Need Help?

1. **Getting Started**: [QUICKSTART.md](./QUICKSTART.md)
2. **Documentation**: [README.md](./README.md)
3. **Development**: [DEVELOPMENT.md](./DEVELOPMENT.md)
4. **Deployment**: [DEPLOYMENT.md](./DEPLOYMENT.md)
5. **Troubleshooting**: See README.md troubleshooting section

---

## Technology Stack

- **Backend**: Node.js + Express + SQLite + WebSocket
- **Display Client**: Electron + Chromium
- **Web UI**: React + Vite
- **Types**: TypeScript

---

## License

MIT

---

**Ready to get started? → Go to [QUICKSTART.md](./QUICKSTART.md)**
