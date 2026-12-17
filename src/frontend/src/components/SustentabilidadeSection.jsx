import { useEffect, useId, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { baixarCsvSustentabilidade, buscarSustentabilidade } from '../services/api.js'
import { dataLocal, FATOR_EMISSAO_SIN_KG_KWH, FONTE_FATOR_EMISSAO, periodoUltimosDias } from '../utils/sustentabilidade.js'
import { validarIntervaloDatas } from '../utils/validacao.js'
import './SustentabilidadeSection.css'

const PERSONALIZADO = 'personalizado'
const PERIODOS = [['7', 'Últimos 7 dias'], ['30', 'Últimos 30 dias'], ['90', 'Últimos 90 dias'], [PERSONALIZADO, 'Intervalo de datas']]
const DIAS_PADRAO = 30
const MAX_DIAS_RELATORIO = 366

// Número em pt-BR; indisponível vira "—", nunca 0 (RN12).
const numero = (v, casas = 0) => (v == null
  ? '—'
  : v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }))
const dataBr = (data) => `${data.slice(8, 10)}/${data.slice(5, 7)}/${data.slice(0, 4)}`
const diaMes = (data) => `${data.slice(8, 10)}/${data.slice(5, 7)}`

function Indicador({ rotulo, valor, unidade, detalhe }) {
  return (
    <div className="sust-indicador">
      <dt>{rotulo}</dt>
      <dd><span className="sust-valor">{valor}</span>{unidade && <span className="unidade">{unidade}</span>}</dd>
      <dd className="discreto">{detalhe}</dd>
    </div>
  )
}

