const WebSocket = require('ws');
const { marked } = require('marked');
const fs = require('fs');
const path = require('path');

// Configuration
const SERVER_URL = process.env.SERVER_URL || 'ws://localhost:3000/ws';
const KIOSK_ID = localStorage.getItem('kioskId') || null;
const KIOSK_NAME = process.env.KIOSK_NAME || 'Display Kiosk';

// State
let ws = null;
let currentPlaylist = [];
let currentIndex = 0;
let displayTimer = null;
let reconnectTimer = null;
let heartbeatInterval = null;

// Collection state
let collectionTimer = null;
let currentCollectionIndex = 0;

// DOM elements
const contentDisplay = document.getElementById('content-display');
const connectionStatus = document.getElementById('connection-status');
const kioskIdDisplay = document.getElementById('kiosk-id');

// Initialize
function init() {
  connectToServer();
}

function connectToServer() {
  updateConnectionStatus('connecting');

  try {
    ws = new WebSocket(SERVER_URL);

    ws.on('open', () => {
      console.log('Connected to server');
      updateConnectionStatus('connected');

      // Register kiosk
      ws.send(JSON.stringify({
        type: 'register',
        kioskId: KIOSK_ID,
        name: KIOSK_NAME
      }));

      // Start heartbeat
      if (heartbeatInterval) clearInterval(heartbeatInterval);
      heartbeatInterval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'heartbeat' }));
        }
      }, 10000);
    });

    ws.on('message', (data) => {
      handleMessage(JSON.parse(data.toString()));
    });

    ws.on('close', () => {
      console.log('Disconnected from server');
      updateConnectionStatus('disconnected');
      if (heartbeatInterval) clearInterval(heartbeatInterval);

      // Attempt to reconnect
      reconnectTimer = setTimeout(() => {
        console.log('Attempting to reconnect...');
        connectToServer();
      }, 5000);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      updateConnectionStatus('disconnected');
    });

  } catch (error) {
    console.error('Connection error:', error);
    updateConnectionStatus('disconnected');
    reconnectTimer = setTimeout(connectToServer, 5000);
  }
}

function handleMessage(message) {
  console.log('Received message:', message.type);

  switch (message.type) {
    case 'registered':
      const kioskId = message.kioskId;
      localStorage.setItem('kioskId', kioskId);
      kioskIdDisplay.textContent = `ID: ${kioskId.slice(0, 8)}`;
      console.log('Registered with ID:', kioskId);
      break;

    case 'content_update':
      console.log('Content update received:', message.content);
      currentPlaylist = message.content;
      currentIndex = 0;
      displayNextContent();
      break;

    case 'heartbeat_ack':
      // Heartbeat acknowledged
      break;
  }
}

function displayNextContent() {
  if (currentPlaylist.length === 0) {
    displayPlaceholder();
    return;
  }

  // Clear any existing timers
  if (displayTimer) clearTimeout(displayTimer);
  if (collectionTimer) clearTimeout(collectionTimer);
  currentCollectionIndex = 0;

  const content = currentPlaylist[currentIndex];
  console.log('Displaying content:', content);

  displayContent(content);

  // Notify server that content is being displayed
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({
      type: 'content_displayed',
      contentId: content.id
    }));
  }

  // For collections, the displayCollection function handles its own timing
  if (content.type === 'collection') {
    // Collection manages its own timing and will call advanceToNextPlaylistItem when done
    return;
  }

  // Schedule next content based on rotation weight
  let duration = content.duration * 1000;

  // Adjust duration based on rotation (heavy rotation = shorter cycle)
  if (content.rotation === 'heavy') {
    duration *= 0.7; // Show more frequently
  } else if (content.rotation === 'light') {
    duration *= 1.5; // Show less frequently
  }

  displayTimer = setTimeout(() => {
    currentIndex = (currentIndex + 1) % currentPlaylist.length;
    displayNextContent();
  }, duration);
}

function advanceToNextPlaylistItem() {
  if (collectionTimer) clearTimeout(collectionTimer);
  currentIndex = (currentIndex + 1) % currentPlaylist.length;
  displayNextContent();
}

function displayContent(content) {
  // Clear previous content
  contentDisplay.innerHTML = '';

  try {
    switch (content.type) {
      case 'image':
        displayImage(content);
        break;
      case 'markdown':
        displayMarkdown(content);
        break;
      case 'webpage':
        displayWebpage(content);
        break;
      case 'video':
        displayVideo(content);
        break;
      case 'collection':
        displayCollection(content);
        break;
      default:
        showError(`Unsupported content type: ${content.type}`);
    }
  } catch (error) {
    console.error('Error displaying content:', error);
    showError('Failed to display content');
  }
}

