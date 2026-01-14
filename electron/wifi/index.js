const os = require('os');

// Import platform-specific modules
const windows = require('./windows');
const macos = require('./macos');
const linux = require('./linux');

// Get the current platform module
function getPlatformModule() {
  const platform = os.platform();
  
  switch (platform) {
    case 'win32':
      return windows;
    case 'darwin':
      return macos;
    case 'linux':
      return linux;
    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}

/**
 * Get all saved WiFi networks
 * @returns {Promise<Array<{ssid: string, security: string}>>}
 */
async function getSavedNetworks() {
  const platformModule = getPlatformModule();
  return await platformModule.getSavedNetworks();
}

/**
 * Scan for available WiFi networks
 * @returns {Promise<Array<{ssid: string, signal: number, security: string}>>}
 */
async function scanNetworks() {
  const platformModule = getPlatformModule();
  return await platformModule.scanNetworks();
}

/**
 * Get password for a specific network
 * @param {string} ssid - Network name
 * @returns {Promise<string>}
 */
async function getPassword(ssid) {
  const platformModule = getPlatformModule();
  return await platformModule.getPassword(ssid);
}

/**
 * Connect to a WiFi network
 * @param {string} ssid - Network name
 * @param {string} password - Network password
 * @returns {Promise<boolean>}
 */
async function connectToNetwork(ssid, password) {
  const platformModule = getPlatformModule();
  return await platformModule.connectToNetwork(ssid, password);
}

module.exports = {
  getSavedNetworks,
  scanNetworks,
  getPassword,
  connectToNetwork
};
