# Kiosk System Implementation - Execution Strategy

## Overview

This document outlines the execution strategy for implementing the Kiosk System as specified in kiosk.md. The implementation follows a phased approach, starting with an MVP and progressively adding features.

## Technology Stack Selection

### Display Kiosk
- **Framework:** Electron (for cross-platform support and ease of deployment)
- **Language:** TypeScript
- **UI Rendering:** HTML5 + CSS3
- **Video:** HTML5 Video API + YouTube IFrame API
- **Markdown:** marked.js library
- **WebSocket:** ws library

### Kiosk Server
- **Framework:** Node.js with Express
- **Language:** TypeScript
- **Database:** SQLite (MVP) → PostgreSQL (production)
- **File Storage:** Local filesystem (MVP) → S3-compatible (production)
- **WebSocket:** ws library
- **Authentication:** JWT tokens
- **ORM:** Prisma or TypeORM

### Content Manager
- **Framework:** React with TypeScript
- **UI Library:** Material-UI (MUI)
- **State Management:** Zustand (lightweight alternative to Redux)
- **API Client:** Axios
- **Build Tool:** Vite
- **Forms:** React Hook Form
- **File Upload:** react-dropzone

### Development Tools
- **Version Control:** Git
- **Package Manager:** npm
- **Linting:** ESLint + Prettier
- **Testing:** Jest + React Testing Library
- **API Documentation:** OpenAPI/Swagger

## Project Structure

```
kiosk/
├── packages/
│   ├── display-kiosk/        # Electron app for display
│   ├── server/               # Node.js backend server
│   └── content-manager/      # React web app
├── shared/                   # Shared types and utilities
├── docs/                     # Documentation
├── scripts/                  # Build and deployment scripts
├── kiosk.md                  # System specification
├── todo.md                   # This file
├── package.json              # Root package.json for monorepo
└── README.md                 # Project overview
```

## Implementation Phases

---

## Phase 1: MVP (Minimum Viable Product)

**Goal:** Create a working single-kiosk system that can display images and videos

**Duration Estimate:** 2-3 weeks

### 1.1 Project Setup
- [ ] Initialize monorepo structure with npm workspaces
- [ ] Set up TypeScript configuration for all packages
- [ ] Configure ESLint and Prettier
- [ ] Create shared types package
- [ ] Set up basic Git repository structure
- [ ] Create README.md with setup instructions

### 1.2 Kiosk Server - MVP Core
- [ ] Initialize Express server with TypeScript
- [ ] Set up SQLite database with basic schema
- [ ] Implement content storage (local filesystem)
- [ ] Create basic data models:
  - Content (id, name, type, url, duration, metadata)
  - Kiosk (id, name, status, lastSeen)
  - Schedule (id, name, contentIds, active)
- [ ] Implement REST API endpoints:
  - POST /api/content (upload content)
  - GET /api/content (list content)
  - GET /api/content/:id (get content details)
  - DELETE /api/content/:id (delete content)
  - GET /api/kiosks (list kiosks)
  - POST /api/kiosk/register (register new kiosk)
  - GET /api/kiosk/:id/schedule (get kiosk schedule)
- [ ] Implement file upload handling (multipart/form-data)
- [ ] Create simple scheduling logic (sequential playlist)
- [ ] Add CORS configuration for local development
- [ ] Implement basic error handling and logging

### 1.3 Display Kiosk - MVP Core
- [ ] Initialize Electron app with TypeScript
- [ ] Configure Electron for kiosk mode (fullscreen, no menu)
- [ ] Implement WebSocket client for server connection
- [ ] Create registration flow with server
- [ ] Implement content renderer:
  - Image display with scaling
  - Video playback (HTML5 video)
- [ ] Implement content fetching and caching
- [ ] Create content transition logic
- [ ] Implement heartbeat mechanism (send status every 60s)
- [ ] Add error handling and reconnection logic
- [ ] Create configuration file system (kiosk ID, server URL)
- [ ] Implement auto-start on boot capability

### 1.4 Content Manager - MVP Core
- [ ] Initialize React app with Vite and TypeScript
- [ ] Set up Material-UI theming
- [ ] Configure Axios for API communication
- [ ] Implement authentication (basic username/password)
- [ ] Create layout and navigation structure
- [ ] Implement Dashboard page:
  - System overview
  - Kiosk status display
- [ ] Implement Content Management page:
  - Content library grid view
  - Upload form with drag-and-drop
  - Content preview modal
  - Delete content functionality
