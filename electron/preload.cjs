const { contextBridge, ipcRenderer } = require('electron');

// Expose only the explicit operations the renderer needs. Node.js is not
// available directly to React, and arbitrary IPC channels cannot be invoked.
contextBridge.exposeInMainWorld('appserv', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),
  getAdminStatus: () => ipcRenderer.invoke('app:admin-status'),
  getServiceStatuses: () => ipcRenderer.invoke('services:status'),
  controlService: (service, action) => ipcRenderer.invoke('services:control', { service, action }),
  savePort: (service, port) => ipcRenderer.invoke('ports:save', { service, port }),
  resetPort: (service) => ipcRenderer.invoke('ports:reset', { service }),
  selectConfigFile: (service) => ipcRenderer.invoke('dialog:select-config', service),
  openQuickLink: (linkId) => ipcRenderer.invoke('links:open', linkId)
});
