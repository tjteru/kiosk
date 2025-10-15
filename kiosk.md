# Kiosk System Specification

## 1. Executive Summary

The Kiosk System is a comprehensive digital signage solution designed to display dynamic content across multiple monitors in a coordinated manner. The system enables centralized content management and distribution to one or more display devices, supporting diverse content types and sophisticated scheduling capabilities.

## 2. System Overview

### 2.1 System Components

The kiosk system consists of three core components:

1. **Display Kiosk**: Client application that displays content on monitors at full screen resolution. Designed to run on resource-constrained devices like Raspberry Pi. Supports multiple content types: text (Markdown), images, webpages, slideware with transitions, and videos.

2. **Kiosk Server**: Backend server that serves content to multiple display kiosks simultaneously. Manages content delivery, scheduling logic, and client connections.

3. **Kiosk Content Manager**: Web-based management interface for controlling what content is displayed on which kiosks. Provides content upload, organization, scheduling, and targeting capabilities.

### 2.2 System Architecture

```
┌─────────────────────────┐
│  Kiosk Content Manager  │  (Web UI)
│  - Upload Content       │
│  - Schedule Content     │
│  - Manage Kiosks        │
└───────────┬─────────────┘
            │
            │ HTTP/WebSocket
            │
┌───────────▼─────────────┐
│     Kiosk Server        │
│  - Content Storage      │
│  - Scheduling Engine    │
│  - Client Management    │
└───────┬─────────────────┘
        │
        │ WebSocket/HTTP
        │
    ┌───┴───┬───────┬───────┐
    │       │       │       │
┌───▼───┐ ┌─▼─────┐ ┌─▼───┐ ...
│Kiosk 1│ │Kiosk 2│ │Kiosk│
│Display│ │Display│ │ N   │
└───────┘ └───────┘ └─────┘
```

## 3. Component Specifications

### 3.1 Display Kiosk

#### 3.1.1 Purpose
Renders content on connected displays in full-screen mode, maintaining persistent connection to the kiosk server and executing content playback according to server instructions.

#### 3.1.2 Technical Requirements

**Hardware Requirements:**
- Minimum: Raspberry Pi 3B+ or equivalent
- RAM: 1GB minimum, 2GB recommended
- Storage: 8GB minimum for OS and cache
- Display: HDMI output capability
- Network: Ethernet or WiFi connectivity

**Software Requirements:**
- Operating System: Linux-based (Raspberry Pi OS, Ubuntu, etc.)
- Browser Engine: Chromium-based for web content rendering
- Runtime: Node.js or Electron for application framework

#### 3.1.3 Functional Requirements

**Content Display Capabilities:**
1. **Text Content**
   - Markdown rendering with full formatting support
   - Custom fonts and styling
   - Text scrolling for long content
   - Multi-language support (UTF-8)

2. **Image Content**
   - Formats: JPEG, PNG, GIF, WebP, SVG
   - Scaling modes: fit, fill, stretch, center
   - Image transitions: fade, slide, wipe, zoom

3. **Web Content**
   - Full webpage rendering
   - JavaScript execution support
   - Auto-refresh capability
   - Scroll control (auto-scroll for long pages)

4. **Slideshow Content**
   - Multiple slides with transitions
   - Configurable duration per slide
   - Transition effects: fade, slide, flip, zoom, wipe
   - Background music support

5. **Video Content**
   - Formats: MP4, WebM, OGG, HLS streams
   - YouTube video support (with segment control)
   - Partial playback: start/end time specification
   - Audio control: on/off, volume level
   - Loop capability
   - Local and remote video sources

**Operational Features:**
- Automatic startup on boot
- Persistent server connection with auto-reconnect
- Content caching for offline resilience
- Smooth transitions between content items
- Remote configuration updates
- Health monitoring and heartbeat reporting
- Error logging and diagnostic reporting

#### 3.1.4 Network Protocol

**Communication:**
- Primary: WebSocket connection for real-time updates
- Fallback: HTTP polling if WebSocket unavailable
- Content download: HTTP/HTTPS

