// Desenho do recipiente (galão de água ou bateria) com o nível do consumo. Decorativo: o número já está no cartão.
export function Recipiente({ forma, parcial }) {
  const altura = Math.round(parcial * 38)
  const bateria = forma === 'bateria'
  return (
    <svg className={`recipiente-desenho ${forma}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {bateria
        ? <rect x="26" y="4" width="12" height="6" rx="2" className="recipiente-casca" />
        : <rect x="24" y="1" width="16" height="9" rx="3" className="recipiente-casca" />}
      <rect x="8" y="10" width="48" height="46" rx={bateria ? 6 : 12} className="recipiente-casca" />
      <rect x="12" y={52 - altura} width="40" height={altura} rx="3" className="recipiente-liquido" />
    </svg>
  )
}
