# Kiosk System - Development Guide

This guide is for developers who want to understand the codebase and contribute to the project.

## Project Overview

The Kiosk System is a monorepo containing three main packages:

1. **Server** (`packages/server`): Node.js backend with Express, WebSockets, and SQLite
2. **Display Kiosk** (`packages/display-kiosk`): Electron application for displaying content
3. **Content Manager** (`packages/content-manager`): React web application for managing content
4. **Shared** (`packages/shared`): TypeScript types shared across packages

## Technology Stack

### Server
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: SQLite (via sql.js)
- **WebSocket**: ws library
- **File Upload**: multer
- **Language**: JavaScript (ES Modules)

### Display Kiosk
- **Framework**: Electron
- **Rendering**: Chromium
- **Markdown**: marked.js
- **WebSocket**: ws library
- **Language**: JavaScript

### Content Manager
- **Framework**: React 18
- **Build Tool**: Vite
- **Router**: react-router-dom
- **HTTP Client**: axios
- **Language**: JavaScript + JSX

### Shared
- **Language**: TypeScript
- **Build**: tsc (TypeScript compiler)
- **Purpose**: Type definitions for API contracts and data models

## Architecture

### Communication Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     Content Manager (React)                  │
│  - Upload content                                            │
│  - Create schedules                                          │
│  - Manage kiosks and groups                                  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTP REST API
                         │ (GET, POST, PUT, DELETE)
                         │
┌────────────────────────▼────────────────────────────────────┐
│                   Kiosk Server (Node.js)                     │
│  - Express REST API                                          │
│  - WebSocket server for real-time updates                   │
│  - SQLite database for persistence                           │
│  - File storage for uploaded content                         │
│  - Scheduling engine                                         │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ WebSocket (bidirectional)
                         │ - Register, heartbeat, content updates
                         │
         ┌───────────────┼───────────────┬─────────────────────┐
         │               │               │                     │
┌────────▼────────┐ ┌───▼────────┐ ┌───▼────────┐      ┌────▼─────┐
│ Display Kiosk 1 │ │ Kiosk 2    │ │ Kiosk 3    │ ...  │ Kiosk N  │
│  - Electron App │ │            │ │            │      │          │
│  - WebSocket    │ │            │ │            │      │          │
│  - Content      │ │            │ │            │      │          │
│    Renderer     │ │            │ │            │      │          │
└─────────────────┘ └────────────┘ └────────────┘      └──────────┘
```

### Data Models

Key entities in the system:

#### Content
```javascript
{
  id: "uuid",
  type: "image|video|webpage|markdown",
  title: "Content Title",
  file_path: "/uploads/file.jpg",  // For uploaded files
  url: "https://...",              // For external content
  metadata: {                      // JSON string in DB
    duration: 10,
    muted: false,
    startTime: 0,
    endTime: 30
  },
  created_at: timestamp
}
```

#### Kiosk
```javascript
{
  id: "uuid",
  name: "Lobby Display",
  description: "Main lobby entrance",
  group_id: "group-uuid",
  status: "online|offline",
  last_seen: timestamp,
  created_at: timestamp
}
```

#### Schedule
```javascript
{
  id: "uuid",
  content_id: "content-uuid",
  target_type: "all|group|kiosk",
  target_id: "target-uuid",          // null for 'all'
  rotation_weight: "heavy|normal|light",
  start_time: "09:00",               // Optional: HH:MM
  end_time: "17:00",                 // Optional: HH:MM
  days_of_week: "1,2,3,4,5",        // Optional: CSV of days (1=Mon)
  active: 1,
  created_at: timestamp
}
```

## Development Workflow

### Initial Setup

```bash
# Clone repository
git clone <repo-url>
cd kiosk

# Install dependencies for all packages
npm install

# Build shared types
npm run build --workspace=@kiosk/shared
```

### Running in Development Mode

**Option 1: Run all at once (recommended for development)**

```bash
# Terminal 1: Start server and content manager
npm run dev

