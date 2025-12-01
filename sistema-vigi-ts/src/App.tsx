import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
// Importamos os ícones bonitos que acabamos de instalar
import { LayoutDashboard, Users, History, LogOut, PlusCircle, CheckCircle } from 'lucide-react'

// Nossa Interface (o contrato) continua aqui
interface Usuario {
  id: number;
  nome: string;
  nivel: string;
}

export default function App() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]) 
  const [novoNome, setNovoNome] = useState("")
  // Estado novo para controlar qual tela estamos vendo
  const [paginaAtual, setPaginaAtual] = useState<'dashboard' | 'usuarios'>('dashboard')

  useEffect(() => {
    buscarUsuarios()
  }, [])

  async function buscarUsuarios() {
    const { data } = await supabase.from('usuarios').select('*').order('id', { ascending: false })
    if (data) setUsuarios(data)
  }

  async function adicionarNovo() {
    if (!novoNome.trim()) return; // Evita nomes só com espaços
    await supabase.from('usuarios').insert({ nome: novoNome, nivel: "Visitante" })
    buscarUsuarios()
    setNovoNome("")
  }

  // ---- AQUI COMEÇA O VISUAL NOVO ----
  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif', background: '#f0f2f5' }}>
      
      {/* === MENU LATERAL (SIDEBAR) === */}
      <aside style={{ width: '260px', background: '#001529', color: 'white', padding: '25px', display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ marginBottom: '40px', fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' }}>
          🛡️ Vigi System
        </h2>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
          <BotaoMenu 
            icone={<LayoutDashboard size={20}/>} 
            texto="Visão Geral" 
            ativo={paginaAtual === 'dashboard'}
            onClick={() => setPaginaAtual('dashboard')}
          />
          <BotaoMenu 
            icone={<Users size={20}/>} 
            texto="Usuários" 
            ativo={paginaAtual === 'usuarios'}
            onClick={() => setPaginaAtual('usuarios')}
          />
          <BotaoMenu icone={<History size={20}/>} texto="Logs de Acesso" onClick={() => alert("Em breve")} />
        </nav>

        <button style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ff4d4f', background: 'none', border: 'none', cursor: 'pointer', padding: '10px' }}>
          <LogOut size={20}/> Sair
        </button>
      </aside>

      {/* === ÁREA PRINCIPAL (CONTEÚDO) === */}
      <main style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
        
        <header style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '1.8rem', color: '#333', margin: 0 }}>
            {paginaAtual === 'dashboard' ? 'Dashboard' : 'Gestão de Usuários'}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ddd', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</div>
            <span>Admin</span>
          </div>
        </header>

        {/* TELA: DASHBOARD */}
        {paginaAtual === 'dashboard' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '25px' }}>
            <CardStat titulo="Total de Usuários" valor={usuarios.length} cor="#1890ff" icone={<Users color="#1890ff" />} />
            <CardStat titulo="Visitantes Ativos" valor="5" cor="#52c41a" icone={<CheckCircle color="#52c41a" />} />
            <CardStat titulo="Alertas de Segurança" valor="0" cor="#f5222d" icone={<History color="#f5222d" />} />
          </div>
        )}

        {/* TELA: USUÁRIOS */}
        {paginaAtual === 'usuarios' && (
          <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            
            {/* Barra de Adicionar */}
            <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', background: '#f9f9f9', padding: '15px', borderRadius: '8px' }}>
              <input 
                value={novoNome} 
                onChange={e => setNovoNome(e.target.value)} 
                placeholder="Nome do novo usuário..."
                style={{ flex: 1, padding: '12px', border: '1px solid #ddd', borderRadius: '6px', outline: 'none' }}
                onKeyPress={e => e.key === 'Enter' && adicionarNovo()}
              />
              <button 
                onClick={adicionarNovo}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#1890ff', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                <PlusCircle size={18} /> Cadastrar
              </button>
            </div>

            {/* Tabela de Dados */}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#888', borderBottom: '2px solid #f0f0f0', fontSize: '0.9rem' }}>
                  <th style={{ padding: '15px' }}>ID</th>
                  <th style={{ padding: '15px' }}>Nome</th>
                  <th style={{ padding: '15px' }}>Nível de Acesso</th>
                  <th style={{ padding: '15px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '15px', color: '#888' }}>#{u.id}</td>
                    <td style={{ padding: '15px', fontWeight: '500', fontSize: '1.1rem' }}>{u.nome}</td>
                    <td style={{ padding: '15px' }}>
                      <span style={{ background: '#e6f7ff', color: '#0050b3', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '500', border: '1px solid #91d5ff' }}>
                        {u.nivel}
                      </span>
                    </td>
                    <td style={{ padding: '15px' }}>
                      <span style={{ color: '#52c41a', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <CheckCircle size={16} /> Ativo
                      </span>
                    </td>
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

// --- COMPONENTES AUXILIARES (Para deixar o código principal mais limpo) ---

// Botão do Menu Lateral
function BotaoMenu({ icone, texto, ativo = false, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      style={{ 
        display: 'flex', alignItems: 'center', gap: '15px', 
        background: ativo ? '#1890ff' : 'transparent', 
        color: ativo ? 'white' : '#a6adb4', border: 'none', padding: '12px 15px', 
        borderRadius: '8px', cursor: 'pointer', width: '100%', textAlign: 'left',
        transition: 'all 0.2s', fontSize: '1rem', fontWeight: ativo ? 'bold' : 'normal'
      }}
    >
      {icone} {texto}
    </button>
  )
}

// Card de Estatística (Dashboard)
function CardStat({ titulo, valor, cor, icone }: any) {
  return (
    <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '20px' }}>
      <div style={{ background: `${cor}20`, padding: '15px', borderRadius: '50%', display: 'flex' }}>
        {icone}
      </div>
      <div>
        <h3 style={{ color: '#888', margin: '0 0 5px 0', fontSize: '0.95rem', fontWeight: 'normal' }}>{titulo}</h3>
        <p style={{ fontSize: '2.2rem', fontWeight: 'bold', margin: 0, color: '#333' }}>{valor}</p>
      </div>
    </div>
  )
}