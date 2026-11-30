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
import time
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


def ler_lista(arquivo: Path) -> list[str]:
    if not arquivo.is_file():
        return []
    linhas = arquivo.read_text(encoding="utf-8-sig").splitlines()
    return [l.strip() for l in linhas if l.strip() and not l.strip().startswith("#")]


def baixar(urls: list[str], saida: Path, limite, cookies, drive) -> None:
    for url in urls:
        print(f"[espelho] Origem: {url}\n[espelho] Destino: {saida}")
        with yt_dlp.YoutubeDL(montar_opcoes(saida, limite, cookies)) as ydl:
            if ydl.download([url]):
                print("[espelho] Alguns vídeos falharam (privados, restritos ou bloqueados). "
                      "Na próxima rodada ele tenta só os que faltam.")
    total = len(list(saida.rglob("*.mp4")))
    print(f"[espelho] Concluído. {total} vídeo(s) MP4 na pasta.")
    if drive:
        enviar_drive(saida, drive)


def main() -> None:
    p = argparse.ArgumentParser(description="Espelha um canal/playlist do YouTube.")
    p.add_argument("url", nargs="?", help="Link do canal, playlist ou vídeo")
    p.add_argument("--lista", default=None,
                   help="Arquivo com um link de canal por linha (ex.: canais.txt)")
    p.add_argument("--repetir-horas", type=float, default=0,
                   help="Fica vigiando: repete a cada N horas e baixa os vídeos novos")
    p.add_argument("--saida", default=os.environ.get("PASTA_VIDEOS", "videos"),
                   help="Pasta onde salvar (padrão: ./videos)")
    p.add_argument("--limite", type=int, default=None, help="Baixar só os N mais recentes")
    p.add_argument("--drive", default=os.environ.get("RCLONE_DESTINO") or None,
                   help="Destino rclone, ex.: gdrive:SemFiltro/Videos")
    p.add_argument("--cookies", default=os.environ.get("COOKIES_YOUTUBE") or None,
                   help="cookies.txt exportado do navegador (se o YouTube pedir login)")
    a = p.parse_args()
    if not a.url and not a.lista:
        p.error("informe um link ou --lista canais.txt")

    saida = Path(a.saida).resolve()
    saida.mkdir(parents=True, exist_ok=True)
    cookies = a.cookies if a.cookies and Path(a.cookies).is_file() else None

    while True:
        urls = [a.url] if a.url else ler_lista(Path(a.lista))
        if urls:
            baixar(urls, saida, a.limite, cookies, a.drive)
        else:
            print(f"[espelho] Nenhum link em {a.lista}. Coloque um link de canal por linha.")
        if not a.repetir_horas:
            break
        print(f"[espelho] Vigiando. Próxima checagem em {a.repetir_horas}h.")
        time.sleep(a.repetir_horas * 3600)


if __name__ == "__main__":
    main()
