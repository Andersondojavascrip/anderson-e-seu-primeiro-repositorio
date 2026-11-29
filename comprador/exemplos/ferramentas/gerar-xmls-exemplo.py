# Uso (a partir de comprador/exemplos/fabrica-exemplo): python3 ../ferramentas/gerar-xmls-exemplo.py xml
# Regera os 6 XMLs do exemplo. Mude aqui e rode de novo se precisar de outro cenário.
# Gera os XMLs de NF-e FICTICIOS do exemplo (layout 4.00, tpAmb=2 homologacao).
import os, sys
OUT = sys.argv[1]

def dv(base):
    soma, peso = 0, 2
    for c in reversed(base):
        soma += (ord(c) - 48) * peso
        peso = 2 if peso == 9 else peso + 1
    r = soma % 11
    return 0 if r < 2 else 11 - r

def cnpj(b12):
    d1 = dv(b12); return f"{b12}{d1}{dv(b12 + str(d1))}"

FAB = cnpj('990000000001')
SER = cnpj('991000010001')
FER = cnpj('992000020001')
FER2 = cnpj('992000020002')
QUI = cnpj('993000030001')
EMB = cnpj('994000040001')
print('CNPJs', dict(FAB=FAB, SER=SER, FER=FER, FER2=FER2, QUI=QUI, EMB=EMB))

def chave(cnpj_emit, serie, nnf, cnf, aamm='2611'):
    base = f"42{aamm}{cnpj_emit}55{serie:03d}{nnf:09d}1{cnf:08d}"
    assert len(base) == 43
    return base + str(dv(base)), dv(base)

def f2(x): return f"{x:.2f}"
def f4(x): return f"{x:.4f}"

def det(n, it):
    cprod, xprod, ncm, ucom, q, vun = it['cProd'], it['xProd'], it['NCM'], it['uCom'], it['q'], it['v']
    vprod = round(q * vun, 2)
    ped = ''
    if it.get('xPed'):
        ped = f"\n          <xPed>{it['xPed']}</xPed>"
        if it.get('nItemPed'):
            ped += f"\n          <nItemPed>{it['nItemPed']}</nItemPed>"
    return vprod, f"""      <det nItem="{n}">
        <prod>
          <cProd>{cprod}</cProd>
          <cEAN>SEM GTIN</cEAN>
          <xProd>{xprod}</xProd>
          <NCM>{ncm}</NCM>
          <CFOP>{it.get('CFOP','5101')}</CFOP>
          <uCom>{ucom}</uCom>
          <qCom>{f4(q)}</qCom>
          <vUnCom>{it.get('vfmt', f2)(vun)}</vUnCom>
          <vProd>{f2(vprod)}</vProd>
          <cEANTrib>SEM GTIN</cEANTrib>
          <uTrib>{ucom}</uTrib>
          <qTrib>{f4(q)}</qTrib>
          <vUnTrib>{it.get('vfmt', f2)(vun)}</vUnTrib>
          <indTot>1</indTot>{ped}
        </prod>
        <imposto>
          <ICMS>
            <ICMSSN102>
              <orig>0</orig>
              <CSOSN>102</CSOSN>
            </ICMSSN102>
          </ICMS>
          <PIS>
            <PISNT>
              <CST>07</CST>
            </PISNT>
          </PIS>
          <COFINS>
            <COFINSNT>
              <CST>07</CST>
            </COFINSNT>
          </COFINS>
        </imposto>
      </det>
"""

