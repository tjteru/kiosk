# Kiosk System - Quick Start Guide

This guide will get you up and running with the Kiosk System in 5 minutes.

## Prerequisites

- Node.js 18 or higher
- npm (comes with Node.js)
- A modern web browser (Chrome, Firefox, Edge, or Safari)

## Step 1: Install Dependencies (2 minutes)

```bash
# Clone the repository (if you haven't already)
git clone <repository-url>
cd kiosk

# Install all dependencies for all packages
npm install
```

This installs dependencies for:
- Server (Node.js backend)
- Content Manager (React web app)
- Display Kiosk (Electron app)
- Shared types (TypeScript definitions)

## Step 2: Start the Server (30 seconds)

Open a terminal and run:

```bash
npm run server
```

You should see:
```
Kiosk Server running on port 3000
WebSocket server available at ws://localhost:3000/ws
```

**Keep this terminal open.**

## Step 3: Start the Content Manager (30 seconds)

Open a **new terminal** and run:

```bash
npm run manager
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

Open your browser to **http://localhost:5173** (or the port shown).

**Keep this terminal open.**

## Step 4: Start a Display Kiosk (30 seconds)

Open a **third terminal** and run:

```bash
npm run display
```

An Electron window will open in fullscreen showing "Waiting for content..."

The kiosk will automatically connect to the server and register itself.

## Step 5: Upload Your First Content (1 minute)

1. In your web browser (Content Manager), click on **"Content"** in the navigation
2. Click **"Upload Content"** button
3. Fill in the form:
   - **Title**: "My First Image"
   - **Type**: Select "Image"
   - **File**: Choose an image from your computer (JPG or PNG)
   - **Duration**: 10 (seconds)
4. Click **"Upload"**

You should see your content in the list!

## Step 6: Create a Schedule (1 minute)

1. Click on **"Schedules"** in the navigation
2. Click **"Create Schedule"** button
3. Fill in the form:
   - **Content**: Select "My First Image" from the dropdown
   - **Target Type**: Select "All Kiosks"
   - **Rotation Weight**: Select "Normal"
4. Click **"Create"**

**Within seconds, your image will appear on the Display Kiosk!**

## Step 7: Add More Content (Optional)

Try adding different types of content:

### Add a Video

1. Go to Content → Upload Content
2. Select Type: "Video"
3. Upload an MP4 or WebM video file
4. Optional: Set start/end times to play only a segment
5. Create a schedule for it

### Add a Webpage

1. Go to Content → Upload Content
2. Select Type: "Webpage"
3. Enter a URL (e.g., `https://wikipedia.org`)
4. Set duration
5. Create a schedule for it

### Add Markdown Text

1. Go to Content → Upload Content
2. Select Type: "Markdown"
3. Upload a .md file or write markdown in the text area
4. Create a schedule for it

## Multiple Kiosks

Want to test multiple kiosks?

Open **another terminal** and run:

```bash
npm run display
```

A second kiosk window will open. Both kiosks will show the same content (since you scheduled to "All Kiosks").

## Understanding Rotation Weights

Edit one of your schedules:

- **Heavy Rotation**: Content appears 30% more frequently
- **Normal Rotation**: Standard frequency
- **Light Rotation**: Content appears 30% less frequently

## Next Steps

Now that you have the basics working, explore:

1. **Kiosk Groups**: Group kiosks by location (Lobby, Conference Room, etc.)
2. **Targeted Schedules**: Send different content to different groups
3. **Time-Based Scheduling**: Show breakfast menu 7-11am, lunch menu 11am-2pm
4. **Video Segments**: Play specific sections of videos
5. **Dashboard**: Monitor all kiosks and content

## Common Issues

### Display Kiosk shows "Disconnected"

- Make sure the server is running (`npm run server`)
- Check the server terminal for errors

### Content Manager can't connect to server

- Make sure the server is running on port 3000
- Check for firewall blocking localhost connections

### Uploaded content doesn't display

- Make sure you created a schedule for the content
- Check that the schedule is targeting the right kiosk (or "All Kiosks")
- Check the server terminal for errors

### How do I quit the Display Kiosk?

Press `Cmd+Q` (Mac) or `Ctrl+Q` (Windows/Linux)

## Development Mode

For development with live reload:

```bash
# Terminal 1: Server with auto-reload
cd packages/server
npm run dev

# Terminal 2: Content Manager with hot module reload
cd packages/content-manager
npm run dev

# Terminal 3: Display Kiosk with DevTools
cd packages/display-kiosk
NODE_ENV=development npm run dev
```

## What's Next?

- Read the full [README.md](./README.md) for detailed documentation
- Review [kiosk.md](./kiosk.md) for the complete system specification
- Check [todo.md](./todo.md) for the implementation roadmap and future features

## Getting Help

- Check the main [README.md](./README.md) for troubleshooting
- Review error messages in the terminal
- Check browser console for errors (F12 or Cmd+Option+I)

---

**Congratulations! You now have a working digital signage system.**