- [ ] Implement Kiosk Management page:
  - Kiosk list with status indicators
  - Basic kiosk details view
- [ ] Implement Schedule Management page:
  - Simple schedule creator (select content items)
  - Assign schedule to kiosk
  - Activate/deactivate schedule
- [ ] Add loading states and error notifications
- [ ] Implement responsive design for desktop

### 1.5 MVP Testing & Integration
- [ ] Test full workflow: upload → schedule → display
- [ ] Test kiosk registration and connection
- [ ] Test content transitions on display kiosk
- [ ] Test reconnection after network interruption
- [ ] Test multiple content types (image, video)
- [ ] Create deployment documentation
- [ ] Create user guide for MVP features

### 1.6 MVP Deployment Preparation
- [ ] Create Docker configuration for server
- [ ] Create build scripts for all packages
- [ ] Create Raspberry Pi SD card image setup script
- [ ] Document environment variables and configuration
- [ ] Create startup scripts for production

---

## Phase 2: Multi-Kiosk Support

**Goal:** Enable multiple kiosks to connect and support kiosk groups

**Duration Estimate:** 1-2 weeks

### 2.1 Server Enhancements
- [ ] Implement kiosk grouping data model
- [ ] Add group management API endpoints:
  - GET /api/groups
  - POST /api/groups
  - PUT /api/groups/:id
  - DELETE /api/groups/:id
- [ ] Enhance schedule model to support targeting:
  - Individual kiosks
  - Groups of kiosks
  - All kiosks
- [ ] Implement WebSocket connection management for multiple clients
- [ ] Add WebSocket message broadcasting to targeted kiosks
- [ ] Implement real-time schedule updates via WebSocket
- [ ] Add kiosk online/offline status tracking
- [ ] Optimize content delivery for multiple clients

### 2.2 Content Manager Enhancements
- [ ] Implement Group Management UI:
  - Create/edit/delete groups
  - Assign kiosks to groups
  - Visual group organization
- [ ] Enhance Schedule Management:
  - Target selection (kiosks, groups, all)
  - Visual target selector with checkboxes
  - Group-based filtering
- [ ] Add real-time kiosk status updates
- [ ] Implement kiosk status dashboard with:
  - Online/offline indicators
  - Last seen timestamps
  - Current playing content
- [ ] Add bulk operations (assign multiple kiosks to group)

### 2.3 Display Kiosk Enhancements
- [ ] Implement group membership in registration
- [ ] Add support for receiving targeted schedule updates
- [ ] Enhance status reporting to include current content

### 2.4 Testing
- [ ] Test with 3+ simultaneous kiosk connections
- [ ] Test group targeting
- [ ] Test schedule updates to specific groups
- [ ] Test kiosk online/offline detection
- [ ] Stress test with 10+ concurrent connections

---

## Phase 3: Advanced Content & Scheduling

**Goal:** Add rotation system, time-based programming, and advanced content types

**Duration Estimate:** 2-3 weeks

### 3.1 Advanced Scheduling Engine
- [ ] Implement rotation data model:
  - Heavy rotation content list
  - Light rotation content list
  - Weight configuration (heavy/light ratio)
- [ ] Implement time slot data model:
  - Start/end times
  - Days of week
  - Content override list
- [ ] Create weighted random selection algorithm
- [ ] Implement time-based scheduling logic:
  - Priority: time slots → heavy rotation → light rotation
- [ ] Add date range support for schedules
- [ ] Implement schedule preview generator
- [ ] Add conflict detection between schedules

### 3.2 Advanced Content Types - Server
- [ ] Add content type: Markdown/Text
- [ ] Add content type: Webpage (URL)
- [ ] Add content type: Slideshow
- [ ] Enhance video model to support:
  - Start/end time (segments)
  - Audio on/off
  - Volume control
  - Loop option
  - YouTube URL parsing
- [ ] Implement content validation by type
- [ ] Add thumbnail generation for uploaded content

### 3.3 Advanced Content Types - Display Kiosk
- [ ] Implement Markdown renderer (using marked.js)
- [ ] Implement webpage renderer (iframe or webview)
- [ ] Implement slideshow player:
  - Multiple slides
  - Transition effects (fade, slide)
  - Configurable duration per slide
- [ ] Enhance video player:
  - Segment playback (start/end time)
  - Audio control
  - Volume control
  - Loop support
