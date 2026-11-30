const { app, BrowserWindow, Tray, Menu, ipcMain, screen, nativeImage, globalShortcut } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

let win = null;
let tray = null;
let petsHidden = false;
let calm = false;
let trayMenu = null;

const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');

function loadSettings() {
  try { return JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); } catch { return null; }
}

function saveSettings(s) {
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(s, null, 2), 'utf8');
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: !!s.autostart });
}

function fitToScreen() {
  if (!win) return;
  const { workArea } = screen.getPrimaryDisplay();
  win.setBounds(workArea);
}

function createWindow() {
  const { workArea } = screen.getPrimaryDisplay();
  win = new BrowserWindow({
    ...workArea,
    transparent: true,
    frame: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    skipTaskbar: true,
    hasShadow: false,
    alwaysOnTop: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.setIgnoreMouseEvents(true, { forward: true });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

function sendUI(action) {
  if (win) win.webContents.send('ui', action);
}

function buildTray(dataUrl) {
  const img = nativeImage.createFromDataURL(dataUrl);
  if (tray) { tray.setImage(img); return; }
  tray = new Tray(img);
  rebuildMenu();
  tray.on('click', () => { if (petsHidden) setHidden(false); else sendUI('friends'); });
}

// ---------- 숨기기 (발표할 때) ----------
let hideTimer = null;
let hideUntil = null;
const HIDE_KEY = 'CommandOrControl+Alt+P';

function setHidden(hidden, minutes) {
  clearTimeout(hideTimer);
  hideTimer = null;
  hideUntil = null;
  petsHidden = hidden;
  if (!win) return;
  if (hidden) {
    sendUI('hide');
    win.hide();
    if (minutes) {
      hideUntil = new Date(Date.now() + minutes * 60000);
      hideTimer = setTimeout(() => setHidden(false), minutes * 60000);
    }
  } else {
    win.showInactive();
    win.setAlwaysOnTop(true, 'screen-saver');
    sendUI('show');
  }
  rebuildMenu();
}

function rebuildMenu() {
  if (!tray) return;
  const until = hideUntil ? ` (${String(hideUntil.getHours()).padStart(2, '0')}:${String(hideUntil.getMinutes()).padStart(2, '0')}까지)` : '';
  const hideItem = petsHidden
    ? { label: '다시 보이기' + until, click: () => setHidden(false) }
    : {
        label: '잠깐 숨기기',
        submenu: [
          { label: '30분', click: () => setHidden(true, 30) },
          { label: '1시간', click: () => setHidden(true, 60) },
          { label: '2시간', click: () => setHidden(true, 120) },
          { label: '다시 보이게 할 때까지', accelerator: HIDE_KEY, click: () => setHidden(true) },
        ],
      };
  trayMenu = Menu.buildFromTemplate([
    { label: '친구 창 열기', enabled: !petsHidden, click: () => sendUI('friends') },
    { label: '설정', enabled: !petsHidden, click: () => sendUI('settings') },
    {
      id: 'calm', label: '가만히 있기', type: 'checkbox', checked: calm,
      click: (item) => { calm = item.checked; sendUI(calm ? 'calm-on' : 'calm-off'); },
    },
    hideItem,
    { type: 'separator' },
    { label: '종료', click: () => app.quit() },
  ]);
  tray.setContextMenu(trayMenu);
  tray.setToolTip(petsHidden ? '퇴근메이트 (숨김' + until + ')' : '퇴근메이트');
}

ipcMain.handle('settings:get', () => loadSettings());
ipcMain.handle('settings:save', (_e, s) => { saveSettings(s); return true; });
ipcMain.on('mouse:ignore', (_e, ignore) => {
  if (!win) return;
  if (ignore) win.setIgnoreMouseEvents(true, { forward: true });
  else win.setIgnoreMouseEvents(false);
});
ipcMain.on('window:focus', () => { if (win) win.focus(); });
ipcMain.on('tray:icon', (_e, dataUrl) => buildTray(dataUrl));
ipcMain.on('tray:calm', (_e, on) => {
  calm = !!on;
  rebuildMenu();
});
ipcMain.on('app:quit', () => app.quit());
ipcMain.handle('app:version', () => app.getVersion());

// ---------- 자동 업데이트 (GitHub Releases) ----------
// 새 버전을 받으면 조용히 설치하고 바로 다시 켜요. 펫은 몇 초 사라졌다가 돌아와요.
function setupAutoUpdate() {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-downloaded', () => {
    setTimeout(() => autoUpdater.quitAndInstall(true, true), 3000);
  });
  autoUpdater.on('error', () => {}); // 인터넷이 끊겼을 때 등은 다음 확인 때 다시 시도
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  setTimeout(check, 10 * 1000);
  setInterval(check, 3 * 60 * 60 * 1000);
}

app.whenReady().then(() => {
  if (process.platform === 'darwin' && app.dock) app.dock.hide();
  createWindow();
  globalShortcut.register(HIDE_KEY, () => setHidden(!petsHidden));
  setupAutoUpdate();
  screen.on('display-metrics-changed', fitToScreen);
  screen.on('display-added', fitToScreen);
  screen.on('display-removed', fitToScreen);
});

app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('second-instance', () => { if (petsHidden) setHidden(false); else sendUI('friends'); });
app.on('window-all-closed', () => app.quit());
