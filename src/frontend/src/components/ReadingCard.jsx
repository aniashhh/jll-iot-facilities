import { descreverQualidade, formatarHorario, formatarValor, resumoSimples, valorExibivel } from '../utils/telemetria.js'
import { calcularRecipientes } from '../utils/recipientes.js'
import { Recipiente } from './Recipiente.jsx'

// Cartão de uma grandeza: frase simples para o coordenador, valor e detalhes técnicos para o técnico.
// Sem valor válido, mostra "—" e o motivo, nunca 0 (RN12).
export function ReadingCard({ grandeza, leitura, desatualizado, indice = 0 }) {
  const qualidade = descreverQualidade(leitura)
  const resumo = resumoSimples(leitura, grandeza)
  const severidade = valorExibivel(leitura) && grandeza.severidade ? grandeza.severidade(leitura.valor) : ''
  const classes = ['cartao', `q-${qualidade.classe}`, severidade && `s-${severidade}`, desatualizado && 'desatualizado']
  const valor = formatarValor(leitura, grandeza.casas)
  const recipiente = grandeza.recipiente
  const escala = recipiente && valorExibivel(leitura) ? calcularRecipientes(leitura.valor, recipiente.capacidade) : null

  return (
    <article className={classes.filter(Boolean).join(' ')} style={{ '--i': indice }}>
      <header>
        <h3>{grandeza.rotulo}</h3>
        <span className={`selo ${qualidade.classe}`}>{qualidade.texto}</span>
      </header>
      <p className="descricao">{grandeza.descricao}</p>
      <p className="valor">
        {/* A key troca a cada novo valor e reinicia o brilho, mostrando que o dado chegou agora. */}
        <span key={valor} className="valor-numero">{valor}</span>
        <span className="unidade">{grandeza.unidade}</span>
      </p>
      {escala && (
        <div className="recipiente-linha">
          <Recipiente forma={recipiente.forma} parcial={escala.parcial} />
          <p className="recipiente-texto">
            <strong>{escala.cheios}</strong> {escala.cheios === 1 ? recipiente.singular : recipiente.plural}
            <span className="recipiente-detalhe">
              {recipiente.detalhe} · {Math.round(escala.parcial * 100)}% {recipiente.proximo}
            </span>
          </p>
        </div>
      )}
      <p className={`resumo ${resumo.classe}`}>{resumo.texto}</p>
      <p className="meta">
        {leitura ? formatarHorario(leitura) : 'sem dados'}
        {leitura?.sensor_id && <> · {leitura.sensor_id}</>}
      </p>
      {desatualizado && <p className="aviso">Último valor conhecido — dado desatualizado</p>}
    </article>
  )
}