# Terminal 2: Start display kiosk
npm run display
```

**Option 2: Run individually with hot reload**

```bash
# Terminal 1: Server with nodemon (auto-restart on changes)
cd packages/server
npm run dev

# Terminal 2: Content Manager with Vite HMR
cd packages/content-manager
npm run dev

# Terminal 3: Display Kiosk with DevTools
cd packages/display-kiosk
NODE_ENV=development npm run dev
```

### Making Changes

#### Server Changes

Files in `packages/server/src/` will auto-restart when modified (if using nodemon).

Key files:
- `index.js`: Main server entry, Express setup, WebSocket initialization
- `database.js`: SQLite database wrapper and schema
- `routes/`: REST API endpoint handlers
- `websocket.js`: WebSocket message handling
- `scheduler.js`: Content scheduling and rotation logic

#### Display Kiosk Changes

Files in `packages/display-kiosk/src/` require app restart.

Key files:
- `main.js`: Electron main process (window creation, app lifecycle)
- `renderer/index.html`: HTML structure
- `renderer/client.js`: WebSocket client, content rendering logic
- `renderer/styles.css`: Display styles

To see console output: `NODE_ENV=development npm run display` (opens DevTools)

#### Content Manager Changes

Files in `packages/content-manager/src/` hot-reload automatically (Vite HMR).

Key files:
- `main.jsx`: React entry point
- `App.jsx`: Main React component, routing
- `api.js`: API client functions (axios)
- `pages/`: React page components (Dashboard, Content, Kiosks, Schedules)

#### Shared Types Changes

Files in `packages/shared/src/`:

```bash
# Build types
npm run build --workspace=@kiosk/shared

# Or watch mode
cd packages/shared
npm run dev
```

## Database Schema

Located in `packages/server/src/database.js`.

### Tables

**kiosks**
- `id TEXT PRIMARY KEY`
- `name TEXT NOT NULL`
- `description TEXT`
- `group_id TEXT` (FK to kiosk_groups)
- `last_seen INTEGER` (Unix timestamp)
- `status TEXT DEFAULT 'offline'`
- `created_at INTEGER`

**kiosk_groups**
- `id TEXT PRIMARY KEY`
- `name TEXT NOT NULL`
- `description TEXT`
- `created_at INTEGER`

**content**
- `id TEXT PRIMARY KEY`
- `type TEXT NOT NULL` (image, video, webpage, markdown)
- `title TEXT NOT NULL`
- `file_path TEXT` (for uploaded files)
- `url TEXT` (for external content)
- `metadata TEXT` (JSON string)
- `created_at INTEGER`

**schedules**
- `id TEXT PRIMARY KEY`
- `content_id TEXT NOT NULL` (FK to content)
- `target_type TEXT NOT NULL` (all, group, kiosk)
- `target_id TEXT NOT NULL` (group or kiosk ID)
- `rotation_weight TEXT DEFAULT 'normal'`
- `start_time TEXT` (HH:MM)
- `end_time TEXT` (HH:MM)
- `days_of_week TEXT` (CSV: "1,2,3,4,5")
- `active INTEGER DEFAULT 1`
- `created_at INTEGER`

**live_data_sources** (for future feature)
**content_live_data** (for future feature)

### Database Location

The SQLite database file is created at `packages/server/kiosk.db` on first run.

To reset the database: `rm packages/server/kiosk.db` and restart the server.

## API Endpoints

### REST API (Express)

All endpoints are prefixed with `/api`.

#### Content Endpoints

```
GET    /api/content              - List all content
GET    /api/content/:id          - Get content by ID
POST   /api/content/upload       - Upload content with file (multipart)
POST   /api/content              - Create content (URL-based)
PUT    /api/content/:id          - Update content
DELETE /api/content/:id          - Delete content
```

#### Kiosk Endpoints

```
GET    /api/kiosks               - List all kiosks
GET    /api/kiosks/:id           - Get kiosk by ID
PUT    /api/kiosks/:id           - Update kiosk
DELETE /api/kiosks/:id           - Delete kiosk
GET    /api/kiosks/groups/all    - List all groups
POST   /api/kiosks/groups        - Create group
```

#### Schedule Endpoints

```
GET    /api/schedules            - List all schedules
POST   /api/schedules            - Create schedule
PUT    /api/schedules/:id        - Update schedule
DELETE /api/schedules/:id        - Delete schedule
```

### WebSocket API

WebSocket endpoint: `ws://localhost:3000/ws`

