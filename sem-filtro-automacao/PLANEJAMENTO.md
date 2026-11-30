# Planejamento — Máquina de Conteúdo Sem Filtro Studios

## 1. Objetivo
Um sistema que roda no seu computador (Docker) e faz 3 coisas sozinho:

1. **Espelha** um canal/playlist do YouTube: você cola o link e ele baixa todos os vídeos (MP4 + título + tags + miniatura).
2. **Guarda** tudo numa pasta local, que pode ser a pasta do **Google Drive para Desktop** (ou ir para o Drive via `rclone`).
3. **Publica** pelo **Postiz**: 1 vídeo a cada 2h (configurável) em todas as contas conectadas, com legenda, CTA e hashtags.

## 2. Arquitetura

```
 Link do YouTube
      │
      ▼
 [MeTube - painel web :8081]  ou  [ESPELHAR.bat / espelhar.py]   ← motor: yt-dlp
      │
      ▼
 Pasta de vídeos (./videos ou G:\Meu Drive\SemFiltro\Videos) ──► Google Drive (sync / rclone)
      │   .mp4 + .info.json + .jpg + baixados.txt (histórico, evita duplicar)
      ▼
 [agendador - roda sozinho a cada 30 min]
      │   monta legenda {título} + {CTA} + {hashtags}
      │   envia o vídeo  ─► POST /public/v1/upload
      │   agenda o post  ─► POST /public/v1/posts  (horário = último + 2h, entre 7h e 23h)
      ▼
 [Postiz :4007] ──► Instagram / TikTok / YouTube / Facebook ...
```

## 3. O que já existe no GitHub (para não reinventar a roda)

| Projeto | O que faz | Como usamos |
|---|---|---|
| `yt-dlp/yt-dlp` | Motor de download do YouTube (e mil outros sites) | Base do `espelhar.py` e do MeTube |
| `alexta69/metube` | Painel web: cola o link, ele baixa | Incluído no `docker-compose.yml` (porta 8081) |
| `kieraneglin/pinchflat` | "Assina" canais e baixa vídeos novos sozinho | Alternativa se quiser monitorar canais 24/7 |
| `tubearchivist/tubearchivist` | Arquivo completo de YouTube com busca | Exagero para o nosso caso (pesado: Elasticsearch) |
| `gitroomhq/postiz-app` | Agendador de posts multi-rede (o "Postis" que você usava) | Incluído — o compose é baseado no oficial |
| `rclone/rclone` | Sincroniza pastas com Google Drive | Opcional, dentro do container de ferramentas |

**Conclusão:** o que faltava não era o downloader nem o agendador — ambos existem. O que faltava era a **ponte** entre eles: pegar a pasta de vídeos e alimentar o Postiz no ritmo certo, com legenda pronta. Isso é o `agendar.py`, que foi escrito em cima da API pública do Postiz (lida direto do código-fonte do projeto).

## 4. Advogado do diabo — onde isso pode dar errado

**1. Direito autoral é o maior risco, e ele é real.**
Baixar e repostar vídeos de um canal de **terceiros** sem autorização é infração de direito autoral (Lei 9.610/98) e viola os termos do YouTube, do Instagram e do TikTok. As consequências: denúncias, posts removidos, conta restrita ou banida. E isso contradiz o posicionamento "Sem Filtro" de transparência total. Uma agência que vende criativo original e é pega repostando conteúdo alheio perde a credibilidade de uma vez.
→ **Use com:** o seu próprio canal, canais de clientes (com autorização por escrito no contrato), conteúdo licenciado ou domínio público. O código não tem nenhuma trava para isso — a responsabilidade é de quem cola o link.

**2. O Instagram reduz o alcance de conteúdo repostado.**
O algoritmo prioriza conteúdo original. Corte horizontal do YouTube, marca d'água de outra plataforma ou vídeo já viralizado em outro lugar tendem a ter alcance menor.
→ Use os vídeos baixados como **matéria-prima** (cortes verticais 9:16 com gancho novo, legenda queimada e a marca da Sem Filtro), não como repost cru.

**3. "A cada 2 horas" no perfil principal é volume demais.**
São 8 posts por dia dentro da janela 7h–23h. No perfil da marca, isso faz um post roubar alcance do outro e passa a imagem de conta automatizada — o oposto da "estética de estúdio".
→ **Perfil Sem Filtro Studios:** `INTERVALO_HORAS=8` (2 posts/dia) ou 12. **Contas de distribuição/teste de nicho:** 2h é aceitável.

**4. O Instagram não consegue baixar vídeo de `localhost`.**
A API da Meta busca o arquivo por URL pública. Com o Postiz em `http://localhost:4007` e armazenamento local, **o post no Instagram falha**.
→ Escolha uma das duas: (a) `STORAGE_PROVIDER=cloudflare` com um bucket R2 (tem plano gratuito); ou (b) expor o Postiz com Cloudflare Tunnel e colocar a URL pública em `POSTIZ_ENDERECO`.

**5. Conectar as contas dá trabalho na primeira vez.**
O Instagram exige conta Profissional ligada a uma Página do Facebook e um App criado em developers.facebook.com. O TikTok exige app aprovado para `DIRECT_POST` público; antes da aprovação, use `TIKTOK_PRIVACIDADE=SELF_ONLY`.

**6. Se o PC desliga, nada é postado.**
O Postiz e o agendador rodam no seu computador.
→ Fase 2: migrar o mesmo `docker-compose.yml` para uma VPS (sem mudar nada no código).

**7. Por que não rodar no GitHub Actions?**
O YouTube bloqueia IPs de datacenter (confirmado aqui: o download foi bloqueado no servidor de testes), o Actions não guarda gigabytes de vídeo e o Postiz precisa ficar ligado 24h. O GitHub serve para **versionar o código**, não para executá-lo.

**8. O YouTube muda e quebra downloaders com frequência.**
→ `docker compose build --no-cache ferramentas` atualiza o yt-dlp. Se aparecer "faça login" ou "não sou um robô", exporte os cookies do navegador para `config/cookies.txt`.

## 5. Plano de execução — hoje

| # | Tarefa | Tempo |
|---|---|---|
| 1 | Instalar o Docker Desktop (se ainda não tiver) | 10 min |
| 2 | Baixar esta pasta do GitHub, copiar `.env.example` para `.env` e preencher `JWT_SECRET` e `ENCRYPTION_KEY` | 5 min |
| 3 | Rodar `INICIAR.bat` → abrir http://localhost:4007 → criar a conta admin | 10 min |
| 4 | Conectar Instagram/TikTok no Postiz (criar os apps Meta/TikTok, preencher o `.env`) | 30–60 min |
| 5 | Resolver a mídia pública (R2 ou Tunnel) — **obrigatório para o Instagram** | 20 min |
| 6 | Postiz → Configurações → Public API → copiar a chave para `POSTIZ_API_KEY` | 2 min |
| 7 | Rodar `ESPELHAR.bat` (ou usar o painel :8081) com o link do canal | depende do canal |
| 8 | `docker compose run --rm ferramentas agendar.py simular` → conferir as legendas | 2 min |
| 9 | `docker compose up -d agendador` → a fila passa a ser preenchida sozinha | 1 min |
