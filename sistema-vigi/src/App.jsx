import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient' // 1. Importamos nossa ponte com o banco

function App() {
  const [usuarios, setUsuarios] = useState([]) // Começa vazio
  const [novoNome, setNovoNome] = useState("")

  // 2. BUSCAR DADOS (READ)
  // O useEffect roda assim que a tela carrega
  useEffect(() => {
    buscarUsuarios()
  }, [])

  async function buscarUsuarios() {
    // Vai no Supabase, na tabela 'usuarios', e pega tudo (*)
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
    
    if (error) {
      console.log("Erro ao buscar:", error)
    } else {
      setUsuarios(data) // Atualiza a tela com o que veio do banco
    }
  }

  // 3. CRIAR DADOS (CREATE)
  async function adicionarNovo() {
    if (novoNome === "") return;

    // Manda pro Supabase
    const { error } = await supabase
      .from('usuarios')
      .insert({ nome: novoNome, nivel: "Visitante" })

    if (error) {
      alert("Erro ao salvar no banco!")
      console.log(error)
    } else {
      // Se deu certo, recarrega a lista para aparecer o novo
      buscarUsuarios()
      setNovoNome("")
    }
  }

  return (
    <div style={{ padding: '50px', fontFamily: 'Arial' }}>
      <h1>Sistema Vigi + Supabase 🚀</h1>

      <div style={{ background: '#eee', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>Novo Usuário</h3>
        <input 
          type="text" 
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)} 
          placeholder="Digite o nome..."
          style={{ padding: '10px', marginRight: '10px' }}
        />
        <button onClick={adicionarNovo} style={{ padding: '10px 20px', cursor: 'pointer', background: 'blue', color: 'white', border: 'none' }}>
          Salvar no Banco
        </button>
      </div>

      <div>
        {/* Se a lista estiver vazia, avisa */}
        {usuarios.length === 0 && <p>Carregando ou nenhum usuário encontrado...</p>}

        {usuarios.map((u) => (
          <div key={u.id} style={{ 
              border: '1px solid #ddd', 
              padding: '10px', 
              margin: '5px 0', 
              borderRadius: '5px',
              display: 'flex',
              justifyContent: 'space-between'
          }}>
             <span>👤 <strong>{u.nome}</strong> - {u.nivel}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App