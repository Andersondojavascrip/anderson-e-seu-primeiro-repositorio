# Sem Filtro Studios — Espelho do YouTube + Postagem Automática

Cola um link do YouTube → baixa o canal inteiro → salva na pasta/Drive → o Postiz publica 1 vídeo a cada X horas com legenda e hashtags.

> ⚠️ Use somente em conteúdo próprio, de clientes com autorização ou licenciado. Leia a seção 4 do [PLANEJAMENTO.md](PLANEJAMENTO.md).

## ⚡ Só quero baixar os vídeos (sem Docker, Windows)
1. Dê dois cliques em **`BAIXAR_CANAL.bat`**.
2. Cole o link do canal (ex.: `https://www.youtube.com/@Canal`) e aperte ENTER.
3. Ele baixa **todos os vídeos do canal** para a pasta `videos`. Rodar de novo baixa só os novos.

**Automático, para sempre:** coloque os links dos canais em `canais.txt` (um por linha) e dê dois cliques em **`VIGIAR_CANAIS_AUTOMATICO.bat`**. Dali em diante, o Windows baixa os vídeos novos a cada 6 horas, sem você fazer nada.

**Para ir direto ao Google Drive:** instale o *Google Drive para Desktop* e, na linha `set "PASTA=..."` do `BAIXAR_CANAL.bat`, troque o caminho por `G:\Meu Drive\SemFiltro\Videos`.

---

## Instalação completa com postagem automática (Docker)
1. Instale o **Docker Desktop**.
2. Nesta pasta: copie `.env.example` → `.env` e preencha no mínimo `JWT_SECRET` e `ENCRYPTION_KEY` (qualquer texto aleatório longo).
3. Dê dois cliques em **`INICIAR.bat`** (Windows) ou rode `./iniciar.sh` (Mac/Linux).
4. Abra http://localhost:4007, crie sua conta e conecte as redes sociais.
5. No Postiz: **Configurações → Public API** → copie a chave para `POSTIZ_API_KEY` no `.env` e rode `docker compose up -d agendador`.

## Dia a dia
| Quero... | Faço |
|---|---|
| Baixar um canal colando o link numa página | http://localhost:8081 (MeTube) → cole o link, escolha **MP4** |
| Baixar um canal pelo atalho | Dois cliques em **`ESPELHAR.bat`** e cole o link |
| Só os 20 mais recentes | `docker compose run --rm ferramentas espelhar.py "LINK" --limite 20` |
| Só os Shorts | Use o link `https://www.youtube.com/@Canal/shorts` |
| Ver as contas conectadas | `docker compose run --rm ferramentas agendar.py contas` |
| Ver as legendas antes de postar | `docker compose run --rm ferramentas agendar.py simular` |
| Agendar agora (sem esperar o ciclo) | `docker compose run --rm ferramentas agendar.py uma-vez` |
| Ver o que o agendador está fazendo | `docker logs -f semfiltro-agendador` |

Rodar o espelho de novo no mesmo canal **baixa só os vídeos novos** (o histórico fica em `baixados.txt`). O que já foi agendado fica em `postados.json` — nada é postado duas vezes.

## Google Drive
- **Mais simples:** instale o *Google Drive para Desktop* e aponte `PASTA_LOCAL_VIDEOS=G:/Meu Drive/SemFiltro/Videos` no `.env`. Tudo que for baixado sobe sozinho para o Drive.
- **Via rclone:** `docker compose run --rm --entrypoint rclone ferramentas config` (crie o remote `gdrive`) e depois defina `RCLONE_DESTINO=gdrive:SemFiltro/Videos`.

## Legenda e ritmo (`.env`)
```
INTERVALO_HORAS=2          # perfil principal da marca: recomendo 8 ou 12
HORA_INICIO=7 / HORA_FIM=23
LEGENDA={titulo}\n\n{cta}\n\n{hashtags}
CTA=💬 Comente "DIAGNÓSTICO" ...
HASHTAGS=#semfiltrostudios #trafegopago ...
CONTAS=todas               # ou: instagram,tiktok   ou IDs do comando "contas"
```

## Instagram não publica?
A Meta precisa baixar o vídeo de uma URL **pública**. Use `STORAGE_PROVIDER=cloudflare` (bucket R2) ou exponha o Postiz com Cloudflare Tunnel e ponha a URL em `POSTIZ_ENDERECO`.

## Estrutura
```
docker-compose.yml     Postiz + Temporal + MeTube + ferramentas + agendador
ferramentas/espelhar.py  baixa canal/playlist (yt-dlp) e envia ao Drive (rclone)
ferramentas/agendar.py   envia ao Postiz e agenda de X em X horas
INICIAR.bat / ESPELHAR.bat  atalhos de 2 cliques no Windows
```
