const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

/**
 * Get all saved WiFi networks on macOS
 * Uses: networksetup -listpreferredwirelessnetworks
 */
async function getSavedNetworks() {
  try {
    // Get the WiFi interface name (usually en0 or en1)
    const { stdout: ifaceOutput } = await execAsync(
      'networksetup -listallhardwareports | grep -A 1 Wi-Fi | grep Device | cut -d " " -f 2'
    );
    const iface = ifaceOutput.trim() || 'en0';
    
    const { stdout } = await execAsync(
      `networksetup -listpreferredwirelessnetworks ${iface}`,
      { encoding: 'utf8' }
    );
    
    const networks = [];
    const lines = stdout.split('\n').slice(1); // Skip header line
    
    for (const line of lines) {
      const ssid = line.trim();
      if (ssid) {
        networks.push({
          ssid,
          security: 'WPA2'
        });
      }
    }
    
    return networks;
  } catch (error) {
    console.error('Error getting saved networks:', error);
    return [];
  }
}

/**
 * Scan for available WiFi networks on macOS
 * Uses: airport -s
 */
async function scanNetworks() {
  try {
    const airportPath = '/System/Library/PrivateFrameworks/Apple80211.framework/Versions/Current/Resources/airport';
    
    const { stdout } = await execAsync(`${airportPath} -s`, { encoding: 'utf8' });
    
    const networks = [];
    const lines = stdout.split('\n').slice(1); // Skip header line
    
    for (const line of lines) {
      if (!line.trim()) continue;
      
      // Parse airport output: SSID BSSID RSSI CHANNEL HT CC SECURITY
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 7) {
        const ssid = parts[0];
        const rssi = parseInt(parts[2]);
        const security = parts.slice(6).join(' ');
        
        // Convert RSSI to percentage (rough approximation)
        const signal = Math.max(0, Math.min(100, (rssi + 100) * 2));
        
        networks.push({
          ssid,
          signal,
          security: security || 'Open'
        });
      }
    }
    
    return networks;
  } catch (error) {
    console.error('Error scanning networks:', error);
    return [];
  }
}

/**
 * Get password for a specific network on macOS
 * Uses: security find-generic-password
 * Note: This will prompt for user password/TouchID
 */
async function getPassword(ssid) {
  try {
    const { stdout } = await execAsync(
      `security find-generic-password -D "AirPort network password" -a "${ssid}" -w`,
      { encoding: 'utf8' }
    );
    
    // Remove only line breaks, preserve spaces in password
    return stdout.replace(/[\r\n]+$/, '');
  } catch (error) {
    // This often fails because it requires user permission
    console.error('Error getting password (may need permission):', error);
    return '';
  }
}

/**
 * Connect to a WiFi network on macOS
 * Uses: networksetup -setairportnetwork
 */
async function connectToNetwork(ssid, password) {
  try {
    // Get the WiFi interface name
    const { stdout: ifaceOutput } = await execAsync(
      'networksetup -listallhardwareports | grep -A 1 Wi-Fi | grep Device | cut -d " " -f 2'
    );
    const iface = ifaceOutput.trim() || 'en0';
    
    await execAsync(
      `networksetup -setairportnetwork ${iface} "${ssid}" "${password}"`,
      { encoding: 'utf8' }
    );
    
    return true;
  } catch (error) {
    console.error('Error connecting to network:', error);
    return false;
  }
}

module.exports = {
  getSavedNetworks,
  scanNetworks,
  getPassword,
  connectToNetwork
};