- [ ] Implement YouTube player integration:
  - YouTube IFrame API
  - Segment control via player API
- [ ] Add smooth transitions between content types

### 3.4 Content Manager - Advanced UI
- [ ] Implement Schedule Creation Wizard:
  - Step 1: Basic info (name, date range)
  - Step 2: Target selection
  - Step 3: Rotation configuration (heavy/light)
  - Step 4: Weight adjustment sliders
  - Step 5: Time slots builder with visual timeline
  - Step 6: Review and activate
- [ ] Implement Content Editor for each type:
  - Text/Markdown editor with preview
  - Webpage URL input with preview iframe
  - Video segment selector with timeline
  - YouTube URL parser and validator
  - Audio/volume controls for video
  - Slideshow builder with slide management
- [ ] Add content type filters in library
- [ ] Implement schedule preview visualization
- [ ] Add conflict warnings for overlapping schedules

### 3.5 Testing
- [ ] Test rotation randomization algorithm
- [ ] Test time slot priority system
- [ ] Test all content types on display kiosk
- [ ] Test YouTube video segments
- [ ] Test video audio controls
- [ ] Test slideshow transitions
- [ ] Test schedule conflicts detection
- [ ] Test markdown rendering with various formats

---

## Phase 4: Live Data Integration

**Goal:** Enable dynamic data fetching and template variable replacement

**Duration Estimate:** 1-2 weeks

### 4.1 Live Data Sources - Server
- [ ] Implement data source data model:
  - Type (api, rss, custom)
  - Endpoint URL
  - HTTP method and headers
  - Refresh interval
  - Authentication config
  - Data path (JSONPath)
  - Transformation template
- [ ] Implement data fetching service:
  - HTTP client with timeout
  - Response parsing (JSON, XML, HTML)
  - JSONPath/XPath extraction
  - Data caching with TTL
  - Error handling and fallbacks
- [ ] Create data source API endpoints:
  - CRUD operations for data sources
  - GET /api/datasources/:id/test (test fetch)
  - GET /api/datasources/:id/data (get current data)
- [ ] Implement scheduled data refresh (background job)
- [ ] Add template variable replacement engine
- [ ] Support for formatting functions (date, number, currency)

### 4.2 Live Data Integration - Display Kiosk
- [ ] Implement template variable parser for content
- [ ] Add data fetching for client-side data sources
- [ ] Implement variable replacement in:
  - Text/Markdown content
  - Webpage URLs (query parameters)
  - Slideshow text overlays
- [ ] Add periodic data refresh during content display
- [ ] Implement error handling for missing data

### 4.3 Content Manager - Live Data UI
- [ ] Implement Data Source Management page:
  - Data source list
  - Create/edit data source form
  - API endpoint configuration
  - Test button with result preview
  - Authentication configuration
- [ ] Add template editor with syntax highlighting
- [ ] Implement variable picker/browser for content editor
- [ ] Add template variable syntax help/documentation
- [ ] Show live data preview in content editor

### 4.4 Testing
- [ ] Test REST API data fetching
- [ ] Test RSS feed parsing
- [ ] Test template variable replacement
- [ ] Test data caching and refresh
- [ ] Test error handling for failed fetches
- [ ] Test formatting functions
- [ ] Test authentication (API key, bearer token)

---

## Phase 5: Enterprise Features

**Goal:** Add user management, analytics, monitoring, and scalability features

**Duration Estimate:** 2-3 weeks

### 5.1 User Management & Authentication
- [ ] Implement user data model with roles (admin, content manager, viewer)
- [ ] Implement JWT-based authentication
- [ ] Add password hashing (bcrypt)
- [ ] Create user management API endpoints
- [ ] Implement role-based access control (RBAC) middleware
- [ ] Add login/logout functionality
- [ ] Implement session management
- [ ] Add password reset functionality
- [ ] Create user management UI in Content Manager
- [ ] Implement permission checks in UI

### 5.2 Analytics & Reporting
- [ ] Implement playback logging:
  - Content played
  - Duration
  - Kiosk ID
  - Timestamp
- [ ] Create analytics data models
- [ ] Implement analytics API endpoints:
  - Playback statistics
  - Kiosk uptime reports
  - Popular content metrics
  - Schedule effectiveness
- [ ] Build Analytics Dashboard:
  - Charts (daily playback, content popularity)
  - Kiosk uptime visualization
  - Error log viewer
  - Date range filtering
- [ ] Implement report export (CSV, PDF)

