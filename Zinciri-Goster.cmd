@echo off
rem AcikSandik - Zincirdeki bilgileri web sitesi olmadan, dogrudan dugumden okur.
rem Sadece okur: islem gondermez, cuzdan istemez. Demo zinciri acik olmali.
title AcikSandik - Zinciri goster
chcp 65001 >nul
cd /d "%~dp0blockchain"
node scripts\zinciri-goster.js
echo.
pause
