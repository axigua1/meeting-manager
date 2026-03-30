const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // 数据持久化
  readData:     ()       => ipcRenderer.invoke('data:read'),
  writeData:    (data)   => ipcRenderer.invoke('data:write', data),
  getDataPath:  ()       => ipcRenderer.invoke('data:path'),
  showDataFile: ()       => ipcRenderer.invoke('show-data-file'),

  // 系统通知
  notify: (opts) => ipcRenderer.invoke('notify', opts),

  // 主进程推送给渲染进程
  onNav:             (cb) => ipcRenderer.on('nav',              (_, v) => cb(v)),
  onCheckReminders:  (cb) => ipcRenderer.on('check-reminders',  ()     => cb()),
})
