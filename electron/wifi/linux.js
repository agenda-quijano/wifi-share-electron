const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');

const execAsync = promisify(exec);

/**
 * Get all saved WiFi networks on Linux
 * Uses: nmcli connection show --type wifi
 */
async function getSavedNetworks() {
  try {
    const { stdout } = await execAsync(
      'nmcli -t -f NAME,TYPE connection show',
      { encoding: 'utf8' }
    );
    
    const networks = [];
    const lines = stdout.split('\n');
    
    for (const line of lines) {
      const [name, type] = line.split(':');
      if (type === '802-11-wireless' && name) {
        networks.push({
          ssid: name.trim(),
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
 * Scan for available WiFi networks on Linux
 * Uses: nmcli device wifi list
 */
async function scanNetworks() {
  try {
    // Rescan first
    await execAsync('nmcli device wifi rescan').catch(() => {});
    
    const { stdout } = await execAsync(
      'nmcli -t -f SSID,SIGNAL,SECURITY device wifi list',
      { encoding: 'utf8' }
    );
    
    const networks = [];
    const lines = stdout.split('\n');
    
    for (const line of lines) {
      if (!line.trim()) continue;
      
      const parts = line.split(':');
      if (parts.length >= 3) {
        const ssid = parts[0];
        const signal = parseInt(parts[1]) || 0;
        const security = parts[2] || 'Open';
        
        if (ssid) {
          networks.push({
            ssid,
            signal,
            security
          });
        }
      }
    }
    
    return networks;
  } catch (error) {
    console.error('Error scanning networks:', error);
    return [];
  }
}

/**
 * Get password for a specific network on Linux
 * Reads from NetworkManager connection files
 */
async function getPassword(ssid) {
  try {
    // Try using nmcli first
    const { stdout } = await execAsync(
      `nmcli -s -g 802-11-wireless-security.psk connection show "${ssid}"`,
      { encoding: 'utf8' }
    );
    
    // Remove only line breaks, preserve spaces in password
    const password = stdout.replace(/[\r\n]+$/, '');
    if (password) {
      return password;
    }
    
    // Fallback: Try reading from connection file
    const connectionsPath = '/etc/NetworkManager/system-connections/';
    const files = fs.readdirSync(connectionsPath);
    
    for (const file of files) {
      if (file.includes(ssid)) {
        const content = fs.readFileSync(path.join(connectionsPath, file), 'utf8');
        const match = content.match(/psk=(.+)/);
        if (match) {
          return match[1].trim();
        }
      }
    }
    
    return '';
  } catch (error) {
    console.error('Error getting password:', error);
    return '';
  }
}

/**
 * Connect to a WiFi network on Linux
 * Uses: nmcli device wifi connect
 */
async function connectToNetwork(ssid, password) {
  try {
    if (password) {
      await execAsync(
        `nmcli device wifi connect "${ssid}" password "${password}"`,
        { encoding: 'utf8' }
      );
    } else {
      await execAsync(
        `nmcli device wifi connect "${ssid}"`,
        { encoding: 'utf8' }
      );
    }
    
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
