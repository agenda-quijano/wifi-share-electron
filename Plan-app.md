# WiFi Share - App de Escritorio Multiplataforma

## Tecnologias Principales

- **Backend**: Electron + Node.js (proceso main para comandos del sistema y manejo de WiFi)
- **Frontend**: HTML5 + JavaScript vanilla (sin frameworks)
- **Estilos**: Tailwind CSS via CDN
- **QR**: qrcode.js (generacion) + html5-qrcode (escaneo) via CDN
- **Comunicacion**: IPC (ipcMain/ipcRenderer) con contextBridge

## Arquitectura General

```mermaid
flowchart TB
    subgraph renderer [Renderer Process - HTML/JavaScript]
        UI[Interfaz de Usuario]
        QRGen[Generador QR]
        QRScan[Escaner QR]
        Share[Compartir WhatsApp]
    end
    
    subgraph main [Main Process - Electron/Node.js]
        Preload[Preload Script]
        IPC[IPC Handlers]
        WifiManager[WiFi Manager]
        ChildProcess[Child Process - exec]
    end
    
    subgraph os [Sistema Operativo]
        Win[Windows - netsh]
        Mac[macOS - networksetup]
        Linux[Linux - nmcli]
    end
    
    UI <--> Preload
    Preload <--> IPC
    QRGen --> UI
    QRScan --> Preload
    Share --> UI
    IPC --> WifiManager
    WifiManager --> ChildProcess
    ChildProcess --> Win
    ChildProcess --> Mac
    ChildProcess --> Linux
```

## Funcionalidades Detalladas

### 1. Obtener Redes WiFi Guardadas (con contraseñas)

- **Windows**: `netsh wlan show profiles` + `netsh wlan show profile name="X" key=clear`
- **macOS**: `security find-generic-password` + `networksetup`
- **Linux**: `nmcli connection show` + archivos en `/etc/NetworkManager/system-connections/`

### 2. Escanear Redes WiFi Disponibles

- **Windows**: `netsh wlan show networks mode=bssid`
- **macOS**: `/System/Library/PrivateFrameworks/Apple80211.framework/Versions/Current/Resources/airport -s`
- **Linux**: `nmcli device wifi list`

### 3. Generar Codigo QR

- Formato estandar WiFi: `WIFI:S:<SSID>;T:<WPA|WEP|nopass>;P:<password>;;`
- Descarga como imagen PNG
- Vista previa en tiempo real

### 4. Escanear Codigo QR

- Opcion 1: Camara web en tiempo real
- Opcion 2: Importar imagen desde archivo
- Parsear el formato WiFi QR y extraer credenciales

### 5. Compartir por WhatsApp

- Generar link `wa.me` con texto de la red (sin password por seguridad)
- Descargar imagen QR y compartir manualmente
- Opcion de copiar al portapapeles

### 6. Conectarse a Red WiFi

- Al escanear un QR, opcion de conectarse automaticamente
- **Windows**: `netsh wlan connect name="X"`
- **macOS**: `networksetup -setairportnetwork`
- **Linux**: `nmcli device wifi connect`

## Estructura del Proyecto

```
wifi-share-electron/
├── electron/                  # Main Process (Node.js)
│   ├── main.js                # Entry point Electron
│   ├── preload.js             # Context Bridge (API segura)
│   └── wifi/                  # Modulo WiFi
│       ├── index.js           # Exporta todas las funciones
│       ├── windows.js         # Comandos netsh
│       ├── macos.js           # Comandos networksetup
│       └── linux.js           # Comandos nmcli
├── src/                       # Renderer Process (Frontend)
│   ├── index.html             # HTML principal
│   ├── css/
│   │   └── styles.css         # Estilos personalizados
│   ├── js/
│   │   ├── app.js             # Logica principal e inicializacion
│   │   ├── network-list.js    # Manejo de lista de redes
│   │   ├── qr-generator.js    # Generacion de QR
│   │   ├── qr-scanner.js      # Escaneo de QR
│   │   └── share.js           # Funciones de compartir
│   └── assets/
│       └── icons/             # Iconos de la app
├── package.json
└── electron-builder.json      # Configuracion de build
```

## Comunicacion IPC

### Preload Script (contextBridge)

```javascript
// electron/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // WiFi operations
  getSavedNetworks: () => ipcRenderer.invoke('wifi:getSavedNetworks'),
  scanNetworks: () => ipcRenderer.invoke('wifi:scanNetworks'),
  connectToNetwork: (ssid, password) => ipcRenderer.invoke('wifi:connect', ssid, password),
  getNetworkPassword: (ssid) => ipcRenderer.invoke('wifi:getPassword', ssid),
});
```

### Main Process (IPC Handlers)

```javascript
// electron/main.js
const { ipcMain } = require('electron');
const wifi = require('./wifi');

ipcMain.handle('wifi:getSavedNetworks', async () => {
  return await wifi.getSavedNetworks();
});

ipcMain.handle('wifi:scanNetworks', async () => {
  return await wifi.scanNetworks();
});
```

## HTML Principal con CDN

```html
<!-- src/index.html -->
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cdn.tailwindcss.com https://unpkg.com; style-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com">
  <title>WiFi Share</title>
  
  <!-- Tailwind CSS via CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  
  <!-- QR Libraries via CDN -->
  <script src="https://unpkg.com/qrcode@1.5.3/build/qrcode.min.js"></script>
  <script src="https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js"></script>
  
  <link rel="stylesheet" href="./css/styles.css">
</head>
<body>
  <!-- App content -->
  
  <script src="./js/app.js"></script>
  <script src="./js/network-list.js"></script>
  <script src="./js/qr-generator.js"></script>
  <script src="./js/qr-scanner.js"></script>
  <script src="./js/share.js"></script>
</body>
</html>
```

## Permisos y Consideraciones

- **Windows**: Requiere ejecutar como administrador para ver contraseñas
- **macOS**: Requiere acceso al Keychain (puede pedir password del sistema)
- **Linux**: Requiere permisos para NetworkManager
- **Camara**: Solicitar permiso del navegador para acceder a la webcam
- **Electron**: Configurar `nodeIntegration: false` y `contextIsolation: true` por seguridad
- **CSP**: Content Security Policy configurado para permitir CDNs externos

## Dependencias (package.json)

```json
{
  "name": "wifi-share-electron",
  "version": "1.0.0",
  "description": "App para compartir credenciales WiFi via QR",
  "main": "electron/main.js",
  "scripts": {
    "start": "electron .",
    "build": "electron-builder",
    "build:win": "electron-builder --win",
    "build:mac": "electron-builder --mac",
    "build:linux": "electron-builder --linux"
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-builder": "^24.0.0"
  }
}
```

## Configuracion electron-builder

```json
{
  "appId": "com.wifishare.app",
  "productName": "WiFi Share",
  "directories": {
    "output": "dist"
  },
  "files": [
    "electron/**/*",
    "src/**/*"
  ],
  "win": {
    "target": "nsis",
    "icon": "src/assets/icons/icon.ico"
  },
  "mac": {
    "target": "dmg",
    "icon": "src/assets/icons/icon.icns"
  },
  "linux": {
    "target": "AppImage",
    "icon": "src/assets/icons/icon.png"
  }
}
```