// Barras por dia; leitura manual fica mais clara e dia sem leitura fica sem barra.
function GraficoDiario({ titulo, diario, chave, unidade, cor }) {
  const dados = diario.map((d) => ({ dia: diaMes(d.data), valor: d[chave], origem: d.origem }))
  return (
    <figure className="sust-grafico">
      <figcaption>{titulo} ({unidade})</figcaption>
      <div className="sust-grafico-area">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--borda)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="dia" stroke="var(--borda)" tick={{ fill: 'var(--discreto)', fontSize: '0.875rem' }} minTickGap={12} />
            <YAxis stroke="var(--borda)" tick={{ fill: 'var(--discreto)', fontSize: '0.875rem' }} width={60} tickFormatter={(v) => numero(v)} />
            <Tooltip
              cursor={{ fill: 'var(--neutro-claro)' }}
              contentStyle={{ background: 'var(--painel)', border: '1px solid var(--borda)', color: 'var(--texto)' }}
              formatter={(v, _nome, item) => [`${numero(v, 1)} ${unidade}`, item.payload.origem === 'manual' ? 'Leitura manual' : 'Sensor']}
            />
            <Bar dataKey="valor" radius={[3, 3, 0, 0]} isAnimationActive={false}>
              {dados.map((d) => <Cell key={d.dia} fill={cor} fillOpacity={d.origem === 'manual' ? 0.4 : 1} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}

function TabelaComparacao({ predios, predioAtualId, relatorios }) {
  const maior = (campo) => Math.max(...predios.map((p) => relatorios[p.id]?.[campo] ?? -Infinity))
  const maiorEui = maior('eui_kwh_m2_ano')
  const maiorWui = maior('wui_l_m2_ano')
  return (
    <div className="sust-tabela-rolagem">
      <table className="sust-tabela">
        <caption className="sr-only">Comparação de consumo e indicadores entre os prédios</caption>
        <thead>
          <tr>
            <th scope="col">Prédio</th><th scope="col">Área (m²)</th><th scope="col">Ocupantes</th>
            <th scope="col">Energia (kWh)</th><th scope="col">EUI (kWh/m²·ano)</th><th scope="col">kWh/pessoa·dia</th>
            <th scope="col">Água (m³)</th><th scope="col">WUI (L/m²·ano)</th><th scope="col">L/pessoa·dia</th>
            <th scope="col">CO2e (kg)</th><th scope="col">kg CO2e/m²·ano</th>
            <th scope="col">Cobertura</th><th scope="col">Automático</th>
          </tr>
        </thead>
        <tbody>
          {predios.map((p) => {
            const r = relatorios[p.id]
            const atual = p.id === predioAtualId
            return (
              <tr key={p.id} className={atual ? 'atual' : undefined} aria-current={atual ? 'true' : undefined}>
                <th scope="row">
                  {p.nome}
                  {r ? <span className="discreto">{r.fonte === 'api' ? ' (dados reais)' : ' (demonstrativo)'}</span> : null}
                </th>
                <td>{numero(r?.area_m2 ?? p.area_m2)}</td>
                <td>{numero(r?.ocupantes ?? p.ocupantes)}</td>
                <td>{numero(r?.energia_kwh)}</td>
                <td className={r?.eui_kwh_m2_ano != null && r.eui_kwh_m2_ano === maiorEui ? 'maior' : undefined}>{numero(r?.eui_kwh_m2_ano, 1)}</td>
                <td>{numero(r?.energia_kwh_pessoa_dia, 1)}</td>
                <td>{numero(r?.agua_l == null ? null : r.agua_l / 1000, 1)}</td>
                <td className={r?.wui_l_m2_ano != null && r.wui_l_m2_ano === maiorWui ? 'maior' : undefined}>{numero(r?.wui_l_m2_ano)}</td>
                <td>{numero(r?.agua_l_pessoa_dia)}</td>
                <td>{numero(r?.co2e_kg)}</td>
                <td>{numero(r?.co2e_kg_m2_ano, 1)}</td>
                <td>{r?.cobertura_pct == null ? '—' : `${numero(r.cobertura_pct)}%`}</td>
                <td>{r?.automatico_pct == null ? '—' : `${numero(r.automatico_pct)}%`}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// Relatório ESG/LEED do perfil analista_sustentabilidade (somente leitura): indicadores do prédio atual,
// consumo diário, comparação com os demais prédios do usuário e exportação em CSV.
export function SustentabilidadeSection({ predio, predios }) {
  const [opcao, setOpcao] = useState(String(DIAS_PADRAO))
  // Intervalo de datas aplicado ({ de, ate } em AAAA-MM-DD); até aplicar, vale o padrão de 30 dias.
  const [personalizado, setPersonalizado] = useState(null)
  const [deTexto, setDeTexto] = useState('')
  const [ateTexto, setAteTexto] = useState('')
  const [erroIntervalo, setErroIntervalo] = useState(null)
  const [relatorios, setRelatorios] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  const [exportando, setExportando] = useState(false)
  const [erroExportar, setErroExportar] = useState(null)
  const tituloId = useId()
  const periodoId = useId()
  const hoje = dataLocal(new Date())
  const { de, ate } = opcao === PERSONALIZADO && personalizado
    ? personalizado
    : periodoUltimosDias(opcao === PERSONALIZADO ? DIAS_PADRAO : Number(opcao))

  function aplicarIntervalo(evento) {
    evento.preventDefault()
    const fimDeHoje = new Date().setHours(23, 59, 59, 999)
    const validacao = validarIntervaloDatas(`${deTexto}T00:00`, `${ateTexto}T23:59`, {
      agoraMs: fimDeHoje, maxDias: MAX_DIAS_RELATORIO,
    })
    if (!validacao.ok) {
      setErroIntervalo(validacao.erro)
      return
    }
    setErroIntervalo(null)
    setPersonalizado({ de: deTexto, ate: ateTexto })
  }

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErro(null)
    Promise.all(predios.map((p) => buscarSustentabilidade(p.id, de, ate)))
      .then((lista) => { if (ativo) setRelatorios(Object.fromEntries(lista.map((r) => [r.propriedade_id, r]))) })
      .catch((e) => { if (ativo) setErro(e.message || 'Falha ao carregar o relatório.') })
      .finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [predios, de, ate, tentativa])

  async function exportar() {
    setExportando(true)
    setErroExportar(null)
    try {
      const csv = await baixarCsvSustentabilidade(predio.id, de, ate)
      // O BOM faz o Excel abrir os acentos em UTF-8.
      const url = URL.createObjectURL(new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `sustentabilidade-${predio.id}-${de}-a-${ate}.csv`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (e) {
      setErroExportar(e.message || 'Falha ao exportar o CSV.')
    } finally {
      setExportando(false)
    }
  }

  const atual = relatorios?.[predio.id]
  return (
    <section className="painel sust" aria-labelledby={tituloId} aria-busy={carregando}>
      <div className="sust-topo">
        <div>
          <h2 id={tituloId} className="titulo-secao">Sustentabilidade · {predio.nome}</h2>
          <p className="discreto">
            Relatório ESG/LEED de {dataBr(de)} a {dataBr(ate)} · área de referência {numero(atual?.area_m2 ?? predio.area_m2)} m²
            {' '}· {numero(atual?.ocupantes ?? predio.ocupantes)} ocupantes
            {atual && (atual.fonte === 'api'
              ? ' · origem: dados reais persistidos pela API'
              : ' · origem: dados demonstrativos simulados (prédio sem nó físico)')}
          </p>
          {atual?.consumo_parcial === true && (
            <p className="discreto" role="note">
              Cobertura parcial: há dias sem leitura válida no período; os totais refletem só os dias medidos (RN13).
            </p>
          )}
        </div>
        <div className="sust-acoes">
          <div className="campo" data-tour="sust-periodo">
            <label htmlFor={periodoId}>Período</label>
            <select id={periodoId} value={opcao} onChange={(e) => setOpcao(e.target.value)}>
              {PERIODOS.map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
            </select>
          </div>
          {opcao === PERSONALIZADO && (
            <form className="sust-intervalo" onSubmit={aplicarIntervalo} noValidate aria-label="Intervalo de datas">
              <label className="campo">
                <span>De</span>
                <input type="date" max={hoje} value={deTexto} onChange={(e) => setDeTexto(e.target.value)} />
              </label>
              <label className="campo">
                <span>Até</span>
                <input type="date" max={hoje} value={ateTexto} onChange={(e) => setAteTexto(e.target.value)} />
              </label>
              <button type="submit" className="botao secundario">Aplicar</button>
            </form>
          )}
          <button type="button" className="botao" data-tour="sust-exportar" onClick={exportar} disabled={exportando || !atual}>
            {exportando ? 'Exportando...' : 'Exportar CSV'}
          </button>
        </div>
      </div>

      {erroIntervalo && <p className="feedback erro" role="alert">{erroIntervalo}</p>}
      {erroExportar && <p className="feedback erro" role="alert">{erroExportar}</p>}
      {erro && (
        <div className="erro" role="alert">
          {erro}{' '}
          <button type="button" className="botao secundario" onClick={() => setTentativa((t) => t + 1)}>Tentar de novo</button>
        </div>
      )}
      {carregando && !atual && <p className="feedback carregando" role="status">Carregando o relatório...</p>}

      {atual && (
        <>
          <dl className="sust-indicadores" data-tour="sust-indicadores">
            <Indicador rotulo="Energia" valor={numero(atual.energia_kwh)} unidade="kWh" detalhe="Consumo no período" />
            <Indicador rotulo="Água" valor={numero(atual.agua_l == null ? null : atual.agua_l / 1000, 1)} unidade="m³" detalhe="Consumo no período" />
            <Indicador rotulo="Emissões" valor={numero(atual.co2e_kg)} unidade="kg CO2e" detalhe="Energia elétrica no período" />
            <Indicador rotulo="Cobertura" valor={numero(atual.cobertura_pct)} unidade="%" detalhe="Dias com leitura no período" />
          </dl>

          <details className="mais-detalhes" data-tour="sust-mais-indicadores">
            <summary>Ver mais indicadores (por área, por ocupante e de carbono)</summary>
            <dl className="sust-indicadores">
              <Indicador rotulo="EUI" valor={numero(atual.eui_kwh_m2_ano, 1)} unidade="kWh/m²·ano" detalhe="Energia por área, anualizada" />
              <Indicador rotulo="WUI" valor={numero(atual.wui_l_m2_ano)} unidade="L/m²·ano" detalhe="Água por área, anualizada" />
              <Indicador
                rotulo="Energia por ocupante"
                valor={numero(atual.energia_kwh_pessoa_dia, 1)}
                unidade="kWh/pessoa·dia"
                detalhe="Média nos dias com leitura"
              />
              <Indicador
                rotulo="Água por ocupante"
                valor={numero(atual.agua_l_pessoa_dia)}
                unidade="L/pessoa·dia"
                detalhe="Média nos dias com leitura"
              />
              <Indicador
                rotulo="Intensidade de carbono"
                valor={numero(atual.co2e_kg_m2_ano, 1)}
                unidade="kg CO2e/m²·ano"
                detalhe="Emissões por área, anualizadas"
              />
              <Indicador
                rotulo="Leitura automática"
                valor={numero(atual.automatico_pct)}
                unidade={atual.automatico_pct == null ? '' : '%'}
                detalhe={atual.automatico_pct == null
                  ? 'Sem leituras válidas no período'
                  : `Por sensor · ${numero(100 - atual.automatico_pct)}% manual`}
              />
            </dl>
            <p className="discreto">
              CO2e = energia (kWh) × {numero(FATOR_EMISSAO_SIN_KG_KWH, 4)} kg CO2e/kWh ({FONTE_FATOR_EMISSAO}).
              Estimativa de escopo 2 para acompanhamento interno, não é certificação ESG/LEED.
            </p>
          </details>

          <div className="sust-graficos" data-tour="sust-graficos">
            <GraficoDiario titulo="Energia por dia" diario={atual.diario} chave="energia_kwh" unidade="kWh" cor="var(--ok)" />
            <GraficoDiario titulo="Água por dia" diario={atual.diario} chave="agua_l" unidade="L" cor="var(--agua)" />
          </div>
          <p className="discreto">Barras esmaecidas: leitura manual. Dia sem barra: sem leitura, não conta como zero.</p>

          <details className="mais-detalhes" data-tour="sust-comparacao">
            <summary>Comparar com os outros prédios</summary>
            <TabelaComparacao predios={predios} predioAtualId={predio.id} relatorios={relatorios} />
            <p className="discreto">
              EUI, WUI e CO2e/m² anualizados pela área e pelos dias com leitura; médias por pessoa usam o número de
              ocupantes. Em destaque, o maior valor.
            </p>
          </details>
        </>
      )}
    </section>
  )
}
