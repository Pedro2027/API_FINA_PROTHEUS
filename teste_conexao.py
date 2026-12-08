from getpass import getpass
import pyodbc

usuario = input('Usuário SQL: ').strip()
senha = getpass('Senha SQL: ')


def odbc(valor):
    return '{' + valor.replace('}', '}}') + '}'


con = pyodbc.connect(
    'DRIVER={ODBC Driver 18 for SQL Server};'
    'SERVER=PEDRO;DATABASE=protheus_2510;'
    f'UID={odbc(usuario)};PWD={odbc(senha)};'
    'Encrypt=yes;TrustServerCertificate=yes;',
    timeout=5,
)
try:
    total = con.cursor().execute(
        "SELECT COUNT(*) FROM dbo.SE2990 WHERE D_E_L_E_T_ = ' '"
    ).fetchval()
    print(f'Títulos ativos na SE2990: {total}')
finally:
    con.close()