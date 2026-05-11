const { app, BrowserWindow, Tray, Menu, ipcMain, screen, nativeImage } = require('electron')
const path = require('path')
const fs = require('fs')

const CONFIG_PATH = path.join(app.getPath('userData'), 'config.json')

function loadConfig() {
  try {
    return { intervalMinutes: 45, breakMinutes: 5, ...JSON.parse(fs.readFileSync(CONFIG_PATH)) }
  } catch {
    return { intervalMinutes: 45, breakMinutes: 5 }
  }
}

function saveConfig(c) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(c))
  config = c
}

let config = loadConfig()
let tray, catTimer
let overlayWindows = []
let settingsWin = null

// zh-CN / zh-TW / zh-HK / zh-MO → 中文，其余英文
const isChinese = app.getLocale().startsWith('zh')
const lang = isChinese ? 'zh' : 'en'

const t = {
  zh: { summon: '立刻召唤橘猫', settings: '设置', quit: '退出' },
  en: { summon: 'Summon Cat Now', settings: 'Settings', quit: 'Quit' }
}[lang]

app.dock.hide()
app.on('window-all-closed', e => e.preventDefault())

app.whenReady().then(() => {
  setupTray()
  startTimer()
})

// ── Tray ─────────────────────────────────────────────────────────────────────

function setupTray() {
  tray = new Tray(nativeImage.createEmpty())
  tray.setTitle('🐱')
  rebuildTrayMenu()
}

function rebuildTrayMenu() {
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: t.summon, click: showCat },
    { type: 'separator' },
    { label: t.settings, click: openSettings },
    { type: 'separator' },
    { label: t.quit, role: 'quit' }
  ]))
}

// ── Timer ─────────────────────────────────────────────────────────────────────

function startTimer() {
  clearInterval(catTimer)
  catTimer = setInterval(showCat, config.intervalMinutes * 60 * 1000)
}

// ── Overlay ───────────────────────────────────────────────────────────────────

function showCat() {
  if (overlayWindows.length > 0) return

  for (const display of screen.getAllDisplays()) {
    const win = new BrowserWindow({
      x: display.bounds.x,
      y: display.bounds.y,
      width: display.bounds.width,
      height: display.bounds.height,
      frame: false,
      transparent: true,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      webPreferences: { nodeIntegration: true, contextIsolation: false }
    })
    win.setAlwaysOnTop(true, 'screen-saver')
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
    win.loadFile('overlay.html', { query: { break: String(config.breakMinutes * 60), lang } })
    overlayWindows.push(win)
  }
}

function dismissCat() {
  overlayWindows.forEach(w => { if (!w.isDestroyed()) w.close() })
  overlayWindows = []
}

// ── Settings ──────────────────────────────────────────────────────────────────

function openSettings() {
  if (settingsWin && !settingsWin.isDestroyed()) {
    settingsWin.focus()
    return
  }
  settingsWin = new BrowserWindow({
    width: 420,
    height: 280,
    resizable: false,
    titleBarStyle: 'hiddenInset',
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  })
  settingsWin.loadFile('settings.html', { query: { lang } })
  settingsWin.on('closed', () => settingsWin = null)
}

// ── IPC ───────────────────────────────────────────────────────────────────────

ipcMain.on('dismiss', dismissCat)
ipcMain.on('summon-cat', showCat)
ipcMain.on('get-config', e => { e.returnValue = config })
ipcMain.on('save-settings', (_, newConfig) => {
  saveConfig(newConfig)
  startTimer()
})
