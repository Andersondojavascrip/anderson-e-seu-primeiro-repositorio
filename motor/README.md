# Motor de Entrega v0.1: Sem Filtro Export

> *Origem sem filtro. Europa sem barreira.*

A partir da planilha de produtos de uma fábrica de móveis, o motor gera:

| Arquivo | Para quem | O que é |
|---|---|---|
| `catalogo.html` | Comprador europeu | Catálogo técnico em **inglês, alemão e espanhol**, que abre no celular e em PDF (Ctrl+P) |
| `cotacao.html` | Comprador europeu | Ficha de cotação com peças por contêiner (20', 40', 40'HC), m³, peso, FOB |
| `cotacao-br.csv` | Você e a fábrica | A mesma cotação, para abrir no **Excel em português** |
| `cotacao.csv` | Comprador | A mesma cotação no padrão internacional |
| `dossie-eudr.html` / `.md` | Importador europeu | Dossiê de origem da madeira (EUDR), em inglês, com títulos PT/EN |
| `geo/lotes.geojson` | Importador europeu | Geolocalização dos lotes, no formato que a UE pede |
| `dossie-lacunas.csv` | **A fábrica** | O que ainda falta pedir aos fornecedores de madeira |

> ⚠️ O dossiê é **organização documental, não certificação**. Quem declara à UE é o importador.

---

## 1. Instalar (uma vez só)

1. Instale o **Node.js 22 ou mais novo**: https://nodejs.org (botão "LTS").
2. Abra o terminal nesta pasta (`motor/`) e rode:
   ```
   npm install
   ```

## 2. Testar com a fábrica de exemplo

```
node cli.js gerar exemplos/fabrica-exemplo
```
Os arquivos aparecem em `saida/fabrica-exemplo/`. Abra o `catalogo.html` no navegador.

## 3. Usar com uma fábrica de verdade

1. **Copie** a pasta `modelos/` com o nome da fábrica, por exemplo `fabricas/moveis-tal/`.
2. **Mande para a fábrica preencher** (ou preencha junto com ela): `produtos.csv`, `fornecedores.csv`, `lotes.csv` e `fabrica.json`.
   O passo a passo está em `modelos/COMO-PREENCHER.md`.
   **Importante:** no Excel, use **Salvar como → "CSV UTF-8 (delimitado por vírgulas)"**. O "CSV" comum do Excel em português estraga os acentos. O motor tenta corrigir e avisa, mas o certo é salvar em UTF-8.
3. **Gere:**
   ```
   node cli.js gerar fabricas/moveis-tal
   ```
4. **Leia o resumo final no terminal.** Ele lista tudo o que precisa de revisão: textos sem tradução, lacunas do dossiê, frete a preencher.
5. **Mande o `dossie-lacunas.csv` para a fábrica.** É a lista do que ela precisa cobrar dos fornecedores.

## 4. Tradução por IA (opcional, recomendado)

Sem configurar nada, o motor traduz pelo **glossário técnico de móveis** e deixa os textos livres (nomes e descrições) **em português, marcados como "pendente de tradução"**. Ele nunca traduz por chute.

Para a IA (Claude) traduzir esses textos:
1. Crie uma conta e uma chave de API em https://console.anthropic.com. O uso é cobrado por volume, e o catálogo de uma fábrica gasta pouco [HIPÓTESE: confira o preço na página da Anthropic].
2. Antes de gerar, defina a chave no terminal:
   - Windows (PowerShell): `$env:ANTHROPIC_API_KEY="sua-chave"`
   - Mac/Linux: `export ANTHROPIC_API_KEY="sua-chave"`
3. Rode `node cli.js gerar ...` normalmente.

> **Nunca** coloque a chave dentro de arquivos do projeto nem a envie para o GitHub.
> Para gerar sem IA mesmo com a chave definida, use `--sem-ia`.

**Sempre** peça para um falante nativo revisar o alemão e o espanhol antes de mandar a um comprador real.

## 5. Na reunião com o dono da fábrica (demo ao vivo)

1. Leve o notebook com o motor instalado.
2. Peça 2 ou 3 produtos da linha principal: medidas, madeira, caixa e peso.
3. Preencha o `produtos.csv` ali mesmo, rode `node cli.js gerar ...` e mostre o **catálogo dele em alemão** na tela.
4. Mostre o `dossie-lacunas.csv`: *"isso é o que o importador europeu vai pedir, e isso é o que hoje falta."*

## 6. O que sempre conferir antes de enviar

- **Códigos HS:** confirmar com o despachante.
- **Contêiner:** os números são teóricos. O plano de estufagem real costuma render menos, e as capacidades estão em `src/contratos.js` (`CONTAINERS`) para o despachante confirmar.
- **Frete e seguro (CFR/CIF):** ficam em branco de propósito. Quem preenche é o despachante.
- **Dossiê:** organização documental, não certificação.

## 7. Para quem for mexer no código

- Testes: `npm test` (não chamam a API real)
- Arquitetura, contratos e formato das planilhas: `ARQUITETURA.md`
