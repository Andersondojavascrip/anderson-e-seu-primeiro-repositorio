@echo off
chcp 65001 >nul
REM Cria uma tarefa no Windows que roda o download de todos os canais do canais.txt a cada 6 horas.
cd /d "%~dp0"
schtasks /create /f /sc hourly /mo 6 /tn "SemFiltro - Baixar canais" /tr "\"%~dp0BAIXAR_CANAL.bat\" auto"
echo.
echo Pronto. A cada 6 horas o Windows baixa os videos novos de todos os canais do canais.txt.
echo Para desligar: schtasks /delete /tn "SemFiltro - Baixar canais" /f
pause
