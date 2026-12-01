const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const crypto = require('node:crypto');

const GOOGLE_CLIENT_ID = '114093339609-ojka28s3o7kj37djcgqtmd9gp7ajhbon.apps.googleusercontent.com';
const GOOGLE_CLIENT_SECRET = process.env.ZOZIS_GOOGLE_CLIENT_SECRET;

ipcMain.on('window-minimize', (event) => BrowserWindow.fromWebContents(event.sender)?.minimize());
ipcMain.on('window-toggle-maximize', (event) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  if (window?.isMaximized()) window.unmaximize();
  else window?.maximize();
});
ipcMain.on('window-close', (event) => BrowserWindow.fromWebContents(event.sender)?.close());

ipcMain.handle('google-native-login', async () => {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  const server = http.createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const redirectUri = `http://localhost:${port}/callback`;
  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.search = new URLSearchParams({ client_id: GOOGLE_CLIENT_ID, redirect_uri: redirectUri, response_type: 'code', scope: 'openid email profile', code_challenge: challenge, code_challenge_method: 'S256', prompt: 'select_account' });
  await shell.openExternal(authUrl.toString());
  try {
    const code = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Google giriş zaman aşımına uğradı.')), 120000);
      server.on('request', (request, response) => {
        const requestUrl = new URL(request.url, redirectUri);
        if (requestUrl.pathname !== '/callback') return;
        clearTimeout(timeout);
        response.end('<html><body><h2>Zozis giriş tamamlandı. Bu pencereyi kapatabilirsin.</h2></body></html>');
        if (requestUrl.searchParams.get('error')) reject(new Error('Google girişi iptal edildi.'));
        else resolve(requestUrl.searchParams.get('code'));
      });
    });
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: GOOGLE_CLIENT_ID, client_secret: GOOGLE_CLIENT_SECRET || '', code, code_verifier: verifier, redirect_uri: redirectUri, grant_type: 'authorization_code' }) });
    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'Google erişim anahtarı alınamadı.');
    }
    return tokenData.access_token;
  } finally {
    server.close();
  }
});

const zozisDataPath = path.join(app.getPath('appData'), 'Zozis');
app.setPath('userData', zozisDataPath);
app.setPath('cache', path.join(zozisDataPath, 'Cache'));
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');

const hasSingleInstanceLock = app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) {
  app.quit();
}

let mainWindow = null;

function createWindow() {
  const splashStartedAt = Date.now();
  const splash = new BrowserWindow({
    width: 720,
    height: 440,
    frame: false,
    resizable: false,
    transparent: true,
    alwaysOnTop: true,
    show: true,
    webPreferences: {
      contextIsolation: true,
    },
  });

  const logoData = fs.readFileSync(path.join(__dirname, 'public', 'logo.jpeg')).toString('base64');
  if (false) splash.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(`
    <!doctype html>
    <html lang="tr">
      <head>
        <meta charset="UTF-8" />
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; height: 100vh; display: grid; place-items: center; background: transparent; font-family: Arial, sans-serif; }
          .card { position: relative; overflow: hidden; width: 620px; height: 340px; display: grid; place-items: center; text-align: center; color: white; background: radial-gradient(circle at 50% 28%, #176b59 0, #0b2e2c 42%, #071719 100%); border: 2px solid rgba(167,243,208,.65); border-radius: 18px; box-shadow: 0 18px 45px rgba(0,0,0,.35); animation: enter .65s ease-out; }
          .card::before { content: ''; position: absolute; inset: 0; background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.16) 50%, transparent 70%); transform: translateX(-100%); animation: shine 2.4s .3s ease-out forwards; }
          .content { position: relative; z-index: 1; width: 390px; }
          .logo { width: 104px; height: 104px; object-fit: contain; border-radius: 26px; margin-bottom: 15px; box-shadow: 0 0 0 6px rgba(167,243,208,.2), 0 12px 30px rgba(0,0,0,.28); animation: logoIn .8s .1s both cubic-bezier(.2,.8,.2,1); }
          h1 { margin: 0; font-size: 34px; font-weight: 900; letter-spacing: 1px; animation: textIn .6s .3s both; }
          p { margin: 10px 0 24px; color: #a7f3d0; font-size: 13px; font-weight: 700; animation: textIn .6s .4s both; }
          .bar { height: 8px; overflow: hidden; border-radius: 10px; background: rgba(255,255,255,.18); animation: textIn .6s .5s both; }
          .bar::after { content: ''; display: block; width: 28%; height: 100%; border-radius: inherit; background: #34d399; box-shadow: 0 0 14px #34d399; animation: loading 1.45s ease-in-out infinite; }
          .dots::after { content: ''; animation: dots 1.2s steps(4, end) infinite; }
          @keyframes enter { from { opacity: 0; transform: scale(.9); } to { opacity: 1; transform: scale(1); } }
          @keyframes logoIn { from { opacity: 0; transform: scale(.45) rotate(-12deg); } to { opacity: 1; transform: scale(1) rotate(0); } }
          @keyframes textIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes shine { to { transform: translateX(100%); } }
          @keyframes loading { 0% { transform: translateX(-150%); } 60%, 100% { transform: translateX(500%); } }
          @keyframes dots { 0% { content: ''; } 25% { content: '.'; } 50% { content: '..'; } 75%, 100% { content: '...'; } }
        </style>
      </head>
      <body><div class="card"><div class="content"><img class="logo" src="data:image/jpeg;base64,${logoData}" /><h1>ZOZIS</h1><p>Uygulama başlatılıyor<span class="dots"></span></p><div class="bar"></div></div></div></body>
    </html>
  `)}`).then(() => splash.show()).catch(console.error);
  splash.loadFile(path.join(__dirname, 'public', 'splash.html')).then(() => splash.show()).catch(console.error);

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    frame: false,
    icon: path.join(__dirname, 'public', 'logo.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  mainWindow.once('ready-to-show', () => {
    const remainingTime = Math.max(0, 3500 - (Date.now() - splashStartedAt));
    setTimeout(() => {
      if (!splash.isDestroyed()) splash.close();
      mainWindow.show();
    }, remainingTime);
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl).catch(console.error);
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html')).catch(console.error);
  }
}

if (hasSingleInstanceLock) {
app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