def nota(arq, emit_cnpj, emit_nome, fant, serie, nnf, cnf, dh, itens, compra=None, proc=True, infcpl=''):
    ch, cdv = chave(emit_cnpj, serie, nnf, cnf)
    dets, total = [], 0.0
    for i, it in enumerate(itens, 1):
        v, x = det(i, it); total += v; dets.append(x)
    total = round(total, 2)
    compra_xml = f"\n      <compra>\n        <xPed>{compra}</xPed>\n      </compra>" if compra else ''
    nfe = f"""<NFe xmlns="http://www.portalfiscal.inf.br/nfe">
    <infNFe versao="4.00" Id="NFe{ch}">
      <ide>
        <cUF>42</cUF>
        <cNF>{cnf:08d}</cNF>
        <natOp>VENDA DE MERCADORIA</natOp>
        <mod>55</mod>
        <serie>{serie}</serie>
        <nNF>{nnf}</nNF>
        <dhEmi>{dh}</dhEmi>
        <dhSaiEnt>{dh}</dhSaiEnt>
        <tpNF>1</tpNF>
        <idDest>1</idDest>
        <cMunFG>4215802</cMunFG>
        <tpImp>1</tpImp>
        <tpEmis>1</tpEmis>
        <cDV>{cdv}</cDV>
        <tpAmb>2</tpAmb>
        <finNFe>1</finNFe>
        <indFinal>0</indFinal>
        <indPres>9</indPres>
        <procEmi>0</procEmi>
        <verProc>EXEMPLO-FICTICIO 1.0</verProc>
      </ide>
      <emit>
        <CNPJ>{emit_cnpj}</CNPJ>
        <xNome>{emit_nome}</xNome>
        <xFant>{fant}</xFant>
        <enderEmit>
          <xLgr>RUA EXEMPLO</xLgr>
          <nro>100</nro>
          <xBairro>DISTRITO INDUSTRIAL</xBairro>
          <cMun>4215802</cMun>
          <xMun>SAO BENTO DO SUL</xMun>
          <UF>SC</UF>
          <CEP>89280000</CEP>
          <cPais>1058</cPais>
          <xPais>BRASIL</xPais>
        </enderEmit>
        <IE>ISENTO</IE>
        <CRT>1</CRT>
      </emit>
      <dest>
        <CNPJ>{FAB}</CNPJ>
        <xNome>NF-E EMITIDA EM AMBIENTE DE HOMOLOGACAO - SEM VALOR FISCAL</xNome>
        <enderDest>
          <xLgr>RUA DA FABRICA EXEMPLO</xLgr>
          <nro>1</nro>
          <xBairro>CENTRO</xBairro>
          <cMun>4215802</cMun>
          <xMun>SAO BENTO DO SUL</xMun>
          <UF>SC</UF>
          <CEP>89280000</CEP>
          <cPais>1058</cPais>
          <xPais>BRASIL</xPais>
        </enderDest>
        <indIEDest>9</indIEDest>
      </dest>
{''.join(dets)}      <total>
        <ICMSTot>
          <vBC>0.00</vBC>
          <vICMS>0.00</vICMS>
          <vICMSDeson>0.00</vICMSDeson>
          <vFCP>0.00</vFCP>
          <vBCST>0.00</vBCST>
          <vST>0.00</vST>
          <vFCPST>0.00</vFCPST>
          <vFCPSTRet>0.00</vFCPSTRet>
          <vProd>{f2(total)}</vProd>
          <vFrete>0.00</vFrete>
          <vSeg>0.00</vSeg>
          <vDesc>0.00</vDesc>
          <vII>0.00</vII>
          <vIPI>0.00</vIPI>
          <vIPIDevol>0.00</vIPIDevol>
          <vPIS>0.00</vPIS>
          <vCOFINS>0.00</vCOFINS>
          <vOutro>0.00</vOutro>
          <vNF>{f2(total)}</vNF>
        </ICMSTot>
      </total>
      <transp>
        <modFrete>0</modFrete>
      </transp>
      <pag>
        <detPag>
          <tPag>15</tPag>
          <vPag>{f2(total)}</vPag>
        </detPag>
      </pag>
      <infAdic>
        <infCpl>EXEMPLO FICTICIO PARA TESTE DO COMPRADOR ASSISTENTE - SEM VALOR FISCAL.{infcpl}</infCpl>
      </infAdic>{compra_xml}
    </infNFe>
  </NFe>"""
    cab = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- EXEMPLO FICTICIO: empresas, CNPJs e chave inventados; ambiente de homologacao; sem assinatura digital. -->\n'
    if proc:
        xml = cab + f"""<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">
  {nfe}
  <protNFe versao="4.00">
    <infProt>
      <tpAmb>2</tpAmb>
      <verAplic>EXEMPLO</verAplic>
      <chNFe>{ch}</chNFe>
      <dhRecbto>{dh}</dhRecbto>
      <nProt>9{nnf:014d}</nProt>
      <digVal>RVhFTVBMTyBGSUNUSUNJTyBTRU0gVkFMT1I=</digVal>
      <cStat>100</cStat>
      <xMotivo>Autorizado o uso da NF-e</xMotivo>
    </infProt>
  </protNFe>
</nfeProc>
"""
    else:
        xml = cab + nfe.replace('\n  ', '\n') + '\n'
    with open(os.path.join(OUT, arq), 'w', encoding='utf-8') as fh:
        fh.write(xml)
    print(arq, nnf, ch, f2(total))
    return ch

