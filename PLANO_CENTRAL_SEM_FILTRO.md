# Central de Vídeos Sem Filtro — Plano Completo

> Documento de passagem para a próxima sessão (Claude no PC do dono).
> Junta tudo o que foi descoberto e decidido até 30/11/2026: vistorias, decisões, plano, parecer do advogado e perguntas em aberto.

---

## 0. Instruções para a IA que vai executar

1. **Leia este documento inteiro antes de qualquer ação.**
2. **Primeira resposta = SÓ LEITURA.** Não altere, apague, mova, instale nem publique nada até o dono escrever **"APROVADO"**.
3. Na primeira resposta:
   - Confirme (ou corrija) cada item da seção 2 olhando o código. Marque sempre **"verifiquei no código"** ou **"estou supondo"**.
   - Liste as skills e os agentes disponíveis no PC (seção 6) e diga quais vai usar.
   - Rode a skill `telinha-senior-engineer` e o agente `open-code-review` (se existirem) contra o plano da seção 7.
   - Faça as perguntas em aberto (seção 9) que ainda não tiverem resposta.
   - PARE e espere "APROVADO".
4. Depois do "APROVADO", execute **uma etapa por vez** (seção 7). Ao fim de cada etapa, mostre o que mudou, o teste que comprovou e como desfazer, e espere o **"OK"** do dono antes de seguir.
5. Fale com o dono em português, de forma simples e direta.

---

## 1. Objetivo final

Uma central única, privada, que roda como **app no PC do dono** por anos, sem manutenção:

1. **Espelhar de qualquer origem.** O dono cola o link de um canal do YouTube ou de um perfil do Instagram; os vídeos entram e ele fica vigiando os novos.
2. **Biblioteca em estilo streaming.** Tela privada com fileiras de capas por origem, busca, filtros e player. Visual próprio da Sem Filtro, sem copiar nenhuma marca.
3. **Editor com IA.** Um comando em texto ("3 cortes de 45s dos melhores momentos, legenda Sem Filtro, 9:16") gera cortes editados em **minutos**.
4. **Postagem automática por navegador.** TikTok, Instagram e YouTube, com legenda, CTA e hashtags geradas, nas contas conectadas.
5. **Virar app.** Ícone na Área de Trabalho, janela própria, ícone perto do relógio, inicia com o Windows.

---

## 2. O que existe hoje (vistorias anteriores, feitas por outra IA, só leitura)

### 2.1 Pastas
| Pasta | O que é | Situação |
|---|---|---|
| `C:\Users\petri\Documents\NASA-IA-EMPRESA\apps\telinha` | **Telinha NASA — BASE.** Porta 3130. Python stdlib (`server.py` + `telinha.py`) + HTML/JS/CSS. Tem git (último commit `dfc610a`, 06/09/2026; arquivos até 10/10/2026). | Mais recente. Só fala com os microserviços via HTTP com lista de permissões, token, CSRF e CSP. |
| `C:\Users\petri\SemFiltro\telinha` | **Telinha antiga original.** Flask, `app.py` (~6.000 linhas). Git próprio (último commit `1c57484`, 29/07/2026), **com mudanças sem commit até 13/10/2026**. | Legado, mas tem as melhores peças de edição. |
| `C:\Users\petri\Documents\NASA-IA-EMPRESA\apps\nasa-telinha-studio` | Cópia da Telinha antiga, com `.bat` renomeados para `.disabled`. | Duplicada e abandonada. |
| `C:\Users\petri\OneDrive\Documentos\NASA-IA-EMPRESA` | **Cópia no OneDrive, ainda não auditada.** | Risco: cookies e sessões na nuvem, e editar a pasta errada. |
| `C:\Users\petri\Documents\Dossie-NASA-Telinha` | Não auditada. | Pode ter documentação útil. |

