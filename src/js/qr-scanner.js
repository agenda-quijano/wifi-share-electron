/**
 * WiFi Share - QR Scanner Module
 * Handles QR code scanning from camera and images
 */

let html5QrCode = null;
let isScanning = false;

// Initialize scanner when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initScanner();
});

/**
 * Initialize QR scanner
 */
function initScanner() {
  // Camera button
  document.getElementById('scanCameraBtn').addEventListener('click', startCameraScanner);
  
  // File button
  document.getElementById('scanFileBtn').addEventListener('click', () => {
    document.getElementById('qrFileInput').click();
  });
  
  // File input change
  document.getElementById('qrFileInput').addEventListener('change', handleFileUpload);
  
  // Stop camera button
  document.getElementById('stopCameraBtn').addEventListener('click', stopCameraScanner);
  
  // Copy scanned password
  document.getElementById('copyScannedPassword').addEventListener('click', copyScannedPassword);
  
  // Connect to scanned network
  document.getElementById('connectScannedBtn').addEventListener('click', connectToScannedNetwork);
  
  // New scan button
  document.getElementById('newScanBtn').addEventListener('click', resetScanner);
}

/**
 * Start camera scanner
 */
async function startCameraScanner() {
  const cameraPreview = document.getElementById('cameraPreview');
  const scanResult = document.getElementById('scanResult');
  
  // Hide result, show camera
  scanResult.classList.add('hidden');
  cameraPreview.classList.remove('hidden');
  
  try {
    html5QrCode = new Html5Qrcode('qrReader');
    
    await html5QrCode.start(
      { facingMode: 'environment' },
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1
      },
      onScanSuccess,
      onScanError
    );
    
    isScanning = true;
    showToast('Camara iniciada', 'info');
  } catch (error) {
    console.error('Error starting scanner:', error);
    showToast('Error al acceder a la camara', 'error');
    cameraPreview.classList.add('hidden');
  }
}

/**
 * Stop camera scanner
 */
async function stopCameraScanner() {
  if (html5QrCode && isScanning) {
    try {
      await html5QrCode.stop();
      html5QrCode = null;
      isScanning = false;
      
      document.getElementById('cameraPreview').classList.add('hidden');
      showToast('Camara detenida', 'info');
    } catch (error) {
      console.error('Error stopping scanner:', error);
    }
  }
}

/**
 * Handle file upload for QR scanning
 * @param {Event} event - File input change event
 */
async function handleFileUpload(event) {
  const file = event.target.files[0];
  
  if (!file) return;
  
  try {
    const tempScanner = new Html5Qrcode('qrReader');
    
    const result = await tempScanner.scanFile(file, true);
    
    onScanSuccess(result);
    
    await tempScanner.clear();
  } catch (error) {
    console.error('Error scanning file:', error);
    showToast('No se pudo leer el codigo QR', 'error');
  }
  
  // Reset file input
  event.target.value = '';
}

/**
 * Handle successful QR scan
 * @param {string} decodedText - Decoded QR content
 */
function onScanSuccess(decodedText) {
  console.log('QR scanned:', decodedText);
  
  // Parse WiFi QR format
  const wifiData = parseWifiQR(decodedText);
  
  if (wifiData) {
    // Stop scanner if running
    if (isScanning) {
      stopCameraScanner();
    }
    
    // Store in state
    AppState.selectedNetwork = wifiData;
    
    // Show result
    showScanResult(wifiData);
    
    showToast(`Red encontrada: ${wifiData.ssid}`, 'success');
  } else {
    showToast('QR no es una red WiFi valida', 'error');
  }
}

/**
 * Handle scan error (called frequently, only log actual errors)
 * @param {string} errorMessage - Error message
 */
function onScanError(errorMessage) {
  // Only log non-trivial errors
  if (!errorMessage.includes('No QR code found')) {
    console.warn('Scan error:', errorMessage);
  }
}

/**
 * Parse WiFi QR code string
 * @param {string} text - QR code text
 * @returns {Object|null} Parsed WiFi data or null
 */
function parseWifiQR(text) {
  if (!text.startsWith('WIFI:')) {
    return null;
  }
  
  const result = {
    ssid: '',
    password: '',
    security: 'WPA'
  };
  
  // Extract SSID
  const ssidMatch = text.match(/S:([^;]*)/);
  if (ssidMatch) {
    result.ssid = unescapeWifiString(ssidMatch[1]);
  }
  
  // Extract password
  const passwordMatch = text.match(/P:([^;]*)/);
  if (passwordMatch) {
    result.password = unescapeWifiString(passwordMatch[1]);
  }
  
  // Extract security type
  const securityMatch = text.match(/T:([^;]*)/);
  if (securityMatch) {
    result.security = securityMatch[1].toUpperCase();
  }
  
  return result.ssid ? result : null;
}

/**
 * Unescape WiFi QR string
 * @param {string} str - Escaped string
 * @returns {string} Unescaped string
 */
function unescapeWifiString(str) {
  if (!str) return '';
  
  return str
    .replace(/\\;/g, ';')
    .replace(/\\,/g, ',')
    .replace(/\\:/g, ':')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

/**
 * Show scan result in UI
 * @param {Object} wifiData - Parsed WiFi data
 */
function showScanResult(wifiData) {
  const resultDiv = document.getElementById('scanResult');
  const cameraPreview = document.getElementById('cameraPreview');
  
  // Hide camera, show result
  cameraPreview.classList.add('hidden');
  resultDiv.classList.remove('hidden');
  
  // Fill in data
  document.getElementById('scannedSsid').textContent = wifiData.ssid;
  document.getElementById('scannedSecurity').textContent = wifiData.security || 'WPA';
  document.getElementById('scannedPassword').textContent = wifiData.password || '(sin contrasena)';
}

/**
 * Copy scanned password to clipboard
 */
async function copyScannedPassword() {
  const password = AppState.selectedNetwork?.password;
  
  if (!password) {
    showToast('No hay contrasena para copiar', 'error');
    return;
  }
  
  try {
    await navigator.clipboard.writeText(password);
    showToast('Contrasena copiada', 'success');
  } catch (error) {
    console.error('Error copying:', error);
    showToast('Error al copiar', 'error');
  }
}

/**
 * Connect to scanned network
 */
async function connectToScannedNetwork() {
  const network = AppState.selectedNetwork;
  
  if (!network) {
    showToast('No hay red escaneada', 'error');
    return;
  }
  
  await connectToNetwork(network.ssid, network.password);
}

/**
 * Reset scanner to initial state
 */
function resetScanner() {
  document.getElementById('scanResult').classList.add('hidden');
  document.getElementById('cameraPreview').classList.add('hidden');
  AppState.selectedNetwork = null;
}
