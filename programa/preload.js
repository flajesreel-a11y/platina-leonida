const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('leo',{all:()=>ipcRenderer.invoke('db-all'),set:(k,v)=>ipcRenderer.invoke('db-set',k,v),del:k=>ipcRenderer.invoke('db-del',k),upload:(b,t)=>ipcRenderer.invoke('upload',b,t),save:(n,d)=>ipcRenderer.invoke('save-file',n,d)});
