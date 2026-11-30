const {contextBridge,ipcRenderer}=require('electron');
const methods=['state','tab:new','tab:activate','tab:close','navigate','home','back','forward','reload','panel','private','favorite','favorite:remove','history:clear','settings','link:add','link:remove','download:action','print','pdf','ai'];
contextBridge.exposeInMainWorld('tawjihBrowser',{...Object.fromEntries(methods.map(k=>[k,(...args)=>ipcRenderer.invoke(k,...args)])),onState:cb=>ipcRenderer.on('state',(_e,s)=>cb(s)),onNotice:cb=>ipcRenderer.on('notice',(_e,s)=>cb(s))});
