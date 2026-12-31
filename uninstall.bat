@echo off
cd /d "%~dp0"
if not exist resources\game.asar (echo Mod is not installed, nothing changed & pause & exit /b 0)
if exist resources\app.asar (echo ERROR: resources\app.asar already exists, nothing changed & pause & exit /b 1)
ren resources\game.asar app.asar
if errorlevel 1 (echo ERROR: files are in use. Close the game and try again & pause & exit /b 1)
if exist resources\game.asar.unpacked ren resources\game.asar.unpacked app.asar.unpacked
if exist resources\app\boot.js rmdir /s /q resources\app
echo OK. Mod removed, the game is back to original.
pause
