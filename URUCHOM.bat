@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Kosiarka Kosiorka

echo.
echo  ========================================
echo    Kosiarka Kosiorka - uruchamianie...
echo  ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [BLAD] Node.js nie jest zainstalowany.
  echo Pobierz z: https://nodejs.org/
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Instalacja zaleznosci - pierwsze uruchomienie...
  call npm install
  if errorlevel 1 (
    echo [BLAD] npm install nie powiodl sie.
    pause
    exit /b 1
  )
)

echo Serwer startuje na: http://localhost:3000
echo Zamknij to okno aby zatrzymac program.
echo.
start "" "http://localhost:3000"
call npm run dev