**Message Types:**
- `REGISTER`: Initial kiosk registration with server
- `HEARTBEAT`: Regular status updates
- `CONTENT_UPDATE`: New content instructions
- `SCHEDULE_UPDATE`: Updated playback schedule
- `COMMAND`: Remote control commands (reboot, clear cache, etc.)
- `LOG`: Error and diagnostic information

#### 3.1.5 Content Caching

- Cache recently displayed content locally
- Pre-fetch upcoming scheduled content
- Configurable cache size limit
- Cache invalidation based on server instructions
- Fallback to cached content if server unreachable

### 3.2 Kiosk Server

#### 3.2.1 Purpose
Central hub that manages content distribution, scheduling, and communication with all display kiosks and the content manager.

#### 3.2.2 Technical Requirements

**Hardware Requirements:**
- CPU: 2+ cores
- RAM: 4GB minimum, 8GB recommended
- Storage: 100GB+ for content storage
- Network: Reliable internet connectivity

**Software Requirements:**
- Runtime: Node.js 18+ or Python 3.10+
- Database: PostgreSQL or MongoDB for metadata
- File Storage: Local filesystem or S3-compatible storage
- Web Server: Express/FastAPI or similar

#### 3.2.3 Functional Requirements

**Core Capabilities:**

1. **Client Management**
   - Kiosk registration and authentication
   - Connection state monitoring
   - Group management (kiosk groups)
   - Individual kiosk configuration
   - Health monitoring and alerts

2. **Content Management**
   - Content upload and storage
   - Metadata management (tags, descriptions, duration)
   - Content versioning
   - Content validation (format, size, malware scanning)
   - Thumbnail generation
   - Content transcoding (video formats)

3. **Scheduling Engine**
   - Rotation management (heavy/light rotation)
   - Time-based programming (time-of-day scheduling)
   - Date-based scheduling (special events, holidays)
   - Priority-based content queuing
   - Real-time schedule updates to kiosks

4. **Content Delivery**
   - Efficient content streaming
   - Bandwidth optimization
   - Content pre-loading to kiosks
   - Delta updates for schedule changes

5. **Live Data Integration**
   - External API integration
   - Data fetching and caching
   - Data transformation and formatting
   - Template variable replacement
   - Configurable refresh intervals

6. **Analytics and Logging**
   - Content playback tracking
   - Kiosk uptime monitoring
   - Error logging and alerting
   - Usage statistics
   - Performance metrics

#### 3.2.4 API Endpoints

**Kiosk API (WebSocket + REST):**
```
WebSocket: /ws/kiosk/:kioskId
POST   /api/kiosk/register
GET    /api/kiosk/:kioskId/schedule
GET    /api/kiosk/:kioskId/content/:contentId
POST   /api/kiosk/:kioskId/heartbeat
POST   /api/kiosk/:kioskId/log
```

**Management API (REST):**
```
# Content
GET    /api/content
POST   /api/content
GET    /api/content/:id
PUT    /api/content/:id
DELETE /api/content/:id
POST   /api/content/:id/upload

# Kiosks
GET    /api/kiosks
GET    /api/kiosks/:id
PUT    /api/kiosks/:id
DELETE /api/kiosks/:id

# Groups
GET    /api/groups
POST   /api/groups
GET    /api/groups/:id
PUT    /api/groups/:id
DELETE /api/groups/:id

# Schedules
GET    /api/schedules
POST   /api/schedules
GET    /api/schedules/:id
PUT    /api/schedules/:id
DELETE /api/schedules/:id

# Live Data Sources
GET    /api/datasources
POST   /api/datasources
GET    /api/datasources/:id
PUT    /api/datasources/:id
DELETE /api/datasources/:id

# Analytics
GET    /api/analytics/playback
GET    /api/analytics/uptime
GET    /api/analytics/errors
```

#### 3.2.5 Data Models

