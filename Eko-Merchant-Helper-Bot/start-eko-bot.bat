@echo off
title Eko Merchant Helper AI Bot Launcher
echo =================================================================
echo   🚀 Starting Eko Merchant Helper AI Bot (Dual Mode)
echo   🤖 Powered by Local Hermes Agent & Telegram Bot
echo =================================================================
echo.

cd /d "%~dp0"

echo [1/2] Checking dependencies...
if not exist "node_modules" (
    echo Installing npm packages...
    call npm install
)

echo [2/2] Launching Eko Bot Server & Web Simulator...
echo.
echo 💡 Web Dashboard will open automatically at http://localhost:3000
echo 💡 Press Ctrl+C at any time to stop the server.
echo =================================================================
echo.

start http://localhost:3000
node server.js
pause
