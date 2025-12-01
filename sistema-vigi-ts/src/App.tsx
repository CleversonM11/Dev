import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import { LayoutDashboard, Users, History, LogOut, PlusCircle, CheckCircle, LogIn, Clock } from 'lucide-react'

// --- 1. CONTRATOS (Interfaces) ---
// Definimos o formato dos dados para o TypeScript não reclamar
interface Usuario {
  id: number;
  nome: string;
  nivel: string;
}

interface Acesso {
  id: number;
  created_at: string;
  tipo: string;
  // O Supabase pode trazer o usuário aninhado.
  // Colocamos 'any' aqui para facilitar e evitar erros chatos de tipagem estrita agora
  usuarios: any; 
}

export default function App() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]) 
  const [logs, setLogs] = useState<Acesso[]>([]) 
  const [novoNome, setNovoNome] = useState("")
  // Controla qual tela estamos vendo: Dashboard, Usuários ou Histórico
  const [paginaAtual, setPaginaAtual] = useState<'dashboard' | 'usuarios' | 'logs'>('dashboard')

  // Roda ao iniciar o sistema
  useEffect(() => {
    buscarUsuarios()
    buscarLogs()
    
    // Atualiza os logs automaticamente a cada 5 segundos
    const intervalo = setInterval(buscarLogs, 5000)
    return () => clearInterval(intervalo)
  }, [])

  async function buscarUsuarios() {
    const { data } = await supabase.from('usuarios').select('*').order('id', { ascending: false })
    if (data) setUsuarios(data)
  }

  async function buscarLogs() {
    // Busca os acessos e cruza com a tabela de usuários para pegar o nome
    const { data, error } = await supabase
      .from('acessos')
      .select('*, usuarios(nome)') 
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) {
      console.log("Erro ao buscar logs:", error.message)
    } 
    
    if (data) {
      setLogs(data)
    }
  }

  async function adicionarNovo() {
    if (!novoNome.trim()) return;
    await supabase.from('usuarios').insert({ nome: novoNome, nivel: "Visitante" })
    buscarUsuarios()
    setNovoNome("")
  }

  async function registrarAcesso(idUsuario: number) {
    // Salva no banco que o fulano entrou AGORA
    const { error } = await supabase.from('acessos').insert({
      usuario_id: idUsuario,
      tipo: 'ENTRADA'
    })

    if (error) {
      alert("Erro ao registrar acesso! Verifique se a tabela 'acessos' existe.")
      console.log(error)
    } else {
      buscarLogs()
      alert("Acesso registrado com sucesso! ✅")
    }
  }

  function formatarHora(dataISO: string) {
    const data = new Date(dataISO)
    return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  }

  // --- O VISUAL DO SISTEMA ---
  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif', background: '#f0f2f5' }}>
      
      {/* === MENU LATERAL (SIDEBAR) === */}
      <aside style={{ width: '260px', background: '#001529', color: 'white', padding: '25px', display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ marginBottom: '40px', fontSize: '1.5rem', fontWeight: 'bold' }}>🛡️ Vigi System</h2>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
          <BotaoMenu 
            icone={<LayoutDashboard size={20}/>} texto="Visão Geral" 
            ativo={paginaAtual === 'dashboard'} onClick={() => setPaginaAtual('dashboard')}
          />
          <BotaoMenu 
            icone={<Users size={20}/>} texto="Usuários" 
            ativo={paginaAtual === 'usuarios'} onClick={() => setPaginaAtual('usuarios')}
          />
          <BotaoMenu 
            icone={<History size={20}/>} texto="Histórico" 
            ativo={paginaAtual === 'logs'} onClick={() => setPaginaAtual('logs')}
          />
        </nav>
        
        <button style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ff4d4f', background: 'none', border: 'none', cursor: 'pointer', padding: '10px' }}>
          <LogOut size={20}/> Sair
        </button>
      </aside>

      {/* === ÁREA PRINCIPAL === */}
      <main style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
        
        <header style={{ marginBottom: '30px' }}>
          <h1 style={{ fontSize: '1.8rem', color: '#333' }}>
             {paginaAtual === 'dashboard' ? 'Painel de Controle' : 
              paginaAtual === 'usuarios' ? 'Gestão de Usuários' : 'Histórico de Acessos'}
          </h1>
        </header>

        {/* TELA: DASHBOARD */}
        {paginaAtual === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '25px' }}>
              <CardStat titulo="Total de Usuários" valor={usuarios.length} cor="#1890ff" icone={<Users color="#1890ff" />} />
              <CardStat titulo="Acessos Hoje" valor={logs.length} cor="#52c41a" icone={<LogIn color="#52c41a" />} />
            </div>

            <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
              <h3 style={{ margin: '0 0 20px 0', color: '#555', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Clock size={20} /> Últimos Acessos em Tempo Real
              </h3>
              
              {logs.length === 0 ? <p style={{color: '#999'}}>Nenhum acesso registrado ainda.</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {logs.map(log => (
                    <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: '#f9f9f9', borderRadius: '8px', borderLeft: '4px solid #52c41a' }}>
                      <div>
                        {/* Se o usuário foi deletado, mostra "Desconhecido" */}
                        <strong>{log.usuarios?.nome || 'Usuário Desconhecido'}</strong> entrou no prédio.
                      </div>
                      <div style={{ color: '#888', fontWeight: 'bold' }}>
                        {formatarHora(log.created_at)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TELA: USUÁRIOS */}
        {paginaAtual === 'usuarios' && (
          <div style={{ background: 'white', padding: '25px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', background: '#f9f9f9', padding: '15px', borderRadius: '8px' }}>
              <input 
                value={novoNome} 
                onChange={e => setNovoNome(e.target.value)} 
                placeholder="Nome do novo usuário..."
                style={{ flex: 1, padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }}
              />
              <button onClick={adicionarNovo} style={{ background: '#1890ff', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <PlusCircle size={18} /> Cadastrar
              </button>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#888', borderBottom: '2px solid #f0f0f0' }}>
                  <th style={{ padding: '15px' }}>Nome</th>
                  <th style={{ padding: '15px' }}>Ação Rápida</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '15px', fontWeight: '500' }}>{u.nome} <small style={{color: '#999'}}>({u.nivel})</small></td>
                    <td style={{ padding: '15px' }}>
                      <button 
                        onClick={() => registrarAcesso(u.id)}
                        style={{ background: '#52c41a', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.9rem' }}
                      >
                        <LogIn size={16} /> Registrar Entrada
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TELA: HISTÓRICO */}
        {paginaAtual === 'logs' && (
          <div style={{ background: 'white', padding: '25px', borderRadius: '12px' }}>
             <h3 style={{marginBottom: 20}}>Histórico Completo</h3>
             <table style={{ width: '100%', borderCollapse: 'collapse' }}>
               <thead>
                 <tr style={{ textAlign: 'left', background: '#f5f5f5', color: '#666' }}>
                   <th style={{ padding: 10 }}>Hora</th>
                   <th style={{ padding: 10 }}>Pessoa</th>
                   <th style={{ padding: 10 }}>Tipo</th>
                 </tr>
               </thead>
               <tbody>
               {logs.map(log => (
                 <tr key={log.id} style={{ borderBottom: '1px solid #eee' }}>
                   <td style={{ padding: 10 }}>{new Date(log.created_at).toLocaleString()}</td>
                   <td style={{ padding: 10 }}><strong>{log.usuarios?.nome || '???'}</strong></td>
                   <td style={{ padding: 10, color: 'green' }}>ENTRADA</td>
                 </tr>
               ))}
               </tbody>
             </table>
          </div>
        )}

      </main>
    </div>
  )
}

// --- COMPONENTES AUXILIARES (Agora eles estão aqui no final!) ---

function BotaoMenu({ icone, texto, ativo, onClick }: any) {
  return (
    <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '15px', background: ativo ? '#1890ff' : 'transparent', color: ativo ? 'white' : '#a6adb4', border: 'none', padding: '12px 15px', borderRadius: '8px', cursor: 'pointer', width: '100%', textAlign: 'left', fontWeight: ativo ? 'bold' : 'normal' }}>
      {icone} {texto}
    </button>
  )
}

function CardStat({ titulo, valor, cor, icone }: any) {
  return (
    <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '20px' }}>
      <div style={{ background: `${cor}20`, padding: '15px', borderRadius: '50%' }}>{icone}</div>
      <div>
        <h3 style={{ color: '#888', margin: '0 0 5px 0', fontSize: '0.95rem' }}>{titulo}</h3>
        <p style={{ fontSize: '2.2rem', fontWeight: 'bold', margin: 0, color: '#333' }}>{valor}</p>
      </div>
    </div>
  )
}