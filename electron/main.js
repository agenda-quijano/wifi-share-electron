const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const wifi = require('./wifi');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 970,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../src/assets/icons/icon.png'),
    titleBarStyle: 'hiddenInset',
    show: false
  });

  mainWindow.loadFile(path.join(__dirname, '../src/index.html'));

  // Show window when ready to avoid flickering
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open DevTools in development
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

// App lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ============================================
// IPC Handlers - WiFi Operations
// ============================================

// Get all saved WiFi networks
ipcMain.handle('wifi:getSavedNetworks', async () => {
  try {
    return await wifi.getSavedNetworks();
  } catch (error) {
    console.error('Error getting saved networks:', error);
    return { error: error.message };
  }
});

// Scan available WiFi networks
ipcMain.handle('wifi:scanNetworks', async () => {
  try {
    return await wifi.scanNetworks();
  } catch (error) {
    console.error('Error scanning networks:', error);
    return { error: error.message };
  }
});

// Get password for a specific network
ipcMain.handle('wifi:getPassword', async (event, ssid) => {
  try {
    return await wifi.getPassword(ssid);
  } catch (error) {
    console.error('Error getting password:', error);
    return { error: error.message };
  }
});

// Connect to a WiFi network
ipcMain.handle('wifi:connect', async (event, ssid, password) => {
  try {
    return await wifi.connectToNetwork(ssid, password);
  } catch (error) {
    console.error('Error connecting to network:', error);
    return { error: error.message };
  }
});
