import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { AlertasSection } from './components/AlertasSection.jsx'
import { BarraContexto } from './components/BarraContexto.jsx'
import { ChamadosSection } from './components/ChamadosSection.jsx'
import { ChatSection } from './components/ChatSection.jsx'
import { ComandosSection } from './components/ComandosSection.jsx'
import { Header } from './components/Header.jsx'
import { HeroSection } from './components/HeroSection.jsx'
import { HistoricoSection } from './components/HistoricoSection.jsx'
import { AvisosNotificacao, BotaoNotificacoes } from './components/Notificacoes.jsx'
import { Navegacao } from './components/Navegacao.jsx'
import { NodeStatus } from './components/NodeStatus.jsx'
import { PerfilSection } from './components/PerfilSection.jsx'
import { ReadingCard } from './components/ReadingCard.jsx'
import { SeletorPredio } from './components/SeletorPredio.jsx'
import { SustentabilidadeSection } from './components/SustentabilidadeSection.jsx'
import { TelaConfiguracao, TelaLogin } from './components/TelaLogin.jsx'
import { BotaoTutorial } from './components/Tutorial.jsx'
import { GRANDEZAS, GRUPOS, INTERVALOS_ATE_SEM_COMUNICACAO } from './config/grandezas.js'
import { SECOES, predioPorId, prediosDo } from './config/acesso.js'
import { useNotificacoes } from './hooks/useNotificacoes.js'
import { usePerfil } from './hooks/usePerfil.js'
import { usePreferencias } from './hooks/usePreferencias.js'
import { useTelemetria } from './hooks/useTelemetria.js'
import { FALTA_CONFIGURAR_API, USANDO_MOCK, aoExpirarSessao, encerrarSessao } from './services/api.js'
import { situacaoComunicacao } from './utils/telemetria.js'

// Manual (markdown, sanitização e 3D) só é baixado quando a aba é aberta.
const ManualSection = lazy(() => import('./components/ManualSection.jsx').then((m) => ({ default: m.ManualSection })))

// Relógio de 1 s para a idade dos dados mudar na tela mesmo sem nova resposta da API.
function useAgora() {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  return agora
}

function ultimaLeituraMs(leituras = []) {
  const tempos = leituras
    .filter((l) => l.ts_confiavel)
    .map((l) => Date.parse(l.timestamp))
    .filter(Number.isFinite)
  return tempos.length ? Math.max(...tempos) : 0
}

// Sessão = perfil logado + prédio atual. Gestores e analistas começam sem prédio (predioId null) e escolhem um;
// o técnico começa no primeiro prédio dele, mas vê os chamados de todos.
function sessaoInicial(usuario) {
  return { usuario, predioId: usuario.escolhePredio ? null : prediosDo(usuario)[0]?.id ?? null }
}

