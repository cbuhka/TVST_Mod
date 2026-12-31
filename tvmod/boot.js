// TVST Mod: запускает игру из game.asar и добавляет панель (F1).
"use strict";
const { app, ipcMain } = require("electron");
const fs = require("fs");
const path = require("path");
const GAME = path.join(path.dirname(__dirname), "game.asar");

// С модом результаты не уходят в общую онлайн-таблицу рекордов.
const handle = ipcMain.handle.bind(ipcMain);
ipcMain.handle = (channel, fn) => handle(channel, channel !== "async-call" ? fn : (e, method, p, ...rest) =>
  /^\/(scores|online\/results)/.test(String(p)) ? { ok: false, status: 0, error: "mod" } : fn(e, method, p, ...rest));

app.on("browser-window-created", (_e, win) => {
  win.webContents.on("dom-ready", () => {
    const code = fs.readFileSync(path.join(__dirname, "mod.js"), "utf8");
    win.webContents.executeJavaScript(code + "\n;0").catch((err) => console.error("[TvMod]", err));
  });
});
app.setAppPath(GAME);
require(path.join(GAME, "main.js"));
