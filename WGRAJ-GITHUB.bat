@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Wgraj na GitHub

echo.
echo  ========================================
echo    Read Like A King - push na GitHub
echo  ========================================
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo [BLAD] Git nie jest zainstalowany.
  echo Pobierz z: https://git-scm.com/download/win
  pause
  exit /b 1
)

git remote get-url origin >nul 2>&1
if errorlevel 1 (
  git remote add origin https://github.com/ddamdam/read-like-a-king-speed-reader-rsvp-.git
)

git branch -M main 2>nul

echo.
git status -sb
echo.

set "MSG=%~1"
if "%MSG%"=="" (
  set /p MSG="Opis commita (Enter = Update): "
)
if "%MSG%"=="" set "MSG=Update"

git add -A
git commit -m "%MSG%"
if errorlevel 1 (
  echo.
  echo Brak nowych zmian do wyslania lub commit sie nie powiodl.
  pause
  exit /b 1
)

echo.
echo Wysylam na GitHub...
git push -u origin main
if errorlevel 1 (
  echo.
  echo [BLAD] Push nie powiodl sie. Zaloguj sie do GitHub i sprobuj ponownie.
  pause
  exit /b 1
)

echo.
echo Gotowe: https://github.com/ddamdam/read-like-a-king-speed-reader-rsvp-
pause
