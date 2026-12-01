import { app, BrowserWindow, Menu } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  const devServerUrl = globalThis.process?.env?.VITE_DEV_SERVER_URL;

  if (devServerUrl) {
    win.loadURL(devServerUrl).catch((error) => {
      console.error('Electron pencere yüklenemedi:', error);
    });
  } else {
    win.loadFile(path.join(__dirname, 'dist', 'index.html')).catch((error) => {
      console.error('Uygulama dosyası yüklenemedi:', error);
    });
  }

  win.webContents.on('render-process-gone', (_event, details) => {
    console.error('Renderer işlemi kapandı:', details);
  });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (globalThis.process?.platform !== 'darwin') {
    app.quit();
  }
});