#### Client → Server Messages

```javascript
// Register kiosk (sent on connection)
{
  type: 'register',
  kioskId: 'optional-existing-id',  // null for new kiosk
  name: 'Kiosk Display Name'
}

// Heartbeat (sent every 10 seconds)
{
  type: 'heartbeat'
}

// Content displayed (analytics)
{
  type: 'content_displayed',
  contentId: 'content-uuid'
}
```

#### Server → Client Messages

```javascript
// Registration confirmation
{
  type: 'registered',
  kioskId: 'assigned-uuid'
}

// Content update (playlist)
{
  type: 'content_update',
  content: [
    {
      id: 'content-uuid',
      type: 'image',
      title: 'Content Title',
      file_path: '/uploads/image.jpg',
      duration: 10,
      rotation: 'normal'
    },
    // ... more content items
  ]
}

// Heartbeat acknowledgment
{
  type: 'heartbeat_ack'
}
```

## Content Scheduling Logic

Implemented in `packages/server/src/scheduler.js` and `packages/server/src/websocket.js`.

### Playlist Generation

When a kiosk connects or schedules change:

1. **Fetch all active schedules** from database
2. **Filter by target**: Include schedules for:
   - target_type = 'all'
   - target_type = 'group' AND target_id = kiosk.group_id
   - target_type = 'kiosk' AND target_id = kiosk.id
3. **Filter by time**: If schedule has start_time/end_time, check current time
4. **Filter by day**: If schedule has days_of_week, check current day
5. **Fetch content** for each matching schedule
6. **Build playlist array** with content + rotation weight
7. **Send to kiosk** via WebSocket

### Rotation Weight Implementation

Handled client-side in `packages/display-kiosk/src/renderer/client.js`:

```javascript
let duration = content.duration * 1000; // Convert to milliseconds

if (content.rotation === 'heavy') {
  duration *= 0.7;  // 30% shorter = shows more frequently
} else if (content.rotation === 'light') {
  duration *= 1.5;  // 50% longer = shows less frequently
}
```

This means:
- Heavy rotation (10s content) → displays for 7s
- Normal rotation (10s content) → displays for 10s
- Light rotation (10s content) → displays for 15s

## Testing

### Manual Testing

**Test Content Upload:**
1. Start server and content manager
2. Go to Content page
3. Upload image, video, webpage, markdown
4. Verify files appear in `packages/server/uploads/`

**Test Scheduling:**
1. Create schedule for content
2. Start display kiosk
3. Verify content appears on kiosk

**Test Multi-Kiosk:**
1. Start 2+ display kiosks
2. Create group, assign kiosks to group
3. Create schedule targeting group
4. Verify only group kiosks show content

**Test WebSocket Reconnection:**
1. Start kiosk, verify "Connected"
2. Stop server
3. Verify kiosk shows "Disconnected"
4. Restart server
5. Verify kiosk reconnects within 5 seconds

### Automated Testing

(TODO: Set up Jest for unit tests)

```bash
# Run tests (when implemented)
npm test

# Run tests for specific package
npm test --workspace=@kiosk/server
```

## Building for Production

### Build All Packages

```bash
npm run build
```

### Build Individual Packages

**Server:**
```bash
# Server doesn't need building (JavaScript)
# Just ensure dependencies are installed
cd packages/server
npm install --production
```

**Content Manager:**
```bash
cd packages/content-manager
npm run build
# Output: packages/content-manager/dist/
```

