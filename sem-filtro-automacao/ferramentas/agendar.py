#!/usr/bin/env python3
"""
Agendador automático para o Postiz — Sem Filtro Studios.

Pega os vídeos baixados pelo espelhar.py, monta a legenda (título + CTA + hashtags)
e agenda no Postiz um vídeo a cada N horas (padrão: 2h) em todas as contas conectadas.

Comandos:
  python agendar.py contas            # lista as contas conectadas no Postiz (e seus IDs)
  python agendar.py simular           # mostra o que seria agendado, sem enviar nada
  python agendar.py uma-vez           # preenche a fila das próximas HORAS_A_FRENTE horas e sai
  python agendar.py loop              # fica rodando: mantém a fila sempre cheia (modo Docker)

Configuração por variáveis de ambiente (ver .env.example):
  POSTIZ_URL, POSTIZ_API_KEY, CONTAS, INTERVALO_HORAS, HORAS_A_FRENTE,
  HORA_INICIO, HORA_FIM, ORDEM, LEGENDA, CTA, HASHTAGS, USAR_TAGS_DO_VIDEO, PASTA_VIDEOS
"""
import json
import os
import re
import sys
import time
import unicodedata
from datetime import datetime, timedelta, timezone
from pathlib import Path

try:
    import requests
except ImportError:
    sys.exit("Instale a dependência: pip install requests")

# ---------------------------------------------------------------- configuração
def env(nome: str, padrao: str = "") -> str:
    return os.environ.get(nome, padrao).strip()

POSTIZ_URL = env("POSTIZ_URL", "http://localhost:4007/api").rstrip("/") + "/public/v1"
API_KEY = env("POSTIZ_API_KEY")
CONTAS = [c.strip().lower() for c in env("CONTAS", "todas").split(",") if c.strip()]
INTERVALO = timedelta(hours=float(env("INTERVALO_HORAS", "2")))
HORIZONTE = timedelta(hours=float(env("HORAS_A_FRENTE", "24")))
HORA_INICIO = int(env("HORA_INICIO", "7"))     # não posta antes das 7h
HORA_FIM = int(env("HORA_FIM", "23"))          # nem depois das 23h
FUSO = timezone(timedelta(hours=float(env("FUSO_UTC", "-3"))))  # Brasília
ORDEM = env("ORDEM", "antigos")                # antigos = posta do mais antigo ao mais novo
PASTA = Path(env("PASTA_VIDEOS", "videos")).resolve()
ESTADO = PASTA / "postados.json"

LEGENDA = env("LEGENDA", "{titulo}\n\n{cta}\n\n{hashtags}").replace("\\n", "\n")
CTA = env("CTA", "").replace("\\n", "\n")
HASHTAGS = env("HASHTAGS", "")
USAR_TAGS_DO_VIDEO = env("USAR_TAGS_DO_VIDEO", "nao").lower() in ("sim", "s", "true", "1")
MAX_HASHTAGS = 30          # limite do Instagram
MAX_LEGENDA = 2200         # limite do Instagram


def log(msg: str) -> None:
    print(f"[{datetime.now(FUSO):%d/%m %H:%M}] {msg}", flush=True)


# ---------------------------------------------------------------- API Postiz
class Postiz:
    def __init__(self) -> None:
        if not API_KEY:
            sys.exit("Defina POSTIZ_API_KEY (Postiz > Configurações > API pública).")
        self.s = requests.Session()
        self.s.headers["Authorization"] = API_KEY  # Postiz usa a chave crua, sem "Bearer"

    def _checar(self, r: requests.Response):
        if r.status_code == 429:
            raise RuntimeError("Limite de requisições da API atingido (API_LIMIT). Aguardando próximo ciclo.")
        if r.status_code >= 400:
            raise RuntimeError(f"Postiz respondeu {r.status_code}: {r.text[:500]}")
        return r.json()

    def contas(self) -> list[dict]:
        return self._checar(self.s.get(f"{POSTIZ_URL}/integrations", timeout=30))

    def enviar_arquivo(self, caminho: Path) -> dict:
        with caminho.open("rb") as f:
            r = self.s.post(f"{POSTIZ_URL}/upload",
                            files={"file": (caminho.name, f, "video/mp4")}, timeout=900)
        return self._checar(r)

    def agendar(self, corpo: dict) -> dict:
        return self._checar(self.s.post(f"{POSTIZ_URL}/posts", json=corpo, timeout=120))


