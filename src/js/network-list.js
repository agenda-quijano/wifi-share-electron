/**
 * WiFi Share - Network List Module
 * Handles rendering and interaction with network lists
 */

/**
 * Create WiFi QR string (duplicated here for early availability)
 * @param {string} ssid - Network name
 * @param {string} password - Network password
 * @param {string} security - Security type
 * @returns {string} WiFi QR format string
 */
function createWifiString(ssid, password, security = 'WPA') {
  // Escape special characters in SSID and password
  const escapedSsid = escapeWifiChars(ssid);
  const escapedPassword = escapeWifiChars(password);
  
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
function escapeWifiChars(str) {
  if (!str) return '';
  
  return str
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/:/g, '\\:')
    .replace(/"/g, '\\"');
}

/**
 * Render saved networks list
 */
function renderSavedNetworks() {
  const container = document.getElementById('savedNetworksList');
  
  if (AppState.savedNetworks.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12 text-gray-500">
        <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path>
        </svg>
        <p class="font-medium">No hay redes guardadas</p>
        <p class="text-sm mt-1">Las redes WiFi guardadas apareceran aqui</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = AppState.savedNetworks.map((network, index) => `
    <div class="network-card bg-gradient-to-r from-blue-50 to-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 cursor-pointer" data-ssid="${escapeHtml(network.ssid)}" data-index="${index}">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="bg-blue-100 p-2 rounded-lg">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0"></path>
            </svg>
          </div>
          <div>
            <p class="font-semibold text-gray-800">${escapeHtml(network.ssid)}</p>
            <p class="text-sm text-gray-500">${escapeHtml(network.security)}</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button class="btn-show-password p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Ver contrasena">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
            </svg>
          </button>
          <button class="btn-generate-qr p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors" title="Generar QR">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `).join('');
  
  // Add event listeners
  container.querySelectorAll('.network-card').forEach(card => {
    const ssid = card.dataset.ssid;
    
    // Show password button
    card.querySelector('.btn-show-password').addEventListener('click', async (e) => {
      e.stopPropagation();
      await showNetworkPassword(ssid);
    });
    
    // Generate QR button
    card.querySelector('.btn-generate-qr').addEventListener('click', async (e) => {
      e.stopPropagation();
      await generateQRForNetwork(ssid);
    });
  });
}

/**
 * Render available networks list
 */
function renderAvailableNetworks() {
  const container = document.getElementById('availableNetworksList');
  
  if (AppState.availableNetworks.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12 text-gray-500">
        <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"></path>
        </svg>
        <p class="font-medium">No se han escaneado redes</p>
        <p class="text-sm mt-1">Haz clic en "Escanear" para buscar redes disponibles</p>
      </div>
    `;
    return;
  }
  
  // Sort by signal strength
  const sorted = [...AppState.availableNetworks].sort((a, b) => b.signal - a.signal);
  
  container.innerHTML = sorted.map(network => `
    <div class="network-card bg-gradient-to-r from-green-50 to-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 cursor-pointer" data-ssid="${escapeHtml(network.ssid)}">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="bg-green-100 p-2 rounded-lg">
            ${getSignalIcon(network.signal)}
          </div>
          <div>
            <p class="font-semibold text-gray-800">${escapeHtml(network.ssid)}</p>
            <div class="flex items-center space-x-2 text-sm text-gray-500">
              <span>${escapeHtml(network.security)}</span>
              <span>•</span>
              <span>${network.signal}% senal</span>
            </div>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          ${getSignalBars(network.signal)}
          <button class="btn-connect bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
            <span>Conectar</span>
          </button>
        </div>
      </div>
    </div>
  `).join('');
  
  // Add event listeners
  container.querySelectorAll('.network-card').forEach(card => {
    const ssid = card.dataset.ssid;
    const network = sorted.find(n => n.ssid === ssid);
    
    card.querySelector('.btn-connect').addEventListener('click', (e) => {
      e.stopPropagation();
      showConnectPrompt(ssid, network.security);
    });
  });
}

/**
 * Show network password
 * @param {string} ssid - Network SSID
 */
async function showNetworkPassword(ssid) {
  let password = '';
  
  try {
    if (window.electronAPI) {
      password = await window.electronAPI.getPassword(ssid);
    } else {
      password = 'demo12345';
    }
    
    if (password) {
      // Copy to clipboard
      await navigator.clipboard.writeText(password);
      showToast(`Contrasena copiada: ${password}`, 'success');
    } else {
      showToast('No se pudo obtener la contrasena', 'error');
    }
  } catch (error) {
    console.error('Error getting password:', error);
    showToast('Error al obtener contrasena', 'error');
  }
}

/**
 * Generate QR for a saved network
 * @param {string} ssid - Network SSID
 */
async function generateQRForNetwork(ssid) {
  let password = '';
  
  try {
    if (window.electronAPI) {
      password = await window.electronAPI.getPassword(ssid);
    } else {
      password = 'demo12345';
    }
    
    // Store in state
    AppState.selectedNetwork = { ssid, password, security: 'WPA' };
    
    // Show QR in modal directly
    showQRPreviewModal(ssid, password);
    
  } catch (error) {
    console.error('Error:', error);
    showToast('Error al generar QR', 'error');
  }
}

/**
 * Show QR preview modal
 * @param {string} ssid - Network SSID
 * @param {string} password - Network password
 */
function showQRPreviewModal(ssid, password) {
  const modal = document.getElementById('qrPreviewModal');
  const ssidEl = document.getElementById('qrPreviewModalSsid');
  const canvas = document.getElementById('qrPreviewModalCanvas');
  
  // Set SSID
  ssidEl.textContent = ssid;
  
  // Generate QR on modal canvas
  const wifiString = createWifiString(ssid, password, 'WPA');
  
  console.log('Generating QR for modal:', wifiString);
  
  if (typeof QRCode !== 'undefined') {
    QRCode.toCanvas(canvas, wifiString, {
      width: 200,
      margin: 2,
      color: {
        dark: '#1f2937',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'M'
    }, function(error) {
      if (error) {
        console.error('Error generating QR:', error);
        showToast('Error al generar QR', 'error');
      } else {
        console.log('QR generated successfully in modal');
      }
    });
  } else {
    console.error('QRCode library not available');
    showToast('Libreria QR no disponible', 'error');
    return;
  }
  
  // Show modal
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  
  // Setup modal buttons
  setupQRPreviewModalButtons(ssid, password, canvas);
}

/**
 * Setup QR preview modal buttons
 */
function setupQRPreviewModalButtons(ssid, password, canvas) {
  const modal = document.getElementById('qrPreviewModal');
  const closeBtn = document.getElementById('qrPreviewModalClose');
  const downloadBtn = document.getElementById('qrPreviewModalDownload');
  const whatsappBtn = document.getElementById('qrPreviewModalWhatsapp');
  const copyBtn = document.getElementById('qrPreviewModalCopy');
  
  // Close modal function
  const closeModal = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };
  
  // Close button
  closeBtn.onclick = closeModal;
  
  // Click outside to close
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
  
  // Download button
  downloadBtn.onclick = () => {
    const link = document.createElement('a');
    link.download = `wifi-${ssid.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('QR descargado', 'success');
  };
  
  // WhatsApp button
  whatsappBtn.onclick = () => {
    const message = encodeURIComponent(
      `📶 *WiFi: ${ssid}*\n\n` +
      `🔑 *Contrasena:* ${password || '(sin contrasena)'}\n\n` +
      `💡 Tambien puedes escanear el codigo QR que te comparto para conectarte automaticamente.`
    );
    window.open(`https://wa.me/?text=${message}`, '_blank');
    showToast('Abriendo WhatsApp...', 'info');
  };
  
  // Copy password button
  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(password);
      showToast('Contrasena copiada', 'success');
    } catch (error) {
      showToast('Error al copiar', 'error');
    }
  };
}

/**
 * Show connect prompt for available network
 * @param {string} ssid - Network SSID
 * @param {string} security - Security type
 */
function showConnectPrompt(ssid, security) {
  const isOpen = security.toLowerCase().includes('open') || security === 'nopass';
  
  if (isOpen) {
    // Connect directly for open networks
    connectToNetwork(ssid, '');
  } else {
    // Show modal for password input
    showConnectModal(ssid);
  }
}

/**
 * Show connect modal
 * @param {string} ssid - Network SSID
 */
function showConnectModal(ssid) {
  const modal = document.getElementById('connectModal');
  const ssidEl = document.getElementById('connectModalSsid');
  const passwordInput = document.getElementById('connectModalPassword');
  const cancelBtn = document.getElementById('connectModalCancel');
  const confirmBtn = document.getElementById('connectModalConfirm');
  
  // Set SSID
  ssidEl.textContent = `Red: ${ssid}`;
  passwordInput.value = '';
  
  // Show modal
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  passwordInput.focus();
  
  // Store SSID for later
  modal.dataset.ssid = ssid;
  
  // Remove old listeners and add new ones
  const newCancelBtn = cancelBtn.cloneNode(true);
  const newConfirmBtn = confirmBtn.cloneNode(true);
  cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
  confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
  
  // Cancel button
  newCancelBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  });
  
  // Confirm button
  newConfirmBtn.addEventListener('click', () => {
    const password = passwordInput.value;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    connectToNetwork(ssid, password);
  });
  
  // Enter key to submit
  passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      newConfirmBtn.click();
    }
  });
}

