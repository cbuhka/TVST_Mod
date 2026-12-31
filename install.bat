@echo off
cd /d "%~dp0"
if not exist "TV Station Tycoon.exe" (echo ERROR: put these files next to "TV Station Tycoon.exe" & pause & exit /b 1)
if not exist tvmod\boot.js (echo ERROR: tvmod folder not found & pause & exit /b 1)
if not exist resources\app.asar goto already
if exist resources\game.asar (echo ERROR: both app.asar and game.asar exist in resources, nothing changed & pause & exit /b 1)
if exist resources\app (echo ERROR: resources\app already exists, nothing changed & pause & exit /b 1)
if not exist resources\app.asar.unpacked goto files
ren resources\app.asar.unpacked game.asar.unpacked
if errorlevel 1 goto busy
:files
ren resources\app.asar game.asar
if errorlevel 1 goto undo
goto copy
:already
if not exist resources\game.asar (echo ERROR: resources\app.asar not found & pause & exit /b 1)
:copy
xcopy /e /i /y /q tvmod resources\app >nul
if errorlevel 1 (echo ERROR: could not copy the mod. Run uninstall.bat & pause & exit /b 1)
echo OK. Mod installed. Start the game, press F1.
pause
exit /b 0
:undo
if exist resources\game.asar.unpacked ren resources\game.asar.unpacked app.asar.unpacked
:busy
echo ERROR: files are in use. Close the game and run install.bat again.
pause
exit /b 1
