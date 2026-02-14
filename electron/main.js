const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const database = require(path.join(__dirname, 'database.js'));

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const indexPath = path.resolve(__dirname, '../frontend/dist/frontend/index.html');
  win.loadURL(`file://${indexPath}`);
  win.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle('livros:listar', () => database.listarLivros());
ipcMain.handle('livros:buscar', (event, filtros) => database.buscarLivros(filtros));
ipcMain.handle('livros:criar', (event, data) => database.criarLivro(data));
ipcMain.handle('livros:atualizar', (event, id, data) => database.atualizarLivro(id, data));
ipcMain.handle('livros:deletar', (event, id) => database.deletarLivro(id));

ipcMain.handle('emprestimos:listar', () => database.buscarEmprestimos());
ipcMain.handle('emprestimos:criar', (event, data) => database.emprestarLivro(data));
ipcMain.handle('emprestimos:devolver', (event, tombo) => database.devolverLivro(tombo));
