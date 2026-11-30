@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist .env copy .env.example .env >nul && echo Criei o arquivo .env - edite ele antes de continuar. && notepad .env
docker compose up -d --build
echo.
echo Postiz abrindo em http://localhost:4007 (pode levar 1-2 minutos na primeira vez).
start http://localhost:4007
pause