export default function App() {
  const { preferencias, alterar } = usePreferencias()
  const [sessao, setSessao] = useState(null)
  const [secao, setSecao] = useState('inicio')
  const [grandezaHistorico, setGrandezaHistorico] = useState('corrente')
  const [avisoLogin, setAvisoLogin] = useState(null)

  const usuario = sessao?.usuario ?? null
  const predioAtual = predioPorId(sessao?.predioId)
  const predios = useMemo(() => (usuario ? prediosDo(usuario) : []), [usuario])
  const { dados, erro, intervaloS } = useTelemetria(predioAtual?.deviceId)
  // Um único perfil alimenta a ilustração do Início e a edição na aba Prédio.
  const perfilDoPredio = usePerfil(predioAtual?.id)
  const agora = useAgora()
  // Clique na notificação (ou em "Ver" no aviso) abre a lista de alertas que o perfil enxerga.
  // Na escolha de prédio ainda não há aba para abrir, então o clique só traz a janela para a frente.
  const secaoDosAlertas = predioAtual ? ['chamados', 'alertas'].find((id) => usuario?.secoes.includes(id)) : null
  const abrirAlertas = useMemo(() => (secaoDosAlertas ? () => setSecao(secaoDosAlertas) : null), [secaoDosAlertas])
  const notificacoes = useNotificacoes({ usuario, aoAbrirAlerta: abrirAlertas })

  // Token recusado pelo backend (30 min sem uso, RNF16): volta ao login explicando o motivo.
  useEffect(() => aoExpirarSessao(() => {
    setSessao(null)
    setSecao('inicio')
    setAvisoLogin('Sua sessão expirou por inatividade. Entre novamente.')
  }), [])

  // A hero pode abrir o Histórico já na grandeza do sensor clicado.
  function navegar(secaoId, grandeza) {
    if (grandeza) setGrandezaHistorico(grandeza)
    setSecao(secaoId)
  }

  function entrar(perfil) {
    setAvisoLogin(null)
    setSessao(sessaoInicial(perfil))
    setSecao(perfil.inicio)
  }

  function sair() {
    encerrarSessao()
    setSessao(null)
    setSecao('inicio')
  }

  function trocarPredio(predioId) {
    setSessao((atual) => ({ ...atual, predioId }))
  }

  function escolherPredio(predioId) {
    trocarPredio(predioId)
    setSecao(usuario.inicio)
  }

  const ultimaMs = ultimaLeituraMs(dados?.leituras)
  const situacao = situacaoComunicacao({
    status: dados?.status, ultimaLeituraMs: ultimaMs, intervaloS,
    intervalosLimite: INTERVALOS_ATE_SEM_COMUNICACAO, agoraMs: agora,
  })
  const leituraPorGrandeza = Object.fromEntries((dados?.leituras ?? []).map((l) => [l.grandeza, l]))
  const opcoesHeader = { preferencias, alterarPreferencia: alterar }
  const botaoNotificacoes = (
    <BotaoNotificacoes
      ativo={notificacoes.ativo}
      permissao={notificacoes.modo}
      aoAtivar={notificacoes.ativar}
      aoDesativar={notificacoes.desativar}
    />
  )
  const avisosNotificacao = (
    <AvisosNotificacao avisos={notificacoes.avisos} aoFechar={notificacoes.fecharAviso} aoAbrir={abrirAlertas} />
  )
  const pularConteudo = <a className="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>

  if (!usuario) {
    return (
      <>
        {pularConteudo}
        <Header {...opcoesHeader} />
        <main id="conteudo" tabIndex={-1}>
          {FALTA_CONFIGURAR_API ? <TelaConfiguracao /> : <TelaLogin aoEntrar={entrar} aviso={avisoLogin} />}
        </main>
      </>
    )
  }

  if (!predioAtual) {
    return (
      <>
        {pularConteudo}
        <Header {...opcoesHeader} acoes={botaoNotificacoes} />
        {avisosNotificacao}
        <main id="conteudo" tabIndex={-1}>
          <SeletorPredio usuario={usuario} predios={predios} aoEscolher={escolherPredio} aoSair={sair} />
        </main>
      </>
    )
  }

  return (
    <>
      {pularConteudo}
      <Header {...opcoesHeader} acoes={botaoNotificacoes}>
        <Navegacao secoes={usuario.secoes} secaoAtiva={secao} aoNavegar={navegar} />
      </Header>
      {avisosNotificacao}
      <BarraContexto
        usuario={usuario}
        predios={predios}
        predioId={predioAtual.id}
        aoTrocarPredio={trocarPredio}
        aoSair={sair}
        usandoMock={USANDO_MOCK || Boolean(predioAtual.simulado)}
      >
        <BotaoTutorial secao={secao} rotulo={SECOES.find((s) => s.id === secao)?.rotulo} />
      </BarraContexto>
      <main id="conteudo" tabIndex={-1}>
        {erro && <p className="erro" role="alert">{erro}. Exibindo os últimos dados recebidos.</p>}
        {secao === 'inicio' && (
          <HeroSection
            dados={dados}
            situacao={situacao}
            leituraPorGrandeza={leituraPorGrandeza}
            aoNavegar={navegar}
            perfil={perfilDoPredio.perfil}
            deviceId={predioAtual.deviceId}
          />
        )}
        {!['inicio', 'predio', 'manual', 'chamados', 'sustentabilidade', 'chat'].includes(secao) && (
          <NodeStatus dados={dados} situacao={situacao} ultimaLeituraMs={ultimaMs} intervaloS={intervaloS} />
        )}
        {/* A key reinicia a animação de entrada e o estado das seções a cada troca de aba ou de prédio. */}
        <div key={`${predioAtual.id}|${secao}`} className="entrada">
          {secao === 'chamados' && <ChamadosSection predios={predios} usuario={usuario} />}
          {secao === 'chat' && <ChatSection usuario={usuario} predios={predios} />}
          {secao === 'sustentabilidade' && <SustentabilidadeSection predio={predioAtual} predios={predios} />}
          {secao === 'manual' && (
            <Suspense fallback={<p className="feedback carregando" role="status">Carregando o manual...</p>}>
              <ManualSection />
            </Suspense>
          )}
          {secao === 'predio' && (
            <PerfilSection
              perfil={perfilDoPredio.perfil}
              salvando={perfilDoPredio.salvando}
              erro={perfilDoPredio.erro}
              aoSalvar={perfilDoPredio.salvar}
              aoNavegar={navegar}
            />
          )}
          {secao === 'historico' && (
            <HistoricoSection key={grandezaHistorico} grandezaInicial={grandezaHistorico} deviceId={predioAtual.deviceId} />
          )}
          {secao === 'alertas' && <AlertasSection deviceId={predioAtual.deviceId} usuario={usuario} />}
          {secao === 'comandos' && <ComandosSection intervaloAtualS={intervaloS} deviceId={predioAtual.deviceId} situacao={situacao} />}
          {secao === 'tempo-real' && (
            <section aria-labelledby="titulo-leituras">
              <h2 id="titulo-leituras" className="titulo-secao">Leituras em tempo real</h2>
              <div className="grupos" data-tour="tempo-real-grupos">
                {GRUPOS.map((grupo, indiceGrupo) => (
                  <section key={grupo.id} aria-labelledby={`grupo-${grupo.id}`}>
                    <div className="grupo-titulo">
                      <h3 id={`grupo-${grupo.id}`}>{grupo.titulo}</h3>
                      <p>{grupo.descricao}</p>
                    </div>
                    <div className="grade entrada-cascata">
                      {GRANDEZAS.filter((g) => g.grupo === grupo.id).map((g, indice) => (
                        <ReadingCard
                          key={g.chave}
                          grandeza={g}
                          indice={indiceGrupo * 2 + indice}
                          leitura={leituraPorGrandeza[g.chave]}
                          desatualizado={situacao === 'offline' || situacao === 'sem_comunicacao'}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </>
  )
}