# ---------------------------------------------------------------- vídeos e legenda
def carregar_estado() -> dict:
    if ESTADO.exists():
        return json.loads(ESTADO.read_text(encoding="utf-8"))
    return {"postados": {}, "ultimo_horario": None}


def salvar_estado(estado: dict) -> None:
    ESTADO.write_text(json.dumps(estado, ensure_ascii=False, indent=2), encoding="utf-8")


def listar_videos() -> list[dict]:
    videos = []
    for mp4 in PASTA.rglob("*.mp4"):
        info_path = mp4.with_suffix(".info.json")
        info = json.loads(info_path.read_text(encoding="utf-8")) if info_path.exists() else {}
        m = re.search(r"\[([\w-]{6,})\]$", mp4.stem)
        vid = info.get("id") or (m.group(1) if m else mp4.stem)
        videos.append({
            "id": vid,
            "arquivo": mp4,
            "titulo": (info.get("title") or mp4.stem).strip(),
            "descricao": info.get("description") or "",
            "tags": info.get("tags") or [],
            "data": info.get("upload_date") or "00000000",
        })
    videos.sort(key=lambda v: v["data"], reverse=(ORDEM == "recentes"))
    return videos


def _hashtag(texto: str) -> str:
    sem_acento = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    limpo = re.sub(r"[^\w]", "", sem_acento.replace(" ", "")).lower()
    return f"#{limpo}" if limpo else ""


def montar_legenda(v: dict) -> str:
    tags = [t if t.startswith("#") else f"#{t}" for t in HASHTAGS.split()]
    if USAR_TAGS_DO_VIDEO:
        tags += [_hashtag(t) for t in v["tags"][:8]]
    vistos, unicos = set(), []
    for t in tags:
        if t and t.lower() not in vistos:
            vistos.add(t.lower())
            unicos.append(t)
    texto = LEGENDA.format(
        titulo=v["titulo"],
        descricao=v["descricao"][:600],
        cta=CTA,
        hashtags=" ".join(unicos[:MAX_HASHTAGS]),
    )
    texto = re.sub(r"\n{3,}", "\n\n", texto).strip()
    return texto[:MAX_LEGENDA]


def configuracoes(identificador: str, v: dict) -> dict:
    """Configurações obrigatórias por rede (o Postiz valida cada uma)."""
    if identificador.startswith("instagram"):
        return {"post_type": "post", "collaborators": []}   # vídeo em "post" vira Reel
    if identificador.startswith("tiktok"):
        return {
            "title": v["titulo"][:90],
            "privacy_level": env("TIKTOK_PRIVACIDADE", "PUBLIC_TO_EVERYONE"),
            "duet": False, "stitch": False, "comment": True,
            "autoAddMusic": "no",
            "brand_content_toggle": False, "brand_organic_toggle": False,
            "content_posting_method": "DIRECT_POST",
        }
    if identificador == "youtube":
        return {"title": v["titulo"][:100], "type": "public",
                "selfDeclaredMadeForKids": "no", "tags": []}
    return {}


# ---------------------------------------------------------------- horários
def ajustar_janela(dt: datetime) -> datetime:
    """Empurra o horário para dentro da janela HORA_INICIO..HORA_FIM."""
    if dt.hour < HORA_INICIO:
        dt = dt.replace(hour=HORA_INICIO, minute=0)
    elif dt.hour >= HORA_FIM:
        dt = (dt + timedelta(days=1)).replace(hour=HORA_INICIO, minute=0)
    return dt