### 5.3 Monitoring & Alerting
- [ ] Implement health check endpoints
- [ ] Add system metrics collection:
  - CPU, memory, disk usage
  - API response times
  - WebSocket connection count
  - Error rates
- [ ] Create alert configuration system
- [ ] Implement alert triggers:
  - Kiosk offline > 5 minutes
  - Server error rate threshold
  - Storage capacity warnings
  - Content playback failures
- [ ] Add email notification service
- [ ] Implement webhook integrations (Slack, Discord)
- [ ] Create Monitoring Dashboard in Content Manager

### 5.4 Backup & Recovery
- [ ] Implement database backup script (automated)
- [ ] Add content files backup to external storage
- [ ] Create restore functionality
- [ ] Implement point-in-time recovery
- [ ] Add backup verification
- [ ] Create backup management UI
- [ ] Document backup/restore procedures

### 5.5 Scalability Improvements
- [ ] Migrate from SQLite to PostgreSQL
- [ ] Implement database connection pooling
- [ ] Add Redis for caching and session storage
- [ ] Implement content CDN integration (optional)
- [ ] Optimize database queries (indexes, query optimization)
- [ ] Add rate limiting middleware
- [ ] Implement API request logging
- [ ] Add database migration system (Prisma migrations)

### 5.6 Testing & Documentation
- [ ] Load testing with 50+ concurrent kiosks
- [ ] Test user roles and permissions
- [ ] Test analytics data accuracy
- [ ] Test alert triggers and notifications
- [ ] Test backup and restore procedures
- [ ] Create administrator documentation
- [ ] Create API documentation (Swagger/OpenAPI)

---

## Phase 6: Advanced Features (Optional/Future)

**Goal:** Add advanced capabilities for enhanced user experience

**Duration Estimate:** 3-4 weeks

### 6.1 Touch Screen Interactivity
- [ ] Design interactive content data model
- [ ] Implement touch event handling in display kiosk
- [ ] Create interactive content types:
  - Button navigation
  - Form inputs
  - Touch-based navigation
- [ ] Build interactive content editor
- [ ] Implement interaction analytics

### 6.2 Multi-Zone Displays
- [ ] Design zone layout system
- [ ] Implement zone-based content model
- [ ] Create zone renderer in display kiosk
- [ ] Build visual zone editor in Content Manager
- [ ] Support independent content per zone
- [ ] Implement synchronized zone updates

### 6.3 Emergency Alert System
- [ ] Design alert data model with priority levels
- [ ] Implement alert broadcasting system
- [ ] Create alert override mechanism (interrupt content)
- [ ] Build emergency alert UI in Content Manager
- [ ] Add alert templates
- [ ] Implement alert acknowledgment tracking

### 6.4 Advanced Integrations
- [ ] Calendar integration (Google Calendar API)
- [ ] Social media feed integration (Twitter, Instagram APIs)
- [ ] Weather-triggered content
- [ ] Third-party CMS integration
- [ ] Webhook support for external triggers

### 6.5 AI-Powered Features
- [ ] Content recommendation engine
- [ ] Automatic content categorization
- [ ] Optimal scheduling suggestions
- [ ] Audience analytics (if cameras available)
- [ ] Predictive maintenance alerts

---

## Development Best Practices

### Code Quality
- Write clean, documented TypeScript code
- Follow consistent naming conventions
- Use functional programming where appropriate
- Keep components small and focused
- Write self-documenting code with clear variable names

### Testing Strategy
- Unit tests for business logic (Jest)
- Integration tests for API endpoints (Supertest)
- End-to-end tests for critical workflows (Playwright)
- Test coverage goal: 70%+ for core functionality
- Manual testing checklist for each phase

### Git Workflow
- Use feature branches for all development
- Meaningful commit messages (conventional commits)
- Pull request reviews before merging
- Tag releases with semantic versioning
- Maintain changelog

### Documentation
- Keep README.md updated with setup instructions
- Document API endpoints (OpenAPI/Swagger)
- Write inline code comments for complex logic
- Maintain user guides for each feature
- Create deployment documentation

### Security Considerations
- Never commit secrets or credentials
- Use environment variables for configuration
- Implement input validation on all endpoints
- Sanitize user inputs to prevent XSS
- Use HTTPS in production
- Implement CSRF protection
- Regular dependency updates (npm audit)
- Rate limiting on public endpoints

