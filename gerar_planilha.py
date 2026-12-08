import json
from datetime import datetime
from urllib.request import urlopen

from openpyxl import Workbook

BASE = 'http://127.0.0.1:8000'


def consultar(rota):
    with urlopen(f'{BASE}/{rota}', timeout=10) as resposta:
        return json.load(resposta)


pagar = consultar('contas-pagar')
receber = consultar('contas-receber')

excel = Workbook()
aba_pagar = excel.active
aba_pagar.title = 'Contas a Pagar'
aba_receber = excel.create_sheet('Contas a Receber')

for aba, registros in [(aba_pagar, pagar), (aba_receber, receber)]:
    aba.append(['Filial', 'Título', 'Parcela', 'Valor (R$)'])
    for registro in registros:
        aba.append([
            registro.get('filial', ''),
            registro['titulo'],
            registro['parcela'],
            registro['valor'],
        ])
        aba.cell(row=aba.max_row, column=4).number_format = '#,##0.00'
    aba.freeze_panes = 'A2'
    aba.auto_filter.ref = aba.dimensions
    for coluna in 'ABCD':
        aba.column_dimensions[coluna].width = 16

arquivo = f'financeiro_{datetime.now():%Y%m%d_%H%M%S}.xlsx'
excel.save(arquivo)
print(f'{arquivo} | Pagar: {len(pagar)} | Receber: {len(receber)}')