/**
 * Connect to a WiFi network
 * @param {string} ssid - Network SSID
 * @param {string} password - Network password
 */
async function connectToNetwork(ssid, password) {
  try {
    showToast(`Conectando a ${ssid}...`, 'info');
    
    if (window.electronAPI) {
      const result = await window.electronAPI.connectToNetwork(ssid, password);
      
      if (result && !result.error) {
        showToast(`Conectado a ${ssid}`, 'success');
      } else {
        showToast('No se pudo conectar', 'error');
      }
    } else {
      // Demo mode
      setTimeout(() => {
        showToast(`Conectado a ${ssid} (demo)`, 'success');
      }, 1000);
    }
  } catch (error) {
    console.error('Error connecting:', error);
    showToast('Error al conectar', 'error');
  }
}

/**
 * Get signal strength icon
 * @param {number} signal - Signal strength percentage
 * @returns {string} SVG icon HTML
 */
function getSignalIcon(signal) {
  const color = signal > 70 ? 'text-green-600' : signal > 40 ? 'text-yellow-600' : 'text-red-600';
  
  return `
    <svg class="w-6 h-6 ${color}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0"></path>
    </svg>
  `;
}

/**
 * Get signal strength bars
 * @param {number} signal - Signal strength percentage
 * @returns {string} Signal bars HTML
 */
function getSignalBars(signal) {
  const bars = [25, 50, 75, 100];
  const activeColor = signal > 70 ? 'bg-green-500' : signal > 40 ? 'bg-yellow-500' : 'bg-red-500';
  
  return `
    <div class="flex items-end space-x-0.5 h-4">
      ${bars.map((threshold, i) => `
        <div class="w-1 rounded-full ${signal >= threshold ? activeColor : 'bg-gray-300'}" style="height: ${25 + (i * 25)}%"></div>
      `).join('')}
    </div>
  `;
}
