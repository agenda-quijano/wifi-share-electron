/**
 * WiFi Share - QR Generator Module
 * Handles QR code generation for WiFi networks
 */

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initQRGenerator();
});

/**
 * Initialize QR Generator
 */
function initQRGenerator() {
  // Security type change handler
  const securitySelect = document.getElementById('qrSecurity');
  const passwordField = document.getElementById('passwordField');
  
  securitySelect.addEventListener('change', () => {
    if (securitySelect.value === 'nopass') {
      passwordField.classList.add('hidden');
    } else {
      passwordField.classList.remove('hidden');
    }
  });
  
  // Toggle password visibility
  const toggleBtn = document.getElementById('togglePassword');
  const passwordInput = document.getElementById('qrPassword');
  
  toggleBtn.addEventListener('click', () => {
    if (passwordInput.type === 'password') {
      passwordInput.type = 'text';
      toggleBtn.innerHTML = `
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
        </svg>
      `;
    } else {
      passwordInput.type = 'password';
      toggleBtn.innerHTML = `
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
        </svg>
      `;
    }
  });
  
  // Generate QR button
  document.getElementById('generateQrBtn').addEventListener('click', generateQR);
  
  // Download QR button
  document.getElementById('downloadQrBtn').addEventListener('click', downloadQR);
  
  // Copy QR button
  document.getElementById('copyQrBtn').addEventListener('click', copyQRToClipboard);
}

/**
 * Generate QR code from form inputs
 */
function generateQR() {
  const ssid = document.getElementById('qrSsid').value.trim();
  const security = document.getElementById('qrSecurity').value;
  // Don't trim password - it may contain intentional spaces
  const password = document.getElementById('qrPassword').value;
  
  if (!ssid) {
    showToast('Ingresa el nombre de la red', 'error');
    return;
  }
  
  if (security !== 'nopass' && !password) {
    showToast('Ingresa la contrasena', 'error');
    return;
  }
  
  // Store in state
  AppState.selectedNetwork = { ssid, password, security };
  
  // Generate QR
  generateQRCode(ssid, password, security);
  
  // Show preview
  document.getElementById('qrPreview').classList.remove('hidden');
  
  showToast('Codigo QR generado', 'success');
}

/**
 * Generate WiFi QR code on canvas
 * @param {string} ssid - Network name
 * @param {string} password - Network password
 * @param {string} security - Security type (WPA, WEP, nopass)
 */
function generateQRCode(ssid, password, security = 'WPA') {
  console.log('=== generateQRCode called ===');
  console.log('SSID:', ssid);
  console.log('Password:', password);
  console.log('Security:', security);
  
  const canvas = document.getElementById('qrCanvas');
  console.log('Canvas element:', canvas);
  
  // Create WiFi QR string format
  const wifiString = createWifiString(ssid, password, security);
  console.log('WiFi String:', wifiString);
  
  // Check if QRCode is available
  console.log('QRCode library:', typeof QRCode);
  console.log('QRCode object:', QRCode);
  
  if (typeof QRCode === 'undefined') {
    console.error('QRCode library not loaded!');
    showToast('Libreria QR no cargada', 'error');
    return;
  }
  
  if (!canvas) {
    console.error('Canvas element not found!');
    showToast('Canvas no encontrado', 'error');
    return;
  }
  
  // Generate QR code using qrcode library
  console.log('Calling QRCode.toCanvas...');
  
  try {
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
        console.error('Error generating QR code:', error);
        showToast('Error al generar QR', 'error');
      } else {
        console.log('QR code generated successfully!');
      }
    });
  } catch (e) {
    console.error('Exception generating QR:', e);
    showToast('Excepcion al generar QR', 'error');
  }
}

/**
 * Create WiFi QR string
 * @param {string} ssid - Network name
 * @param {string} password - Network password
 * @param {string} security - Security type
 * @returns {string} WiFi QR format string
 */
function createWifiString(ssid, password, security = 'WPA') {
  // Escape special characters in SSID and password
  const escapedSsid = escapeWifiString(ssid);
  const escapedPassword = escapeWifiString(password);
  
  // Determine security type
  let secType = 'WPA';
  if (security === 'nopass' || !password) {
    secType = 'nopass';
  } else if (security.toUpperCase().includes('WEP')) {
    secType = 'WEP';
  }
  
  // Build the string
  if (secType === 'nopass') {
    return `WIFI:S:${escapedSsid};T:nopass;;`;
  }
  
  return `WIFI:S:${escapedSsid};T:${secType};P:${escapedPassword};;`;
}

/**
 * Escape special characters for WiFi QR format
 * @param {string} str - String to escape
 * @returns {string} Escaped string
 */
function escapeWifiString(str) {
  if (!str) return '';
  
  return str
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/:/g, '\\:')
    .replace(/"/g, '\\"');
}

/**
 * Download QR code as PNG image
 */
function downloadQR() {
  const canvas = document.getElementById('qrCanvas');
  const ssid = AppState.selectedNetwork?.ssid || 'wifi';
  
  // Create download link
  const link = document.createElement('a');
  link.download = `wifi-${ssid.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  
  showToast('QR descargado', 'success');
}

/**
 * Copy QR code to clipboard as image
 */
async function copyQRToClipboard() {
  const canvas = document.getElementById('qrCanvas');
  
  try {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob })
    ]);
    
    showToast('QR copiado al portapapeles', 'success');
  } catch (error) {
    console.error('Error copying QR:', error);
    
    // Fallback: copy WiFi string
    const wifiString = createWifiString(
      AppState.selectedNetwork?.ssid || '',
      AppState.selectedNetwork?.password || '',
      AppState.selectedNetwork?.security || 'WPA'
    );
    
    await navigator.clipboard.writeText(wifiString);
    showToast('Texto WiFi copiado', 'success');
  }
}
