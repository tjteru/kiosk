const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    fullscreen: true,
    kiosk: true,
    frame: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false, // Allow loading local files and remote content
      webviewTag: true // Enable webview for loading external websites
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  // Prevent window from being closed accidentally
  mainWindow.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      // In production, you might want to require a special key combination
    }
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });

  // Suppress certificate parsing warnings (cosmetic errors only)
  app.commandLine.appendSwitch('ignore-certificate-errors');

  // Block ads and trackers to reduce noise and improve performance
  const { session } = require('electron');
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['*://*.googlesyndication.com/*', '*://*.doubleclick.net/*', '*://*.google-analytics.com/*'] }, (details, callback) => {
    callback({ cancel: true });
  });
});

app.on('window-all-closed', () => {
  // For kiosk mode, always quit when window closes on all platforms
  app.quit();
});

// Allow quitting the app with Ctrl+Q or Cmd+Q
app.on('before-quit', () => {
  app.isQuitting = true;
});
