# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

The kiosk system is a digital signage solution consisting of three components:

1. **Display Kiosk**: Client application that displays content on monitors at full screen resolution. Designed to run on devices like Raspberry Pi. Supports multiple content types: text (Markdown), images, webpages, slideware with transitions, and videos.

2. **Kiosk Server**: Backend server that serves content to multiple display kiosks simultaneously.

3. **Kiosk Content Manager**: Web-based management interface for controlling what content is displayed on which kiosks.

## System Architecture

### Multi-Kiosk Support
- One kiosk server serves multiple display kiosks
- Content can be targeted to individual kiosks, groups of kiosks, or all kiosks
- Each display kiosk maintains a connection to the kiosk server

### Content Programming Model
Content is managed similar to radio station programming:
- **Heavy rotation**: Frequently displayed content
- **Light rotation**: Occasionally displayed content
- **Time-based programming**: Different content for different times of day

### Live Data Integration
The system supports dynamic data fetched at display time:
- Live data sources (e.g., temperature, weather) can be embedded in display screens
- Data fetching can be handled by either the kiosk server or display kiosk
- Data is integrated into the display content at render time

### Video Content Control
The system provides granular video playback control:
- Play partial or complete videos
- Audio on/off control
- Support for video segments (e.g., specific sections of YouTube videos)

## Development Considerations

When implementing this system, consider:

- **Display Kiosk**: Needs to be lightweight for resource-constrained devices (Raspberry Pi), handle reconnection if server connection drops, and support full-screen rendering of diverse content types
- **Kiosk Server**: Must handle concurrent connections from multiple display kiosks, implement efficient content delivery, and manage content scheduling/rotation logic
- **Content Manager**: Requires user-friendly interface for content upload/organization, kiosk grouping/targeting, scheduling controls, and live data source configuration