### 2.2 Microserviços NASA (todos **desligados** na última checagem)
| Porta | Serviço | O que faz |
|---|---|---|
| 3100 | Knowledge Hub | Memória editorial e registro de publicações. |
| 3120 | Video Studio (`video_studio.py`) | Upload, proxies, cortes, 9:16, `caption.burn`, render segmentado retomável, telemetria do FFmpeg. |
| 3130 | Telinha NASA | Tela e orquestração. |
| 3140 | Audio Studio | Waveform, silêncio, loudness e legendas manuais. **Transcrição BLOCKED** (`TRANSCRIPTION_PROVIDER_NOT_CONFIGURED`). |
| 3150 | Distribution Studio | Espelhar, filas de publicação, Google Drive. |

- `INICIAR-NASA-COMPLETO.bat` sobe só 3160, 3161, 3195 e 3130; **não** sobe 3100, 3120, 3140 e 3150.
- Talvez já exista launcher ou watchdog em `dados\runtime\nasa-launcher` e `nasa-painel-central`. Verificar antes de criar um novo.

### 2.3 Espelhar (Instagram → TikTok) — **funciona, segundo o dono**
- Fluxo: `apps/telinha/instagram-panel.js` → `telinha.py` (`mirror_config`, `mirror_save_config`, `mirror_run`) → `distribution_adapter.py` → `apps/nasa-distribution-studio/instagram_tiktok_mirror.py` (`MirrorStore`, `run_mirror_for_profile`) + `instagram_collector.py` (Playwright).
- Na tela aparece como "Preparar automaticamente para o TikTok": URL do perfil, quantidade (5, 10, 20, 50, personalizada ou todos), modo e intervalo em horas.
- SQLite `instagram-tiktok-mirror.sqlite3` (tabelas `mirror_configs` e `mirror_log`). É idempotente: nunca espelha o mesmo `instagram_import_id` duas vezes.
- Modos:
  - `IMPORT_ONLY`: só traz para a biblioteca.
  - `PREPARE`: cria um rascunho.
  - `SCHEDULE`: agenda na fila do TikTok, com `schedule_interval_hours`.
  - `QUEUE`: deixa o item esperando na fila.
- Nunca publica sozinho: `publish-tick` exige `authorized:true`.

### 2.4 Whisper
- No Audio Studio: `faster-whisper 1.2.1`, `ctranslate2 4.8.1`, cuBLAS e cuDNN **já instalados e prontos para GPU** (`local-asr-provider-plan.json`: `INSTALLED_GPU_READY`, `cuda_status: READY`). Está travado com `"enabled": false` e `"authorization_required": true`.
- Arquivos: `local_asr_provider.py` e `asr_worker.py`. Fallback para CPU `int8` já previsto.

### 2.5 Peças úteis da Telinha antiga (`C:\Users\petri\SemFiltro\telinha\app.py`)
| Função | Linha aprox. | Uso |
|---|---|---|
| `_load_whisper` | 225 | Whisper `large-v3` na GPU + glossário `VOCAB`. Usar só o glossário; o motor já existe no Audio Studio. |
| `preprocess_video` | 1982 | Remoção de respiro e silêncio. |
| Seleção de cortes | 304, 638, 898, 1581 | `claude -p` ou regras (pausas e tamanho); cortes de 35 a 80s. |
| `build_ass` | 1709 | Legenda Sem Filtro: Poppins Bold 64, caixa laranja `#FF8C00`, 3 palavras por bloco, correção ~0.57x da libass. |

- Extras do legado: Story Studio, revisão de legendas, memória de edição, voz, avatar (fal), imagem (`sd-cli.exe`) e Postiz.
- **Extrair só as funções puras.** Não trazer o Flask nem o `JOBS` em memória.

### 2.6 YouTube
- **Nenhuma pasta baixa canal inteiro.** A Telinha antiga usa `yt-dlp --no-playlist`, que baixa um vídeo por vez. A Telinha NASA não tem yt-dlp.
- Lógica pronta no GitHub: `Andersondojavascrip/anderson-e-seu-primeiro-repositorio`, branch `claude/determined-gauss-iy1qir`, pasta `sem-filtro-automacao/`:
  - `ferramentas/espelhar.py`:
    - baixa o canal inteiro;
    - formato `bv*[vcodec^=avc1][ext=mp4]+ba[ext=m4a]/...` (MP4 H.264/AAC);
    - salva `info.json` e miniatura jpg;
    - histórico em `baixados.txt` para não baixar de novo;
    - pausas de 3 a 8s entre vídeos;
    - `--limite`, `--lista canais.txt`, `--repetir-horas` e cookies opcionais.
  - `ferramentas/agendar.py`: legenda `{titulo}\n\n{cta}\n\n{hashtags}`, no máximo 30 hashtags e 2.200 caracteres, hashtags sem acento.
  - `BAIXAR_CANAL.bat` e `VIGIAR_CANAIS_AUTOMATICO.bat`: ferramenta avulsa que roda sem nada instalado.

