# 📶 WiFi Share

Aplicacion de escritorio multiplataforma para compartir credenciales WiFi facilmente mediante codigos QR.

![Electron](https://img.shields.io/badge/Electron-28.3.3-47848F?style=flat-square&logo=electron)
![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?style=flat-square&logo=node.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## ✨ Caracteristicas

- 📋 **Ver redes WiFi guardadas** - Lista todas las redes WiFi almacenadas en tu sistema
- 🔍 **Escanear redes disponibles** - Detecta redes WiFi cercanas con intensidad de senal
- 🔐 **Obtener contrasenas** - Recupera las contrasenas de redes guardadas (requiere permisos de administrador)
- 📱 **Generar codigo QR** - Crea codigos QR escaneables para compartir credenciales WiFi
- 📷 **Escanear QR** - Escanea codigos QR desde la camara o imagenes
- 📤 **Compartir por WhatsApp** - Envia las credenciales directamente por WhatsApp
- 🔌 **Conectar a redes** - Conectate a redes WiFi directamente desde la app

## 🖥️ Capturas de Pantalla

La aplicacion cuenta con una interfaz moderna y facil de usar:

- **Mis Redes** - Vista de redes guardadas y disponibles
- **Generar QR** - Formulario para crear codigos QR personalizados
- **Escanear QR** - Escaner con camara o desde imagen
- **Compartir** - Opciones para compartir credenciales

## 🚀 Instalacion

### Requisitos Previos

- [Node.js](https://nodejs.org/) v18 o superior
- [pnpm](https://pnpm.io/) (recomendado) o npm

### Desarrollo

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/wifi-share-electron.git
cd wifi-share-electron

# Instalar dependencias
pnpm install

# Ejecutar en modo desarrollo
pnpm start

# Ejecutar con DevTools abierto
pnpm dev
```

### Compilar Ejecutable

```bash
# Windows
pnpm run build:win

# macOS
pnpm run build:mac

# Linux
pnpm run build:linux
```

El instalador se generara en la carpeta `dist/`.

## 📁 Estructura del Proyecto

```
wifi-share-electron/
├── electron/                  # Proceso principal (Node.js)
│   ├── main.js                # Entry point de Electron
│   ├── preload.js             # Bridge seguro (contextBridge)
│   └── wifi/                  # Modulo WiFi por plataforma
│       ├── index.js           # Router de plataformas
│       ├── windows.js         # Comandos netsh (Windows)
│       ├── macos.js           # Comandos networksetup (macOS)
│       └── linux.js           # Comandos nmcli (Linux)
├── src/                       # Proceso renderer (Frontend)
│   ├── index.html             # Interfaz principal
│   ├── lib/                   # Librerias (offline)
│   │   ├── tailwindcss.min.js
│   │   ├── qrcode-generator.min.js
│   │   └── html5-qrcode.min.js
│   ├── js/
│   │   ├── app.js             # Logica principal
│   │   ├── network-list.js    # Manejo de redes
│   │   ├── qr-generator.js    # Generacion de QR
│   │   ├── qr-scanner.js      # Escaneo de QR
│   │   └── share.js           # Funciones de compartir
│   └── assets/
│       └── icons/             # Iconos de la app
├── dist/                      # Ejecutables compilados
├── package.json
├── electron-builder.json      # Configuracion de build
└── README.md
```

## 🔧 Comandos del Sistema

### Windows
- `netsh wlan show profiles` - Listar redes guardadas
- `netsh wlan show profile name="X" key=clear` - Obtener contrasena
- `netsh wlan show networks mode=bssid` - Escanear redes disponibles
- `netsh wlan connect name="X"` - Conectar a red

### macOS
- `networksetup -listpreferredwirelessnetworks` - Listar redes
- `security find-generic-password` - Obtener contrasena del Keychain
- `airport -s` - Escanear redes disponibles
- `networksetup -setairportnetwork` - Conectar a red

### Linux
- `nmcli connection show` - Listar redes guardadas
- `nmcli -s -g 802-11-wireless-security.psk connection show` - Obtener contrasena
- `nmcli device wifi list` - Escanear redes disponibles
- `nmcli device wifi connect` - Conectar a red

## ⚠️ Permisos Requeridos

| Plataforma | Requisito |
|------------|-----------|
| Windows | Ejecutar como Administrador para ver contrasenas |
| macOS | Acceso al Keychain (puede solicitar contrasena del sistema) |
| Linux | Permisos de NetworkManager |

## 🛠️ Tecnologias

- **[Electron](https://www.electronjs.org/)** - Framework para apps de escritorio
- **[Tailwind CSS](https://tailwindcss.com/)** - Framework CSS utilitario
- **[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)** - Generacion de QR
- **[html5-qrcode](https://github.com/mebjas/html5-qrcode)** - Escaneo de QR
- **JavaScript Vanilla** - Sin frameworks frontend

## 📝 Formato QR WiFi

Los codigos QR generados usan el formato estandar:

```
WIFI:S:<SSID>;T:<WPA|WEP|nopass>;P:<password>;;
```

Ejemplo:
```
WIFI:S:MiRedWiFi;T:WPA;P:micontrasena123;;
```

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto esta bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para mas detalles.

## 👨‍💻 Desarrollador

**Juan Luis Quijano Salazar**  
Full Stack Developer

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-blue?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/juan-luis-quijano-salazar-838246b3/)
[![Email](https://img.shields.io/badge/Email-Contact-purple?style=flat-square&logo=gmail)](mailto:codehub.ia@gmail.com)

**DEVELOPMENT IA**  
📧 codehub.ia@gmail.com

---

⭐ Si este proyecto te resulto util, considera darle una estrella en GitHub.
