from contextlib import closing
from getpass import getpass

import pyodbc
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.encoders import jsonable_encoder

app = FastAPI(title='Contas a Pagar | Protheus')


def odbc(valor):
    return '{' + valor.replace('}', '}}') + '}'


@app.get('/contas-pagar')
def contas_pagar():
    try:
        with closing(pyodbc.connect(app.state.conexao, timeout=5)) as con:
            cursor = con.cursor().execute("""
                SELECT TOP (50)
                    RTRIM(E2_NUM) AS titulo,
                    RTRIM(E2_PARCELA) AS parcela,
                    E2_VALOR AS valor
                FROM dbo.SE2990
                WHERE D_E_L_E_T_ = ' '
                ORDER BY R_E_C_N_O_ DESC
            """)
            campos = [c[0] for c in cursor.description]
            return jsonable_encoder([dict(zip(campos, linha)) for linha in cursor.fetchall()])
    except pyodbc.Error as erro:
        print(f'Erro na consulta SQL: {erro}')
        raise HTTPException(503, 'Não foi possível consultar a SE2990.') from erro

    
@app.get('/contas-receber')
def contas_receber():
    try:
        with closing(pyodbc.connect(app.state.conexao, timeout=5)) as con:
            cursor = con.cursor().execute("""
                SELECT TOP (50)
                    RTRIM(E1_FILIAL) AS filial,
                    RTRIM(E1_NUM) AS titulo,
                    RTRIM(E1_PARCELA) AS parcela,
                    E1_VALOR AS valor
                FROM dbo.SE1990
                WHERE D_E_L_E_T_ = ' '
                ORDER BY R_E_C_N_O_ DESC
            """)
            campos = [coluna[0] for coluna in cursor.description]
            return jsonable_encoder([
                dict(zip(campos, linha)) for linha in cursor.fetchall()
            ])
    except pyodbc.Error as erro:
        print(f'Erro ao consultar a SE1990: {erro}')
        raise HTTPException(503, 'Não foi possível consultar a SE1990.') from erro

if __name__ == '__main__':
    usuario = input('Usuário SQL: ').strip()
    senha = getpass('Senha SQL: ')
    app.state.conexao = (
        'DRIVER={ODBC Driver 18 for SQL Server};'
        'SERVER=PEDRO;DATABASE=protheus_2510;'
        f'UID={odbc(usuario)};PWD={odbc(senha)};'
        'Encrypt=yes;TrustServerCertificate=yes;'
    )
    uvicorn.run(app, host='127.0.0.1', port=8000)