### 2.7 Publicação
| Rede | Arquivo | Como publica | Situação |
|---|---|---|---|
| TikTok | `tiktok_publisher.py` + `tiktok_store.py` | **Navegador** (Playwright + Chrome real, `channel="chrome"`), perfil persistente em `dados/connectors/tiktok/accounts/<id>/`. | **1 conta salva**, sessão não testada. Pausa em `SESSION_EXPIRED` ou `CAPTCHA_OR_2FA`, exige recibo (`post_id` numérico + URL), marca `NEEDS_RECONCILIATION` e nunca repete sozinho. Cooldown de 1h e nova tentativa em 10min. |
| Instagram | `instagram_publisher.py` | API da Meta | Sem credenciais. **Fica desligado, NÃO apagar.** |
| YouTube | `youtube_publisher.py` | API do YouTube | Sem credenciais. **Fica desligado, NÃO apagar.** |
| Facebook | `facebook_selenium_publisher.py` | Selenium antigo | Só referência. |

### 2.8 Chaves e senhas (só a localização; **nunca mostrar valores**)
- `C:\Users\petri\SemFiltro\telinha\.env.local`: `GEMINI_API_KEY`, `TELINHA_UNIVERSAL_DRIVE_ROOT_FOLDER_ID`.
- Referências em `CONFIGURAR_GEMINI.bat`, `INICIAR_TELINHA.bat`, `run_telinha.bat`, `patch_litellm.py` e `app.py` (`GEMINI_API_KEY`, `TELINHA_SECRET_KEY`, chave do fal).
- A pasta `backups\` da `SemFiltro\telinha` não foi inspecionada e pode ter cópias.
- Sessões do TikTok (cookies) em `NASA-IA-EMPRESA\dados\connectors\`. Elas valem como senha.

### 2.9 Documentos de auditoria antigos
- `docs\codex\SOCIAL_MIRROR_REUSE_AUDIT.md` (16/07/2026), em `SemFiltro\telinha` e `nasa-telinha-studio`. O arquivo `AUDITORIA_ESPELHO_SOCIAL.md` **não existe**.

---

## 3. Decisões do dono

1. **Nenhuma API oficial de rede social para publicar.** Tudo por navegador, no padrão do `tiktok_publisher.py`.
2. **Velocidade:** o vídeo entra e é transcrito, cortado, legendado e renderizado em **minutos**, sem esperar pelo dono.
3. **Aprovação:** só os **primeiros 5 vídeos de cada conta** esperam o "Aprovar". Depois, o piloto automático liga sozinho para as origens `OWN` e `CLIENT_AUTHORIZED`.
4. **A biblioteca fica só em `127.0.0.1`** nesta versão.
5. **Limite inicial:** 1 post por dia por conta e intervalo mínimo de 4h. Sobe para 2 por dia depois de 14 dias sem bloqueio. **O primeiro post real de cada rede vai numa conta de TESTE.**
6. **Disco:** vídeo bruto apagado após 30 dias; cortes aprovados e metadados guardados para sempre; parar downloads com menos de 50 GB livres.
7. **Backup e Whisper liberados** após o "APROVADO".
8. **App:** atalho em modo app + ícone perto do relógio. Sem instalador por enquanto.

---

## 4. Especificação das capacidades

### 4.1 Espelhar de qualquer origem
- Nova origem "canal do YouTube" no Distribution Studio (`youtube_channel_collector.py`), usando a lógica do `espelhar.py`.
- A origem YouTube fica atrás de uma chave liga/desliga.
- Uma tabela **nova** `mirror_sources` (sem mexer nas tabelas existentes), com `authorization_level`:
  - `OWN`, `CLIENT_AUTHORIZED` e `LICENSED`;
  - `STUDY_ONLY` é o padrão de toda origem nova.
- Para marcar `CLIENT_AUTHORIZED`, exigir uma observação de prova (contrato ou print).
- `STUDY_ONLY` nunca entra na fila de postagem.
- Vigia periódico com limite de vídeos por rodada.

### 4.2 Biblioteca em estilo streaming
- Fica em `127.0.0.1:3130`, no tema Sem Filtro: fundo `#0B0B0D`, laranja `#FF8C00`, Poppins **local** (sem CDN).
- Fileiras horizontais por origem, busca por título e canal.
- Filtros: novo, editado, agendado, publicado, com erro, só estudo.
- Selo de autorização, player HTML5 e prévia.
- Paginação e carregamento das miniaturas sob demanda.

