@echo off
chcp 65001 >nul
title DeepIdle Always-on-Top Launcher
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0topmost.ps1"
