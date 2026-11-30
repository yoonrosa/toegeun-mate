const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (s) => ipcRenderer.invoke('settings:save', s),
  setIgnore: (ignore) => ipcRenderer.send('mouse:ignore', ignore),
  focusWindow: () => ipcRenderer.send('window:focus'),
  setTrayCalm: (on) => ipcRenderer.send('tray:calm', on),
  setTrayIcon: (dataUrl) => ipcRenderer.send('tray:icon', dataUrl),
  onUI: (cb) => ipcRenderer.on('ui', (_e, action) => cb(action)),
  quit: () => ipcRenderer.send('app:quit'),
  getVersion: () => ipcRenderer.invoke('app:version'),
});
