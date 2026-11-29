
const {
  app,
  BrowserWindow,
  WebContentsView,
  ipcMain
} = require("electron");

const path = require("path");

let mainWindow;
let browserView;
let browserVisible = false;

const TOOLBAR_HEIGHT = 182;

function updateBrowserBounds() {
  if (!mainWindow || !browserView) return;

  const [width, height] = mainWindow.getContentSize();

  browserView.setBounds({
    x: 0,
    y: TOOLBAR_HEIGHT,
    width,
    height: browserVisible
      ? Math.max(0, height - TOOLBAR_HEIGHT)
      : 0
  });
}

function showBrowser(visible) {
  browserVisible = visible;
  updateBrowserBounds();
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 650,
    title: "TAWJIH WEB",
    backgroundColor: "#0B1220",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  browserView = new WebContentsView({
    webPreferences: {
      partition: "persist:tawjih",
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  mainWindow.contentView.addChildView(browserView);

  updateBrowserBounds();

  browserView.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      browserView.webContents.loadURL(url);
    }
    return { action: "deny" };
  });

  browserView.webContents.on("did-navigate", (event, url) => {
    if (mainWindow) {
      mainWindow.webContents.send("browser:navigation", url);
    }
  });

  browserView.webContents.on("did-fail-load", (event, code, description, url, isMainFrame) => {
    if (mainWindow && isMainFrame && code !== -3) {
      mainWindow.webContents.send("browser:error", {
        code,
        description,
        url
      });
    }
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));

  mainWindow.on("resize", updateBrowserBounds);

  mainWindow.on("closed", () => {
    mainWindow = null;
    browserView = null;
  });
}

ipcMain.handle("browser:navigate", async (event, address) => {
  if (typeof address !== "string" || address.length > 4096) {
    throw new Error("Invalid address");
  }

  const target = new URL(address);

  if (!["http:", "https:", "file:"].includes(target.protocol)) {
    throw new Error("Unsupported address protocol");
  }

  showBrowser(true);
  await browserView.webContents.loadURL(target.href);

  return target.href;
});

ipcMain.handle("browser:back", () => {
  if (browserView.webContents.canGoBack()) {
    browserView.webContents.goBack();
  }
});

ipcMain.handle("browser:forward", () => {
  if (browserView.webContents.canGoForward()) {
    browserView.webContents.goForward();
  }
});

ipcMain.handle("browser:reload", () => {
  if (browserVisible) {
    browserView.webContents.reload();
  }
});

ipcMain.handle("browser:home", () => {
  showBrowser(false);
});

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
