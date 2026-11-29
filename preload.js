
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("tawjihBrowser", {
  navigate: (url) =>
    ipcRenderer.invoke("browser:navigate", url),

  back: () =>
    ipcRenderer.invoke("browser:back"),

  forward: () =>
    ipcRenderer.invoke("browser:forward"),

  reload: () =>
    ipcRenderer.invoke("browser:reload"),

  home: () =>
    ipcRenderer.invoke("browser:home"),

  onNavigation: (callback) => {
    const listener = (event, url) => callback(url);
    ipcRenderer.on("browser:navigation", listener);

    return () => {
      ipcRenderer.removeListener("browser:navigation", listener);
    };
  },

  onError: (callback) => {
    const listener = (event, error) => callback(error);
    ipcRenderer.on("browser:error", listener);

    return () => {
      ipcRenderer.removeListener("browser:error", listener);
    };
  }
});
