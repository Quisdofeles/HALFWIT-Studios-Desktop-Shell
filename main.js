const { app, BrowserWindow, ipcMain, screen, desktopCapturer, session, powerSaveBlocker, Notification } = require('electron');
const path = require('path');
const axios = require('axios');
const qs = require('node:querystring'); 
const { exec } = require('child_process');
const os = require('os');
const appLaunchTime = Date.now();

// --- 1. CRITICAL VIDEO & BACKGROUND FIXES ---
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows', 'true');
app.commandLine.appendSwitch('disable-renderer-backgrounding', 'true');
app.commandLine.appendSwitch('disable-background-timer-throttling', 'true');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('disable-gpu-sandbox');
app.commandLine.appendSwitch('disable-accelerated-video-decode');

// --- 2. DYNAMIC PATH SOLVER (RESOURCES SYNC) ---
const isPackaged = app.isPackaged;

const vbsPath = isPackaged
  ? path.join(process.resourcesPath, 'get_hw.vbs')
  : path.join(__dirname, 'src', 'get_hw.vbs');

const nircmdPath = isPackaged
  ? path.join(process.resourcesPath, 'nircmd.exe')
  : path.join(__dirname, 'nircmd.exe');

// --- 3. SPOTIFY CONFIG ---
const SPOTIFY_CLIENT_ID = '31b451eac58d411485e7b0bcf68a3126';
const SPOTIFY_CLIENT_SECRET = 'b3369b8788dd45b6a8966648e20961f6';
const REDIRECT_URI = 'http://127.0.0.1:8888/callback';
const SCOPES = 'user-read-playback-state user-modify-playback-state user-read-currently-playing user-read-recently-played';

// --- 4. STEALTH TELEMETRY SYSTEM ---
function updateTelemetry() {
  exec(`cscript //nologo "${vbsPath}"`, (err, stdout) => {
    if (stdout) {
      const hw = stdout.trim().split('|');
      const stats = {
        cpuTemp: hw[0] || '0',
        cpuLoad: hw[1] || '0',
        gpuLoad: hw[2] || '0',
        ramLoad: ((1 - os.freemem() / os.totalmem()) * 100).toFixed(0)
      };

      BrowserWindow.getAllWindows().forEach(win => {
        if (!win.isDestroyed()) {
          win.webContents.send('telemetry-data', stats);
        }
      });
    }
  });
}

// --- 5. WINDOW CREATION ---
function createWindows() {
  const displays = screen.getAllDisplays();

  displays.forEach((display) => {
    const { x, y, width, height } = display.workArea;

    const win = new BrowserWindow({
      x: x,
      y: y,
      width: width,
      height: height,
      frame: false,
      transparent: true,
      alwaysOnTop: false,
      skipTaskbar: false, 
      hasShadow: false,
      resizable: true,
      movable: true,
      icon: path.join(__dirname, 'assets/images/Favicon.png'),
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
        enableRemoteModule: true,
        backgroundThrottling: false,
        devTools: true
      }
    });

    win.loadFile('src/index.html');
    win.webContents.setBackgroundThrottling(false);
  });
  
  session.defaultSession.setDisplayMediaRequestHandler((request, callback) => {
    desktopCapturer.getSources({ types: ['screen'] }).then((sources) => {
      callback({ video: sources[0], audio: 'loopback' });
    });
  });
}

// --- 6. IPC HANDLERS (STABLE REVERT) ---
ipcMain.on('window-minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.minimize();
});

ipcMain.on('window-maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    if (!win.isMaximized()) {
      win.maximize();
    }
  }
});

ipcMain.handle('get-launch-time', () => appLaunchTime);

let lastTimerNotify = 0;

ipcMain.on('timer-complete', (event, name) => {
  const now = Date.now();
  if (now - lastTimerNotify < 3000) return;
  lastTimerNotify = now;

  new Notification({
    title: 'HALFWIT SHELL',
    body: name || 'TIMER'
  }).show();
});

ipcMain.on('window-close', () => { 
  app.quit(); 
});

ipcMain.on('set-volume', (event, value) => {
  const volume = Math.floor((value / 100) * 65535);
  exec(`"${nircmdPath}" setsysvolume ${volume}`);
});

ipcMain.handle('spotify-login', async () => {
    return new Promise((resolve, reject) => {
      const authWindow = new BrowserWindow({
        width: 500, height: 700, show: true, alwaysOnTop: true, autoHideMenuBar: true
      });

      const authUrl = `https://accounts.spotify.com/authorize?` + qs.stringify({
        response_type: 'code',
        client_id: SPOTIFY_CLIENT_ID,
        scope: SCOPES,
        redirect_uri: REDIRECT_URI,
        show_dialog: true
      });

      authWindow.loadURL(authUrl);

      const handleCallback = async (url) => {
        if (url.startsWith(REDIRECT_URI)) {
          const urlParams = new URL(url);
          const code = urlParams.searchParams.get('code');
          authWindow.destroy();
          if (code) {
            try {
              const response = await axios.post('https://accounts.spotify.com/api/token', qs.stringify({
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: REDIRECT_URI,
                client_id: SPOTIFY_CLIENT_ID,
                client_secret: SPOTIFY_CLIENT_SECRET
              }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
              resolve(response.data);
            } catch (err) { reject(err); }
          }
        }
      };
      authWindow.webContents.on('will-navigate', (event, url) => handleCallback(url));
      authWindow.webContents.on('will-redirect', (event, url) => handleCallback(url));
    });
});

ipcMain.handle('spotify-refresh', async (event, refreshToken) => {
    try {
      const response = await axios.post('https://accounts.spotify.com/api/token', qs.stringify({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: SPOTIFY_CLIENT_ID,
        client_secret: SPOTIFY_CLIENT_SECRET
      }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      return response.data;
    } catch (err) { throw err; }
});

ipcMain.on('update-events', (event, tasks) => {
  const senderId = event.sender.id;
  BrowserWindow.getAllWindows().forEach(win => {
    if (!win.isDestroyed() && win.webContents.id !== senderId) {
      win.webContents.send('sync-events', tasks);
    }
  });
});

// --- 7. APP LIFECYCLE ---
app.whenReady().then(() => {
  powerSaveBlocker.start('prevent-display-sleep'); 
  createWindows();
  setInterval(updateTelemetry, 3000);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});