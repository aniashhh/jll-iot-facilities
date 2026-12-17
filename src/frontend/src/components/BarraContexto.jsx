import { useId } from 'react'

// Faixa com o prédio atual (troca a qualquer momento), o usuário logado e a saída.
// children: o botão de tutorial da aba atual, sempre visível sem ocupar espaço do conteúdo.
export function BarraContexto({ usuario, predios, predioId, aoTrocarPredio, aoSair, usandoMock, children }) {
  const selectId = useId()
  return (
    <div className="barra-contexto">
      <div className="barra-predio">
        <label htmlFor={selectId}>Prédio</label>
        <select id={selectId} value={predioId} onChange={(e) => aoTrocarPredio(e.target.value)}>
          {predios.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
        </select>
        {usandoMock && <span className="etiqueta">dados simulados</span>}
      </div>
      <div className="barra-usuario">
        {children}
        <span className="discreto">{usuario.login} · {usuario.cargo}</span>
        <button type="button" className="botao secundario" onClick={aoSair}>Sair</button>
      </div>
    </div>
  )
}
