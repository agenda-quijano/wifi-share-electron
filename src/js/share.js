/**
 * WiFi Share - Share Module
 * Handles sharing WiFi credentials via WhatsApp and other methods
 */

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initShare();
});

/**
 * Initialize share functionality
 */
function initShare() {
  // Network select change
  document.getElementById('shareNetworkSelect').addEventListener('change', onShareNetworkChange);
  
  // WhatsApp share button
  document.getElementById('shareWhatsappBtn').addEventListener('click', shareViaWhatsApp);
  
  // Download QR button
  document.getElementById('downloadShareQrBtn').addEventListener('click', downloadShareQR);
  
  // Copy credentials button
  document.getElementById('copyCredentialsBtn').addEventListener('click', copyCredentials);
}

/**
 * Handle network selection change
 */
async function onShareNetworkChange() {
  const select = document.getElementById('shareNetworkSelect');
  const shareOptions = document.getElementById('shareOptions');
  const index = select.value;
  
  if (index === '') {
    shareOptions.classList.add('hidden');
    return;
  }
  
  const network = AppState.savedNetworks[parseInt(index)];
  
  if (!network) {
    shareOptions.classList.add('hidden');
    return;
  }
  
  // Get password
  let password = '';
  try {
    if (window.electronAPI) {
      password = await window.electronAPI.getPassword(network.ssid);
    } else {
      password = 'demo12345';
    }
  } catch (error) {
    console.error('Error getting password:', error);
  }
  
  // Store in state
  AppState.selectedNetwork = {
    ssid: network.ssid,
    password: password,
    security: network.security || 'WPA'
  };
  
  // Update preview
  document.getElementById('previewSsid').textContent = network.ssid;
  document.getElementById('previewSecurity').textContent = network.security || 'WPA';
  document.getElementById('previewPassword').textContent = password ? '••••••••' : '(sin contrasena)';
  
  // Generate QR in hidden canvas
  generateShareQR(network.ssid, password, network.security);
  
  // Show options
  shareOptions.classList.remove('hidden');
}

/**
 * Generate QR for sharing
 * @param {string} ssid - Network name
 * @param {string} password - Network password
 * @param {string} security - Security type
 */
function generateShareQR(ssid, password, security = 'WPA') {
  const canvas = document.getElementById('shareQrCanvas');
  const wifiString = createWifiString(ssid, password, security);
  
  QRCode.toCanvas(canvas, wifiString, {
    width: 256,
    margin: 2,
    color: {
      dark: '#1f2937',
      light: '#ffffff'
    },
    errorCorrectionLevel: 'M'
  }, function(error) {
    if (error) {
      console.error('Error generating share QR:', error);
    }
  });
}

/**
 * Share network via WhatsApp
 */
function shareViaWhatsApp() {
  const network = AppState.selectedNetwork;
  
  if (!network) {
    showToast('Selecciona una red primero', 'error');
    return;
  }
  
  // Create message with password included
  const message = encodeURIComponent(
    `📶 *WiFi: ${network.ssid}*\n\n` +
    `🔑 *Contrasena:* ${network.password || '(sin contrasena)'}\n\n` +
    `💡 Tambien puedes escanear el codigo QR que te comparto para conectarte automaticamente.\n\n` +
    `_Compartido con WiFi Share_`
  );
  
  // Open WhatsApp with pre-filled message
  const whatsappUrl = `https://wa.me/?text=${message}`;
  
  // Open in default browser
  window.open(whatsappUrl, '_blank');
  
  showToast('Abriendo WhatsApp...', 'info');
}

/**
 * Download share QR as image
 */
function downloadShareQR() {
  const network = AppState.selectedNetwork;
  
  if (!network) {
    showToast('Selecciona una red primero', 'error');
    return;
  }
  
  const canvas = document.getElementById('shareQrCanvas');
  const ssid = network.ssid;
  
  // Create download link
  const link = document.createElement('a');
  link.download = `wifi-${ssid.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  
  showToast('QR descargado', 'success');
}

/**
 * Copy credentials to clipboard
 */
async function copyCredentials() {
  const network = AppState.selectedNetwork;
  
  if (!network) {
    showToast('Selecciona una red primero', 'error');
    return;
  }
  
  const text = `📶 WiFi: ${network.ssid}\n🔐 Contrasena: ${network.password || '(sin contrasena)'}`;
  
  try {
    await navigator.clipboard.writeText(text);
    showToast('Credenciales copiadas', 'success');
  } catch (error) {
    console.error('Error copying:', error);
    showToast('Error al copiar', 'error');
  }
}
