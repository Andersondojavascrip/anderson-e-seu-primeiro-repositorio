# Planilha-modelo: como preencher

Copie esta pasta inteira com o nome da fábrica (ex.: `fabricas/moveis-tal/`) e preencha:

1. **fabrica.json**: troque os textos em MAIÚSCULAS e os exemplos. Abra no Bloco de Notas ou no VS Code e mantenha as aspas e vírgulas.
2. **produtos.csv**: 1 linha por produto. Abra no Excel e salve como "CSV (separado por vírgulas)". O Excel em português usa `;`, e o motor aceita os dois.
3. **fornecedores.csv**: 1 linha por fornecedor de madeira (serraria, reflorestadora).
4. **lotes.csv**: 1 linha por talhão. Se o talhão tem **até 4 ha**, use `ponto` e informe 1 coordenada. Se tem **mais de 4 ha**, use `poligono` e informe todos os vértices, **repetindo o primeiro no final**, ou aponte um arquivo GeoJSON em `geo/`.
   As coordenadas seguem o formato `latitude, longitude`, com **ponto decimal** e **6 casas** (ex.: `-26.284517, -49.553862`, como o Google Maps copia).

Dicas:
- As linhas que começam com `#` são exemplos. Apague-as ou deixe: o motor ignora.
- Separe listas com `|` (ex.: `SR-T180 | SR-BN140`). Documentos seguem o formato `TIPO: número | TIPO: número`.
- O peso bruto é **por peça embalada**. As caixas seguem o formato `CxLxA` em cm. Se a peça vai em mais de uma caixa, use `176x12x106 | 208x30x18` e `pecas_por_caixa` = 1.
- Datas: `dd/mm/aaaa` ou `mm/aaaa`.
- **Foto (opcional):** coloque as fotos numa pasta `fotos/` ao lado dos CSVs e escreva na coluna `foto` o caminho, por exemplo `fotos/SR-T180.jpg`. O formato pode ser JPG, PNG, WEBP ou SVG, com até 3 MB (o ideal é 100 a 150 KB). Use 1 foto frontal em fundo claro, **nunca** foto de catálogo de terceiros. Sem foto, o catálogo usa um desenho.
- O dicionário completo das colunas está em `motor/ARQUITETURA.md`, seção 3.
