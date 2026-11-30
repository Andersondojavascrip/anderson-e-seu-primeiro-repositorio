#!/usr/bin/env python3
"""
Espelhador de canal/playlist do YouTube — Sem Filtro Studios.

Uso:
  python espelhar.py "https://www.youtube.com/@SeuCanal"            # canal inteiro
  python espelhar.py "https://www.youtube.com/@SeuCanal/shorts"     # só Shorts
  python espelhar.py URL --limite 20                                # só os 20 mais recentes
  python espelhar.py URL --drive gdrive:SemFiltro/Videos            # também envia ao Google Drive (rclone)

O que ele faz:
  - Baixa cada vídeo em MP4 (melhor qualidade compatível com Instagram/TikTok).
  - Salva junto: miniatura (.jpg) e metadados (.info.json com título, descrição e tags),
    que o agendador usa depois para montar a legenda.
  - Mantém um arquivo de histórico (baixados.txt): rodar de novo só baixa vídeos novos.
  - Se --drive (ou a variável RCLONE_DESTINO) estiver definido, copia tudo para o Drive.

Use apenas em canais próprios ou com autorização/licença do dono do conteúdo.
"""
import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

try:
    import yt_dlp
except ImportError:
    sys.exit("yt-dlp não está instalado. Rode: pip install -U yt-dlp")


def montar_opcoes(saida: Path, limite: int | None, cookies: str | None) -> dict:
    opcoes = {
        # MP4 H.264 + AAC: o formato mais aceito por Instagram/TikTok/Postiz.
        "format": "bv*[vcodec^=avc1][ext=mp4]+ba[ext=m4a]/bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b",
        "merge_output_format": "mp4",
        "outtmpl": str(saida / "%(channel|uploader|Canal)s" / "%(upload_date>%Y-%m-%d|0000-00-00)s - %(title).80B [%(id)s].%(ext)s"),
        "download_archive": str(saida / "baixados.txt"),
        "writeinfojson": True,
        "writethumbnail": True,
        "postprocessors": [
            {"key": "FFmpegThumbnailsConvertor", "format": "jpg", "when": "before_dl"},
        ],
        "clean_infojson": True,
        "ignoreerrors": True,          # um vídeo com erro não derruba o resto
        "retries": 10,
        "fragment_retries": 10,
        "continuedl": True,
        "concurrent_fragment_downloads": 4,
        # Pausas entre vídeos para reduzir bloqueio do YouTube.
        "sleep_interval": 3,
        "max_sleep_interval": 8,
        "windowsfilenames": True,      # nomes de arquivo válidos no Windows
        "quiet": False,
        "no_warnings": False,
    }
    if limite:
        opcoes["playlistend"] = limite
    if cookies:
        opcoes["cookiefile"] = cookies
    return opcoes


def enviar_drive(saida: Path, destino: str) -> None:
    if not shutil.which("rclone"):
        print("[drive] rclone não encontrado — pulando envio ao Drive.")
        return
    print(f"[drive] Copiando {saida} -> {destino} ...")
    subprocess.run(
        ["rclone", "copy", str(saida), destino, "--progress", "--transfers", "4",
         "--exclude", "*.part", "--exclude", "*.ytdl"],
        check=False,
    )


def main() -> None:
    p = argparse.ArgumentParser(description="Espelha um canal/playlist do YouTube.")
    p.add_argument("url", help="Link do canal, playlist ou vídeo")
    p.add_argument("--saida", default=os.environ.get("PASTA_VIDEOS", "videos"),
                   help="Pasta onde salvar (padrão: ./videos)")
    p.add_argument("--limite", type=int, default=None, help="Baixar só os N mais recentes")
    p.add_argument("--drive", default=os.environ.get("RCLONE_DESTINO") or None,
                   help="Destino rclone, ex.: gdrive:SemFiltro/Videos")
    p.add_argument("--cookies", default=os.environ.get("COOKIES_YOUTUBE") or None,
                   help="cookies.txt exportado do navegador (se o YouTube pedir login)")
    a = p.parse_args()

    saida = Path(a.saida).resolve()
    saida.mkdir(parents=True, exist_ok=True)
    cookies = a.cookies if a.cookies and Path(a.cookies).is_file() else None

    print(f"[espelho] Origem: {a.url}\n[espelho] Destino: {saida}")
    with yt_dlp.YoutubeDL(montar_opcoes(saida, a.limite, cookies)) as ydl:
        erro = ydl.download([a.url])

    total = len(list(saida.rglob("*.mp4")))
    print(f"[espelho] Concluído. {total} vídeo(s) MP4 na pasta.")
    if erro:
        print("[espelho] Alguns vídeos falharam (privados, restritos ou bloqueados). Rode de novo para tentar só os que faltam.")

    if a.drive:
        enviar_drive(saida, a.drive)


if __name__ == "__main__":
    main()