def proximo_horario(estado: dict) -> datetime:
    agora = datetime.now(FUSO)
    base = (agora + timedelta(minutes=15)).replace(second=0, microsecond=0)
    if base.minute:
        base = base.replace(minute=0) + timedelta(hours=1)  # hora cheia
    if estado.get("ultimo_horario"):
        ultimo = datetime.fromisoformat(estado["ultimo_horario"]) + INTERVALO
        base = max(base, ultimo)
    return ajustar_janela(base)


# ---------------------------------------------------------------- ciclo
def selecionar_contas(api: Postiz) -> list[dict]:
    contas = [c for c in api.contas() if not c.get("disabled")]
    if CONTAS and CONTAS != ["todas"]:
        contas = [c for c in contas if c["id"].lower() in CONTAS or c["identifier"].lower() in CONTAS]
    return contas


def ciclo(simular: bool = False) -> int:
    estado = carregar_estado()
    pendentes = [v for v in listar_videos() if v["id"] not in estado["postados"]]
    if not pendentes:
        log("Nenhum vídeo novo na pasta. Rode o espelhar.py para alimentar a fila.")
        return 0

    api = None if simular else Postiz()
    contas = [{"id": "SIMULADO", "identifier": "instagram", "name": "conta-exemplo"}] if simular else selecionar_contas(api)
    if not contas:
        log("Nenhuma conta conectada no Postiz (ou CONTAS não bate com nenhuma).")
        return 0

    limite = datetime.now(FUSO) + HORIZONTE
    agendados = 0
    for v in pendentes:
        quando = proximo_horario(estado)
        if quando > limite:
            break
        legenda = montar_legenda(v)
        if simular:
            log(f"[SIMULAÇÃO] {quando:%d/%m %H:%M} -> {v['arquivo'].name}\n---\n{legenda}\n---")
            estado["ultimo_horario"] = quando.isoformat()
            agendados += 1
            continue
        try:
            log(f"Enviando {v['arquivo'].name} ...")
            midia = api.enviar_arquivo(v["arquivo"])
            corpo = {
                "type": "schedule",
                "date": quando.astimezone(timezone.utc).isoformat().replace("+00:00", "Z"),
                "shortLink": False,
                "tags": [],
                "posts": [{
                    "integration": {"id": c["id"]},
                    "value": [{"content": legenda,
                               "image": [{"id": midia["id"], "path": midia["path"]}]}],
                    "settings": configuracoes(c["identifier"], v),
                } for c in contas],
            }
            api.agendar(corpo)
        except Exception as e:  # noqa: BLE001 — registra e tenta no próximo ciclo
            log(f"ERRO em {v['arquivo'].name}: {e}")
            break
        estado["postados"][v["id"]] = {"arquivo": v["arquivo"].name, "horario": quando.isoformat(),
                                        "contas": [c["name"] for c in contas]}
        estado["ultimo_horario"] = quando.isoformat()
        salvar_estado(estado)
        agendados += 1
        log(f"Agendado para {quando:%d/%m %H:%M} em {len(contas)} conta(s).")
    log(f"{agendados} vídeo(s) agendado(s). Restam {len(pendentes) - agendados} na fila local.")
    return agendados


def main() -> None:
    cmd = sys.argv[1] if len(sys.argv) > 1 else "uma-vez"
    if cmd == "contas":
        for c in Postiz().contas():
            status = "DESATIVADA" if c.get("disabled") else "ativa"
            print(f"{c['id']}  {c['identifier']:<22} {c['name']}  ({status})")
    elif cmd == "simular":
        ciclo(simular=True)
    elif cmd == "uma-vez":
        ciclo()
    elif cmd == "loop":
        log(f"Agendador ligado: 1 vídeo a cada {INTERVALO}, fila de {HORIZONTE} à frente.")
        while True:
            if not API_KEY:
                log("POSTIZ_API_KEY vazia no .env — aguardando (edite o .env e rode: docker compose up -d agendador).")
                time.sleep(30 * 60)
                continue
            try:
                ciclo()
            except Exception as e:  # noqa: BLE001
                log(f"Falha no ciclo: {e}")
            time.sleep(30 * 60)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
