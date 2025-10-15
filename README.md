# Kiosk System

A complete digital signage solution consisting of three components: Display Kiosk client, Kiosk Server, and Content Manager web interface.

## Features

- **Multi-Kiosk Support**: One server can manage multiple display kiosks
- **Multiple Content Types**: Images, videos, markdown, webpages
- **Smart Scheduling**: Time-based programming with rotation weights (heavy/normal/light)
- **Flexible Targeting**: Assign content to individual kiosks, groups, or all kiosks
- **Real-time Updates**: WebSocket-based communication for instant content updates
- **Video Controls**: Specify video segments, audio on/off
- **Auto-reconnect**: Display kiosks automatically reconnect if server connection drops

## Architecture

```
┌─────────────────────┐
│  Content Manager    │ (Web UI - React)
│  (Port 3001)        │
└──────────┬──────────┘
           │
           │ HTTP/REST API
           │
┌──────────▼──────────┐
│   Kiosk Server      │ (Node.js + Express + WebSocket)
│   (Port 3000)       │
└──────────┬──────────┘
           │
           │ WebSocket
           │
    ┌──────┴──────┬──────────────┐
    │             │              │
┌───▼───┐    ┌───▼───┐     ┌───▼───┐
│Display│    │Display│     │Display│  (Electron Apps)
│Kiosk 1│    │Kiosk 2│     │Kiosk N│
└───────┘    └───────┘     └───────┘
```

## Prerequisites

- Node.js 18+
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd kiosk
```

2. Install dependencies:
```bash
npm install
```

This will install dependencies for all three packages (server, display-kiosk, content-manager).

## Running the System

### Option 1: Run All Components (Development)

```bash
# Run server and content manager together
npm run dev
```

Then in a separate terminal:
```bash
# Run display kiosk
npm run display
```

### Option 2: Run Components Individually

**Start the Kiosk Server:**
```bash
npm run server
# Server runs on http://localhost:3000
```

**Start the Content Manager:**
```bash
npm run manager
# Content Manager UI runs on http://localhost:3001
```

**Start a Display Kiosk:**
```bash
npm run display
# Opens fullscreen Electron app
```

You can start multiple display kiosks by running `npm run display` multiple times.

## Usage Guide

### 1. Access Content Manager

Open your browser to `http://localhost:3001`

### 2. View Connected Kiosks

- Navigate to the **Kiosks** page
- See all connected display kiosks with their status (online/offline)
- Edit kiosk names and descriptions
- Organize kiosks into groups

### 3. Create Kiosk Groups (Optional)

Groups allow you to target content to multiple kiosks at once:
- Go to **Kiosks** page
- Click "Create Group"
- Assign kiosks to groups by editing individual kiosks

### 4. Upload Content

- Go to **Content** page
- Click "Upload Content"
- Choose content type:
  - **Image**: Upload JPG, PNG, etc.
  - **Video**: Upload MP4, WebM, etc.
  - **Markdown**: Upload .md files
  - **Webpage**: Enter URL
- Set display duration (default: 10 seconds)
- For videos, optionally set:
  - Start/end times (to play only a segment)
  - Audio mute option

### 5. Create Schedules

Schedules assign content to kiosks:
- Go to **Schedules** page
- Click "Create Schedule"
- Select:
  - **Content**: Which content to display
  - **Target**: All kiosks, a group, or single kiosk
  - **Rotation Weight**:
    - Heavy: Shows more frequently (70% of normal duration)
    - Normal: Standard frequency
    - Light: Shows less frequently (150% of normal duration)
  - **Time Range** (optional): Only show during specific hours
  - **Days of Week** (optional): Only show on selected days

### 6. Monitor Dashboard

The Dashboard page shows:
- Total kiosks
- Online kiosks
- Content items
- Active schedules

## Content Rotation Logic

The system rotates content based on:

1. **Rotation Weight**: Heavy rotation content appears more frequently
2. **Display Duration**: Each content item has a duration (default 10s)
3. **Scheduling**: Content only appears during scheduled times/days
4. **Targeting**: Content only appears on targeted kiosks

Example playlist cycle:
- Image A (heavy, 7s) → Video B (normal, 30s) → Image C (light, 15s) → repeat

## Display Kiosk Controls

In development mode, the display kiosk shows:
- **Status Bar**: Connection status and kiosk ID
- **DevTools**: Press Cmd+Q (Mac) or Ctrl+Q (Windows/Linux) to quit

In production (kiosk mode):
- Fullscreen, no frame
- Press Cmd+Q or Ctrl+Q to quit

## Configuration

### Server Configuration

Edit `packages/server/src/index.js`:
- `PORT`: Server port (default: 3000)

### Display Kiosk Configuration

Set environment variables:
```bash
SERVER_URL=ws://localhost:3000/ws npm run display
KIOSK_NAME="Lobby Display" npm run display
```

Or edit `packages/display-kiosk/src/renderer/client.js`:
- `SERVER_URL`: WebSocket server URL
- `KIOSK_NAME`: Display name for this kiosk

### Content Manager Configuration

Edit `packages/content-manager/vite.config.js`:
- `server.port`: Web UI port (default: 3001)
- `server.proxy`: API proxy settings