**Content:**
```json
{
  "id": "uuid",
  "name": "string",
  "type": "text|image|webpage|slideshow|video",
  "url": "string (storage location)",
  "metadata": {
    "duration": "number (seconds)",
    "format": "string",
    "size": "number (bytes)",
    "thumbnail": "string (url)",
    "tags": ["string"],
    "description": "string"
  },
  "videoOptions": {
    "startTime": "number (seconds)",
    "endTime": "number (seconds)",
    "audio": "boolean",
    "volume": "number (0-100)",
    "loop": "boolean"
  },
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

**Kiosk:**
```json
{
  "id": "uuid",
  "name": "string",
  "location": "string",
  "groups": ["groupId"],
  "status": "online|offline|error",
  "lastSeen": "timestamp",
  "capabilities": {
    "resolution": "string",
    "audioSupport": "boolean",
    "browserVersion": "string"
  },
  "configuration": {
    "timezone": "string",
    "volume": "number (0-100)",
    "brightness": "number (0-100)"
  },
  "createdAt": "timestamp"
}
```

**Schedule:**
```json
{
  "id": "uuid",
  "name": "string",
  "targets": {
    "kiosks": ["kioskId"],
    "groups": ["groupId"],
    "all": "boolean"
  },
  "rotation": {
    "heavy": ["contentId"],
    "light": ["contentId"]
  },
  "weights": {
    "heavyWeight": "number (e.g., 70)",
    "lightWeight": "number (e.g., 30)"
  },
  "timeSlots": [
    {
      "startTime": "HH:MM",
      "endTime": "HH:MM",
      "days": ["monday", "tuesday", ...],
      "content": ["contentId"]
    }
  ],
  "active": "boolean",
  "startDate": "date",
  "endDate": "date"
}
```

**Live Data Source:**
```json
{
  "id": "uuid",
  "name": "string",
  "type": "api|database|rss|custom",
  "endpoint": "string (URL)",
  "method": "GET|POST",
  "headers": {"key": "value"},
  "refreshInterval": "number (seconds)",
  "dataPath": "string (JSONPath or XPath)",
  "format": "json|xml|html|text",
  "transformation": "string (template or script)",
  "authentication": {
    "type": "none|basic|bearer|apikey",
    "credentials": "encrypted"
  }
}
```

### 3.3 Kiosk Content Manager

#### 3.3.1 Purpose
Web-based administrative interface for managing content, kiosks, schedules, and system configuration.

#### 3.3.2 Technical Requirements

**Frontend:**
- Framework: React, Vue, or Angular
- UI Library: Material-UI, Ant Design, or Bootstrap
- State Management: Redux/Vuex/NgRx
- Responsive design for desktop and tablet

**Backend:**
- Integrated with Kiosk Server APIs
- Authentication and authorization
- Role-based access control

#### 3.3.3 Functional Requirements

**User Interface Sections:**

1. **Dashboard**
   - System overview
   - Kiosk status summary (online/offline counts)
   - Active schedules
   - Recent content additions
   - Alerts and warnings
   - Quick actions

2. **Content Management**
   - Content library with thumbnail grid/list view
   - Upload interface with drag-and-drop
   - Bulk upload support
   - Content preview
   - Metadata editing
   - Tag management
   - Search and filter by type, tags, date
   - Content duplication
   - Content deletion with confirmation

3. **Content Editor**
   - Text editor with Markdown preview
   - Image cropper and editor
   - Video trimmer with segment selection
   - YouTube URL input with preview
   - Audio toggle and volume control
   - Duration override
   - Slideshow builder with slide ordering

4. **Kiosk Management**
   - Kiosk list with status indicators
   - Individual kiosk detail view
   - Kiosk registration and removal
   - Group creation and management
   - Kiosk assignment to groups
   - Remote commands (reboot, clear cache)
   - Kiosk location mapping
   - Configuration settings per kiosk

5. **Schedule Management**
   - Schedule list with active/inactive status
   - Schedule creation wizard
   - Target selection (kiosks, groups, all)
   - Rotation configuration (heavy/light)
   - Weight adjustment sliders
   - Time slot builder with visual timeline
   - Date range selection
   - Schedule preview
   - Schedule activation/deactivation
   - Conflict detection and warnings

6. **Live Data Management**
   - Data source list
   - Data source creation form
   - API endpoint configuration
   - Test/preview data fetching
   - Template editor for data formatting
   - Variable binding to content
   - Refresh interval configuration

7. **Analytics**
   - Content playback statistics
   - Kiosk uptime reports
   - Error logs and debugging
   - Popular content metrics
   - Schedule effectiveness
   - Exportable reports (CSV, PDF)

8. **Settings**
   - User management
   - Role and permission configuration
   - System configuration
   - Storage management
   - Backup and restore
   - API key management

#### 3.3.4 User Roles and Permissions

**Administrator:**
- Full system access
- User management
- System configuration
- All content and schedule operations

**Content Manager:**
- Content upload and editing
- Schedule creation and modification
- Kiosk targeting
- View analytics

**Viewer:**
- Read-only access
- View content, schedules, and kiosk status
- No editing capabilities

## 4. Content Programming Model

### 4.1 Rotation System

The system uses a radio-style programming model with weighted rotation:

**Heavy Rotation:**
- Content that plays frequently
- Higher weight in scheduling algorithm
- Typically promotional or time-sensitive content

**Light Rotation:**
- Content that plays occasionally
- Lower weight in scheduling algorithm
- Background or evergreen content

**Weight Distribution:**
- Configurable ratio (e.g., 70% heavy, 30% light)
- Random selection within each category
- Prevents predictable looping

### 4.2 Time-Based Programming

**Time Slots:**
- Define specific content for time periods
- Example: Morning news (6-9am), lunch menu (11am-2pm)
- Override rotation during time slot
- Multiple time slots per schedule
- Day-of-week specific programming

**Priority System:**
1. Time slot content (highest priority)
2. Heavy rotation content
3. Light rotation content
4. Default/fallback content

### 4.3 Content Duration

**Duration Determination:**
- Explicit duration set in content metadata
- Auto-calculated for videos (actual video length)
- Default duration for images/webpages (configurable)
- Minimum/maximum duration limits
- Per-content override capability

## 5. Live Data Integration

### 5.1 Data Sources

**Supported Types:**
- REST APIs (JSON/XML)
- Database queries (SQL)
- RSS/Atom feeds
- Web scraping (HTML parsing)
- Custom scripts

### 5.2 Data Fetching Strategy

**Server-Side Fetching:**
- Centralized data retrieval
- Reduced load on display kiosks
- Cached results shared across kiosks
- Better suited for authenticated APIs

**Client-Side Fetching:**
- Real-time updates per kiosk
- Location-specific data (if kiosks in different places)
- Reduced server load
- Better for public APIs

### 5.3 Data Integration

**Template Variables:**
- Embed variables in content using syntax like `{{variable}}`
- Example: "Current Temperature: {{weather.temp}}°F"
- Support for nested data paths
- Formatting functions (date, number, currency)

**Content Types Supporting Live Data:**
- Text/Markdown content
- HTML webpages
- Slideshow text overlays
- Dynamic webpage parameters

### 5.4 Error Handling

- Fallback to cached data if fetch fails
- Placeholder text for missing data
- Configurable timeout values
- Retry logic with exponential backoff
- Error logging and alerts

## 6. Video Content Control

### 6.1 Video Sources

**Supported Formats:**
- Local video files (MP4, WebM, OGG)
- YouTube videos (via URL or embed)
- Vimeo videos
- Live streams (HLS, DASH)
- Video URLs from CDNs

### 6.2 Playback Control

**Segment Selection:**
- Start time (seconds or HH:MM:SS format)
- End time (seconds or HH:MM:SS format)
- Play specific chapter or section
- Multiple segments from same video

**Audio Control:**
- Audio on/off toggle
- Volume level (0-100)
- Fade in/out effects

**Playback Options:**
- Loop video/segment
- Autoplay on load
- Preload strategy (auto, metadata, none)

### 6.3 YouTube Integration

**Features:**
- Parse YouTube URLs (standard, short, embed)
- Extract video ID
- Support YouTube player API
- Segment control using URL parameters
- Quality selection (when available)

**Example Configuration:**
```json
{
  "type": "video",
  "source": "youtube",
  "url": "https://www.youtube.com/watch?v=VIDEO_ID",
  "startTime": 45,
  "endTime": 120,
  "audio": true,
  "volume": 75,
  "loop": false
}
```

## 7. Network Communication

### 7.1 Communication Protocols

**Display Kiosk ↔ Server:**
- Primary: WebSocket (bidirectional, real-time)
- Fallback: HTTP Long Polling
- Content Download: HTTPS

**Content Manager ↔ Server:**
- REST API over HTTPS
- JWT authentication tokens
- WebSocket for real-time updates (optional)

### 7.2 Connection Management

**Kiosk Registration:**
1. Kiosk sends REGISTER message with ID and capabilities
2. Server authenticates and responds with configuration
3. Server adds kiosk to active client list
4. Kiosk receives initial schedule and content list

**Heartbeat:**
- Kiosk sends heartbeat every 30-60 seconds
- Includes status information (current content, errors)
- Server updates last-seen timestamp
- Server marks kiosk offline after 2-3 missed heartbeats

**Reconnection:**
- Automatic reconnection with exponential backoff
- Resume from last known state
- Sync schedule and content on reconnection
- Report offline duration to server

### 7.3 Security

**Authentication:**
- Kiosk authentication via pre-shared key or certificate
- Content Manager user authentication (username/password, OAuth)
- JWT tokens for API access
- API key authentication for external integrations

**Data Security:**
- HTTPS/WSS encryption for all communications
- Content encryption at rest (optional)
- Secure credential storage
- Rate limiting on API endpoints
- Input validation and sanitization

## 8. Deployment Architecture

### 8.1 Server Deployment

**Deployment Options:**
- Cloud VPS (AWS EC2, DigitalOcean, Linode)
- Container deployment (Docker, Kubernetes)
- Platform-as-a-Service (Heroku, Render)
- On-premise server

**Scalability:**
- Horizontal scaling for multiple servers
- Load balancing for high-traffic deployments
- CDN integration for content delivery
- Database replication for high availability

### 8.2 Display Kiosk Deployment

**Installation:**
- SD card image for Raspberry Pi
- Installer script for Linux systems
- Auto-configuration via config file or QR code
- Zero-touch provisioning support

**Management:**
- Remote configuration updates
- Remote software updates
- Automated health checks
- Remote debugging capabilities

### 8.3 Content Storage

**Storage Options:**
- Local filesystem
- S3-compatible object storage
- CDN integration (CloudFront, Cloudflare)

**Storage Management:**
- Automatic cleanup of old content
- Configurable retention policies
- Storage quota alerts
- Content deduplication

## 9. Performance Requirements

### 9.1 Display Kiosk

- Boot to display: < 60 seconds
- Content transition: < 2 seconds
- Memory usage: < 500MB for basic content
- CPU usage: < 50% average
- Network bandwidth: 5-10 Mbps for HD video

### 9.2 Kiosk Server

- API response time: < 200ms (95th percentile)
- WebSocket message latency: < 100ms
- Concurrent kiosk connections: 100+ per server instance
- Content upload: 10MB/s minimum throughput
- Uptime: 99.9% availability

### 9.3 Content Manager

- Page load time: < 3 seconds
- UI responsiveness: < 100ms for interactions
- Large content library: Support 1000+ content items
- Concurrent users: 10+ simultaneous editors

## 10. Monitoring and Maintenance

### 10.1 System Monitoring

**Server Monitoring:**
- CPU, memory, disk usage
- Network traffic
- API endpoint performance
- Database query performance
- Error rate tracking

**Kiosk Monitoring:**
- Online/offline status
- Content playback errors
- Network connectivity issues
- Hardware temperature (if available)
- Display status

### 10.2 Alerting

**Alert Conditions:**
- Kiosk offline > 5 minutes
- Server error rate > threshold
- Storage capacity > 80%
- Scheduled content failed to play
- Live data fetch failures

**Alert Channels:**
- Email notifications
- SMS alerts (critical only)
- Dashboard notifications
- Webhook integrations (Slack, Discord)

### 10.3 Logging

**Log Types:**
- Application logs (info, warning, error)
- Access logs (API requests)
- Audit logs (user actions)
- Playback logs (content display history)

**Log Management:**
- Centralized log aggregation
- Log rotation and archival
- Searchable log interface
- Log retention policies

### 10.4 Backup and Recovery

**Backup Scope:**
- Database (metadata, schedules, users)
- Content files
- Configuration files
- System state

**Backup Strategy:**
- Automated daily backups
- Incremental backup support
- Off-site backup storage
- Point-in-time recovery
- Backup verification and testing

## 11. User Experience

### 11.1 Content Manager UX

**Design Principles:**
- Intuitive drag-and-drop interfaces
- Visual schedule builder
- Immediate preview capabilities
- Clear status indicators
- Minimal clicks to accomplish tasks
- Responsive design for various screen sizes

**User Workflows:**
1. Upload and Organize Content (< 2 minutes)
2. Create Schedule (< 5 minutes)
3. Assign to Kiosks (< 1 minute)
4. Monitor Playback (real-time dashboard)

### 11.2 Display Kiosk UX

**Design Principles:**
- Seamless content transitions
- No visible loading states
- Full-screen, distraction-free display
- Consistent rendering across devices
- Graceful error handling (no error screens to viewers)

## 12. Future Enhancements

### 12.1 Potential Features

**Advanced Content:**
- Interactive content (touch screen support)
- Multi-zone displays (split screen)
- Social media feed integration
- Emergency alert system
- Weather-triggered content

**Intelligence:**
- AI-based content recommendations
- Audience analytics (camera-based demographics)
- Automatic content optimization
- Predictive scheduling

**Integration:**
- Calendar system integration (Google Calendar, Outlook)
- CMS integration (WordPress, Drupal)
- Digital asset management (DAM) integration
- Marketing automation platforms

**Hardware:**
- Touch screen interaction support
- Audio output control (speakers)
- Sensor integration (motion, proximity)
- Multi-display synchronized playback

## 13. Development Roadmap

### Phase 1: MVP (Minimum Viable Product)
- Basic display kiosk with image and video support
- Simple server with content storage and scheduling
- Basic content manager with upload and schedule creation
- Single kiosk support

### Phase 2: Multi-Kiosk Support
- Multiple kiosk connections
- Kiosk groups and targeting
- Advanced scheduling (rotation, time slots)
- WebSocket communication

### Phase 3: Advanced Content
- Markdown text rendering
- Webpage display
- Slideshow support
- YouTube video integration
- Video segment control

### Phase 4: Live Data Integration
- Live data source configuration
- Template variable system
- Server and client-side data fetching
- Data caching and error handling

### Phase 5: Enterprise Features
- User management and roles
- Analytics and reporting
- Advanced monitoring and alerting
- Backup and recovery
- Scalability improvements

### Phase 6: Advanced Features
- Touch screen interactivity
- Multi-zone displays
- AI recommendations
- Third-party integrations

## 14. Technical Stack Recommendations

### 14.1 Display Kiosk
- **Framework:** Electron (cross-platform) or custom Chromium wrapper
- **Language:** JavaScript/TypeScript with Node.js
- **Rendering:** Chromium browser engine
- **Video Playback:** HTML5 video, YouTube IFrame API

### 14.2 Kiosk Server
- **Backend Framework:** Node.js (Express) or Python (FastAPI/Django)
- **Database:** PostgreSQL (relational) or MongoDB (document)
- **File Storage:** Local FS, MinIO, or AWS S3
- **WebSocket:** Socket.io or native WebSocket
- **Job Queue:** Bull (Redis-based) for scheduled tasks

### 14.3 Content Manager
- **Frontend Framework:** React or Vue.js
- **UI Library:** Material-UI or Ant Design
- **State Management:** Redux or Zustand
- **API Client:** Axios or Fetch API
- **Build Tool:** Vite or Webpack

### 14.4 Infrastructure
- **Containerization:** Docker
- **Orchestration:** Docker Compose or Kubernetes
- **Reverse Proxy:** Nginx or Traefik
- **CDN:** CloudFront or Cloudflare
- **Monitoring:** Prometheus + Grafana

## 15. Conclusion

The Kiosk System provides a comprehensive solution for digital signage management, supporting diverse content types, sophisticated scheduling, and scalable multi-device deployment. The modular architecture ensures flexibility for future enhancements while maintaining simplicity for core use cases.

This specification serves as the foundation for development, providing clear requirements for each component and their interactions. Implementation should follow agile methodologies with iterative releases, starting with MVP functionality and expanding based on user feedback and requirements.
