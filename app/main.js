const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, Notification, shell } = require('electron')
const path = require('path')
const fs = require('fs')

// 数据文件路径
const DATA_PATH = path.join(app.getPath('userData'), 'data.json')

let mainWindow = null
let tray = null
let isQuiting = false

// ─── 数据读写 ───────────────────────────────────────────
function readData() {
  try {
    if (fs.existsSync(DATA_PATH)) {
      return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'))
    }
  } catch (e) {}
  return { topics: [], templates: [] }
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf8')
    return true
  } catch (e) {
    return false
  }
}

// ─── 窗口 ────────────────────────────────────────────────
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: '会议工作管家',
    backgroundColor: '#f0f2f8',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
    // 无边框可选，注释掉保留标准标题栏
    // frame: false,
  })

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'))

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  // 关闭时最小化到托盘，不真正退出
  mainWindow.on('close', (e) => {
    if (!isQuiting) {
      e.preventDefault()
      mainWindow.hide()
      if (Notification.isSupported()) {
        new Notification({
          title: '会议工作管家',
          body: '程序已最小化到系统托盘，继续在后台运行',
          silent: true,
        }).show()
      }
    }
  })
}

// ─── 系统托盘 ────────────────────────────────────────────
function createTray() {
  // 从 icon.png 文件加载托盘图标
  const iconPath = path.join(__dirname, 'icon.png')
  let trayIcon
  try {
    trayIcon = nativeImage.createFromPath(iconPath)
    trayIcon = trayIcon.resize({ width: 16, height: 16 })
  } catch (e) {
    trayIcon = nativeImage.createEmpty()
  }

  tray = new Tray(trayIcon)
  tray.setToolTip('会议工作管家')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '打开主界面',
      click: () => { mainWindow.show(); mainWindow.focus() },
    },
    { type: 'separator' },
    {
      label: '查看今日提醒',
      click: () => {
        mainWindow.show()
        mainWindow.focus()
        mainWindow.webContents.send('nav', 'reminders')
      },
    },
    { type: 'separator' },
    {
      label: '退出程序',
      click: () => { isQuiting = true; app.quit() },
    },
  ])

  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => { mainWindow.show(); mainWindow.focus() })
}

// ─── IPC 通信 ────────────────────────────────────────────
ipcMain.handle('data:read', () => readData())
ipcMain.handle('data:write', (_, data) => writeData(data))
ipcMain.handle('data:path', () => DATA_PATH)

// 发送系统通知
ipcMain.handle('notify', (_, { title, body, urgency }) => {
  if (!Notification.isSupported()) return
  const n = new Notification({
    title,
    body,
    urgency: urgency || 'normal',
    timeoutType: 'default',
  })
  n.on('click', () => { mainWindow.show(); mainWindow.focus() })
  n.show()
})

// 在文件管理器中显示数据文件
ipcMain.handle('show-data-file', () => {
  shell.showItemInFolder(DATA_PATH)
})

// ─── APP 生命周期 ─────────────────────────────────────────
app.whenReady().then(() => {
  createWindow()
  createTray()
})

app.on('window-all-closed', (e) => {
  // 阻止自动退出，保持托盘常驻
  e.preventDefault()
})

app.on('activate', () => {
  if (mainWindow) { mainWindow.show(); mainWindow.focus() }
})

// ─── 提醒定时器 ──────────────────────────────────────────
// 每分钟检查一次截止时间
setInterval(() => {
  if (!mainWindow) return
  mainWindow.webContents.send('check-reminders')
}, 60 * 1000)
