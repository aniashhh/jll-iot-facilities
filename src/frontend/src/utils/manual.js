// Leitura do manual de instruções (document/TemplateManual.md) para a aba Manual.
// Tudo é derivado do próprio arquivo: ao atualizar o manual, o painel acompanha sem mudar código.

// Seções internas do grupo, sem utilidade para o gestor de facilities.
const SECOES_OCULTAS = [/controle do documento/i]
// Seções que o próprio manual marca como ainda não escritas.
const MARCA_EM_ELABORACAO = /^\s*Se[cç][aã]o prevista para/im

export function slug(texto) {
  return texto
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/<[^>]+>|[*_`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const limparTitulo = (texto) => texto.replace(/[*_`]/g, '').replace(/^[\p{Extended_Pictographic}\s]+/u, '').trim()

// Divide o manual pelos títulos de nível 2 ("## 6. Como Descartar..."), guardando os subtítulos de nível 3 para o sumário.
export function dividirManual(markdown) {
  const linhas = markdown.replace(/\r\n/g, '\n').split('\n')
  const secoes = []
  let introducao = []
  let atual = null
  let emCodigo = false
  for (const linha of linhas) {
    if (linha.trimStart().startsWith('```')) emCodigo = !emCodigo
    const h2 = !emCodigo && /^## (?!#)(.+)$/.exec(linha)
    const h3 = !emCodigo && /^### (?!#)(.+)$/.exec(linha)
    if (h2) {
      const titulo = limparTitulo(h2[1])
      atual = { id: slug(titulo), titulo, subtitulos: [], linhas: [linha] }
      secoes.push(atual)
    } else if (atual) {
      if (h3) atual.subtitulos.push({ id: slug(limparTitulo(h3[1])), titulo: limparTitulo(h3[1]) })
      atual.linhas.push(linha)
    } else {
      introducao.push(linha)
    }
  }
  const titulo = limparTitulo(/^# (.+)$/m.exec(introducao.join('\n'))?.[1] ?? 'Manual de instruções')
  introducao = introducao.filter((l) => !/^# /.test(l))
  return {
    titulo,
    introducao: introducao.join('\n').trim(),
    secoes: secoes
      .filter((s) => !SECOES_OCULTAS.some((r) => r.test(s.titulo)))
      .map(({ linhas: corpo, ...s }) => {
        const markdownSecao = corpo.join('\n').trim()
        return { ...s, markdown: markdownSecao, emElaboracao: MARCA_EM_ELABORACAO.test(markdownSecao) }
      }),
  }
}

export const normalizarBusca = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Seções que contêm o termo (sem diferenciar acentos e maiúsculas), com o número de ocorrências.
export function buscarNoManual(secoes, termo) {
  const alvo = normalizarBusca(termo.trim())
  if (alvo.length < 2) return secoes.map((s) => ({ ...s, ocorrencias: 0 }))
  return secoes
    .map((s) => ({ ...s, ocorrencias: normalizarBusca(s.markdown).split(alvo).length - 1 }))
    .filter((s) => s.ocorrencias > 0)
}

// Lê a tabela markdown que vem logo depois do título indicado (ex.: "Tabela 6.2").
// Devolve uma linha por objeto, com as colunas pelo texto do cabeçalho, sem a marcação de negrito.
export function extrairTabela(markdown, tituloTabela) {
  const linhas = markdown.replace(/\r\n/g, '\n').split('\n')
  // Só a linha de título ("**Tabela 6.2 — ...**"): menções no texto ou no histórico de revisões não contam.
  const titulo = new RegExp(`^\\s*\\**\\s*${tituloTabela.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d.])`)
  const inicio = linhas.findIndex((l) => titulo.test(l))
  if (inicio < 0) return []
  const tabela = []
  for (let i = inicio + 1; i < linhas.length; i += 1) {
    const linha = linhas[i].trim()
    if (linha.startsWith('|')) tabela.push(linha)
    else if (tabela.length) break
  }
  const celulas = (l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.replace(/\*\*/g, '').trim())
  if (tabela.length < 3) return []
  const cabecalho = celulas(tabela[0])
  return tabela.slice(2).map((l) => Object.fromEntries(celulas(l).map((c, i) => [cabecalho[i], c])))
}

const semMarcacao = (texto) => (texto ? texto.replace(/<sup>.*?<\/sup>/g, '').replace(/[*`]/g, '').trim() : null)

// Função (Tabela 1.1) e descarte (Tabela 6.2) de cada peça do visualizador 3D, lidos do próprio manual.
// As duas tabelas têm uma linha por componente, encontrada pelo mesmo trecho do nome (buscaTabela).
export function detalhesDosComponentes(markdown, componentes) {
  const lista = extrairTabela(markdown, 'Tabela 1.1')
  const descarte = extrairTabela(markdown, 'Tabela 6.2')
  return Object.fromEntries(componentes.map((c) => {
    const linha = lista.find((l) => (l['Componente / recurso'] ?? '').includes(c.buscaTabela))
    const linhaDescarte = descarte.find((l) => (l['Componente (qtd.)'] ?? '').includes(c.buscaTabela))
    return [c.id, {
      descricao: semMarcacao(linha?.['Componente / recurso']),
      funcao: semMarcacao(linha?.['Função na solução']),
      grupo: c.grupoDescarte,
      material: semMarcacao(linhaDescarte?.['Materiais utilizados']),
      descarte: semMarcacao(linhaDescarte?.['Método de descarte']),
    }]
  }))
}

// Troca os caminhos relativos das imagens do manual (../assets/manual/x.jpg) pelas URLs geradas pelo Vite.
export function trocarImagens(html, urlsPorNome) {
  return html.replace(/(<img\b[^>]*?\bsrc=")([^"]+)(")/gi, (todo, antes, src, depois) => {
    const nome = src.split('/').pop()
    return urlsPorNome[nome] ? `${antes}${urlsPorNome[nome]}${depois}` : todo
  })
}
