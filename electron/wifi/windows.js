const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

/**
 * Get all saved WiFi networks on Windows
 * Uses: netsh wlan show profiles
 */
async function getSavedNetworks() {
  try {
    const { stdout } = await execAsync('netsh wlan show profiles', { encoding: 'utf8' });
    
    const networks = [];
    const lines = stdout.split('\n');
    
    for (const line of lines) {
      // Match lines like "    All User Profile     : NetworkName"
      const match = line.match(/All User Profile\s*:\s*(.+)/i) || 
                    line.match(/Perfil de todos los usuarios\s*:\s*(.+)/i);
      
      if (match) {
        const ssid = match[1].trim();
        if (ssid) {
          networks.push({
            ssid,
            security: 'WPA2' // We'll get actual security type later if needed
          });
        }
      }
    }
    
    return networks;
  } catch (error) {
    console.error('Error getting saved networks:', error);
    return [];
  }
}

/**
 * Scan for available WiFi networks on Windows
 * Uses: netsh wlan show networks mode=bssid
 */
async function scanNetworks() {
  try {
    const { stdout } = await execAsync('netsh wlan show networks mode=bssid', { encoding: 'utf8' });
    
    const networks = [];
    const blocks = stdout.split(/\n(?=SSID|Nombre de SSID)/i);
    
    for (const block of blocks) {
      const ssidMatch = block.match(/SSID\s*\d*\s*:\s*(.+)/i) ||
                        block.match(/Nombre de SSID\s*\d*\s*:\s*(.+)/i);
      const signalMatch = block.match(/Signal|Se.al\s*:\s*(\d+)%/i);
      const authMatch = block.match(/Authentication|Autenticaci.n\s*:\s*(.+)/i);
      
      if (ssidMatch) {
        const ssid = ssidMatch[1].trim();
        if (ssid) {
          networks.push({
            ssid,
            signal: signalMatch ? parseInt(signalMatch[1]) : 0,
            security: authMatch ? authMatch[1].trim() : 'Open'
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
 * Get password for a specific network on Windows
 * Uses: netsh wlan show profile name="X" key=clear
 */
async function getPassword(ssid) {
  try {
    const { stdout } = await execAsync(
      `netsh wlan show profile name="${ssid}" key=clear`,
      { encoding: 'utf8' }
    );
    
    // Match "Key Content" or "Contenido de la clave" (Spanish)
    const match = stdout.match(/Key Content\s*:\s*(.+)/i) ||
                  stdout.match(/Contenido de la clave\s*:\s*(.+)/i);
    
    if (match) {
      // Remove only line breaks, preserve spaces in password
      return match[1].replace(/[\r\n]+$/, '');
    }
    
    return '';
  } catch (error) {
    console.error('Error getting password:', error);
    return '';
  }
}

/**
 * Connect to a WiFi network on Windows
 * Uses: netsh wlan connect name="X"
 */
async function connectToNetwork(ssid, password) {
  try {
    // First, check if we have a profile for this network
    const { stdout: profiles } = await execAsync('netsh wlan show profiles', { encoding: 'utf8' });
    
    const hasProfile = profiles.toLowerCase().includes(ssid.toLowerCase());
    
    if (hasProfile) {
      // Connect using existing profile
      await execAsync(`netsh wlan connect name="${ssid}"`);
    } else {
      // Create a temporary profile and connect
      const profileXml = `<?xml version="1.0"?>
<WLANProfile xmlns="http://www.microsoft.com/networking/WLAN/profile/v1">
  <name>${ssid}</name>
  <SSIDConfig>
    <SSID>
      <name>${ssid}</name>
    </SSID>
  </SSIDConfig>
  <connectionType>ESS</connectionType>
  <connectionMode>auto</connectionMode>
  <MSM>
    <security>
      <authEncryption>
        <authentication>WPA2PSK</authentication>
        <encryption>AES</encryption>
        <useOneX>false</useOneX>
      </authEncryption>
      <sharedKey>
        <keyType>passPhrase</keyType>
        <protected>false</protected>
        <keyMaterial>${password}</keyMaterial>
      </sharedKey>
    </security>
  </MSM>
</WLANProfile>`;
      
      const fs = require('fs');
      const path = require('path');
      const tempPath = path.join(process.env.TEMP, `wifi_${Date.now()}.xml`);
      
      fs.writeFileSync(tempPath, profileXml);
      
      try {
        await execAsync(`netsh wlan add profile filename="${tempPath}"`);
        await execAsync(`netsh wlan connect name="${ssid}"`);
      } finally {
        // Clean up temp file
        fs.unlinkSync(tempPath);
      }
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
