# Session Notes - Kiosk Project

## Important Context (Read this after conversation compaction!)

### Network Configuration
- **Pi IP Address**: 10.10.10.158
- **Mac (Server) IP Address**: 10.10.1.56
- **Server WebSocket URL**: `ws://10.10.1.56:3000/ws`

---

## Raspberry Pi Deployment Guide

### Pi Environment
- **OS**: Raspberry Pi OS with Wayland
- **Display Server**: labwc (Wayland compositor) - NOT X11
- **Wayland socket**: `/run/user/1000/wayland-0`
- **User**: roger

### Critical: Electron on Wayland
The Pi runs Wayland (labwc), not X11. Electron requires specific flags to work:

```bash
# Required environment variables
XDG_RUNTIME_DIR=/run/user/1000
WAYLAND_DISPLAY=wayland-0

# Required Electron flags
--enable-features=UseOzonePlatform
--ozone-platform=wayland
```

### Working Kiosk Start Command
```bash
cd ~/kiosk-display/packages/display-kiosk && \
XDG_RUNTIME_DIR=/run/user/1000 \
WAYLAND_DISPLAY=wayland-0 \
SERVER_URL='ws://10.10.1.56:3000/ws' \
KIOSK_NAME='Pi 1' \
~/kiosk-display/node_modules/.bin/electron \
--enable-features=UseOzonePlatform \
--ozone-platform=wayland . &
```

**Key points:**
1. Use the electron binary directly from root `node_modules` (not package-level)
2. Must set both `XDG_RUNTIME_DIR` and `WAYLAND_DISPLAY`
3. Pass Ozone flags directly to electron binary (not via npm)
4. `SERVER_URL` must point to the Mac's IP address

### Autostart Configuration
File: `~/.config/labwc/autostart`
```bash
# Kiosk display autostart
sleep 5
XDG_RUNTIME_DIR=/run/user/1000 WAYLAND_DISPLAY=wayland-0 SERVER_URL='ws://10.10.1.56:3000/ws' KIOSK_NAME='Pi 1' /home/roger/kiosk-display/node_modules/.bin/electron --enable-features=UseOzonePlatform --ozone-platform=wayland /home/roger/kiosk-display/packages/display-kiosk >> ~/kiosk.log 2>&1 &
```

### Common Errors and Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "Missing X server or $DISPLAY" | Using X11 instead of Wayland | Set `WAYLAND_DISPLAY=wayland-0` and use Ozone flags |
| "close object: Invalid argument" | Benign Wayland warning | Ignore - doesn't affect functionality |
| Blank screen, no content | Wrong SERVER_URL | Update SERVER_URL to Mac's current IP |
| "Unsupported type: collection" | Old client.js on Pi | Re-deploy updated client.js |

### Deploying Updates to Pi
From local machine with SSH access:
```bash
# Copy updated files
scp packages/display-kiosk/src/renderer/client.js roger@10.10.10.158:~/kiosk-display/packages/display-kiosk/src/renderer/

# Restart kiosk
ssh roger@10.10.10.158 "pkill -f electron; sleep 2; cd ~/kiosk-display/packages/display-kiosk && XDG_RUNTIME_DIR=/run/user/1000 WAYLAND_DISPLAY=wayland-0 SERVER_URL='ws://10.10.1.56:3000/ws' KIOSK_NAME='Pi 1' ~/kiosk-display/node_modules/.bin/electron --enable-features=UseOzonePlatform --ozone-platform=wayland . &"
```

### Logs
- Kiosk output: `~/kiosk.log`
- Check with: `tail -f ~/kiosk.log`

---

## Recently Completed Features
- Content rename feature (ContentEditModal.jsx)
- Schedule edit feature (ScheduleEditModal.jsx)
- Pause/Resume schedules
- Fixed sql.js undefined binding bug in schedules.js
- Collection content type support in client.js
- Wayland/labwc compatibility for Raspberry Pi
