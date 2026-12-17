const SITUACOES = {
  online: { texto: 'Online', classe: 'ok', detalhe: 'Recebendo dados recentes' },
  offline: { texto: 'Offline', classe: 'critico', detalhe: 'Nó desconectado do broker (Last Will)' },
  sem_comunicacao: { texto: 'Sem comunicação', classe: 'atencao', detalhe: 'Nenhuma leitura nos últimos 3 intervalos (RN11)' },
  aguardando: { texto: 'Aguardando', classe: 'neutro', detalhe: 'Nenhuma leitura recebida ainda' },
}

// Card de conectividade do nó (RF014).
export function NodeStatus({ dados, situacao, ultimaLeituraMs, intervaloS }) {
  const info = SITUACOES[situacao]
  return (
    <section className="painel no" aria-live="polite" data-tour="status-no">
      <div className="no-principal">
        <span className={`pilula ${info.classe} ao-vivo`}>{info.texto}</span>
        <div>
          <h2>{dados?.device_id ?? '—'}</h2>
          <p className="discreto">{info.detalhe}</p>
        </div>
      </div>
      <dl className="no-detalhes">
        <div><dt>Propriedade</dt><dd>{dados?.propriedade ?? '—'}</dd></div>
        <div><dt>Última leitura</dt><dd>{ultimaLeituraMs ? new Date(ultimaLeituraMs).toLocaleString('pt-BR') : '—'}</dd></div>
        <div><dt>Intervalo de publicação</dt><dd>{intervaloS} s</dd></div>
      </dl>
    </section>
  )
}