function displayImage(content) {
  const img = document.createElement('img');
  img.src = getContentUrl(content);
  img.onerror = () => showError('Failed to load image');
  contentDisplay.appendChild(img);
}

function displayMarkdown(content) {
  const container = document.createElement('div');
  container.className = 'markdown-content';

  if (content.filePath) {
    // Load markdown from file
    const fullPath = path.join(SERVER_URL.replace('ws://', 'http://').replace('/ws', ''), content.filePath);
    fetch(fullPath)
      .then(res => res.text())
      .then(markdown => {
        container.innerHTML = marked.parse(markdown);
      })
      .catch(err => {
        showError('Failed to load markdown');
      });
  } else if (content.metadata && content.metadata.markdown) {
    container.innerHTML = marked.parse(content.metadata.markdown);
  }

  contentDisplay.appendChild(container);
}

function displayWebpage(content) {
  const webview = document.createElement('webview');
  webview.src = content.url || getContentUrl(content);
  webview.style.width = '100%';
  webview.style.height = '100%';

  // Handle loading errors
  webview.addEventListener('did-fail-load', (event) => {
    if (event.errorCode !== -3) { // -3 is ERR_ABORTED, which is normal
      console.error('Failed to load webpage:', event.errorDescription);
      showError(`Failed to load webpage: ${event.errorDescription}`);
    }
  });

  // Handle when page blocks embedding
  webview.addEventListener('did-finish-load', () => {
    console.log('Webpage loaded successfully');
  });

  contentDisplay.appendChild(webview);
}

function displayVideo(content) {
  const video = document.createElement('video');
  video.src = getContentUrl(content);
  video.autoplay = true;

  const metadata = content.metadata || {};

  // Handle audio setting
  if (metadata.muted === true) {
    video.muted = true;
  }

  // Handle video segment (start/end times)
  if (metadata.startTime) {
    video.currentTime = metadata.startTime;
  }

  if (metadata.endTime) {
    video.addEventListener('timeupdate', () => {
      if (video.currentTime >= metadata.endTime) {
        video.pause();
        // Move to next content
        currentIndex = (currentIndex + 1) % currentPlaylist.length;
        displayNextContent();
      }
    });
  }

  video.onerror = () => showError('Failed to load video');
  contentDisplay.appendChild(video);
}

function displayCollection(content) {
  const metadata = content.metadata || {};
  const images = metadata.images || [];
  const displayDuration = (metadata.displayDuration || 5) * 1000;

  if (images.length === 0) {
    showError('Collection has no images');
    advanceToNextPlaylistItem();
    return;
  }

  // Sort images by order
  const sortedImages = [...images].sort((a, b) => a.order - b.order);

  // Reset collection index
  currentCollectionIndex = 0;

  function showCollectionImage() {
    if (currentCollectionIndex >= sortedImages.length) {
      // Collection complete, advance to next playlist item
      console.log('Collection complete, advancing to next item');
      advanceToNextPlaylistItem();
      return;
    }

    const imageData = sortedImages[currentCollectionIndex];
    const serverUrl = SERVER_URL.replace('ws://', 'http://').replace('/ws', '');
    const imageUrl = `${serverUrl}${imageData.filePath}`;

    console.log(`Showing collection image ${currentCollectionIndex + 1}/${sortedImages.length}: ${imageData.originalName}`);

    // Create container for fade effect
    const container = document.createElement('div');
    container.className = 'collection-container';

    const img = document.createElement('img');
    img.src = imageUrl;
    img.className = 'collection-image fade-in';
    img.onerror = () => {
      console.error('Failed to load collection image:', imageUrl);
      // Skip to next image on error
      currentCollectionIndex++;
      showCollectionImage();
    };

    // Clear previous content and add new image
    contentDisplay.innerHTML = '';
    container.appendChild(img);
    contentDisplay.appendChild(container);

    // Schedule next image
    currentCollectionIndex++;
    collectionTimer = setTimeout(showCollectionImage, displayDuration);
  }

  // Start showing images
  showCollectionImage();
}

function displayPlaceholder() {
  contentDisplay.innerHTML = '<div class="loading">Waiting for content...</div>';
}

function showError(message) {
  contentDisplay.innerHTML = `<div class="error-message">${message}</div>`;
}

function getContentUrl(content) {
  if (content.url) {
    return content.url;
  }
  if (content.filePath) {
    const serverUrl = SERVER_URL.replace('ws://', 'http://').replace('/ws', '');
    return `${serverUrl}${content.filePath}`;
  }
  return '';
}

function updateConnectionStatus(status) {
  connectionStatus.className = status;
  connectionStatus.textContent = status.charAt(0).toUpperCase() + status.slice(1);
}

// Start the application
init();