v4 = lambda x: f"{x:.4f}"
nota('nf-1201-serraria-pinheiro-alto.xml', SER, 'SERRARIA PINHEIRO ALTO LTDA (FICTICIA)', 'SERRARIA PINHEIRO ALTO', 1, 1201, 10000001, '2026-11-18T09:15:00-03:00', [
    dict(cProd='PIN-2510', xProd='PINUS SERRADO SECO 2,5X10X300CM', NCM='44071100', uCom='M3', q=12, v=1450, xPed='PC-2026-101', nItemPed=1),
    dict(cProd='EUC-2510', xProd='EUCALIPTO SERRADO SECO 2,5X10X300CM', NCM='44079990', uCom='M3', q=8, v=1800, xPed='PC-2026-101', nItemPed=2),
])
nota('nf-5530-ferragens-modelo.xml', FER, 'FERRAGENS MODELO LTDA (FICTICIA)', 'FERRAGENS MODELO', 1, 5530, 10000002, '2026-11-21T14:02:00-03:00', [
    dict(cProd='DOB-35', xProd='DOBRADICA CANECA 35MM C/ AMORTECEDOR', NCM='83021000', uCom='UN', q=2000, v=1.85, xPed='PC-2026-102', nItemPed=1, CFOP='5102'),
    dict(cProd='COR-450', xProd='CORREDICA TELESCOPICA 450MM (PAR)', NCM='83024200', uCom='PAR', q=500, v=15.60, xPed='PC-2026-102', nItemPed=2, CFOP='5102'),
    dict(cProd='PAR-440', xProd='PARAFUSO CHIPBOARD 4X40 CX 500 UN', NCM='73181200', uCom='CX', q=100, v=22.00, xPed='PC-2026-102', nItemPed=3, CFOP='5102'),
    dict(cProd='PUX-ALC', xProd='PUXADOR ALCA 128MM ACO ESCOVADO', NCM='83024200', uCom='UN', q=300, v=6.90, xPed='PC-2026-102', CFOP='5102'),
])
nota('nf-880-quimica-verniz-bom.xml', QUI, 'QUIMICA VERNIZ BOM LTDA (FICTICIA)', 'VERNIZ BOM', 1, 880, 10000003, '2026-11-24T08:40:00-03:00', [
    dict(cProd='COLA-PVA20', xProd='COLA PVA PARA MADEIRA BALDE 20KG', NCM='35069190', uCom='KG', q=400, v=9.80),
    dict(cProd='VPU-F-3600', xProd='VERNIZ PU FOSCO', NCM='32089010', uCom='LT', q=180, v=38.50),
], proc=False)
ch3301 = nota('nf-3301-embalagens-caixa-forte.xml', EMB, 'EMBALAGENS CAIXA FORTE LTDA (FICTICIA)', 'CAIXA FORTE', 1, 3301, 10000004, '2026-11-26T16:20:00-03:00', [
    dict(cProd='CX-1206015', xProd='CAIXA PAPELAO ONDA DUPLA 120X60X15CM', NCM='48191000', uCom='UN', q=600, v=6.40),
    dict(cProd='CX-604040', xProd='CAIXA PAPELAO ONDA SIMPLES 60X40X40CM', NCM='48191000', uCom='UN', q=500, v=4.10),
], compra='PC2026104', infcpl=' ENTREGA PARCIAL - SALDO DO PEDIDO SEGUE EM DEZEMBRO.')
import shutil
os.makedirs(os.path.join(OUT, 'reenvio-email'), exist_ok=True); shutil.copyfile(os.path.join(OUT, 'nf-3301-embalagens-caixa-forte.xml'), os.path.join(OUT, 'reenvio-email', 'nf-3301-embalagens-caixa-forte.xml'))
nota('nf-77-ferragens-modelo-filial.xml', FER2, 'FERRAGENS MODELO LTDA - FILIAL (FICTICIA)', 'FERRAGENS MODELO FILIAL', 2, 77, 10000005, '2026-11-27T10:05:00-03:00', [
    dict(cProd='PUX-128', xProd='PUXADOR ALUMINIO 128MM', NCM='83024200', uCom='UN', q=800, v=7.20, xPed='PC-2026-106', nItemPed=1, CFOP='5102'),
])
