const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// ── Auto-start the Express server ─────────────────────
require('./server.js');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        icon: path.join(__dirname, 'ai.png'),
        title: 'AI Chat',
        backgroundColor: '#493045',
        show: false
    });

    // Start at login page
    mainWindow.loadFile('login.html');

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    // Remove default menu bar
    mainWindow.setMenuBarVisibility(false);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
