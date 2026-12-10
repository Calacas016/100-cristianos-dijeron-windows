
const { app, BrowserWindow } = require("electron");
const http = require("http");
const fs = require("fs");
const path = require("path");

let server;
let baseUrl;
let mainWindow;

const root = __dirname;

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function startLocalServer() {
  return new Promise((resolve, reject) => {
    server = http.createServer((req, res) => {
      let pathname;

      try {
        pathname = decodeURIComponent(
          new URL(req.url, "http://127.0.0.1").pathname
        );
      } catch {
        res.writeHead(400);
        return res.end("Bad request");
      }

      if (pathname === "/") pathname = "/index.html";

      const file = path.resolve(root, "." + pathname);

      if (
        !file.startsWith(root + path.sep) &&
        file !== path.join(root, "index.html")
      ) {
        res.writeHead(403);
        return res.end("Forbidden");
      }

      fs.readFile(file, (err, data) => {
        if (err) {
          res.writeHead(404);
          return res.end("Not found");
        }

        res.writeHead(200, {
          "Content-Type":
            mime[path.extname(file).toLowerCase()] ||
            "application/octet-stream",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff"
        });

        res.end(data);
      });
    });

    server.once("error", reject);

    server.listen(0, "127.0.0.1", () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 950,
    minWidth: 1050,
    minHeight: 700,
    autoHideMenuBar: true,
    backgroundColor: "#080b25",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  // CORRECCIÓN:
  // Permite abrir la pantalla de proyección como ventana
  // nativa de Electron, sin bloquear window.open().
  mainWindow.webContents.setWindowOpenHandler(() => ({
    action: "allow",
    overrideBrowserWindowOptions: {
      width: 1280,
      height: 800,
      minWidth: 800,
      minHeight: 500,
      autoHideMenuBar: true,
      backgroundColor: "#080b25",
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    }
  }));

  mainWindow.loadURL(`${baseUrl}/index.html`);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  await startLocalServer();

  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
}).catch(err => {
  console.error("No se pudo iniciar la aplicación:", err);
  app.quit();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  if (server) server.close();
});
