#!/bin/bash
# Deploy kiosk display client to Raspberry Pi
# Run this from your local machine (not from Claude's sandbox)

PI_HOST="${PI_HOST:-roger@192.168.1.10}"
PI_KIOSK_DIR="${PI_KIOSK_DIR:-~/kiosk-display}"

echo "Deploying kiosk display to $PI_HOST..."

# Create the directory structure on the Pi
ssh $PI_HOST "mkdir -p $PI_KIOSK_DIR/packages/display-kiosk/src/renderer"

# Copy the display kiosk files
scp packages/display-kiosk/src/renderer/client.js $PI_HOST:$PI_KIOSK_DIR/packages/display-kiosk/src/renderer/
scp packages/display-kiosk/src/renderer/index.html $PI_HOST:$PI_KIOSK_DIR/packages/display-kiosk/src/renderer/
scp packages/display-kiosk/src/renderer/styles.css $PI_HOST:$PI_KIOSK_DIR/packages/display-kiosk/src/renderer/
scp packages/display-kiosk/src/main.js $PI_HOST:$PI_KIOSK_DIR/packages/display-kiosk/src/
scp packages/display-kiosk/package.json $PI_HOST:$PI_KIOSK_DIR/packages/display-kiosk/

echo "Files copied. Restarting kiosk on Pi..."

# Restart the kiosk application
ssh $PI_HOST "cd $PI_KIOSK_DIR/packages/display-kiosk && pkill -f electron || true && sleep 2 && npm start &"

echo "Deployment complete!"