### Performance Optimization
- Lazy load components in React
- Implement pagination for large lists
- Optimize images before upload
- Use database indexes strategically
- Cache frequently accessed data
- Monitor and optimize API response times
- Use WebSocket for real-time updates only

---

## Deployment Strategy

### Development Environment
- Local development: all components on localhost
- Use nodemon for server hot-reload
- Use Vite HMR for React hot-reload
- SQLite for quick iteration

### Staging Environment
- Docker Compose for all services
- PostgreSQL database
- Simulated Raspberry Pi kiosk (Electron on desktop)
- Test with realistic data volumes

### Production Environment
- Kiosk Server: Docker container on VPS or cloud
- PostgreSQL: Managed database service
- Content Storage: S3-compatible storage
- Display Kiosks: Raspberry Pi with custom SD image
- Content Manager: Static build deployed to CDN
- HTTPS with Let's Encrypt certificates
- Automated backups
- Monitoring and logging

### Raspberry Pi Setup
- Create base SD card image with:
  - Raspberry Pi OS Lite
  - Electron kiosk app pre-installed
  - Auto-start on boot configuration
  - Read-only filesystem (optional, for stability)
  - Easy first-time configuration (QR code or config file)

---

## Risk Mitigation

### Technical Risks
- **Risk:** Raspberry Pi performance issues with complex content
  - **Mitigation:** Content validation and optimization, hardware requirements testing
- **Risk:** Network disconnections causing display interruptions
  - **Mitigation:** Robust caching, graceful degradation, auto-reconnect
- **Risk:** Content synchronization issues across multiple kiosks
  - **Mitigation:** Atomic updates, versioning, conflict resolution

### Project Risks
- **Risk:** Scope creep delaying MVP
  - **Mitigation:** Strict adherence to phase boundaries, defer non-critical features
- **Risk:** Insufficient testing causing production bugs
  - **Mitigation:** Automated testing, staged rollout, beta testing period
- **Risk:** Poor documentation hindering adoption
  - **Mitigation:** Documentation as part of definition of done, user feedback

---

## Success Criteria

### Phase 1 (MVP)
- [ ] Successfully display images and videos on Raspberry Pi
- [ ] Upload content via web interface
- [ ] Create and activate schedule
- [ ] Content transitions smoothly every N seconds
- [ ] Kiosk maintains connection and heartbeat

### Phase 2 (Multi-Kiosk)
- [ ] 10+ kiosks connected simultaneously without degradation
- [ ] Group targeting works correctly
- [ ] Real-time schedule updates received by targeted kiosks

### Phase 3 (Advanced Content)
- [ ] All content types render correctly
- [ ] Rotation system produces varied, non-repetitive playback
- [ ] Time slots override rotation at correct times
- [ ] YouTube segments play correctly with audio control

### Phase 4 (Live Data)
- [ ] Live data fetches and displays correctly
- [ ] Template variables replaced accurately
- [ ] Data caching reduces API calls
- [ ] Fallback to cached data on fetch failure

### Phase 5 (Enterprise)
- [ ] User authentication and roles work correctly
- [ ] Analytics accurately track playback
- [ ] Alerts trigger and notify correctly
- [ ] Backup and restore procedures verified

---

## Timeline Summary

| Phase | Duration | Cumulative |
|-------|----------|------------|
| Phase 1: MVP | 2-3 weeks | 3 weeks |
| Phase 2: Multi-Kiosk | 1-2 weeks | 5 weeks |
| Phase 3: Advanced Content | 2-3 weeks | 8 weeks |
| Phase 4: Live Data | 1-2 weeks | 10 weeks |
| Phase 5: Enterprise | 2-3 weeks | 13 weeks |
| Phase 6: Advanced (Optional) | 3-4 weeks | 17 weeks |

**Total for Core System (Phases 1-5): ~13 weeks**

---

## Next Steps

1. **Review this execution strategy** with stakeholders
2. **Set up development environment** (Node.js, npm, editors, Git)
3. **Begin Phase 1.1: Project Setup** - initialize the monorepo structure
4. **Start with server foundation** - get basic Express server running
5. **Iterate rapidly** - build, test, refine within each phase
6. **Deploy MVP early** - get feedback on basic functionality before building advanced features

---

## Notes

- This is a living document and should be updated as the project progresses
- Each phase should be fully tested before moving to the next
- Prioritize core functionality over polish in early phases
- Gather user feedback after MVP and adjust priorities accordingly
- Consider parallel development of independent components (server, display, manager) where possible
