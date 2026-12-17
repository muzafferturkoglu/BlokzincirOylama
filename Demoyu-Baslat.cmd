@echo off
rem ===========================================================================
rem  AcikSandik - Demoyu tek tikla baslat
rem  1) Demo blokzincirini kendi penceresinde baslatir
rem  2) Zincir hazir olunca ornek secimleri kurar, oylamayi baslatir, ornek oylari verir;
rem     Sandik bolumu icin sandikli ornek secimleri ve tutanaklari kurar
rem  3) Web sitesini kendi penceresinde baslatir
rem  4) Tarayicida siteyi acar
rem  Kapatmak icin: acilan "Demo zinciri" ve "Web sitesi" pencerelerini kapatin.
rem  Not: Zincir kapaninca tum demo verisi silinir; bu dosyayi yeniden calistirin.
rem ===========================================================================
title AcikSandik - Demo baslatiliyor
cd /d "%~dp0"
echo.
echo  AcikSandik demo baslatiliyor...
echo.

call :zincir_calisiyor_mu
if %errorlevel%==0 goto zincir_hazir

echo  [1/4] Demo zinciri baslatiliyor (yeni pencere)...
start "AcikSandik - Demo zinciri (KAPATMAYIN)" /d "%~dp0blockchain" cmd /k npm.cmd run demo:dugum
echo        Zincirin hazir olmasi bekleniyor...
:bekle
timeout /t 2 /nobreak >nul
call :zincir_calisiyor_mu
if not %errorlevel%==0 goto bekle
goto zincir_basladi

:zincir_hazir
echo  [1/4] Demo zinciri zaten calisiyor, yeni pencere acilmadi.

:zincir_basladi
echo        Zincir hazir.
echo.
echo  [2/4] Ornek secimler kuruluyor ve oylama baslatiliyor...
pushd "%~dp0blockchain"
call npm.cmd run --silent demo:kur
call npm.cmd run --silent demo:baslat
call npm.cmd run --silent demo:ornek-oylar
echo        Sandikli ornek secimler kuruluyor (yaklasik yarim dakika)...
call npm.cmd run --silent demo:sandik
call npm.cmd run --silent demo:sayac
popd
echo.

curl -s -o nul http://localhost:5173 >nul 2>&1
if %errorlevel%==0 goto site_hazir
echo  [3/4] Web sitesi baslatiliyor (yeni pencere)...
start "AcikSandik - Web sitesi (KAPATMAYIN)" /d "%~dp0frontend" cmd /k npm.cmd run gelistir
timeout /t 5 /nobreak >nul
goto tarayici

:site_hazir
echo  [3/4] Web sitesi zaten calisiyor, yeni pencere acilmadi.

:tarayici
echo  [4/4] Tarayicida aciliyor: http://localhost:5173
start "" http://localhost:5173
echo.
echo  Hazir. Bu pencereyi kapatabilirsiniz.
echo  "Demo zinciri" ve "Web sitesi" pencereleri acik kalmali.
echo.
echo  MetaMask "nonce" hatasi verirse bu dosyayi yeniden calistirin.
echo.
pause
exit /b 0

:zincir_calisiyor_mu
curl -s -o nul -X POST -H "content-type: application/json" --data "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"eth_blockNumber\",\"params\":[]}" http://127.0.0.1:8545 >nul 2>&1
exit /b %errorlevel%
