/**
 * WiFi Share - Main Application
 * Handles app initialization, tabs, and global state
 */

// Global state
const AppState = {
  savedNetworks: [],
  availableNetworks: [],
  selectedNetwork: null,
  isScanning: false
};

// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

/**
 * Initialize the application
 */
async function initApp() {
  console.log('WiFi Share App initialized');
  console.log('Platform:', window.electronAPI?.platform || 'browser');
  
  // Setup tabs
  setupTabs();
  
  // Setup refresh button
  setupRefreshButton();
  
  // Setup scan button for available networks
  setupScanButton();
  
  // Setup search filters
  setupSearchFilters();
  
  // Load networks
  await loadAllNetworks();
}

/**
 * Setup tab navigation
 */
function setupTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;
      
      // Update button states
      tabButtons.forEach(b => {
        b.classList.remove('active', 'border-blue-600', 'text-blue-600');
        b.classList.add('border-transparent', 'text-gray-500');
      });
      btn.classList.add('active', 'border-blue-600', 'text-blue-600');
      btn.classList.remove('border-transparent', 'text-gray-500');
      
      // Update content visibility
      document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
      });
      document.getElementById(`tab-${tabId}`).classList.remove('hidden');
      
      // Update share network select when switching to share tab
      if (tabId === 'compartir') {
        updateShareNetworkSelect();
      }
    });
  });
}

/**
 * Setup refresh button
 */
function setupRefreshButton() {
  const refreshBtn = document.getElementById('refreshBtn');
  
  refreshBtn.addEventListener('click', async () => {
    refreshBtn.disabled = true;
    refreshBtn.querySelector('svg').classList.add('animate-spin');
    
    await loadAllNetworks();
    
    refreshBtn.disabled = false;
    refreshBtn.querySelector('svg').classList.remove('animate-spin');
    
    showToast('Redes actualizadas', 'success');
  });
}

/**
 * Setup scan button for available networks
 */
function setupScanButton() {
  const scanBtn = document.getElementById('scanBtn');
  
  scanBtn.addEventListener('click', async () => {
    scanBtn.disabled = true;
    scanBtn.innerHTML = `
      <svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
      </svg>
      <span>Escaneando...</span>
    `;
    
    await loadAvailableNetworks();
    
    scanBtn.disabled = false;
    scanBtn.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
      </svg>
      <span>Escanear</span>
    `;
    
    showToast('Escaneo completado', 'success');
  });
}

/**
 * Setup search filters for networks
 */
function setupSearchFilters() {
  const searchSaved = document.getElementById('searchSaved');
  const searchAvailable = document.getElementById('searchAvailable');
  
  searchSaved.addEventListener('input', (e) => {
    filterNetworks('saved', e.target.value);
  });
  
  searchAvailable.addEventListener('input', (e) => {
    filterNetworks('available', e.target.value);
  });
}

/**
 * Filter networks by search term
 * @param {string} type - 'saved' or 'available'
 * @param {string} searchTerm - Search term
 */
function filterNetworks(type, searchTerm) {
  const container = type === 'saved' 
    ? document.getElementById('savedNetworksList')
    : document.getElementById('availableNetworksList');
  
  const cards = container.querySelectorAll('.network-card');
  const term = searchTerm.toLowerCase();
  
  cards.forEach(card => {
    const ssid = card.dataset.ssid.toLowerCase();
    if (ssid.includes(term)) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
}

/**
 * Load all networks (saved and available)
 */
async function loadAllNetworks() {
  await Promise.all([
    loadSavedNetworks(),
    loadAvailableNetworks()
  ]);
}

/**
 * Load saved networks
 */
async function loadSavedNetworks() {
  const container = document.getElementById('savedNetworksList');
  const countEl = document.getElementById('savedCount');
  
  container.innerHTML = `
    <div class="animate-pulse space-y-2">
      <div class="h-20 bg-gray-200 rounded-lg"></div>
      <div class="h-20 bg-gray-200 rounded-lg"></div>
    </div>
  `;
  
  try {
    if (window.electronAPI) {
      const result = await window.electronAPI.getSavedNetworks();
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      AppState.savedNetworks = result;
      renderSavedNetworks();
      countEl.textContent = result.length;
    } else {
      // Demo mode for browser
      AppState.savedNetworks = [
        { ssid: 'Mi Casa WiFi', security: 'WPA2' },
        { ssid: 'Oficina_5G', security: 'WPA2' },
        { ssid: 'CafeNet', security: 'WPA' },
        { ssid: 'Guest_Network', security: 'WPA2' }
      ];
      renderSavedNetworks();
      countEl.textContent = AppState.savedNetworks.length;
    }
  } catch (error) {
    console.error('Error loading saved networks:', error);
    container.innerHTML = `
      <div class="text-center py-8 text-gray-500">
        <svg class="w-12 h-12 mx-auto mb-3 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <p class="font-medium text-red-600">Error al cargar redes</p>
        <p class="text-sm mt-1">${error.message}</p>
      </div>
    `;
  }
}

/**
 * Load available networks
 */
async function loadAvailableNetworks() {
  const container = document.getElementById('availableNetworksList');
  
  container.innerHTML = `
    <div class="animate-pulse space-y-2">
      <div class="h-20 bg-gray-200 rounded-lg"></div>
      <div class="h-20 bg-gray-200 rounded-lg"></div>
    </div>
  `;
  
  try {
    if (window.electronAPI) {
      const result = await window.electronAPI.scanNetworks();
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      AppState.availableNetworks = result;
      renderAvailableNetworks();
    } else {
      // Demo mode for browser
      AppState.availableNetworks = [
        { ssid: 'Mi Casa WiFi', signal: 85, security: 'WPA2-Personal' },
        { ssid: 'Vecino_Net', signal: 65, security: 'WPA2-Personal' },
        { ssid: 'FreeWiFi', signal: 45, security: 'Open' },
        { ssid: 'CafeInternet', signal: 30, security: 'WPA2-Personal' }
      ];
      renderAvailableNetworks();
    }
  } catch (error) {
    console.error('Error scanning networks:', error);
    container.innerHTML = `
      <div class="text-center py-8 text-gray-500">
        <svg class="w-12 h-12 mx-auto mb-3 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <p class="font-medium text-red-600">Error al escanear</p>
        <p class="text-sm mt-1">${error.message}</p>
      </div>
    `;
  }
}

/**
 * Update share network select dropdown
 */
function updateShareNetworkSelect() {
  const select = document.getElementById('shareNetworkSelect');
  
  select.innerHTML = '<option value="">-- Selecciona una red --</option>';
  
  AppState.savedNetworks.forEach((network, index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = network.ssid;
    select.appendChild(option);
  });
}

/**
 * Show a toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type: success, error, info
 */
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  const toastIcon = document.getElementById('toastIcon');
  const toastMessage = document.getElementById('toastMessage');
  
  // Set icon based on type
  const icons = {
    success: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>',
    error: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>',
    info: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>'
  };
  
  // Set colors based on type
  const colors = {
    success: 'text-green-400',
    error: 'text-red-400',
    info: 'text-blue-400'
  };
  
  toastIcon.innerHTML = icons[type] || icons.info;
  toastIcon.className = `w-6 h-6 ${colors[type] || colors.info}`;
  toastMessage.textContent = message;
  
  // Show toast
  toast.classList.remove('translate-y-20', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');
  
  // Hide after 3 seconds
  setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
    toast.classList.remove('translate-y-0', 'opacity-100');
  }, 3000);
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
