@echo off
title ARGON.automate - servidor local
set "ComSpec=%WINDIR%\System32\cmd.exe"
set "NODE_OPTIONS=--use-system-ca"
cd /d "%~dp0argon-automate"

echo ============================================
echo   ARGON.automate
echo   Iniciando servidor en http://localhost:3000
echo ============================================
echo.
echo   NO cierres esta ventana mientras uses la pagina.
echo   Para apagar el servidor: cierra esta ventana o pulsa Ctrl + C.
echo.

call npm run dev

echo.
echo El servidor se detuvo. Pulsa una tecla para cerrar.
pause >nul
