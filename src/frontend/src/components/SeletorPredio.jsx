import { useId } from 'react'
import './Acesso.css'

// Após o login, gestores e analistas escolhem o prédio que vão acompanhar.
export function SeletorPredio({ usuario, predios, aoEscolher, aoSair }) {
  const tituloId = useId()
  return (
    <section className="acesso" aria-labelledby={tituloId}>
      <h1 id={tituloId}>Olá, {usuario.login}</h1>
      <p className="discreto">Escolha o prédio que você quer acompanhar. Você pode trocar depois, no topo da tela.</p>
      <ul className="predios">
        {predios.map((predio) => (
          <li key={predio.id}>
            <button type="button" className="predio-card" onClick={() => aoEscolher(predio.id)}>
              <span className="perfil-nome">{predio.nome}</span>
              <span className="discreto">Nó {predio.deviceId}</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="botao secundario" onClick={aoSair}>Sair</button>
    </section>
  )
}
