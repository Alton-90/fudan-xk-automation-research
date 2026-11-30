@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title Fudan XK Helper - Local Server

where node >nul 2>nul
if errorlevel 1 (
    echo [Error] Node.js not found. Please install Node.js v20+: https://nodejs.org/
    pause
    exit /b 1
)

node "%~dp0launcher.js"
if errorlevel 1 (
    echo.
    echo [Error] Server exited unexpectedly.
    pause
)