## Project Structure

```
kiosk/
├── packages/
│   ├── server/                    # Kiosk Server (Node.js)
│   │   ├── src/
│   │   │   ├── index.js          # Main server entry
│   │   │   ├── database.js       # SQLite database setup
│   │   │   ├── websocket.js      # WebSocket handling
│   │   │   ├── scheduler.js      # Content scheduling logic
│   │   │   └── routes/           # REST API routes
│   │   │       ├── content.js
│   │   │       ├── kiosks.js
│   │   │       └── schedules.js
│   │   └── kiosk.db              # SQLite database (created on first run)
│   │
│   ├── display-kiosk/            # Display Kiosk (Electron)
│   │   └── src/
│   │       ├── main.js           # Electron main process
│   │       └── renderer/         # Renderer process
│   │           ├── index.html
│   │           ├── styles.css
│   │           └── client.js     # WebSocket client & content display
│   │
│   └── content-manager/          # Content Manager (React)
│       └── src/
│           ├── App.jsx           # Main React app
│           ├── api.js            # API client
│           └── pages/            # UI pages
│               ├── Dashboard.jsx
│               ├── Kiosks.jsx
│               ├── Content.jsx
│               └── Schedules.jsx
│
├── package.json                  # Root package (workspace config)
├── CLAUDE.md                     # Claude Code guidance
└── README.md                     # This file
```

## Database Schema

The system uses SQLite with the following tables:

- **kiosks**: Connected display kiosks
- **kiosk_groups**: Kiosk groupings
- **content**: Content library (images, videos, etc.)
- **schedules**: Content-to-kiosk assignments with scheduling rules
- **live_data_sources**: Live data sources (future feature)
- **content_live_data**: Link content to live data (future feature)

## API Reference

### REST API (Port 3000)

**Kiosks:**
- `GET /api/kiosks` - List all kiosks
- `GET /api/kiosks/:id` - Get kiosk details
- `PUT /api/kiosks/:id` - Update kiosk
- `DELETE /api/kiosks/:id` - Delete kiosk
- `GET /api/kiosks/groups/all` - List all groups
- `POST /api/kiosks/groups` - Create group

**Content:**
- `GET /api/content` - List all content
- `GET /api/content/:id` - Get content details
- `POST /api/content/upload` - Upload content with file
- `POST /api/content` - Create content (URL-based)
- `PUT /api/content/:id` - Update content
- `DELETE /api/content/:id` - Delete content

**Schedules:**
- `GET /api/schedules` - List all schedules
- `POST /api/schedules` - Create schedule
- `PUT /api/schedules/:id` - Update schedule
- `DELETE /api/schedules/:id` - Delete schedule

### WebSocket API (Port 3000, path /ws)

**Client → Server Messages:**
```javascript
// Register kiosk
{ type: 'register', kioskId: 'optional-id', name: 'Kiosk Name' }

// Heartbeat
{ type: 'heartbeat' }

// Content displayed (analytics)
{ type: 'content_displayed', contentId: 'content-id' }
```

**Server → Client Messages:**
```javascript
// Registration confirmation
{ type: 'registered', kioskId: 'assigned-id' }

// Content update
{ type: 'content_update', content: [...playlist] }

// Heartbeat acknowledgment
{ type: 'heartbeat_ack' }
```

## Development

### Run in Development Mode

```bash
# Server with auto-reload
cd packages/server
npm run dev

# Content Manager with HMR
cd packages/content-manager
npm run dev

# Display Kiosk with DevTools
cd packages/display-kiosk
NODE_ENV=development npm run dev
```

### Build for Production

```bash
# Build all packages
npm run build

# Or build individually
npm run build --workspace=@kiosk/server
npm run build --workspace=@kiosk/content-manager
npm run build --workspace=@kiosk/display-kiosk
```

## Deployment

### Server Deployment

1. Copy `packages/server` to your server
2. Install production dependencies: `npm install --production`
3. Set environment variables:
   ```bash
   PORT=3000
   NODE_ENV=production
   ```
4. Run: `npm start`

### Display Kiosk Deployment (Raspberry Pi)

1. Build the Electron app: `cd packages/display-kiosk && npm run build`
2. Copy the built app to Raspberry Pi
3. Set SERVER_URL environment variable to point to your server
4. Configure to auto-start on boot

### Content Manager Deployment

1. Build: `cd packages/content-manager && npm run build`
2. Serve the `dist` folder with any static file server (nginx, Apache, etc.)
3. Configure reverse proxy to backend API

## Future Enhancements

- Live data integration (temperature, weather, APIs)
- YouTube video integration
- Slide deck support with transitions
- Content analytics and reporting
- Multi-user access with authentication
- Content approval workflow
- Remote screenshot capture from kiosks
- Playlist templates

## Troubleshooting

**Display kiosk shows "Disconnected":**
- Check that the server is running
- Verify SERVER_URL points to correct address
- Check firewall settings

**Content not updating:**
- Verify schedules are active
- Check time range and day restrictions
- Ensure kiosk is in correct group (if using group targeting)

**File upload fails:**
- Check uploads directory exists and is writable
- Verify file size is reasonable
- Check server logs for errors

## License

MIT
