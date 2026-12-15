// رفيق المسلم — نسخة ويندوز. تفتح الموقع نفسه، فكل تعديل على البرنامج يصل تلقائياً،
// ويعمل بدون إنترنت بعد أول تشغيل (عامل الخدمة يخزّن الصفحات). وغلاف البرنامج يحدّث نفسه من إصدارات GitHub.
const { app, BrowserWindow, Tray, Menu, shell, session, nativeImage } = require("electron");
const path = require("path");
const { autoUpdater } = require("electron-updater");

const SITE = "https://ityoucef-dotcom.github.io/Baqara/";
const OFFLINE_URL = require("url").pathToFileURL(path.join(__dirname, "offline.html")).href;
app.setAppUserModelId("com.belhadia.rafiq");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required"); // الأذان يُرفع في وقته
let win = null, tray = null, quitting = false;

if (!app.requestSingleInstanceLock()) { app.quit(); }
app.on("second-instance", () => show());

function show() { if (!win) return create(); win.show(); if (win.isMinimized()) win.restore(); win.focus(); }

function create() {
  win = new BrowserWindow({
    width: 1200, height: 840, minWidth: 380, minHeight: 560,
    title: "رفيق المسلم", icon: path.join(__dirname, "tray.png"), backgroundColor: "#0f2a22", autoHideMenuBar: true,
    webPreferences: { backgroundThrottling: false, spellcheck: false, contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  win.loadURL(SITE);
  win.webContents.session.setPermissionRequestHandler((wc, perm, cb) => cb(["notifications", "media", "geolocation", "fullscreen"].includes(perm)));
  win.webContents.on("did-fail-load", (e, code, desc, url, isMain) => { if (isMain && code !== -3) win.loadFile(path.join(__dirname, "offline.html")); });
  win.webContents.on("will-navigate", (e, url) => {
    if (url.startsWith("rafiq://retry")) { e.preventDefault(); win.loadURL(SITE); return; }
    if (url.startsWith(SITE) || url === OFFLINE_URL) return;
    e.preventDefault();
    if (/^(https?|mailto|tel):/i.test(url)) shell.openExternal(url); // never hand other schemes (file:, custom handlers) to the system
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?|mailto|tel):/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("before-input-event", (e, i) => {
    if (i.type !== "keyDown") return;
    if (i.key === "F5" || (i.control && i.key.toLowerCase() === "r")) win.webContents.reload();
    if (i.key === "F11") win.setFullScreen(!win.isFullScreen());
    if (i.control && (i.key === "=" || i.key === "+")) win.webContents.setZoomLevel(win.webContents.getZoomLevel() + 0.5);
    if (i.control && i.key === "-") win.webContents.setZoomLevel(win.webContents.getZoomLevel() - 0.5);
    if (i.control && i.key === "0") win.webContents.setZoomLevel(0);
  });
  // closing hides to the tray so prayer times and reminders keep working
  win.on("close", e => { if (!quitting) { e.preventDefault(); win.hide(); } });
  win.on("closed", () => { win = null; });
}

function makeTray() {
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, "tray.png")).resize({ width: 16, height: 16 }));
  tray.setToolTip("رفيق المسلم");
  const startup = () => app.getLoginItemSettings().openAtLogin;
  const menu = () => Menu.buildFromTemplate([
    { label: "فتح رفيق المسلم", click: show },
    { label: "التشغيل مع بدء ويندوز", type: "checkbox", checked: startup(), click: m => { app.setLoginItemSettings({ openAtLogin: m.checked, args: ["--hidden"] }); } },
    { label: "البحث عن تحديث", click: () => autoUpdater.checkForUpdatesAndNotify().catch(() => {}) },
    { type: "separator" },
    { label: "إغلاق البرنامج نهائياً", click: () => { quitting = true; app.quit(); } }
  ]);
  tray.setContextMenu(menu());
  tray.on("right-click", () => tray.setContextMenu(menu()));
  tray.on("click", show);
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(["notifications", "geolocation", "media", "clipboard-sanitized-write", "fullscreen"].includes(perm)));
  create();
  if (process.argv.includes("--hidden")) win.hide();
  makeTray();
  // first run: start with Windows so the adhan and reminders work all day (can be turned off from the tray menu)
  try { const fs = require("fs"), f = path.join(app.getPath("userData"), ".first"); if (!fs.existsSync(f)) { fs.writeFileSync(f, "1"); app.setLoginItemSettings({ openAtLogin: true, args: ["--hidden"] }); } } catch (e) {}
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on("update-downloaded", () => { autoUpdater.quitAndInstall(true, true); quitting = true; });
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  setTimeout(check, 10000); setInterval(check, 6 * 3600 * 1000);
  // the web app itself: ask the service worker to look for a new version now and then
  setInterval(() => { if (win) win.webContents.executeJavaScript("navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(r=>r&&r.update())").catch(() => {}); }, 3600 * 1000);
});
app.on("before-quit", () => { quitting = true; });
app.on("window-all-closed", e => { /* stay in the tray */ });
