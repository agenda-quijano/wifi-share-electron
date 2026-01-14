const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods to the renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Get all saved WiFi networks with passwords
  getSavedNetworks: () => ipcRenderer.invoke('wifi:getSavedNetworks'),

  // Scan for available WiFi networks nearby
  scanNetworks: () => ipcRenderer.invoke('wifi:scanNetworks'),

  // Get the password for a specific network
  getPassword: (ssid) => ipcRenderer.invoke('wifi:getPassword', ssid),

  // Connect to a WiFi network
  connectToNetwork: (ssid, password) => ipcRenderer.invoke('wifi:connect', ssid, password),

  // Platform info
  platform: process.platform
});