### 4.3 Editor com IA
- O comando em texto vira um plano JSON validado (quantidade de cortes, duração, formato 9:16, estilo de legenda).
- Os trechos são escolhidos pela transcrição do Whisper + regras ou IA.
- A legenda é gerada pelo `build_ass` extraído e o render é feito no Video Studio (3120), com um preset ASS Sem Filtro na lista de permissões.
- Validação de tempos: nunca fora da duração do vídeo; se a IA falhar, cortar pelas pausas.
- **Piloto automático:** vai para "revisar" (e não posta) se a transcrição falhar, o corte tiver menos de 15s, a legenda sair vazia, o render der erro, o áudio estiver mudo, houver tela preta ou a legenda não bater com a fala. Mesmo no piloto, **1 a cada 10 vídeos** vai para revisão.

### 4.4 Legenda, CTA e hashtags
- `caption_generator.py`: título + CTA configurável + até 30 hashtags, no máximo 2.200 caracteres, com base na transcrição e com o contexto da origem como reserva. Editável na prévia.

### 4.5 Postagem por navegador
- `instagram_browser_publisher.py` (instagram.com → Criar/Reels) e `youtube_browser_publisher.py` (studio.youtube.com → Enviar), no mesmo padrão do TikTok.
- Seletores num JSON externo.
- `publish_guards.py`: liga/desliga por conta, limite diário, horário permitido, intervalo mínimo, **Parar tudo** e histórico com prova (link ou print).
- Regras:
  - só sessões em que o dono fez login manualmente;
  - nunca guardar senha;
  - **uma conta aberta por vez**;
  - **nada de disfarçar o robô**;
  - em login, verificação ou captcha: pausar a conta e avisar, sem contornar;
  - post sem prova fica "falhou" e não repete sozinho.

### 4.6 Virar app no PC
- Ícone "Sem Filtro Central" na Área de Trabalho e no Menu Iniciar. Dois cliques sobem os serviços (se estiverem desligados) e abrem `http://127.0.0.1:3130` com Chrome ou Edge `--app`.
- Ícone perto do relógio:
  - verde = tudo ok;
  - amarelo = conta pausada, verificação pendente ou teste de seletores falhou;
  - vermelho = serviço caiu.
  - Botões: Abrir, Pausar postagens e Parar tudo.
- Inicia com o Windows; fechar a janela não para nada.
- Avisa se o PC estiver configurado para suspender.

---

## 5. Regras inegociáveis

