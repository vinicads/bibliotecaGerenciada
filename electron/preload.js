const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  livros: {
    listar: () => ipcRenderer.invoke('livros:listar'),
    buscar: (filtros) => ipcRenderer.invoke('livros:buscar', filtros),
    criar: (data) => ipcRenderer.invoke('livros:criar', data),
    atualizar: (id, data) => ipcRenderer.invoke('livros:atualizar', id, data),
    deletar: (id) => ipcRenderer.invoke('livros:deletar', id)
  },
  emprestimos: {
    listar: () => ipcRenderer.invoke('emprestimos:listar'),
    criar: (data) => ipcRenderer.invoke('emprestimos:criar', data),
    devolver: (tombo) => ipcRenderer.invoke('emprestimos:devolver', tombo)
  }
});
