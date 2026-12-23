@echo off
rem Abre Bip en una ventana de Edge sin pestanas ni barra de direcciones.
setlocal
set "GAME=%~dp0dist\index.html"
if not exist "%GAME%" (
  echo No se encuentra dist\index.html. Ejecuta "npm install" y "npm run build" en esta carpeta.
  pause
  exit /b 1
)
set "URL=file:///%GAME:\=/%"
start "" msedge --app="%URL%" --start-fullscreen