**Display Kiosk:**
```bash
cd packages/display-kiosk
npm run build
# Output: packages/display-kiosk/dist/
```

## Code Style

### General Guidelines

- Use ES modules (`import`/`export`, not `require`)
- Use `const` and `let`, avoid `var`
- Use arrow functions for callbacks
- Use async/await, avoid callback hell
- Use template literals for string interpolation
- Use meaningful variable names
- Comment complex logic

### Error Handling

**Server:**
```javascript
router.get('/:id', (req, res) => {
  try {
    const item = db.prepare('SELECT * FROM table WHERE id = ?').get(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json(item);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});
```

**Client:**
```javascript
try {
  const response = await api.getContent(id);
  setContent(response.data);
} catch (error) {
  console.error('Failed to fetch content:', error);
  setError('Failed to load content');
}
```

## Debugging

### Server Debugging

Add console.log statements:
```javascript
console.log('Received request:', req.body);
```

Use Node.js debugger:
```bash
node --inspect packages/server/src/index.js
```

### Display Kiosk Debugging

Run with DevTools:
```bash
NODE_ENV=development npm run display
```

Check console for errors and messages.

### Content Manager Debugging

Open browser DevTools (F12 or Cmd+Option+I):
- **Console**: View logs and errors
- **Network**: Inspect API requests
- **React DevTools**: Inspect component state

## Common Development Tasks

### Add a New Content Type

1. **Update shared types** (`packages/shared/src/types.ts`):
   ```typescript
   export type ContentType = 'text' | 'image' | 'webpage' | 'slideshow' | 'video' | 'newtype';
   ```

2. **Add renderer** (`packages/display-kiosk/src/renderer/client.js`):
   ```javascript
   function displayNewType(content) {
     // Implement rendering logic
   }

   // Add to switch statement in displayContent()
   case 'newtype':
     displayNewType(content);
     break;
   ```

3. **Add upload form** (`packages/content-manager/src/pages/Content.jsx`):
   - Add option to type dropdown
   - Add type-specific form fields

### Add a New API Endpoint

1. **Create route handler** (`packages/server/src/routes/`):
   ```javascript
   router.get('/my-endpoint', (req, res) => {
     // Implementation
   });
   ```

2. **Add API client function** (`packages/content-manager/src/api.js`):
   ```javascript
   export const getMyData = () => axios.get('/api/my-endpoint');
   ```

3. **Use in React component**:
   ```javascript
   const data = await api.getMyData();
   ```

### Add a New Page to Content Manager

1. **Create page component** (`packages/content-manager/src/pages/MyPage.jsx`)
2. **Add route** in `App.jsx`:
   ```javascript
   <Route path="/mypage" element={<MyPage />} />
   ```
3. **Add navigation link** in `App.jsx`

## Contributing

### Before Submitting Changes

1. Test your changes manually
2. Ensure no console errors
3. Check that existing features still work
4. Update documentation if needed
5. Follow code style guidelines

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes
git add .
git commit -m "Add feature: description"

# Push to remote
git push origin feature/my-feature

# Create pull request
```

## Project Roadmap

See [todo.md](./todo.md) for the full implementation roadmap.

### Completed (MVP)

- ✅ Basic content upload (images, videos)
- ✅ WebSocket communication
- ✅ Multi-kiosk support
- ✅ Basic scheduling
- ✅ Rotation weights
- ✅ Kiosk groups
- ✅ Time-based scheduling
- ✅ Auto-reconnection

### In Progress

- ⏳ TypeScript migration
- ⏳ YouTube video integration
- ⏳ Slideshow support

### Planned

- 📋 Live data integration
- 📋 User authentication
- 📋 Analytics and reporting
- 📋 Content approval workflow
- 📋 Touch screen interactivity

## Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)

## Questions?

- Check the main [README.md](./README.md)
- Review [kiosk.md](./kiosk.md) for the specification
- Check existing code for examples
- Open an issue for bugs or feature requests
