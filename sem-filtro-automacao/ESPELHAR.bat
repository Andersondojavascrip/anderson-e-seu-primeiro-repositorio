@echo off
chcp 65001 >nul
cd /d "%~dp0"
set /p LINK=Cole o link do canal/playlist do YouTube e aperte ENTER: 
docker compose run --rm ferramentas espelhar.py "%LINK%"
echo.
echo Pronto. Os videos estao na pasta definida em PASTA_LOCAL_VIDEOS (padrao: .\videos).
pause
