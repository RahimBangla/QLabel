'use strict';
// The only bridge between the label tool and the computer. The page sees window.qlHost.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('qlHost', {
  kind: 'desktop',
  info: () => ipcRenderer.invoke('ql:info'),
  printers: () => ipcRenderer.invoke('ql:printers'),
  print: options => ipcRenderer.invoke('ql:print', options),
  autostart: on => ipcRenderer.invoke('ql:autostart', on),
  http: req => ipcRenderer.invoke('ql:http', req),
  backup: json => ipcRenderer.invoke('ql:backup', json),
  openBackups: () => ipcRenderer.invoke('ql:openBackups'),
  testPdf: options => ipcRenderer.invoke('ql:testPdf', options)
});
