@echo off
chcp 65001 >nul
title Sem Filtro Studios - Baixar canal do YouTube
cd /d "%~dp0"

REM ===== Pasta onde os videos ficam. Para ir direto ao Drive, troque por: G:\Meu Drive\SemFiltro\Videos
set "PASTA=%~dp0videos"

if not exist "bin" mkdir bin
if not exist "bin\yt-dlp.exe" (
  echo Primeira vez: baixando o yt-dlp...
  curl -L -o "bin\yt-dlp.exe" https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe
)
if not exist "bin\ffmpeg.exe" (
  echo Primeira vez: baixando o ffmpeg ^(uns 100 MB, so uma vez^)...
  curl -L -o "bin\ffmpeg.zip" https://github.com/yt-dlp/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip
  tar -xf "bin\ffmpeg.zip" -C bin
  for /r bin %%f in (ffmpeg.exe ffprobe.exe) do if exist "%%f" copy /y "%%f" bin\ >nul
  del "bin\ffmpeg.zip"
)
"bin\yt-dlp.exe" -U >nul 2>&1

set "LINK="
if /i "%~1"=="auto" goto BAIXAR
echo.
echo ============================================================
echo  Cole o link do CANAL (ex.: https://www.youtube.com/@Canal)
echo  Deixe em branco e aperte ENTER para baixar todos os canais
echo  que estao no arquivo canais.txt
echo ============================================================
set /p LINK=Link: 
:BAIXAR

set OPCOES=-f "bv*[vcodec^=avc1][ext=mp4]+ba[ext=m4a]/bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b" --merge-output-format mp4 --ffmpeg-location bin --download-archive "%PASTA%\baixados.txt" --write-info-json --write-thumbnail --convert-thumbnails jpg --windows-filenames --ignore-errors --sleep-interval 3 --max-sleep-interval 8 -o "%PASTA%\%%(channel|uploader)s\%%(upload_date>%%Y-%%m-%%d)s - %%(title).80B [%%(id)s].%%(ext)s"
if exist "config\cookies.txt" set OPCOES=%OPCOES% --cookies "config\cookies.txt"

if "%LINK%"=="" (
  "bin\yt-dlp.exe" %OPCOES% -a canais.txt
) else (
  "bin\yt-dlp.exe" %OPCOES% "%LINK%"
)

if /i "%~1"=="auto" exit /b
echo.
echo Pronto! Videos salvos em: %PASTA%
echo Rodar de novo baixa so os videos novos.
start "" "%PASTA%"
pause
