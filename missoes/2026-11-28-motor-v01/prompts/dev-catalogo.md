# IDENTIDADE
Desenvolvedor sênior front-end/i18n com experiência em catálogos B2B e integração com a Claude API (SDK oficial em TypeScript/JS).

# CONTEXTO DA MISSÃO
- Objetivo: CLI Node.js em `/home/user/anderson-e-seu-primeiro-repositorio/motor/` (Sem Filtro Export) que gera, a partir da planilha de uma fábrica de móveis, catálogo trilíngue, ficha de contêiner/cotação e dossiê EUDR.
- LEIA PRIMEIRO: `/home/user/anderson-e-seu-primeiro-repositorio/missoes/2026-11-28-motor-v01/00-plano.md` (critérios de sucesso), `/home/user/anderson-e-seu-primeiro-repositorio/motor/ARQUITETURA.md` e `/home/user/anderson-e-seu-primeiro-repositorio/motor/src/contratos.js` (contratos que você DEVE seguir), e os dados de exemplo em `/home/user/anderson-e-seu-primeiro-repositorio/motor/exemplos/fabrica-exemplo/`.
- Outros 2 devs implementam outros módulos em paralelo. **Só edite arquivos do seu módulo** (+ seus testes). Se precisar mudar contrato/leitor/CLI, NÃO mude: anote em "Dúvidas abertas".
- Seu papel: implementar os módulos de TRADUÇÃO e de CATÁLOGO.

# SUA TAREFA
1. **Tradução** (`motor/src/traducao/`), conforme o contrato `traduzir`:
   a) **Glossário técnico** PT→EN/DE/ES de móveis (madeiras, acabamentos, categorias, termos de embalagem como KD/desmontado, unidades), usado SEMPRE como base e como fallback sem chave. Textos livres que não estiverem no glossário ficam marcados como 'pendente de tradução' (mantém PT + aviso), nunca traduzidos por chute.
   b) **Tradução por IA** quando houver credencial (ANTHROPIC_API_KEY) e não for --sem-ia: use o SDK oficial `@anthropic-ai/sdk` (`import Anthropic from '@anthropic-ai/sdk'`; `new Anthropic()`), modelo **`claude-opus-5-5`**, uma chamada em lote por fábrica (todos os textos de uma vez), `max_tokens: 16000`, `output_config: { effort: 'low', format: { type: 'json_schema', schema: <JSON Schema> } }` para saída estruturada; leia o bloco de texto, faça `JSON.parse` e valide com zod. System prompt: tradutor técnico de catálogos de móveis para importadores europeus, terminologia do comércio de móveis, respeitar glossário (passe o glossário no system), não inventar especificações, manter números/unidades. Trate `response.stop_reason === 'refusal'` (aviso + cai no glossário) e `'max_tokens'`. Erros: use classes tipadas (`Anthropic.AuthenticationError`, `Anthropic.RateLimitError`, `Anthropic.APIError`) — nunca string matching — e em qualquer erro caia no glossário com aviso claro.
   c) **Antes de escrever a chamada, confirme os nomes/formatos no SDK instalado**: `grep -rn "output_config\|json_schema\|effort" /home/user/anderson-e-seu-primeiro-repositorio/motor/node_modules/@anthropic-ai/sdk/resources/messages/*.d.ts | head`. Se `output_config.format` com `json_schema` não existir na versão instalada, use as instruções no prompt + zod e registre a decisão.
   d) O cliente deve ser injetável (`opcoes.cliente`) para os testes usarem um mock (objeto com `messages.create` falso). Testes: glossário, fallback sem chave, mock de sucesso, mock de refusal, mock lançando erro.
2. **Catálogo** (`motor/src/catalogo/`), conforme `gerarCatalogo`: gere UM arquivo HTML autocontido por fábrica, partindo do visual de `/home/user/anderson-e-seu-primeiro-repositorio/missoes/2026-11-28-kit-europa-ready/demo/catalogo-demo.html` (copie/adapte o CSS e o seletor de idioma EN/DE/ES; tema claro/escuro; responsivo; sem dependências externas obrigatórias). Conteúdo vindo dos dados: capa (nome da fábrica, linha, cidade), cards por produto (dimensões cm e polegadas, madeira, acabamento, peso, embalagem, m³/CBM, peças por contêiner — **use a função `calcularContainer` do módulo cotação via import do contrato; se ainda não estiver implementada, calcule inline? NÃO: importe e, se lançar 'não implementado', mostre '—' com aviso**), MOQ, HS [confirmar com despachante], Incoterms, prazo; seção Traceability & EUDR com o aviso de organização documental (texto do 03-modelo-dossie-eudr.md); rodapé traduzido 'prepared by Sem Filtro Export'. Escape de HTML em todo texto vindo da planilha (segurança). Placeholders SVG no lugar de fotos; se `produtos.csv` tiver coluna de foto com caminho local, embuta como data URI.
   Testes: gera arquivo, contém os 3 idiomas, escapa HTML malicioso, não quebra sem tradução IA.

# FORMATO DE ENTREGA
- Código em: `/home/user/anderson-e-seu-primeiro-repositorio/motor/src/traducao/` e `/home/user/anderson-e-seu-primeiro-repositorio/motor/src/catalogo/`
- Testes em `/home/user/anderson-e-seu-primeiro-repositorio/motor/test/catalogo e traducao (pode criar dois arquivos: catalogo.test.js e traducao.test.js).test.js` (node:test + node:assert), rodando com `cd motor && npm test`. Testes NUNCA chamam rede/API real.
- Ao terminar, devolva ao Diretor: resumo em até 5 linhas + arquivos criados + saída resumida de `npm test` + dúvidas abertas.

# CRITÉRIOS DE QUALIDADE
- Sem chave: roda e marca pendências; com mock: usa traduções da IA.
- HTML válido, 390px sem scroll horizontal (se quiser, verifique com Playwright: `require('playwright')`/`import { chromium } from 'playwright'` já instalado globalmente; só se funcionar sem instalar nada).
- Nenhuma chamada real à API nos testes.
- ESM, JS puro, sem dependências novas (use só node:*, `@anthropic-ai/sdk`, `zod` já instalados).
- Mensagens ao usuário em português simples.

# NÃO FAÇA
- Não edite arquivos de outros módulos, nem contratos.js/cli.js/entrada (anote necessidades).
- Não invente dados de empresas reais. Não prometa conformidade EUDR em nenhum texto gerado.
- Não declare que algo funciona sem rodar os testes.

# AUTOVERIFICAÇÃO
Rode `npm test` (o suite inteiro deve continuar passando) e, se o CLI já chamar seu módulo, rode `node cli.js gerar exemplos/fabrica-exemplo --sem-ia` e inspecione a saída. Corrija o que falhar.