- **Backup com data** em `C:\Users\petri\Backups_NASA\AAAA-MM-DD_HHMM\`, **fora do OneDrive**, de `SemFiltro\telinha` + `NASA-IA-EMPRESA\apps` + `NASA-IA-EMPRESA\dados`. Pode excluir venv, node_modules, caches e vídeos brutos grandes, listando o que foi excluído.
- **Git:**
  - conferir o `.gitignore` antes;
  - mostrar a lista de arquivos antes do commit;
  - **nunca** commitar `.env*`, cookies, sessões, `.db`/`.sqlite3` ou vídeos;
  - commit **só local, nunca push**;
  - 1 commit por etapa.
- **Bancos:** mudanças só aditivas, nunca renomear nem apagar.
- **Não quebrar o Espelhar:** ao fim de **cada** etapa, rodar o Instagram → TikTok em `PREPARE` e provar que continua funcionando.
- **Reaproveitar:** a base é `apps\telinha`. Estender o launcher existente antes de criar outro. Nada de um terceiro sistema.
- **Segurança local:** toda tela e endpoint novos (biblioteca, editor, ícone do relógio, Parar tudo, porta 3150) com as mesmas proteções da Telinha: token, CSRF e checagem de origem.
- **Para durar anos:**
  - atualizar o yt-dlp sozinho;
  - se recuperar de falhas;
  - painel de saúde (serviços, erros, contas pausadas, disco);
  - limpeza automática;
  - teste diário dos seletores sem postar.
- **Fila de um vídeo por vez** na placa de vídeo (Whisper e render não rodam juntos).
- Nunca mostrar chaves ou senhas. Separar sempre "verifiquei no código" de "estou supondo".

---

## 6. Skills e agentes a procurar no PC

- `C:\Users\petri\SemFiltro\telinha\.agents\skills\telinha-senior-engineer` → usar como revisora técnica antes e depois de cada etapa.
- `NASA-IA-EMPRESA\agentes\open-code-review` → revisão do código de cada etapa.
- `NASA-IA-EMPRESA\agentes\codebase-memory-mcp` → mapa do código.
- `NASA-IA-EMPRESA\apps\nasa-agent-workforce` → ver se ajuda a dividir a auditoria.
- Qualquer skill de **planejamento** e de **advogado do diabo / riscos jurídicos**. Se não houver, faça a função delas explicitamente.
- Se o ambiente permitir, use agentes em paralelo na auditoria: Espelhar/Distribution, Vídeo/Áudio/Whisper, Telinha antiga e app/launcher.

---

## 7. Plano final (já corrigido pelo parecer do advogado)

**Ordem:** 0 → a → e → ★ → c → d → b → f → g

| Etapa | O que faz | Pronto quando | Arquivos | Tempo |
|---|---|---|---|---|
| **0** | Backup fora do OneDrive; resolver a cópia do OneDrive; conferir o `.gitignore`; commits locais; ligar 3100–3150 (estendendo o launcher existente); atalho do app; testar o Espelhar | As 5 portas respondem `/api/health`, 1 perfil do Instagram gera rascunhos em `PREPARE` e o ícone abre a janela | Launcher, atalho, backup | 1–2h |
| **a** | Origem canal do YouTube (atrás de chave), `mirror_sources` com autorização (padrão `STUDY_ONLY`), vigia com limite por rodada | O canal baixa sem duplicar, `STUDY_ONLY` não entra na fila e o Espelhar do Instagram continua ok | `youtube_channel_collector.py`, `instagram_tiktok_mirror.py` (aditivo), `server.py`, `telinha.py` | 4–6h |
| **e** | Legenda, CTA e hashtags automáticas | Todo vídeo sai com texto válido | `caption_generator.py` | 2–3h |
| **★** | **Primeiro ciclo completo:** canal do YouTube → legenda → fila do TikTok (conta de teste, 1 por dia) | 1 post publicado com prova | Só ligação entre as peças | 1–2h |
| **c** | Ligar o Whisper, com o glossário `VOCAB`; medir o tempo real; definir o modelo de reserva | A transcrição sai com tempo palavra a palavra, sem `PROVIDER_NOT_CONFIGURED` | `local-asr-provider-plan.json`, `local_asr_provider.py`, `asr_worker.py`, `telinha.py` | 2–3h |
| **d** | Editor com IA + regras do piloto automático (checagens extras, 1 a cada 10 para revisão, 5 aprovações por conta) | Um pedido em português vira cortes 9:16 com legenda laranja e prévia | `ai_editor.py`, `telinha.py`, `video_studio.py` (preset) | 6–8h |
| **b** | Biblioteca em estilo streaming | Fileiras, filtros e player funcionando | `library.js`, `library.css`, `index.html`, `server.py`, `telinha.py` | 4–6h |
| **f** | Postagem por navegador no Instagram e no YouTube + travas (uma conta por vez, aquecimento de 1 para 2 por dia) | 1 post com prova em cada rede (conta de teste); limite e Parar tudo testados | `instagram_browser_publisher.py`, `youtube_browser_publisher.py`, `publish_guards.py`, arquivo de seletores, `server.py` | 8–12h |
| **g** | Ícone perto do relógio, iniciar com o Windows, painel de saúde, teste diário de seletores, backups automáticos fora do OneDrive, limpeza | Reiniciou o PC e tudo sobe sozinho; o painel mostra tudo | Ícone do relógio, watchdog, `health_panel.js`, rotina de manutenção | 4–5h |

**Total estimado:** 32 a 47 horas de trabalho. O ciclo completo (★) chega em cerca de 1 dia.

---

## 8. Parecer do advogado (10 maiores riscos)

| # | Risco | Gravidade | Correção (já está no plano) |
|---|---|---|---|
| 1 | Conta da marca bloqueada por postar com robô (vai contra os termos das 3 redes) | Alta | 1 post por dia → 2 por dia após 14 dias; uma conta por vez; sem disfarçar o robô; parar na primeira verificação; conta de teste primeiro |
| 2 | Direitos autorais: repostar terceiros gera denúncia, strike e perda da conta | Alta | Padrão `STUDY_ONLY`; prova de autorização para `CLIENT_AUTHORIZED`; piloto só para `OWN` e `CLIENT_AUTHORIZED` |
| 3 | Piloto automático posta vídeo ruim na conta da marca | Alta | Checagens extras, 1 a cada 10 para revisão, 5 aprovações por conta |
| 4 | Commit vazando `.env.local`, cookies, bancos ou vídeos | Alta | Conferir `.gitignore`, mostrar a lista antes, nunca dar push |
| 5 | Quebrar o Espelhar que já funciona | Alta | Só aditivo; chave liga/desliga; teste de regressão em `PREPARE` a cada etapa |
| 6 | Cópia no OneDrive: cookies na nuvem e edição na pasta errada | Média | Resolver na etapa 0; backups e sessões fora do OneDrive |
| 7 | Outro programa ou site no PC aciona o painel e posta ou para contas | Média | Token, CSRF e checagem de origem em tudo que for novo, inclusive a porta 3150 |
| 8 | Bloqueio de download no YouTube ou no Instagram | Média | Limite por rodada, pausas, atualização do yt-dlp, coleta devagar |
| 9 | Lentidão e disco cheio (Whisper e render ao mesmo tempo) | Média | Fila de um por vez, medir tempo, modelo de reserva, trava de 50 GB |
| 10 | Quebra com o tempo (layout das redes, atualização do Chrome, PC em suspensão) | Média | Seletores em JSON, teste diário sem postar, ícone amarelo, aviso de suspensão |

---

## 9. Perguntas em aberto para o dono

1. **Contas:** TikTok [__], Instagram [__], YouTube [__].
2. **A conta do TikTok que já está salva é a principal ou de teste?** É preciso uma conta de teste em cada rede.
3. **`OneDrive\Documentos\NASA-IA-EMPRESA` é cópia antiga ou sincroniza** com a de Documentos?
4. **Origem nova entra como "só estudo" por padrão** e o dono muda manualmente para "própria" ou "cliente". Ok?
5. **Qual IA escolhe os cortes no editor:** Gemini (a chave já existe) ou Claude pela linha de comando (como na Telinha antiga)?

---

## 10. Mensagem para começar a nova sessão

Cole na nova sessão do Claude no PC:

```text
Leia o arquivo PLANO_CENTRAL_SEM_FILTRO.md inteiro e siga a seção 0.
As pastas do projeto são C:\Users\petri\Documents\NASA-IA-EMPRESA e C:\Users\petri\SemFiltro\telinha.
Primeira resposta: só leitura. Confirme a seção 2 no código, liste as skills e os agentes, revise o plano com a telinha-senior-engineer e o open-code-review, faça as perguntas da seção 9 e PARE até eu escrever "APROVADO".
```
