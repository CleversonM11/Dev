import time
from supabase import create_client, Client

# 1. CONFIGURAÇÃO (Cole suas chaves aqui)
url = "https://lrbjynsxnktaamimwubr.supabase.co"
key = "sb_publishable_tpdrb0WvvQsq6bMbwmkQnQ_vXH8s2Nk"

# Conecta no Supabase
print("🔌 Conectando ao banco de dados...")
supabase: Client = create_client(url, key)

# 2. BUSCAR DADOS
print("🔍 Buscando usuários...")
response = supabase.table('usuarios').select("*").execute()
lista_usuarios = response.data

# 3. EXIBIR RELATÓRIO
print("\n" + "="*30)
print(f" RELATÓRIO DO SISTEMA ({len(lista_usuarios)} usuários)")
print("="*30)

for usuario in lista_usuarios:
    # O Python acessa os dados usando colchetes ['nome']
    print(f"👤 Nome: {usuario['nome']} | Nível: {usuario['nivel']}")
    time.sleep(0.5) # Dá uma pausa dramática de meio segundo

print("\n✅ Fim do processamento.")