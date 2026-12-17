# Documentação IoTDoc - Módulo 4 - Inteli

## Grupo 05 - Plataforma IoT para Gestão de Facilities (parceiro: JLL)

#### Integrantes do grupo

- [André Fischer de Carvalho](https://www.linkedin.com/in/andr%C3%A9-fischer-de-carvalho-5588443b0/)
- [Arthur Souza Ventura](https://www.linkedin.com/in/arthur1110/)
- [Enzo Santos Bezerra](https://www.linkedin.com/in/enzo-santos-bezerra-1904403bb/)
- [Guilherme Beltrame Munhoz](https://www.linkedin.com/in/guilherme-beltrame-18b1b429b/)
- [Lucas Vinicius Cerdeira da Cunha](https://www.linkedin.com/in/lucasvcerdeira/)
- [Matheus Sedlacek Moana Martiniuk](https://www.linkedin.com/in/matheus-martiniuk-879298401/)
- [Pedro Lucas Lopes Cavalcante Melo](https://www.linkedin.com/in/pedro-lucas-melo10/)

<img src="../assets/inteli.png" alt="Logotipo do Inteli - Instituto de Tecnologia e Liderança">

## Sumário

[1. Introdução](#c1)

[2. Metodologia](#c2)

[3. Desenvolvimento e Resultados](#c3)

[4. Conclusões e Recomendações](#c4)

[5. Referências](#c5)

[6. Anexos](#c6)

<br>


# <a name="c1"></a>1. Introdução (sprint 1)

A JLL (Jones Lang LaSalle) é uma empresa global de serviços profissionais especializada no setor imobiliário e na gestão de investimentos. Com mais de 200 anos de história, a empresa integra a lista Fortune 200 e reúne mais de 112 mil colaboradores em mais de 80 países. Atua na América Latina desde 1992 e está presente no Brasil há cerca de 30 anos.

A empresa atende ocupantes, investidores e proprietários em todo o ciclo de vida do imóvel, com serviços de locação, projetos e obras, consultoria e gestão de imóveis e facilities, que é sua principal fonte de receita. É uma das líderes globais do setor.

Nos edifícios que a JLL administra, o acompanhamento dos equipamentos e do consumo de água e energia ainda é, em grande parte, manual e descentralizado. Isso dificulta comparar o desempenho entre edifícios e acompanhar metas de sustentabilidade. Além disso, a manutenção de equipamentos críticos segue calendários fixos que não refletem o uso real, o que gera manutenções desnecessárias, falhas inesperadas e custos evitáveis.

## 1.1 Objetivos

### Objetivo geral

&ensp;A JLL busca integrar a gestão de manutenção, consumo de água e energia e sustentabilidade dos edifícios que administra, hoje feitas de forma manual e fragmentada. O objetivo é reduzir custos operacionais, aumentar a eficiência e apoiar as metas de sustentabilidade da empresa e de seus clientes.

### Objetivos específicos

&ensp;A JLL quer reduzir custos com manutenções corretivas e falhas inesperadas em equipamentos críticos. Para isso, pretende antecipar problemas e agir conforme a condição real de cada ativo, em vez de seguir planos fixos de manutenção. Também quer ampliar a visibilidade sobre ativos e consumo, para que equipes, gestores e clientes decidam com mais rapidez, e comparar o desempenho entre edifícios, regiões e portfólios para identificar desperdícios.

&ensp;Em sustentabilidade, a empresa quer alinhar o desempenho dos edifícios a critérios ESG e LEED e ter mais controle sobre as contas de água e energia, identificando tarifas abusivas e erros em faturas. Do ponto de vista estratégico, busca reduzir a dependência de plataformas de terceiros, se diferenciar no mercado e construir uma base escalável, expandida gradualmente a outros ativos e portfólios.

## 1.2 Proposta da solução

&ensp;A JLL administra edifícios corporativos em que a manutenção dos equipamentos críticos e o controle do consumo de água e energia ainda são feitos, na maioria dos casos, de forma manual e em fontes separadas<sup>[1](#ref1)</sup>. Para responder a esse problema, o grupo propõe uma **plataforma IoT** (Internet das Coisas) que reúne em um só lugar o estado dos equipamentos e o consumo de água e energia de cada edifício. Nesta etapa, ela será um protótipo funcional, que demonstra a ideia em ativos de referência.

&ensp;A solução tem três partes. **Dispositivos com sensores** são instalados junto aos ativos, como os equipamentos de climatização, e nos pontos de medição de água e de energia. Eles medem grandezas como temperatura, vibração, corrente elétrica e consumo, e comparam cada leitura com limites definidos para o ativo. Os dados são **enviados automaticamente pela internet** e guardados com data e hora. Um **dashboard** web, que pode ser aberto no computador ou no celular, mostra o estado atual dos ativos, o histórico, o consumo consolidado e a comparação entre propriedades, e permite exportar os dados em arquivo CSV.

&ensp;O principal resultado é o **alerta**. Quando uma leitura passa do limite, a plataforma avisa que há um problema, em qual ativo e em qual setor ou propriedade, tanto no próprio dispositivo quanto no dashboard. O alerta descreve a situação atual e não faz previsão de falhas. Ele atende às personas do projeto (seção 3.2.1): quem atua em campo vê os alertas e sabe onde agir, e quem gerencia acompanha o consolidado e o histórico.

&ensp;Dessa forma, a proposta responde aos objetivos da JLL descritos na seção 1.1. Para **reduzir custos operacionais**, a manutenção deixa de seguir apenas um calendário fixo e passa a considerar a condição real do equipamento, o que evita intervenções desnecessárias e falhas percebidas tarde. Para aumentar a **eficiência**, o alerta mostra onde está o problema, sem inspeção geral. Para ganhar **visibilidade**, dados coletados automaticamente substituem planilhas e controles manuais. Para apoiar a **sustentabilidade**, o consumo passa a ser medido de forma contínua e comparável entre propriedades, o que revela desperdícios e vazamentos. Assim, manutenção, consumo e sustentabilidade passam a ser tratados juntos, como pede o objetivo geral.

&ensp;Por ser um piloto, a solução usa dispositivos de referência e não inclui a compra de equipamentos em escala<sup>[1](#ref1)</sup>. A previsão de falhas e o envio do alerta ao celular ficam como evolução, mediante validação com a parceira.

## 1.3 Justificativa

&ensp;O potencial da proposta está na escala. A JLL já aplica IoT para antecipar falhas, mas em poucos projetos diante de sua capacidade de expansão, e na maioria dos clientes os dados de consumo ainda são levantados manualmente<sup>[1](#ref1)</sup>. Por ser modular, a plataforma serve tanto a clientes sem tecnologia de monitoramento quanto aos que já investiram nela, e pode crescer gradualmente para outros ativos e edifícios.

&ensp;Além dos ganhos operacionais descritos na seção 1.2, a solução atende a dois benefícios esperados pela parceira: reduzir a dependência de plataformas de terceiros e fortalecer sua proposta de valor em facilities e sustentabilidade<sup>[1](#ref1)</sup>. Diferentemente das plataformas proprietárias de fabricantes (seção 3.1.1), ela pode servir de base para uma solução própria da JLL.

&ensp;A solução também se diferencia em dois pontos. Cada perfil recebe o que precisa: o técnico, uma interface móvel focada em alertas, sem gráficos; o gestor, a visão consolidada e as comparações. Além disso, os dados são confiáveis para comparar edifícios: falhas de leitura nunca viram consumo zero, e totais com lacunas são sinalizados como parciais, o que evita conclusões erradas em comparações e relatórios de sustentabilidade.

# <a name="c2"></a>2. Metodologia (sprint 3)

&ensp;O desenvolvimento da solução segue o **Modelo de Referência para Processamento Distribuído Aberto** (RM-ODP, do inglês *Reference Model of Open Distributed Processing*), padronizado em conjunto pela ISO/IEC, na série ISO/IEC 10746, e pela ITU-T, nas Recomendações X.901 a X.904 da série X.900<sup>[2](#ref2),[3](#ref3),[4](#ref4)</sup>. O RM-ODP é um arcabouço para especificar sistemas distribuídos, isto é, sistemas cujos componentes ficam em locais diferentes e cooperam trocando mensagens por uma rede. É o caso de uma solução IoT, que reúne dispositivos em campo, um intermediário de mensagens e uma plataforma acessada pelos usuários.

&ensp;A ideia central do modelo é que um sistema distribuído é complexo demais para caber em uma única descrição. Por isso, o RM-ODP divide a especificação em cinco **pontos de vista** (*viewpoints*): **empresa**, **informação**, **computação**, **engenharia** e **tecnologia**<sup>[3](#ref3)</sup>. Cada ponto de vista observa o mesmo sistema a partir de um conjunto próprio de preocupações e tem vocabulário próprio, e a especificação completa é a soma dos cinco<sup>[5](#ref5),[6](#ref6)</sup>. Os pontos de vista não são fases em cascata: podem ser elaborados em paralelo e refinados a cada ciclo, desde que se mantenham a **correspondência** e a **consistência** entre eles, ou seja, que um elemento descrito em um ponto de vista possa ser localizado nos demais sem contradição<sup>[3](#ref3),[5](#ref5)</sup>. As subseções a seguir enunciam cada etapa, a pergunta que ela responde e os métodos associados a ela.

## 2.1 Ponto de vista da empresa

&ensp;Trata do **propósito**, do **escopo** e das **políticas** do sistema dentro da organização que o utiliza<sup>[3](#ref3)</sup>. O RM-ODP descreve essa organização como uma **comunidade** de objetos que desempenham **papéis** para atingir um **objetivo** comum, e as políticas que regem esses papéis são expressas como **obrigações**, **permissões** e **proibições**<sup>[5](#ref5)</sup>. A pergunta que orienta a etapa é: *por que o sistema existe, para quem e sob quais regras?* Os métodos adotados neste ponto de vista são:

- **Análise do contexto da indústria e das Cinco Forças de Porter**, que avalia a rivalidade entre concorrentes, o poder de barganha de fornecedores e de compradores e as ameaças de novos entrantes e de produtos substitutos<sup>[7](#ref7)</sup>;
- **Análise SWOT**, que cruza as forças e as fraquezas internas da organização com as oportunidades e as ameaças do ambiente externo<sup>[8](#ref8)</sup>;
- **Canvas de Proposta de Valor**, que verifica o encaixe entre o perfil do cliente (tarefas, dores e ganhos) e o mapa de valor da solução<sup>[9](#ref9)</sup>;
- **Matriz de riscos**, que classifica ameaças e oportunidades do projeto pela probabilidade e pelo impacto<sup>[10](#ref10)</sup>;
- **Política de privacidade**, que estabelece as regras de tratamento de dados pessoais de acordo com a LGPD<sup>[11](#ref11)</sup>;
- **Personas, jornada do usuário e storyboard**, que representam os papéis da comunidade, seus objetivos e suas interações com o sistema ao longo do tempo<sup>[12](#ref12),[13](#ref13),[14](#ref14),[15](#ref15),[16](#ref16)</sup>.

## 2.2 Ponto de vista da informação

&ensp;Trata da **semântica da informação** e do processamento: quais informações o sistema guarda e manipula, o que elas significam e de que maneira podem mudar<sup>[3](#ref3)</sup>. O RM-ODP descreve a informação por três tipos de esquema: o **invariante**, com as restrições que valem em qualquer momento; o **estático**, com o estado da informação em um instante determinado; e o **dinâmico**, com as mudanças de estado permitidas e os eventos que as provocam<sup>[3](#ref3),[5](#ref5)</sup>. A pergunta que orienta a etapa é: *que informação o sistema trata e com que regras ela é criada, validada e transformada?* Os métodos adotados são:

- **Especificação de requisitos funcionais**, que descreve, de forma verificável, as funções que o sistema deve oferecer e os dados que cada uma consome e produz<sup>[17](#ref17)</sup>;
- **Especificação de regras de negócio**, que formaliza como condições testáveis as políticas do ponto de vista da empresa e as restrições invariantes da informação, como faixas de validade, unidades e critérios de classificação<sup>[17](#ref17)</sup>;
- **Definição da estrutura das mensagens trocadas**, que estabelece os campos de cada mensagem e as relações entre as entidades de informação, compondo o esquema estático e as restrições do esquema invariante<sup>[3](#ref3)</sup>.

## 2.3 Ponto de vista da computação

&ensp;Decompõe o sistema em **objetos computacionais**, isto é, blocos funcionais que encapsulam dados e comportamento e interagem apenas por meio de **interfaces**, sem considerar ainda em que equipamento cada bloco será executado nem como a comunicação acontece fisicamente<sup>[3](#ref3)</sup>. O RM-ODP distingue três tipos de interface: de **operação** (requisição e resposta), de **sinal** (eventos pontuais) e de **fluxo** (dados contínuos), e chama de **ligação** (*binding*) a associação que permite a dois ou mais objetos interagirem<sup>[5](#ref5)</sup>. A pergunta que orienta a etapa é: *quais blocos compõem o sistema, o que cada um faz e como eles conversam?* Os métodos adotados são:

- **Diagrama de arquitetura em blocos**, com a função de cada bloco e as interações entre eles, que materializa a decomposição em objetos computacionais e as ligações entre suas interfaces<sup>[5](#ref5)</sup>;
- **Especificação das interfaces e das mensagens** entre blocos, incluindo os padrões de interação adotados, como a publicação e assinatura (*publish/subscribe*) do protocolo MQTT<sup>[18](#ref18)</sup>;
- **Justificativa arquitetural**, que relaciona cada bloco aos requisitos funcionais e não funcionais que ele ajuda a cumprir.

## 2.4 Ponto de vista da engenharia

&ensp;Descreve os **mecanismos que tornam a distribuição possível**: como os objetos computacionais são agrupados em **nós** (equipamentos com processamento próprio), como os nós se comunicam por **canais** e que funções de apoio sustentam a operação<sup>[3](#ref3)</sup>. Um canal reúne os elementos que transportam uma interação, como os *stubs*, os *binders* e os objetos de protocolo<sup>[6](#ref6)</sup>. Neste ponto de vista são tratadas as **transparências de distribuição**, que escondem da aplicação e do usuário as dificuldades da rede, como as transparências de acesso, de localização, de falha, de persistência e de replicação<sup>[3](#ref3),[5](#ref5)</sup>. A pergunta que orienta a etapa é: *como o sistema é distribuído fisicamente e como ele se comporta diante de falhas?* Os métodos adotados são:

- **Descrição dos nós e das ligações entre eles**, com o meio físico de cada ligação (com fio ou sem fio) e o protocolo usado em cada uma;
- **Definição dos mecanismos de tolerância a falhas**, que estabelece como o sistema detecta falhas de comunicação ou de componentes e se recupera delas, apoiando a transparência de falha.

## 2.5 Ponto de vista da tecnologia

&ensp;Define as **tecnologias concretas** escolhidas para implementar o sistema (componentes de hardware, software, protocolos e serviços) e as informações necessárias para os **testes de conformidade**, feitos em **pontos de conformidade**, que são os locais da implementação em que se observa e se testa se o comportamento corresponde ao especificado nos demais pontos de vista<sup>[3](#ref3)</sup>. A pergunta que orienta a etapa é: *com quais tecnologias o sistema é construído e como se comprova que ele funciona?* Os métodos adotados são:

- **Lista de materiais (BOM)**, que identifica, quantifica e custeia cada componente<sup>[19](#ref19),[20](#ref20)</sup>, com base nas folhas de dados (*datasheets*) dos fabricantes;
- **Prototipagem incremental**, que constrói versões parciais e executáveis do sistema para validar o circuito e o firmware antes da integração com a plataforma, reduzindo o risco de erros de especificação<sup>[17](#ref17)</sup>;
- **Casos de teste funcionais e não funcionais**, que definem, para cada requisito, as condições de entrada, a ação e o resultado esperado verificável, executados nos pontos de conformidade e registrados com evidências<sup>[17](#ref17)</sup>.

## 2.6 Qualidade e rastreabilidade entre os pontos de vista

&ensp;Duas práticas atravessam os cinco pontos de vista e sustentam a consistência exigida pelo RM-ODP. A primeira é a especificação de **requisitos não funcionais**, que fixam o nível de qualidade esperado (desempenho, confiabilidade, segurança, entre outros) e são organizados segundo o modelo de qualidade de produto da ISO/IEC 25010<sup>[21](#ref21)</sup>. A segunda é a **matriz de rastreabilidade de requisitos**, que relaciona cada requisito às regras que o governam, aos testes que o verificam e às evidências obtidas, permitindo avaliar o impacto de uma mudança em qualquer ponto de vista<sup>[17](#ref17)</sup>.

&ensp;Como os pontos de vista podem ser refinados de forma incremental, desde que a correspondência entre eles seja preservada<sup>[3](#ref3)</sup>, a especificação admite revisões sucessivas a cada ciclo de desenvolvimento. Para orientar a leitura, a Seção 3 deste documento está organizada segundo esses pontos de vista: o ponto de vista da empresa corresponde às Seções 3.1 e 3.2; o da informação, às Seções 3.3.1 e 3.3.2; as práticas transversais de qualidade e rastreabilidade, às Seções 3.3.3 e 3.3.4; os da computação e da engenharia, à arquitetura da solução (Seções 3.3.5 e 3.3.7); e o da tecnologia, à arquitetura do protótipo (Seção 3.3.6) e aos resultados dos protótipos e testes (Seção 3.4).

# <a name="c3"></a>3. Desenvolvimento e Resultados 

## 3.1. Domínio de Fundamentos de Negócio

### 3.1.1. Contexto da Indústria 

&ensp;A JLL atua no setor de serviços imobiliários e gestão de facilities. Seus principais concorrentes são a **CBRE**, líder mundial em serviços imobiliários comerciais e forte em gestão integrada de facilities; a **Cushman & Wakefield**, com serviços de gestão predial e administração de portfólios; e a **ISS**, especializada em serviços integrados como manutenção, limpeza e segurança. Também competem a **Sodexo**, o **GPS Group**, forte no Brasil, e fabricantes como **Siemens**, **Honeywell** e **Schneider Electric**, que oferecem plataformas próprias de gestão de edifícios.

&ensp;O modelo de negócio do setor se baseia em contratos de médio e longo prazo com clientes corporativos, remunerados por taxas de gestão, por área administrada ou por *outsourcing* integrado, em que um único fornecedor assume várias frentes da operação. Esses contratos incluem cada vez mais metas de desempenho (SLAs e KPIs) ligadas a redução de custos e eficiência energética. A consultoria em eficiência e sustentabilidade complementa a receita, e a tecnologia se torna um diferencial competitivo e de retenção.

&ensp;Entre as principais tendências estão os *smart buildings*, com monitoramento contínuo e manutenção preditiva baseada em dados, e a pressão por metas ESG e certificações como LEED, que exige medições confiáveis de energia, água e emissões. Também crescem o uso de inteligência artificial para otimizar operações, a reavaliação dos espaços com o trabalho híbrido e o desenvolvimento de plataformas próprias pelas grandes prestadoras.

#### Análise das 5 Forças de Porter

&ensp;A Imagem 1 sintetiza a análise das Cinco Forças de Porter<sup>[7](#ref7)</sup> para o setor de serviços imobiliários e de facilities, e os parágrafos seguintes explicam a intensidade de cada força.

<div align="center">

**Imagem 1 - Análise das 5 Forças de Porter**

<img src="../assets/5forcas.png" alt="Análise das 5 Forças de Porter" width="100%">

<sup>Fonte: Elaborado pelos autores (2026)</sup>

</div>

&ensp;A **rivalidade competitiva** é alta: poucos grandes players globais disputam contratos corporativos de grande porte e se diferenciam por escala, qualidade e tecnologia.

&ensp;O **poder dos fornecedores** é moderado: há muitos fornecedores de mão de obra e materiais, mas fabricantes de equipamentos críticos e plataformas prediais detêm sistemas proprietários.

&ensp;A **ameaça de novos entrantes** é de moderada a baixa: escala e reputação são barreiras fortes, mas proptechs podem entrar pela camada digital da gestão predial.

&ensp;A **ameaça de substitutos** é moderada: os clientes podem manter equipes internas de facilities ou contratar plataformas de automação predial diretamente.

&ensp;O **poder dos compradores** é alto: grandes corporações negociam contratos de alto valor, comparam propostas com facilidade e exigem resultados mensuráveis.

### 3.1.2. Análise SWOT (sprint 1)	

A análise SWOT (*Strengths, Weaknesses, Opportunities, Threats*) reúne os fatores que influenciam a posição competitiva da JLL (Jones Lang LaSalle), parceira deste projeto. Forças e fraquezas tratam de aspectos internos da empresa; oportunidades e ameaças, de aspectos externos do mercado global de serviços imobiliários comerciais. O levantamento usa informações públicas disponíveis até outubro de 2026, com resultados financeiros até o 2º trimestre de 2026. A Imagem 2 apresenta a matriz no formato de quadrante.

<div align="center">

**Imagem 2 - Análise SWOT da JLL**

<img src="../assets/Análise-SWOT.png" width="100%" alt="Matriz SWOT da JLL com seis forças, seis fraquezas, seis oportunidades e seis ameaças">

<sup>Fonte: Elaborado pelos autores (2026)</sup>

</div>

**Forças (aspectos internos positivos)**

- **Escala e marca globais:** a JLL tem receita anual de US$ 26,1 bilhões, operações em mais de 80 países e mais de 112 mil funcionários<sup>[22](#ref22)</sup>, além de aparecer pelo 10º ano seguido na lista de empresas mais admiradas do mundo da revista *Fortune*<sup>[23](#ref23)</sup>.
- **Base de receita resiliente:** os serviços recorrentes de gestão de imóveis cresceram 8% no 2º trimestre de 2026, puxados pela gestão de ambientes de trabalho (*workplace management*)<sup>[22](#ref22)</sup>. Essa base amortece a volatilidade das linhas transacionais.
- **Execução financeira forte:** no 2º trimestre de 2026, o lucro por ação (LPA) ajustado subiu 59% e o EBITDA ajustado cresceu 32%, para US$ 386,3 milhões. Com isso, a empresa elevou a meta de LPA ajustado de 2026 para US$ 24,60–25,90, alta de 34% no ponto médio<sup>[22](#ref22),[24](#ref24)</sup>.
- **Dados e inteligência artificial proprietários:** a JLL desenvolveu o JLL Falcon, plataforma de IA criada para o setor imobiliário<sup>[25](#ref25)</sup>. Segundo a empresa, a área de mercado de capitais ampliou a receita em dois anos sem contratar novos corretores, apoiada na plataforma, e a unidade de software passou a dar lucro antes da meta prevista para 2027<sup>[26](#ref26)</sup>.
- **Caixa robusto:** em 2025, a geração de caixa operacional foi recorde, de US$ 1,2 bilhão, com fluxo de caixa livre perto de US$ 1,0 bilhão<sup>[27](#ref27)</sup>, o que sustenta um programa de recompra de ações de US$ 3 bilhões<sup>[28](#ref28)</sup>.
- **Grande portfólio de edifícios administrados:** a gestão de *facilities* em larga escala dá à JLL ativos e dados de operação suficientes para aplicar soluções de monitoramento, como a plataforma IoT proposta neste projeto.

**Fraquezas (aspectos internos negativos)**

- **Dependência de ciclos transacionais:** as receitas de assessoria, ligadas sobretudo a locação e mercado de capitais, cresceram 21% no 2º trimestre de 2026, contra 8% das receitas recorrentes<sup>[22](#ref22)</sup>. Essas linhas reagem fortemente aos juros: no ciclo de aperto monetário anterior, o LPA do 2º trimestre de 2023 caiu para US$ 0,50, ante US$ 4,48 um ano antes<sup>[29](#ref29)</sup>.
- **Margens estreitas:** o EBITDA ajustado do 2º trimestre de 2026 equivale a cerca de 5,6% da receita (cálculo dos autores)<sup>[22](#ref22)</sup>, em parte porque o faturamento inclui custos repassados aos clientes em contratos de gestão.
- **Menor escala que a líder do setor:** a CBRE faturou US$ 11,2 bilhões no mesmo trimestre, alta de 16%, contra US$ 6,9 bilhões da JLL<sup>[22](#ref22),[30](#ref30)</sup>.
- **Gestora de investimentos sem crescimento:** a LaSalle, braço de gestão de investimentos da JLL, administrava US$ 86,8 bilhões no 1º trimestre de 2026<sup>[31](#ref31)</sup>, abaixo dos US$ 88,5 bilhões do 2º trimestre de 2025<sup>[32](#ref32)</sup> e bem atrás dos cerca de US$ 155 bilhões da área de investimentos da CBRE<sup>[30](#ref30)</sup>.
- **Modelo intensivo em pessoas:** com mais de 112 mil funcionários<sup>[22](#ref22)</sup>, a estrutura de custos depende fortemente de mão de obra, o que amplia a exposição à automação por IA.
- **Controles manuais e dados dispersos:** nos edifícios administrados, a manutenção dos equipamentos críticos e o controle do consumo de água e energia ainda são feitos, em grande parte, de forma manual e em fontes separadas<sup>[1](#ref1)</sup>, o que limita a visibilidade da operação.

**Oportunidades (aspectos externos positivos)**

- **Expansão de data centers e da infraestrutura de IA:** segundo pesquisa da própria JLL, a demanda por data centers na América do Norte dobrou no 1º semestre de 2026, e 95% dos 66 GW em construção já estão comprometidos<sup>[33](#ref33)</sup>. A empresa tinha 340 data centers contratados em gestão de *facilities* ao fim do 2º trimestre e espera que esse volume, medido em gigawatts, cresça um terço em dois trimestres<sup>[34](#ref34)</sup>.
- **Terceirização imobiliária:** a JLL prioriza o modelo integrado "One JLL" para ampliar sua participação no mercado global de terceirização imobiliária<sup>[26](#ref26)</sup>.
- **Retomada de escritórios de alto padrão:** a locação de escritórios nos Estados Unidos atingiu, no 1º semestre de 2026, o maior volume desde a pandemia, com alta de 27% em mercados como Nova York e Los Angeles e demanda renovada de empresas de tecnologia, inclusive de IA<sup>[34](#ref34)</sup>.
- **Consultoria sobre IA e espaços de trabalho:** 78% dos executivos esperam que a IA mude de forma significativa sua estratégia imobiliária, mas apenas 31% se preparam para redesenhar os espaços<sup>[35](#ref35)</sup>, lacuna que a JLL pode transformar em serviços de consultoria.
- **Consolidação do setor:** a PwC prevê aceleração de fusões e aquisições à medida que o capital se concentra e a IA expõe ineficiências<sup>[36](#ref36)</sup>, cenário em que o caixa da JLL viabiliza aquisições seletivas.
- **Monitoramento contínuo de edifícios:** sensores IoT e dashboards permitem acompanhar ativos e consumo em tempo real, apoiar a manutenção baseada na condição dos equipamentos e atender à demanda por relatórios de energia e água ligados a metas ESG.

**Ameaças (aspectos externos negativos)**

- **Juros em alta nos Estados Unidos:** em 16 de setembro de 2026, o Federal Reserve elevou a taxa básica de juros para 3,75%–4%, citando inflação elevada<sup>[37](#ref37)</sup>. Foi a primeira alta em mais de três anos, e o título de 10 anos do Tesouro americano superou 5%, maior nível desde 2007<sup>[38](#ref38)</sup>. Juros mais altos encarecem o financiamento de aquisições e podem ampliar a diferença de preço entre compradores e vendedores, o que afeta diretamente o segmento de mercado de capitais<sup>[39](#ref39)</sup>.
- **Narrativa de disrupção por IA:** em fevereiro de 2026, as ações da CBRE caíram 26% em dois dias, e as da JLL e de outras concorrentes recuaram entre 11% e 14%, pelo temor de que a IA reduza a demanda por escritórios e corroa o modelo de corretagem<sup>[40](#ref40)</sup>.
- **Concorrência intensa:** além da CBRE, a JLL disputa mercado com a Cushman & Wakefield, que tem cerca de 53 mil funcionários e faturou US$ 10,3 bilhões em 2025<sup>[41](#ref41)</sup>, e com empresas como Colliers e Newmark<sup>[40](#ref40)</sup>.
- **Inflação e geopolítica:** antes da alta de setembro, o Federal Reserve aguardava os efeitos dos choques de energia ligados à guerra no Irã e das tarifas sobre os preços<sup>[42](#ref42)</sup>. O comunicado do banco central também cita incerteza elevada, em parte por fatores geopolíticos<sup>[37](#ref37)</sup>.
- **Resistência local a data centers:** a JLL aponta a aceitação das comunidades locais como o principal desafio da nova fase de expansão dos data centers<sup>[33](#ref33)</sup>, o que pode atrasar projetos e limitar uma das principais frentes de crescimento.
- **Plataformas de tecnologia predial concorrentes:** fabricantes como Siemens, Honeywell e Schneider Electric oferecem sistemas próprios de monitoramento e gestão de edifícios e disputam parte do valor gerado pela operação (seção 3.1.1).

**Conclusão:**

 as forças internas superam as fraquezas, sustentadas por resultados recordes em 2025 e no primeiro semestre de 2026. As ameaças externas, porém, ganharam peso com a retomada das altas de juros nos Estados Unidos e com a narrativa de disrupção por IA. Para a JLL, a principal alavanca estratégica é usar dados e tecnologia para ganhar produtividade e ampliar receitas recorrentes, como terceirização e gestão de data centers, reduzindo a dependência do ciclo de transações. 

### 3.1.3. Descrição da Solução a ser Desenvolvida (sprint 1)	

Esta seção descreve a solução a partir do Termo de Abertura do Projeto (TAPI) elaborado pela JLL<sup>[1](#ref1)</sup>.

#### 3.1.3.1 Qual é o problema a ser resolvido

A área de Workplace Management da JLL administra cerca de 264 mil sites e 2,7 bilhões de pés quadrados de espaço, o equivalente a cerca de 250 milhões de metros quadrados<sup>[1](#ref1)</sup>. Na maior parte desses edifícios, o acompanhamento dos ativos e dos consumos de água e energia ainda é manual e fragmentado: as leituras de consumo são levantadas à mão, registradas de forma descentralizada e não têm integração direta com as concessionárias. Sem uma base de dados única e confiável, fica difícil analisar o desempenho de cada prédio, comparar ativos e propriedades entre si e acompanhar critérios de sustentabilidade, como os da certificação LEED.

A manutenção dos equipamentos segue a mesma lógica. Ela é guiada por planos preventivos fixos e por recomendações genéricas dos fabricantes, com pouca automação e sem monitoramento contínuo de ativos críticos como sistemas de climatização (HVAC), elevadores, bombas e motores. O resultado são manutenções feitas em equipamentos que ainda não precisavam de intervenção e falhas que só são percebidas quando o equipamento já parou, o que gera paradas não planejadas e custos que poderiam ser evitados<sup>[1](#ref1)</sup>.

O problema se agrava porque nem o consumo nem o desgaste são constantes. O uso de energia e água muda com a estação do ano, como no aumento da climatização nos meses mais quentes, e com a ocupação de cada prédio, enquanto o desgaste dos equipamentos depende do uso e das condições do ambiente<sup>[1](#ref1)</sup>. Leituras manuais e esporádicas não acompanham essas variações. A JLL já oferece monitoramento IoT a alguns clientes por meio de parceiros, mas o número de projetos ainda é pequeno perto da capacidade de expansão da empresa.

#### 3.1.3.2 Qual a solução proposta (visão de negócios)

A solução é uma plataforma IoT para gestão de facilities que reúne, em um mesmo ambiente digital, a manutenção dos ativos, o acompanhamento das utilities (água e energia) e os indicadores de sustentabilidade dos edifícios. Sensores instalados nos equipamentos e nos medidores coletam dados como vibração, temperatura, corrente elétrica e consumo e os enviam automaticamente, pela conexão do próprio edifício, para uma plataforma central. Ali, os dados são organizados e apresentados em um dashboard que mostra a situação de cada ativo e o consumo de cada propriedade.

Para o negócio, a principal mudança é trocar o controle manual por informação contínua. Com os dados chegando em tempo real, a manutenção passa a considerar a condição real do equipamento, e não apenas o calendário, e a plataforma emite um alerta quando uma leitura passa do limite definido para o ativo. Esse alerta descreve a situação atual; a manutenção preditiva, que antecipa falhas, fica como evolução da solução. O consumo dos edifícios também passa a ser comparável por meio de indicadores como o EUI (Energy Use Intensity), que mede o consumo de energia por metro quadrado, e o WUI (Water Use Intensity), que faz o mesmo com a água. Com isso, gestores e equipe de sustentabilidade ganham uma base confiável para o benchmarking entre propriedades e para metas ligadas ao LEED.

Neste projeto será desenvolvido o MVP definido pela JLL: um protótipo funcional com dashboard que (i) monitora em tempo real o status dos ativos por meio de sensores IoT; (ii) consolida os consumos de água e energia em painéis de fácil leitura; (iii) gera alertas automáticos, no próprio dispositivo e no dashboard, para equipes técnicas e gestores; e (iv) oferece comparações básicas de consumo entre propriedades e portfólios, com exportação dos dados em CSV. Além do MVP, a JLL aponta como entregas desejáveis o uso de métricas LEED no benchmarking, alertas de tarifas abusivas e a validação automática de faturas<sup>[1](#ref1)</sup>.

A plataforma é modular, para que cada cliente adote os recursos de acordo com sua maturidade digital: a carteira da JLL inclui desde clientes sem nenhum monitoramento até clientes que já investiram em soluções parecidas. Ficam fora do escopo a localização precisa de objetos em ambientes internos, a compra de sensores em escala e a integração completa com os sistemas das concessionárias. No piloto, poderão ser usados dispositivos de referência para a validação técnica<sup>[1](#ref1)</sup>. A previsão de falhas e o envio do alerta ao celular ficam como evolução, mediante validação com a JLL.

#### 3.1.3.3 Como a solução proposta deverá ser utilizada

A solução será usada nos edifícios corporativos e comerciais administrados pela JLL. Os sensores ficam nos ativos críticos, como HVAC, elevadores, bombas e motores, e nos pontos de medição de energia e água, como quadros elétricos e tubulações, conectados à internet por Wi-Fi, rede móvel (4G/5G) ou redes de longo alcance como LoRaWAN<sup>[1](#ref1)</sup>. Depois de instalados, eles enviam as leituras sem que ninguém precise anotar ou digitar dados. Cada perfil de usuário usa a plataforma de um jeito:

- As equipes técnicas de manutenção acompanham o status dos ativos no dashboard e veem um alerta, no dashboard e no próprio dispositivo, quando uma leitura passa do limite, como um motor com vibração ou temperatura acima do normal. Com o alerta, consultam o histórico do equipamento e decidem se precisam intervir antes que ele falhe.
- Os gestores de contratos e de facilities acompanham o desempenho por site, região ou portfólio e comparam o consumo entre edifícios para decidir onde agir primeiro.
- O time de sustentabilidade e os consultores da JLL usam o EUI, o WUI e o histórico de consumo para fazer benchmarking entre propriedades e montar planos de eficiência para os clientes.
- Os clientes corporativos recebem relatórios executivos sobre o consumo e o estado dos ativos dos seus prédios, com a opção de exportar os dados em CSV.

Ao longo do desenvolvimento, o protótipo será validado com as equipes técnicas e os gestores de facilities da JLL<sup>[1](#ref1)</sup>.

#### 3.1.3.4 Quais os benefícios trazidos pela solução proposta

A redução de custos operacionais é o benefício mais direto. Com o monitoramento contínuo, a equipe técnica age quando o equipamento dá sinais de problema, o que diminui as manutenções corretivas, as intervenções desnecessárias e as paradas não planejadas. Ter uma plataforma própria também reduz a dependência da JLL de soluções de terceiros<sup>[1](#ref1)</sup>.

A plataforma também dá visibilidade à operação. Com os dados de ativos e consumos reunidos em um só lugar e atualizados em tempo real, gestores e técnicos decidem mais rápido e com base em dados, e a coleta automática elimina o trabalho de levantar e consolidar leituras à mão.

Para a estratégia da JLL, a solução reforça a proposta de valor da empresa em facilities e sustentabilidade e cria uma base escalável para levar o monitoramento a outros ativos, regiões e portfólios<sup>[1](#ref1)</sup>. Ela também responde a pontos da análise SWOT (seção 3.1.2): fortalece a vantagem da JLL em dados e tecnologia, reduz a dependência de trabalho manual apontada entre as fraquezas e ajuda a diferenciar a empresa de concorrentes como CBRE e Cushman & Wakefield.

Há ainda o ganho ambiental. Ao mostrar onde há desperdício ou vazamento de água e energia, a plataforma apoia metas de eficiência e certificações como o LEED. O projeto se alinha aos Objetivos de Desenvolvimento Sustentável (ODS) 6 (água potável e saneamento), 7 (energia limpa e acessível), 11 (cidades e comunidades sustentáveis) e 12 (consumo e produção responsáveis), contribui de forma indireta para o ODS 13 (ação contra a mudança global do clima) e, como inovação em infraestrutura, para o ODS 9 (indústria, inovação e infraestrutura)<sup>[1](#ref1)</sup>.

#### 3.1.3.5 Qual será o critério de sucesso e qual medida será utilizada para o avaliar

O projeto será considerado bem-sucedido se o protótipo cumprir as quatro funções do MVP definidas pela JLL e for aprovado pelas equipes técnicas e gestores de facilities da empresa. Para medir isso de forma objetiva, o grupo propõe os critérios do Quadro 1, que serão verificados nos testes do protótipo ao longo das sprints. As metas são uma proposta inicial e podem ser ajustadas com a JLL.

<div align="center">
<sup>Quadro 1 - Critérios de sucesso do projeto</sup>
</div>

| Critério | Como será medido | Meta |
|----------|------------------|------|
| Coleta automática dos dados | Percentual das leituras de status e de consumo registradas sem digitação manual, nos pontos monitorados pelo protótipo | 100% |
| Monitoramento em tempo real | Tempo entre a leitura do sensor e a exibição no dashboard | Até 5 segundos |
| Alertas de anomalia | Percentual das anomalias simuladas (ex.: temperatura ou vibração acima do limite) que geram alerta no dispositivo e no dashboard, e tempo até o alerta aparecer | 100% das anomalias, com alerta em até 1 minuto |
| Confiabilidade da coleta | Percentual das leituras esperadas que chegam à plataforma em um teste contínuo de 8 horas | Pelo menos 95% |
| Comparação entre propriedades | EUI e WUI exibidos no dashboard, conferidos com o cálculo manual feito com os mesmos dados, e exportação do histórico em CSV | Pelo menos 2 propriedades comparadas, sem divergência nos valores |
| Aprovação dos usuários | Validação das funções do MVP com as equipes técnicas e gestores de facilities da JLL e questionário SUS (System Usability Scale) | 4 funções do MVP aprovadas e nota SUS média de pelo menos 70 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base em JLL, ref. <a href="#ref1">1</a>.</sup>
</div>

Depois da implantação em edifícios reais, a JLL poderá acompanhar o resultado da solução pelos indicadores de negócio que já prevê para a plataforma: o EUI e o WUI de cada propriedade em comparação com o período anterior à instalação, a disponibilidade dos ativos críticos, o percentual dos dados de consumo capturados automaticamente e a redução das manutenções corretivas e das paradas não planejadas<sup>[1](#ref1)</sup>.
	
### 3.1.4. Value Proposition Canvas (sprint 1)

&ensp;O Canvas de Proposta de Valor (Imagem 3)<sup>[9](#ref9)</sup> verifica se a solução atende ao que o cliente precisa, cruzando o perfil do cliente (tarefas, dores e ganhos) com o mapa de valor (produtos e serviços, aliviadores de dor e criadores de ganho). O cliente aqui são as equipes de facilities da JLL, que reúnem as personas do projeto (seção 3.2.1), e o mapa de valor considera apenas a solução descrita na seção 1.2, como mostra a Imagem 3.

<div align="center">

**Imagem 3 - Canvas de Proposta de Valor**

<img src="../assets/Canva-de-proposta-de-valor.png" alt="Canvas de Proposta de Valor" width="100%">

<sup>Fonte: Elaborado pelos autores (2026)</sup>

</div>

&ensp;Essas equipes precisam cuidar dos ativos, controlar o consumo de água e energia, planejar manutenções, comparar edifícios e prestar contas aos clientes. Hoje, convivem com leituras manuais, falhas percebidas tarde, manutenção em excesso e dificuldade de comparar prédios<sup>[1](#ref1)</sup>. O que esperam é ver o estado dos ativos, saber onde agir, reduzir custos e evitar desperdícios.

&ensp;Para isso, a solução oferece dispositivos IoT, dashboard web, comparação entre prédios, alertas por limite e exportação em CSV. Ela alivia as dores com coleta automática, alerta imediato, manutenção pela condição real do equipamento e comparação padronizada. Também cria ganhos ao mostrar o estado atual de cada ativo, apontar o ativo e o setor com problema, reduzir corretivas e perdas e tornar o consumo comparável.

&ensp;As setas do canvas representam esse encaixe, e as cores ligam cada criador de ganho ao ganho correspondente (verde) e cada aliviador à dor que resolve (laranja). Em síntese, a proposta de valor é mostrar o estado e o consumo de cada edifício e avisar onde está o problema, para que a JLL reduza custos, ganhe eficiência e evite desperdícios sem depender de leituras manuais.    

### 3.1.5. Matriz de Riscos	

&ensp;A matriz de riscos identifica e prioriza os eventos incertos que podem afetar o projeto, posicionando cada um conforme sua probabilidade e seu impacto. As ameaças podem prejudicar a entrega da plataforma IoT para a JLL, e as oportunidades podem ampliar o valor da solução. As cores indicam o nível de atenção: vermelho para alta prioridade, amarelo para moderada e verde para baixa. Assim, a equipe direciona esforços e planeja ações preventivas desde o início.

&ensp;A Imagem 4 apresenta a matriz, com as ameaças (A1 a A4) e as oportunidades (O1 a O5) posicionadas por probabilidade e impacto. As probabilidades são estimativas do grupo: 70% para o que é provável, 50% para o que tem a mesma chance de ocorrer ou não e 30% para o que é possível, mas pouco provável no prazo do projeto.

<div align="center">

**Imagem 4 - Matriz de Riscos**

<img src="../assets/matriz_riscos.png" alt="Matriz de riscos com as ameaças A1 a A4 e as oportunidades O1 a O5, por probabilidade e impacto" width="100%">

<sup>Fonte: Elaborado pelos autores (2026)</sup>

</div>

#### Ameaças

&ensp;O risco mais crítico é o **escopo maior que o prazo** (A1, 70%, impacto muito alto). O MVP reúne monitoramento em tempo real, dashboards, notificações e comparação entre propriedades, e tentar entregar tudo com a mesma profundidade pode inviabilizar um protótipo funcional.

&ensp;Os **falsos alertas por limiares mal definidos** (A2, 70%, impacto moderado) surgem porque, sem dados reais, os limites de temperatura, vibração e consumo tendem a ser estimados. Alertas em excesso ou em falta fazem as equipes ignorarem as notificações, mas os limites podem ser ajustados ao longo dos testes.

&ensp;A **queda da conexão com a internet** (A3, 50%, impacto alto) pode ocorrer em redes de teste e apresentação e interrompe o envio de dados em tempo real, núcleo da solução. Já o **defeito em sensores** (A4, 30%, impacto moderado) pode ocorrer pelo manuseio frequente, mas as peças são substituíveis.

#### Oportunidades

&ensp;A **detecção de vazamentos por padrão de consumo** (O1, 70%, impacto alto) identifica uso de água fora do horário de ocupação. Ela depende apenas dos dados que o MVP já coleta e reduz desperdícios, apoiando as metas de sustentabilidade da JLL.

&ensp;O acesso a **sensores de parceiros da JLL** (O2, 50%, impacto alto) aumentaria o realismo dos testes, já que a empresa trabalha com fornecedores de IoT. A **integração com sistemas BMS existentes** (O3, 50%, impacto moderado) permitiria aproveitar dados já coletados nos edifícios, mas é um ganho complementar, pois o MVP funciona de forma independente. A chance é de 50% porque os edifícios podem já ter um BMS, mas o acesso depende da autorização do cliente e do protocolo de cada fornecedor, e nenhum dos dois foi confirmado.

&ensp;A **base para LEED e faturas** (O4, 30%, impacto alto) permitiria evoluir o protótipo além do MVP, se houver tempo no cronograma. Por fim, a **adoção da solução pela JLL** (O5, 30%, impacto muito alto) depende de decisões externas à equipe, mas pode tornar o MVP a base da plataforma própria que a empresa busca construir.

### 3.1.6. Política de Privacidade de acordo com a LGPD (sprint 1)	

&ensp;Esta política descreve o tratamento de dados pessoais na Plataforma IoT para Gestão de Facilities, conforme a Lei Geral de Proteção de Dados Pessoais<sup>[11](#ref11)</sup>. Sua estrutura partiu do gerador da Nuvemshop<sup>[43](#ref43)</sup>, adaptado ao projeto.

&ensp;A Plataforma lida com dois tipos de dados. Os **dados operacionais** dos sensores (vibração, temperatura, corrente e consumo de água e energia) descrevem equipamentos e não identificam pessoas; portanto, não são dados pessoais (art. 5º, I), embora sejam tratados como informação confidencial dos clientes da JLL<sup>[1](#ref1)</sup>. Os **dados pessoais** são os dos usuários do dashboard, necessários ao controle de acesso e à rastreabilidade das ações, e são o foco desta política.

#### 3.1.6.1 Informações gerais sobre a empresa / organização

&ensp;A Plataforma é desenvolvida pelo grupo 5 do Inteli, em parceria com a JLL (seção 1), para os edifícios corporativos administrados pela parceira<sup>[1](#ref1)</sup>. Na fase acadêmica, o tratamento ocorre sob responsabilidade do grupo, com acompanhamento da orientação do Inteli, e os titulares são os integrantes do grupo, os professores e os colaboradores da JLL que validarem o protótipo. Se adotar a Plataforma em operação, a JLL passará a ser a **controladora** (art. 5º, VI) e, quando tratar dados em nome de clientes corporativos, poderá atuar como **operadora** (art. 5º, VII), conforme contrato.

#### 3.1.6.2 Informações sobre o tratamento de dados

&ensp;O tratamento segue os princípios da finalidade, da adequação e da necessidade (art. 6º): coleta-se apenas o indispensável. As bases legais (art. 7º) são a execução de contrato (inciso V), para cadastro, autenticação e controle de acesso; o legítimo interesse (inciso IX), para o registro das ações dos usuários; e o cumprimento de obrigação legal (inciso II), para a guarda dos registros de acesso. Não são tratados dados sensíveis (art. 5º, II), como de saúde, biometria, origem racial, religião ou opinião política, nem dados de crianças e adolescentes.

#### 3.1.6.3 Quais são os dados coletados

| Categoria | Dados |
|---|---|
| Cadastro | Nome, e-mail corporativo, identificador único (`user_id`), perfil (técnico, gestor ou administrador) e propriedades e ativos atribuídos |
| Autenticação | Login e senha, armazenada apenas em *hash* |
| Registros de acesso | IP, data e hora, dispositivo, sistema operacional, navegador e tentativas de acesso negadas |
| Registros de ações | Usuário e data e hora de ações como a ciência de alertas, a inserção ou importação de leituras e a exportação de dados em CSV |

&ensp;Não são coletados CPF, telefone, localização, imagens ou biometria. Na comparação entre propriedades, pode ser usado o número total de ocupantes de cada edifício, dado agregado e não pessoal (art. 12).

#### 3.1.6.4 Onde os dados são coletados

&ensp;No cadastro de usuários, feito pelo administrador (RF029); pelo próprio usuário, no login; e automaticamente pelo dashboard web, acessado pelo navegador do computador ou do celular. Os dispositivos com sensores captam apenas dados operacionais.

#### 3.1.6.5 Para quais finalidades os dados serão utilizadas

&ensp;Controlar o acesso por perfil e escopo (RF013); apresentar alertas, histórico e consumo das propriedades atribuídas a cada usuário; notificar os responsáveis pelos alertas (RF022); rastrear as ações realizadas; e garantir a segurança e o cumprimento de obrigações legais. Os dados não são usados para avaliar o desempenho individual de colaboradores, para publicidade ou para outras finalidades.

#### 3.1.6.6 Onde os dados ficam armazenados

&ensp;Em servidores em nuvem que hospedam o *broker* MQTT e o banco de dados, com acesso restrito a pessoas autorizadas. O provedor e a região são definidos na arquitetura (seção 3.3.5); se os servidores estiverem fora do Brasil, a transferência seguirá o art. 33 da LGPD.

#### 3.1.6.7 Qual o período de armazenamento dos dados (retenção)

| Dado | Retenção |
|---|---|
| Cadastro e autenticação | Enquanto a conta estiver ativa; eliminados até 6 meses após a desativação |
| Registros de acesso | 6 meses (art. 15)<sup>[44](#ref44)</sup> |
| Registros de ações | Vigência do contrato com o cliente; depois, anonimizados |
| Dados operacionais (não pessoais) | Vigência do contrato com o cliente |

&ensp;Findos esses prazos, os dados são eliminados ou anonimizados, salvo as exceções do art. 16. No protótipo, as contas de teste e seus registros são eliminados ao fim do projeto.

#### 3.1.6.8 Uso de cookies e/ou tecnologias semelhantes

&ensp;O dashboard usa apenas cookies estritamente necessários, para manter a sessão e as preferências de interface; não há cookies de análise, publicidade ou terceiros. Se o usuário apagá-los no navegador, precisará entrar novamente.

#### 3.1.6.9 Com quem esses dados são compartilhados (parceiros, fornecedores, subcontratados)

- **Provedores de nuvem e do *broker* MQTT:** como operadores, apenas para hospedar a Plataforma.
- **Fornecedores de dispositivos IoT:** apenas dados operacionais, para instalação e manutenção.
- **Clientes corporativos:** relatórios executivos de seus edifícios<sup>[1](#ref1)</sup>, sem dados pessoais dos usuários.
- **Autoridades públicas:** somente por obrigação legal ou ordem judicial.

&ensp;Os dados não são vendidos, e integrações futuras com outros sistemas da JLL serão informadas aos usuários antes de entrarem em funcionamento.

#### 3.1.6.10 Informações sobre medidas de segurança adotadas pela empresa

&ensp;Conforme o art. 46, a Plataforma adota: criptografia TLS entre dispositivos e *broker* MQTT e entre dashboard e servidor (HTTPS); credenciais únicas por dispositivo, que impedem publicações de equipamentos não cadastrados; controle de acesso por perfil, com menor privilégio; senhas em *hash*; registro de auditoria; e cópias de segurança periódicas. Incidentes com risco relevante aos titulares serão comunicados à ANPD e aos afetados (art. 48).

#### 3.1.6.11 Orientações sobre como a empresa/organização atende aos direitos dos usuários

&ensp;São garantidos os direitos do art. 18 da LGPD: confirmação do tratamento; acesso; correção; anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou irregulares; portabilidade; eliminação de dados tratados com consentimento; informação sobre compartilhamentos; informação sobre a possibilidade de não consentir e suas consequências; e revogação do consentimento, quando aplicável.

#### 3.1.6.12 Informações sobre como o titular de dados pode solicitar e exercer os seus direitos

&ensp;Pelo contato da seção 3.1.6.13, mediante confirmação de identidade e sem custo. A confirmação ou o acesso completo aos dados é fornecido em até 15 dias (art. 19, II); os demais pedidos seguem os prazos da LGPD e da ANPD. O titular também pode reclamar diretamente à ANPD (art. 18, § 1º).

#### 3.1.6.13 Informações de contato do Data Protection Officer (DPO) ou encarregado de proteção de dados da organização

&ensp;O encarregado intermedeia a relação entre controlador, titulares e ANPD (art. 5º, VIII, e art. 41). Por ser um protótipo acadêmico, ainda não há encarregado em sentido legal; em operação, ele será indicado pela JLL. Nesta fase, o contato é:

- **Nome:** Julia Stateri
- **E-mail:** julia.stateri@prof.inteli.edu.br

### 3.1.7. Bill of Material (BOM) (sprint 1)

&ensp;A Bill of Materials (BOM), ou Lista de Materiais, relaciona todos os componentes e insumos necessários para montar um sistema, com a quantidade, a identificação e o custo de cada item. Ela apoia a identificação e o controle dos itens do sistema, prática da gestão de configuração<sup>[19](#ref19)</sup>, e é uma das informações usadas na montagem de conjuntos eletrônicos, tanto que o padrão IPC-2581C dedica uma seção à lista de materiais<sup>[20](#ref20)</sup>.

&ensp;Em projetos IoT, a BOM cobre o hardware (sensores, microcontrolador, comunicação) e os materiais complementares (cabos, conectores, montagem). Neste projeto, ela permite estimar o custo do protótipo, replicá-lo em testes e, futuramente, ampliar o número de dispositivos.

&ensp;A seguir, a lista de materiais do nó de monitoramento da plataforma para a JLL, atualizada para a Revisão 4 (Sprint 4) a partir da montagem física da bancada e da pesquisa de mercado de componentes de prateleira ([`outros/pesquisa_mercado_prateleira.md`](outros/pesquisa_mercado_prateleira.md)). Cada nó reúne um ESP32-WROOM-32U com antena externa, que oferece processamento e Wi-Fi<sup>[45](#ref45)</sup>; o GY-BME280-3.3, que mede temperatura e umidade<sup>[46](#ref46)</sup>; o transformador de corrente bipartido SCT-013-030 (30 A : 1 V) com resistor de carga embutido para medição não invasiva de corrente em circuitos de 20 A<sup>[47](#ref47)</sup>; o módulo de tensão AC isolado AC_Voltage_LM358_V3 / ZMPT101B, que afere a forma de onda da rede para o cálculo da potência (P = V<sub>RMS</sub> × I<sub>RMS</sub>) e do consumo em Wh (RN09, RF001); e o YF-S201, sensor de fluxo de água de 1/2", que mede a vazão por pulsos<sup>[48](#ref48)</sup>. Cada nó reúne ainda o HW-072, módulo de vibração com chave de mola e saída digital, que detecta a vibração de motores e bombas e permite calcular a taxa de disparos por segundo (RF001). O BME280 também mede pressão, que nenhum requisito usa; ele foi escolhido pela temperatura e pela umidade, já que as condições do ambiente influenciam o desgaste dos equipamentos, como os de climatização (HVAC)<sup>[1](#ref1)</sup>. Os dois sensores foram montados na bancada da Sprint 4 ([`outros/esquema_pinagem_protoboard.md`](outros/esquema_pinagem_protoboard.md)): o S1 no barramento I²C e o S4 no GPIO 27. O módulo de temperatura da bancada usa o chip BMP280, que mede só temperatura; por decisão de escopo da POC (`#199`), com o BMP280 a umidade é publicada como `null` com qualidade `indisponivel` (`RN12`), e o BME280 da lista fica como próximo passo (já reconhecido automaticamente pelo firmware quando instalado). O Quadro 2 identifica a revisão desta lista, e o Quadro 3 detalha cada componente, com quantidade, referência, fornecedor e custo.

&ensp;O módulo MicroSD (SPI) guarda o buffer local das leituras (RN17, seção 3.3.2) e o registro em CSV. A fonte de 5 V e o cabo USB alimentam a placa, e o YF-S201 só funciona a partir de 5 V; por isso seu pulso passa por um divisor resistivo para 3,3 V, já que o ESP32 suporta no máximo 3,6 V<sup>[45](#ref45)</sup>. O conversor de nível lógico bidirecional (LS1) liga o LCD (lado de 5 V) ao barramento I²C de 3,3 V do ESP32 (GPIOs 21 e 22), e do BME280, respeitando o limite de segurança de 3,6 V exigido pela RNF21<sup>[45](#ref45)</sup>.

<div align="center">
<sup>Quadro 2 - Identificação da lista de materiais</sup>
</div>

| **Título do Projeto** | Plataforma IoT para Gestão de Facilities (JLL) |
|---|---|
| **Autor** | Grupo 05 |
| **Número do documento** | S/N |
| **Revisão** | 4 (Sprint 4 - Sensor de vibração HW-072 no lugar do GY-521) |
| **Total de componentes** | 59 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

<div align="center">
<sup>Quadro 3 - Lista de materiais do nó de monitoramento</sup>
</div>

| Categorias | Quantidades | Referências dos componentes na PCI | Códigos dos Componentes (Fabricante) | Fornecedor | Custo unitário | Custo total da linha |
|---|:---:|:---:|---|---|---:|---:|
| **Microcontrolador** | | | | | | |
| Microcontrolador | 1 | U1 | ESP32-WROOM-32U DevKitC V4, 38 pinos, CP2102, conector U.FL/IPEX para antena externa (Espressif) | [Usinainfo](https://www.usinainfo.com.br/esp32/esp32-wroom-32u-devkitc-v4-com-wifi-bluetooth-e-cp2102-7077.html) | R$ 64,74 | R$ 64,74 |
| Antena | 1 | ANT1 | Antena Wi-Fi/Bluetooth 2,4 GHz, 3 dBi, conector U.FL/IPEX | [Usinainfo](https://www.usinainfo.com.br/esp8266/antena-wifi-e-bluetooth-24ghz-3dbi-uflipx1-2mm-para-esp32-esp8266-esp-07-e-hlk-rm04-5120.html) | R$ 6,28 | R$ 6,28 |
| *Somatório* | | | | | | R$ 71,02 |
| **Sensores** | | | | | | |
| Sensores | 1 | S1 | GY-BME280-3.3, sensor de temperatura e umidade; também mede pressão (chip BME280, Bosch Sensortec) | [Usinainfo](https://www.usinainfo.com.br/sensor-de-pressao/sensor-de-pressao-umidade-e-temperatura-bme280-de-alta-precisao-33v-4682.html) | R$ 73,51 | R$ 73,51 |
| Sensores | 1 | S2 | SCT-013-030, 30 A : 1 V, saída em tensão com resistor de carga interno calibrado, plugue P2 de 3,5 mm (YHDC) | [Usinainfo](https://www.usinainfo.com.br/sensor-de-corrente/sensor-de-corrente-nao-invasivo-30a-sct013-saida-1v-4496.html) | R$ 61,64 | R$ 61,64 |
| Sensores | 1 | S3 | Sensor de Fluxo de Água de 1/2" – YF-S201, 1–30 L/min | [Usinainfo](https://www.usinainfo.com.br/sensores-de-fluxo-e-vazao/sensor-de-fluxo-de-agua-yf-s201-g12-1-30-lmin-2578.html) | R$ 27,94 | R$ 27,94 |
| Sensores | 1 | S4 | HW-072, módulo sensor de vibração com chave de mola, comparador LM393, saída digital DO e ajuste de sensibilidade, 3,3 V | [Usinainfo (equivalente SW-18015)](https://www.usinainfo.com.br/sensor-de-vibracao/modulo-sensor-de-vibracao-sw-18015-2543.html) | R$ 10,71 | R$ 10,71 |
| Sensores | 1 | S5 | AC_Voltage_LM358_V3 / ZMPT101B, módulo sensor de potencial AC isolado com amplificador LM358 (tensão e potência ativa) | [Usinainfo](https://www.usinainfo.com.br/sensor-de-tensao/sensor-de-tensao-ac-0-250v-zmpt101b-voltimetro-para-arduino-5658.html) | R$ 17,94 | R$ 17,94 |
| *Somatório* | | | | | | R$ 191,74 |
| **Componentes passivos** | | | | | | |
| Resistores | 6 | R1 a R5, R10 | Resistor 10 kΩ, 1/4 W: malha de 1,65 V do SCT-013 (2 ×), divisor do YF-S201 (3 ×) e *pull-up* do filtro RC do botão (1 ×) | [MakerHero](https://www.makerhero.com/produto/resistor-10k%cf%89-1-4w/) | R$ 0,09 | R$ 0,54 |
| Resistores | 5 | R6 a R9, R11 | Resistor 220 Ω, 1/4 W: proteção da entrada do SCT-013 (1 ×), LED RGB (3 ×) e LED de conectividade (1 ×) | [MakerHero](https://www.makerhero.com/produto/resistor-220%cf%89-1-4w/) | R$ 0,09 | R$ 0,45 |
| Capacitores | 1 | C1 | Capacitor eletrolítico de 10 µF, 50 V (desacoplamento da referência DC de 1,65 V); a bancada usa um exemplar de 10 µF, 25 V, equivalente porque o circuito opera abaixo de 3,3 V | [MakerHero](https://www.makerhero.com/produto/capacitor-eletrolitico-10%c2%b5f-50v/) | R$ 0,79 | R$ 0,79 |
| Capacitores | 1 | C2 | Capacitor eletrolítico de 2,2 µF, 50 V (filtro RC de *debounce* do botão SW1) | [MakerHero](https://www.makerhero.com/produto/capacitor-eletrolitico-2-2uf-50-v/) | R$ 0,39 | R$ 0,39 |
| *Somatório* | | | | | | R$ 2,17 |
| **Interface do usuário** | | | | | | |
| Display | 1 | LCD1 | Display LCD 16x2, com módulo I²C (PCF8574), backlight azul | [MakerHero](https://www.makerhero.com/produto/display-lcd-16x2-i2c-backlight-azul/) | R$ 19,90 | R$ 19,90 |
| LED | 1 | LED1 | LED RGB difuso de 5 mm, cátodo comum | [MakerHero](https://www.makerhero.com/produto/led-rgb-difuso-5mm/) | R$ 1,90 | R$ 1,90 |
| LED | 1 | LED2 | LED difuso de 5 mm, vermelho (sinalização de conectividade no GPIO 26) | [MakerHero](https://www.makerhero.com/produto/led-difuso-5mm-vermelho/) | R$ 0,20 | R$ 0,20 |
| Botões | 1 | SW1 | Chave táctil push button 6x6x5 mm (navegação estática de telas no GPIO 32) | [MakerHero](https://www.makerhero.com/produto/chave-tactil-push-button-6-x-6-x-5-mm/) | R$ 0,40 | R$ 0,40 |
| *Somatório* | | | | | | R$ 22,40 |
| **Diversos** | | | | | | |
| Diversos | 1 | BB1 | Protoboard de 830 pontos | [MakerHero](https://www.makerhero.com/produto/protoboard-830-pontos/) | R$ 14,40 | R$ 14,40 |
| Diversos | 15 | JP1 a JP15 | Jumper macho-macho, 20 cm (vendido em pacote com 40) | [MakerHero](https://www.makerhero.com/produto/jumpers-macho-macho-x40-unidades/) | R$ 7,90 (pacote) | R$ 7,90 |
| Diversos | 13 | JP16 a JP28 | Jumper macho-fêmea, 20 cm (vendido em pacote com 40): sensor de tensão, LCD e módulo MicroSD | [MakerHero](https://www.makerhero.com/produto/jumpers-macho-femea-x40-unidades/) | R$ 6,40 (pacote) | R$ 6,40 |
| Conector | 1 | J1 | Conector jack P2 fêmea de 3,5 mm, estéreo (para o SCT-013-030) | [Usinainfo](https://www.usinainfo.com.br/conectores-e-adaptadores/jack-p2-femea-j2-estereo-para-cabo-8297.html) | R$ 1,65 | R$ 1,65 |
| Alimentação | 1 | PS1 | Fonte chaveada 5 V / 2 A, saída micro-USB (atende à RNF24: 5 V / 1 A) | [MakerHero](https://www.makerhero.com/produto/fonte-dc-chaveada-5v-2a-micro-usb/) | R$ 19,90 | R$ 19,90 |
| Cabo | 1 | CB1 | Cabo micro-USB, 2 m (gravação do firmware e leitura serial) | [MakerHero](https://www.makerhero.com/produto/cabo-micro-usb-2-metros/) | R$ 9,90 | R$ 9,90 |
| Armazenamento | 1 | SD1 | Mini módulo leitor de cartão MicroSD, SPI, alimentação de 3,3 V | [Usinainfo](https://www.usinainfo.com.br/memorias-e-armazenamento/mini-sd-card-esp32-mini-leitor-micro-sd-card-esp32-5051.html) | R$ 6,44 | R$ 6,44 |
| Armazenamento | 1 | SD2 | Cartão microSDHC SanDisk Ultra 32 GB, classe 10, UHS-I, FAT32 (atende à RNF19: mínimo de 4 GB) | [KaBuM!](https://www.kabum.com.br/produto/130177/cartao-microsd-sandisk-ultra-microsdhc-uhs-i-32gb-100mb-s-com-adaptador-sdsqunr-032g-gn3ma) | R$ 111,00 | R$ 111,00 |
| Conversor | 1 | LS1 | Conversor de nível lógico bidirecional de 4 canais (3,3 V ↔ 5 V para barramento I²C do LCD - RNF21) | [MakerHero](https://www.makerhero.com/produto/conversor-de-nivel-logico-33-5v-bidirecional-4-canais/) | R$ 3,90 | R$ 3,90 |
| *Somatório* | | | | | | R$ 181,49 |
| **Total** | **59** | | | | | **R$ 468,82** |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;Os valores foram cotados em 05/11/2026 (C2 e LED2, em 18/11/2026) nas lojas indicadas, com o preço no cartão (as lojas oferecem cerca de 5% de desconto no PIX), e somam R$ 468,82 para 59 componentes na Revisão 4. O S4 foi cotado em 02/12/2026. Os jumpers são vendidos em pacotes com 40 unidades, por isso o custo da linha é o do pacote. Em relação à Revisão 1, a lista foi alinhada à montagem da bancada: o microcontrolador passou a ser o ESP32-WROOM-32U usado no protótipo, com a antena externa (ANT1) que esse módulo exige; os resistores passaram de 8 para 9, porque a Revisão 1 descrevia 9 resistores mas contava 8; entraram os 13 jumpers macho-fêmea que ligam o sensor de tensão, o LCD e o módulo MicroSD; o módulo MicroSD passou a ser o de 3,3 V, alimentado direto pelo pino 3V3; e o cartão passou a ser de 32 GB, que já vem em FAT32, formato lido pela biblioteca do ESP32. A lista mantém a substituição do SCT-013-000 preliminar pelo SCT-013-030 (30 A : 1 V, com resistor de carga interno calibrado e maior sensibilidade para disjuntores prediais de 20 A da RN09) e o sensor de potencial AC_Voltage_LM358_V3 / ZMPT101B (S5), que viabiliza o cálculo real de potência ativa (P = V × I em W) e consumo acumulado em Wh (RF001, RN09). O conversor de nível lógico bidirecional LS1 protege as entradas I²C do ESP32 (GPIOs 21 e 22) contra sobretensões de 5 V do display LCD, em estrito atendimento à RNF21 (< 3,6 V). A lista possui um botão físico tátil (SW1), que comuta estaticamente as telas do LCD sob demanda do operador. Na Revisão 3, entraram o filtro RC de *debounce* do botão (R10 e C2) e o LED de conectividade com seu resistor limitador (LED2 e R11). Na Revisão 4, o GY-521 (MPU-6050, R$ 34,38) deu lugar ao HW-072 (S4), sensor montado, integrado ao firmware e publicado por MQTT, o que reduziu o total em R$ 23,67; a comparação entre as opções está no Quadro 26 (Seção 3.3.6). O medidor ultrassônico azul TUF-2000M (*Ultrasonic Flow/Heat Meter*, *clamp-on*), exibido no vídeo de demonstração em paralelo ao YF-S201 (Seção 3.4.5), foi utilizado apenas como equipamento demonstrativo externo, com alimentação própria; por não integrar o circuito do ESP32 nem o custo da bancada oficial, ele não entra no Quadro 3 nem no total de R$ 468,82.

&ensp;A pesquisa de mercado também indicou trocas que valem para a implantação nos prédios da JLL, depois da validação do protótipo. Elas não entram no Quadro 3 porque mudam o circuito ou o firmware da bancada:

- **Energia:** o PZEM-004T V4.0 com TC (R$ 103,04) substitui S2, S5, J1, C1 e três resistores da malha do SCT-013 (R$ 82,29 no total), por cerca de R$ 20,75 a mais. Ele entrega tensão, corrente, potência e energia já calibradas pela UART e deve ser instalado por eletricista, conforme a NBR 5410<sup>[50](#ref50)</sup>.
- **Display:** o OLED 0,96" I²C (R$ 27,94) substitui o LCD1 e o LS1 (R$ 23,80), por cerca de R$ 4,14 a mais. Ele funciona direto em 3,3 V, o que dispensa o conversor de nível lógico.
- **Armazenamento:** o cartão WD Purple 32 GB (R$ 143,31), feito para gravação contínua, substitui o SD2, por cerca de R$ 32,31 a mais.
- **Água:** o hidrômetro de 1/2" pré-equipado com emissor de pulsos substitui o YF-S201 na instalação hidráulica real. O preço depende de cotação com o fabricante.

### 3.1.8. Análise Financeira: CAPEX e OPEX (sprint 4)

&ensp;Esta seção reúne a análise financeira da solução, dividida em dois tipos de custo. O **CAPEX** (*capital expenditure*) é o investimento inicial, pago uma vez: os componentes de cada nó, os insumos para instalá-lo no prédio e a mão de obra da instalação. O **OPEX** (*operational expenditure*) é o custo recorrente para manter a solução funcionando, como a hospedagem da plataforma, o broker MQTT e a reposição de componentes. A seguir, o levantamento de CAPEX separa o custo de **um protótipo de bancada** da **projeção de implantação** em um piloto nos prédios da JLL.

#### 3.1.8.1 CAPEX do protótipo de bancada

&ensp;O Quadro 4 recota, em 02/12/2026, todos os componentes do Quadro 3 (Seção 3.1.7), com as mesmas quantidades e referências. Os preços são os do cartão nas lojas indicadas, a mesma base da lista de materiais. Quando o item da lista estava esgotado na loja original, foi cotado o mesmo componente em outra loja, como indica a coluna "Fornecedor".

<div align="center">
<sup>Quadro 4 - CAPEX do protótipo de bancada (1 nó), com cotação de 02/12/2026</sup>
</div>

| Ref. | Componente | Qtd. | Preço unitário | Subtotal | Fornecedor | Variação frente ao Quadro 3 (05/11/2026) |
|---|---|:---:|---:|---:|---|---:|
| U1 | ESP32-WROOM-32U DevKitC V4, 38 pinos, CP2102 | 1 | R$ 76,01 | R$ 76,01 | [Usinainfo](https://www.usinainfo.com.br/esp32/esp32-wroom-32u-devkitc-v4-com-wifi-bluetooth-e-cp2102-7077.html) | + R$ 11,27 |
| ANT1 | Antena Wi-Fi 2,4 GHz, 3 dBi, U.FL/IPEX | 1 | R$ 6,55 | R$ 6,55 | [Usinainfo](https://www.usinainfo.com.br/esp8266/antena-wifi-e-bluetooth-24ghz-3dbi-uflipx1-2mm-para-esp32-esp8266-esp-07-e-hlk-rm04-5120.html) | + R$ 0,27 |
| S1 | GY-BME280-3.3 (temperatura e umidade) | 1 | R$ 80,16 | R$ 80,16 | [Usinainfo](https://www.usinainfo.com.br/sensor-de-pressao/sensor-de-pressao-umidade-e-temperatura-bme280-de-alta-precisao-33v-4682.html) | + R$ 6,65 |
| S2 | SCT-013-030, 30 A : 1 V | 1 | R$ 72,36 | R$ 72,36 | [Usinainfo](https://www.usinainfo.com.br/sensor-de-corrente/sensor-de-corrente-nao-invasivo-30a-sct013-saida-1v-4496.html) | + R$ 10,72 |
| S3 | YF-S201, sensor de fluxo de água de 1/2" | 1 | R$ 32,81 | R$ 32,81 | [Usinainfo](https://www.usinainfo.com.br/sensores-de-fluxo-e-vazao/sensor-de-fluxo-de-agua-yf-s201-g12-1-30-lmin-2578.html) | + R$ 4,87 |
| S4 | HW-072, sensor de vibração (equivalente SW-18015) | 1 | R$ 10,71 | R$ 10,71 | [Usinainfo](https://www.usinainfo.com.br/sensor-de-vibracao/modulo-sensor-de-vibracao-sw-18015-2543.html) | R$ 0,00 |
| S5 | ZMPT101B / LM358 (AC_Voltage_LM358_V3) | 1 | R$ 21,06 | R$ 21,06 | [Usinainfo](https://www.usinainfo.com.br/sensor-de-tensao/sensor-de-tensao-ac-0-250v-zmpt101b-voltimetro-para-arduino-5658.html) | + R$ 3,12 |
| R1 a R5, R10 | Resistor 10 kΩ, 1/4 W | 6 | R$ 0,09 | R$ 0,54 | [MakerHero](https://www.makerhero.com/produto/resistor-10k%cf%89-1-4w/) | R$ 0,00 |
| R6 a R9, R11 | Resistor 220 Ω, 1/4 W | 5 | R$ 0,09 | R$ 0,45 | [MakerHero](https://www.makerhero.com/produto/resistor-220%cf%89-1-4w/) | R$ 0,00 |
| C1 | Capacitor eletrolítico 10 µF, 50 V | 1 | R$ 0,79 | R$ 0,79 | [MakerHero](https://www.makerhero.com/produto/capacitor-eletrolitico-10%c2%b5f-50v/) | R$ 0,00 |
| C2 | Capacitor eletrolítico 2,2 µF, 50 V | 1 | R$ 0,39 | R$ 0,39 | [MakerHero](https://www.makerhero.com/produto/capacitor-eletrolitico-2-2uf-50-v/) | R$ 0,00 |
| LCD1 | Display LCD 16x2 com módulo I²C, fundo azul | 1 | R$ 32,88 | R$ 32,88 | [Usinainfo](https://www.usinainfo.com.br/display-arduino/display-lcd-16x2-i2c-com-fundo-azul-5809.html) (esgotado na MakerHero) | + R$ 12,98 |
| LED1 | LED RGB difuso de 5 mm, cátodo comum | 1 | R$ 1,90 | R$ 1,90 | [MakerHero](https://www.makerhero.com/produto/led-rgb-difuso-5mm/) | R$ 0,00 |
| LED2 | LED difuso de 5 mm, vermelho | 1 | R$ 0,20 | R$ 0,20 | [MakerHero](https://www.makerhero.com/produto/led-difuso-5mm-vermelho/) | R$ 0,00 |
| SW1 | Chave táctil 6x6x5 mm | 1 | R$ 0,40 | R$ 0,40 | [MakerHero](https://www.makerhero.com/produto/chave-tactil-push-button-6-x-6-x-5-mm/) | R$ 0,00 |
| BB1 | Protoboard de 830 pontos | 1 | R$ 15,90 | R$ 15,90 | [MakerHero](https://www.makerhero.com/produto/protoboard-830-pontos/) | + R$ 1,50 |
| JP1 a JP15 | Jumpers macho-macho, pacote com 40 | 1 pacote | R$ 7,90 | R$ 7,90 | [MakerHero](https://www.makerhero.com/produto/jumpers-macho-macho-x40-unidades/) | R$ 0,00 |
| JP16 a JP28 | Jumpers macho-fêmea, pacote com 40 | 1 pacote | R$ 7,90 | R$ 7,90 | [MakerHero](https://www.makerhero.com/produto/jumpers-macho-femea-x40-unidades/) | + R$ 1,50 |
| J1 | Jack P2 fêmea de 3,5 mm, estéreo | 1 | R$ 1,65 | R$ 1,65 | [Usinainfo](https://www.usinainfo.com.br/conectores-e-adaptadores/jack-p2-femea-j2-estereo-para-cabo-8297.html) | R$ 0,00 |
| PS1 | Fonte chaveada 5 V / 2 A, saída micro-USB | 1 | R$ 18,83 | R$ 18,83 | [Usinainfo](https://www.usinainfo.com.br/fonte-chaveada-usb-e-p4/fonte-chaveada-micro-usb-2a-para-arduino-esp32-e-outros-branco-9253.html) (mais barata que a da MakerHero, que passou a R$ 29,90) | − R$ 1,07 |
| CB1 | Cabo micro-USB blindado, 50 cm | 1 | R$ 8,07 | R$ 8,07 | [Usinainfo](https://www.usinainfo.com.br/cabo-usb/cabo-micro-usb-blindado-50cm-para-arduino-leonardo-micro-due-e-raspberry-pi-azul-2620.html) (esgotado na MakerHero) | − R$ 1,83 |
| SD1 | Mini módulo leitor microSD, SPI, 3,3 V | 1 | R$ 7,56 | R$ 7,56 | [Usinainfo](https://www.usinainfo.com.br/memorias-e-armazenamento/mini-sd-card-esp32-mini-leitor-micro-sd-card-esp32-5051.html) | + R$ 1,12 |
| SD2 | Cartão microSDHC SanDisk Ultra 32 GB, classe 10 | 1 | R$ 91,98 | R$ 91,98 | [KaBuM!](https://www.kabum.com.br/produto/222339/cartao-de-memoria-micro-sd-sandisk-ultra-32gb-classe-10-c-adaptador-sdsqunr-032g-gn3ma) (anúncio anterior esgotado) | − R$ 19,02 |
| LS1 | Conversor de nível lógico 3,3 V ↔ 5 V bidirecional (CNL35) | 1 | R$ 10,13 | R$ 10,13 | [Usinainfo](https://www.usinainfo.com.br/conversores-de-sinal/conversor-de-nivel-logico-33-5v-bidirecional-cnl35-3741.html) (esgotado na MakerHero) | + R$ 6,23 |
| **Total** | **59 componentes** | | | **R$ 507,13** | | **+ R$ 38,31** |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;O protótipo de bancada custa **R$ 507,13** em 02/12/2026, R$ 38,31 (8,2 %) a mais que o total de R$ 468,82 do Quadro 3, cotado em 05/11/2026. A alta vem principalmente do ESP32 (+ R$ 11,27), do SCT-013-030 (+ R$ 10,72) e do display, que esgotou na MakerHero e foi cotado na Usinainfo (+ R$ 12,98). Parte dela é compensada pelo cartão microSD (− R$ 19,02), cotado em outro anúncio do mesmo modelo, porque o anterior esgotou. A lista de componentes e as quantidades são as do Quadro 3; só os preços e, nos itens indicados, o fornecedor mudaram.

#### 3.1.8.2 Projeção de CAPEX para a implantação piloto

&ensp;A projeção considera um piloto de **20 nós**, o mesmo volume usado para dimensionar a plataforma na RNF18 (Seção 3.3.3). Em um prédio, o nó não fica em protoboard: os componentes são soldados em uma placa de circuito impresso ilhada, com o ESP32 encaixado em uma barra de pinos fêmea, e o conjunto vai dentro de uma caixa plástica fechada, com bornes para os fios de campo e prensa-cabos na passagem dos cabos. Por isso, em cada nó saem os itens que só servem à bancada (protoboard e jumpers), e entram os insumos de instalação e a mão de obra. O cabo micro-USB é comprado uma única vez para o piloto, porque só é usado para gravar o firmware.

<div align="center">
<sup>Quadro 5 - Projeção de CAPEX da implantação piloto (20 nós), com cotação de 02/12/2026</sup>
</div>

| Item | Qtd. | Preço unitário | Subtotal | Fonte |
|---|:---:|---:|---:|---|
| Hardware do nó: componentes do Quadro 4, sem BB1, JP1 a JP28 e CB1 | 20 | R$ 467,36 | R$ 9.347,20 | Quadro 4 |
| Caixa Patola PB-115, 50 × 112 × 160 mm | 20 | R$ 59,81 | R$ 1.196,20 | [Usinainfo](https://www.usinainfo.com.br/caixas-patola/caixa-patola-pb-115-para-montagem-50-x-112-x-160-mm-8282.html) |
| Placa de circuito impresso ilhada, 8 × 12 cm, dupla face | 20 | R$ 12,41 | R$ 248,20 | [Usinainfo](https://www.usinainfo.com.br/placa-de-fibra-de-vidro/placa-de-circuito-impresso-ilhada-1260-furos-dupla-face-8x12cm-3521.html) |
| Barra de pinos fêmea torneada 1 × 40 (soquete do ESP32) | 20 | R$ 9,86 | R$ 197,20 | [Usinainfo](https://www.usinainfo.com.br/barras-de-pinos/barra-de-pinos-1x40-torneada-femea-8549.html) |
| Borne KRE de 2 vias (alimentação e fios dos sensores) | 80 | R$ 2,67 | R$ 213,60 | [Usinainfo](https://www.usinainfo.com.br/borne-kre-e-xt60/conector-borne-kre-12mm-2-vias-azul-3077.html) |
| Prensa-cabo PG7 IP67 (fonte, YF-S201 e SCT-013) | 60 | R$ 3,46 | R$ 207,60 | [Usinainfo](https://www.usinainfo.com.br/conectores-e-adaptadores/prensa-cabo-pg7-ip67-14-para-condutor-de-35-a-65mm-5043.html) |
| Eletricista com encargos (SINAPI 88264), 1 h por nó | 20 h | R$ 45,13 | R$ 902,60 | SINAPI, 10/2026<sup>[83](#ref83)</sup> |
| Encanador ou bombeiro hidráulico com encargos (SINAPI 88267), 1 h por nó | 20 h | R$ 40,62 | R$ 812,40 | SINAPI, 10/2026<sup>[84](#ref84)</sup> |
| Cabo micro-USB para gravar o firmware (um para o piloto) | 1 | R$ 8,07 | R$ 8,07 | Quadro 4 |
| **Total do piloto** | | | **R$ 13.133,07** | |
| **Custo médio por nó instalado** | | | **R$ 656,65** | |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;As premissas da projeção são:

- **Tamanho do piloto:** 20 nós, como na RNF18. O número final depende de quantos ativos e pontos de medição a JLL escolher para o piloto.
- **Mão de obra:** 1 hora de eletricista por nó, para ligar o SCT-013-030, o módulo de tensão e a fonte ao quadro elétrico conforme a NBR 5410<sup>[50](#ref50)</sup>, e 1 hora de encanador, para inserir o YF-S201 no ramal de 1/2". Os tempos são estimativas do grupo; os valores por hora são a média nacional não desonerada do SINAPI de 10/2026.
- **Insumos por nó:** 4 bornes (alimentação, pulso do YF-S201, sinal do sensor de vibração e reserva) e 3 prensa-cabos (fonte, YF-S201 e SCT-013).

&ensp;Ficam fora desta projeção: a placa de circuito impresso dedicada, indicada para a implantação no Quadro 26, cujo custo depende de projeto e fabricação; as trocas recomendadas na Seção 3.1.7 para a implantação (PZEM-004T V4.0, OLED 0,96" e cartão WD Purple), que somariam cerca de R$ 57,20 por nó pelos preços de 05/11/2026, e o hidrômetro com emissor de pulsos, que depende de cotação; o frete; e as horas da equipe de desenvolvimento. Os custos recorrentes de operação (OPEX) e a consolidação CAPEX + OPEX são apresentados na próxima subseção.

#### 3.1.8.3 OPEX: custos recorrentes de operação

&ensp;O OPEX reúne o que é pago todo mês para a solução continuar funcionando depois de instalada. Os itens seguem as tecnologias adotadas na Seção 3.3.6: o broker **EMQX Cloud Serverless**, o backend em **Node.js 22** com banco **SQLite 3** e o frontend em **React**. No protótipo, o backend e o frontend rodam no computador da bancada; na implantação, eles precisam de um servidor ligado o tempo todo. O Quadro 6 detalha o OPEX mensal do piloto de 20 nós, e as premissas de cada item vêm logo abaixo.

<div align="center">
<sup>Quadro 6 - OPEX mensal e anual da implantação piloto (20 nós), com valores de 02/12/2026</sup>
</div>

| Item | Base de cálculo | Custo mensal | Custo anual |
|---|---|---:|---:|
| Broker MQTT (EMQX Cloud Serverless) | 907.200 minutos de sessão por mês, dentro da cota gratuita de 1 milhão; 51,84 GB de tráfego por mês, dos quais 50,84 GB acima da cota gratuita de 1 GB, a US$ 0,15/GB<sup>[63](#ref63)</sup>, com dólar a R$ 5,5912<sup>[86](#ref86)</sup> | R$ 42,64 | R$ 511,68 |
| Servidor para backend, frontend e banco (VPS Hostinger KVM 1: 1 vCPU, 4 GB de RAM, 50 GB NVMe) | R$ 29,99 por mês no contrato de 24 meses (R$ 719,76 pagos à vista)<sup>[85](#ref85)</sup> | R$ 29,99 | R$ 359,88 |
| Energia elétrica dos 20 nós | 2,5 W por nó, o máximo da RNF24 (500 mA em 5 V), 24 horas por dia: 36 kWh por mês, a R$ 0,78938/kWh (Enel SP, grupo B, sem impostos)<sup>[87](#ref87)</sup> | R$ 28,42 | R$ 341,04 |
| Reposição de componentes | 10 % ao ano do hardware dos 20 nós (R$ 9.347,20, Quadro 5), ou R$ 934,72 por ano | R$ 77,89 | R$ 934,72 |
| Descarte ao fim da vida útil | Entrega gratuita em pontos de logística reversa ou ecopontos (Seção 6 do manual de instruções) | R$ 0,00 | R$ 0,00 |
| Rede Wi-Fi e domínio | Wi-Fi do próprio prédio e subdomínio da JLL para o acesso HTTPS | R$ 0,00 | R$ 0,00 |
| **Total** | | **R$ 178,94** | **R$ 2.147,32** |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;As premissas do Quadro 6 são:

- **Volume de mensagens:** cada nó publica 10 grandezas a cada 5 segundos (as 7 da Seção 3.4.4, mais temperatura, umidade e vibração), com cerca de 250 bytes por mensagem. São 1,30 GB por nó por mês publicados no broker, e o mesmo volume é entregue ao backend, que assina os tópicos. O EMQX conta o tráfego que entra e o que sai do broker<sup>[63](#ref63)</sup>, então cada nó gera cerca de 2,59 GB por mês.
- **Sessões MQTT:** 20 nós e o backend ficam conectados 24 horas por dia, o que soma 21 × 43.200 = 907.200 minutos de sessão em um mês de 30 dias.
- **Servidor:** o preço de R$ 29,99 vale para o contrato de 24 meses. Na renovação, o plano passa a R$ 59,99 por mês<sup>[85](#ref85)</sup>.
- **Energia:** 2,5 W é o pior caso da RNF24. A tarifa é a da REH ANEEL nº 3.596/2026, sem ICMS, PIS/Cofins e bandeira tarifária, que aumentam o valor final da conta.
- **Reposição:** 10 % ao ano é uma estimativa do grupo, a ser revista com a tabela de vida útil dos componentes do manual de instruções.
- **Fora do OPEX:** horas de suporte e manutenção da equipe técnica da JLL e eventual migração do SQLite para outro banco de dados.

#### 3.1.8.4 Consolidação CAPEX + OPEX

&ensp;O Quadro 7 junta o CAPEX da Seção 3.1.8.2 com o OPEX da Seção 3.1.8.3 em três cenários. O **protótipo** é o nó de bancada, que usa as cotas gratuitas do broker e o computador do laboratório. O **piloto** são os 20 nós da RNF18. A **escala** é um cenário ilustrativo de 100 nós, só para mostrar como o OPEX cresce.

<div align="center">
<sup>Quadro 7 - Consolidação de CAPEX e OPEX por cenário, com valores de 02/12/2026</sup>
</div>

| Cenário | CAPEX (investimento inicial) | OPEX mensal | OPEX anual | Total no 1º ano | OPEX mensal por nó |
|---|---:|---:|---:|---:|---:|
| Protótipo de bancada (1 nó) | R$ 507,13 | R$ 2,76 | R$ 33,12 | R$ 540,25 | R$ 2,76 |
| Piloto (20 nós) | R$ 13.133,07 | R$ 178,94 | R$ 2.147,32 | R$ 15.280,39 | R$ 8,95 |
| Escala ilustrativa (100 nós) | Não estimado | R$ 828,71 | R$ 9.944,48 | - | R$ 8,29 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;No **protótipo**, o OPEX de R$ 2,76 por mês é só a energia do nó ligado 24 horas (R$ 1,42) e o tráfego do broker acima da cota gratuita (R$ 1,34). Esse valor quase nulo vem das cotas gratuitas e do computador da bancada e não representa a operação real. Na **escala**, o broker passa a cobrar também os minutos de sessão (101 clientes conectados ultrapassam a cota de 1 milhão de minutos), o servidor sobe para o plano KVM 2 (R$ 42,99 por mês no contrato de 24 meses)<sup>[85](#ref85)</sup> e o CAPEX não foi estimado, porque depende de descontos por volume e da placa de circuito impresso dedicada.

&ensp;No **piloto**, o custo está concentrado no investimento inicial: o CAPEX de R$ 13.133,07 é cerca de 6 vezes o OPEX de um ano. Por mês, cada nó custa R$ 8,95 para operar. Distribuindo o CAPEX em 3 anos, vida útil estimada pelo grupo para o nó, o custo anual do piloto fica em cerca de R$ 6.525 (R$ 4.377,69 de CAPEX por ano mais R$ 2.147,32 de OPEX), ou R$ 27,19 por nó por mês. Para a JLL, isso quer dizer que o piloto se paga se os 20 nós evitarem, juntos, mais de cerca de R$ 6.525 por ano em desperdício de água e energia, manutenções desnecessárias e falhas de equipamentos que hoje só são percebidas tarde (Seção 1.2). Esse valor de referência deve ser comparado com os dados de consumo e de manutenção dos prédios escolhidos para o piloto.

## 3.2. Domínio de Fundamentos de Experiência de Usuário 

### 3.2.1. Personas (sprint 1)	

**Introdução**

&ensp;Personas são perfis fictícios que representam grupos de usuários reais e orientam as decisões de projeto e de design<sup>[12](#ref12),[13](#ref13)</sup>. As desta seção são proto-personas, conceito do Lean UX para perfis montados com as informações disponíveis, antes de uma pesquisa de campo com os usuários<sup>[14](#ref14)</sup>. A vantagem é poder orientar o projeto desde a primeira sprint, quando ainda não há acesso direto às pessoas. A limitação é que o perfil ainda precisa ser confirmado com os usuários. Os nomes, as idades, as trajetórias e as rotinas foram criados pelo grupo para dar forma a papéis do público-alvo do Termo de Abertura do Projeto (TAPI)<sup>[1](#ref1)</sup>, sem corresponderem a funcionários identificáveis da JLL.

&ensp;As personas foram construídas a partir da leitura do TAPI<sup>[1](#ref1)</sup> e da escolha dos perfis pelo papel de cada um no fluxo do alerta, e não pelo organograma. Hank Almeida, técnico de manutenção, recebe o alerta e vai até o ativo. Beatriz Nogueira, coordenadora de facilities, acompanha os prédios, compara o consumo e decide. O analista de sustentabilidade, terceira persona, usa os dados de consumo de água e energia para comparar prédios e apoiar certificações como o LEED. Os três perfis constam do público-alvo do TAPI<sup>[1](#ref1)</sup>. O gestor de contratos não virou persona à parte porque o TAPI o reúne com facilities em um único perfil, e o cliente corporativo ficou de fora porque o TAPI só prevê o acesso dele a relatórios executivos, o que não basta para montar um perfil sem suposições demais.

&ensp;Cada persona é apresentada em uma imagem, com identificação, biografia, metas, necessidades, dores, interesses, habilidades e letramento digital, e em um texto abaixo dela. Na imagem, as metas são o que a persona quer alcançar, e por isso representam seus desejos, as necessidades são o que ela precisa para chegar lá, as dores são o que hoje a impede e os interesses são o que a atrai no trabalho. O texto traz a rotina e os cenários de uso. Os campos foram escolhidos para orientar o projeto da plataforma. As necessidades e as dores definem os requisitos: a do técnico, de saber qual ativo exige ação e onde ele está, pede que o alerta leve o ativo e o setor ou a propriedade, e a da coordenadora, de comparar prédios, pede que cada leitura leve o identificador do site. Os cenários mostram o ambiente em que a tela e o dispositivo serão usados, em campo ou no escritório. O letramento digital, avaliado pelo DigComp 2.2<sup>[51](#ref51)</sup>, define quanta informação cada tela comporta: uma visão simples, só com alertas e estado atual, para o técnico, e com gráficos e filtros para a coordenadora. O DigComp foi escolhido porque divide a competência digital em cinco áreas e oito níveis, o que permite dar um nível a cada persona. O equivalente brasileiro mais próximo é o Inaf 2024, que avalia pessoas de 15 a 64 anos também no contexto digital e cita o DigComp 2.2 entre as suas referências<sup>[89](#ref89)</sup>. Ele não foi usado porque depende de um teste aplicado à pessoa, o que não é possível com perfis fictícios. Uma ferramenta de IA foi usada em discussões sobre o TAPI para decidir as personas, para estruturar e redigir o rascunho a partir das ideias do grupo, manter o padrão entre elas e corrigir a gramática e a ortografia, e o grupo revisou o conteúdo.

**Persona 1 - Hank Almeida**

&ensp;A Imagem 5 apresenta o perfil de Hank Almeida, técnico de manutenção e persona principal do projeto.

<div align="center">

 **Imagem 5 - Persona 1: Técnico de Manutenção**
<img src="../assets/hank-almeida-persona.png" alt="Perfil da persona Hank Almeida, Técnico de Manutenção da JLL" width="100%">
<sup>Fonte: Elaborado pelos autores (2026)</sup>
</div>

**Informações:**

- **Idade:** 41 anos

- **Cargo:** Técnico de Manutenção, JLL (Workplace Management)

- **Localização:** São Paulo - SP, em prédios corporativos atendidos pela JLL

- **Escolaridade:** Curso técnico em Eletromecânica

- **Papel em relação à solução:** usuário direto, recebe o alerta e executa a intervenção

**Biografia:**

&ensp;Hank trabalha há doze anos com manutenção predial e hoje atende **prédios corporativos** em que a JLL cuida da operação, com equipamentos como **climatização, bombas, motores e quadros de energia**. A manutenção segue um **plano preventivo estático**, com pouca automação ou monitoramento contínuo, o que gera **intervenções sem necessidade** e **falhas**<sup>[1](#ref1)</sup>. Em alguns pontos dos prédios a conexão de internet é fraca, e ele precisa **saber em qual ativo agir** antes de sair da base.

&ensp;Na rotina proposta para a persona, Hank **inspeciona o equipamento e realiza a intervenção técnica**, depois repassa à **coordenadora de facilities** o problema encontrado, o serviço realizado e as pendências que possam afetar a operação. A coordenadora usa esse retorno para acompanhar a situação do prédio e alinhar com ele as próximas prioridades.

> **A validar com a JLL:** confirmar a quem o técnico comunica o resultado da intervenção, quais informações repassa e como recebe as prioridades de atendimento.

**Rotina de trabalho:**

- Executa as manutenções preventivas do plano e atende o chamado quando um equipamento falha.

- Percorre casas de máquinas, coberturas e subsolos para inspecionar os equipamentos.

- Usa o celular para falar com a equipe e, na base, usa o computador para consultar o histórico dos ativos.

**Cenários de uso:**

- **Em campo, dentro do prédio:** a leitura de temperatura ou vibração de um equipamento passa do limite, o dispositivo mostra o alerta e o celular exibe o ativo e o setor ou a propriedade. Hank vai direto ao equipamento, sem inspeção geral.

- **Em área com internet fraca:** ao abrir a tela, Hank vê o último estado recebido e a hora da última atualização, e sabe se o dado é atual ou antigo.

- **Na base, no computador:** consulta o histórico do ativo para ver o que já aconteceu nele.

**Metas:**

- Atender o problema antes que o equipamento pare.

- Reduzir as visitas sem necessidade e fazer a manutenção pela condição real do equipamento.

**Necessidades:**

- Saber, quando o problema surge, qual ativo exige ação e onde ele está.

- Ver só o essencial na tela, sem gráficos nem configuração.

- Saber se a informação que vê é atual quando o sinal é fraco.

**Desafios e Dores:**

- Manutenção por calendário fixo, que gera visita sem necessidade e falhas.

- Conexão de internet fraca em alguns pontos, onde um aviso pelo celular pode demorar a chegar.

**Interesses:**

- Ferramentas simples, que ele usa sem treinamento longo.

- Entender o histórico do equipamento para não repetir o mesmo reparo.

**Habilidades e Competências:**

- Manutenção de climatização, bombas, motores e quadros de energia.

- Leitura de medidores e comunicação com a equipe pelo celular.

**Nível de letramento digital - DigComp 2.2<sup>[51](#ref51)</sup>**

**Intermediário - Nível 3**

&ensp;Resolve sozinho tarefas digitais rotineiras e bem definidas, como mensagens e consulta a uma tela já conhecida, e precisa de orientação quando a ferramenta muda. Entre as áreas de competência do DigComp, as mais exigidas dele são informação e dados (ler o alerta), comunicação e colaboração (falar com a equipe) e resolução de problemas (decidir onde agir). Por isso, a tela dele deve ter poucos elementos e nenhuma etapa de configuração.

**Persona 2 - Beatriz Nogueira**

&ensp;A Imagem 6 apresenta o perfil de Beatriz Nogueira, coordenadora de facilities.

<div align="center">

 **Imagem 6 - Persona 2: Coordenadora de Facilities**
<img src="../assets/beatriz-nogueira-persona.png" alt="Perfil da persona Beatriz Nogueira, Coordenadora de Facilities da JLL" width="100%">
<sup>Fonte: Elaborado pelos autores (2026)</sup>
</div>

**Informações:**

- **Idade:** 38 anos

- **Cargo:** Coordenadora de Facilities, JLL (Workplace Management)

- **Localização:** São Paulo - SP, escritório da JLL, com visitas aos prédios e reuniões com clientes

- **Escolaridade:** Graduação em Engenharia Civil; especialização em Gestão de Facilities

- **Papel em relação à solução:** usuária direta, acompanha o consolidado e decide

**Biografia:**

&ensp;Beatriz coordena a operação e a manutenção de **prédios corporativos** e acompanha o **consumo de água e energia** de cada propriedade. Os dados de consumo são apurados de **forma manual e descentralizada**, sem integração com as concessionárias, e a manutenção segue um **plano preventivo estático**. Com isso, fica difícil **comparar um prédio com outro** e decidir com dado atual<sup>[1](#ref1)</sup>. Ela precisa de um **panorama diário** dos prédios, mas também de ser avisada com rapidez de um **problema que possa parar a operação** de um cliente, mesmo quando não está diante do computador.

&ensp;Na rotina proposta para a persona, Beatriz **recebe dos técnicos de manutenção as informações sobre falhas, intervenções e pendências**, define as prioridades e orienta a equipe sobre os próximos atendimentos. Também compartilha os dados consolidados de água e energia com o **time de sustentabilidade**, que os utiliza nas análises de eficiência, e apresenta aos **representantes do cliente corporativo** a situação da operação e os resultados do período.

> **A validar com a JLL:** confirmar se a coordenadora centraliza essas informações, quais decisões cabem a ela e como ocorre a troca com a equipe técnica, o time de sustentabilidade e os representantes do cliente.

**Rotina de trabalho:**

- Confere o estado dos prédios e dos equipamentos no início do dia e define as prioridades da equipe técnica.

- Reúne o consumo de água e energia de cada propriedade para acompanhar o desempenho.

- Prepara relatórios e participa de reuniões com clientes, no escritório e em visitas aos prédios.

**Cenários de uso:**

- **No escritório, no computador, de manhã:** abre o dashboard, vê o panorama do dia anterior, os alertas abertos e o histórico dos ativos, e compara o consumo de duas propriedades.

- **Em visita ou reunião, fora do escritório:** abre o dashboard no celular para ver os alertas abertos. Nesta etapa o protótipo não envia aviso ao celular (seção 1.2), então ela precisa abrir a tela para saber de um alerta crítico. Esse é um limite assumido, a ser confirmado com a JLL.

- **Diante de um alerta crítico:** o alerta aparece em destaque no topo do dashboard, com o ativo e a propriedade, e ela decide quem acionar.

- **No fechamento do período:** exporta o histórico em arquivo CSV para montar o relatório de manutenção e consumo.

**Metas:**

- Decidir manutenção e custo com dado real, e não só pelo plano fixo.

- Comparar o consumo entre propriedades e identificar o que foge do normal.

**Necessidades:**

- Reunir em um só lugar o estado dos ativos e o consumo de água e energia, de forma comparável.

- Saber logo de um problema que possa parar a operação de um cliente, mesmo fora do escritório.

- Levar os dados a reuniões e relatórios sem refazê-los.

**Desafios e Dores:**

- Dados de consumo e de ativos fragmentados e apurados à mão, difíceis de comparar.

- Plano preventivo estático, que gera manutenção desnecessária e não reflete o uso real do equipamento.

- Dificuldade de saber, fora do escritório, se algum prédio tem problema.

**Interesses:**

- Gestão por indicadores de desempenho e de eficiência.

- Um relatório único de manutenção, consumo e sustentabilidade.

**Habilidades e Competências:**

- Gestão de contratos, equipes técnicas e prestadores de manutenção.

- Uso de planilhas e painéis gerenciais para acompanhar indicadores.

**Nível de letramento digital - DigComp 2.2<sup>[51](#ref51)</sup>**

**Avançado - Nível 5**

&ensp;Usa com autonomia planilhas, painéis e sistemas de gestão e orienta a equipe no uso. Entre as áreas de competência do DigComp, as mais exigidas dela são informação e dados (comparar e analisar indicadores), criação de conteúdo digital (montar relatórios) e comunicação e colaboração (alinhar a equipe e o cliente). Por isso, o dashboard dela pode ter gráficos e filtros, desde que o panorama do dia anterior apareça sem configuração.

**Persona 3 - Alice Fritz**

&ensp;A Imagem 7 apresenta o perfil de Alice Fritz, analista de sustentabilidade.

<div align="center">

**Imagem 7 - Persona 3: Analista de Sustentabilidade**

<img src="../assets/personaAlice.jpg" alt="Perfil da persona Alice Fritz, Analista de Sustentabilidade" width="100%">

<sup>Fonte: Elaborado pelos autores (2026)</sup>

</div>

**Informações:**

- **Idade:** 28 anos
- **Cargo:** Analista de Sustentabilidade, JLL
- **Localização:** São Paulo - SP, em propriedades corporativas atendidas pela JLL
- **Escolaridade:** Graduação em Engenharia Ambiental
- **Papel em relação à solução:** usuária direta, analisa indicadores de consumo e compara o desempenho ambiental das propriedades

**Biografia:**

&ensp;Alice atua na análise de sustentabilidade de **edifícios corporativos** e utiliza **indicadores de consumo de água e energia** para avaliar o desempenho ambiental das propriedades. Atualmente, os dados são apurados de forma **manual e descentralizada**, sem integração com as concessionárias, o que dificulta a **consolidação das informações** e a **comparação entre edifícios**<sup>[1](#ref1)</sup>. Para identificar oportunidades de eficiência, Alice precisa de **indicadores padronizados e comparáveis**, considerando as características de cada propriedade e critérios de sustentabilidade, como o LEED.

&ensp;Na rotina proposta para a persona, Alice **recebe da coordenadora de facilities os dados consolidados de água e energia** de cada propriedade, compara os indicadores entre os prédios e devolve à coordenação as oportunidades de eficiência encontradas, que também apoiam as análises e os relatórios de sustentabilidade.

> **A validar com a JLL:** confirmar de quem a analista recebe os dados de consumo, com que frequência e para quem apresenta os resultados das análises.

**Rotina de trabalho:**

- Reúne e analisa dados de consumo de água e energia das propriedades acompanhadas.
- Compara indicadores ambientais entre edifícios para identificar diferenças de desempenho.
- Organiza dados e resultados para apoiar análises e iniciativas de sustentabilidade.

**Cenários de uso:**

- **No escritório, no computador:** Alice acessa o dashboard e consulta os indicadores EUI e WUI, considerando a área de referência de cada edifício para comparar os resultados.
- **Durante a análise de propriedades:** ao identificar uma diferença relevante entre dois edifícios, consulta os dados disponíveis para investigar possíveis oportunidades de eficiência.
- **Na preparação de um relatório:** compara os indicadores de duas propriedades e exporta os resultados em CSV para organizar os dados e elaborar um relatório de desempenho ambiental.

**Metas:**

- Comparar o desempenho ambiental de diferentes propriedades.
- Identificar oportunidades de redução do consumo de água e energia.
- Apoiar iniciativas de sustentabilidade e avaliações relacionadas a critérios como o LEED.

**Necessidades:**

- Acessar indicadores de consumo padronizados e comparáveis entre edifícios, considerando a área de referência.
- Identificar a origem de cada dado, se é leitura manual ou de sensor, para avaliar a confiabilidade dos resultados.
- Exportar os indicadores em CSV para organizar os dados e elaborar relatórios de desempenho ambiental.

**Desafios e Dores:**

- Consolidar manualmente dados de consumo descentralizados e sem integração com as concessionárias<sup>[1](#ref1)</sup>.
- Comparar propriedades sem indicadores padronizados que permitam uma análise consistente.
- Verificar a origem e a confiabilidade dos dados quando essas informações não estão claramente identificadas.

**Interesses:**

- Benchmarking de sustentabilidade entre propriedades.
- Automação da coleta e consolidação de dados de consumo.
- Identificação de oportunidades de eficiência no uso de água e energia.

**Habilidades e Competências:**

- Análise de indicadores de consumo e desempenho ambiental.
- Interpretação de dados e elaboração de comparativos entre propriedades.
- Conhecimento técnico em sustentabilidade ambiental, relacionado à formação em Engenharia Ambiental.

**Nível de letramento digital - DigComp 2.2<sup>[51](#ref51)</sup>**

**Intermediário - Nível 4**

&ensp;Utiliza planilhas, dashboards e sistemas digitais de forma independente para consultar, organizar e comparar indicadores. Consegue interpretar dados, adaptar a análise às suas necessidades e resolver problemas relacionados às tarefas que executa. Entre as áreas de competência do DigComp mais exigidas estão informação e dados (consultar, interpretar e comparar indicadores) e resolução de problemas (investigar diferenças de desempenho e identificar oportunidades de eficiência). Por isso, o dashboard deve apresentar indicadores, filtros e comparações de forma clara, permitindo que Alice realize suas análises com autonomia.

### 3.2.2. Jornada do Usuário e Storyboard 	

**Introdução**

&ensp;O mapa da jornada reúne cenário, expectativas, ações, pensamentos e sentimentos de uma pessoa ao buscar um objetivo<sup>[15](#ref15)</sup>. Neste projeto, compara o processo atual com o uso proposto da plataforma para identificar onde a informação apoia decisões e quais dificuldades permanecem. Cada par de mapas acompanha a mesma persona e o mesmo objetivo. A persona principal do projeto é Hank Almeida, e as jornadas e os storyboards foram elaborados para ele e para Beatriz Nogueira.

&ensp;A construção parte do TAPI<sup>[1](#ref1)</sup>, das proto-personas<sup>[14](#ref14)</sup> e dos requisitos do projeto. Sem pesquisa de campo, o passado é uma reconstrução analítica, e pensamentos e emoções são hipóteses do grupo. Para comparar os mapas, cada fase recebe uma nota de sentimento de 1 (muito negativo) a 5 (muito positivo), atribuída pelo grupo a partir do sentimento e da curva de cada mapa; ela também é uma hipótese, e não uma medição. O futuro representa a experiência pretendida, ilustrada no storyboard com ambiente, decisões e respostas do sistema. Os benefícios ainda não foram medidos; os testes descritos nas seções 3.4.1 e 3.4.2 cobrem apenas o dispositivo, no simulador e no protótipo físico.

&ensp;O storyboard conta uma experiência em quadros sequenciais e ajuda a visualizar e comunicar uma ideia de uso<sup>[16](#ref16)</sup>. Aqui, cada storyboard acompanha um episódio da jornada do futuro, com a mesma persona, o mesmo objetivo e o mesmo equipamento do mapa, e cada quadro se liga a uma fase e aos requisitos da seção 3.3.1. Por ser um uso proposto, mostra o que a plataforma deve fazer, e não resultados medidos, e os alertas não têm valores numéricos porque os limites serão configurados por ativo (RN06).

#### 3.2.2.1 Hank Almeida, Técnico de Manutenção

&ensp;Hank precisa decidir quando verificar e intervir no ar-condicionado de um prédio corporativo, ativo de climatização citado no TAPI<sup>[1](#ref1)</sup>. O monitoramento de corrente apoia essa decisão ao oferecer uma pista da condição do equipamento antes da visita. Conforme a persona (seção 3.2.1), a interface do técnico concentra alertas e estado atual, com informação suficiente para identificar o ativo e avaliar a necessidade de atendimento.

**Jornada do passado: visita ao ar-condicionado pelo plano preventivo**

&ensp;A Imagem 8 mostra a jornada atual de Hank, guiada pelo plano preventivo, fase a fase.

<div align="center">

**Imagem 8 - Jornada do usuário de Hank Almeida: passado**
<img src="../assets/jornadaHankPassado.jpg" alt="Jornada atual de Hank em cinco fases. Na fase 4, decide sem histórico de medições e pode intervir sem necessidade ou descobrir a falha tarde." width="100%">
<sup>Fonte: Elaborado pelos autores (2026)</sup>
</div>

&ensp;O calendário orienta a visita, mas os registros de atendimento não mostram como a condição do equipamento evoluiu. Essa lacuna favorece visitas desnecessárias ou tardias<sup>[1](#ref1)</sup>. &ensp;O pico da inspeção (fase 3) vem de poder observar o estado do ar-condicionado de perto. A dificuldade aparece na decisão (fase 4): uma leitura isolada não mostra há quanto tempo a condição mudou. Hank pode fazer um serviço desnecessário ou só identificar a falha quando ela já avançou<sup>[1](#ref1)</sup>. Os registros de atendimento ajudam a recuperar o que foi feito, mas não substituem um histórico de medições com data e hora para comparar a condição do ativo ao longo do tempo (RF002, RF009 e RF015). As notas das fases 1 a 5 são 2, 2, 3, 1 e 2, com média 2,0.

**Jornada do futuro: alerta no ar-condicionado**

&ensp;A Imagem 9 mostra a jornada proposta, em que o alerta da plataforma orienta a visita.

<div align="center">

**Imagem 9 - Jornada do usuário de Hank Almeida: futuro**
<img src="../assets/jornadaHankFuturo.jpg" alt="Jornada futura de Hank em cinco fases: consulta do alerta no celular, conferência da medição, leitura no LCD, intervenção apoiada por dados e verificação após o serviço." width="100%">
<sup>Fonte: Elaborado pelos autores (2026)</sup>
</div>

&ensp;O alerta destacado no painel web ajuda Hank a priorizar a visita. O pico passa à conferência de uma medição recente (fase 2), que depende de mostrar a hora da leitura e o estado da comunicação (RF014 e RN11). No vale da fase 3, a falta de sinal no celular dificulta o acesso ao painel. O LCD mantém a leitura local disponível; a atualização do painel depende da conexão do dispositivo. A condição de sinal na sala técnica é uma hipótese do cenário.

&ensp;Na fase 4, a leitura local confirma a condição do momento, o histórico mostra a evolução e a inspeção orienta a escolha da intervenção. Depois do serviço, comparar novas leituras com as anteriores ajuda a verificar se a corrente se normalizou. Marcar o alerta como visto registra a ciência do técnico (RF031 e RN16). Na plataforma, o encerramento depende de três leituras válidas consecutivas dentro da faixa normal (RN15).

&ensp;As notas das fases 1 a 5 passam a 3, 5, 2, 3 e 4, e a média sobe de 2,0 para 3,4. O maior ganho é na preparação da visita (fase 2, de 2 para 5), porque Hank sai da base com uma medição recente. A decisão (fase 4) sobe de 1 para 3, com o apoio do histórico. Só a confirmação na sala técnica (fase 3) cai, de 3 para 2, por causa da falta de sinal.

&ensp;As oportunidades orientam três verificações, com responsáveis sugeridos pelo grupo e ainda sem validação com a JLL:

- **Dados atuais:** interface e plataforma devem destacar horário e comunicação. Em bancada, apresentar dados recentes e uma comunicação interrompida, verificar se o usuário distingue as situações e medir o tempo de identificação.
- **Origem do alerta:** a equipe de firmware deve verificar se o técnico consegue distinguir corrente alta de falha de rede alternando as telas do LCD pelo botão (RF039), inclusive quando as duas condições ocorrem juntas.
- **Resultado da intervenção:** a equipe de interface e plataforma deve verificar se é possível comparar leituras com horário de coleta antes e depois do serviço e confirmar que o registro de ciência não encerra o alerta.

**Storyboard: alerta no ar-condicionado (experiência proposta)**

&ensp;A Imagem 10 apresenta o storyboard desse episódio, em cinco quadros.

<div align="center">

**Imagem 10 - Storyboard de Hank Almeida**
<img src="../assets/storyboardHank.png" alt="Storyboard em cinco quadros: Hank consulta o alerta no celular, usa o LCD ligado ao ESP32 e aos sensores, inspeciona o ar-condicionado, marca o alerta como visto e comunica o resultado após novas leituras." width="100%">
<sup>Fonte: Elaborado pelos autores com apoio de IA generativa na ilustração e nos ajustes visuais, a partir do roteiro do grupo (2026).</sup>
</div>

&ensp;A Imagem 10 mostra como a medição chega ao técnico e o que ele faz com essa informação antes e depois da manutenção.

1. **Decidir se vale ir até o equipamento.** Na base, Hank abre o painel no celular e vê o alerta de corrente alta no AC-01. A hora da leitura indica que o dado é recente, então ele pega as ferramentas e vai verificar o equipamento (RF014, RF018 e RF022).
2. **Identificar de onde vêm as leituras.** Na sala técnica, o desenho mostra o ESP32 ligado a dois sensores. O SCT-013 fornece o sinal usado para calcular a corrente do ar-condicionado. O YF-S201 gera pulsos para calcular a vazão e o volume de água em uma tubulação separada (RF036).
3. **Conferir no LCD antes de intervir.** Hank usa o botão para alternar entre as telas de energia e água. Mesmo se o celular perder o sinal, ele pode consultar no LCD a indicação de sobrecarga e a leitura de 18 A. A corrente alta orienta a inspeção, e o que Hank encontra no equipamento orienta o serviço (RF039 e RNF10).
4. **Marcar o alerta como visto.** Depois do serviço, com sinal no celular, Hank registra a ciência do alerta. O LCD ainda indica sobrecarga e o dispositivo continua medindo. O registro informa que Hank viu o alerta, que segue ativo até que as leituras voltem à faixa normal conforme a regra da plataforma (RF031, RN15 e RN16).
5. **Verificar o resultado e avisar a coordenação.** Com novas leituras, o LCD mostra 12 A e indica condição normal. Hank usa essa confirmação para informar o resultado pelo canal de comunicação da equipe.

&ensp;O grupo definiu a sequência com base na jornada futura e usou IA generativa para ilustrar e revisar visualmente os quadros. Os valores de corrente e água são exemplos da experiência proposta.


#### 3.2.2.2 Beatriz Nogueira, Coordenadora de Facilities

&ensp;Beatriz precisa saber o que fugiu do normal nos prédios, definir as prioridades da equipe técnica e prestar contas ao cliente, rotina descrita na persona (seção 3.2.1) e no público-alvo do TAPI<sup>[1](#ref1)</sup>. A jornada acompanha o mesmo ar-condicionado da jornada de Hank (seção 3.2.2.1), agora visto pela coordenação, e acrescenta a comparação do consumo de energia entre dois prédios. Conforme o letramento digital da persona (nível 5), o dashboard dela pode ter gráficos e filtros, desde que o panorama do dia anterior apareça sem configuração.

**Jornada do passado: prioridades e relatório com dados manuais**

&ensp;A Imagem 11 mostra a jornada atual de Beatriz, apoiada em dados reunidos manualmente.

<div align="center">

**Imagem 11 - Jornada do usuário de Beatriz Nogueira: passado**
<img src="../assets/jornada-beatriz-passado.png" alt="Mapa da jornada de Beatriz Nogueira no passado, com cinco fases, da reunião de dados dispersos à prestação de contas ao cliente" width="100%">
<sup>Fonte: Elaborado pelos autores (2026)</sup>
</div>

&ensp;**Dor principal:** Beatriz decide sem dados confiáveis. O consumo de água e energia chega espalhado e apurado à mão, sem integração com as concessionárias, a comparação entre prédios exige ajustes manuais, a manutenção segue um plano preventivo fixo e o problema crítico só chega a ela pela ligação do cliente<sup>[1](#ref1)</sup>. Ela gasta tempo montando números em vez de analisá-los e responde aos problemas depois que eles afetam a operação.

&ensp;Os dados chegam em formatos e datas diferentes, e a comparação entre prédios depende de ajustes manuais, dor central do TAPI<sup>[1](#ref1)</sup>. O pico (fase 3) vem do retorno do técnico, a informação mais concreta disponível, o que mostra que a coordenação depende do que a equipe observou em visita. O vale (fase 4) é saber da parada pelo cliente, longe do escritório: sem um alerta com ativo e propriedade, o problema chega à coordenação depois de afetar a operação, mesmo que o consumo maior do Prédio A já fosse um indício. No fechamento, o relatório apresenta totais, mas não mostra quando o consumo mudou. Isso fundamenta a coleta datada e comparável (RF002, RF016 e RF017), o destaque de alertas críticos aos gestores (RF020 e RF022) e a exportação do histórico (RF027). As notas das fases 1 a 5 são 2, 2, 4, 1 e 3, com média 2,4.

**Jornada do futuro: panorama, alerta e relatório na plataforma**

&ensp;A Imagem 12 mostra a jornada proposta, com o panorama, o alerta e o relatório na plataforma.

<div align="center">

**Imagem 12 - Jornada do usuário de Beatriz Nogueira: futuro**
<img src="../assets/jornada-beatriz-futuro.png" alt="Mapa da jornada de Beatriz Nogueira no futuro, com cinco fases, do panorama do dia anterior ao relatório com dados exportados" width="100%">
<sup>Fonte: Elaborado pelos autores (2026)</sup>
</div>

&ensp;**Como a solução ajuda:** sensores instalados nos medidores e nos equipamentos enviam as medições automaticamente, pela rede, à plataforma, onde cada leitura é guardada com data, hora e origem (RF002 e RF009). Cada dor do passado recebe uma resposta:

- **Dados espalhados e manuais** → o dashboard abre com o panorama do dia anterior por prédio, sem digitação (RF016 e RN27).
- **Comparação incerta** → a comparação usa a mesma grandeza, o mesmo período e o consumo por ocupante, e marca o total parcial com a cobertura dos dados (RF017, RN13 e RN14).
- **Problema descoberto pelo cliente** → o alerta crítico aparece em destaque, com ativo e propriedade, antes de o cliente ligar (RF020, RF022 e RN15).
- **Prioridade pelo calendário** → a decisão passa a considerar o estado real do equipamento, e o histórico do alerta mostra a ciência do técnico e o encerramento por novas leituras (RF031, RN15 e RN16).
- **Relatório refeito à mão** → o histórico é exportado em CSV, com qualidade e origem de cada leitura (RF027 e RN21).

&ensp;O panorama do dia anterior substitui a montagem de planilhas (RN27), e a comparação passa a usar a mesma grandeza, o mesmo período e o consumo por ocupante (RF017 e RN14). O ganho traz uma nova exigência: o total com lacunas aparece como parcial, junto da cobertura (RN13), e Beatriz precisa ler essa marcação antes de concluir que um prédio gasta mais. Por isso a fase 2 deixa de ser desconfiança e passa a ser cautela. O dado ausente nunca vira zero (RN12), o que evita uma comparação injusta, mas não explica a causa da lacuna.

&ensp;O vale passa para a fase 3. O alerta crítico de corrente é destacado aos gestores na plataforma (RF022 e RN15), mas o protótipo não envia aviso ao celular (seção 1.2), e Beatriz só o vê ao abrir a tela. A informação chega antes do cliente, mas ainda depende da iniciativa dela; o envio ao aparelho fica como evolução, a validar com a JLL. Na fase 4, a ciência registrada pelo técnico mantém o alerta ativo (RF031 e RN16), e o encerramento depende de três leituras válidas dentro do limite (RN15). O pico passa ao fechamento (fase 5): o CSV reproduz os dados do período, com qualidade e origem (RF027 e RN21), e o relatório que Beatriz monta a partir do CSV mostra quando o consumo mudou. O que a equipe fez em campo continua vindo do relato do técnico, pois registrar ciência não registra a intervenção (RN16). Assim, a incerteza passa da origem dos números para a leitura de cobertura, ciência e encerramento.

&ensp;As notas das fases 1 a 5 passam a 4, 3, 2, 4 e 5, e a média sobe de 2,4 para 3,6. Como as fases 3 e 4 trocam de ordem entre os dois mapas, a comparação é feita por atividade, e não pelo número da fase. Os maiores ganhos, de 2 pontos, estão em reunir os dados (fase 1, de 2 para 4) e em prestar contas (fase 5, de 3 para 5). Comparar os prédios (fase 2) sobe de 2 para 3, e definir as prioridades da equipe mantém a nota 4 (fase 3 no passado e fase 4 no futuro). Descobrir o problema continua sendo o vale e sobe só de 1, quando o cliente avisa (fase 4 no passado), para 2, quando ela vê o alerta no painel (fase 3 no futuro): é a etapa que mais ganharia com o aviso no celular.

&ensp;As oportunidades orientam três verificações, com responsáveis sugeridos pelo grupo e ainda sem validação com a JLL:

- **Consumo parcial:** plataforma deve exibir, no dashboard, a cobertura ao lado de cada total. Em bancada, apresentar dois prédios, um deles com lacunas, e verificar se a usuária identifica o total parcial antes de comparar.
- **Alerta crítico fora do escritório:** interface deve destacar, no celular, o alerta no topo, com ativo, propriedade e horário. Contar os toques da abertura até o alerta (RNF01) e levantar com a JLL se o aviso ao aparelho é necessário.
- **Ciência e encerramento:** interface e plataforma devem separar, no histórico do alerta, o registro de ciência do encerramento por novas leituras. Confirmar que o CSV exportado traz o período escolhido, com lacunas vazias, e confere com os dados armazenados.

**Storyboard: do sensor no ar-condicionado ao relatório ao cliente (experiência proposta)**

&ensp;A Imagem 13 apresenta o storyboard desse episódio, em seis quadros.

<div align="center">

**Imagem 13 - Storyboard de Beatriz Nogueira**
<img src="../assets/storyboard-beatriz.png" alt="Storyboard de Beatriz Nogueira (experiência proposta). Seis quadros: a dúvida sobre o consumo dos prédios A e B, os sensores de corrente e de vazão ligados ao ESP32 com alerta no LED e no LCD, o envio por Wi-Fi e MQTT à plataforma IoT, o alerta crítico no celular, o histórico do alerta com ciência e encerramento e a apresentação do relatório ao cliente." width="100%">
<sup>Fonte: Elaborado pelos autores com apoio de IA generativa na ilustração e nos ajustes visuais, a partir do roteiro do grupo (2026).</sup>
</div>

&ensp;A Imagem 13 mostra o caminho da medição, do sensor no ar-condicionado até o relatório que Beatriz apresenta ao cliente.

1. **Identificar o que saiu do normal.** No escritório, Beatriz precisa preparar um relatório confiável, mas não sabe se o consumo subiu no Prédio A ou no B. Sem dados reunidos e datados, ela não consegue comparar os prédios com segurança.
2. **Medir no equipamento.** No Prédio A, o SCT-013 fornece o sinal usado para calcular a corrente do ar-condicionado, e o YF-S201 gera pulsos para calcular a vazão de água (RF036). O ESP32 compara a corrente de 23,8 A com o limite de 20 A e indica o alerta crítico no LED e no LCD, mesmo sem rede (RF037, RF038, RN09 e RNF10).
3. **Enviar à plataforma.** O ESP32 publica as leituras em JSON pelo Wi-Fi, via MQTT, e a plataforma as armazena com data e hora e atualiza o dashboard sem recarga da página (RF005, RF006, RF009 e RF014).
4. **Ver o alerta fora do escritório.** Ao abrir o dashboard no celular, Beatriz vê o alerta crítico em destaque, com valor, limite, propriedade, data e hora (RF020, RF021 e RF022). Ela só o vê porque abriu a tela: o aviso ao aparelho fica como evolução (seção 1.2).
5. **Acompanhar o encerramento.** No histórico do alerta, Beatriz vê que Hank registrou a ciência às 14h45 e que o alerta só foi encerrado depois de três leituras normais. A ciência informa que o técnico viu o alerta; o encerramento depende das novas leituras (RF031, RN15 e RN16).
6. **Prestar contas ao cliente.** Beatriz apresenta o relatório com o consumo por ocupante e os alertas do período, a partir do CSV exportado da plataforma (RF017, RF027 e RN21). O total parcial continua com a cobertura informada (RN13), e as ações da equipe vêm do relato do técnico, já que a ciência não registra a intervenção (RN16).

&ensp;O grupo definiu a sequência com base na jornada futura e usou IA generativa para ilustrar e revisar visualmente os quadros. Os valores de corrente são exemplos da experiência proposta.

**Processo de construção**

&ensp;Os mapas seguem o template criado pelo grupo para a jornada de Hank, com cenário e objetivo, expectativas, gatilho, desfecho, cinco fases, ações, touchpoints, pensamentos, sentimentos, curva de emoção, pico, vale, oportunidades e aprendizado principal. Passado e futuro mantêm o mesmo objetivo e a mesma sequência de fases, para que o contraste fique na experiência, e não no recorte. O conteúdo partiu da persona (seção 3.2.1), do TAPI<sup>[1](#ref1)</sup> e dos requisitos e regras de negócio (seções 3.3.1 e 3.3.2). Cada reação do sistema na jornada do futuro foi conferida com um RF ou uma RN, e o que ainda não está previsto, como o aviso ao celular, aparece como limite. Uma ferramenta de IA foi usada para propor a estrutura das fases, redigir os textos a partir dessas fontes, gerar as imagens dos mapas no padrão visual do grupo e conferir a coerência com os requisitos; o grupo revisou e ajustou o conteúdo.


## 3.3. Solução Técnica	

### 3.3.1. Requisitos Funcionais (sprints 1 a 5)

&ensp;Requisitos funcionais descrevem o que a solução faz: as funções que oferece e como responde às ações dos usuários e às leituras dos dispositivos. Cada requisito é escrito de forma que possa ser convertido em caso de teste e se liga às regras de negócio (Seção 3.3.2) e aos testes por meio da Matriz de Rastreabilidade (Seção 3.3.4).

&ensp;Os requisitos cobrem o fluxo de ponta a ponta da solução: a coleta e o cálculo das medições no dispositivo, a sinalização e o registro locais, o envio por Wi-Fi e MQTT, a recepção e o armazenamento na plataforma, os cadastros e o controle de acesso, a geração de alertas e a visualização no dashboard. Os requisitos do dispositivo identificados a partir do protótipo do Wokwi (Seção 3.4.1) foram incluídos de RF036 a RF042, e a numeração dos requisitos anteriores foi mantida para preservar a rastreabilidade. O Quadro 8 lista os 43 requisitos com a prioridade e o status de implementação no fechamento da Sprint 5, conferido no código e nos casos de teste das Seções 3.4.1 a 3.4.5.

- **Prioridade:** *Alta* é indispensável para o MVP; *Média* é importante e entra se houver capacidade; *Baixa* é desejável e pode ficar para depois do MVP.
- **Status:** *Planejado* ainda não foi implementado; *Parcial (simulador)* tem parte do comportamento no protótipo do Wokwi; *Implementado (simulador)* tem o comportamento completo no Wokwi, verificado nos casos de teste da Seção 3.4.1; *Parcial (protótipo físico)* tem parte do comportamento no protótipo físico da Sprint 2 (Seção 3.4.2); *Implementado (protótipo físico)* tem o comportamento completo no protótipo físico, com caso de teste observado (Quadros 45 e 48 da Seção 3.4.2 e Quadros 50 e 51 da Seção 3.4.3); *Parcial (painel de bancada)* tem parte do comportamento no painel web de bancada da Sprint 3 (Seção 3.4.3), que antecipa funções da plataforma sem substituí-la; *Implementado (protótipo online)* tem o comportamento completo na plataforma das Sprints 4 e 5 (*backend*, banco de dados e painel web ligados ao nó pelo broker), com caso de teste observado nas Seções 3.4.4 ou 3.4.5; *Parcial (protótipo online)* tem parte do comportamento nessa plataforma, com o motivo indicado na própria célula. Estados combinados, como *Parcial (simulador e protótipo físico)*, valem para os dois protótipos.
- **Perfis:** *técnico* é o técnico de manutenção; *gestor* é o gestor de contratos e facilities; *analista de sustentabilidade* consulta e exporta os indicadores de consumo e recebeu perfil próprio na plataforma da Sprint 4; *administrador* é o responsável pelos cadastros e pelos usuários.
- **Severidade:** as medições são classificadas em três níveis, *normal*, *atenção* e *crítico*; os alertas usam os dois últimos.

<div align="center">
<sup>Quadro 8 - Requisitos funcionais da solução, prioridade e status de implementação</sup>
</div>

| ID | Descrição | Prioridade | Status |
|---|---|---|---|
| RF001 | **Ler os sensores periodicamente.** O dispositivo deve ler, a cada ciclo de leitura, o valor de cada sensor configurado (temperatura e umidade, vibração, corrente elétrica e pulsos do medidor de vazão de água), diretamente ou pela interface I²C quando o sensor a utilizar; se o sensor não responder, a leitura deve ser registrada como indisponível. | Alta | Parcial (protótipo físico): temperatura (BMP280) e vibração (HW-072) lidas e publicadas; umidade publicada como indisponível, porque o BMP280 não a mede (BME280 como próximo passo) |
| RF002 | **Identificar e datar cada leitura.** Cada leitura deve ser associada ao device_id do dispositivo, ao sensor_id do sensor de origem e à data e hora em que foi obtida; leituras sem referência de tempo confiável devem ser sinalizadas como tal. | Alta | Implementado (protótipo físico); parcial (simulador) |
| RF003 | **Classificar a qualidade de cada leitura.** O dispositivo deve classificar cada leitura como válida (dentro da faixa de validade do sensor), inválida (fora da faixa ou não numérica) ou indisponível (não obtida), sem substituí-la por valor estimado. | Alta | Implementado (protótipo físico) |
| RF004 | **Conectar à rede Wi-Fi e reconectar automaticamente.** O dispositivo deve conectar-se a uma rede Wi-Fi usando parâmetros fornecidos por configuração externa ao código-fonte e, em caso de perda de conexão, registrar o evento, suspender as publicações e reconectar-se automaticamente, retomando a operação normal sem reinício manual. | Alta | Implementado (protótipo físico); parcial (simulador) |
| RF005 | **Formatar a leitura em mensagem JSON.** O dispositivo deve converter cada leitura em uma mensagem JSON contendo, no mínimo, device_id, sensor_id, grandeza, valor, unidade, data/hora e classificação de qualidade; quando a leitura for indisponível, o valor deve ser omitido ou nulo, nunca zero. | Alta | Implementado (protótipo físico) |
| RF006 | **Conectar ao broker MQTT e publicar em tópico identificável.** O dispositivo deve conectar-se ao broker MQTT por parâmetros de configuração externos ao código-fonte, restabelecer a sessão automaticamente em caso de falha e publicar cada mensagem em um tópico cuja estrutura identifique o dispositivo de origem e o tipo de dado. | Alta | Implementado (protótipo físico) |
| RF007 | **Receber e interpretar as mensagens.** A plataforma deve assinar os tópicos de dados dos dispositivos, receber as mensagens publicadas e extrair delas device_id, sensor_id, grandeza, valor, unidade, data/hora e classificação de qualidade. | Alta | Implementado (protótipo online) |
| RF008 | **Validar as mensagens recebidas.** A plataforma deve aceitar como leitura apenas mensagens bem formadas, com todos os campos obrigatórios e de dispositivo cadastrado; as demais devem ser rejeitadas, sem interromper o processamento das outras, e registradas com o motivo. | Alta | Implementado (protótipo online) |
| RF009 | **Armazenar as leituras.** A plataforma deve armazenar de forma persistente cada leitura aceita, inclusive as inválidas e indisponíveis, associada ao sensor, ao dispositivo, ao ativo e à propriedade, com grandeza, valor, unidade, data/hora, classificação de qualidade e origem (automática, manual, importada, simulada ou de bancada), sem alterar os valores recebidos. | Alta | Implementado (protótipo online) |
| RF010 | **Cadastrar propriedades e ativos.** A plataforma deve permitir cadastrar propriedades (nome, cliente, localização, número de ocupantes e, opcionalmente, área em m² e horário de ocupação) e, em cada propriedade, os ativos monitorados. | Alta | Parcial (protótipo online): o gestor edita os dados e a planta do prédio pelo painel; novas propriedades e ativos ainda entram pela carga inicial do banco |
| RF011 | **Cadastrar dispositivos e sensores.** A plataforma deve permitir cadastrar dispositivos (nome, tipo, propriedade e ativo monitorado), atribuindo a cada um um device_id único, que não pode ser alterado depois de vinculado a leituras, e cadastrar os sensores de cada dispositivo (sensor_id, grandeza, unidade e faixa de validade). | Alta | Parcial (protótipo online): dispositivos e sensores cadastrados pela carga inicial do banco |
| RF012 | **Identificar e autenticar os usuários.** Cada usuário deve ter um user_id único e autenticar-se antes de acessar o dashboard; o user_id, isoladamente, não constitui autenticação, e as credenciais de um dispositivo não dão acesso à interface de usuário. | Alta | Implementado (protótipo online) |
| RF013 | **Controlar o acesso por perfil.** A plataforma deve prever os perfis técnico, gestor e administrador e permitir a cada usuário acessar apenas as telas, funções e dados (propriedades e ativos) do seu perfil e escopo. | Alta | Implementado (protótipo online): perfis técnico, gestor, analista de sustentabilidade e administrador; a recusa por perfil é verificada pela suíte automatizada do backend (Imagem 39) |
| RF014 | **Exibir o estado atual dos ativos.** O dashboard deve exibir, para cada ativo ou dispositivo, o último valor recebido, o horário da última leitura e a situação de comunicação (com dados recentes ou sem comunicação), atualizando-se automaticamente, sem recarga manual da página. | Alta | Implementado (protótipo online) |
| RF015 | **Exibir as leituras em gráfico de série temporal.** O dashboard deve exibir as leituras de cada sensor em gráfico de série temporal, em período selecionável e filtrável por propriedade, ativo, dispositivo e grandeza, mostrando valor, unidade, data/hora e a origem (dispositivo, sensor e ativo) de cada ponto; leituras inválidas e períodos sem dados devem aparecer de forma distinta, nunca como zero. | Alta | Parcial (protótipo online): histórico por grandeza e período, sem filtro por ativo |
| RF016 | **Exibir o consumo consolidado de água e energia.** O dashboard deve exibir o consumo consolidado de água e de energia por período selecionável e por propriedade ou ativo, com a unidade correspondente; períodos sem leituras válidas devem ser tratados como dado ausente, nunca como consumo zero, informando-se a cobertura dos dados e sinalizando o total como parcial quando houver lacunas. | Alta | Implementado (protótipo online) |
| RF017 | **Comparar o consumo entre propriedades.** O dashboard deve permitir comparar o consumo de água e de energia entre propriedades, para o mesmo período e a mesma grandeza, exibindo também o consumo por ocupante; comparações entre unidades ou períodos incompatíveis não devem ser exibidas. | Alta | Parcial (protótipo online): comparação por EUI, WUI e ocupante; só um prédio tem dados reais, e os outros dois são demonstrativos |
| RF018 | **Oferecer interface móvel ao técnico, focada em alertas.** A plataforma deve oferecer ao técnico uma interface utilizável em dispositivo móvel que apresente os alertas ativos e o estado dos ativos sem exigir gráficos. | Alta | Parcial (protótipo online): tela de chamados responsiva, sem teste em celular |
| RF019 | **Configurar regras de alerta.** O gestor e o administrador devem poder configurar regras de alerta por sensor ou ativo, informando grandeza, condição (acima ou abaixo de um limite), valor-limite e severidade (atenção ou crítico); a plataforma não deve trazer limites embutidos como oficiais. | Alta | Parcial (protótipo online): regras configuráveis pela API, sem tela |
| RF020 | **Gerar alertas a partir das leituras.** A cada leitura válida, a plataforma deve avaliar as regras de alerta do sensor ou do ativo e, se uma condição for satisfeita, gerar um alerta com regra, dispositivo, sensor, ativo, propriedade, valor lido, limite, severidade e data/hora; leituras inválidas ou indisponíveis não devem ser avaliadas. | Alta | Implementado (protótipo online) |
| RF021 | **Exibir alertas ativos e histórico de alertas.** O dashboard deve exibir os alertas ativos e o histórico de alertas aos usuários com permissão sobre o ativo ou a propriedade de origem, ordenados por data e hora. | Alta | Implementado (protótipo online) |
| RF022 | **Notificar os responsáveis na interface da plataforma.** Quando um alerta for gerado, a plataforma deve destacá-lo automaticamente na interface dos responsáveis: os técnicos com escopo sobre o ativo recebem todos os alertas, e os gestores, os de severidade crítica; a notificação não deve se repetir a cada leitura enquanto o alerta permanecer ativo. O envio de aviso ao celular, fora da plataforma, fica como evolução (Seção 1.2). | Alta | Parcial (protótipo online): destaque em tempo real e notificação no navegador; o gestor recebe todos os alertas, não só os críticos |
| RF023 | **Registrar eventos relevantes.** A plataforma deve manter um registro consultável de eventos relevantes (alertas gerados, mensagens rejeitadas, dispositivos sem comunicação e acessos negados), cada um com tipo, origem e data e hora. | Média | Parcial (protótipo online): eventos gravados e consultáveis pela API, sem tela |
| RF024 | **Reenviar as leituras não publicadas após falha de conexão.** O dispositivo deve identificar, no registro local do cartão SD (RF040), as leituras que não puderam ser publicadas por falha de conexão, até um limite configurável, e reenviá-las quando a conexão voltar, preservando a data e a hora originais e identificando-as como reenviadas; ao atingir o limite, deve descartar as mais antigas e registrar a lacuna. | Média | Parcial (protótipo físico): fila em RAM de 60 leituras com reenvio, sem usar o cartão SD; falta observar o reenvio com a rede de volta |
| RF025 | **Oferecer visão consolidada que cruze manutenção e consumo.** O dashboard deve oferecer uma visão que apresente, para a mesma propriedade e o mesmo período, o estado e os alertas dos ativos junto do consumo de energia e de água. | Média | Planejado |
| RF026 | **Comparar o consumo entre períodos.** O dashboard deve permitir comparar o consumo de dois períodos escolhidos pelo usuário, para a mesma propriedade ou ativo e a mesma grandeza, exibindo a diferença absoluta e a percentual; a comparação não deve ser exibida quando um dos períodos não tiver dados. | Média | Planejado |
| RF027 | **Exportar leituras em CSV.** O usuário autorizado deve poder exportar em CSV as leituras do período e do escopo selecionados, com dispositivo, sensor, ativo, valor, unidade, classificação de qualidade, origem e data e hora, restritas ao escopo permitido ao seu perfil. | Média | Implementado (protótipo online) |
| RF028 | **Calcular a intensidade de uso por área (EUI e WUI).** Quando a área da propriedade estiver cadastrada, o dashboard deve calcular e exibir a intensidade de uso de energia (EUI) e de água (WUI) do período, definidas como consumo dividido pela área; a fórmula deve ser confirmada com a JLL. | Média | Implementado (protótipo online): fórmula ainda sem confirmação da JLL |
| RF029 | **Gerenciar usuários.** O administrador deve poder cadastrar usuários, alterar seus perfis e desativá-los, revogando imediatamente o acesso dos desativados. | Média | Parcial (protótipo online): gestão de usuários pela API, sem tela |
| RF030 | **Parametrizar o intervalo de leitura e de publicação.** O intervalo entre leituras e entre publicações deve ser um parâmetro de configuração do dispositivo, alterável sem modificar o código-fonte. | Média | Parcial (protótipo online): intervalo de publicação ajustável de 1 a 60 s pelo painel; o ciclo de leitura segue fixo no firmware, em cerca de 1 s |
| RF031 | **Registrar a ciência de um alerta.** O técnico deve poder registrar a ciência de um alerta ativo, ficando registrados o usuário e a data e hora, sem remover o alerta do histórico. | Média | Implementado (protótipo online) |
| RF032 | **Inserir manualmente leituras de consumo.** O usuário autorizado deve poder inserir manualmente leituras de consumo de água e energia, informando propriedade ou ativo, grandeza, valor, unidade e data e hora; a plataforma deve armazená-las como manuais e usá-las no consolidado e nas regras de alerta como as leituras automáticas. | Baixa | Planejado |
| RF033 | **Importar leituras de consumo por arquivo CSV.** O usuário autorizado deve poder importar leituras de consumo de água e energia a partir de arquivo CSV (por exemplo, planilhas e históricos já existentes), com validação de colunas, tipos e unidades; as linhas inválidas devem ser rejeitadas com o número da linha e o motivo, sem impedir a importação das válidas, e as leituras importadas devem ser armazenadas como importadas. | Baixa | Planejado |
| RF034 | **Imprimir os detalhes de um alerta.** O usuário deve poder imprimir, a partir do computador, os detalhes de um alerta, com ativo, propriedade, valor lido, limite, severidade e data e hora. | Baixa | Planejado |
| RF035 | **Exibir o percentual de dados de consumo capturados automaticamente.** O dashboard deve exibir, por propriedade e período, o percentual de dados de consumo capturados automaticamente em relação ao total de dados de consumo (automáticos, manuais e importados). | Baixa | Implementado (protótipo online) |
| RF036 | **Calcular as grandezas de água e de energia.** A partir das leituras brutas, o dispositivo deve calcular a vazão de água (L/min) e o volume acumulado (L), contando os pulsos do medidor de vazão, e a corrente elétrica eficaz (A) e a potência aparente (VA), a partir do sensor de corrente. | Alta | Implementado (simulador e protótipo físico) |
| RF037 | **Classificar a severidade de cada medição no dispositivo.** O dispositivo deve classificar cada medição (água, energia, temperatura, vibração e sinal Wi-Fi) como normal, atenção ou crítico, comparando-a com limites configuráveis; os valores do Quadro 31 são os limites padrão de referência para água, energia e Wi-Fi. | Alta | Parcial (protótipo físico): água, energia e Wi-Fi classificados; vibração com estado leve ou alta; temperatura sem limite definido (RN06) |
| RF038 | **Sinalizar a severidade geral no LED.** O dispositivo deve indicar no LED RGB a pior severidade entre as medições (verde para normal, amarelo para atenção e vermelho piscando para crítico), atualizando a cor assim que a severidade mudar. | Alta | Parcial (protótipo físico): o LED segue a água, a energia e as falhas de hardware |
| RF039 | **Exibir o estado local no display em telas alternadas.** O dispositivo deve exibir no LCD cinco telas, Wi-Fi (estado e intensidade do sinal), Água (estado, vazão e volume), Energia (estado, corrente e potência), SD (estado da gravação e número de registros) e Ambiente (temperatura, umidade e vibração), esta última incluída na Sprint 4, e alternar entre elas, em ordem circular, a cada acionamento do botão de modo. | Alta | Implementado (protótipo físico) |
| RF040 | **Registrar as leituras no cartão SD.** O dispositivo deve gravar continuamente no cartão SD, em arquivo CSV com cabeçalho, uma linha por intervalo de registro com as medições, a severidade geral e o momento da leitura, mesmo sem conexão com a rede; se o cartão falhar, deve sinalizar o erro e tentar remontá-lo, sem interromper as demais funções. | Alta | Implementado (simulador e protótipo físico) |
| RF041 | **Medir o sinal Wi-Fi e detectar a desconexão.** O dispositivo deve medir continuamente a intensidade do sinal Wi-Fi (RSSI, em dBm) e detectar a perda de conexão, fornecendo esses dados à classificação de severidade (RF037) e à tela Wi-Fi do LCD (RF039). | Média | Implementado (simulador e protótipo físico) |
| RF042 | **Executar a verificação de inicialização.** Ao ser ligado, o dispositivo deve testar as três cores do LED e verificar, item a item, o cartão SD, os sensores de água e de energia e a conexão Wi-Fi, exibindo no LCD o resultado de cada item e seguindo para a operação mesmo que algum item falhe. | Média | Implementado (simulador e protótipo físico) |
| RF043 | **Alertar a falta de comunicação de um dispositivo.** Quando um dispositivo ficar sem enviar mensagens válidas além do tempo de tolerância, a plataforma deve gerar um alerta de falta de comunicação, com dispositivo, ativo, propriedade e horário da última leitura recebida, e destacá-lo aos técnicos responsáveis. | Média | Implementado (protótipo online): alerta aberto pelo watchdog do backend após mais de 3 intervalos sem leitura válida (15 s no padrão) |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;Nos protótipos físicos das Sprints 2 e 3, os sensores de temperatura e de vibração previstos no RF001 ainda não estavam montados. Na Sprint 4, a bancada recebeu o módulo BMP280, que mede a temperatura, e o sensor de vibração HW-072, no lugar do GY-521 planejado antes. As duas grandezas passaram a ser lidas e publicadas (CT87 a CT90). O RF001 continua parcial só porque o BMP280 não mede umidade. A troca pelo BME280 ficou fora do escopo da prova de conceito; quando ela for feita, o firmware reconhece o sensor sozinho e passa a ler também a umidade.

&ensp;Na Sprint 4, a plataforma (*backend*, banco de dados e painel web) passou a receber as leituras do nó pelo broker. Por isso, os requisitos de recepção, validação, armazenamento, acesso, alertas e comandos (RF007 a RF009, RF012 a RF014, RF020, RF021, RF031 e RF043) mudaram para *Implementado (protótipo online)*, com os testes da Seção 3.4.4. Na Sprint 5, o painel passou a usar os dados reais do banco, e o consumo consolidado, a exportação em CSV, o EUI, o WUI e o percentual de captura automática (RF016, RF027, RF028 e RF035) também mudaram para implementados (CT111, CT112 e CT114). No fechamento do projeto, são 24 requisitos implementados, 14 parciais e 5 planejados.

### 3.3.2. Regras de Negócio (sprints 1 a 5)

&ensp;As regras de negócio (RNs) definem as condições, os limites e as restrições que a solução deve seguir para validar as leituras, classificar a severidade, gerar alertas, consolidar o consumo e controlar o acesso. Cada regra é escrita de forma testável e indica os requisitos funcionais (Seção 3.3.1) que governa.

&ensp;Os limites numéricos citados são valores padrão, configuráveis conforme a RN06, e serão validados com a JLL. Nesta versão, as regras foram alinhadas aos requisitos funcionais atualizados e ao protótipo: as RN06 a RN09 passam a usar as severidades *atenção* e *crítico* e as faixas do Quadro 31, e as RN23 a RN27 cobrem as funções locais do dispositivo e o panorama diário pedido pela JLL para os gestores. A numeração anterior foi mantida para preservar a rastreabilidade. O Quadro 9 especifica as 27 regras e os requisitos funcionais que cada uma governa.

<div align="center">
<sup>Quadro 9 - Especificação das Regras de Negócio da Solução IoT</sup>
</div>

| ID | Descrição | RF associado |
| :--- | :--- | :--- |
| **RN01** | **Vínculo cadastral obrigatório:** a plataforma só aceita uma leitura se o `device_id` e o `sensor_id` estiverem cadastrados e vinculados a um ativo e a uma propriedade. Leituras sem identificação ou de dispositivos desconhecidos são rejeitadas e registradas com o motivo. | RF002, RF007, RF008, RF010, RF011, RF023 |
| **RN02** | **Referência temporal:** toda leitura deve ter a data e a hora da coleta no dispositivo. Leituras sem referência de tempo confiável são sinalizadas como tal e ficam fora de gráficos, séries temporais e consolidados por período. | RF002, RF005, RF007, RF009, RF015, RF016, RF040 |
| **RN03** | **Unidades padronizadas:** todo valor deve vir com sua unidade (°C, % de umidade, pulsos/s para a vibração, A, V, VA, L/min, L, kWh, m³ ou dBm). Desde a Sprint 4, a vibração é medida pelo HW-072 em pulsos por segundo, e não mais em m/s²; com o BMP280 consolidado na POC (`#199`), a umidade é publicada como `null` com qualidade `indisponivel` (`RN12`), ficando o BME280 como próximo passo. Grandezas com unidades diferentes não podem ser somadas, consolidadas ou comparadas sem conversão explícita e documentada. | RF001, RF005, RF009, RF011, RF016, RF017, RF027, RF036 |
| **RN04** | **Validação da mensagem:** mensagens sem formato válido, sem algum dos campos obrigatórios (`device_id`, `sensor_id`, `grandeza`, `valor`, `unidade`, `timestamp` e `qualidade`) ou com valor não numérico são rejeitadas na ingestão e registradas com o motivo, sem interromper o processamento das demais. | RF005, RF007, RF008, RF023 |
| **RN05** | **Rastreabilidade hierárquica:** toda leitura aceita mantém o vínculo sensor → dispositivo → ativo → propriedade. Gráficos, consolidados, alertas e exportações devem permitir filtrar por qualquer um desses níveis. | RF009, RF010, RF011, RF014, RF015, RF016, RF020, RF021, RF025, RF027 |
| **RN06** | **Limites configuráveis com valores padrão:** os limites de atenção e de crítico de cada sensor ou ativo, e as metas de consumo de água e energia, são parâmetros configuráveis, nunca constantes do código-fonte. Na plataforma, só o gestor e o administrador podem alterá-los; no dispositivo, são parâmetros de configuração, com os valores do Quadro 31 como padrão para água, energia e Wi-Fi. Enquanto um sensor não tiver limite configurado, como os de temperatura e vibração até a definição com a JLL, suas leituras são registradas, mas não geram alerta. | RF011, RF019, RF020, RF030, RF037 |
| **RN07** | **Severidade dos alertas na plataforma:** a cada leitura válida, a plataforma compara o valor com os limites do sensor. Gera alerta *crítico* na primeira leitura acima do limite crítico e alerta de *atenção* quando o limite de atenção é ultrapassado em 3 leituras válidas consecutivas (quantidade configurável), para evitar alertas falsos por oscilação. O alerta registra regra, dispositivo, sensor, ativo, propriedade, valor lido, limite, severidade e data e hora. Vale para todas as grandezas, inclusive temperatura e vibração dos ativos de climatização. | RF014, RF019, RF020, RF021, RF034, RF037 |
| **RN08** | **Água e vazamentos:** com os limites padrão do Quadro 31, vazão abaixo de 0,2 L/min é tratada como parada; de 0,2 a 3 L/min, como fluxo lento contínuo, indício de vazamento (*atenção*); acima de 18 L/min, como indício de rompimento de tubulação (*crítico*). Quando a propriedade tiver horário de ocupação cadastrado, vazão acima de 0,2 L/min fora desse horário por mais de 30 min seguidos (tempo configurável) gera alerta *crítico* de suspeita de vazamento. O consumo acumulado da propriedade acima da meta do período gera alerta de *atenção*. | RF001, RF010, RF016, RF019, RF020, RF025, RF036, RF037 |
| **RN09** | **Energia, sobrecarga e demanda:** com os limites padrão do Quadro 31, para um circuito de 20 A, corrente de até 16 A é normal; de 16 a 20 A, acima de 80 % da capacidade do disjuntor, gera *atenção*. A corrente acima do limite nominal do circuito (padrão de 20 A) ou a potência acima da demanda máxima configurada para o quadro ou ativo gera *crítico*, para prevenir desarmes de disjuntores e sobretaxas de demanda na fatura de energia. O consumo acumulado acima da meta do período gera alerta de *atenção*. | RF001, RF016, RF019, RF020, RF025, RF036, RF037 |
| **RN10** | **Leituras inválidas:** leituras fora da faixa de validade do sensor ou não numéricas são classificadas como inválidas. Elas são guardadas para diagnóstico, mas não geram alertas nem entram em médias, gráficos de consumo ou totais. | RF001, RF003, RF005, RF008, RF009, RF015, RF020 |
| **RN11** | **Falha de comunicação:** os intervalos de leitura e de publicação são configuráveis (publicação padrão de 5 s). Se a plataforma ficar mais de 3 intervalos de publicação (quantidade configurável) sem receber mensagem válida de um dispositivo, o ativo passa para "sem comunicação", o evento é registrado e é gerado um alerta de falta de comunicação, de severidade *atenção*, para os técnicos responsáveis. O último valor recebido é exibido com seu horário, nunca como valor atual. | RF006, RF014, RF021, RF023, RF030, RF043 |
| **RN12** | **Dado ausente nunca vira zero:** leituras não obtidas, por falha no sensor ou na rede, são registradas como indisponíveis (valor nulo). Gráficos e consolidados mostram esses períodos como lacuna, e nunca como consumo zero ou equipamento desligado. | RF001, RF003, RF005, RF009, RF015, RF016, RF025, RF026 |
| **RN13** | **Cobertura e consumo parcial:** todo consolidado de consumo informa a cobertura do período (leituras válidas recebidas ÷ leituras esperadas × 100, sendo as esperadas a duração do período dividida pelo intervalo de publicação). Com cobertura abaixo de 100 %, o total é exibido como "consumo parcial", junto com a cobertura. | RF016, RF025, RF026, RF035 |
| **RN14** | **Comparabilidade e indicadores:** comparações entre propriedades ou períodos exigem a mesma grandeza, unidades compatíveis e o mesmo intervalo de tempo. A comparação entre propriedades usa, por padrão, o consumo por ocupante (consumo ÷ número de ocupantes cadastrado). EUI e WUI (consumo ÷ área em m²) só são calculados para propriedades com área cadastrada. | RF010, RF016, RF017, RF026, RF028 |
| **RN15** | **Notificação e encerramento de alertas:** ao ser gerado, o alerta é destacado na interface dos responsáveis: técnicos com escopo sobre o ativo recebem todos os alertas, e gestores, só os críticos. Enquanto o alerta estiver ativo, a notificação não se repete a cada leitura; ela só é refeita se a severidade piorar. O alerta é encerrado quando 3 leituras válidas consecutivas voltam ao normal, e permanece no histórico. | RF018, RF020, RF021, RF022, RF023 |
| **RN16** | **Ciência do alerta:** o técnico responsável pode registrar ciência de um alerta ativo. O registro guarda o `user_id` e a data e hora, muda o status para "ciente" e não remove o alerta da lista de ativos nem do histórico. A ciência não abre ordem de serviço, função que continua no sistema de ordens de serviço já usado pela JLL. | RF018, RF021, RF023, RF031 |
| **RN17** | **Reenvio após falha de conexão:** sem conexão, as leituras gravadas no cartão SD (RN26) que não foram publicadas ficam marcadas como pendentes, até o limite configurado (padrão de 30 min de leituras). Ao reconectar, o dispositivo reenvia as pendentes com a data e a hora originais e a marcação "reenviada". Se o limite for atingido, as mais antigas deixam de ser reenviadas e a lacuna é registrada. | RF004, RF006, RF009, RF023, RF024, RF040 |
| **RN18** | **Acesso por perfil e escopo:** o técnico acessa só os ativos e alertas do seu escopo, pela interface móvel ou web, e não configura regras. O gestor acessa os consolidados, as comparações, os indicadores, a exportação e as regras de alerta das propriedades do seu escopo. A analista de sustentabilidade tem perfil próprio, que consulta e exporta os indicadores de consumo, sem configurar regras nem enviar comandos. O administrador gerencia usuários e cadastros. Tentativas de acesso fora do perfil ou do escopo são bloqueadas e registradas. | RF012, RF013, RF018, RF019, RF021, RF023, RF027, RF029 |
| **RN19** | **Credenciais separadas:** credenciais de dispositivo não dão acesso à interface de usuário, e credenciais de usuário não publicam leituras. O `user_id` sozinho não comprova identidade: o acesso exige autenticação. | RF006, RF008, RF011, RF012, RF013, RF023 |
| **RN20** | **Dados manuais e importados:** leituras inseridas manualmente ou importadas por CSV são validadas quanto a propriedade, ativo, grandeza, unidade, valor numérico e data e hora. Linhas inválidas são recusadas com o número da linha e o motivo, sem impedir a importação das válidas. Os dados aceitos são marcados como `manual` ou `importada`. | RF009, RF016, RF023, RF025, RF032, RF033, RF035 |
| **RN21** | **Exportação fiel:** o CSV exportado reproduz os dados armazenados no período e no escopo do usuário, com dispositivo, sensor, ativo, valor, unidade, data e hora, qualidade e origem. Períodos sem leitura ficam com o campo vazio, nunca zero. | RF009, RF013, RF015, RF016, RF027 |
| **RN22** | **Dados simulados:** leituras, eventos e relatórios de simulação ou de bancada são marcados com a origem `simulada` (simulação) ou `bancada_fisica` (ensaios com o protótipo físico), e essa marcação aparece em gráficos e exportações, para que dados de teste não se misturem às medições reais das propriedades da JLL. | RF009, RF014, RF015, RF025, RF027 |
| **RN23** | **Severidade geral no dispositivo:** a severidade geral do dispositivo é a pior entre suas medições (crítico > atenção > normal). O LED mostra verde para normal, amarelo para atenção e vermelho piscando para crítico, e muda no ciclo seguinte à mudança de severidade, mesmo sem conexão com a rede. A medição que causou a severidade aparece na tela correspondente do LCD. | RF037, RF038, RF039 |
| **RN24** | **Qualidade do sinal Wi-Fi:** com RSSI de −67 dBm ou mais, o sinal é estável (normal); de −68 a −85 dBm, instável (*atenção*); abaixo de −85 dBm ou sem conexão, crítico. As faixas são um critério do grupo e serão validadas com medições nos prédios (Seção 3.3.3.9). | RF004, RF037, RF038, RF041 |
| **RN25** | **Falha na inicialização:** a falha de um item da verificação de inicialização (cartão SD, sensores ou Wi-Fi) é exibida no LCD e registrada, mas não impede a operação. As leituras do sensor com falha são marcadas como indisponíveis, e, se o cartão SD falhar, o dispositivo tenta remontá-lo a cada gravação. | RF003, RF023, RF040, RF042 |
| **RN26** | **Registro local contínuo:** o dispositivo grava no cartão SD uma linha a cada intervalo de registro (padrão de 1 s), com as medições, a severidade geral e o momento da leitura, com ou sem conexão. O arquivo serve como cópia de segurança e como fonte do reenvio da RN17. | RF024, RF040 |
| **RN27** | **Panorama diário do gestor:** para o perfil gestor, o consolidado de consumo e a visão que cruza manutenção e consumo abrem com o período padrão do dia anterior, das 00:00 às 23:59 no fuso horário da propriedade, mostrando o consumo de água e de energia do dia, a cobertura dos dados (RN13) e os alertas gerados no período. O gestor pode trocar o período; a escolha não altera o padrão dos acessos seguintes. | RF016, RF021, RF025 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

### 3.3.3. Requisitos Não Funcionais - 8 Eixos de Trabalho mapeados à ISO/IEC 25010 (sprints 2 a 5)

&ensp;Os requisitos funcionais (Seção 3.3.1) dizem *o que* o sistema faz. Os requisitos não funcionais (RNFs) dizem *o quão bem* ele faz. Por exemplo, "enviar a leitura do sensor" é uma função; "enviar em menos de 15 segundos" é um RNF. Para não esquecer nenhum aspecto de qualidade, os RNFs foram organizados em oito eixos de trabalho do grupo (usabilidade, confiabilidade, desempenho, suportabilidade, segurança, capacidade, restrições de design e organizacionais), e cada RNF do produto foi mapeado para uma característica da norma ISO/IEC 25010<sup>[21](#ref21)</sup>, que descreve a qualidade de um produto de software (Seção 3.3.3.10). O RNF25 e o RNF26 ficam fora desse mapeamento, porque são regras de processo do grupo.

&ensp;Os RNFs partem do que o firmware e o hardware do protótipo já exigem: ESP32 com Wi-Fi<sup>[45](#ref45)</sup>, MicroSD, LCD I²C e sensores YF-S201<sup>[48](#ref48)</sup>, SCT-013<sup>[47](#ref47)</sup>, BME280<sup>[46](#ref46)</sup> e GY-521<sup>[49](#ref49)</sup>. Na Sprint 4, a bancada passou a usar o BMP280<sup>[62](#ref62)</sup>, que mede só a temperatura, e o sensor de vibração HW-072<sup>[88](#ref88)</sup> no lugar do GY-521. Cada RNF tem um número único (RNF01 a RNF27) e é descrito por cinco campos: o **requisito**, a **métrica / critério de teste** (o número que diz se passou ou não), a **justificativa** (por que ele existe), a **forma de verificação** (como será testado) e os **RFs e RNs** a que se liga.

&ensp;As metas numéricas são **moderadas**, pensadas para um ambiente difícil. Muitos nós ficarão em subsolos e casas de máquinas, onde o concreto e o metal enfraquecem o sinal de Wi-Fi. O firmware classifica o sinal pela potência recebida (RSSI, em dBm; quanto mais negativo, mais fraco): a partir de −67 dBm é *estável*, de −68 a −85 dBm é *instável* e abaixo de −85 dBm é *crítico*<sup>[45](#ref45)</sup>. Assumiu-se que esses locais ficam na faixa instável, mas essa premissa ainda não foi medida nos prédios. Por isso, **as metas numéricas são estimativas iniciais (sprint 2), e não valores definitivos**. Cada uma foi calculada a partir de dados do projeto ou apoiada em norma, e a Seção 3.3.3.9 mostra a origem de cada uma e como ela será validada até a sprint 5. Nas metas de tempo, "p95" significa que 95 % das medições ficam dentro do limite.

&ensp;Nenhum RNF altera ou contradiz os requisitos funcionais e as regras de negócio vigentes: eles apenas fixam o nível de qualidade com que são atendidos. A relação entre requisitos, regras e testes fica na Matriz de Rastreabilidade (Seção 3.3.4).

#### 3.3.3.1 Usabilidade (USAB)

&ensp;Usabilidade mede se as pessoas conseguem usar o sistema sem esforço. Aqui o cuidado maior é com o técnico, que trabalha em campo, pelo celular, e precisa enxergar os alertas rapidamente. O Quadro 10 reúne os RNFs desse eixo.

<div align="center">
<sup>Quadro 10 - Requisitos não funcionais de usabilidade</sup>
</div>

| ID | Requisito | Métrica / critério de teste | Justificativa | Forma de verificação | RF/RN |
|---|---|---|---|---|---|
| RNF01 | O dashboard e a interface móvel devem funcionar em tela de computador e de celular, sem rolagem horizontal. | Telas sem rolagem horizontal em larguras de 360 px, 768 px e 1920 px; da tela de login à lista de alertas ativos em no máximo 2 toques ou cliques. | O técnico atua em campo, pelo celular, e precisa ver os alertas sem navegar por gráficos. | Teste manual no navegador (modo dispositivo) nas 3 larguras e contagem de toques no fluxo login → alertas. | RF014, RF018, RF021 |
| RNF02 | O estado de cada ativo e a severidade dos alertas devem ser reconhecíveis sem depender só da cor. | Cada nível (normal, atenção, crítico) apresentado com cor, texto e ícone; contraste mínimo de 4,5:1 nos textos (WCAG 2.1, nível AA)<sup>[52](#ref52)</sup>. | Pessoas com dificuldade de enxergar cores, ou com tela de baixo brilho em local escuro, precisam distinguir os níveis. O protótipo já combina LED RGB e texto no LCD. | Inspeção visual dos 3 níveis e medição do contraste com verificador de contraste WCAG. | RF019, RF020, RF021 |
| RNF03 | O display do dispositivo deve mostrar o estado local de forma legível, sem consulta externa. | LCD 16x2 com 5 telas (Wi-Fi, Água, Energia, SD e, desde a Sprint 4, Ambiente), no máximo 16 caracteres por linha; LED RGB indicando a severidade geral em 3 níveis. | Permite ao técnico diagnosticar o nó no local, sem notebook ou celular, o que importa onde não há sinal. | Teste no simulador Wokwi, percorrendo as 4 telas da época e as 3 cores do LED; no protótipo físico, a tela Ambiente foi conferida no CT88. | RF001, RF004 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### 3.3.3.2 Confiabilidade (CONF)

&ensp;Confiabilidade mede se o sistema continua funcionando quando algo dá errado. Em subsolos, o Wi-Fi cai com frequência. Por isso o nó precisa voltar sozinho, guardar as leituras enquanto está sem rede e nunca inventar um valor. O Quadro 11 reúne os RNFs desse eixo.

<div align="center">
<sup>Quadro 11 - Requisitos não funcionais de confiabilidade</sup>
</div>

| ID | Requisito | Métrica / critério de teste | Justificativa | Forma de verificação | RF/RN |
|---|---|---|---|---|---|
| RNF04 | O dispositivo deve retomar a operação sozinho após perda de Wi-Fi ou de conexão com o broker. | Reconexão automática, sem reinício manual, em até 2 min após o sinal voltar a pelo menos −85 dBm, em 9 de 10 quedas simuladas. | Subsolos e casas de máquinas têm sinal fraco e quedas frequentes; a coleta não pode depender de alguém reiniciar o nó. | Teste em bancada ou no Wokwi: cortar a rede 10 vezes e cronometrar o tempo até a publicação voltar. | RF004, RF006, RN17 |
| RNF05 | As leituras feitas durante uma falha de conexão de até 30 min devem ser preservadas e reenviadas após a reconexão. | Pelo menos 99 % das leituras de uma queda de até 30 min reenviadas após a reconexão, com data e hora originais e marcação de reenviada; ao encher o buffer, a lacuna é registrada. | Em 30 min, com 1 linha por segundo, o buffer guarda cerca de 1.800 linhas, o que cabe com folga no MicroSD e cobre as quedas esperadas. | Teste em bancada: desligar a rede por 30 min e comparar a contagem de leituras do cartão SD com a do banco de dados. | RF024, RN12, RN17 |
| RNF06 | A falha de um sensor ou do cartão SD não deve parar o dispositivo nem gerar valor falso. | Com um sensor desconectado, as demais leituras seguem sendo publicadas e a desse sensor é marcada como indisponível (nunca 0); o nó opera 48 h seguidas sem travar nem reiniciar. | O dado ausente não pode ser confundido com consumo zero (RN12), senão o consolidado fica errado. | Ensaio de bancada de 48 h com um sensor desconectado, conferindo os registros e os reinícios. | RF001, RF003, RN10, RN12 |
| RNF07 | Os nós em locais de baixo sinal devem entregar a maior parte das leituras esperadas. | Cobertura de dados de pelo menos 95 % por dia e por nó, com sinal entre −67 e −85 dBm; cobertura = leituras válidas recebidas ÷ leituras esperadas × 100 (RN13). | Em subsolos o sinal costuma ficar na faixa instável; a meta aceita lacunas pequenas, sem exigir sinal perfeito. | Cálculo da cobertura em 24 h de operação com sinal na faixa instável (botão amarelo do Wokwi ou local real). | RF016, RN12, RN13 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### 3.3.3.3 Desempenho (DES)

&ensp;Desempenho mede a rapidez do sistema. As metas têm dois valores porque, com sinal fraco, as mensagens demoram mais para chegar. O alerta no próprio nó independe da rede e por isso é o mais rápido. O Quadro 12 reúne os RNFs desse eixo.

<div align="center">
<sup>Quadro 12 - Requisitos não funcionais de desempenho</sup>
</div>

| ID | Requisito | Métrica / critério de teste | Justificativa | Forma de verificação | RF/RN |
|---|---|---|---|---|---|
| RNF08 | A leitura de um sensor deve chegar ao dashboard em tempo compatível com o sinal do local. | Latência da leitura ao dashboard: p95 < 15 s com RSSI ≥ −67 dBm e p95 < 60 s com RSSI entre −68 e −85 dBm (p95: 95 % das mensagens chegam dentro desse tempo). | Com sinal fraco há mais retransmissões e atraso; a meta é escalonada pelas faixas de sinal do firmware. | Comparar a hora da leitura (no nó) com a hora de exibição no dashboard em 100 mensagens por faixa de sinal. | RF006, RF007, RF014 |
| RNF09 | O nó deve ler, exibir e publicar em intervalos definidos e estáveis. | Leitura de sensores, LCD e LED a cada 350 ms (± 10 %); 1 linha por segundo no CSV do MicroSD; publicação ao broker a cada 5 s por padrão, configurável de 1 a 60 s. | São os intervalos do firmware do protótipo; 5 s equilibra atualização e uso da rede fraca. | Medição dos intervalos com o monitor serial e conferência dos carimbos de tempo do CSV em 10 min de operação. | RF001, RF030 |
| RNF10 | O alerta deve aparecer no local de imediato e chegar à equipe em tempo moderado. | Alerta local (LED e LCD) em até 1 s após a leitura, sem depender da rede; notificação à equipe com p95 < 30 s com RSSI ≥ −67 dBm e p95 < 2 min na faixa instável. | Em subsolos, o alerta local garante a resposta mesmo sem conexão; a notificação remota acompanha o sinal. | Forçar valores acima do limite no Wokwi e cronometrar o aparecimento do alerta no nó e a chegada da notificação. | RF020, RF022, RN07, RN08, RN09 |
| RNF11 | As telas do dashboard devem carregar em tempo aceitável. | Carregamento do gráfico de 24 h de um sensor em p95 < 5 s. | O dashboard é usado em escritório ou no celular, fora do subsolo; a meta é moderada, e um gráfico lento afasta o gestor. | Medição do tempo de carregamento nas ferramentas do navegador, em 20 aberturas do gráfico. | RF015, RF016 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### 3.3.3.4 Suportabilidade (SUP)

&ensp;Suportabilidade mede a facilidade de consertar, mudar e ampliar o sistema. Quanto mais nós a JLL instalar, mais importante será trocar configurações sem mexer no código. O Quadro 13 reúne os RNFs desse eixo.

<div align="center">
<sup>Quadro 13 - Requisitos não funcionais de suportabilidade</sup>
</div>

| ID | Requisito | Métrica / critério de teste | Justificativa | Forma de verificação | RF/RN |
|---|---|---|---|---|---|
| RNF12 | O intervalo de leitura, os parâmetros de rede e as credenciais devem poder ser alterados sem recompilar o código. | Alteração feita por arquivo ou painel de configuração, sem novo envio do firmware; 0 credenciais no código-fonte versionado. | Hoje o SSID e a senha estão no código do protótipo, o que não funciona para vários nós e expõe a senha. | Mudar o intervalo e a rede e ver o efeito sem recompilar; busca por senhas no repositório. | RF004, RF006, RF030, RN11 |
| RNF13 | O firmware e a plataforma devem ser modulares e documentados. | Firmware dividido em classes de responsabilidade única (Quadro 30); 100 % das funções públicas comentadas; 100 % dos RFs com caso de teste previsto na RTM. | Facilita a manutenção e a evolução por outras equipes. | Revisão de código no merge request e conferência da RTM (Seção 3.3.4). | RTM (Seção 3.3.4) |
| RNF14 | A plataforma deve permitir incluir novos dispositivos e sensores sem alterar o código. | Cadastro de um novo nó pelo dashboard em até 10 min, sem nova versão do sistema. | A JLL tem várias propriedades e a lista de ativos vai crescer. | Cronometrar o cadastro de um nó novo, feito por uma pessoa que não participou do desenvolvimento. | RF010, RF011 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### 3.3.3.5 Segurança (SEG)

&ensp;Segurança mede se só as pessoas certas veem os dados e se os dados estão protegidos no caminho. Como o sistema trata dados de consumo dos clientes da JLL, a conexão precisa ser criptografada e o acesso, controlado por perfil. O Quadro 14 reúne os RNFs desse eixo.

<div align="center">
<sup>Quadro 14 - Requisitos não funcionais de segurança</sup>
</div>

| ID | Requisito | Métrica / critério de teste | Justificativa | Forma de verificação | RF/RN |
|---|---|---|---|---|---|
| RNF15 | A comunicação entre dispositivo, broker e dashboard deve ser criptografada. | MQTT<sup>[18](#ref18)</sup> sobre TLS 1.2 ou superior<sup>[53](#ref53)</sup> e HTTPS; 0 conexões em texto puro aceitas. | Os dados de consumo e de ativos da JLL são sensíveis e passam por redes compartilhadas. | Tentar conectar sem TLS (deve ser recusado) e inspecionar o tráfego com um analisador de pacotes. | RF006, RF007, RN19 |
| RNF16 | O acesso deve exigir autenticação e respeitar o perfil e o escopo do usuário. | Senhas guardadas com hash e sal; sessão expira após 30 min sem uso; 100 % das tentativas fora do escopo são negadas e registradas. | O técnico só pode ver os ativos do seu escopo (RN18), e senhas em texto aberto expõem toda a plataforma. | Testes de acesso com 3 perfis, tentando abrir telas e dados fora do escopo; conferência do hash no banco. | RF012, RF013, RF023, RN18, RN19 |
| RNF17 | O tratamento de dados pessoais deve seguir a LGPD<sup>[11](#ref11)</sup>. | Só os dados da Seção 3.1.6 são coletados; o acesso de um usuário desativado é revogado em até 1 min. | O cadastro de usuários envolve nome e e-mail, que são dados pessoais. | Comparar os campos do cadastro com a Seção 3.1.6 e cronometrar a revogação de acesso de um usuário desativado. | RF029 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### 3.3.3.6 Capacidade (CAP)

&ensp;Capacidade mede quanto o sistema aguenta: dispositivos, dados guardados e usuários ao mesmo tempo. Os números do Quadro 15 são os do piloto, sem superdimensionar, e podem crescer depois.

<div align="center">
<sup>Quadro 15 - Requisitos não funcionais de capacidade</sup>
</div>

| ID | Requisito | Métrica / critério de teste | Justificativa | Forma de verificação | RF/RN |
|---|---|---|---|---|---|
| RNF18 | A plataforma deve suportar o volume de leituras do MVP. | 20 nós, cada um com 5 sensores e 1 leitura a cada 5 s, ou seja, 20 mensagens por segundo, com 0 mensagens perdidas. | Dimensiona o broker e o banco para o piloto em algumas propriedades. | Teste de carga com 20 publicadores simulados por 10 min, comparando mensagens enviadas e gravadas. | RF007, RF009 |
| RNF19 | O armazenamento deve guardar o histórico necessário às análises e à exportação. | Retenção mínima de 6 meses de leituras consultáveis; buffer local de 30 min por nó, em MicroSD de no mínimo 4 GB. | Cobre a comparação entre períodos no piloto; a retenção pode aumentar depois. | Consultar dados com 6 meses de histórico (reais ou sintéticos) e conferir o espaço usado no cartão SD. | RF009, RF024, RF026, RF027 |
| RNF20 | O dashboard deve atender vários usuários ao mesmo tempo sem perder desempenho. | 10 usuários simultâneos mantendo o tempo do RNF11 (p95 < 5 s). | É a quantidade de gestores e técnicos prevista para o piloto. | Teste de carga com 10 sessões simultâneas abrindo o gráfico de 24 h. | RF013, RF014 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### 3.3.3.7 Restrições de Design (REST)

&ensp;Restrições de design são escolhas já decididas que o projeto precisa respeitar, como o hardware, o protocolo e a energia disponível. Elas não são metas de qualidade, e sim limites dentro dos quais o sistema é construído. O Quadro 16 reúne os RNFs desse eixo.

<div align="center">
<sup>Quadro 16 - Requisitos não funcionais de restrições de design</sup>
</div>

| ID | Requisito | Métrica / critério de teste | Justificativa | Forma de verificação | RF/RN |
|---|---|---|---|---|---|
| RNF21 | O nó deve usar o ESP32 e os sensores definidos para o MVP. | Hardware conforme o Quadro 3; nenhum pino de entrada do ESP32 acima de 3,6 V<sup>[45](#ref45)</sup>, com divisor de 10 kΩ / 20 kΩ no sensor de vazão e conversor de nível lógico no LCD. | É a lista de materiais definida para o protótipo, e tensão acima do limite danifica a placa. | Conferência do circuito com o Quadro 3 e medição da tensão nos pinos com multímetro. | RF001 |
| RNF22 | O sinal Wi-Fi deve ser verificado no local antes da instalação de cada nó. | Medição prévia do sinal com RSSI mínimo de −85 dBm no ponto do nó; abaixo disso, instalar ponto de acesso ou repetidor. | Subsolos têm concreto e metal que enfraquecem o sinal, e abaixo de −85 dBm o firmware já classifica a conexão como crítica. | Registro do RSSI medido (em dBm) de cada ponto de instalação, em planilha ou no checklist de instalação. | RF004, RF006 |
| RNF23 | O dispositivo deve se comunicar por Wi-Fi e MQTT, com mensagens em JSON. | 100 % das mensagens publicadas em JSON com os campos mínimos da RN04, enviadas a um broker MQTT. | É o protocolo definido na solução e o que a plataforma espera receber. | Script que valida 100 mensagens capturadas no broker contra os campos obrigatórios. | RF005, RF006, RN04 |
| RNF24 | O consumo elétrico do nó deve caber numa fonte comum. | Alimentação por fonte de 5 V / 1 A ou cabo USB; corrente máxima de 500 mA por nó. | Os nós ficam em quadros e casas de máquinas e usam fontes comuns. | Medição da corrente com medidor USB durante 10 min, incluindo o envio por Wi-Fi. | RF001 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### 3.3.3.8 Organizacionais (ORG)

&ensp;Os requisitos organizacionais vêm das regras de trabalho do grupo, do Inteli e da JLL, e não da tecnologia. Eles garantem que o trabalho seja rastreável, documentado e dentro do escopo combinado. O Quadro 17 reúne os RNFs desse eixo.

<div align="center">
<sup>Quadro 17 - Requisitos não funcionais organizacionais</sup>
</div>

| ID | Requisito | Métrica / critério de teste | Justificativa | Forma de verificação | RF/RN |
|---|---|---|---|---|---|
| RNF25 | O desenvolvimento deve seguir o fluxo de versionamento adotado pelo grupo. | 100 % das alterações em branch própria, com revisão e aprovação de um revisor antes do merge na `develop`; 100 % dos commits no padrão Conventional Commits<sup>[54](#ref54)</sup>. | Garante rastreabilidade do trabalho e que nenhuma mudança entre sem ser revisada. | Conferência do histórico e dos merge requests do GitLab ao final de cada sprint. | - |
| RNF26 | A documentação deve seguir o padrão do projeto e ser revisada a cada sprint. | 1 revisão por sprint dos requisitos, regras e arquitetura; 100 % dos quadros e figuras com legenda e fonte; referências numeradas entre colchetes. | A documentação é um entregável avaliado, e requisitos desatualizados levam a testes errados. | Lista de conferência aplicada ao documento antes de cada entrega. | RTM (Seção 3.3.4) |
| RNF27 | O produto deve respeitar o escopo definido com a JLL e a separação entre dados reais e simulados. | 100 % das leituras de simulação marcadas com origem `simulada` e das leituras de bancada com origem `bancada_fisica`; nenhuma função fora do MVP sem validação da JLL. | A JLL define o escopo e as regras de uso dos dados; dados de teste não podem entrar nos relatórios como reais. | Amostra de 50 leituras de bancada conferida no banco e no CSV exportado; revisão do escopo com a JLL. | RN22 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### 3.3.3.9 Fundamentação das metas e plano de validação

&ensp;As metas dos Quadros 10 a 17 são **estimativas iniciais**, mas não foram escolhidas ao acaso. Cada uma nasce de um dado do próprio projeto (o firmware, a lista de materiais, as regras de negócio), de um cálculo simples ou de uma norma. O Quadro 18 mostra, meta por meta, de onde ela vem e o que falta para confirmá-la. A coluna "Base" usa três níveis: **Norma ou datasheet** (vem de documento técnico, portanto é firme), **Projeto ou cálculo** (vem de um valor já usado no protótipo ou de uma conta, firme enquanto o valor de partida não mudar) e **Estimativa** (vem de uma suposição razoável que ainda precisa de medição ou de confirmação com a JLL).

<div align="center">
<sup>Quadro 18 - Origem de cada meta dos RNFs e forma de validação</sup>
</div>

| Meta | RNF | Base | De onde vem | Como e com quem validar |
|---|---|---|---|---|
| Faixas de sinal: ≥ −67 dBm estável; −68 a −85 dBm instável; < −85 dBm crítico | RNF04, RNF07, RNF08, RNF10, RNF22 | Projeto ou cálculo | São as constantes do firmware do protótipo (Quadro 31), que as adota a partir da referência IEEE 802.11. | Conferir se a classificação do firmware corresponde ao desempenho real da rede, medindo o RSSI e a perda de pacotes em cada local. |
| Os subsolos e as casas de máquinas ficam na faixa instável | RNF04, RNF07, RNF08, RNF10 | Estimativa | A documentação descreve o técnico percorrendo "casas de máquinas, coberturas e subsolos" e relata o receio de perder o sinal nesses locais. Concreto e metal costumam enfraquecer o Wi-Fi, mas nenhum valor foi medido nos prédios da JLL. | Medir o RSSI em pelo menos um subsolo e uma casa de máquinas (é o próprio RNF22) e pedir à JLL a lista de locais e o histórico de quedas de rede. |
| Leitura, LCD e LED a cada 350 ms; CSV do SD a cada 1 s | RNF09 | Projeto ou cálculo | São os valores `UI_UPDATE_MS` e `SD_LOG_MS` do firmware. | Medir os intervalos no monitor serial (já descrito no RNF09). |
| Alerta local em até 1 s | RNF10 | Projeto ou cálculo | O alerta sai no ciclo de 350 ms; dois ciclos somam 700 ms, e a folga cobre o tempo de atualizar o LCD e o LED. | Cronometrar no Wokwi e na bancada. |
| Publicação a cada 5 s (de 1 a 60 s) | RNF09, RNF18 | Estimativa | O consumo de água e de energia varia devagar em comparação com 5 s, e menos mensagens aliviam uma rede fraca. A faixa de 1 a 60 s cabe na parametrização que o RF030 já exige. | Confirmar com a JLL a resolução de tempo que as análises pedem e testar o impacto na rede fraca. |
| Latência p95 < 15 s (sinal estável) e < 60 s (sinal instável) | RNF08 | Estimativa | O valor de 15 s equivale a um intervalo de publicação (5 s) mais uma folga de 10 s. O de 60 s admite várias retransmissões em sinal fraco. | Medir 100 mensagens por faixa de sinal e ajustar a meta ao p95 observado. |
| Notificação p95 < 30 s (estável) e < 2 min (instável) | RNF10 | Estimativa | Soma a latência do RNF08 com o tempo de avaliar a regra e enviar a notificação. | Medir no teste de alertas e rever com a JLL se o prazo atende à manutenção. |
| Reconexão em até 2 min; 9 de 10 quedas | RNF04 | Estimativa | A espera de conexão do firmware no boot é de 4,5 s; 2 min é uma margem ampla para a rede voltar e o nó negociar de novo. Com 10 repetições, aceita-se uma falha. | Repetir a queda de rede 10 vezes na bancada e, se possível, ampliar a amostra. |
| Buffer de 30 min, equivalente a 1.800 linhas (30 × 60 s), 99 % reenviadas | RNF05, RNF19 | Estimativa | A conta é exata (1 linha por segundo), e o MicroSD de 4 GB comporta esse volume com enorme folga. A duração de 30 min é a parte estimada, pois não se conhece a duração típica das quedas. | Pedir à JLL o histórico de quedas de rede dos prédios e dimensionar o buffer pelo maior caso real. |
| Cobertura de dados ≥ 95 % por dia | RNF07 | Estimativa | A cobertura é definida na RN13. O valor de 95 % aceita lacunas curtas, coerente com um sinal instável. | Calcular a cobertura em 24 h de operação em local real e rever a meta com a JLL. |
| Operação contínua de 48 h | RNF06 | Estimativa | Dois dias de ensaio já revelam travamentos e reinícios, sem exigir uma semana de bancada. | Rodar o ensaio e, se passar sem falhas, ampliar o tempo na sprint seguinte. |
| 20 nós, 5 sensores, 1 leitura a cada 5 s = 20 mensagens por segundo | RNF18 | Estimativa | A conta é exata (20 × 5 ÷ 5), mas o tamanho do piloto é uma suposição. | Confirmar com a JLL quantas propriedades e ativos terá o piloto. |
| Retenção de 6 meses | RNF19 | Estimativa | Permite comparar períodos e acompanhar a tendência de consumo no piloto (RF026). | Confirmar com a JLL o histórico necessário para os relatórios de sustentabilidade. |
| 10 usuários simultâneos | RNF20 | Estimativa | Considera técnicos, gestores e administrador de um piloto com poucas propriedades. | Confirmar com a JLL o número de usuários previstos. |
| Carregamento do gráfico em p95 < 5 s; 2 toques até os alertas | RNF01, RNF11 | Estimativa | São metas de usabilidade comuns em dashboards; o valor exato ainda não foi validado com os usuários. | Testar com um técnico e um gestor e ajustar. |
| Contraste mínimo de 4,5:1 | RNF02 | Norma ou datasheet | É o critério AA da WCAG 2.1<sup>[52](#ref52)</sup> para texto comum. | Medir com verificador de contraste. |
| TLS 1.2 ou superior | RNF15 | Norma ou datasheet | É o protocolo da RFC 5246<sup>[53](#ref53)</sup>, usado sobre o MQTT<sup>[18](#ref18)</sup>. | Verificar com um analisador de pacotes. |
| Máximo de 3,6 V nos pinos do ESP32 | RNF21 | Norma ou datasheet | É o limite informado no datasheet do ESP32<sup>[45](#ref45)</sup> e já justifica o divisor de tensão da lista de materiais. | Medir com multímetro. |
| Corrente máxima de 500 mA; fonte de 5 V / 1 A | RNF24 | Estimativa | O datasheet do ESP32<sup>[45](#ref45)</sup> informa que a transmissão Wi-Fi gera picos de corrente; a fonte de 1 A dá margem ao conjunto de sensores, LCD e SD. | Medir a corrente do nó completo com medidor USB e ajustar. |
| Sessão de 30 min e revogação de acesso em 1 min | RNF16, RNF17 | Estimativa | São práticas usuais para sistemas web. Os valores serão revistos com a JLL, segundo a política de segurança dela. | Confirmar a política de segurança da JLL. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;Para transformar as estimativas em valores confirmados, o plano de validação segue quatro passos, ao longo das sprints 3 a 5. Primeiro, medir o sinal Wi-Fi nos locais reais (RNF22), o que confirma ou corrige a premissa de que os subsolos ficam na faixa instável. Segundo, levantar com a JLL os números que dependem do cliente: quantidade de nós e de usuários, tempo de retenção, histórico de quedas de rede e política de segurança. Terceiro, executar os testes indicados nos Quadros 10 a 17 e comparar os resultados com as metas. Quarto, ajustar as metas ao que foi medido e registrar cada alteração nesta seção. Uma meta só será considerada confirmada quando o teste correspondente for executado com sucesso, e as que forem alteradas passarão a ser tratadas como valores medidos.

#### 3.3.3.10 Mapeamento dos RNFs para a ISO/IEC 25010

&ensp;Os oito eixos das subseções 3.3.3.1 a 3.3.3.8 são agrupamentos de trabalho do grupo. O Quadro 19 relaciona cada RNF do produto à característica e à subcaracterística correspondentes da ISO/IEC 25010<sup>[21](#ref21)</sup>. A capacidade é uma subcaracterística da eficiência de desempenho, a suportabilidade corresponde à manutenibilidade, os RNFs de restrições de design são distribuídos entre compatibilidade, portabilidade e eficiência de desempenho, e o RNF27 corresponde à adequação funcional. O RNF25 (versionamento) e o RNF26 (revisão da documentação) não entram no mapeamento: são regras de processo do grupo, e a norma trata da qualidade do produto. Eles continuam valendo como requisitos organizacionais (Seção 3.3.3.8). Com esse mapeamento, as oito características da norma têm ao menos um RNF; a adequação funcional é tratada principalmente pelos requisitos funcionais (Seção 3.3.1) e, entre os RNFs, pelo RNF27.

<div align="center">
<sup>Quadro 19 - Mapeamento dos RNFs para as características da ISO/IEC 25010</sup>
</div>

| RNF | Eixo de trabalho | Característica ISO/IEC 25010 | Subcaracterística |
|---|---|---|---|
| RNF01 | Usabilidade | Usabilidade | Operabilidade |
| RNF02 | Usabilidade | Usabilidade | Acessibilidade |
| RNF03 | Usabilidade | Usabilidade | Operabilidade |
| RNF04 | Confiabilidade | Confiabilidade | Recuperabilidade |
| RNF05 | Confiabilidade | Confiabilidade | Recuperabilidade |
| RNF06 | Confiabilidade | Confiabilidade | Tolerância a falhas |
| RNF07 | Confiabilidade | Confiabilidade | Disponibilidade |
| RNF08 | Desempenho | Eficiência de desempenho | Comportamento em relação ao tempo |
| RNF09 | Desempenho | Eficiência de desempenho | Comportamento em relação ao tempo |
| RNF10 | Desempenho | Eficiência de desempenho | Comportamento em relação ao tempo |
| RNF11 | Desempenho | Eficiência de desempenho | Comportamento em relação ao tempo |
| RNF12 | Suportabilidade | Manutenibilidade | Modificabilidade |
| RNF13 | Suportabilidade | Manutenibilidade | Modularidade e analisabilidade |
| RNF14 | Suportabilidade | Manutenibilidade | Modificabilidade |
| RNF15 | Segurança | Segurança | Confidencialidade |
| RNF16 | Segurança | Segurança | Autenticidade e responsabilização |
| RNF17 | Segurança | Segurança | Confidencialidade (dados pessoais) |
| RNF18 | Capacidade | Eficiência de desempenho | Capacidade |
| RNF19 | Capacidade | Eficiência de desempenho | Capacidade |
| RNF20 | Capacidade | Eficiência de desempenho | Capacidade |
| RNF21 | Restrições de Design | Compatibilidade | Interoperabilidade |
| RNF22 | Restrições de Design | Portabilidade | Instalabilidade |
| RNF23 | Restrições de Design | Compatibilidade | Interoperabilidade |
| RNF24 | Restrições de Design | Eficiência de desempenho | Utilização de recursos |
| RNF25 | Organizacionais | Não se aplica (regra de processo) | - |
| RNF26 | Organizacionais | Não se aplica (regra de processo) | - |
| RNF27 | Organizacionais | Adequação funcional | Completude e corretude funcional |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

### 3.3.4. Matriz de Rastreabilidade (RTM) (sprints 1 a 5)

&ensp;&ensp;&ensp; A Matriz de Rastreabilidade de Requisitos (RTM, do inglês *Requirements Traceability Matrix*) relaciona cada requisito funcional da Seção 3.3.1 às regras de negócio da Seção 3.3.2 que o governam, às personas envolvidas, aos casos de teste que verificam seu atendimento e às evidências correspondentes. Essa relação permite verificar se os requisitos estão associados às regras e aos testes pertinentes, além de identificar quais partes do sistema podem ser afetadas por mudanças. Nesta versão, os 43 requisitos funcionais (RF001 a RF043) e as 27 regras de negócio (RN01 a RN27) estão contemplados na matriz, junto com os requisitos não funcionais (RNF, Seção 3.3.3) ligados a cada requisito funcional. Quando um requisito não depende da interação direta de uma persona, sua execução é atribuída a *Sistema* ou *Administrador*, conforme o caso, abrangendo atividades como coleta de dados pelos dispositivos, processamento na plataforma e gestão de cadastros. Os casos de teste CT01 a CT19 são os do protótipo no Wokwi (Quadros 32 e 33, Seção 3.4.1), CT20 a CT34 e CT62 são os do protótipo físico (Quadros 41, 47 e 48, Seção 3.4.2), CT35 a CT61 são os não funcionais (Quadros 42 e 43), CT63 a CT86 são os do protótipo com MQTT e I²C da Sprint 3 (Quadros 50, 51 e 52, Seção 3.4.3) e CT87 a CT103 são os do protótipo online da Sprint 4 (Quadros 55 e 56, Seção 3.4.4); nos da Sprint 3, a indicação "painel de bancada" marca o comportamento verificado no painel web que antecipa funções da plataforma. Os casos CT104 a CT114 são os da versão final (Quadro 60, Seção 3.4.5). A coluna Situação mostra o estado de cada requisito no fechamento da Sprint 5, o mesmo dos Quadros 8 e 69: 24 implementados, 14 parciais, com o motivo no Quadro 8, e 5 planejados. Para os planejados, a coluna Caso de Teste descreve a verificação a fazer quando a função for criada. A coluna RNF indica quais requisitos não funcionais incidem sobre cada requisito funcional, conforme o campo RF/RN dos Quadros 10 a 17. Os RNF13, RNF25, RNF26 e RNF27 não se ligam a um requisito funcional específico, pois tratam da modularidade e da documentação do produto, do versionamento, da revisão da documentação e do escopo e da separação entre dados reais e simulados, e por isso não aparecem na coluna. O Quadro 20 apresenta a matriz.

<div align="center">
<sup>Quadro 20 - Matriz de rastreabilidade entre requisitos funcionais, regras de negócio, requisitos não funcionais, casos de teste e evidências</sup>
</div>

| Persona | RF | RN | RNF | Caso de Teste | Evidência | Situação |
|---|---|---|---|---|---|---|
| Sistema (dispositivo) | RF001 | RN03, RN08, RN09, RN10, RN12 | RNF03, RNF06, RNF09, RNF21, RNF24 | CT04 a CT11; CT21 a CT26 (protótipo físico); CT35, CT38, CT39, CT44 e CT46 (não funcionais ensaiáveis); CT87 a CT89 (Sprint 4); CT104 (Sprint 5) | Log serial da leitura do sensor no Wokwi; Monitor Serial com a temperatura e a vibração (Imagem 38) | Parcial |
| Sistema (dispositivo) | RF002 | RN01, RN02 | -- | CT18 (parcial); CT28 e CT32 (protótipo físico); CT65 e CT66 (Sprint 3) | Log serial com device_id e timestamp; JSON publicado com `timestamp` UTC e `ts_confiavel` | Implementado |
| Sistema (dispositivo) | RF003 | RN10, RN12, RN25 | RNF06 | CT26 (protótipo físico); CT38 (não funcionais ensaiáveis); CT68 e CT77 (Sprint 3); CT89 e CT97 (Sprint 4); CT104 e CT108 (Sprint 5) | Log serial e JSON com a classificação da leitura (Imagem 33) | Implementado |
| Sistema (dispositivo) | RF004 | RN17, RN24 | RNF03, RNF04, RNF12, RNF22 | CT12, CT14 e CT15; CT20 e CT33 (protótipo físico); CT35, CT36, CT41 e CT45 (não funcionais ensaiáveis); CT71, CT72 e CT81 (Sprint 3) | Log serial de conexão e reconexão Wi-Fi (Imagens 31 e 32) | Implementado |
| Sistema (dispositivo) | RF005 | RN02, RN03, RN04, RN10, RN12 | RNF23 | CT65 e CT68 (Sprint 3); CT61 (não funcionais planejados); CT90 (Sprint 4); CT104 (Sprint 5) | Mensagem JSON exibida no log serial e no painel (Imagem 28) | Implementado |
| Sistema (dispositivo) | RF006 | RN11, RN17, RN19 | RNF04, RNF08, RNF12, RNF15, RNF22, RNF23 | CT36, CT41 e CT45 (não funcionais ensaiáveis); CT53, CT56 e CT61 (não funcionais planejados); CT63 a CT65, CT71 a CT74, CT78 e CT81 (Sprint 3); CT90, CT92, CT95, CT100 e CT102 (Sprint 4) | Console do broker com o cliente conectado (Imagem 27) e log serial da publicação | Implementado |
| Sistema (plataforma) | RF007 | RN01, RN02, RN04 | RNF08, RNF15, RNF18 | CT65 (painel de bancada, Sprint 3); CT53, CT56 e CT59 (não funcionais planejados); CT91 e CT95 (plataforma, Sprint 4) | Leituras do nó recebidas e consultadas pela API (Imagem 43); registro de mensagens do painel (Imagem 28); execução dos testes do backend (Imagem 39) | Implementado |
| Sistema (plataforma) | RF008 | RN01, RN04, RN10, RN19 | -- | CT96 (plataforma, Sprint 4) | Log de mensagens rejeitadas com o motivo; execução dos testes do backend (Imagem 39) | Implementado |
| Sistema (plataforma) | RF009 | RN02, RN03, RN05, RN10, RN12, RN17, RN20, RN21, RN22 | RNF18, RNF19 | CT02, CT03, CT18 e CT19 (parcial); CT28 (protótipo físico); CT43 (não funcionais ensaiáveis); CT59 (não funcionais planejados); CT91, CT95, CT97 e CT103 (plataforma, Sprint 4) | Leituras gravadas no banco (Imagem 43); execução dos testes do backend (Imagem 39) | Implementado |
| Administrador | RF010 | RN01, RN05, RN08, RN14 | RNF14 | CT114 (Sprint 5, teste automatizado do perfil do prédio); CT55 (não funcionais planejados) | Planta do prédio gravada no SQLite; execução dos testes do backend (CT114) | Parcial |
| Administrador | RF011 | RN01, RN03, RN05, RN06, RN19 | RNF14 | CT96 e CT103 (Sprint 4, recusa de dispositivo e de sensor não cadastrados); CT55 (não funcionais planejados) | Consulta SQL dos registros de dispositivos e sensores; execução dos testes do backend (Imagem 39) | Parcial |
| Hank, Beatriz, Alice | RF012 | RN18, RN19 | RNF16 | CT76 (painel de bancada, Sprint 3); CT57 (não funcionais planejados); CT110 (Sprint 5) | Login com a senha simulada recusado com `HTTP 401` (CT110); execução dos testes do backend (Imagem 39) | Implementado |
| Hank, Beatriz, Alice | RF013 | RN18, RN19, RN21 | RNF16, RNF20 | CT57 e CT60 (não funcionais planejados); CT91, CT93 e CT94 (Sprint 4, entrada com o perfil de cada persona); teste automatizado de perfis do backend (Imagem 39); CT109 e CT110 (Sprint 5) | Telas próprias de cada perfil (Imagens 49, 51 e 57); execução dos testes do backend (Imagem 39) | Implementado |
| Hank, Beatriz | RF014 | RN05, RN07, RN11, RN22 | RNF01, RNF08, RNF20 | CT04 a CT14 e CT17 (parcial); CT21, CT22, CT24 e CT27 (protótipo físico); CT64, CT65, CT67 e CT71 a CT73 (painel de bancada, Sprint 3); CT50, CT53 e CT60 (não funcionais planejados); CT92 e CT95 (plataforma, Sprint 4); CT105 (Sprint 5) | Painel com o estado do nó e a idade dos dados (Imagens 28, 31, 32 e 59) | Implementado |
| Hank, Beatriz | RF015 | RN02, RN05, RN10, RN12, RN21, RN22 | RNF11 | CT54 (não funcionais planejados); CT91 (Sprint 4) | Aba Histórico no vídeo de demonstração (Seção 3.4.5) | Parcial |
| Beatriz, Alice | RF016 | RN02, RN03, RN05, RN08, RN09, RN12, RN13, RN14, RN20, RN21, RN27 | RNF07, RNF11 | CT111 e CT112 (Sprint 5); CT06 (parcial); CT22, CT24 e CT34 (protótipo físico); CT52 e CT54 (não funcionais planejados) | Tela Sustentabilidade com os dados do banco (Imagem 57) | Implementado |
| Beatriz, Alice | RF017 | RN03, RN14 | -- | CT111 (Sprint 5) | Tabela comparativa entre prédios (Imagem 56) | Parcial |
| Hank | RF018 | RN15, RN16, RN18 | RNF01 | CT94 (Sprint 4) e CT113 (Sprint 5), na interface do técnico; CT50 (não funcionais planejados) | Tela do técnico com o alerta em destaque (Imagem 58) | Parcial |
| Beatriz | RF019 | RN06, RN07, RN08, RN09, RN18 | RNF02 | CT114 (Sprint 5, teste automatizado das regras de alerta); CT51 (não funcionais planejados) | Consulta SQL das regras de alerta cadastradas; execução dos testes do backend (CT114) | Parcial |
| Hank, Beatriz | RF020 | RN05, RN06, RN07, RN08, RN09, RN10, RN15 | RNF02, RNF10 | CT05, CT07, CT10, CT11 e CT13 a CT16 (parcial); CT21, CT23 e CT25 (protótipo físico); CT40 (não funcionais ensaiáveis); CT51 (não funcionais planejados); CT95 (Sprint 4) | Alertas abertos pelo motor de regras (Imagens 46 e 58) | Implementado |
| Hank, Beatriz | RF021 | RN05, RN07, RN11, RN15, RN16, RN18, RN27 | RNF01, RNF02 | CT50 e CT51 (não funcionais planejados); CT94 (Sprint 4); CT113 (Sprint 5) | Alertas ativos e encerrados (Imagens 44 e 45) | Implementado |
| Hank, Beatriz | RF022 | RN15 | RNF10 | CT113 (Sprint 5); CT40 (não funcionais ensaiáveis) | Aviso de alerta na interface do técnico (Imagem 58) | Parcial |
| Beatriz | RF023 | RN01, RN04, RN11, RN15, RN16, RN17, RN18, RN19, RN20, RN25 | RNF16 | CT03, CT14 e CT19 (parcial); CT26 (protótipo físico); CT57 (não funcionais planejados); CT96 (Sprint 4) | Consulta SQL do registro de eventos | Parcial |
| Sistema (dispositivo) | RF024 | RN17, RN26 | RNF05, RNF19 | CT18 (parcial); CT28 e CT29 (protótipo físico); CT37 e CT43 (não funcionais ensaiáveis); CT107 (Sprint 5) | Log serial da fila em RAM (CT107); reenvio ainda sem evidência | Parcial |
| Beatriz | RF025 | RN05, RN08, RN09, RN12, RN13, RN20, RN22, RN27 | -- | A fazer com a função: conferir os alertas e o consumo do mesmo prédio e período na visão única | -- | Planejado |
| Beatriz, Alice | RF026 | RN12, RN13, RN14 | RNF19 | A fazer com a função: conferir a diferença entre dois períodos com o cálculo manual; CT43 (não funcionais ensaiáveis) | -- | Planejado |
| Beatriz | RF027 | RN03, RN05, RN18, RN21, RN22 | RNF19 | CT114 (Sprint 5, teste automatizado da exportação); CT43 (não funcionais ensaiáveis) | Arquivo CSV exportado; execução dos testes do backend (CT114) | Implementado |
| Alice | RF028 | RN14 | -- | CT112 (Sprint 5) | EUI e WUI na tela Sustentabilidade (Imagem 57) | Implementado |
| Administrador | RF029 | RN18 | RNF17 | CT114 (Sprint 5, teste automatizado de cadastro e revogação de usuários); CT58 (não funcionais planejados) | Consulta SQL dos usuários e perfis; execução dos testes do backend (CT114) | Parcial |
| Sistema (dispositivo) | RF030 | RN06, RN11 | RNF09, RNF12 | CT20 (protótipo físico); CT39 e CT41 (não funcionais ensaiáveis); CT78 a CT80 (Sprint 3); CT93, CT98 e CT99 (Sprint 4) | Log serial com o novo intervalo aplicado (Imagens 36 e 37); execução dos testes do backend (Imagem 39) | Parcial |
| Hank | RF031 | RN16 | -- | CT84 e CT85 (descritos na Sprint 3, sem execução; o registro no nó foi observado no CT94); CT94, CT98 e CT99 (Sprint 4, registro na plataforma) | Ciência no LCD, na tela Chamados e no banco (Imagens 46, 50 e 51) | Implementado |
| Alice | RF032 | RN20 | -- | A fazer com a função: inserir uma leitura manual e conferir a origem `manual` no consolidado | -- | Planejado |
| Alice | RF033 | RN20 | -- | A fazer com a função: importar um CSV com linhas válidas e inválidas e conferir as recusas | -- | Planejado |
| Beatriz | RF034 | RN07 | -- | A fazer com a função: imprimir um alerta e conferir os campos | -- | Planejado |
| Alice | RF035 | RN13, RN20 | -- | CT112 (Sprint 5) | Percentual de leitura automática na tela Sustentabilidade (Imagem 57) | Implementado |
| Sistema (dispositivo) | RF036 | RN03, RN08, RN09 | -- | CT04 a CT11; CT21, CT22 e CT24 (protótipo físico); CT68 (Sprint 3); CT108 (Sprint 5) | Log serial com vazão, volume acumulado, corrente e potência calculados | Implementado |
| Sistema (dispositivo) | RF037 | RN06, RN07, RN08, RN09, RN23, RN24 | -- | CT04 a CT16; CT21 e CT23 a CT25 (protótipo físico); CT67 (Sprint 3); CT88 (Sprint 4) | Log serial e LCD com a severidade de cada medição | Parcial |
| Sistema (dispositivo) | RF038 | RN23, RN24 | -- | CT01 e CT04 a CT16; CT23 e CT25 (protótipo físico) | Cor do LED RGB no Wokwi e no vídeo do teste integrado (Quadro 45) | Parcial |
| Hank | RF039 | RN23 | -- | CT17 a CT19; CT27, CT30, CT31 e CT34 (protótipo físico); CT67 (Sprint 3); CT83 (descrito na Sprint 3, sem execução); CT88 (Sprint 4) | Captura das quatro telas do LCD no Wokwi, fotos do LCD físico (Imagens 30 e 34) e foto da tela Ambiente no CT88 | Implementado |
| Sistema (dispositivo) | RF040 | RN02, RN17, RN25, RN26 | -- | CT02, CT03, CT14, CT18, CT19, CT28, CT29 (parcial) e CT62; CT26 e CT32 (protótipo físico); CT86 (descrito na Sprint 3, sem execução); CT107 (Sprint 5) | Arquivo CSV gravado no cartão SD, log serial da gravação e fotos e vídeos do protótipo (Quadro 48) | Implementado |
| Sistema (dispositivo) | RF041 | RN24 | -- | CT12 a CT15; CT20 e CT33 (protótipo físico); CT70 e CT82 (Sprint 3) | Log serial e tela Wi-Fi do LCD com o RSSI e a desconexão; estado do LED de conectividade (GPIO 26) | Implementado |
| Sistema (dispositivo) | RF042 | RN25 | -- | CT01 a CT03 e CT62 (parcial); CT20 (protótipo físico); CT106 (Sprint 5) | Sequência de verificação no LCD e log serial da inicialização, e foto da inicialização sem cartão (Quadro 48) | Implementado |
| Hank | RF043 | RN11 | -- | CT71 a CT73 (painel de bancada, Sprint 3); CT92 e CT101 (alerta da plataforma, Sprint 4); CT105 (Sprint 5) | Painel com o nó `offline` e sem dados recentes (Imagens 31 e 32); alerta de falta de comunicação aberto e encerrado (Imagens 44 a 46) | Implementado |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

### 3.3.5. Arquitetura da Solução (sprint 3)

&ensp;O vídeo narrado demonstrando o diagrama de blocos da arquitetura técnica da solução em cinco camadas (microcontrolador ESP32-WROOM-32U e suas periodicidades, sensores físicos e especificações técnicas, display LCD 16x2 I²C, atuadores visuais locais, broker MQTT sobre TLS 1.2+ na porta 8883, dashboard e interfaces de usuário, ligações com e sem fio e justificativa de suporte aos requisitos funcionais e não funcionais) encontra-se disponível no link a seguir:

- **Link do vídeo de explicação da arquitetura (Google Drive):** [Apresentação em Vídeo - Arquitetura da Solução IoT em Blocos e Rastreabilidade RF/RNF](https://drive.google.com/drive/folders/1gHM6GMIeahy1xyqzkUNfMRE8sZiX9NIt?usp=sharing)

&ensp;Esta seção apresenta a visão de arquitetura da solução, que corresponde aos pontos de vista de computação e de engenharia do modelo de referência RM-ODP (*Reference Model of Open Distributed Processing*, ISO/IEC 10746-1)<sup>[2](#ref2)</sup> detalhado na Seção 2: quais blocos compõem o sistema, o que cada um faz, como eles se ligam e por que essa organização atende aos requisitos funcionais (Seção 3.3.1), às regras de negócio (Seção 3.3.2) e aos requisitos não funcionais (Seção 3.3.3). Os componentes do nó são os da lista de materiais (Quadro 3). As tecnologias concretas do broker, do banco de dados e do dashboard serão escolhidas na visão de tecnologia (Seção 3.3.6, Sprint 4); aqui esses blocos aparecem pela função que exercem, conforme sintetizado na Figura 1 (cuja fonte editável também está versionada em [`document/outros/arquitetura_blocos_solucao.mmd`](./outros/arquitetura_blocos_solucao.mmd)). No protótipo de bancada da Sprint 3, o papel do broker é exercido pelo EMQX Cloud (plano *Serverless*)<sup>[55](#ref55)</sup> e o do dashboard, por um painel web de bancada (`src/dashboard/index.html`, removido na Sprint 5), usados para validar a arquitetura (Seção 3.4.3) sem antecipar a escolha definitiva da Seção 3.3.6.

<div align="center">

<sup>Figura 1 - Diagrama de blocos da arquitetura técnica da solução IoT em cinco camadas (RM-ODP)</sup>

<img src="../assets/arquitetura_blocos_solucao.svg" alt="Diagrama de blocos da arquitetura da solução IoT organizado em cinco camadas: Campo (sensores YF-S201, SCT-013-030, ZMPT101B+LM358, BME280 e GY-521 com condicionamento elétrico), Nó IoT de Borda (ESP32-WROOM-32U, LCD 16x2 I2C com conversor LS1, LED RGB, LED de conectividade, botão com filtro RC e cartão MicroSD SPI), Rede Sem Fio e Horário (Wi-Fi 2,4 GHz e NTP), Plataforma em Nuvem (Broker MQTT sobre TLS 8883, ingestão, banco de dados, motor de regras e API REST/WebSocket) e Interfaces de Usuário (Dashboard Web, Interface Móvel e Administração)." width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Visão geral em cinco camadas

&ensp;A arquitetura se organiza em cinco camadas, do campo até o usuário:

1. **Campo:** sensores instalados junto aos ativos e aos pontos de medição, que convertem grandezas físicas (vazão de água, corrente, tensão, temperatura, umidade e vibração) em sinais elétricos.
2. **Nó IoT de borda:** o microcontrolador ESP32, com os circuitos de proteção, a interface local (display, LED e botão) e o cartão MicroSD. Há um nó por ativo ou ponto de medição, e ele continua medindo, sinalizando e registrando mesmo sem rede.
3. **Rede do edifício e internet:** o ponto de acesso Wi-Fi do prédio, que leva as mensagens do nó à internet, e o servidor de horário (NTP), que fornece a data e a hora das leituras.
4. **Plataforma em nuvem:** o broker MQTT, que recebe as mensagens dos nós, e os serviços de ingestão, banco de dados, motor de regras e API, que validam, guardam, avaliam e disponibilizam os dados.
5. **Usuários:** o dashboard web do gestor e da analista de sustentabilidade, a interface móvel do técnico e a área de administração.

&ensp;A divisão segue um princípio: **cada camada continua útil quando a seguinte falha**. Se a rede cair, o nó segue classificando as leituras, acendendo o LED e gravando no cartão SD; quando a conexão volta, ele reenvia o que ficou pendente. Se um sensor falhar, os demais seguem publicando, e a leitura do sensor com falha é marcada como indisponível, nunca como zero. O broker desacopla os nós da plataforma, de modo que novos dispositivos e novos serviços podem ser incluídos sem alterar os existentes. Esse princípio é a base do atendimento aos requisitos de confiabilidade (Seção 3.3.3.2) e às RN12 e RN17.

#### Microcontrolador

&ensp;O nó usa o **ESP32-WROOM-32U DevKitC V4** (U1)<sup>[45](#ref45)</sup>: processador de dois núcleos de até 240 MHz, 520 KB de SRAM, conversor analógico-digital (ADC) de 12 bits, barramentos I²C e SPI, saídas PWM e Wi-Fi 802.11 b/g/n em 2,4 GHz, com antena externa de 3 dBi (ANT1) para os locais de sinal fraco. Ele é o único elemento de processamento do nó e executa as funções abaixo, nas periodicidades definidas pela RNF09:

- **Continuamente:** conta, por interrupção de hardware no GPIO 25, os pulsos do medidor de vazão.
- **Em janelas de 1 s:** amostra os sinais de corrente e de tensão a 1.000 amostras por segundo e calcula a corrente eficaz (A), a tensão eficaz (V), a potência pelo produto V<sub>RMS</sub> × I<sub>RMS</sub> e o consumo acumulado. Esse produto é a potência aparente (VA), que coincide com a potência ativa (W) apenas quando o fator de potência é unitário; por isso a mensagem MQTT a publica como `potencia_aparente`, em VA, e o consumo, em kWh, assume fator de potência 1 (RF036, RN03).
- **A cada ciclo de leitura** (meta de 350 ms da RNF09; no protótipo físico, cerca de 1 s, conforme os *Pontos em aberto* desta seção): lê os sensores, calcula a vazão (L/min) e o volume (L), classifica cada leitura como válida, inválida ou indisponível (RF003), classifica a severidade de cada medição pelos limites padrão do Quadro 31 (RF037, RN06) e atualiza o LCD e os LEDs.
- **A cada 1 s:** grava uma linha no arquivo CSV do cartão MicroSD, com ou sem rede (RF040, RN26).
- **A cada 5 s** (padrão, configurável de 1 a 60 s, RF030): monta a mensagem JSON de cada leitura (RF005) e a publica no broker MQTT (RF006); o intervalo pode ser alterado em operação pelo comando `intervalo_publicacao`, recebido no tópico de comandos.
- **A cada mensagem recebida no tópico de comandos:** valida e executa `intervalo_publicacao` (RF030) e `ciencia_alerta` (RF031, RN16) e descarta, registrando o motivo, qualquer mensagem fora do formato, sem alterar o estado do nó (RNF06).
- **A cada mudança de conectividade:** atualiza o LED de conectividade, que fica apagado sem Wi-Fi, pisca a 2 Hz com Wi-Fi e sem broker e fica aceso com a sessão MQTT aberta (RF041).
- **Após uma queda de rede:** reconecta-se sozinho ao Wi-Fi e ao broker (RF004) e reenvia as leituras pendentes do cartão SD, com a data e a hora originais e a marcação de reenviadas (RF024, RN17); o reenvio ainda é meta da arquitetura, conforme os *Pontos em aberto*.
- **Na inicialização:** testa o LED, verifica o cartão SD, os sensores e o Wi-Fi e mostra o resultado no LCD (RF042); sincroniza o relógio pelo servidor NTP, para que cada leitura tenha data e hora confiáveis (RF002, RN02).
- **Sempre:** mede a intensidade do sinal Wi-Fi (RSSI) (RF041) e lê os parâmetros de rede, de broker, de limites e de intervalos de uma configuração externa ao código-fonte (RF030, RNF12); no protótipo, a rede e o broker ficam no arquivo `secrets.h`, mantido fora do repositório, mas incorporado na compilação. Por isso, a RNF12 é atendida só em parte no ESP32.

&ensp;O firmware é modular: no simulador, é dividido em classes de responsabilidade única (Quadro 30) e, no protótipo físico, em funções de responsabilidade única (Seções 3.4.2 e 3.4.3). Essa divisão permitiu acrescentar, na Sprint 3, o cliente MQTT, o tratamento de comandos e o LED de conectividade sem reescrever a leitura de água e de energia validada na Sprint 2, e permitirá integrar da mesma forma os sensores I²C previstos.

#### Sensores

&ensp;O Quadro 21 descreve os sensores do nó, a função de cada um no sistema e as especificações técnicas da informação coletada. O BME280 e o GY-521 fazem parte da arquitetura desde a Sprint 1, mas ainda não estão montados nos protótipos físicos das Sprints 2 e 3; sua integração ao barramento I²C, já compartilhado com o LCD, está prevista para as próximas sprints, e por isso a periodicidade indicada para eles é a meta da arquitetura.

<div align="center">
<sup>Quadro 21 - Sensores da solução, função no sistema e especificações técnicas</sup>
</div>

| Sensor (BOM) | Função no sistema | Informação coletada e unidade | Especificações técnicas | Ligação ao ESP32 | Periodicidade |
|---|---|---|---|---|---|
| **YF-S201** (S3)<sup>[48](#ref48)</sup> | Medir o consumo de água do ramal e indicar fluxo lento contínuo (vazamento) ou fluxo excessivo (rompimento) (RN08) | Vazão (L/min) e volume acumulado (L) | Turbina com sensor de efeito Hall; faixa de 1 a 30 L/min; 450 pulsos por litro (f = 7,5 × Q); alimentação de 5 V; saída em pulsos digitais | Fio; pulso no GPIO 25 por interrupção, após divisor resistivo de 5 V para 3,3 V | Contagem contínua; vazão calculada a cada ciclo de leitura (meta de 350 ms; cerca de 1 s no protótipo físico) |
| **SCT-013-030** (S2)<sup>[47](#ref47)</sup> | Medir, sem cortar o cabo, a corrente do circuito, para detectar sobrecarga e calcular o consumo de energia (RN09) | Corrente eficaz (A) | Transformador de corrente bipartido; 0 a 30 A na entrada para 0 a 1 V RMS na saída (30 A : 1 V); resistor de carga interno; plugue P2 | Fio; entrada analógica no GPIO 34 (ADC1), com malha de polarização de 1,65 V e capacitor de 10 µF | Janela de 1 s a 1.000 amostras/s |
| **ZMPT101B + LM358** (S5) | Medir a tensão da rede para calcular a potência ativa e o consumo de energia (RN09) | Tensão eficaz (V); com a corrente, potência aparente (VA) e consumo (kWh), iguais aos valores ativos com fator de potência unitário | Transformador isolado com amplificador; 0 a 250 V AC na entrada; saída analógica com offset de 1,65 V, alimentado em 3,3 V | Fio; entrada analógica no GPIO 35 (ADC1) | Janela de 1 s a 1.000 amostras/s |
| **BME280** (S1)<sup>[46](#ref46)</sup> | Monitorar as condições do ambiente do ativo (casa de máquinas, climatização), que influenciam o desgaste dos equipamentos | Temperatura (°C) e umidade relativa (%) | −40 a 85 °C, com exatidão de ±1 °C; 0 a 100 % UR, com exatidão de ±3 %; alimentação de 1,71 a 3,6 V; também mede pressão, que não é usada | Fio; barramento I²C (GPIO 21 SDA e GPIO 22 SCL), endereço 0x76 | A cada 350 ms (meta; sensor previsto, ainda não montado) |
| **GY-521 / MPU-6050** (S4)<sup>[49](#ref49)</sup> | Estimar a vibração de motores e bombas, sinal de desgaste mecânico | Aceleração nos 3 eixos (m/s²), da qual se obtém o nível de vibração | Acelerômetro com faixas de ±2, ±4, ±8 ou ±16 g e giroscópio de ±250 a ±2000 °/s; conversor de 16 bits | Fio; barramento I²C (GPIO 21 e 22), endereço 0x68 | A cada 350 ms (meta; sensor previsto, ainda não montado) |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;Os limites de temperatura e de vibração ainda serão definidos com a JLL. Até lá, essas leituras são registradas e publicadas, mas não geram alerta (RN06).

#### Apresentadores de informação, atuadores e demais periféricos

&ensp;O Quadro 22 descreve os elementos que apresentam informação ao usuário, no próprio nó e na plataforma, e os periféricos de apoio do nó.

<div align="center">
<sup>Quadro 22 - Apresentadores de informação, atuadores e periféricos de apoio</sup>
</div>

| Elemento | Tipo | Informação apresentada ou função | Ligação |
|---|---|---|---|
| **LCD 16x2 com módulo I²C** (LCD1) | Display local | Quatro telas, alternadas pelo botão (RF039): **Wi-Fi/MQTT** (estado do Wi-Fi, intensidade do sinal em dBm, estado da sessão MQTT e tempo desde a última publicação, RN24), **Água** (estado, vazão em L/min e volume em L), **Energia** (estado, corrente em A, tensão em V e potência em W) e **SD** (estado da gravação e número de registros). Na inicialização, mostra o resultado de cada item do checklist (RF042) e, por 3 s após um comando de ciência, a mensagem `CIENCIA ALERTA` com o `user_id` (RF031) | Fio; I²C, endereço 0x27, por meio do conversor de nível LS1 |
| **LED RGB** (LED1) | Atuador de sinalização local | Mostra a pior severidade do nó (RN23): verde para normal, amarelo para atenção e vermelho piscando para crítico (RF038). No protótipo físico, a sinalização ainda é parcial (Seção 3.4.2): laranja para vazão acima do limite, vermelho fixo para repouso, roxo para falha de sensor e branco por um ciclo ao registrar a ciência de um alerta | Fio; saídas PWM nos GPIOs 4, 16 e 17, com resistores de 220 Ω |
| **LED de conectividade** (LED2) | Atuador de sinalização local | Sinaliza o estado de comunicação do nó (RF041): apagado sem Wi-Fi, piscando a 2 Hz com Wi-Fi conectado sem broker e aceso fixo com sessão MQTT ativa; separa a conectividade da severidade mostrada pelo LED RGB | Fio; saída digital no GPIO 26, com resistor limitador de 220 Ω |
| **Dashboard web** | Interface do usuário (gestor e analista de sustentabilidade) | Estado atual dos ativos e horário da última leitura (RF014); séries temporais (RF015); consumo consolidado de água e energia com a cobertura dos dados (RF016); comparação entre propriedades e entre períodos (RF017, RF026); EUI e WUI (RF028); alertas ativos e histórico (RF021); regras de alerta (RF019); exportação em CSV (RF027) | Sem fio; HTTPS e WebSocket a partir da API |
| **Interface móvel** | Interface do usuário (técnico) | Alertas ativos do seu escopo e estado dos ativos, sem gráficos (RF018); registro de ciência do alerta (RF031) | Sem fio; HTTPS e WebSocket a partir da API |
| **Painel web de bancada** (protótipo da Sprint 3) | Interface do usuário de validação | Status `online` ou `offline` do nó, idade dos dados, as 7 grandezas publicadas com valor, unidade, qualidade e hora, e envio dos comandos `intervalo_publicacao` e `ciencia_alerta` (RF014, RF030, RF031) | Sem fio; MQTT sobre WebSocket seguro (`wss`, porta 8084), direto no broker |
| **Área de administração** | Interface do usuário (administrador) | Cadastro de propriedades, ativos, dispositivos e sensores (RF010, RF011) e de usuários e perfis (RF029) | Sem fio; HTTPS a partir da API |
| **Botão de modo** (SW1) | Entrada do usuário | Alterna as telas do LCD em ordem circular e avança o diagnóstico de inicialização (RF039, RF042) | Fio; GPIO 32, com pull-up de 10 kΩ (3,3 V) e capacitor de 2,2 µF (GND) formando filtro RC de *debounce* por hardware (τ = R·C = 22 ms), para que cada toque troque uma única tela (RF039) |
| **Módulo e cartão MicroSD** (SD1 e SD2) | Armazenamento local | Grava uma linha CSV por segundo e guarda as leituras ainda não publicadas, para reenvio (RF024, RF040) | Fio; SPI a 4 MHz (GPIOs 5, 18, 19 e 23) |
| **Conversor de nível LS1** | Proteção | Converte o I²C de 3,3 V do ESP32 para os 5 V do LCD, sem expor os pinos a mais de 3,6 V (RNF21) | Fio; entre o ESP32 e o LCD |
| **Fonte 5 V / 2 A** (PS1) | Alimentação | Alimenta o nó pelo conector micro-USB (RNF24) | Fio; USB |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;**Atuadores.** A solução não tem atuador sobre os equipamentos do edifício, como relés que desliguem bombas ou válvulas que fechem a água. Essa é uma decisão de escopo: o MVP definido pela JLL monitora e alerta, e o alerta descreve a situação atual sem comandar nada (Seção 1.2). A decisão de intervir continua com a equipe técnica, no sistema de ordens de serviço que a JLL já usa (RN16), e um comando automático sobre ativos críticos exigiria validação da parceira e instalação conforme a NBR 5410<sup>[50](#ref50)</sup>. Os únicos atuadores do nó são o **LED RGB** (severidade operacional) e o **LED de conectividade** (estado do Wi-Fi e do broker MQTT), que sinalizam a condição localmente em campo. O fechamento automático de uma válvula em caso de rompimento fica registrado como possível evolução, mediante validação com a JLL.

#### Broker MQTT, plataforma e dashboard

&ensp;O **broker MQTT** é o intermediário de mensagens entre os nós e a plataforma. O MQTT<sup>[18](#ref18)</sup> segue o modelo de publicação e assinatura: o nó publica cada leitura em um **tópico**, e o broker entrega a mensagem a todos os serviços que assinam aquele tópico. Assim, o nó não precisa conhecer a plataforma, e a plataforma pode receber dados de qualquer quantidade de nós. A arquitetura define o seguinte uso do broker:

- **Conexão segura:** MQTT sobre TLS 1.2 ou superior<sup>[53](#ref53)</sup>, na porta 8883, sem conexões em texto puro (RNF15).
- **Credencial por dispositivo:** cada nó se autentica com usuário e senha próprios, que não dão acesso ao dashboard (RN19).
- **Tópicos:** `jll/{propriedade}/{device_id}/{grandeza}` para as leituras, por exemplo `jll/prop-01/ESP32-T26-G05/vazao`, o que identifica a origem e o tipo de dado (RF006); `jll/{propriedade}/{device_id}/status` para o estado de conexão do nó; e `jll/{propriedade}/{device_id}/cmd`, **assinado** pelo nó, para os comandos remotos `intervalo_publicacao` (RF030) e `ciencia_alerta` (RF031).
- **Qualidade de serviço (QoS):** a arquitetura especifica QoS 1 para as leituras: o broker confirma o recebimento de cada mensagem (PUBACK), e o nó a reenvia até a confirmação chegar; duplicatas eventuais são descartadas na ingestão pela combinação de `device_id`, `sensor_id` e `timestamp`. No protótipo de bancada, a biblioteca `PubSubClient`, usada no ESP32, só publica em QoS 0<sup>[56](#ref56)</sup>. Por isso, as leituras periódicas de 5 s saem em QoS 0, e a eventual perda de uma mensagem é compensada pela gravação local de uma linha por segundo no cartão MicroSD (RN26), que preserva o histórico para o reenvio da RN17. O *Last Will* é registrado em QoS 1 com `retain = true`, e a assinatura do tópico de comandos usa QoS 1, de modo que o broker reentrega o comando até o nó confirmar o recebimento.
- **Broker do protótipo:** EMQX Cloud, plano *Serverless*<sup>[55](#ref55)</sup>, que disponibiliza por padrão as portas cifradas 8883 (MQTT sobre TLS), usada pelo nó e pelo backend, e 8084 (WebSocket seguro, `wss`), usada pelo painel de bancada até a Sprint 4, cada um com usuário próprio (`esp32-g5` e `painel-g5`, RN19).
- **Último desejo (*Last Will*):** ao conectar, o nó registra no broker a mensagem `offline` do tópico de status; se ele cair sem se despedir, o broker a publica em cerca de 22 s (1,5 × o *keepalive* de 15 s), e a plataforma mostra o nó como `offline` (RF014). O alerta de falta de comunicação (RF043, RN11) não depende dessa mensagem: quem o abre é o watchdog do backend, depois de 3 intervalos sem leitura válida (15 s no padrão).

&ensp;Cada mensagem segue o formato JSON da RN04. Uma leitura indisponível é publicada com `"valor": null`, nunca com zero (RN12), e as leituras de bancada levam a origem `bancada_fisica` (RN22):

```json
{
  "device_id": "ESP32-T26-G05",
  "sensor_id": "S3",
  "grandeza": "vazao",
  "valor": 4.20,
  "unidade": "L/min",
  "timestamp": "2026-11-10T14:03:05Z",
  "ts_confiavel": true,
  "qualidade": "valida",
  "origem": "bancada_fisica",
  "reenviada": false
}
```

&ensp;No sentido inverso, a plataforma (no protótipo, o backend, com os comandos enviados pelo frontend) publica em `.../cmd` comandos em JSON plano, como `{"comando":"intervalo_publicacao","valor":10}` (intervalo inteiro de 1 a 60 s, RF030) e `{"comando":"ciencia_alerta","user_id":"hank.almeida"}` (RF031, RN16). O nó confere o formato, os campos, o tipo e a faixa de cada comando e descarta, registrando o motivo, qualquer mensagem inválida, sem alterar o próprio estado.

&ensp;A **plataforma em nuvem** tem quatro blocos. O serviço de **ingestão e validação** assina os tópicos `jll/#`, extrai os campos, confere se o dispositivo e o sensor estão cadastrados e rejeita, registrando o motivo, as mensagens mal formadas (RF007, RF008, RN01, RN04). O **banco de dados** guarda as leituras aceitas, inclusive as inválidas e indisponíveis, com qualidade e origem, além dos cadastros, das regras, dos alertas e dos eventos (RF009, RF023). O **motor de regras e alertas** avalia cada leitura válida contra os limites configurados e gera os alertas de atenção, de crítico e de falta de comunicação (RF020, RF043, RN07 a RN11). A **API** autentica os usuários, aplica o perfil e o escopo de cada um (RF012, RF013) e envia as novidades ao navegador por WebSocket<sup>[57](#ref57)</sup>, para que o dashboard se atualize sem recarregar a página (RF014).

&ensp;O **dashboard** é a interface do usuário e tem três visões, conforme o perfil (RN18): a do gestor e da analista de sustentabilidade, com os consolidados, as comparações e a exportação; a interface móvel do técnico, focada em alertas; e a administração dos cadastros (Quadro 22).

#### Ligações entre os elementos

&ensp;O Quadro 23 descreve cada ligação entre os elementos da arquitetura: o meio físico (com fio ou sem fio), a interface ou o protocolo, o que trafega e com que frequência.

<div align="center">
<sup>Quadro 23 - Ligações entre os elementos da arquitetura</sup>
</div>

| Origem → destino | Meio | Interface ou protocolo | O que trafega | Frequência |
|---|---|---|---|---|
| YF-S201 → divisor resistivo → ESP32 | Com fio | Pulso digital de 5 V, reduzido a 3,3 V pelo divisor de 10 kΩ / 20 kΩ; GPIO 25 com interrupção | Pulsos proporcionais à vazão | Contínua |
| SCT-013-030 → malha de 1,65 V → ESP32 | Com fio | Plugue P2 (J1); sinal analógico de 0 a 1 V AC centralizado em 1,65 V; GPIO 34 (ADC1) | Forma de onda da corrente | 1.000 amostras/s |
| ZMPT101B + LM358 → ESP32 | Com fio | Sinal analógico com offset de 1,65 V; GPIO 35 (ADC1) | Forma de onda da tensão | 1.000 amostras/s |
| BME280 ↔ ESP32 | Com fio | I²C (GPIO 21 SDA e 22 SCL), endereço 0x76 | Temperatura e umidade | A cada 350 ms |
| GY-521 ↔ ESP32 | Com fio | I²C (mesmo barramento), endereço 0x68 | Aceleração nos 3 eixos | A cada 350 ms |
| ESP32 → LS1 → LCD 16x2 | Com fio | I²C de 3,3 V convertido para 5 V; endereço 0x27 | Texto das quatro telas e do checklist | A cada 350 ms |
| ESP32 → LED RGB | Com fio | PWM nos GPIOs 4, 16 e 17, com resistores de 220 Ω | Cor da severidade geral | A cada 350 ms; no estado crítico, o vermelho pisca |
| ESP32 → LED de conectividade | Com fio | Saída digital no GPIO 26, com resistor de 220 Ω | Estado do Wi-Fi e da sessão MQTT (apagado, piscando ou aceso) | Estado reavaliado a cada ciclo de leitura; pisca a 2 Hz (meio período de 250 ms) por temporizador de hardware |
| Botão → filtro RC → ESP32 | Com fio | Entrada digital no GPIO 32, com filtro RC passa-baixas por hardware (10 kΩ ao 3,3 V e 2,2 µF ao GND, τ = 22 ms) | Troca de tela e avanço do checklist | A cada acionamento |
| ESP32 ↔ MicroSD | Com fio | SPI a 4 MHz (GPIOs 5, 18, 19 e 23) | Linhas CSV gravadas e leituras pendentes lidas para reenvio | 1 linha por segundo |
| Fonte → ESP32 | Com fio | Micro-USB, 5 V | Alimentação do nó e dos módulos | Contínua |
| ESP32 ↔ ponto de acesso Wi-Fi | Sem fio | IEEE 802.11 b/g/n, 2,4 GHz, com antena externa de 3 dBi | Mensagens MQTT, consulta NTP e medição do RSSI | Contínua |
| ESP32 ↔ servidor NTP | Sem fio, pela internet | NTP<sup>[58](#ref58)</sup>, UDP, porta 123 | Data e hora (UTC) | Na inicialização e periodicamente |
| ESP32 ↔ broker MQTT | Sem fio, pela internet | MQTT 3.1.1 sobre TLS 1.2+, porta 8883; leituras em QoS 1 na arquitetura alvo (QoS 0 no protótipo), *Last Will* em QoS 1 retido e assinatura de comandos em QoS 1 | Leituras em JSON e status do nó (publicados), comandos recebidos em `.../cmd` (assinados) e reenvios | Leituras a cada 5 s (de 1 a 60 s); comandos sob demanda |
| Broker → ingestão | Internet | Assinatura MQTT dos tópicos `jll/#` | Mensagens dos nós | A cada mensagem |
| Ingestão → banco de dados | Interna à plataforma | Gravação no banco | Leituras validadas e mensagens rejeitadas | A cada mensagem |
| Banco de dados ↔ motor de regras | Interna à plataforma | Consulta e gravação | Regras e limites; alertas gerados | A cada leitura válida |
| API ↔ dashboard, interface móvel e administração | Sem fio, pela internet | HTTPS e WebSocket sobre TLS | Telas, consultas, alertas em tempo real, cadastros e exportação CSV | Sob demanda; alertas em tempo real |
| Painel web de bancada ↔ broker MQTT (protótipo da Sprint 3) | Sem fio, pela internet | MQTT sobre WebSocket seguro (`wss`), porta 8084, com usuário próprio | Leituras e status assinados em `jll/{propriedade}/{device_id}/#`; comandos publicados em `.../cmd` (QoS 1, sem *retain*) | A cada mensagem; comandos sob demanda |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Fluxo de ponta a ponta: exemplo de um vazamento

&ensp;Para mostrar os blocos trabalhando juntos, considere um vazamento em que a água passa a correr continuamente a 1,5 L/min. O **YF-S201** gera pulsos que o **ESP32** conta por interrupção. No ciclo de leitura seguinte, em menos de 1 s, a vazão é classificada como fluxo lento (*atenção*, RN08); o **LED** fica amarelo e a tela **Água** do **LCD** mostra o estado e a vazão, sem depender da rede (RNF10). No segundo seguinte, a leitura é gravada no **cartão SD**. Em até 5 s, a mensagem JSON é publicada no **broker MQTT** pelo **Wi-Fi** do prédio. O serviço de **ingestão** valida e grava a leitura no **banco de dados**, e o **motor de regras** gera o alerta de atenção após 3 leituras válidas consecutivas acima do limite (RN07). A **API** envia o alerta por WebSocket, e ele aparece na **interface móvel** do técnico responsável pelo ativo (RF022). Se o Wi-Fi cair nesse intervalo, o LED e o LCD continuam sinalizando, as leituras ficam no cartão SD marcadas como pendentes e são reenviadas com a hora original quando a conexão voltar (RF024, RN17).

#### Como a arquitetura suporta os requisitos funcionais

&ensp;O Quadro 24 relaciona os requisitos funcionais aos blocos da arquitetura que os executam.

<div align="center">
<sup>Quadro 24 - Atendimento dos requisitos funcionais pela arquitetura</sup>
</div>

| Grupo de funções | RFs | Blocos responsáveis | Como a arquitetura atende |
|---|---|---|---|
| Aquisição e cálculo das medições | RF001, RF003, RF036 | Sensores, circuitos de proteção e ESP32 | Cada grandeza tem um sensor dedicado e uma ligação adequada ao seu sinal (interrupção para pulsos, ADC1 para sinais analógicos, I²C para sensores digitais). O ESP32 calcula vazão, volume, corrente, tensão, potência e consumo e classifica a qualidade de cada leitura antes de qualquer envio |
| Identificação e data das leituras | RF002 | ESP32 e servidor NTP | O `device_id` é fixo no nó, o `sensor_id` identifica a origem, e a sincronização por NTP dá a data e a hora; sem horário confiável, a leitura é sinalizada (RN02) |
| Classificação e sinalização local | RF037, RF038, RF039, RF041, RF042 | ESP32, LCD, LED RGB e botão | A severidade é calculada no próprio nó, com limites configuráveis, e mostrada no LED e no LCD a cada ciclo de leitura, com ou sem rede |
| Registro local e reenvio | RF024, RF040 | ESP32 e cartão MicroSD | O cartão grava continuamente o CSV e marca as leituras não publicadas, que são reenviadas após a reconexão com a hora original |
| Conexão e publicação | RF004, RF005, RF006, RF030 | ESP32, Wi-Fi do edifício e broker MQTT | Reconexão automática ao Wi-Fi e ao broker, mensagem JSON com os campos da RN04, tópicos que identificam a origem e intervalos lidos da configuração externa; o intervalo de publicação também muda em operação pelo comando recebido em `.../cmd` |
| Recepção, validação e armazenamento | RF007, RF008, RF009, RF023 | Broker, ingestão e banco de dados | A ingestão assina os tópicos, valida cada mensagem e grava as aceitas com qualidade e origem; as rejeitadas e os eventos ficam no registro de eventos |
| Cadastros e controle de acesso | RF010, RF011, RF012, RF013, RF029 | API, banco de dados e área de administração | Os cadastros ligam sensor, dispositivo, ativo e propriedade (RN05), e a API exige autenticação e aplica o perfil e o escopo de cada usuário |
| Regras, alertas e notificação | RF019, RF020, RF021, RF022, RF031, RF034, RF043 | Motor de regras, API, dashboard e interface móvel | As regras ficam no banco e são configuradas pelo dashboard; o motor avalia cada leitura válida, e a API destaca o alerta aos responsáveis por WebSocket; a ciência do alerta (RF031) também chega ao nó pelo tópico `.../cmd` e aparece no LCD e no LED; o watchdog do backend abre o alerta de falta de comunicação (RF043), e o *Last Will* do broker informa a situação `offline` (RF014) |
| Visualização, consolidação e comparação | RF014, RF015, RF016, RF017, RF018, RF025, RF026, RF027, RF028, RF032, RF033, RF035 | Banco de dados, API, dashboard e interface móvel | Os dados ficam centralizados e associados à propriedade e ao período, o que permite consolidar, comparar, calcular EUI e WUI, importar e exportar CSV e mostrar lacunas como dado ausente |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Como a arquitetura suporta os requisitos não funcionais

&ensp;O Quadro 25 mostra a decisão de arquitetura que viabiliza cada requisito não funcional da Seção 3.3.3.

<div align="center">
<sup>Quadro 25 - Atendimento dos requisitos não funcionais pela arquitetura</sup>
</div>

| Eixo | RNFs | Decisão de arquitetura que viabiliza o requisito |
|---|---|---|
| Usabilidade | RNF01, RNF02 | Interfaces separadas por perfil: a móvel do técnico vai direto aos alertas, sem gráficos; a severidade é mostrada com cor, texto e ícone no dashboard e com cor e texto no nó (LED e LCD); a conectividade usa um padrão de pisca, e não uma cor, no LED do GPIO 26 |
| Usabilidade | RNF03 | LCD e LED no próprio nó permitem o diagnóstico no local, sem notebook ou celular, inclusive onde não há sinal |
| Confiabilidade | RNF04 | Reconexão automática ao Wi-Fi e ao broker no firmware; antena externa de 3 dBi para os locais de sinal fraco; RSSI monitorado continuamente |
| Confiabilidade | RNF05 | Cartão MicroSD como buffer local, com marcação de pendentes, e QoS 1 no MQTT, que reenvia até a confirmação; no protótipo, as leituras periódicas saem em QoS 0, e a gravação a 1 Hz no cartão preserva o histórico |
| Confiabilidade | RNF06, RNF07 | Rotinas independentes por sensor no firmware: a falha de um sensor ou do cartão não interrompe os demais; leitura ausente publicada como nula e contada na cobertura (RN13) |
| Desempenho | RNF08, RNF09 | Processamento na borda e publicação curta a cada 5 s; broker com entrega imediata aos assinantes |
| Desempenho | RNF10 | Alerta local calculado e exibido no nó no ciclo de leitura seguinte, em menos de 1 s, sem depender da rede; alerta remoto enviado por WebSocket, sem esperar a recarga da página |
| Desempenho | RNF11 | Consultas feitas pela API ao banco por período e por sensor, sem processamento no navegador |
| Suportabilidade | RNF12 (parcial no ESP32) | Rede, broker, limites e intervalos em configuração externa ao código-fonte, sem recompilar o firmware, é a meta; no protótipo, rede e broker ficam no `secrets.h`, fora do repositório, mas mudá-los exige recompilar; só o intervalo de publicação muda sem recompilar, por comando MQTT |
| Suportabilidade | RNF13, RNF14 | Firmware modular, com classes (simulador) ou funções (protótipo físico) de responsabilidade única; novos nós entram por cadastro, porque o tópico já carrega a propriedade e o `device_id` e a ingestão assina todos os tópicos `jll/#` |
| Segurança | RNF15, RNF16, RNF17 | TLS em todos os trechos pela internet (MQTT na porta 8883 e HTTPS; no protótipo, a API ainda usa HTTP, e a RNF15 é parcial); credenciais de dispositivo separadas das de usuário (RN19); autenticação, perfis e escopo na API; dados pessoais restritos ao cadastro de usuários |
| Capacidade | RNF18, RNF19, RNF20 | O modelo publicação e assinatura escala com a quantidade de nós sem mudar o firmware; banco central com retenção de 6 meses; cartão de 32 GB, muito acima dos 4 GB exigidos |
| Restrições de design | RNF21, RNF24 | Divisor resistivo, malha de 1,65 V e conversor LS1 mantêm todos os pinos abaixo de 3,6 V; nó alimentado por fonte comum de 5 V |
| Restrições de design | RNF22, RNF23 | Ponto de acesso do edifício com RSSI medido antes da instalação; comunicação por Wi-Fi e MQTT com mensagens JSON |
| Organizacionais | RNF25, RNF26, RNF27 | A arquitetura é documentada e versionada com o projeto; o campo `origem` das mensagens separa dados de bancada, de simulação e reais desde o nó até a exportação |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Pontos em aberto da arquitetura

&ensp;Alguns elementos da arquitetura ainda dependem de implementação ou de validação. Na Sprint 3, o protótipo passou a publicar as leituras por MQTT sobre TLS, com data e hora sincronizadas por NTP, a assinar o tópico de comandos, a sinalizar a conectividade no segundo LED e a usar *debounce* do botão por hardware (Seção 3.4.3). Continuam em aberto: (1) a integração do BME280 e do GY-521 ao barramento I²C, prevista para as próximas sprints; (2) o reenvio das leituras pendentes do cartão SD (RF024, RN17), pois no protótipo o campo `reenviada` sai sempre `false`; (3) a publicação periódica em QoS 1, que exige substituir a biblioteca `PubSubClient` ou adotar outra forma de confirmação; (4) a alteração da rede e do broker sem recompilar o firmware (RNF12), já que o `secrets.h` é incorporado na gravação; e (5) o ciclo de 350 ms da RNF09, que vem do protótipo do simulador: no protótipo físico, o ciclo é de cerca de 1 s, por causa da janela de amostragem de energia de 1 s (Seção 3.4.2). Para cumprir essa meta, a amostragem de energia deve rodar em paralelo à leitura dos demais sensores, por exemplo no segundo núcleo do ESP32; se isso não for possível, a meta será revista na Seção 3.3.3.9. As tecnologias definitivas do broker, do banco de dados e do dashboard serão definidas na Seção 3.3.6, e os limites de temperatura e de vibração, com a JLL.

### 3.3.6. Arquitetura do Protótipo (sprint 4)

&ensp;Esta seção apresenta a visão de tecnologia da arquitetura, isto é, o ponto de vista de tecnologia do RM-ODP<sup>[2](#ref2)</sup> (Seção 2): quais tecnologias concretas o protótipo da Sprint 4 usa em cada bloco da arquitetura da Seção 3.3.5. As cinco camadas foram mantidas, como mostra a Figura 2.

<div align="center">

<sup>Figura 2 - Arquitetura do protótipo da Sprint 4 com as tecnologias adotadas em cada camada (RM-ODP, visão de tecnologia)</sup>

<img src="../assets/arquitetura_prototipo_sprint4.svg" alt="Diagrama da arquitetura do protótipo da Sprint 4 em cinco camadas: Campo (YF-S201, SCT-013-030, ZMPT101B com LM358 e os novos BME280/BMP280 no barramento I2C e HW-072 no GPIO 27), Borda (ESP32-WROOM-32U com firmware C++ no Arduino core, LCD 16x2 I2C, LED RGB, LED de conectividade, botão com filtro RC e MicroSD SPI), Rede (Wi-Fi 2,4 GHz e NTP), Nuvem (broker EMQX Cloud Serverless com MQTT sobre TLS na porta 8883, backend em Node.js 22 com API REST na porta 3001 e banco SQLite 3 em modo WAL) e Usuários (frontend web em React 19 com Vite 6 e painel de bancada com MQTT.js), com legenda das ligações e exemplos de fluxos de telemetria, comando e queda do nó." width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

&ensp;Em relação à Seção 3.3.5, quatro camadas mudaram. No campo, entraram o `BMP280`/`BME280` (temperatura no barramento I²C compartilhado com o LCD; com o `BMP280` consolidado na bancada (`#199`), a umidade é publicada como `null` com qualidade `indisponivel`, conforme a `RN12`, e o `BME280` fica como próximo passo) e o `HW-072` (vibração digital no `GPIO 27`, em `pulsos/s`, para o `RF001`). No nó de borda, o LCD ganhou a quinta tela, Ambiente, com a temperatura, a umidade e a vibração (`RF039`). Na nuvem, os blocos de ingestão, banco e API passaram a ser o broker EMQX Cloud *Serverless*<sup>[55](#ref55)</sup>, um backend em Node.js 22 ([`src/backend`](../src/backend)) com cliente MQTT 3.1.1 nativo sobre TLS 1.2+ e watchdog ativo de comunicação (`RF043`), e um banco SQLite 3 em modo WAL, cuja escolha e modelagem estão em [`modelagem_e_selecao_banco_dados.md`](./outros/modelagem_e_selecao_banco_dados.md). Nos usuários, o dashboard passou a ser um frontend web em React 19 com Vite 6 ([`src/frontend`](../src/frontend)); a interface móvel e a área de administração da Seção 3.3.5 ainda não fazem parte do protótipo.

&ensp;As ligações seguem a legenda da Figura 2. Os sensores se ligam ao ESP32 por fio (GPIO, ADC e I²C). O ESP32 se conecta por Wi-Fi 2,4 GHz ao ponto de acesso e, pela internet, ao servidor NTP (UDP 123) e ao broker, por MQTT 3.1.1 sobre TLS na porta 8883 (RF006, RNF15, RNF23). O backend também se conecta ao broker por MQTT sobre TLS, com credenciais próprias, separadas das do nó e das dos usuários (RN19): assina `jll/#`, valida e grava as leituras no SQLite (RF007, RF009) e publica os comandos no tópico `.../cmd`. O frontend conversa só com o backend, por HTTP/JSON na porta 3001. As leituras novas chegam à tela em tempo real por SSE (`/api/stream`), e, se esse canal cair, o painel volta a consultar a API em intervalos curtos (RF014). A parte inferior da Figura 2 mostra três fluxos de mensagens: telemetria, comando e queda do nó.

&ensp;Para dar um exemplo concreto, cada leitura de vazão sai do nó no tópico `jll/prop-01/ESP32-T26-G05/vazao` com um JSON parecido com `{"device_id":"ESP32-T26-G05","sensor_id":"S3","grandeza":"vazao","valor":2.5,"unidade":"L/min","qualidade":"valida","ts_confiavel":true}`, além do horário da leitura. No caminho contrário, quando o técnico muda o intervalo de publicação no painel, o backend publica em `jll/prop-01/ESP32-T26-G05/cmd` a mensagem `{"comando":"intervalo_publicacao","valor":10}`, e o nó passa a enviar as leituras a cada 10 s.

&ensp;No protótipo, o backend e o frontend rodam no computador da bancada, e a ligação entre eles ainda usa HTTP sem criptografia. Para cumprir a RNF15 fora da bancada, essa ligação deve passar a HTTPS na implantação.

#### Diagrama de blocos do protótipo

&ensp;A Figura 3 detalha a Figura 2 no nível de bloco: cada componente aparece com o modelo, a função e as especificações da informação que coleta ou apresenta, e cada ligação traz o meio, o protocolo e o pino ou a porta usados. Os blocos e as camadas têm os mesmos nomes da Figura 2. A fonte editável está em [`document/outros/arquitetura_tecnologia_prototipo.mmd`](./outros/arquitetura_tecnologia_prototipo.mmd).

<div align="center">
<sup>Figura 3 - Diagrama de blocos do protótipo da Sprint 4 com a tecnologia, a função e as ligações de cada bloco</sup>
</div>

<img src="../assets/arquitetura_blocos_prototipo_sprint4.svg" alt="Diagrama de blocos do protótipo da Sprint 4 em cinco camadas, de cima para baixo: Campo (YF-S201, SCT-013-030, ZMPT101B com LM358, BMP280 ou BME280 e HW-072), Nó IoT de borda (ESP32-WROOM-32U com botão, fonte, LED RGB, LED de conectividade, MicroSD e LCD 16x2), Rede e horário (ponto de acesso Wi-Fi e servidor NTP), Nuvem (EMQX Cloud, ingestão MQTT do backend, backend Node.js 22 e SQLite 3) e Interfaces do usuário (painel web de bancada e frontend React 19 com Vite 6), com a tecnologia, a função e o tipo de ligação de cada bloco." width="100%">

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;**Camada 1: campo.** O `YF-S201` e o `HW-072` são sensores digitais: o primeiro gera pulsos proporcionais à vazão, reduzidos de 5 V para 3,3 V por um divisor resistivo antes do `GPIO 25`; o segundo fecha uma chave de vibração e entrega pulsos no `GPIO 27`, que o firmware conta por segundo para classificar a vibração como leve (1 a 4 disparos/s) ou alta (5 ou mais). O `SCT-013-030` e o conjunto `ZMPT101B` + `LM358` são analógicos e entregam formas de onda de corrente e de tensão centralizadas em 1,65 V, lidas pelo ADC1 nos `GPIO 34` e `35`; o ADC2 não é usado porque fica indisponível com o Wi-Fi ligado. O sensor de temperatura conversa por I²C no mesmo barramento do LCD, e o firmware identifica pelo *chip ID* se está ligado um `BMP280`, que mede só temperatura, ou um `BME280`, que mede também a umidade.

&ensp;**Camada 2: nó de borda.** O `ESP32-WROOM-32U` executa o firmware em C++ sobre o núcleo Arduino para ESP32, que roda sobre o FreeRTOS. A cada ciclo, de cerca de 1 s, ele amostra os sinais analógicos a 1.000 amostras/s para calcular os valores RMS, converte os pulsos em vazão e em taxa de vibração, lê a temperatura e a umidade, classifica a qualidade de cada leitura e atualiza o LCD, os dois LEDs e o arquivo CSV do cartão MicroSD; a cada 5 s, intervalo ajustável de 1 a 60 s por comando remoto, publica as 9 leituras (água, energia, sinal, temperatura e vibração em `pulsos/s`) em JSON. O LCD 16x2 recebe o texto das cinco telas por I²C através do conversor de nível `LS1`, que protege os pinos de 3,3 V do ESP32 dos 5 V do display. O LED RGB indica o estado da água e as falhas do nó, o LED do `GPIO 26` indica a conectividade e o botão do `GPIO 32`, com *debounce* por hardware (filtro RC com τ = 22 ms), alterna as telas.

&ensp;**Camada 3: rede e horário.** O nó se conecta ao ponto de acesso Wi-Fi de 2,4 GHz com WPA2 e, pela internet, consulta o servidor NTP para obter a hora UTC usada no `timestamp` das leituras.

&ensp;**Camada 4: nuvem.** O nó se conecta ao EMQX Cloud por MQTT 3.1.1 sobre TLS na porta 8883, valida o certificado do broker pela CA DigiCert Global Root G2 e se autentica com usuário próprio (`RN19`, `RNF15`). Ele publica cada grandeza em `jll/prop-01/ESP32-T26-G05/<grandeza>` com QoS 0, registra o *Last Will* `offline` em `.../status` com QoS 1 retido e assina `.../cmd` com QoS 1. O backend em Node.js 22 ([`src/backend`](../src/backend)) não usa bibliotecas externas obrigatórias: conecta-se ao mesmo broker por cliente MQTT 3.1.1 nativo sobre TLS 1.2+ (`mqtts://`, porta 8883) com credencial própria (`RN19`), assina `jll/#` (QoS 1), valida o JSON das leituras (`RF008`, `RN04`, `RN12`), avalia as regras de alerta (`RF020`), monitora silêncio operacional via watchdog ativo `RN11`/`RF043`, grava tudo no SQLite 3 em modo WAL pelo módulo nativo `node:sqlite` (`RF009`), publica comandos (`intervalo_publicacao` e `ciencia_alerta`) em `.../cmd` com QoS 1 e expõe uma API REST com eventos em tempo real por SSE filtrado por prédio e perfil na porta 3001, com login por `scrypt`, sessão de 30 min e acesso por escopo (`RN18`, `RNF16`).

&ensp;**Camada 5: interfaces do usuário.** O frontend em React 19 com Vite 6 ([`src/frontend`](../src/frontend)) faz login na API e recebe telemetria, status e alertas em tempo real por SSE (`/api/stream`), com ressincronia periódica de reserva, mostrando o estado atual, o histórico em gráficos (Recharts), os alertas com ciência e os comandos remotos. Na Sprint 4, o painel web de bancada (`src/dashboard/index.html`) ainda ficava disponível para testes: era uma página HTML5 com a biblioteca MQTT.js que se conectava direto ao EMQX por WebSocket seguro na porta 8084, com usuário próprio. Na Sprint 5, ele foi removido, e o frontend em React passou a ser a única interface.

#### Tabela dos possíveis componentes e tecnologias

&ensp;Os Quadros 26 e 27 comparam as alternativas avaliadas para cada componente e cada tecnologia das Figuras 2 e 3, com vantagens, limitações, custo ou licença e a opção escolhida. O Quadro 26 cobre todo o hardware do nó, do microcontrolador à montagem, e o Quadro 27 cobre o firmware, a rede e as camadas de nuvem e de interface. Cada bloco das figuras tem uma linha **Adotada** nos quadros, e os componentes físicos adotados são os itens da lista de materiais (Quadro 3). A coluna Escolha usa cinco rótulos: **Adotada** (usada na solução; no hardware, consta da lista de materiais); **Substituta na bancada** (usada provisoriamente no protótipo no lugar da adotada); **Indicada para a implantação** (troca recomendada para os prédios, depois da validação do protótipo); **Alternativa** (viável, mas não escolhida); e **Descartada** (não atende a um requisito ou a uma restrição do projeto).

&ensp;Os custos de hardware estão em reais, com o preço no cartão, a mesma base da lista de materiais. Vêm do Quadro 3, da pesquisa de mercado de componentes de prateleira ([`outros/pesquisa_mercado_prateleira.md`](outros/pesquisa_mercado_prateleira.md)) e, para os itens que não constam desses documentos, da loja Usinainfo, consultada em 2 dez. 2026. As exceções estão marcadas na própria célula. Os dados do banco de dados resumem a comparação de [`outros/modelagem_e_selecao_banco_dados.md`](outros/modelagem_e_selecao_banco_dados.md).

<div align="center">
<sup>Quadro 26 - Possíveis componentes de hardware do nó, com vantagens, limitações, custo e opção escolhida</sup>
</div>

| Bloco (ref.) | Alternativa | Vantagens | Limitações | Custo (R$) | Escolha |
|---|---|---|---|---:|:---:|
| **Microcontrolador (U1, ANT1)** | ESP32-WROOM-32U DevKitC V4 + antena externa 2,4 GHz 3 dBi<sup>[45](#ref45)</sup> | Wi-Fi 2,4 GHz integrado (`RNF23`), dois núcleos a 240 MHz, ADC1 livre com o Wi-Fi ligado para os sinais de energia, I²C, SPI e interrupções; a antena externa pode ficar fora do quadro metálico | Antena precisa ser fixada; custa cerca de R$ 28 a mais que a versão com antena na placa | 71,02 | **Adotada** |
| | ESP32 DevKitC V4 (WROOM-32, antena na placa) | Mesmo chip, pinagem e firmware; a opção mais barata | Antena na placa perde alcance em subsolos e casas de máquinas | 42,90 | Alternativa |
| | ESP32-S3 DevKitC<sup>[78](#ref78)</sup> | Mais memória e processamento | Outra numeração de GPIO, exige retrabalho no firmware sem ganho para o projeto | 67,90 | Descartada |
| | NodeMCU V3 (ESP8266)<sup>[79](#ref79)</sup> | Wi-Fi integrado, placa conhecida | Um único canal de ADC, insuficiente para os dois sinais analógicos de energia; menos GPIO; custa quase o mesmo que o ESP32 com antena na placa | 44,48 | Descartada |
| **Vazão de água (S3)** | YF-S201, 1/2", 1 a 30 L/min<sup>[48](#ref48)</sup> | Barato, saída em pulsos lida por interrupção (`RF001`); já validado no firmware | Corpo plástico, precisão de bancada, sem certificação metrológica; pulso de 5 V exige divisor resistivo (`RNF21`) | 27,94 | **Adotada** |
| | YF-B7, 1/2", metálico, com termistor | Corpo metálico, mais durável; mede também a temperatura da água | Cerca de 3,5 vezes o preço; também sem certificação e com pulso de 5 V | 101,43 | Alternativa |
| | Hidrômetro unijato 1/2" com emissor de pulsos | Equipamento com selo do Inmetro, já presente nos prédios; emissor *reed* ligado direto ao GPIO, sem divisor | Instalação hidráulica por profissional; emissor depende da marca do hidrômetro | 192,68 (composição de obra ORSE, com fornecimento e assentamento, sem o emissor) | Indicada para a implantação |
| **Corrente e tensão (S2, S5, J1)** | SCT-013-030 (30 A : 1 V)<sup>[47](#ref47)</sup> + ZMPT101B com LM358 | Medição não invasiva da corrente; dois sinais analógicos no ADC1 permitem calcular potência e consumo no nó (`RF001`) | ADC do ESP32 não linear nas pontas; exige calibração e a malha de referência de 1,65 V | 79,58 | **Adotada** |
| | PZEM-004T V4.0, 100 A, UART | Entrega tensão, corrente, potência, energia e fator de potência já calibrados; substitui S2, S5 e os passivos | Bornes ligados direto à rede de 127/220 V, instalação por eletricista conforme a NBR 5410<sup>[50](#ref50)</sup> | 103,04 | Indicada para a implantação |
| | PZEM-016, Modbus RS485 + conversor HW-519 | RS485 aceita cabos longos; Modbus é padrão em automação predial | Cerca de 3 vezes o custo do conjunto adotado; mesma exigência de instalação | 242,48 | Alternativa |
| **Temperatura e umidade (S1)** | GY-BME280-3.3 (Bosch BME280)<sup>[46](#ref46)</sup> | Temperatura e umidade (`RF001`) por I²C, no mesmo barramento do LCD; também mede pressão | O mais caro entre as opções I²C | 73,51 | **Adotada** |
| | Módulo BMP280 (Bosch)<sup>[62](#ref62)</sup> | Mesmos pinos e endereços I²C (0x76/0x77) do BME280; o firmware identifica o modelo pelo *chip ID* e usa a biblioteca correspondente | Não mede umidade: com o BMP280 a umidade é publicada como `null` com qualidade `indisponivel` (`RN12`), e o BME280 fica como próximo passo (`#199`) | 9,38 | Substituta na bancada |
| | Módulo DHT22/AM2302<sup>[80](#ref80)</sup> | Temperatura e umidade a baixo custo | Protocolo próprio de um fio, uma leitura a cada 2 s, ocupa mais um GPIO | 26,87 | Descartada |
| | DS18B20 à prova d'água, 1-Wire | Sonda encapsulada, boa para a superfície de tubos e bombas | Só temperatura; ocupa mais um GPIO | 11,61 | Alternativa |
| **Vibração (S4)** | HW-072, chave de vibração de mola com comparador e saída digital | Barato; saída digital contada por interrupção no `GPIO 27`, sem carga no I²C; sensibilidade ajustável por potenciômetro | Indica a presença e a taxa de disparos (leve ou alta), sem medir amplitude nem frequência | 10,71 (módulo equivalente SW-18015) | **Adotada** |
| | GY-521 (MPU-6050), acelerômetro de 3 eixos<sup>[49](#ref49)</sup> | Mede aceleração em 3 eixos por I²C, base para calcular o RMS da vibração de motores e bombas | Exige mais processamento e amostragem rápida no nó; disputa o barramento I²C com o LCD e o S1 | 34,38 | Alternativa |
| **Display (LCD1, LS1)** | LCD 16x2 com módulo I²C (PCF8574) + conversor de nível LS1 | Barato, já integrado ao firmware; cinco telas alternadas pelo botão | Só 2 linhas; funciona em 5 V e exige o conversor de nível (`RNF21`) | 19,90 + 3,90 | **Adotada** |
| | OLED 0,96" 128x64 I²C | Opera em 3,3 V, dispensa o conversor; alto contraste e baixo consumo (`RNF24`) | Tela pequena para leitura a distância; exige trocar a biblioteca | 27,94 | Indicada para a implantação |
| | LCD 20x4 com módulo I²C | Quatro linhas permitem mostrar água, energia e alertas na mesma tela | Maior, mais caro e com mais consumo da luz de fundo | 36,90 | Alternativa |
| **Sinalização local (LED1, LED2)** | LED RGB difuso 5 mm (cátodo comum) + LED vermelho 5 mm no `GPIO 26` | Severidade da água e falhas visíveis a distância pela cor; estado da conexão pelo LED vermelho (aceso, piscando ou apagado) | Exige quatro resistores de 220 Ω e quatro GPIO | 1,90 + 0,20 | **Adotada** |
| | Módulo *buzzer* ativo 3,3 a 5 V | Aviso sonoro de alerta crítico | Ruído pouco útil em casa de máquinas; não indica o tipo de alerta | 13,30 | Alternativa |
| | Só o LCD, sem LEDs | Nenhum componente a mais | Estado só legível de perto, na tela certa | 0,00 | Descartada |
| **Botão de telas (SW1)** | Chave táctil 6x6 mm com filtro RC (10 kΩ e 2,2 µF, τ = 22 ms) | Elimina por hardware os repiques do contato, sem pausas no firmware | Dois componentes passivos a mais na montagem | 0,40 + 0,09 + 0,39 | **Adotada** |
| | Chave táctil com *debounce* só por software | Nenhum componente a mais | Depende de temporização no firmware, que disputa tempo com a amostragem do ADC | 0,40 | Alternativa |
| **Armazenamento local (SD1)** | Mini módulo microSD SPI de 3,3 V | Feito para 3,3 V, ligado direto ao SPI do ESP32, sem regulador nem conversor; guarda o CSV local e as leituras pendentes (`RN17`, `RNF19`) | Depende de a linha de 3,3 V da placa suportar o pico de gravação do cartão | 6,44 | **Adotada** |
| | Módulo microSD SPI de 5 V com nível lógico de 3,3 V | Regulador próprio alivia a linha de 3,3 V do ESP32 | Um pouco maior e mais caro | 10,03 | Alternativa |
| | OpenLog (ATmega328P) com microSD | Grava sozinho, sem ocupar o ESP32 | Só grava: o ESP32 não relê os dados para reenviá-los após a queda da rede (`RN17`) | 53,19 | Descartada |
| **Cartão de memória (SD2)** | SanDisk Ultra microSDHC 32 GB, classe 10 | Já vem em FAT32, lido pela biblioteca `SD`; 32 GB atendem com folga ao mínimo de 4 GB (`RNF19`) | Cartão de uso geral, não feito para gravação contínua | 111,00 | **Adotada** |
| | WD Purple microSD 32 GB, 16 TBW | Feito para gravação contínua, mais durável em operação 24 h | Mais caro | 143,31 (preço no PIX) | Indicada para a implantação |
| | SanDisk microSD 64 GB, classe 10 | Mais capacidade | Vem em exFAT, que a biblioteca `SD` do ESP32 não lê na configuração atual | 199,90 | Descartada |
| **Alimentação (PS1, CB1)** | Fonte chaveada 5 V / 2 A micro-USB + cabo micro-USB de 2 m | Atende à corrente máxima do nó (`RNF24`) e alimenta o YF-S201 em 5 V | Depende de tomada próxima ao ponto de instalação | 19,90 + 9,90 | **Adotada** |
| | Fonte chaveada micro-USB 2 A (Usinainfo) | Mesma especificação, um pouco mais barata | Sem ganho técnico em relação à adotada | 18,83 | Alternativa |
| | Porta USB do computador da bancada | Nenhum custo e já permite gravar o firmware | Só serve na bancada, sem autonomia no prédio | 0,00 | Descartada |
| **Montagem (BB1, jumpers e passivos)** | Protoboard de 830 pontos, jumpers, resistores, capacitores e conector P2 | Permite alterar o circuito a cada sprint sem solda | Contatos podem se soltar com vibração; não serve para instalação fixa | 32,52 | **Adotada** |
| | Placa de circuito impresso dedicada | Ligações fixas e robustas, próprias para a instalação nos prédios | Exige projeto da placa e fabricação; custo depende de cotação | Sob cotação | Indicada para a implantação |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com preços no cartão da lista de materiais (Quadro 3), da pesquisa de mercado de componentes de prateleira e da loja Usinainfo (consulta em 2 dez. 2026).</sup>
</div>

<div align="center">
<sup>Quadro 27 - Possíveis tecnologias de firmware, rede, nuvem e interface, com vantagens, limitações, custo ou licença e opção escolhida</sup>
</div>

| Bloco | Alternativa | Vantagens | Limitações | Custo ou licença | Escolha |
|---|---|---|---|---|:---:|
| **Firmware do nó** | C++ sobre o núcleo Arduino para ESP32 (FreeRTOS) | Bibliotecas prontas para LCD, BME280/BMP280, SD, Wi-Fi, TLS e MQTT (PubSubClient<sup>[56](#ref56)</sup>); código já validado nas Sprints 2 e 3 | Abstrai parte do controle fino do ESP-IDF; a PubSubClient só publica com QoS 0 | Gratuito, código aberto | **Adotada** |
| | ESP-IDF (C) | Controle total de tarefas, energia e periféricos; cliente MQTT oficial com QoS 1 e 2<sup>[82](#ref82)</sup> | Curva de aprendizado maior e reescrita do firmware atual | Gratuito, código aberto | Alternativa |
| | MicroPython | Código mais curto e rápido de alterar | Mais lento para amostrar o ADC a 1.000 amostras/s e mais uso de memória | Gratuito, código aberto | Descartada |
| **Rede do nó** | Wi-Fi 2,4 GHz com WPA2, integrado ao ESP32 | Sem componente a mais; usa a rede já existente nos prédios (`RNF23`) | Sinal fraco em subsolos; depende da rede do cliente | 0,00 (integrado ao U1) | **Adotada** |
| | Módulo Ethernet W5500 (SPI) | Ligação por cabo, imune a sinal fraco | Exige ponto de rede no local e quatro pinos SPI a mais | 60,21 | Alternativa |
| **Horário das leituras** | NTP pela internet (UDP 123)<sup>[58](#ref58)</sup> | Hora UTC sem componente a mais (`RN02`) | Sem internet desde a inicialização, a leitura fica sem horário confiável (`ts_confiavel` falso) | 0,00 | **Adotada** |
| | Módulo RTC DS3231 (I²C) | Mantém a hora sem internet, com bateria própria | Precisa de ajuste inicial e de uma bateria; mais um dispositivo no I²C | 37,60 | Alternativa |
| **Broker MQTT** | EMQX Cloud Serverless<sup>[55](#ref55)</sup> | Broker gerenciado, sem servidor próprio; MQTT sobre TLS na porta 8883 e WebSocket seguro na 8084 (`RF006`, `RNF15`); usuários separados para nó, backend e painel (`RN19`) | Depende de serviço externo e da internet; acima da cota gratuita, passa a ser cobrado por uso | Cota gratuita de 1 milhão de minutos de sessão e 1 GB de tráfego por mês<sup>[63](#ref63)</sup> | **Adotada** |
| | HiveMQ Cloud Serverless | Também gerenciado, com TLS e WebSocket | Plano gratuito sem SLA de disponibilidade | Gratuito até 100 conexões e 10 GB por mês<sup>[64](#ref64)</sup> | Alternativa |
| | Eclipse Mosquitto auto-hospedado | Leve e de código aberto; controle total da configuração | O grupo teria de manter o servidor, o certificado TLS, as atualizações e a disponibilidade; sem TLS, na porta 1883, não atende à `RNF15` e só serve como contingência de bancada | Gratuito (EPL-2.0/EDL-1.0)<sup>[65](#ref65)</sup>, mais o custo do servidor | Alternativa |
| | AWS IoT Core | Escala alta e regras integradas a outros serviços da AWS | Autenticação por certificado X.509 por dispositivo, mais complexa; custo por mensagem e por minuto de conexão | Pago por uso<sup>[66](#ref66)</sup>; contas novas recebem até US$ 200 em créditos por 6 meses<sup>[81](#ref81)</sup> | Descartada |
| **Backend** | Node.js 22 sem dependências externas obrigatórias | Mesma linguagem do frontend; cliente MQTT 3.1.1 sobre TLS, API REST e SSE e banco (`node:sqlite`) com módulos nativos; validação e regras de alerta (`RF007`, `RF008`, `RF020`) | O módulo `node:sqlite` ainda é marcado como experimental no Node.js 22<sup>[67](#ref67)</sup>; o cliente MQTT próprio exige mais testes que uma biblioteca pronta | Gratuito (licença MIT) | **Adotada** |
| | Python 3 com FastAPI e paho-mqtt | Bibliotecas maduras e documentação automática da API | Uma segunda linguagem no projeto e mais dependências externas para manter | Gratuito, código aberto | Alternativa |
| | Node-RED<sup>[77](#ref77)</sup> | Fluxos visuais com nós MQTT prontos, rápido para prototipar | Regras de negócio, perfis de acesso e testes difíceis de versionar e revisar em código | Gratuito (Apache-2.0) | Descartada |
| **Banco de dados** | SQLite 3 em modo WAL | Embutido no backend, sem servidor; ACID, chaves estrangeiras e leitura concorrente com um escritor (`RF009`); custo zero | Um escritor por vez; para 20 nós por 6 meses, exige migração (`RNF18`, `RNF19`) | Domínio público<sup>[68](#ref68)</sup> | **Adotada** |
| | PostgreSQL com TimescaleDB | Múltiplos escritores, compressão e retenção de séries temporais | Exige provisionar e manter uma instância | PostgreSQL de código aberto; no TimescaleDB, o núcleo é Apache-2.0, e a compressão e a retenção ficam na edição Community, sob licença própria, gratuita para uso próprio<sup>[73](#ref73)</sup> | Indicada para a implantação |
| | InfluxDB<sup>[74](#ref74)</sup> | Banco de séries temporais com retenção nativa | Fraco para cadastros, perfis e relacionamentos: exigiria um segundo banco | Gratuito na versão de código aberto (MIT) | Descartada |
| | MongoDB | Esquema flexível para mensagens JSON | Integridade referencial feita na aplicação (`RN01`, `RN05`) | Gratuito na edição Community (SSPL)<sup>[75](#ref75)</sup> | Descartada |
| **Frontend (dashboard)** | React 19<sup>[69](#ref69)</sup> com Vite 6<sup>[70](#ref70)</sup> e Recharts<sup>[71](#ref71)</sup> | Componentes reutilizáveis, gráficos de série temporal (`RF014`, `RF015`) e build rápido; telas próprias para ciência de alertas e comandos (`RF030`, `RF031`) | Exige etapa de build e conhecimento do ecossistema React | Gratuito (licença MIT) | **Adotada** |
| | Vue 3 com Vite | Curva de aprendizado menor e mesmo tipo de build | Sem ganho técnico que justificasse trocar a base já desenvolvida | Gratuito (licença MIT) | Alternativa |
| | Grafana | Painéis de série temporal e alertas prontos | Pouco controle sobre os fluxos de ciência, comandos e perfis do projeto | Gratuito na versão de código aberto (AGPL-3.0)<sup>[76](#ref76)</sup> | Descartada |
| **Painel de bancada** | Página HTML5 com MQTT.js<sup>[72](#ref72)</sup> | Conecta direto ao broker por WebSocket seguro, sem backend; útil nos testes do nó | Sem histórico, login nem perfis de acesso | Gratuito (licença MIT) | **Adotada** (só para testes) |
| | Cliente MQTT de mesa (MQTT Explorer) | Nenhum código a manter | Não mostra cartões, cores nem idade dos dados para quem não é técnico | Gratuito, código aberto | Alternativa |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base na documentação e nas tabelas de preço de cada tecnologia (consulta em 2 dez. 2026), na loja Usinainfo (preço no cartão) e em <a href="outros/modelagem_e_selecao_banco_dados.md"><code>document/outros/modelagem_e_selecao_banco_dados.md</code></a>.</sup>
</div>

&ensp;O sensor de temperatura adotado é o BME280, porque o `RF001` pede temperatura e umidade. O módulo usado na bancada veio com o chip BMP280, que o firmware reconhece automaticamente, e por isso a umidade aparece como indisponível até a troca do módulo, como registra a Tabela 1.1 do Manual. Para a vibração, o HW-072 substituiu o GY-521 da Revisão 3 da lista de materiais, porque é o sensor montado, integrado ao firmware e publicado por MQTT. As opções indicadas para a implantação, como o hidrômetro com emissor de pulsos, o PZEM-004T, o OLED, o cartão WD Purple, a placa de circuito impresso e o PostgreSQL com TimescaleDB, valem para os prédios, depois da validação do protótipo, e não entram no Quadro 3.

#### Justificativas técnicas das escolhas arquiteturais

&ensp;As escolhas das Figuras 2 e 3, comparadas nos Quadros 26 e 27, seguiram cinco critérios: medir com confiança e com segurança elétrica na bancada; proteger o transporte dos dados e separar as credenciais de cada cliente; manter o protótipo modular, fácil de reproduzir e barato; respeitar as regras de integridade dos dados (RN01 a RN17); e deixar um caminho claro para a implantação nos prédios da JLL. A ligação de cada bloco com os requisitos está no Quadro 24.

&ensp;**Microcontrolador e sensores de campo (Quadro 26).** O `ESP32-WROOM-32U DevKitC V4` com antena externa de 3 dBi<sup>[45](#ref45)</sup> foi escolhido porque junta Wi-Fi de 2,4 GHz, dois núcleos de 240 MHz e dois canais do `ADC1` (`GPIO 34` e `35`) que continuam funcionando com o rádio ligado. Essa última exigência tirou o `NodeMCU V3 (ESP8266)`<sup>[79](#ref79)</sup>, que tem um único canal analógico. O `ESP32-S3 DevKitC`<sup>[78](#ref78)</sup> muda a numeração dos pinos sem trazer ganho para o nó, e o `ESP32 DevKitC V4` com antena na placa perde sinal em subsolos e casas de máquinas, por isso ficou como alternativa.

&ensp;Nos sensores de água e de energia, pesaram a segurança na bancada e o custo. O `YF-S201`<sup>[48](#ref48)</sup> (R$ 27,94) gera pulsos que o ESP32 conta por interrupção e só precisa de um divisor de tensão de 5 V para 3,3 V. O `YF-B7` custa cerca de 3,5 vezes mais e também não tem certificação metrológica. Para corrente e tensão, o conjunto `SCT-013-030`<sup>[47](#ref47)</sup> e `ZMPT101B` com `LM358` (R$ 79,58) mede a corrente sem abrir o circuito e permite calcular a potência e o consumo no próprio nó. O `PZEM-004T V4.0` exige ligar fios direto na rede de 127/220 V, e o `PZEM-016` custa três vezes mais. Para a implantação nos prédios, ficam indicados o hidrômetro com emissor de pulsos, que tem selo do Inmetro, e o `PZEM-004T`, que já vem calibrado de fábrica, instalado por eletricista conforme a NBR 5410<sup>[50](#ref50)</sup>.

&ensp;Para temperatura e umidade, o `GY-BME280-3.3`<sup>[46](#ref46)</sup> foi adotado porque mede as duas grandezas no mesmo barramento I²C do display, sem ocupar outro pino. O `DHT22/AM2302`<sup>[80](#ref80)</sup> usa um protocolo próprio e lento, uma leitura a cada 2 s, e foi descartado. O `DS18B20` mede só temperatura e ficou como alternativa. Na bancada da Sprint 4, o módulo recebido veio com o chip `BMP280`<sup>[62](#ref62)</sup>, que usa os mesmos pinos e o mesmo endereço. O firmware reconhece o chip sozinho, publica a temperatura em °C e, com o `BMP280` consolidado na POC (`#199`), publica a umidade como `null` com qualidade `indisponivel` (`RN12`), mantendo-a indisponível no LCD e no CSV; o `BME280` fica como próximo passo, passando a ser lido sem mudar o código quando instalado. Para vibração, o `HW-072`<sup>[88](#ref88)</sup> (R$ 10,71) foi preferido ao `GY-521 (MPU-6050)`<sup>[49](#ref49)</sup> (R$ 34,38): funciona em 3,3 V, é contado por interrupção no `GPIO 27`, em pulsos por segundo, e não disputa o barramento I²C nem o tempo da amostragem de energia. O `GY-521` continua como alternativa se a JLL precisar da aceleração da vibração em m/s².

&ensp;**Interfaces locais, armazenamento, alimentação e montagem (Quadro 26).** O `LCD 16x2 I²C` com o conversor de nível `LS1` (R$ 23,80) mostra as cinco telas de diagnóstico e mantém os pinos do ESP32 abaixo de 3,6 V. Ele é mais barato e gasta menos que o `LCD 20x4`. O `OLED 0,96"` funciona em 3,3 V, dispensa o conversor e fica indicado para a implantação. O LED RGB mostra a situação da água e as falhas, e o LED vermelho do `GPIO 26` mostra a conexão, o que permite entender o estado do nó de longe. Por isso, usar só o LCD foi descartado. O *buzzer* ficou como alternativa, porque um aviso sonoro ajuda pouco numa casa de máquinas barulhenta. No botão de telas, o filtro RC (`10 kΩ` e `2,2 µF`) elimina os repiques do contato sem pausar a leitura dos sensores, o que o filtro só por software não garantia.

&ensp;No armazenamento local, o mini módulo microSD SPI de 3,3 V (R$ 6,44) liga direto ao ESP32 e é menor e mais barato que o módulo de 5 V (R$ 10,03). Ele também permite que o ESP32 releia o CSV, o que será necessário para o reenvio das leituras após uma queda de rede (RN17), ainda não implementado. O `OpenLog` só grava e foi descartado por isso. O cartão `SanDisk Ultra 32 GB` já vem em FAT32 e passa com folga do mínimo de 4 GB da RNF19. Os cartões de 64 GB vêm em exFAT, que a biblioteca `SD` não lê. O `WD Purple 32 GB`, feito para gravação contínua, fica indicado para a implantação. A fonte de `5 V / 2 A` com cabo de 2 m dá folga de corrente ao nó e alimenta o `YF-S201`; a porta USB do computador só serve na bancada. A protoboard de 830 pontos continua no protótipo porque permite mudar o circuito sem solda, e a instalação fixa em campo deve usar uma placa de circuito impresso.

&ensp;**Firmware, rede e horário (Quadro 27).** O firmware em C++ sobre o núcleo Arduino para ESP32, que roda sobre o FreeRTOS, aguenta a amostragem de energia a 1.000 amostras/s e reaproveita bibliotecas já testadas nas Sprints 2 e 3 (`WiFiClientSecure`, `PubSubClient`<sup>[56](#ref56)</sup>, `LiquidCrystal_I2C`, `Adafruit BME280/BMP280` e `SD`). O `MicroPython` gasta mais memória e é lento para essa amostragem. O `ESP-IDF`<sup>[82](#ref82)</sup> fica como alternativa se a telemetria precisar de QoS 1, que a `PubSubClient` não oferece na publicação. Na rede, o Wi-Fi integrado e o NTP<sup>[58](#ref58)</sup> não custam hardware a mais, ao contrário do módulo `Ethernet W5500` (R$ 60,21) e do relógio `RTC DS3231` (R$ 37,60). Quando o nó liga sem internet, a leitura sai com `ts_confiavel = false`, como pede a RN02.

&ensp;**Broker MQTT, backend e banco de dados (Quadro 27).** O `EMQX Cloud Serverless`<sup>[55](#ref55)</sup> foi adotado porque é um broker gerenciado, com MQTT 3.1.1<sup>[18](#ref18)</sup> sobre TLS 1.2<sup>[53](#ref53)</sup> na porta 8883 e WebSocket<sup>[57](#ref57)</sup> seguro na porta 8084, dentro da cota gratuita (1 milhão de minutos de sessão e 1 GB por mês<sup>[63](#ref63)</sup>). Cada cliente tem seu próprio usuário: `esp32-g5`, `backend-g5` e `painel-g5` (RN19). Com ele, o grupo não precisa manter servidor e certificados, como no `Eclipse Mosquitto`<sup>[65](#ref65)</sup>. O `HiveMQ Cloud`<sup>[64](#ref64)</sup> não garante disponibilidade no plano gratuito, e o `AWS IoT Core`<sup>[66](#ref66),[81](#ref81)</sup> exige um certificado por placa e cobra por uso, por isso foi descartado nesta prova de conceito.

&ensp;O backend (`src/backend`) usa `Node.js 22` sem dependências externas obrigatórias. Assim, o projeto fica com uma só linguagem no backend e no frontend, a configuração fica fora do código, no arquivo `.env`, e o serviço roda em qualquer computador da bancada sem instalar pacotes. Com módulos nativos (`node:http`, `node:tls`, `node:crypto`, `node:sqlite`<sup>[67](#ref67)</sup> e `node:test`), o serviço faz:
- o cliente MQTT sobre TLS, com reconexão automática;
- a validação de cada mensagem recebida;
- o motor de regras de alerta;
- o vigia da falta de comunicação;
- o login com senha protegida por `scrypt` e sessão de 30 min;
- o controle de acesso por perfil e por prédio;
- o limite de requisições;
- o SSE, um canal em que o servidor empurra a novidade para a tela.

O módulo `node:sqlite` ainda é experimental no Node.js 22, e um cliente MQTT próprio precisa de cuidado. Por isso, o backend tem testes automáticos de banco, de API e de integração MQTT com TLS (`src/backend/tests/`). `Python 3 + FastAPI + paho-mqtt` também funcionaria, mas traria uma segunda linguagem ao projeto. O `Node-RED`<sup>[77](#ref77)</sup> foi descartado porque dificulta versionar, revisar e testar as regras de negócio e de acesso.

&ensp;No protótipo, os dados ficam no `SQLite 3 em modo WAL`<sup>[68](#ref68)</sup>. Ele garante que cada gravação seja feita por inteiro ou não seja feita, liga as tabelas por chaves estrangeiras e recusa leitura indisponível gravada como zero (RN12). Também tem um índice que impede gravar duas vezes a mesma leitura e funciona sem servidor próprio. O `InfluxDB`<sup>[74](#ref74)</sup> é fraco para cadastros e perfis e exigiria um segundo banco. O `MongoDB`<sup>[75](#ref75)</sup> deixaria a integridade dos dados por conta da aplicação. O SQLite aceita um escritor por vez e não aguenta 20 nós por 6 meses, cerca de 311 milhões de leituras (RNF18 e RNF19). Por isso, todo o acesso aos dados ficou em repositórios com SQL padrão, para facilitar a migração para **PostgreSQL com TimescaleDB**<sup>[73](#ref73)</sup> na implantação, conforme [`modelagem_e_selecao_banco_dados.md`](./outros/modelagem_e_selecao_banco_dados.md).

&ensp;**Interfaces do usuário (Quadro 27).** O frontend usa `React 19`<sup>[69](#ref69)</sup>, `Vite 6`<sup>[70](#ref70)</sup> e `Recharts`<sup>[71](#ref71)</sup>, porque o grupo precisava controlar os fluxos que a JLL pediu:
- telas por perfil (técnico, gestor e analista de sustentabilidade);
- leituras em tempo real por SSE;
- gráficos de histórico que mostram os períodos sem leitura como lacuna;
- registro de ciência de alerta;
- envio de comandos com validação.

O `Vue 3` seria equivalente, mas não justificava refazer o que já estava pronto. O `Grafana`<sup>[76](#ref76)</sup> limita a personalização desses fluxos. O painel de bancada em `HTML5 + MQTT.js`<sup>[72](#ref72)</sup> serviu como ferramenta de teste rápido até a Sprint 4, mais fácil de ler em demonstrações que o `MQTT Explorer`, e foi removido na Sprint 5 para a aplicação com login ser a única interface.

&ensp;Com essas escolhas, a arquitetura da Seção 3.3.5 funcionou de ponta a ponta na Sprint 4 com custo baixo. Para a implantação nos prédios da JLL, ficam mapeadas as trocas:
- o hidrômetro com emissor de pulsos e o `PZEM-004T` no lugar dos sensores de bancada;
- o `OLED 0,96"`, o cartão `WD Purple` e uma placa de circuito impresso no hardware;
- o `PostgreSQL com TimescaleDB` no lugar do SQLite;
- o HTTPS na API.

#### Vídeo de explicação da arquitetura do protótipo

&ensp;O vídeo narrado que descreve a arquitetura do protótipo da Sprint 4 e especifica a tecnologia de cada bloco encontra-se disponível no link a seguir:

- **Link do vídeo de explicação da arquitetura do protótipo:** [Apresentação em Vídeo - Arquitetura do Protótipo e Visão de Tecnologia (RM-ODP)](https://drive.google.com/drive/folders/1zi5eBJAHXQo6jyMOuME-oEp6R9nqd-Q6?usp=sharing)

&ensp;O vídeo percorre as Figuras 2 e 3 e os Quadros 26 e 27 desta seção, na ordem abaixo:

1. **Visão geral:** as cinco camadas (campo, borda, rede, nuvem e usuários) e o que mudou em relação à Seção 3.3.5.
2. **Microcontrolador:** o `ESP32-WROOM-32U` e o firmware em C++, com os três ritmos de processamento: contínuo para os pulsos de água e de vibração, a cada ~1 s para corrente, tensão e temperatura, e publicação a cada 5 s, ajustável de 1 a 60 s por comando.
3. **Sensores e ligações com fio:** `YF-S201`, `SCT-013-030`, `ZMPT101B` com `LM358`, `BMP280`/`BME280` e `HW-072`, com a grandeza medida, a unidade e o pino ou o barramento de cada um.
4. **Displays e sinalização:** as cinco telas do `LCD 16x2 I²C`, as cores do LED RGB, o LED de conectividade e o cartão MicroSD. O protótipo não tem atuador mecânico: a atuação é o alerta local e o comando remoto de intervalo.
5. **Rede e broker MQTT:** Wi-Fi 2,4 GHz com WPA2, NTP, o EMQX Cloud com MQTT 3.1.1 sobre TLS 1.2+ na porta 8883, as credenciais separadas por cliente e a estrutura dos tópicos e do JSON publicado.
6. **Backend, banco e interfaces:** o backend em Node.js 22, o SQLite 3 em modo WAL, o frontend em React 19 + Vite com login por perfil e o painel de bancada (removido na Sprint 5).
7. **Fluxos de mensagens:** telemetria com alerta de fluxo lento, ciência do alerta pelo técnico, comando de intervalo aceito e recusado, e queda e reconexão do nó com Last Will e watchdog.
8. **Tabela de componentes:** os Quadros 26 e 27, com as alternativas, as vantagens, as limitações, o custo e a opção escolhida.

### 3.3.7. Arquitetura Refinada da Solução (sprint 5)	

&ensp;Esta seção apresenta a versão refinada da arquitetura das Seções 3.3.5 e 3.3.6. A avaliação da arquitetura pediu uma síntese visual mais rápida de ler. Por isso, os diagramas agora mostram só os blocos, a função resumida de cada um, as setas e os protocolos essenciais. Pinos, portas, mensagens JSON e requisitos passaram para os Quadros 61 a 65. As cinco camadas continuam as mesmas: campo, borda, rede, nuvem e usuários. O vídeo da Seção 3.3.5 foi mantido como registro histórico da Sprint 3 e não foi regravado nesta POC (as Figuras 9 e 10 e os quadros desta seção substituem o diagrama anterior no documento).

&ensp;Depois dos diagramas, a seção descreve a revisão arquitetural da Sprint 5, separa o que está implementado do que é parcial ou planejado, mostra como a arquitetura suporta os requisitos e responde a cada ponto levantado nas avaliações.

#### Visão geral em blocos

&ensp;A Figura 9 resume a solução. Os sensores se ligam por fio ao ESP32, que mede, classifica e mostra o resultado no local. O nó usa o Wi-Fi do prédio para publicar as leituras no broker. O backend valida as leituras, grava no banco, gera os alertas e atualiza o painel web. Os comandos fazem o caminho inverso.

<div align="center">

<sup>Figura 9 - Arquitetura refinada da solução em blocos, com as funções e os protocolos essenciais</sup>

<img src="../assets/arquitetura_refinada_blocos.svg" alt="Diagrama de blocos em cinco camadas. Campo: sensores de água e vibração ligados por pulso, de energia por ADC e de ambiente por I²C. Borda: ESP32 ligado ao LCD por I²C, ao MicroSD por SPI e aos LEDs e botão por GPIO. Rede: Wi-Fi do prédio. Nuvem: broker EMQX, ligado ao nó e ao backend Node.js por MQTT sobre TLS, e banco SQLite. Usuários: painel web, ligado ao backend por REST sobre HTTPS e SSE, usado por técnico, gestor e analista." width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

&ensp;A ligação REST/HTTPS da Figura 9 é a da arquitetura final. O *backend* já aceita certificado TLS (`HTTPS_CERT_PATH` e `HTTPS_KEY_PATH`, `CT109`), mas na bancada o *frontend* segue em HTTP, e o HTTPS do *frontend* depende de um *proxy* reverso (Quadro 65). O medidor ultrassônico azul TUF-2000M (*Ultrasonic Flow/Heat Meter*, *clamp-on*) que aparece no vídeo de demonstração opera de forma independente, com alimentação e visor próprios, e não compõe a camada de sensoriamento ligada ao ESP32 nesta POC (Seção 3.4.5).

#### Fluxos de telemetria, comando e falha de comunicação

&ensp;A Figura 10 mostra os três fluxos principais da solução, com o nó no intervalo de publicação padrão de 5 s.

<div align="center">

<sup>Figura 10 - Fluxos de telemetria, de comando e de falha de comunicação, com o watchdog e o Last Will</sup>

<img src="../assets/arquitetura_refinada_fluxos.svg" alt="Três fluxos. Telemetria: o ESP32 publica no broker por MQTT sobre TLS em QoS 0, o backend valida e grava, e o painel é atualizado por SSE. Comando: o painel envia ao backend por REST sobre HTTPS, e o backend publica em QoS 1 para o ESP32. Falha de comunicação: com mais de 15 s sem leitura, o watchdog do backend abre o alerta de falta de comunicação; com cerca de 22 s sem sinal, o broker publica o Last Will e o backend marca o nó como offline. Uma linha do tempo mostra a última leitura em 0 s, o alerta do watchdog entre 15 e 20 s e o Last Will em cerca de 22 s." width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

&ensp;A falha de comunicação é percebida por dois mecanismos, que se completam:

- **Watchdog do backend:** percebe que as leituras válidas pararam de chegar, qualquer que seja o motivo, e **abre o alerta** de falta de comunicação (`RF043`, `RN11`).
- **Last Will do broker:** percebe que a conexão do nó caiu e faz o backend **marcar o nó como `offline`**. Sozinho, ele não abre alerta.

<div align="center">
<sup>Quadro 61 - Detecção de falha de comunicação pelo watchdog e pelo Last Will</sup>
</div>

| Característica | Watchdog do backend | Last Will do broker |
| :--- | :--- | :--- |
| O que observa | Horário da última leitura válida de cada nó `online` | Sinal da sessão MQTT do nó |
| Limite | 3 × intervalo de publicação: 3 × 5 s = 15 s | 1,5 × *keepalive*: 1,5 × 15 s ≈ 22 s |
| Quando age | Entre 15 e 20 s, porque a verificação roda a cada 5 s | Cerca de 22 s depois do último sinal do nó |
| Resultado | Situação `sem_comunicacao` e um único alerta de atenção | Mensagem `offline`, em QoS 1 e retida; situação `offline` |
| Como termina | A próxima leitura válida encerra o alerta | O nó publica `online` ao reconectar |
| Acompanha o intervalo configurado? | Sim: com 10 s de intervalo, o limite passa a 30 s | Não: depende só do *keepalive* |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), a partir do <a href="../src/backend/src/services/communicationWatchdog.js">watchdog</a>, da <a href="../src/backend/src/services/mqttBridge.js">ponte MQTT</a> e do <a href="../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino">firmware</a>.</sup>
</div>

&ensp;**Limite conhecido.** A ordem da Figura 10 vale para o intervalo padrão de 5 s. Com intervalos de 8 s ou mais, o limite do watchdog passa de 22 s e o Last Will chega primeiro. Como o watchdog só verifica nós `online`, a queda aparece como `offline` no painel, mas o alerta não é aberto. A correção prevista é o watchdog verificar também os nós `offline`.

#### Detalhes de apoio aos diagramas

&ensp;Os Quadros 62 a 64 guardam os detalhes retirados das figuras. As especificações completas de cada componente estão nos Quadros 21 e 22, e as alternativas avaliadas, nos Quadros 26 e 27.

&ensp;**Visão computacional (RM-ODP)<sup>[3](#ref3)</sup>.** A solução decompõe-se em objetos funcionais que interagem por interfaces explícitas, independentemente de onde executam (Quadros 62 e 64). O nó de monitoramento adquire, valida e classifica as medições, expõe interfaces locais de exibição e confirmação, publica eventos de telemetria e de estado em tópicos MQTT e consome comandos remotos em JSON (`intervalo_publicacao` e `ciencia_alerta`). O *backend* oferece interfaces de ingestão (assinatura MQTT `jll/#` e `POST /api/telemetry`), consulta e controle (API REST autenticada) e notificação assíncrona (SSE), encapsulando persistência, motor de alertas e *watchdog* de comunicação. O *frontend* consome essas interfaces para apresentar leituras, alertas e indicadores conforme o perfil do usuário.

&ensp;**Visão de engenharia (RM-ODP)<sup>[3](#ref3)</sup>.** Os objetos distribuem-se em três nós principais e seus canais físicos e lógicos (Figura 9 e Quadro 63). Na bancada, os sensores ligam-se ao ESP32-WROOM-32U por pulso digital (`GPIO 25` e `27`), ADC1 (`GPIO 34` e `35`) e I²C (`GPIO 21` e `22`); o LCD compartilha o I²C via conversor de nível, o MicroSD usa SPI (`GPIO 5`, `18`, `19` e `23`) e os LEDs e o botão usam GPIO. O ESP32 conecta-se por Wi-Fi 2,4 GHz ao *broker* EMQX Cloud via MQTT 3.1.1 sobre TLS na porta 8883 (*keepalive* de 15 s e *Last Will* retido; a contingência Mosquitto local na porta 1883 não usa TLS e não atende à `RNF15`). Na máquina da aplicação, o *backend* Node.js 22 e o SQLite 3 (WAL) rodam no mesmo processo (`node:sqlite`), ligados ao *broker* por MQTT sobre TLS (porta 8883) e ao navegador (React 19) por REST e SSE na porta 3001 (HTTP na bancada; HTTPS opcional no *backend* ou via *proxy* reverso na implantação).

<div align="center">
<sup>Quadro 62 - Blocos da arquitetura refinada e principais requisitos atendidos</sup>
</div>

| Camada | Bloco | Função | Requisitos principais |
| :--- | :--- | :--- | :--- |
| Campo | YF-S201, HW-072, SCT-013-030, ZMPT101B e BMP280 (POC) / BME280 (previsto) | Medir água, vibração, corrente, tensão e temperatura (umidade prevista no BME280; sai como `null` na POC) | `RF001` |
| Borda | ESP32-WROOM-32U | Calcular e classificar as medições, publicar as leituras e executar os comandos | `RF003`, `RF005`, `RF006`, `RF030`, `RF036`, `RF037` |
| Borda | LCD 16x2, LED RGB, LED de conectividade e botão | Mostrar o estado do nó no local, com ou sem rede | `RF038`, `RF039`, `RF041` |
| Borda | MicroSD | Registrar as leituras no local | `RF040` |
| Rede | Wi-Fi do prédio | Ligar o nó à internet; pelo mesmo caminho, o nó acerta o relógio por NTP | `RF002`, `RF004` |
| Nuvem | Broker EMQX Cloud | Distribuir as mensagens e publicar o Last Will | `RF006`, `RN19` |
| Nuvem | Backend Node.js 22 | Validar, gerar alertas, vigiar a comunicação, controlar o acesso e enviar comandos | `RF007`, `RF008`, `RF012`, `RF013`, `RF020`, `RF043` |
| Nuvem | SQLite 3 em modo WAL | Guardar leituras, alertas, comandos e cadastros | `RF009`, `RF023` |
| Usuários | Frontend em React 19 | Mostrar leituras e alertas e enviar comandos, conforme o perfil | `RF014`, `RF015`, `RF021`, `RF030`, `RF031` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

<div align="center">
<sup>Quadro 63 - Ligações da arquitetura refinada, com protocolos, pinos e portas</sup>
</div>

| Ligação | Protocolo ou sinal | Pino ou porta | Frequência |
| :--- | :--- | :--- | :--- |
| YF-S201 → ESP32 | Pulso digital, com divisor de 5 V para 3,3 V | `GPIO 25` | Contínua, por interrupção |
| HW-072 → ESP32 | Pulso digital | `GPIO 27` | Contínua, por interrupção |
| SCT-013-030 → ESP32 | Analógico (ADC1) | `GPIO 34` | 1.000 amostras/s |
| ZMPT101B → ESP32 | Analógico (ADC1) | `GPIO 35` | 1.000 amostras/s |
| BMP280 / BME280 ↔ ESP32 | I²C, endereço `0x76` | `GPIO 21` (SDA) e `22` (SCL) | A cada ciclo, de cerca de 1 s |
| ESP32 → LCD 16x2 | I²C, endereço `0x27`, com conversor de nível | `GPIO 21` (SDA) e `22` (SCL) | A cada ciclo |
| ESP32 ↔ MicroSD | SPI a 4 MHz | `GPIO 5`, `18`, `19` e `23` | 1 linha por segundo |
| ESP32 → LED RGB e LED de conectividade | PWM e saída digital | `GPIO 4`, `16` e `17`; `GPIO 26` | A cada mudança de estado |
| Botão → ESP32 | Entrada digital com filtro RC | `GPIO 32` | A cada toque |
| ESP32 ↔ broker | MQTT 3.1.1 sobre TLS, por Wi-Fi 2,4 GHz | 8883 | Leituras a cada 5 s (de 1 a 60 s) |
| Broker ↔ backend | MQTT 3.1.1 sobre TLS, com assinatura de `jll/#` em QoS 1 | 8883 | A cada mensagem |
| Backend ↔ SQLite | SQL, no mesmo processo (`node:sqlite`) | Não se aplica | A cada leitura aceita |
| Frontend ↔ backend | REST: HTTPS na arquitetura final e HTTP na bancada | 3001 na bancada | Sob demanda |
| Backend → frontend | SSE (`/api/stream`), no mesmo endereço da API | 3001 na bancada | A cada leitura, alerta ou mudança de situação |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

<div align="center">
<sup>Quadro 64 - Mensagens MQTT da solução, com tópico, QoS e exemplo de conteúdo</sup>
</div>

| Mensagem | Tópico em `jll/prop-01/ESP32-T26-G05/` | QoS | Exemplo de conteúdo |
| :--- | :--- | :---: | :--- |
| Leitura | `vazao`, `temperatura` e demais grandezas | 0 | `{"device_id":"ESP32-T26-G05","sensor_id":"S3","grandeza":"vazao","valor":2.50,"unidade":"L/min","timestamp":"2026-12-15T14:03:05Z","ts_confiavel":true,"qualidade":"valida","origem":"bancada_fisica","reenviada":false}` |
| Nó conectado | `status` (retida) | 0 | `online` |
| Last Will | `status` (retida) | 1 | `offline` |
| Comando de intervalo | `cmd` | 1 | `{"comando":"intervalo_publicacao","valor":10}` |
| Comando de ciência | `cmd` | 1 | `{"comando":"ciencia_alerta","user_id":"hank.almeida"}` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;A assinatura do backend é em QoS 1, mas as leituras chegam a ele em QoS 0, porque o MQTT entrega a mensagem com o menor QoS entre o da publicação e o da assinatura<sup>[18](#ref18)</sup>.

#### Ajustes em relação à arquitetura da Seção 3.3.5

&ensp;O Quadro 65 compara a arquitetura planejada na Sprint 3 com a versão refinada e mostra o motivo e a situação de cada ajuste em 17/12/2026.

<div align="center">
<sup>Quadro 65 - Ajustes da arquitetura refinada, com justificativa e situação</sup>
</div>

| Ponto | Seção 3.3.5 | Versão refinada | Justificativa | Situação |
| :--- | :--- | :--- | :--- | :--- |
| Diagramas | Um diagrama com especificações, pinos e requisitos | Um diagrama de blocos e um de fluxos, com os detalhes em quadros | Atender à avaliação e permitir uma leitura rápida | Feito (Figuras 9 e 10) |
| Falha de comunicação | Last Will e tempo de tolerância descritos só no texto | Watchdog e Last Will juntos no diagrama de fluxos | Mostrar quem percebe a falha, em quanto tempo e com qual resultado | Implementado, com o limite descrito após o Quadro 61 |
| Sensor de vibração | GY-521, por I²C | HW-072, por pulso | Mais barato e sem ocupar o barramento I²C | Implementado |
| Atualização do painel | WebSocket | SSE | O servidor só precisa enviar dados ao painel; os comandos seguem pela API | Implementado |
| QoS das leituras | QoS 1 | QoS 0 | A biblioteca `PubSubClient` só publica em QoS 0; o cartão SD guarda o registro local | Implementado |
| Temperatura e umidade | BME280 | BMP280 na POC (BME280 previsto) | O `RF001` pede as duas grandezas; por decisão de escopo (`#199`), a medição física de umidade fica como próximo passo | Decidido: bancada consolidada com BMP280; umidade sai como `null`/`indisponivel` (`RN12`) |
| Frontend e backend | HTTPS | HTTPS | Proteger o login e os dados (`RNF15`) | Parcial: o backend aceita certificado (`CT109`); o frontend da bancada usa HTTP |
| Reenvio após queda | Leituras pendentes no cartão SD | Leituras pendentes em fila na RAM | Não perder o histórico na plataforma (`RF024`, `RN17`) | Parcial: fila de 60 leituras no firmware; o reenvio foi comprovado em 17/12/2026 (`CT107`), mas quedas longas descartam as leituras mais antigas |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;O painel de bancada (`src/dashboard/index.html`) não aparece na Figura 9 porque era só uma ferramenta de teste, removida na Sprint 5. A interface da solução é o frontend em React.

#### Revisão arquitetural da Sprint 5

&ensp;A revisão responde aos apontamentos sobre a arquitetura e o código da Sprint 4. Esta parte descreve a decisão tomada em cada frente. O que já está no código e o que ainda falta aparece no Quadro 68.

&ensp;**Firmware em módulos.** O firmware da Sprint 4 ficava em um único arquivo de cerca de 2.600 linhas, organizado em funções. A versão entregue em `src/firmware/teste_agua_lcd_rgb/` divide o código em 13 pares `.h`/`.cpp` (uma classe por responsabilidade), 6 cabeçalhos `.h` de apoio ou lógica pura (além de `secrets.h`, fora do Git) e o arquivo `teste_agua_lcd_rgb.ino` (161 linhas), que concentra apenas a inicialização e a ordem das chamadas no `loop()`, retomando a divisão usada no simulador (Quadro 30). Assim, cada módulo pode ser testado e alterado sem mexer nos outros (`RNF13`). O Quadro 66 mostra a divisão atual no código.

<div align="center">
<sup>Quadro 66 - Divisão atual do firmware em módulos</sup>
</div>

| Módulo | Responsabilidade | Requisitos |
| :--- | :--- | :--- |
| `teste_agua_lcd_rgb.ino` | Orquestrar o `setup()`, o *watchdog* e a sequência de chamadas no `loop()` (161 linhas) | `RF042`, `RNF13` |
| `AssetMonitor` (`.h`/`.cpp`) | Coordenar os sensores e o Wi-Fi, consolidar a leitura do ciclo e definir a severidade | `RF001`, `RF003`, `RF036` |
| `BootSequence` (`.h`/`.cpp`) | Executar o autodiagnóstico inicial em cinco etapas com avanço automático | `RF042` |
| `WaterFlowSensor` (`.h`/`.cpp`) | Contar os pulsos do YF-S201 por interrupção e calcular vazão e volume | `RF001`, `RF036` |
| `EnergySensor` (`.h`/`.cpp`) e `WelfordStats.h` | Amostrar corrente (SCT-013) e tensão (ZMPT101B) e calcular RMS, potência e consumo | `RF001`, `RF003`, `RF036` |
| `EnvironmentVibrationSensor` (`.h`/`.cpp`) | Ler temperatura no BMP280/BME280 (umidade `null` no BMP280) e contar pulsos do HW-072 | `RF001`, `RF003` |
| `StatusLed` e `LcdDashboard` (`.h`/`.cpp`) | Controlar o LED RGB, o LED de conectividade e as cinco telas do LCD 16×2 | `RF038`, `RF039`, `RF041` |
| `ModeButton` (`.h`/`.cpp`) | Tratar o botão do `GPIO 32` (toque curto/longo, interrupção em IRAM e *spinlock*) | `RF039`, `RF042` |
| `SdLogger` (`.h`/`.cpp`) | Gravar uma linha por ciclo em `/dados_sensores.csv`, preservando o arquivo entre reinícios | `RF040` |
| `WifiMonitor` (`.h`/`.cpp`) | Conectar e reconectar ao Wi-Fi, classificar o RSSI e sincronizar o relógio NTP | `RF002`, `RF004`, `RF041` |
| `NetworkCredentials` (`.h`/`.cpp`) | Carregar e validar as credenciais de Wi-Fi e MQTT a partir de `secrets.h` | `RNF12`, `RN19` |
| `MqttLink` (`.h`/`.cpp`) | Manter a sessão MQTT/TLS em tarefa do núcleo 0, publicar leituras, *Last Will* e drenar a fila | `RF005`, `RF006`, `RF024` |
| `OfflineTelemetryQueue.h` | Fila circular estática em RAM para reter e reenviar leituras feitas sem rede | `RF024`, `RNF05` |
| `CommandParser.h` | Validar e interpretar os comandos remotos em JSON plano (cabeçalho puro, testado no PC) | `RF030`, `RF031`, `RNF23` |
| `Classifications.h`, `config.h` e `types.h` | Regras de classificação/qualidade, constantes de calibração e tipos compartilhados | `RF003`, `RNF13` |
| `SystemHealth` (`.h`/`.cpp`) | Gerenciar o *watchdog* de tarefas (30 s), monitorar memória livre e relatar status no Serial | `RNF04`, `RNF06` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;**Backend em rotas por recurso.** O `router.js` tinha cerca de 1.400 linhas em uma única sequência de condições. Ele passou a ter cerca de 200 linhas e uma tabela de rotas, e cada recurso ganhou um arquivo próprio em `src/backend/src/http/routes/`: autenticação, propriedades, dispositivos, alertas, tempo real e sistema. A mesma entrega criou a tabela `propriedade_perfis`, que guarda no SQLite o perfil do prédio (andares, ambientes e sensores), lido e alterado por `GET` e `PUT /api/properties/{id}/profile` (`RF010`, `RF011`). O frontend lê e altera o perfil por essas rotas.

&ensp;**Segurança da API.** Três mudanças protegem o acesso ao backend:

- **HTTPS (parcial na POC):** o *backend* já suporta TLS nativo opcional (`HTTPS_CERT_PATH` e `HTTPS_KEY_PATH`, validado no `CT109`). Na bancada, o *frontend* ainda opera em HTTP; na implantação, um *proxy* reverso recebe as conexões HTTPS e as repassa ao *backend* (`RNF15`, Quadros 65 e 68).
- **CORS restrito:** a API aceita requisições de navegador apenas da origem do frontend, informada no `.env`, no lugar do padrão anterior, que aceitava qualquer origem.
- **Sem senha no código:** a senha inicial dos usuários vem obrigatoriamente do `.env`, e o backend não inicia sem ela. O valor padrão que estava escrito no código foi removido (`RNF12`, `RNF16`).

&ensp;**Contingência com Mosquitto local.** Se a rede bloquear a porta 8883, a primeira opção é usar outra rede, como o hotspot do celular, e manter o EMQX com TLS. Um Mosquitto local na porta 1883 serve só para ensaio de bancada. **Essa contingência sem TLS não atende à `RNF15`**, porque as mensagens e as credenciais trafegam em texto puro. Ela não pode ser usada na implantação nem como evidência de segurança. Um Mosquitto próprio só atenderia ao requisito com TLS configurado na porta 8883.

&ensp;**Uma única interface web.** O painel de bancada em `src/dashboard` se conectava direto ao broker, sem login nem perfil de acesso. A revisão o removeu (#229) e deixou o frontend em React como única interface. Com isso, toda leitura e todo comando passam pelo backend, que confere o perfil do usuário e registra a ação (`RF013`, `RN18`).

&ensp;**Fila offline em RAM.** Na Sprint 4, o nó só contava as leituras que deixava de publicar. A versão revisada guarda cada ciclo de publicação em uma fila circular na memória e reenvia tudo quando a conexão volta, com o horário original e `"reenviada": true` (`RF024`, `RN17`). A versão entregue guarda 60 leituras (6 ciclos, cerca de 30 s). O dimensionamento previsto para a implantação é:

- **Capacidade:** 360 ciclos, ou 30 min no intervalo de 5 s, como pede a `RNF05`. Com cerca de 58 bytes por ciclo (horário e 10 grandezas com qualidade, incluindo `umidade` como `null` no BMP280), a fila ocupa cerca de 21 KB.
- **Fila cheia:** a leitura mais antiga é descartada, e a lacuna é registrada.
- **Ritmo do reenvio:** até 2 ciclos por segundo. O backend aceita no máximo 30 mensagens por segundo de cada nó, e o reenvio divide esse limite com as leituras novas. A fila cheia é esvaziada em cerca de 3 min.
- **Limite da solução:** a RAM se perde quando falta energia. Nesse caso, o histórico fica só no CSV do cartão SD, que por isso deixa de ser apagado a cada inicialização. O texto do `RF024` prevê o reenvio a partir do cartão; com a fila em RAM, ele deve ser ajustado.

&ensp;**Protoboard na prova de conceito, placa e caixa na implantação.** A protoboard foi mantida por decisão técnica, e não por falta de alternativa: o circuito mudou de uma sprint para outra, e ela permite trocar sensores sem solda. Ela não serve para um prédio, porque os contatos se soltam com vibração e o circuito fica exposto. O Quadro 67 compara as duas montagens.

<div align="center">
<sup>Quadro 67 - Montagem do nó na prova de conceito e na implantação</sup>
</div>

| Critério | Prova de conceito | Implantação |
| :--- | :--- | :--- |
| Montagem | Protoboard de 830 pontos e jumpers | Placa de circuito impresso (PCB), com os componentes soldados e o ESP32 em soquete |
| Proteção | Circuito aberto, em bancada | Caixa fechada com grau IP54 (proteção contra poeira e respingos) e prensa-cabos |
| Ligação dos sensores | Jumpers e plugue P2 | Bornes com parafuso |
| Vantagem principal | Alterar o circuito com rapidez | Resistir à vibração, à poeira e à umidade de casas de máquinas |
| Risco principal | Mau contato | Alterações exigem refazer a placa |
| Instalação | Pelo grupo, em bancada | Por eletricista, conforme a NBR 5410<sup>[50](#ref50)</sup> |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;O custo da montagem em placa e caixa está estimado no Quadro 5, com uma placa ilhada e a caixa Patola PB-115. O grau IP54 do conjunto precisa ser confirmado com o fabricante antes da compra. Se a caixa não atender, ela deve ser trocada e o Quadro 5, atualizado.

#### Situação de cada item da arquitetura

&ensp;O Quadro 68 separa o que existe do que é plano. A referência é o código da *branch* `develop` em 17/12/2026, e cada item tem uma única marcação:

- **Implementado:** o item funciona por completo no código.
- **Parcial:** uma parte funciona, e a última coluna diz o que falta.
- **Planejado:** a decisão foi tomada, mas o item ainda não está na `develop`.

<div align="center">
<sup>Quadro 68 - Situação dos itens da arquitetura refinada em 17/12/2026</sup>
</div>

| Item | Implementado | Parcial | Planejado | Como está ou o que falta |
| :--- | :---: | :---: | :---: | :--- |
| Leitura, qualidade e publicação por MQTT sobre TLS | ✔ | | | 10 grandezas a cada 5 s, com a umidade `indisponivel` |
| Validação, gravação e alertas no backend | ✔ | | | Em operação desde a Sprint 4 |
| Login, perfis e escopo de acesso | ✔ | | | Aplicados pelo backend em cada rota |
| Atualização do painel por SSE | ✔ | | | Em operação desde a Sprint 4 |
| Backend com rotas por recurso | ✔ | | | Entregue na *issue* #227 |
| Watchdog e Last Will | | ✔ | | Funcionam no intervalo padrão; com 8 s ou mais, o alerta pode não abrir |
| Perfil do prédio salvo no banco | ✔ | | | O frontend lê e altera a planta do prédio pela API |
| Intervalos configuráveis (`RF030`) | | ✔ | | Publicação ajustável de 1 a 60 s; o ciclo de leitura é fixo, de cerca de 1 s |
| Configuração sem recompilar (`RNF12`) | | ✔ | | Backend usa `.env`; no ESP32, trocar rede ou broker exige recompilar |
| CORS restrito | ✔ | | | Por padrão, só a origem do frontend (`CT109`) |
| Senha inicial fora do código | ✔ | | | Obrigatória no `.env`; sem ela, o banco não é criado |
| Registro local no cartão SD | ✔ | | | O código preserva o CSV entre reinícios; no ensaio físico de 17/12/2026, o módulo ou cartão reportou `AUSENTE` (`CT107`) |
| Temperatura e umidade | | ✔ | | Bancada consolidada com BMP280 (só temperatura); umidade publicada como `null`/`indisponivel` (`RN12`) e BME280 fica como próximo passo (`#199`) |
| Sustentabilidade e comparação entre prédios | | ✔ | | Dados reais no Prédio Paulista; os outros dois são demonstrativos, sem nó físico |
| Firmware em `.h` e `.cpp` | ✔ | | | Uma classe por responsabilidade, com testes no computador (`CT114`) |
| Fila offline em RAM com reenvio | | ✔ | | Guarda 60 leituras, cerca de 30 s; a `RNF05` pede 30 min. O reenvio foi comprovado no EMQX Cloud TLS em 17/12/2026 (`CT107`), mas quedas longas descartam as mais antigas |
| HTTPS entre frontend e backend | | ✔ | | O backend aceita certificado (`CT109`); o frontend depende de proxy reverso |
| Remoção do `src/dashboard` | ✔ | | | Pasta removida em 17/12/2026 (#229) |
| Inicialização sem botão e watchdog no ESP32 | ✔ | | | O nó inicia sozinho, com watchdog de 30 s (`CT106`) |
| Placa e caixa IP54 | | | ✔ | Decisão para a implantação; a prova de conceito usa protoboard |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Como a arquitetura revisada suporta os requisitos

&ensp;Os Quadros 69 e 70 atualizam os Quadros 24 e 25. Cada requisito aparece uma única vez, na coluna da sua situação. Para os requisitos funcionais, a situação é a das Seções 3.3.1 e 3.3.4: 24 implementados, 14 parciais e 5 planejados.

<div align="center">
<sup>Quadro 69 - Suporte da arquitetura revisada aos 43 requisitos funcionais</sup>
</div>

| Grupo | Implementado | Parcial | Planejado | Como a arquitetura suporta |
| :--- | :--- | :--- | :--- | :--- |
| Medição no nó | `RF002`, `RF003`, `RF036` | `RF001` | | Cada sensor tem uma entrada própria (pulso, ADC ou I²C), e o ESP32 calcula, data e classifica a qualidade antes do envio |
| Sinalização e registro local | `RF039`, `RF040`, `RF041`, `RF042` | `RF037`, `RF038` | | LCD, LEDs e cartão SD ficam no próprio nó e funcionam sem rede |
| Conexão e publicação | `RF004`, `RF005`, `RF006` | `RF024`, `RF030` | | O nó se reconecta sozinho, usa um tópico por grandeza e recebe o novo intervalo por comando; a fila em RAM faz o reenvio |
| Recepção e armazenamento | `RF007`, `RF008`, `RF009` | `RF023` | `RF032`, `RF033` | O backend valida cada mensagem antes de gravar e registra as recusadas com o motivo |
| Cadastro e acesso | `RF012`, `RF013` | `RF010`, `RF011`, `RF029` | | Toda rota passa pela mesma verificação de sessão, perfil e escopo |
| Alertas | `RF020`, `RF021`, `RF031`, `RF043` | `RF019`, `RF022` | `RF034` | O motor de regras avalia as leituras válidas, o watchdog vigia o silêncio do nó, e o SSE leva o alerta ao painel |
| Visualização e consumo | `RF014`, `RF016`, `RF027`, `RF028`, `RF035` | `RF015`, `RF017`, `RF018` | `RF025`, `RF026` | Os dados ficam em um só banco, ligados ao prédio e ao horário, o que permite consolidar, comparar e exportar |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;Três requisitos da coluna *Implementado* têm ressalvas:

- **`RF003`:** sem rede elétrica, a tensão e a potência saem como `indisponivel`. Com o módulo de tensão desconectado, porém, a entrada solta gerou leituras falsas de 82,9 a 150,5 V marcadas como válidas (`CT108`).
- **`RF040`:** o arquivo deixou de ser apagado a cada inicialização, mas falta repetir o ensaio com o cartão reconhecido pelo nó (`CT107`).
- **`RF043`:** o alerta funciona no intervalo padrão de 5 s. Com intervalos de 8 s ou mais, vale o limite descrito após o Quadro 61.

&ensp;No Quadro 70, *Implementado* indica que o mecanismo existe no protótipo, e não que a meta numérica foi medida. As medições são feitas pelos casos de teste não funcionais da Seção 3.4.2.

<div align="center">
<sup>Quadro 70 - Suporte da arquitetura revisada aos 27 requisitos não funcionais</sup>
</div>

| Eixo | Implementado | Parcial | Planejado | Como a arquitetura suporta e o que falta |
| :--- | :--- | :--- | :--- | :--- |
| Usabilidade | `RNF01`, `RNF02`, `RNF03` | | | Painel responsivo, alertas com cor e texto, LCD e LED no nó |
| Confiabilidade | `RNF04` | `RNF05`, `RNF06`, `RNF07` | | Reconexão automática, sensores independentes, watchdog no ESP32 e cobertura real no painel. Faltam a fila para 30 min sem rede, o ensaio de 48 h e a cobertura de 95 % em 24 h |
| Desempenho | `RNF08`, `RNF10`, `RNF11` | `RNF09` | | Alerta calculado no nó e envio por SSE. O ciclo de leitura é de cerca de 1 s, e a meta é 350 ms |
| Suportabilidade | `RNF13` | `RNF12`, `RNF14` | | Firmware e backend em módulos, com testes automatizados, e backend configurado por `.env`. Faltam a configuração do ESP32 sem recompilar e a tela de cadastro de nós |
| Segurança | `RNF16`, `RNF17` | `RNF15` | | Senhas com *hash*, sessão de 30 min e acesso por perfil. O MQTT usa TLS, e a API aceita HTTPS; falta o HTTPS no frontend |
| Capacidade | `RNF20` | `RNF18`, `RNF19` | | O modelo de publicação e assinatura aceita novos nós. Para 20 nós por 6 meses, o SQLite deve dar lugar ao PostgreSQL com TimescaleDB |
| Restrições de design | `RNF23`, `RNF24` | `RNF21` | `RNF22` | Wi-Fi, MQTT e JSON, com fonte de 5 V. A bancada final consolida o BMP280 (BME280 como próximo passo, `#199`), e o sinal será medido no local antes da instalação |
| Organizacionais | `RNF25`, `RNF26`, `RNF27` | | | *Branches* com revisão, documentação por sprint e origem marcada em cada leitura |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Correção das associações de requisitos

&ensp;O Quadro 71 fixa o significado dos requisitos que foram confundidos e mostra o que mudou no documento.

<div align="center">
<sup>Quadro 71 - Associações de requisitos corrigidas</sup>
</div>

| Assunto | Associação correta | Não confundir com | Correção no documento |
| :--- | :--- | :--- | :--- |
| Qualidade da leitura (`valida`, `invalida`, `indisponivel`) | `RF003` | `RN22`, que trata da origem dos dados | Usos conferidos em todo o documento; nenhuma troca encontrada |
| Dados simulados ou de bancada | `RN22`, pelo campo `origem` | `RF003`: uma leitura de bancada pode ser válida | Usos conferidos em todo o documento; nenhuma troca encontrada |
| Conexão ao broker e tópicos | `RF006` | `RN19`, que trata só das credenciais | Separados no Quadro 62 |
| Credencial própria de cada cliente | `RN19` | `RNF12`, que pede credenciais fora do código | Separados no Quadro 62 e nesta seção |
| Configuração sem recompilar | `RNF12`, **parcial no ESP32** | `RF030`, que trata só dos intervalos | Seção 3.3.5 e Quadro 25 |
| Intervalos de leitura e publicação | `RF030`, **parcial**: só a publicação é ajustável | `RNF09`, que define os valores dos intervalos | Situação na Seção 3.3.1 |
| Alerta de falta de comunicação | `RF043` e `RN11`, pelo **watchdog ativo** (mais de 15 s no intervalo padrão) | Last Will, que só informa a situação `offline` (`RF014`) | Seções 3.3.1 e 3.3.5, Quadro 24 e Figuras 9 e 10 |
| Comunicação criptografada | `RNF15`, **parcial**: MQTT com TLS e API com HTTPS opcional (*frontend* em HTTP na bancada) | Mosquitto local sem TLS, que não atende ao requisito | Quadros 25 e 27 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Respostas aos pontos levantados nas avaliações

&ensp;O Quadro 72 reúne os 30 pontos levantados. Os pontos 1 a 9 são sobre a arquitetura da Sprint 4, os pontos 10 a 28 são os 19 apontamentos sobre o protótipo e o código da Sprint 4 (na mesma ordem do Quadro 59, Seção 3.4.5), e os pontos 29 e 30 são os apontamentos pendentes da arquitetura da Sprint 3 (Art. 10). *Ajustado* significa que a correção está concluída. *Decidido* significa que a arquitetura já define a correção ou o encaminhamento, mas o código, a montagem ou a mídia não foi alterado na POC.

<div align="center">
<sup>Quadro 72 - Pontos levantados nas avaliações e como cada um foi ajustado</sup>
</div>

| # | Ponto levantado | Como foi ajustado | Situação |
| :---: | :--- | :--- | :---: |
| 1 | Diagramas densos, com JSON, pinos e requisitos | Figuras 9 e 10 só com blocos, funções e protocolos; detalhes nos Quadros 61 a 64 | Ajustado |
| 2 | Watchdog ausente do diagrama de fluxos | Figura 10 e Quadro 61, com watchdog e Last Will na mesma linha do tempo | Ajustado |
| 3 | `RF003` confundido com `RN22` | Significados separados no Quadro 71 | Ajustado |
| 4 | Broker e credenciais sem a associação correta | `RF006` para a conexão e `RN19` para as credenciais (Quadro 71) | Ajustado |
| 5 | `RNF12` tratado como atendido no ESP32 | Marcado como parcial, com a razão | Ajustado |
| 6 | `RF030` tratado como implementado | Marcado como parcial, porque o ciclo de leitura é fixo | Ajustado |
| 7 | `RF043` e `RN11` atribuídos ao Last Will | Alerta atribuído ao watchdog; Last Will restrito à situação `offline` | Ajustado |
| 8 | Contingência com Mosquitto sem a ressalva de segurança | Ressalva explícita de que, sem TLS, ela não atende à `RNF15` | Ajustado |
| 9 | Falta de separação entre o que existe e o que é plano | Quadros 68, 69 e 70, com uma única marcação por item | Ajustado |
| 10 | Estado `offline` do `CT92` sem imagem | Console do EMQX Cloud e painel com o nó `Offline` registrados na queda do *hotspot* (`CT105` aprovado, Imagem 59) | Ajustado |
| 11 | Sustentabilidade e mapa do prédio com dados simulados | Telas ligadas à API no Prédio Paulista (#209, `CT112`) | Ajustado |
| 12 | BMP280 sem umidade | BMP280 (Chip ID `0x58`) consolidado na POC (`#199`); *firmware* publica umidade como `null`/`indisponivel` (`RN12`) e BME280 fica como próximo passo | Decidido (fora de escopo da POC) |
| 13 | Frontend e backend sem HTTPS | Backend aceita certificado (`CT109`); proxy reverso com HTTPS na implantação | Decidido |
| 14 | Seção 4 sem conclusões finais | Seção 4 redigida com os resultados das Seções 3.4.4 e 3.4.5 | Ajustado |
| 15 | Firmware em um único arquivo | Divisão em módulos `.h` e `.cpp` (#224) | Ajustado |
| 16 | Inicialização parada à espera do botão | Etapas com tempo limite de 2 s (#222, `CT106`) | Ajustado |
| 17 | Firmware sem watchdog | Watchdog de tarefas do ESP32, de 30 s (#222, `CT106`) | Ajustado |
| 18 | `loop()` parado durante a amostragem e a conexão | Conexão MQTT já em tarefa própria do FreeRTOS (#222); falta tirar do `loop()` a amostragem de energia | Decidido |
| 19 | Interrupção do botão com função fora da IRAM | Leitura do pino por função em IRAM e variável protegida por *spinlock* (#222) | Ajustado |
| 20 | Leituras perdidas sem conexão | Fila offline em RAM com reenvio (#223); reenvio comprovado no EMQX Cloud TLS em 17/12/2026 (`CT107`), com perda das leituras mais antigas em quedas longas | Ajustado |
| 21 | CSV apagado a cada reinício | Arquivo mantido entre inicializações (#223) | Ajustado |
| 22 | Potência calculada com tensão assumida | Potência `null` e `indisponivel` sem tensão medida, sem somar consumo (#223, `RN12`) | Ajustado |
| 23 | Sem testes unitários nem *sketches* por componente | Testes unitários no computador (#226) e um *sketch* de bancada por componente (#225) | Ajustado |
| 24 | `router.js` com cerca de 1.400 linhas | Rotas divididas por recurso (#227) | Ajustado |
| 25 | Senha padrão no código | Senha obrigatória no `.env` (#228) | Ajustado |
| 26 | CORS aberto a qualquer origem | Apenas a origem do frontend (#228) | Ajustado |
| 27 | Logins simulados no *build* de produção | Login de demonstração só no `npm run dev` (#229) | Ajustado |
| 28 | Segundo painel fora do React | Remoção do `src/dashboard` (#229) | Ajustado |
| 29 | Art. 10 (Sprint 3): separar visões computacional e de engenharia do RM-ODP | Dois parágrafos adicionados em *Detalhes de apoio aos diagramas* (Seção 3.3.7), referenciando a Figura 9 e os Quadros 62 a 64 | Ajustado |
| 30 | Art. 10 (Sprint 3): vídeo da Seção 3.3.5 com o diagrama denso anterior | As Figuras 9 e 10 substituem o diagrama no documento; o vídeo da Seção 3.3.5 foi mantido como registro histórico da Sprint 3, sem regravação na POC | Decidido (mantido como histórico) |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), a partir das avaliações das Sprints 3 e 4.</sup>
</div>

&ensp;Em 17/12/2026, 26 dos 30 pontos estavam ajustados (incluindo o ponto 10, fechado com o `CT105` e a Imagem 59). Os outros 4 têm decisão registrada: os pontos 12, 13 e 18 entram no roteiro da Seção 4.3, e o ponto 30 mantém o vídeo da Seção 3.3.5 como registro histórico da Sprint 3, sem regravação na POC.

## 3.4. Resultados	

### 3.4.1. Protótipo Inicial do Projeto usando o Simulador Wokwi (sprint 1)

**Link do protótipo no Wokwi:** [https://wokwi.com/projects/478579341822051329](https://wokwi.com/projects/478579341822051329)

&ensp;&ensp;&ensp; O protótipo inicial foi montado no simulador Wokwi para validar, antes de qualquer compra ou solda, se o ESP32 consegue ler os medidores de água e energia, mostrar o estado no display, sinalizar com LED e guardar os dados em cartão SD. Pense nele como um "ensaio geral": cada sensor real foi trocado por uma peça do simulador que se comporta de forma parecida, permitindo testar o circuito e o firmware sem risco de queimar componentes.

&ensp;&ensp;&ensp; Os arquivos ficam em [`src/firmware/simulacao_wokwi/`](../src/firmware/simulacao_wokwi/): o circuito em [`diagram.json`](../src/firmware/simulacao_wokwi/diagram.json), o firmware em [`simulacao_wokwi.ino`](../src/firmware/simulacao_wokwi/simulacao_wokwi.ino) e as bibliotecas em [`libraries.txt`](../src/firmware/simulacao_wokwi/libraries.txt). Para rodar, basta criar um projeto ESP32 no Wokwi e colar o conteúdo dos três arquivos nas abas `diagram.json`, `sketch.ino` e `libraries.txt`.

#### Como cada parte real foi representada no simulador

&ensp;&ensp;&ensp; O Quadro 28 relaciona cada equipamento real à peça que o representa no simulador e explica por que a troca funciona.

<div align="center">
<sup>Quadro 28 - Equivalência entre os componentes reais e os do simulador</sup>
</div>

| Equipamento real (JLL) | Peça no Wokwi | Por que essa troca funciona |
| :--- | :--- | :--- |
| Sensor de vazão de água YF-S201 | Motor de passo (`motor_rpm`) + potenciômetro de RPM (`pot_rpm`) | O YF-S201 gera pulsos conforme a água gira sua turbina. O motor faz o mesmo: quanto mais o potenciômetro é girado, mais rápido ele gira e mais pulsos chegam ao ESP32. |
| Sensor de corrente SCT-013 | Potenciômetro de energia (`pot_tensao`) | O SCT-013 entrega uma tensão proporcional à corrente. O potenciômetro varia de 0 V a 3,3 V, que o firmware converte em 0 A a 25 A. |
| Módulo Wi-Fi do ESP32 | Rede `Wokwi-GUEST` + 3 botões de simulação | O firmware mede o sinal real (RSSI em dBm). Os botões permitem forçar os cenários "Estável", "Instável" e "Desconectado" para testar a reação do sistema. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Mapa de pinos e resistores

&ensp;&ensp;&ensp; Os pinos foram escolhidos para que nenhum GPIO seja usado por dois componentes ao mesmo tempo. Os sensores analógicos ficam no `ADC1` (GPIO 34 e 35), porque o `ADC2` deixa de funcionar quando o Wi-Fi está ligado.

&ensp;&ensp;&ensp; O Quadro 29 detalha o pino, o tipo de sinal e o condicionamento de cada componente do circuito simulado.

<div align="center">
<sup>Quadro 29 - Pinagem do circuito no simulador</sup>
</div>

| Componente | Tipo | GPIO | Resistor / condicionamento | Função |
| :--- | :--- | :--- | :--- | :--- |
| ESP32 DevKit C v4 | Microcontrolador | - | - | Lê os sensores, decide o estado, mostra no LCD e grava no SD. |
| Pulsos de água (motor) | Entrada digital | 25 | Divisor com 3 × 10 kΩ | Simula o sinal do YF-S201 (450 pulsos = 1 L). |
| Potenciômetro de RPM | Entrada analógica | 35 | - | Controla a vazão simulada (0 a 24 L/min). |
| Bobinas do motor | Saídas digitais | 12, 14, 27, 26 | - | Fazem o motor girar na velocidade escolhida. |
| Potenciômetro de energia | Entrada analógica | 34 | Malha 2 × 10 kΩ + 220 Ω (representa o circuito do SCT-013) | Simula a corrente elétrica consumida. |
| Botão azul (MODO LCD) | Entrada digital | 32 | `INPUT_PULLUP` interno | Troca a tela do LCD: Wi-Fi → Água → Energia → SD. |
| Botão verde | Entrada digital | 33 | `INPUT_PULLUP` interno | Simula Wi-Fi estável (−52 dBm). |
| Botão amarelo | Entrada digital | 13 | `INPUT_PULLUP` interno | Simula Wi-Fi instável (−82 dBm). |
| Botão vermelho | Entrada digital | 15 | `INPUT_PULLUP` interno | Simula Wi-Fi desconectado. |
| LED RGB – canal vermelho | Saída PWM | 4 | 220 Ω | Aceso piscando = falha crítica; junto com o verde forma o amarelo (alerta). |
| LED RGB – canal verde | Saída PWM | 16 | 220 Ω | Aceso = sistema normal. |
| LED RGB – canal azul | Saída PWM | 17 | 220 Ω | Reservado (fica apagado nos estados atuais). |
| LCD 16x2 I²C (`0x27`) | Saída I²C | 21 (SDA), 22 (SCL) | Pull-ups do próprio módulo | Mostra boot, diagnóstico e as 4 telas de status. |
| Cartão MicroSD | SPI | 5 (CS), 18 (SCK), 19 (MISO), 23 (MOSI) | - | Grava 1 linha por segundo em `/dados_sensores.csv`. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Como o firmware foi organizado (POO)

&ensp;&ensp;&ensp; O firmware ([`simulacao_wokwi.ino`](../src/firmware/simulacao_wokwi/simulacao_wokwi.ino)) foi escrito em C++ com Programação Orientada a Objetos (POO). A ideia é a mesma de uma equipe de manutenção: cada pessoa cuida de uma coisa, e um supervisor junta as informações para decidir o que fazer. No código, cada **classe** é um desses "funcionários" e guarda os próprios dados (encapsulamento). Assim, quem usa a classe só chama os métodos públicos e não precisa saber como ela funciona por dentro.

<div align="center">
<sup>Quadro 30 - Classes do firmware e suas responsabilidades</sup>
</div>

| Classe | Responsabilidade | Métodos principais |
| :--- | :--- | :--- |
| `AssetMonitor` | **Classe central.** Junta os sensores, decide o estado geral e aciona o LED. | `readSensors()` (leitura), `evaluateAlerts()` (decisão), `actuate()` (acionamento), `applyWifiScenario()` |
| `WaterFlowSensor` | Conta os pulsos do YF-S201 e calcula vazão (L/min) e volume (L). | `begin()`, `update()`, `status()` |
| `EnergySensor` | Tira 64 amostras do ADC e calcula corrente RMS (A) e potência (VA). | `begin()`, `read()`, `status()` |
| `WifiMonitor` | Conecta na rede, mede o RSSI e aceita cenários forçados pelos botões. | `connect()`, `update()`, `forceScenario()` |
| `StatusLed` | Traduz a severidade em cor: verde, amarelo ou vermelho piscando. | `indicate()`, `update()` |
| `Button` | Lê um botão com *debounce* (ignora o "tremido" do contato) e avisa um clique por vez. | `begin()`, `wasPressed()` |
| `LcdDashboard` | Escreve as mensagens de boot e as 4 telas no LCD. | `showMessage()`, `render()`, `nextScreen()` |
| `SdLogger` | Grava a telemetria em CSV e tenta remontar o cartão se ele falhar. | `begin()`, `append()` |
| `FlowSimulator` | Só no Wokwi: gira o motor de passo para gerar os pulsos de água. | `begin()`, `update()` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; O `AssetMonitor` não cria os sensores: ele recebe referências para eles no construtor (**composição**). Isso deixa cada classe independente e fácil de trocar. Por exemplo, o `FlowSimulator` pode ser removido no protótipo físico sem mexer no resto. O diagrama abaixo mostra essa relação.

<div align="center"><img src="../assets/diagrama_classes_firmware.svg" alt="Diagrama de classes do firmware: o AssetMonitor reúne por composição o EnergySensor, o StatusLed, o WifiMonitor e o WaterFlowSensor; o LcdDashboard lê a telemetria, o SdLogger grava a telemetria e o FlowSimulator gera os pulsos de água no Wokwi."></div>

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; Além das classes, o firmware tem **funções auxiliares** fora delas. Elas se dividem em dois grupos:

- **Regras de negócio (funções puras):** `classifyWater()`, `classifyEnergy()`, `classifyWifi()`, `worstOf()` e `severityLabel()`. Recebem um número e devolvem o estado, sem depender de hardware. Por isso podem ser testadas no computador, e todos os limites ficam concentrados em um único lugar.
- **Apoio ao `setup()` e ao `loop()`:** `runBootSequence()` e `reportBootCheck()` (boas-vindas e checklist), `handleUserInput()` (botões), `intervalElapsed()` (temporizador sem `delay()`, que mantém o sistema respondendo enquanto espera) e `printTelemetry()` (log no Serial).

&ensp;&ensp;&ensp; A cada volta, o `loop()` faz sempre o mesmo ciclo: **lê os botões → lê os sensores → decide a severidade → aciona o LED → atualiza o LCD → grava no SD**.

#### O que o sistema faz, passo a passo

1. **Boas-vindas:** o LCD mostra `Ola, Tecnico!`, depois `Carregando sistema...` e `Analisando dispositivos...`. Nesse momento o LED faz um teste de lâmpada (verde → amarelo → vermelho) para o técnico confirmar que as três cores funcionam.
2. **Checklist:** testa um item por vez e mostra o resultado: Cartão SD, Sensor de Água, Sensor de Energia e Wi-Fi.
3. **Tela inicial:** `WiFi Conectado`, com a qualidade do sinal em dBm (ex.: `Estavel -52dBm`).
4. **Operação:** a cada 350 ms lê os sensores, avalia os alertas, atualiza o LED e o LCD; a cada 1 s grava uma linha no cartão SD.
5. **Interação:** o botão azul alterna entre as 4 telas; os botões verde, amarelo e vermelho mudam o cenário do Wi-Fi, e o LED reage na hora.

#### Como o LED decide a cor

&ensp;&ensp;&ensp; Cada medição recebe uma **severidade**: `NORMAL`, `ALERTA` ou `CRITICO`. O LED mostra sempre a **pior** delas, como uma luz de painel de carro: basta um problema para ela acender. Assim, o técnico sabe pelo LED se precisa agir e descobre no LCD qual equipamento causou o alerta.

<div align="center">
<sup>Quadro 31 - Limites de cada medição e severidade correspondente</sup>
</div>

| Medição | NORMAL (LED verde) | ALERTA (LED amarelo) | CRITICO (LED vermelho piscando) |
| :--- | :--- | :--- | :--- |
| Água (L/min) | Parado (< 0,2) ou normal (3 a 18) | Lento (0,2 a 3): fio contínuo, típico de vazamento ou torneira pingando | Limite excedido (> 18): possível rompimento de tubulação |
| Energia (A) | Parado (≤ 0,05) ou normal (até 16) | Sobrecarga (16 a 20): acima de 80% do disjuntor de 20 A, conforme a ABNT NBR 5410<sup>[50](#ref50)</sup> | Crítico (> 20): acima da capacidade do disjuntor, risco de desarme |
| Wi-Fi (RSSI) | Estável (≥ −67 dBm) | Instável (−68 a −85 dBm): risco de perder pacotes | Sinal crítico (< −85 dBm) ou desconectado: os dados não chegam à nuvem |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; Toda mudança do estado geral também aparece no Serial, junto com a origem do alerta (ex.: `[ALERTA] Estado geral: NORMAL -> CRITICO (origem: WiFi)`). O CSV ganhou a coluna `severidade_geral`, que registra esse estado segundo a segundo.

#### Casos de teste no simulador

&ensp;&ensp;&ensp; Salvo quando indicado, cada teste parte do estado inicial: potenciômetros em zero e Wi-Fi estável, ou seja, LED verde.

<div align="center">
<sup>Quadro 32 - Casos de teste do protótipo no Wokwi</sup>
</div>

| **CT#** | **Bloco** | **Componente de entrada** | **Leitura da entrada** | **Componente de saída** | **Leitura da saída** | **Descrição** |
|----------|----------|----------|----------|----------|----------|----------|
| CT01 | Inicialização | Alimentação do ESP32 | Simulação iniciada | LCD 16x2 e LED RGB | `Ola, Tecnico!` → `Carregando sistema...` → `Analisando dispositivos...`; LED verde → amarelo → vermelho | O técnico recebe a sequência de boot e confere as 3 cores do LED antes da operação. |
| CT02 | Diagnóstico | Cartão MicroSD conectado | `SD.begin()` retorna verdadeiro | LCD 16x2 | `Cartao SD: OK!` | O cartão é montado e o arquivo CSV é criado com cabeçalho. |
| CT03 | Diagnóstico (falha) | Cartão MicroSD removido do circuito | `SD.begin()` retorna falso | LCD 16x2 e Serial | `Cartao SD: ERRO!` e `[SD ERRO]` no log | O sistema avisa a falha e segue funcionando, tentando remontar o cartão a cada gravação. |
| CT04 | Água | Potenciômetro de RPM | No mínimo (0 L/min) | LED RGB e LCD (tela Água) | LED verde; `Agua:PARADO` | Sem consumo não há problema: estado normal. |
| CT05 | Água (alerta) | Potenciômetro de RPM | ~10% do curso (≈ 2,4 L/min) | LED RGB e LCD (tela Água) | LED amarelo; `Agua:LENTO` | Fio de água contínuo, possível vazamento ou torneira pingando. |
| CT06 | Água | Potenciômetro de RPM | ~40% do curso (≈ 9,6 L/min) | LED RGB e LCD (tela Água) | LED verde; `Agua:NORMAL` e volume acumulado subindo | Uso normal de água. |
| CT07 | Água (falha crítica) | Potenciômetro de RPM | No máximo (≈ 24 L/min) | LED RGB e LCD (tela Água) | LED vermelho piscando; `Agua:LIMITE_EXC` | Vazão acima de 18 L/min, indício de rompimento de tubulação. |
| CT08 | Energia | Potenciômetro de energia | 0 V | LED RGB e LCD (tela Energia) | LED verde; `Ener:PARADO` e `I: 0.00A` | Nenhuma carga ligada. |
| CT09 | Energia | Potenciômetro de energia | ≈ 1,6 V (~48%) | LED RGB e LCD (tela Energia) | LED verde; `Ener:NORMAL`, ≈ 12 A e ≈ 2.660 VA | Consumo dentro do limite seguro. |
| CT10 | Energia (alerta) | Potenciômetro de energia | ≈ 2,4 V (~72%) | LED RGB e LCD (tela Energia) | LED amarelo; `Ener:SOBRECARGA`, ≈ 18 A | Corrente acima de 80% do disjuntor (16 A). |
| CT11 | Energia (falha crítica) | Potenciômetro de energia | 3,3 V (máximo) | LED RGB e LCD (tela Energia) | LED vermelho piscando; `Ener:CRITICO`, ≈ 25 A | Corrente acima do disjuntor de 20 A, risco de desarme. |
| CT12 | Wi-Fi | Botão verde | Pressionado | LED RGB e LCD (tela Wi-Fi) | LED verde; `WiFi Conectado` / `Estavel -52dBm` | Sinal bom para enviar dados. |
| CT13 | Wi-Fi (alerta) | Botão amarelo | Pressionado | LED RGB e LCD (tela Wi-Fi) | LED amarelo; `WiFi Conectado` / `Instavel -82dBm` | Sinal fraco, risco de perda de pacotes. |
| CT14 | Wi-Fi (falha crítica) | Botão vermelho | Pressionado | LED RGB, LCD e Serial | LED vermelho piscando; `WiFi Desconect.` / `Sem Conexao!`; `[ALERTA] ... (origem: WiFi)` | Rede caiu: o LED muda na hora e os dados continuam salvos no SD. |
| CT15 | Recuperação | Botão verde (logo após o CT14) | Pressionado | LED RGB e Serial | LED volta ao verde; `[ALERTA] Estado geral: CRITICO -> NORMAL` | O sistema sai da falha sozinho assim que a causa some. |
| CT16 | Prioridade de alertas | Potenciômetro de RPM em ~10% + botão vermelho | Água em ALERTA e Wi-Fi em CRITICO | LED RGB | LED vermelho piscando (e não amarelo) | Com dois problemas ao mesmo tempo, o LED mostra o mais grave. |
| CT17 | Interface | Botão azul (MODO LCD) | 4 cliques seguidos | LCD 16x2 | Wi-Fi → Água → Energia → SD → Wi-Fi | O técnico navega por todas as telas com um único botão. |
| CT18 | Registro | Cartão MicroSD | Sistema em operação por 10 s | LCD (tela SD) e Serial | `SD:OK Gravando1s` e `Reg:#010` | Confirma a gravação de 1 linha por segundo no CSV. |
| CT19 | Registro (falha) | Cartão MicroSD removido do circuito | `SD.begin()` retorna falso | LCD (tela SD) e Serial | `SD:ERRO Falha!` / `Reg:#000   0.0KB`; `[SD ERRO]` repetido a cada segundo | Com o cartão ausente, o LCD mostra que nada está sendo gravado. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; Nos passos do Quadro 33, os potenciômetros são ajustados clicando neles no Wokwi e usando o teclado: `PageUp` e `PageDown` mudam 10 % por vez, e as setas fazem ajustes finos.

<div align="center">
<sup>Quadro 33 - Pré-condições, passos e critérios de aprovação dos casos de teste</sup>
</div>

| **CT#** | **Pré-condição** | **Passos de execução** | **Critério de aprovação** | **Requisitos** |
|----------|----------|----------|----------|----------|
| CT01 | Simulação parada, com todos os componentes conectados | 1) Iniciar a simulação; 2) observar o LCD e o LED durante a abertura | Mensagens na ordem `Ola, Tecnico!`, `Carregando sistema...` e `Analisando dispositivos...`; o LED passa por verde, amarelo e vermelho | - |
| CT02 | Cartão MicroSD conectado | 1) Iniciar a simulação; 2) aguardar o item 1 do checklist | LCD `Cartao SD: OK!` e Serial `[DIAG 1/4] Cartao SD: OK!` | RF009 (parcial) |
| CT03 | Ligação `sd1:CS` removida do diagrama, só no editor e sem salvar | 1) Iniciar a simulação; 2) observar o item 1 do checklist; 3) aguardar o fim do boot | LCD `Cartao SD: ERRO!`; Serial `[SD ERRO] Falha ao montar o Cartao MicroSD!`; o sistema segue funcionando | RF009 (parcial), RF023 (parcial) |
| CT04 | Estado inicial: potenciômetros em zero e Wi-Fi estável | 1) Concluir o boot; 2) apertar o botão azul uma vez (tela Água); 3) manter `pot_rpm` em zero; 4) observar | LED verde; `Agua:PARADO`; `V: 0.0L/m` | RF001, RF014 (parcial) |
| CT05 | Estado inicial, na tela Água | 1) Apertar `PageUp` uma vez em `pot_rpm` (10 %); 2) observar 5 leituras | Vazão entre 0,2 e 3,0 L/min (≈ 2,3 a 2,7); LED amarelo; `Agua:LENTO` | RF001, RF014 (parcial), RF020 (parcial) |
| CT06 | Estado inicial, na tela Água | 1) Apertar `PageUp` quatro vezes em `pot_rpm` (40 %); 2) observar 5 leituras | Vazão entre 3 e 18 L/min (≈ 9,6); LED verde; `Agua:NORMAL`; o volume `C:` aumenta a cada leitura | RF001, RF014 (parcial), RF016 (parcial) |
| CT07 | Estado inicial, na tela Água | 1) Levar `pot_rpm` ao máximo (`PageUp` dez vezes); 2) observar o LED por 3 s | Vazão acima de 18 L/min (≈ 23 a 24); LED vermelho piscando (≈ 0,4 s); `Agua:LIMITE_EXC` | RF001, RF014 (parcial), RF020 (parcial) |
| CT08 | Estado inicial, na tela Energia (botão azul duas vezes) | 1) Manter `pot_tensao` em zero; 2) observar | LED verde; `Ener:PARADO`; `I: 0.00A` | RF001, RF014 (parcial) |
| CT09 | Estado inicial, na tela Energia | 1) Apertar `PageUp` cinco vezes em `pot_tensao`; 2) ajustar com as setas até ≈ 12 A; 3) observar | Corrente entre 11,8 e 12,6 A; `Ener:NORMAL`; LED verde | RF001, RF014 (parcial) |
| CT10 | Estado inicial, na tela Energia | 1) Apertar `PageUp` sete vezes em `pot_tensao`; 2) ajustar com as setas até ≈ 18 A; 3) observar | Corrente entre 16 e 20 A; `Ener:SOBRECARGA`; LED amarelo | RF001, RF014 (parcial), RF020 (parcial) |
| CT11 | Estado inicial, na tela Energia | 1) Levar `pot_tensao` ao máximo; 2) observar | Corrente acima de 20 A (≈ 25 A); `Ener:CRITICO`; LED vermelho piscando | RF001, RF014 (parcial), RF020 (parcial) |
| CT12 | Estado inicial, na tela Wi-Fi | 1) Pressionar o botão verde; 2) observar o LCD e o LED | LCD `WiFi Conectado` / `Estavel -52dBm`; LED verde | RF004, RF014 (parcial) |
| CT13 | Estado inicial, na tela Wi-Fi | 1) Pressionar o botão amarelo; 2) observar o LCD e o LED | LCD `WiFi Conectado` / `Instavel -82dBm`; LED amarelo | RF014 (parcial), RF020 (parcial) |
| CT14 | Estado inicial, cartão conectado | 1) Pressionar o botão vermelho; 2) observar o LCD, o LED e o Serial; 3) conferir que o contador `Reg:#` continua subindo | LCD `WiFi Desconect.` / `Sem Conexao!`; LED vermelho piscando; Serial `[ALERTA] Estado geral: NORMAL -> CRITICO (origem: WiFi)`; a gravação no SD continua | RF004, RF014 (parcial), RF020 (parcial), RF023 (parcial) |
| CT15 | CT14 executado (Wi-Fi desconectado) | 1) Pressionar o botão verde; 2) observar o LED e o Serial | LED volta ao verde; Serial `[ALERTA] Estado geral: CRITICO -> NORMAL` | RF004, RF020 (parcial) |
| CT16 | Estado inicial, `pot_rpm` em 10 % (água em ALERTA, LED amarelo) | 1) Pressionar o botão vermelho; 2) observar o LED e o Serial | LED vermelho piscando, e não amarelo; Serial `[ALERTA] ... CRITICO (origem: WiFi)` | RF020 (parcial) |
| CT17 | Estado inicial, na tela Wi-Fi | 1) Pressionar o botão azul quatro vezes; 2) observar o LCD e o Serial | LCD percorre Wi-Fi → Água → Energia → SD → Wi-Fi; Serial `[BOTAO MODO] Tela alterada para Modo 1`, `2`, `3` e `0` | RF014 (parcial) |
| CT18 | Estado inicial, cartão conectado | 1) Concluir o boot; 2) apertar o botão azul três vezes (tela SD); 3) aguardar 10 s; 4) observar o LCD e o Serial | LCD `SD:OK Gravando1s` / `Reg:#010`; Serial `[t=001s] ...` até `[t=010s] ... SD: OK #10`; o tamanho em KB cresce | RF002 (parcial), RF009 (parcial), RF024 (parcial) |
| CT19 | Ligação `sd1:CS` removida do diagrama, só no editor e sem salvar | 1) Iniciar a simulação; 2) concluir o boot; 3) apertar o botão azul três vezes (tela SD); 4) observar o LCD e o Serial | LCD `SD:ERRO Falha!` / `Reg:#000   0.0KB`; Serial repete `[SD ERRO]` a cada gravação; as demais telas seguem atualizando | RF009 (parcial), RF023 (parcial) |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; "(parcial)" indica cobertura parcial: o caso cobre só o comportamento do dispositivo (LED, LCD, Serial e cartão SD), sem a parte da plataforma, que será testada nas próximas sprints. Na RF002, o firmware registra o tempo desde o boot, e não a data e hora; na RF024, só o armazenamento local é coberto, sem o reenvio.

&ensp;&ensp;&ensp; Os casos de teste foram escritos e conferidos contra o firmware do commit `ac0a854` (`src/firmware/sketch.ino`, hoje em `src/firmware/simulacao_wokwi/simulacao_wokwi.ino`).

&ensp;&ensp;&ensp; Os sensores de temperatura e umidade (BME280) e de vibração (GY-521) não estão neste protótipo do Wokwi nem no protótipo físico da Sprint 2 (Seção 3.4.2); a integração e o teste desses sensores são previstos para as próximas sprints.

#### Transição dos testes virtuais do simulador para a validação no protótipo físico

&ensp;&ensp;&ensp; Os casos de teste `CT01` a `CT19` foram concebidos na Sprint 1 no ambiente de simulação Wokwi, utilizando potenciômetros rotativos virtuais e botões coloridos de pulso para emular o comportamento dos transdutores e da rede. Com a materialização do protótipo físico na Sprint 2, fez-se necessário mapear como cada estímulo virtual é substituído por um transdutor eletromecânico real na bancada de ensaios, garantindo continuidade metodológica e rastreabilidade com os requisitos do projeto. O Quadro 34 estabelece a matriz de equivalência e transição entre os ensaios simulados e os ensaios de bancada física detalhados na Seção 3.4.2.

<div align="center">
<sup>Quadro 34 - Matriz de equivalência e transição dos casos de teste do simulador Wokwi para a bancada física</sup>
</div>

| Domínio de teste | Estímulo no simulador Wokwi (Sprint 1) | Transdutor e arranjo na bancada física (Sprint 2) | Casos de teste no Wokwi | Casos de teste na bancada física | Aprimoramento e alinhamento com a realidade predial |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Monitoramento Hídrico** | Potenciômetro rotativo `pot_rpm` variando de 0 a 100% do curso | Sensor de vazão magnético por efeito Hall **`YF-S201`** montado em segmento de cano de PVC com engates rápidos (tubulação real), recebendo fluxo hídrico ou aerodinâmico controlado | `CT04`, `CT05`, `CT06`, `CT07`, `CT16` | `CT21`, `CT22`, `CT23` | Em vez de uma tensão analógica estática, o microcontrolador processa um trem real de pulsos por interrupção por hardware no pino `GPIO 25` (f = 7,5 × Q), validando o divisor de proteção de 5 V para 3,3 V (`RNF21`) e a integração de volume acumulado em Litros (`RN03`, `RN08`). |
| **Monitoramento Elétrico** | Potenciômetro rotativo `pot_tensao` variando de 0 V a 3,3 V DC | Transformador de corrente bipartido **`SCT-013-030`** (enlaçando exclusivamente o condutor Fase em cabo segregado) associado ao módulo sensor de potencial **`AC_Voltage_LM358_V3`** | `CT08`, `CT09`, `CT10`, `CT11` | `CT24`, `CT25`, `CT26` | Em vez de ler um valor contínuo artificial, o conversor `ADC1` executa a amostragem síncrona a 1.000 Hz da onda senoidal de 60 Hz aplicando o Algoritmo de Welford, extraindo o *offset* de 1,65 V, a corrente eficaz (I<sub>RMS</sub>), a tensão eficaz (V<sub>RMS</sub>), a potência ativa instantânea em watts (P = V × I) e o consumo em Wh (`RN09`). |
| **Conectividade e Sinal Wi-Fi** | Botões virtuais verde, amarelo e vermelho para forçar estados estáticos | Medição contínua da potência real do rádio IEEE 802.11 via `WiFi.RSSI()` conectado ao ponto de acesso do campus / laboratório | `CT12`, `CT13`, `CT14`, `CT15`, `CT16` | `CT20` | A intensidade de sinal é medida em decibéis-miliwatts reais (dBm), classificando a qualidade em tempo real conforme faixas padronizadas: estável (≥ -67 dBm), instável (-68 a -85 dBm) ou crítica (&lt; -85 dBm) segundo a regra `RN24`. |
| **Interface com Usuário** | Botão azul ciclando telas do display LCD | Chave push-button tátil no **`GPIO 32`** com *pull-up* interno e *debounce* por interrupção | `CT17` | `CT27` | A interface física foi aprimorada para **navegação 100% estática**: a tela do LCD não troca automaticamente por timer; o layout permanece fixo e só comuta quando o operador pressiona fisicamente a chave tátil (`RNF01`, `RNF03`). |
| **Persistência Local de Dados** | Componente virtual de cartão MicroSD no barramento SPI | Módulo físico leitor de cartão MicroSD SPI gravando no arquivo `/dados_sensores.csv` a 1 Hz com contador de leituras não gravadas em RAM | `CT18`, `CT19` | `CT28`, `CT29` | Além da gravação estruturada com cabeçalho padronizado e preservação de lacunas em branco em caso de falha (`RN12`), o nó implementa resiliência ativa: se o cartão for ejetado ou falhar, o sistema sinaliza a falha, conta em RAM as leituras não gravadas (sem armazená-las) e segue sem travar o processamento (`RNF06`). |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

### 3.4.2. Protótipo Físico do Projeto (offline) (sprint 2)

&ensp;&ensp;&ensp; Enquanto a Sprint 1 validou a lógica funcional no simulador Wokwi utilizando componentes virtuais equivalentes, a Sprint 2 materializa o nó de monitoramento de IoT em **hardware físico real na bancada de testes**, comandado pelo microcontrolador **`ESP32-WROOM-32U` (`T26-G5`, 38 pinos)**<sup>[45](#ref45)</sup> montado sobre protoboard única contínua de 830 pontos. O protótipo opera em regime offline (sem dependência de conexão de rede ou broker externo para processamento e persistência), implementando sensoriamento hídrico e elétrico de alta precisão, processamento em tempo real com conversão analógico-digital a 1.000 Hz, interface local interativa por display LCD e LED RGB, e retenção de dados em buffer local em conformidade com os requisitos e regras de negócio do projeto. O firmware físico correspondente encontra-se versionado em [`src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino`](../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino), e o esquema detalhado de pinagem e mapa interativo estão documentados em [`document/outros/esquema_pinagem_protoboard.md`](./outros/esquema_pinagem_protoboard.md) e [`document/outros/protoboard_mapa_interativo.html`](./outros/protoboard_mapa_interativo.html).

#### Arquitetura do nó físico e fluxo de dados ponta a ponta

&ensp;&ensp;&ensp; A arquitetura do nó físico foi projetada de forma modular e hierárquica, garantindo isolamento galvânico entre os circuitos de potência e o microcontrolador, proteção contra sobretensões nas portas de entrada e saída (`RNF21`), e desacoplamento entre as tarefas de amostragem de alta frequência e atualização da interface de usuário. A Figura 4 ilustra o fluxo de dados ponta a ponta implementado no protótipo físico offline.

<div align="center">
<sup>Figura 4 - Arquitetura de hardware, condicionamento e fluxo de dados do nó físico offline</sup>
</div>

<div align="center"><img src="../assets/arquitetura_no_fisico_offline.svg" alt="Arquitetura do nó físico offline em cinco camadas: sensores de campo (YF-S201, ZMPT101B e SCT-013-030), condicionamento de sinal e proteção, ESP32-WROOM-32U com interrupção no GPIO 25, ADC1 a 1.000 Hz, lógica de negócio, classificação de severidade e gerenciador de interface no GPIO 32, diagnóstico local com LCD 16x2 e LED RGB, e armazenamento offline em cartão MicroSD com contador de leituras não gravadas."></div>

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; O fluxo de processamento do nó físico estrutura-se em cinco camadas sequenciais:
1. **Sensoriamento e Transdução:** O sensor hídrico **YF-S201**<sup>[48](#ref48)</sup> converte o deslocamento volumétrico de água na tubulação em um trem de pulsos de frequência proporcional à vazão (f = 7,5 × Q, onde Q é a vazão em L/min). O sensor de corrente **SCT-013-030**<sup>[47](#ref47)</sup> abraça de forma não invasiva o cabo Fase do circuito elétrico, gerando um sinal de tensão alternada de `0 V a 1 V RMS` proporcional à corrente (relação de 30 A / 1 V). Simultaneamente, o sensor de tensão **`AC_Voltage_LM358_V3`** amostra a forma de onda da rede elétrica por meio do transformador isolador `ZMPT101B`, mantendo isolamento galvânico integral contra surtos de tensão.
2. **Condicionamento de Sinal e Proteção (`RNF21`):** Como o ESP32 não tolera tensões superiores a `3,6 V` em seus pinos digitais e analógicos, o pulso de `5 V` do sensor de água passa por um divisor resistivo de 2/3 formado por resistores de `10 kΩ` e `20 kΩ`, entregando sinal digital perfeitamente atenuado em `3,3 V` no pino digital `GPIO 25`. Para os sinais analógicos alternados (`SCT-013` e `LM358_V3`), que oscilam em torno de zero, foram projetadas malhas de polarização (*bias*) em `1,65 V` (metade da tensão de alimentação `VCC = 3,3 V`) desacopladas por capacitor eletrolítico de `10 µF 25V`, garantindo que o sinal senoidal completo oscile estritamente dentro da faixa linear do conversor analógico-digital (`0 V a 3,3 V`).
3. **Amostragem em Alta Frequência e Conversão Analógico-Digital:** Os sinais analógicos de corrente e tensão são lidos exclusivamente pelos canais do conversor **`ADC1`** (`GPIO 34` / `ADC1_CH6` e `GPIO 35` / `ADC1_CH7`), prevenindo qualquer conflito de hardware com o periférico de rádio Wi-Fi. O firmware executa durante uma janela exata de `1.000.000 µs` (1 segundo) a amostragem síncrona a `1.000 amostras/s` aplicando o **Algoritmo de Welford** em passagem única, que calcula em tempo real o *offset* DC médio (x̄) e a tensão alternada eficaz (V<sub>RMS</sub>), eliminando qualquer distorção de nível contínuo sem demandar vetores em memória RAM.
4. **Fusão Sensorial e Classificação Determinística:** O microcontrolador cruza os dados dos sensores para calcular a **Potência Instantânea Real** (P = V<sub>LM358</sub> × I<sub>SCT-013</sub>, em watts) e integra numericamente o **Consumo Acumulado de Energia** (Wh e kWh) e de **Água** (Litros acumulados). Cada leitura é avaliada contra os limiares padronizados do Quadro 31, classificando os estados operacionais de água (`PARADO`, `LENTO`, `NORMAL`, `LIMITE_EXCEDIDO`, `RN08`) e de energia (`PARADO`, `NORMAL`, `ALERTA_SOBRECARGA`, `INDISPONIVEL`, `RN09`), consolidando a severidade geral do nó segundo a regra de maior precedência (`RN23`: Crítico > Atenção > Normal).
5. **Apresentação e Persistência Local:** Os resultados são exibidos em tempo real no display LCD 16x2 I²C e refletidos no LED RGB difuso via modulação por largura de pulso (PWM). A cada ciclo de 1 segundo, o registro completo com `device_id` (`ESP32-T26-G05`), timestamp relativo, grandezas elétricas e hídricas, e severidades é gravado no arquivo `/dados_sensores.csv` no cartão MicroSD via barramento SPI (`RN26`, `RNF19`). Em caso de ausência ou falha temporária do cartão, o sistema passa a contar em RAM as leituras não gravadas (`ramBufferedRows`), sem armazená-las, e segue sem travar o processamento (`RNF06`); o armazenamento dessas leituras fica previsto para as próximas sprints.

#### Componentes de hardware e lista de materiais do nó físico

&ensp;&ensp;&ensp; O Quadro 35 discrimina a lista de componentes utilizados na materialização física do protótipo, suas especificações técnicas, interfaces e funções desempenhadas na Prova de Conceito.

<div align="center">
<sup>Quadro 35 - Especificação dos componentes de hardware da montagem física na protoboard</sup>
</div>

| Componente de hardware | Modelo / Especificação | Fabricante / Fornecedor | Qtd. | Função técnica no nó IoT | Interface / Pinos no ESP32 | Condicionamento elétrico / Proteção | Requisitos atendidos |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Microcontrolador** | `ESP32-WROOM-32U` (`T26-G5`, 38 pinos)<sup>[45](#ref45)</sup> | Espressif Systems | 1 | Processamento dual-core (240 MHz), conversor ADC1 (12 bits), interrupções digitais, timers e rádio Wi-Fi 802.11 b/g/n | Barramento completo (Colunas 1 a 19 da protoboard) | Alimentação regulada em `3,3 V` e barramento `5 V` do barramento USB | `RF001`, `RF004`, `RNF21`, `RNF24` |
| **Sensor de Vazão de Água** | `YF-S201` (Efeito Hall, 1 a 30 L/min)<sup>[48](#ref48)</sup> | Phipps Electronics / YF | 1 | Medição de fluxo volumétrico e volume acumulado de água em ramais prediais | Sinal digital no **`GPIO 25`** (`c11` Inf.) | Divisor resistivo com 3 resistores de `10 kΩ` (reduz pulsos de `5 V` para `3,3 V`) | `RF001`, `RN03`, `RN08`, `RNF21` |
| **Transformador de Corrente AC** | `SCT-013-030` (Bipartido, 30 A / 1 V RMS)<sup>[47](#ref47)</sup> | YHDC | 1 | Medição não invasiva de corrente elétrica alternada (I<sub>RMS</sub>) no condutor Fase | Sinal analógico no **`GPIO 34`** (`ADC1_CH6`, `d15` Inf.) | Divisor de *bias* `2 × 10 kΩ` (`1,65 V`) + capacitor `10 µF 25V` + resistor série de proteção | `RF001`, `RN03`, `RN09`, `RN10`, `RNF06` |
| **Sensor de Tensão AC Isolado** | `AC_Voltage_LM358_V3` (`ZMPT101B` + `LM358`) | ZMCT / Genérico | 1 | Medição da forma de onda e tensão da rede elétrica (V<sub>RMS</sub>) para cálculo de potência real | Sinal analógico no **`GPIO 35`** (`ADC1_CH7`, `d14` Inf.) | Transformador isolador galvânico `ZMPT101B` com offset integrado de `1,65 V` operando em `3,3 V` | `RF001`, `RN03`, `RN09`, `RNF21` |
| **Display Alfanumérico** | Display LCD 16x2 com mochila I²C (`PCF8574T`) e Conversor `LS1` | Genérico / Hitachi HD44780 | 1 | Interface local de diagnóstico com 4 telas de visualização estáticas e checklist de boot | Barramento I²C nos pinos **`GPIO 21` (`SDA`)** e **`GPIO 22` (`SCL`)** | Alimentado em `5 V` no LCD com conversor bidirecional `LS1` (3,3 V ↔ 5 V); tensão medida em 3,28 V (< 3,6 V) | `RF001`, `RF004`, `RF014`, `RNF03`, `RNF21` |
| **LED Indicador de Status** | LED RGB difuso 5 mm (Cátodo Comum) | Genérico | 1 | Sinalização visual instantânea de severidade do nó IoT (Verde, Amarelo e Vermelho) | Saídas PWM nos pinos **`GPIO 4` (R)**, **`GPIO 16` (G)** e **`GPIO 17` (B)** | 3 resistores de **`220 Ω`** limitadores de corrente em série nos ânodos | `RF020`, `RNF02`, `RNF03`, `RNF10` |
| **Módulo de Armazenamento** | Módulo Leitor de Cartão MicroSD SPI | Genérico / Catalex | 1 | Gravação contínua offline do arquivo `/dados_sensores.csv` a cada 1 segundo | Barramento SPI nativo: **`GPIO 5` (`CS`)**, **`GPIO 18` (`CLK`)**, **`GPIO 19` (`MISO`)**, **`GPIO 23` (`MOSI`)** | Alimentação direta em `3,3 V` e barramento VSPI a `4 MHz` com auto-recuperação de montagem | `RF002`, `RF009`, `RF024`, `RN17`, `RNF05`, `RNF19` |
| **Botão de Interface** | Chave push-button tátil 6×6 mm | Genérico | 1 | Alternância sob demanda das telas do display LCD e navegação nas etapas de boot | Entrada digital com interrupção no **`GPIO 32`** (`b13` Inf.) | Resistor de *pull-up* interno ativado (`INPUT_PULLUP`) + *debounce* por software de `260 ms` | `RF014`, `RNF01`, `RNF03` |
| **Matriz de Contatos** | Protoboard única de 830 pontos | Genérico | 1 | Suporte físico e interconexão de todos os circuitos sem necessidade de solda | Linhas centrais `A-E` e `F-J` (Colunas 1 a 60) | Barramentos laterais de alimentação contínuos (sem divisão central) | `RNF21`, `RNF24` |
| **Componentes Passivos de Condicionamento** | Resistores de filme de carbono (220 Ω e 10 kΩ) e Capacitor eletrolítico radial (10 µF 25V) | Genérico | 8 | Divisores de tensão, malha de *offset* DC de 1,65 V e desacoplamento de ruído | Colunas 35 a 58 da protoboard | Tolerância de 5% nos resistores e isolação dielétrica de 25 V no capacitor | `RNF06`, `RNF21` |
| **Condutores e Cabos** | Jumpers rígidos em U (M-M) e cabos flexíveis Macho-Fêmea (M-F) | Genérico | 25 | Conexão dos módulos externos, linhas de sinal e barramentos de alimentação | Conectores da protoboard e módulos externos | Segregação rígida por código de cores e roteamento periférico | `RNF21`, `RNF26` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Mapeamento furo a furo e roteamento de condutores na protoboard física

&ensp;&ensp;&ensp; Para garantir reprodutibilidade técnica, facilitar a inspeção visual na bancada e prevenir aquecimentos ou curtos-circuitos (`RNF24`), a protoboard única utilizada possui **barramentos laterais de alimentação contínuos da coluna 1 à coluna 60**, eliminando a necessidade de pontes centrais nos trilhos `+` e `-`. O microcontrolador `ESP32-WROOM-32U` foi posicionado com o conector Micro-USB alinhado à Coluna 1 e os pinos de antena à Coluna 19. A fileira superior de pinos (`i1` a `i19`) e a inferior (`b1` a `b19`) foram espetadas de forma a deixar **três furos livres em cada bloco** (`f, g, h` no bloco superior e `c, d, e` no inferior), permitindo acesso direto e seguro a cada pino com condutores rígidos rentes à placa. O Quadro 36 detalha a pinagem completa do nó físico.

<div align="center">
<sup>Quadro 36 - Mapeamento de pinos, coordenadas da protoboard e condicionamento por componente</sup>
</div>

| Componente / Módulo | Linha / Pino do módulo | Tipo de cabo | Origem na protoboard | Coordenada no ESP32 / Barramento | Padrão elétrico / Condicionamento | Requisitos associados |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Alimentação Geral** | `5V` (Entrada USB) | Fio rígido M-M | Furo `e1` (Bloco Inferior) | Linha Vermelha `+` (Trilho Superior) | Barramento de `5 V` contínuo para LCD e sensor de vazão | `RNF21`, `RNF24` |
| **Alimentação Geral** | `3V3` (Saída regulada) | Fio rígido M-M | Furo `e19` (Bloco Inferior) | Linha Vermelha `+` (Trilho Central / Meio) | Barramento de `3,3 V` contínuo para sensores analógicos e SD | `RNF21`, `RNF24` |
| **Alimentação Geral** | `GND` (Terra comum) | Fio rígido M-M | Furo `f19` (Bloco Superior) | Linha Azul `-` (Trilhos Superior e Central) | Referência equipotencial de terra comum unificada | `RNF21`, `RNF24` |
| **Sensor de Vazão YF-S201** | Vermelho (`VCC`) e Preto (`GND`) | Cabos próprios | Conector do sensor | `+5V` (Coluna 58) e `-GND` (Coluna 55) | Alimentação direta do barramento de 5 V | `RF001`, `RNF21` |
| **Sensor de Vazão YF-S201** | Amarelo (`Sinal de Pulso`) | Cabo M-M | Furo `a52` (Entrada do divisor) | **`GPIO 25`** (Furo `c11` do Bloco Inferior) | Divisor 3×10 kΩ (`e52↔f52`, `i52↔i50`, `j50↔GND`) reduz 5 V para 3,3 V | `RF001`, `RN03`, `RN08`, `RNF21` |
| **Corrente SCT-013-030** | Verde (Terminal Comum P2) | Cabo M-M | Furo do jack P2 | Ponto médio de `1,65 V` (Coluna 52) | Interligado ao encontro de 2×10 kΩ e polo positivo de 10 µF | `RF001`, `RN09`, `RN10` |
| **Corrente SCT-013-030** | Azul (Terminal de Sinal P2) | Cabo M-M | Furo do jack P2 | Resistor série de 220 Ω / 1 kΩ (Coluna 43) | Filtro de entrada contra transientes de corrente | `RF001`, `RN09`, `RN10` |
| **Corrente SCT-013-030** | Retorno condicionado | Fio rígido M-M | Furo `e41` (Bloco Inferior) | **`GPIO 34`** (Furo `d15` do Bloco Inferior) | Conectado diretamente ao conversor `ADC1_CH6` | `RF001`, `RN03`, `RN09`, `RN10` |
| **Tensão AC_Voltage_LM358_V3** | `VCC` e `GND` | Cabos M-F | Pinos machos da placa | `+3.3V` (Coluna 34) e `-GND` (Coluna 33) | Alimentação em 3,3 V limita a excursão da saída a 0–3,3 V | `RF001`, `RN09`, `RNF21` |
| **Tensão AC_Voltage_LM358_V3** | `OUT` (Sinal de tensão) | Cabo M-F | Pino macho da placa | **`GPIO 35`** (Furo `d14` do Bloco Inferior) | Senoide centralizada em 1,65 V entregue ao `ADC1_CH7` | `RF001`, `RN03`, `RN09`, `RNF21` |
| **Botão de Seleção de Modos** | Terminal esquerdo | Fio rígido M-M | Canaleta inferior (`e28/f28`) | Linha Azul `-GND` do barramento central | Referência para fechamento em nível lógico zero | `RF014`, `RNF03` |
| **Botão de Seleção de Modos** | Terminal direito | Fio rígido M-M | Canaleta inferior (`e26/f26`) | **`GPIO 32`** (Furo `c13` do Bloco Inferior) | Resistor `INPUT_PULLUP` interno + debounce de 260 ms | `RF014`, `RNF03` |
| **LED RGB (Cátodo Comum)** | Terminal Vermelho (`R`) | Cabo M-M | Furo `a38` (Bloco Superior) | **`GPIO 4`** (Furo `h7` do Bloco Superior) | Resistor de 220 Ω em série (`b38↔f38`) com sinal PWM | `RF020`, `RNF02`, `RNF10` |
| **LED RGB (Cátodo Comum)** | Terminal Verde (`G`) | Cabo M-M | Furo `a36` (Bloco Superior) | **`GPIO 16`** (Furo `h8` do Bloco Superior) | Resistor de 220 Ω em série (`b36↔f36`) com sinal PWM | `RF020`, `RNF02`, `RNF10` |
| **LED RGB (Cátodo Comum)** | Terminal Azul (`B`) | Cabo M-M | Furo `a35` (Bloco Superior) | **`GPIO 17`** (Furo `g9` do Bloco Superior) | Resistor de 220 Ω em série (`b35↔f35`) com sinal PWM | `RF020`, `RNF02`, `RNF10` |
| **LED RGB (Cátodo Comum)** | Cátodo mais longo (`GND`) | Cabo M-M | Furo `a37` (Bloco Superior) | Linha Azul `-GND` do barramento central | Retorno de corrente comum unificado | `RF020`, `RNF02`, `RNF10` |
| **Display LCD 16x2 I²C** | `VCC` e `GND` | Cabos M-F | Pinos da mochila `PCF8574T` | `+5V` (Coluna 16) e `-GND` (Coluna 18) | Alimentado em 5 V para iluminação nítida do visor | `RF001`, `RNF03` |
| **Display LCD 16x2 I²C** | `SDA` (Linha de dados) | Cabo M-F + `LS1` | Pino da mochila → Conversor `LS1` | **`GPIO 21`** (Furo `g14` do Bloco Superior) | Comunicação I²C serial com conversor `LS1` (3,3 V ↔ 5 V - `RNF21`) | `RF001`, `RF014`, `RNF03`, `RNF21` |
| **Display LCD 16x2 I²C** | `SCL` (Linha de clock) | Cabo M-F + `LS1` | Pino da mochila → Conversor `LS1` | **`GPIO 22`** (Furo `g17` do Bloco Superior) | Sincronismo I²C com conversor `LS1` (3,3 V ↔ 5 V - `RNF21`) | `RF001`, `RF014`, `RNF03`, `RNF21` |
| **Módulo MicroSD SPI** | `3V3`, `CS`, `MOSI`, `CLK`, `MISO`, `GND` | Cabos M-F | Conector de 6 pinos do módulo | `3V3` (`c19`), **`P5` (`g10`)**, **`P23` (`g18`)**, **`P18` (`g11`)**, **`P19` (`g12`)**, `GND` (`g13`) | Interface SPI em 3,3 V operando a 4 MHz no barramento VSPI | `RF002`, `RF024`, `RN17`, `RNF19` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; O Quadro 37 formaliza a política de roteamento e códigos de cores adotada na montagem física para assegurar organização visual e segurança operacional.

<div align="center">
<sup>Quadro 37 - Padrão de organização e roteamento de cabos por conector e código de cores</sup>
</div>

| Categoria de cabo | Quantidade | Destinação física na montagem | Padrão de cor adotado e justificativa de engenharia |
| :--- | :---: | :--- | :--- |
| **Cabos Macho-Fêmea (M-F)** | **13** | Conexão exclusiva aos módulos externos com pinos machos (4 no LCD I²C, 6 no MicroSD SPI e 3 no sensor `AC_Voltage_LM358_V3`). | Entram exclusivamente pelas laterais da protoboard, evitando obstrução visual dos pinos do microcontrolador e dos componentes centrais. |
| **Fios Rígidos Curtos em U** | **6** | Pontes de interligação de barramentos e ligação do botão tátil (`Coluna 30↔31`, `e28/a28`, `e26/d26`). | Rentes ao corpo plástico da protoboard, eliminando alças soltas sujeitas a desconexões acidentais por vibração ou manuseio. |
| **Cabos Macho-Macho Flexíveis (M-M)** | **12** | Transporte de sinais condicionados dos divisores resistivos e malhas analógicas até as entradas do ESP32. | **Vermelho:** linha de `+5 V` \| **Laranja / Amarelo:** linha de `+3,3 V` e sinais analógicos com *bias* de `1,65 V` \| **Azul / Preto:** linhas de aterramento comum (`-GND`) \| **Verde / Branco / Cinza:** pulsos digitais de água e barramento I²C. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; Para facilitar o acesso à documentação de engenharia e permitir a inspeção do nó físico em qualquer ambiente com navegador web, foi confeccionado o esquema elétrico vetorial e o mapa interativo furo a furo em escala real (1:1), conforme apresentados na Imagem 14 e Imagem 15.

<div align="center">

**Imagem 14 - Esquema elétrico esquemático completo da Prova de Conceito do nó físico IoT**

<img src="../assets/esquema_eletrico_poc_sprint2.svg" alt="Esquema elétrico da PoC física detalhando o microcontrolador ESP32-WROOM-32U, malha SCT-013, LM358, YF-S201, LCD I2C, LED RGB, MicroSD, botão com debounce RC e LED de conectividade no GPIO 26" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 15 - Interface do Mapa Interativo em Escala Real (1:1) com filtros por subsistema e mapeamento furo a furo**

<img src="../assets/mapa_interativo_protoboard_preview.png" alt="Interface visual do mapa interativo da protoboard mostrando os filtros por subsistema, destaque dos barramentos contínuos e coordenadas dos pinos" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br>

**[Clique aqui para abrir o Mapa Interativo da Protoboard (`document/outros/protoboard_mapa_interativo.html`)](./outros/protoboard_mapa_interativo.html)**

</div>

&ensp;&ensp;&ensp; O arquivo [`document/outros/protoboard_mapa_interativo.html`](./outros/protoboard_mapa_interativo.html) é um artefato estático e independente, dispensando dependências externas ou servidores dedicados. Pode ser executado com dois cliques a partir do gerenciador de arquivos em qualquer sistema operacional, pelo comando `xdg-open document/outros/protoboard_mapa_interativo.html` no terminal Linux ou via extensão *Live Server* no VS Code.

#### Registro fotográfico da montagem e comprovação experimental em bancada

&ensp;&ensp;&ensp; As Imagens 16 a 20 registram a montagem do protótipo físico na bancada de engenharia, comprovando a integração física entre o microcontrolador, os sensores de campo e as interfaces de saída.

<div align="center">

**Imagem 16 - Vista geral da montagem física na protoboard energizada com o microcontrolador `ESP32-WROOM-32U`**

<img src="../assets/prototipo_fisico_vista_geral.png" alt="Vista geral da bancada física com o ESP32 montado na protoboard, fiação organizada e sensores integrados" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 17 - Detalhe da malha física de condicionamento de corrente elétrica (`SCT-013`, divisor `1,65 V`, capacitor de `10 µF` e jack P2)**

<img src="../assets/prototipo_fisico_malha_sensores.png" alt="Close-up da malha de condicionamento de corrente com resistores de 10k, capacitor de 10uF e conexões do jack P2" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 18 - Módulo sensor de tensão AC isolado `AC_Voltage_LM358_V3` (`ZMPT101B` + `LM358`) conectado ao pino `GPIO 35`**

<img src="../assets/sensor_tensao_ac_lm358_v3.png" alt="Módulo sensor de tensão AC LM358 com transformador ZMPT101B e pinos de conexão" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 19 - Montagem do sensor de vazão de água `YF-S201` com divisor resistivo atenuador de 5 V para 3,3 V (`GPIO 25`)**

<img src="../assets/passo4_sensor_agua_geral.png" alt="Fotografia do sensor de fluxo de água YF-S201 e divisor resistivo conectado à protoboard" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 20 - Interface local de diagnóstico: botão tátil (`GPIO 32`), LED RGB difuso e display LCD 16x2 I²C**

<img src="../assets/passo7_lcd_visao_geral.png" alt="Fotografia da interface de operação com display LCD 16x2, LED RGB e botão de seleção de modos" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

&ensp;&ensp;&ensp; Para uma auditoria detalhada passo a passo de cada etapa construtiva, o documento auxiliar [`document/outros/esquema_pinagem_protoboard.md`](./outros/esquema_pinagem_protoboard.md) consolida 18 fotografias em alta resolução cobrindo desde a inserção inicial do microcontrolador até a finalização do barramento I²C.

#### Interface de usuário local, navegação estática e sinalização visual

&ensp;&ensp;&ensp; Atendendo às necessidades de operação em campo da equipe de facilities da JLL (`RNF01`, `RNF03`), a interface do protótipo foi programada para garantir leitura clara, estável e sob controle do operador. Ao contrário de displays com rotação automática por temporizador, que podem trocar de tela durante a anotação de um dado, **a navegação entre modos no LCD é 100% estática**: a tela só muda quando o operador pressiona fisicamente a chave tátil no `GPIO 32`.

&ensp;&ensp;&ensp; Durante a energização do sistema, o firmware executa uma sequência guiada de auto-diagnóstico em cinco passos, aguardando um clique no botão para avançar entre cada etapa:
1. `Ola, Tecnico!` / `Click P32 p/Prox` (LED verde): tela de boas-vindas; aguarda o técnico pressionar o botão para iniciar os testes.
2. `1.Cartao SD: OK!` / `FAT32 Pronto! >` (LED verde): testa a comunicação SPI; sem cartão, exibe `1.SD: NAO DETECT` / `RAM Ativa (P32>)` (LED vermelho).
3. `2.Agua YF-S201` / `Pino 25: OK!  >` (LED amarelo): confirma a entrada de pulsos no `GPIO 25`.
4. `3.SCT+LM358: OK!` / `34:1.6V  35:1.6V` (LED verde): afere os níveis de tensão contínua nos pinos analógicos `GPIO 34` (`SCT-013`) e `GPIO 35` (`LM358_V3`), confirmando a polarização de `1,65 V` antes de liberar a medição; fora da faixa, exibe `3.ERRO ENERGIA!` (LED vermelho).
5. `4.WiFi Validado!` / `OK! -55dBm P32>` (LED azul): conecta à rede configurada e mostra o RSSI; sem rede, exibe `4.WiFi: SEM REDE` / `Modo offline P32` (LED vermelho) e o nó segue operando.

&ensp;&ensp;&ensp; Após a inicialização, o display passa a operar nos quatro modos descritos no Quadro 38, atualizando os valores a cada ciclo de leitura (cerca de 1 s) e imediatamente após cada toque no botão, com o layout fixo.

<div align="center">
<sup>Quadro 38 - Telas estáticas do display LCD 16x2 e estados de sinalização do LED RGB</sup>
</div>

| Modo de exibição no LCD | Linha 0 do LCD 16x2 | Linha 1 do LCD 16x2 | Significado das métricas apresentadas | Estado e cor do LED RGB |
| :---: | :--- | :--- | :--- | :--- |
| **Modo 0: Conectividade** (`MODE_WIFI`) | `WiFi:Estv -55dBm` *(ou `Inst`, `Crit`; `WiFi Desconect.` sem rede)* | `MQTT:OK Pub:  4s` *(ou `MQTT:OFF S/Pub`, `MQTT:OFF SemRede`)* | Classificação e potência do sinal (`RN24`), estado da sessão MQTT e segundos desde a última publicação (Sprint 3) | A tela não altera o LED RGB, que segue a severidade de água e energia; o estado da rede aparece no LED do `GPIO 26` (Sprint 3, Seção 3.4.3) |
| **Modo 1: Monitoramento de Água** (`MODE_WATER`) | `Agua:NORMAL` *(ou `PARADO`, `LENTO`, `LIMITE_EXC`; `ERRO AGUA (P25)!` com ruído)* | `V: 6.4L/m C:1.2L` | Vazão instantânea (V, em L/min) e volume acumulado (C, em litros) | **Verde:** vazão normal (3 a 18 L/min) ou água parada com carga elétrica acima de 5 W<br>**Amarelo:** vazão lenta (`LENTO`)<br>**Laranja:** vazão acima de 18 L/min (`LIMITE_EXCEDIDO`)<br>**Vermelho fixo:** repouso, sem vazão e sem carga<br>**Roxo:** falha de sensor ou botão preso |
| **Modo 2: Monitoramento de Energia** (`MODE_ENERGY`) | `E:NORM C: 0.85Wh` *(ou `PARA`, `SOBR`)* | `220V 1.45A  319W` | Estado de energia, consumo acumulado (Wh), tensão eficaz (V<sub>RMS</sub>), corrente eficaz (I<sub>RMS</sub>) e potência (P = V × I, exibida em W com fator de potência unitário) | A sobrecarga não muda a cor (ver `CT25`); carga acima de 5 W deixa o LED verde quando a água está parada; falha no `GPIO 34` ou no `GPIO 35` deixa o LED roxo |
| **Modo 3: Diagnóstico MicroSD** (`MODE_SD`) | `SD:OK Gravando1s` *(ou `SD:ERRO SemCabo!`)* | `Reg:#142  12.3KB` *(ou `RAM:#015 P5..P23`)* | Estado da gravação SPI, número de registros e tamanho do arquivo, ou contador de leituras não gravadas | A tela não altera o LED RGB |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Persistência de dados offline e estrutura do arquivo CSV local

&ensp;&ensp;&ensp; Em conformidade com o `RF002`, `RF024`, `RN17` e `RN26`, o nó IoT realiza a persistência autônoma das medições em um arquivo texto estruturado em formato CSV denominado `/dados_sensores.csv`, armazenado no cartão MicroSD. O registro ocorre a uma taxa determinística de 1 linha por segundo (`RNF09`). O Quadro 39 especifica o dicionário de dados do arquivo CSV gerado na bancada.

<div align="center">
<sup>Quadro 39 - Dicionário de dados do arquivo de persistência local <code>/dados_sensores.csv</code></sup>
</div>

| Nome do campo | Tipo de dado | Unidade / Formato | Exemplo de valor | Descrição e regra de negócio associada |
| :--- | :--- | :--- | :--- | :--- |
| `amostra` | Inteiro | Contagem | `142` | Número sequencial da linha, a partir de 1 em cada ensaio de bancada (`RN26`) |
| `device_id` | Alfanumérico | Texto | `ESP32-T26-G05` | Identificador único e estável do nó (`RN01`) |
| `origem` | Alfanumérico | Texto | `bancada_fisica` | Distinção obrigatória entre dados de teste e dados de produção (`RN22`) |
| `uptime_s` | Inteiro | Segundos | `142` | Tempo desde a inicialização, referência relativa monotônica (`RN02`); a data e a hora UTC acompanham as mensagens MQTT desde a Sprint 3 |
| `vazao_l_min` | Ponto flutuante | Litros por minuto | `6.40` | Vazão instantânea calculada a partir dos pulsos do `YF-S201` (`RN03`) |
| `volume_acumulado_l` | Ponto flutuante | Litros | `1.250` | Volume total acumulado no nó |
| `estado_agua` | Alfanumérico | Categórico | `NORMAL` | `PARADO`, `LENTO`, `NORMAL` ou `LIMITE_EXCEDIDO` (`RN08`) |
| `offset_sct_v` | Ponto flutuante | Volts | `1.648` | Polarização DC medida no `GPIO 34`, usada no diagnóstico da malha de 1,65 V (`RN10`) |
| `corrente_rms_a` | Ponto flutuante | Ampères RMS | `1.450` | Corrente eficaz do `SCT-013`; campo vazio quando a medição de energia é inválida (`RN12`) |
| `tensao_ac_v` | Ponto flutuante | Volts RMS | `220.0` | Tensão eficaz do `LM358_V3`; sem rede AC aplicada ao sensor, registra a tensão nominal de referência de 220 V (Quadro 44) |
| `potencia_ativa_w` | Ponto flutuante | Watts | `319.0` | Produto V<sub>RMS</sub> × I<sub>RMS</sub>, igual à potência ativa com fator de potência unitário; campo vazio quando a medição é inválida (`RN12`); na mensagem MQTT, a mesma grandeza é publicada como `potencia_aparente`, em VA |
| `consumo_acumulado_wh` | Ponto flutuante | Watt-hora | `0.8500` | Consumo elétrico acumulado no nó |
| `estado_energia` | Alfanumérico | Categórico | `NORMAL` | `PARADO`, `NORMAL`, `ALERTA_SOBRECARGA` ou `ERRO_SENSOR` (`RN09`) |
| `wifi_status` | Alfanumérico | Categórico | `Estavel` | `Estavel`, `Instavel`, `Critico` ou `Desconectado` (`RN24`) |
| `wifi_rssi_dbm` | Inteiro | dBm | `-55` | Potência do sinal Wi-Fi; `0` quando não há conexão |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; Em estrita conformidade com a regra **`RN12` (dado ausente nunca vira zero)**, caso um dos sensores seja desconectado ou apresente falha de polarização, a respectiva coluna é gravada no CSV com campo vazio (exemplo: `30,ESP32-T26-G05,bancada_fisica,30,0.00,0.000,PARADO,0.152,,220.0,,0.0000,ERRO_SENSOR,Estavel,-55`, com corrente e potência vazias), impedindo que uma falha elétrica de leitura seja erroneamente interpretada pela plataforma de gestão como ausência de consumo.

#### Encapsulamento, modularidade e boas práticas no código do firmware físico (`RNF13`)

&ensp;&ensp;&ensp; Em conformidade com o **`RNF13` (modularidade e documentação de código)**, o **`RF030` (cadência de amostragem configurável)** e as diretrizes de manutenibilidade da norma ISO/IEC 25010<sup>[21](#ref21)</sup>, o firmware físico ([`teste_agua_lcd_rgb.ino`](../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino)) adota arquitetura modular estruturada em procedimentos de responsabilidade única e tipos bem definidos (`EnergyWindowMeasurement`, `PIN_SCT_CURRENT`, `PIN_ZMPT_VOLTAGE`, `PIN_YFS201_PULSE`, `PIN_BTN_MODE`), com 100% das rotinas públicas comentadas e encapsuladas:

- **Parametrização temporal e taxas de amostragem:** a duração da janela de aquisição analógica (`SAMPLE_WINDOW_US = 1.000.000 µs`) e o período entre amostras (`SAMPLE_PERIOD_US = 1.000 µs`, isto é, 1.000 amostras/s) são constantes nomeadas no cabeçalho do código-fonte, e a gravação no cartão e a atualização do LCD acontecem uma vez por ciclo de cerca de 1 s. Alterá-los exige nova gravação do firmware; na Sprint 3, o intervalo de publicação MQTT passou a ser alterável em operação (`RF030`, Seção 3.4.3).
- **`captureEnergyWindow()`:** executa a amostragem síncrona a 1.000 Hz nos pinos `GPIO 34` (`SCT-013`) e `GPIO 35` (`LM358_V3`), aplicando o algoritmo numérico de Welford em passagem única para extrair o *offset* DC médio (x̄) e a tensão eficaz alternada (V<sub>RMS</sub>), inspecionando a flag de interrupção `modeChangedFlag` a cada milissegundo para garantir resposta imediata ao acionamento do botão no `GPIO 32`.
- **`diagnoseEnergyHardware()` e `evaluateMainsVoltage()`:** auditam a cada janela a integridade elétrica da malha de polarização de `1,65 V` (faixa aceita de `1.200 mV a 2.100 mV`), a saturação do sinal e a contagem mínima de amostras (`MIN_SAMPLES_PER_WINDOW = 100`), prevenindo que falhas de cabo ou ruídos transientes gerem falsos positivos (`RN10`, `RNF06`).
- **Supervisão de conectividade e tolerância a ausência de rede (`RN11`):** a rotina `validateAndMeasureWifi()` avalia continuamente a integridade do rádio IEEE 802.11 e o nível de potência RSSI em dBm; caso o sinal permaneça ausente ou abaixo do limiar crítico (-85 dBm), o sistema registra o evento, marca o canal como sem comunicação e exibe `WiFi Desconect.` na tela Wi-Fi do LCD sem interromper as medições de bancada (`RN11`, `RN24`).
- **`classifyEnergyStatus()` e `updateWaterAndStatusLed()`:** mapeiam os limiares padronizados das regras `RN08` e `RN09`, convertendo grandezas físicas brutas em severidades determinísticas refletidas no LED RGB difuso via modulação PWM.
- **`initSdCard()` e `appendSensorRowToCsv()`:** gerenciam o buffer local em cartão MicroSD (`/dados_sensores.csv`), preservando campos vazios (lacunas, nunca zero, `RN12`) quando um canal está indisponível e contando em RAM (`ramBufferedRows`), sem armazená-las, as leituras não gravadas caso o dispositivo SPI falhe (`RNF06`).
- **`runBootDiagnosticsSequence()` e `renderCurrentLcdScreen()`:** controlam o checklist guiado de inicialização em cinco passos e a renderização estática das 4 telas de diagnóstico no display LCD 16x2 acionadas sob demanda pelo botão tátil do `GPIO 32`.

#### Tolerância a falhas elétricas, resiliência a desconexões e diagnóstico inteligente (`RNF06`)

&ensp;&ensp;&ensp; Como um nó de monitoramento predial deve operar de forma contínua em quadros elétricos e salas técnicas sem supervisão humana diária, o firmware incorpora rotinas ativas de auto-diagnóstico elétrico que inspecionam as entradas a cada janela de amostragem. O Quadro 40 consolida as condições elétricas anômalas tratadas pelo protótipo, as respostas geradas e os requisitos atendidos.

<div align="center">
<sup>Quadro 40 - Matriz de tolerância a falhas elétricas, diagnóstico no LCD e comportamento seguro</sup>
</div>

| Subsistema inspecionado | Condição elétrica anômala | Detecção por software no ESP32 | Mensagem imediata no LCD 16x2 | Comportamento seguro adotado pelo nó IoT | Requisitos validados |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Canal de Corrente SCT-013 (`GPIO 34`)** | Fio de sinal solto ou em curto com o terra | Nível médio DC &lt; 300 mV na janela Welford | `ERRO P34:SOLTO/0` / `Checar SCT e 10k` | O firmware classifica a medição como inválida (`RN10`), não gera falsos alarmes de sobrecarga, grava lacuna vazia no CSV (`RN12`) e mantém a medição de água ativa. | `RF001`, `RF003`, `RN10`, `RN12`, `RNF06` |
| **Canal de Corrente SCT-013 (`GPIO 34`)** | Curto-circuito acidental com a linha de `3,3 V` | Nível médio DC &gt; 3.000 mV na janela Welford | `ERRO P34:CURTO3V` / `Checar GND do R5` | Bloqueia o cálculo numérico de RMS, evita valores extrapolados espúrios e alerta o operador no visor local sobre a falha no divisor resistivo. | `RF001`, `RF003`, `RN10`, `RNF06`, `RNF21` |
| **Canal de Tensão AC LM358_V3 (`GPIO 35`)** | Falha de aterramento ou curto na saída do amp-op | Nível médio DC &gt; 3.050 mV na janela Welford | `ERRO P35:CURTO3V` / `Checar LM358 OUT` | Desconsidera a leitura de tensão, congela a integração de potência e emite aviso de inspeção no conector do sensor `LM358_V3`. | `RF001`, `RF003`, `RN10`, `RNF06` |
| **Canal de Vazão YF-S201 (`GPIO 25`)** | Ruído eletromagnético por condutor sem terra comum | Frequência de interrupção &gt; 600 pulsos/s (&gt; 80 L/min) | `ERRO AGUA (P25)!` / `Ruido/Fio Solto!` | O filtro digital descarta pulsos espúrios que superem a capacidade mecânica do sensor (30 L/min), evitando disparos falsos de vazamento crítico. | `RF001`, `RN08`, `RN10`, `RNF06` |
| **Botão de Seleção (`GPIO 32`)** | Chave tátil travada fisicamente em nível baixo | Nível lógico `LOW` ininterrupto por mais de 5 segundos | `ALERTA P32:CURTO` / `Botao Preso GND!` | O sistema desativa temporariamente a interrupção por hardware do botão, impedindo travamento de execução ou ciclagem infinita de telas. | `RF014`, `RNF03`, `RNF06` |
| **Barramento I²C do LCD (`GPIOs 21/22`)** | Desconexão momentânea de cabo SDA ou SCL | Retorno `Wire.endTransmission() != 0` no laço | Recuperação automática transparente | O microcontrolador não congela suas rotinas de amostragem; ao restabelecer o contato do cabo, o driver I²C executa `lcd.init()` e retoma o visor. | `RNF03`, `RNF06` |
| **Subsistema MicroSD SPI (`GPIOs 5, 18, 19, 23`)** | Cartão removido ou módulo desenergizado | Retorno falso na chamada de montagem ou escrita | `SD:NAO DETECTADO` / `RAM Buffer:#0015` | O sistema passa a contar em RAM as leituras não gravadas (sem armazená-las) e tenta remontar o barramento SPI a cada 10 s. | `RF024`, `RN17`, `RNF05`, `RNF06`, `RNF19` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Casos de teste do protótipo físico (offline)

&ensp;&ensp;&ensp; Dando continuidade formal à numeração dos casos de teste iniciada na Seção 3.4.1 (`CT01` a `CT19`), foram especificados **dez casos de teste físicos (`CT20` a `CT29`)** para o protótipo montado na bancada de engenharia, dos quais `CT20` a `CT24`, `CT28` e `CT29` têm evidência registrada (Quadros 45 e 48) e `CT25` a `CT27` ficam previstos para as próximas sprints. Os testes cobrem regimes normais de operação hídrica e elétrica, simulações controladas de anomalias prediais (vazamento hídrico contínuo e sobrecarga de disjuntor) e injeção de falhas elétricas para validação da robustez do nó. Complementarmente, foram especificados **cinco casos de teste de execução simples (`CT30` a `CT34`)**, que dispensam cargas elétricas ou fluxo hídrico e exigem apenas o protótipo, o Monitor Serial e um computador com leitor de cartão; para esses, a coluna de resultado descreve o comportamento esperado conforme o firmware, e a execução desses cinco casos fica prevista para as próximas sprints. O Quadro 41 apresenta as pré-condições, procedimentos, resultados observados e requisitos validados.

<div align="center">
<sup>Quadro 41 - Casos de teste do protótipo físico na protoboard (Sprint 2)</sup>
</div>

| CT# | Descrição do teste | Pré-condição | Procedimento executado no hardware físico | Pós-condição / Resultado observado | Requisitos comprovados |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **CT20** | **Auto-diagnóstico de boot e aferição de conectividade Wi-Fi (RSSI)** | Protótipo montado conforme Quadro 36, alimentado via USB sem curtos (`RNF24`); SSID e senha da rede do laboratório configurados no firmware. | 1. Ligar a alimentação do microcontrolador.<br>2. Observar cada tela do checklist de inicialização (a sequência é estática e não avança por temporizador).<br>3. Pressionar o botão no `GPIO 32` para avançar entre as 5 telas de diagnóstico até a Tela 0.<br>4. Na Tela 0, aproximar e afastar o protótipo do ponto de acesso. | **Aprovado** (evidência: vídeo do teste integrado, Quadro 45, registrada em 05/11/2026).<br>**LCD 16x2 e LED RGB:** `Ola, Tecnico!` (Verde) → `1.Cartao SD: OK!` (Verde) → `2.Agua YF-S201` / `Pino 25: OK!` (Amarelo) → `3.SCT+LM358: OK!` / `34:1.6V  35:1.6V` (Verde) → `4.WiFi Validado!` / `OK! -XXdBm` (Azul).<br>**Tela 0:** `WiFi Conectado` com a classificação do RSSI atualizada conforme a distância (`Estavel` ≥ -67 dBm, `Instavel` de -68 a -85 dBm, `Critico` &lt; -85 dBm).<br>**Serial:** registra as 5 etapas `[SETUP n/5]` sem reinicializações. | `RF004`, `RNF03`, `RNF21`, `RNF22`, `RNF24` |
| **CT21** | **Detecção de fluxo lento contínuo / suspeita de vazamento (`LENTO`)** | Protótipo ativo; botão pressionado até a Tela 1 (Água) do LCD; sensor `YF-S201` instalado no cano de PVC do Grupo 01 com a seta no sentido do fluxo; turbina em repouso. | 1. Com o sensor `YF-S201` em repouso, verificar vazão zero por 5 s.<br>2. Aplicar fluxo lento e contínuo de ar/água na faixa de `0,2 a 2,9 L/min`. | **Aprovado** (evidência: vídeo do teste integrado, Quadro 45, registrada em 05/11/2026).<br>**Em repouso:** LCD exibe `Agua:PARADO` e `V: 0.0L/m`; LED em Vermelho (repouso sem carga elétrica) ou Verde (com carga elétrica ativa acima de 5 W).<br>**Com fluxo lento:** pulsos no `GPIO 25` registram vazão entre `0,2` e `2,9 L/min`; o LCD altera para `Agua:LENTO` e o **LED RGB acende em Amarelo** em menos de 1 segundo, sinalizando suspeita de vazamento. | `RF001`, `RF014`, `RF020`, `RN03`, `RN08`, `RNF10` |
| **CT22** | **Operação do sensor de água em regime de consumo normal (`NORMAL`)** | Protótipo na Tela 1 (Água) do LCD. | 1. Submeter o sensor `YF-S201` a fluxo contínuo moderado (`3,0 a 18,0 L/min`) por 10 segundos.<br>2. Observar a integração de volume acumulado. | **Aprovado** (evidência: vídeo do teste integrado, Quadro 45, registrada em 05/11/2026).<br>**LCD 16x2:** exibe `Agua:NORMAL` e, na segunda linha, a vazão instantânea e o volume acumulado (ex.: `V: 6.4L/m C:1.2L`), com o volume incrementando monotonicamente.<br>**LED RGB:** permanece em Verde contínuo.<br>**Serial/CSV:** registra as grandezas com marcação temporal a cada 1 s. | `RF001`, `RF014`, `RF016`, `RN03`, `RN08` |
| **CT23** | **Extrapolação crítica de vazão hídrica (`LIMITE_EXCEDIDO`)** | Protótipo na Tela 1 (Água) do LCD. | 1. Aplicar fluxo forçado superior a `18,0 L/min` (&gt; 135 pulsos/s) simulando rompimento de tubulação ou válvula travada aberta.<br>2. Medir com multímetro a tensão de nível alto no `GPIO 25`. | **Aprovado** (evidência: vídeo do teste integrado, Quadro 45, registrada em 05/11/2026).<br>**LCD 16x2:** altera a primeira linha para `Agua:LIMITE_EXC` exibindo a vazão extrema (ex.: `V:21.2L/m`).<br>**LED RGB:** comuta imediatamente para **Laranja-avermelhado fixo** (alerta crítico de água).<br>**CSV:** grava `estado_agua = LIMITE_EXCEDIDO`.<br>**Elétrica:** nível alto do pulso no `GPIO 25` limitado a no máximo 3,3 V pelo divisor resistivo (`RNF21`). | `RF001`, `RF020`, `RN08`, `RNF02`, `RNF10`, `RNF21` |
| **CT24** | **Fusão sensorial de energia em repouso e consumo ativo (`SCT-013` + `LM358_V3`)** | Botão pressionado até a Tela 2 (Energia) do LCD; malha de polarização ativa; garra do `SCT-013` abraçando somente o condutor Fase da extensão segregada (Grupo 04). | 1. Com a garra do `SCT-013` fechada sem corrente (0 A), observar por 5 s.<br>2. Injetar carga alternada real (ferro de solda de bancada e, em seguida, fonte de notebook). | **Aprovado** (evidência: vídeo do teste integrado, Quadro 45, registrada em 05/11/2026).<br>**Sem carga:** LCD exibe `E:PARA C: 0.00Wh` e `220V 0.00A    0W`; *offset* do `GPIO 34` apurado em `~1,65 V` no Serial.<br>**Com carga:** o status passa a `E:NORM` e o LCD exibe lado a lado a tensão lida pelo `LM358_V3`, a corrente apurada pelo `SCT-013` e a potência resultante calculada (P = V × I), com o consumo acumulado em Wh incrementando a cada segundo. | `RF001`, `RF014`, `RF016`, `RN03`, `RN09` |
| **CT25** | **Alerta elétrico de sobrecarga de circuito predial (`ALERTA_SOBRECARGA` > 16 A)** | Protótipo na Tela 2 (Energia) do LCD. | 1. Submeter o canal do `SCT-013` a sinal equivalente a corrente &gt; 16,0 A (superando 80% de um disjuntor de 20 A segundo a norma ABNT NBR 5410<sup>[50](#ref50)</sup>), passando o condutor Fase em múltiplas espiras pela janela do sensor (a leitura é multiplicada pelo número de espiras) ou aplicando limiar reduzido em escala de laboratório, por segurança da bancada. | **Previsto.** Resultado esperado conforme o firmware; o ensaio com evidência é previsto para as próximas sprints.<br>**LCD 16x2:** exibe na primeira linha `E:SOBR` e na segunda linha a tensão, a corrente e a potência elevadas.<br>**LED RGB:** não é alterado pelo subsistema elétrico; segue a sinalização do estado hídrico.<br>**CSV:** registra `estado_energia = ALERTA_SOBRECARGA`. | `RF001`, `RF020`, `RN09`, `RNF10`, `RNF24` |
| **CT26** | **Tolerância à desconexão física de sensor analógico (`RN10` e `RN12`)** | Protótipo operando normalmente na Tela 2 (Energia), com cartão MicroSD gravando. | 1. Desconectar temporariamente o jumper de sinal do pino `GPIO 34` (`SCT-013`), simulando rompimento de cabo.<br>2. Observar a reação do LCD, do LED e a gravação do CSV.<br>3. Reconectar o cabo. | **Previsto.** Resultado esperado conforme o firmware; o ensaio com evidência é previsto para as próximas sprints.<br>**Com cabo solto:** o nível DC foge da janela válida de polarização (`1.200 a 2.100 mV`); o LCD exibe o diagnóstico da falha (ex.: `ERRO P34:SOLTO/0` / `Checar SCT e 10k`) e o **LED RGB acende em Roxo** (falha física). O CSV grava `INVALIDA` nas colunas de corrente e potência e `estado_energia = ERRO_SENSOR`, **sem travar o nó e sem converter a falha em zero falso** (`RN12`).<br>**Ao reconectar:** o sistema retoma as leituras válidas em cerca de 1 segundo. | `RF001`, `RF003`, `RF023`, `RN10`, `RN12`, `RNF06` |
| **CT27** | **Alternância estática de telas no LCD via botão tátil no `GPIO 32`** | Protótipo operando na Tela 0 (Wi-Fi). | 1. Aguardar 15 s sem tocar em nenhum controle.<br>2. Pressionar o botão tátil quatro vezes com intervalos irregulares.<br>3. Pressionar o botão no meio da janela de amostragem de 1 s. | **Previsto.** Resultado esperado conforme o firmware; o ensaio com evidência é previsto para as próximas sprints.<br>**Estabilidade:** a Tela 0 permanece estática durante os 15 s, sem trocas involuntárias por temporizador.<br>**LCD 16x2:** comuta instantaneamente, sem aguardar o fim do segundo, entre **Modo 0 (Wi-Fi) → Modo 1 (Água) → Modo 2 (Energia) → Modo 3 (SD) → Modo 0**, sem pular telas (*debounce* de 260 ms).<br>**Serial:** `[BOTAO GPIO 32] Modo alterado manualmente para Tela N` a cada toque. | `RF014`, `RNF01`, `RNF03` |
| **CT28** | **Persistência autônoma no buffer local em Cartão MicroSD a 1 Hz** | Módulo MicroSD conectado via SPI; LCD no Modo 3. | 1. Deixar o protótipo operando em bancada por 60 segundos gravando no arquivo `/dados_sensores.csv`.<br>2. Conferir o incremento de registros no visor e via porta serial. | **LCD 16x2:** exibe `SD: GRAVANDO OK` e incrementa o contador monotônico até `#0060 reg`.<br>**Monitor Serial:** confirma a escrita de 1 linha por segundo formatada conforme o Quadro 39.<br>**Integridade:** arquivo verificado com 60 linhas e sem corrupção. | `RF002`, `RF009`, `RF024`, `RN17`, `RN26`, `RNF05`, `RNF19` |
| **CT29** | **Resiliência à ausência ou ejeção do Cartão MicroSD (`RNF06`)** | Protótipo ativo gravando no cartão MicroSD. | 1. Ejetar fisicamente o cartão MicroSD do módulo SPI.<br>2. Observar o sistema por 10 segundos.<br>3. Reinserir o cartão no módulo. | **Com cartão ejetado:** o ESP32 **não trava nem reinicia**; o LCD exibe `SD:NAO DETECTADO` e ativa o contador de buffer em RAM (`RAM Buffer: #10`). As leituras de água e energia continuam normais.<br>**Ao reinserir:** o driver remonta o cartão e retoma a gravação; as leituras ocorridas sem o cartão não são recuperadas (resultado observado no Quadro 48). | `RF024`, `RN17`, `RNF05`, `RNF06` |
| **CT30** | **Detecção de botão preso no `GPIO 32` (curto com GND)** | Protótipo em operação normal em qualquer tela do LCD. | 1. Manter o botão tátil pressionado continuamente por 6 segundos.<br>2. Observar o LCD e o LED RGB.<br>3. Soltar o botão. | **Após 5 s pressionado:** o LCD exibe `ALERTA P32:CURTO` / `Botao Preso GND!` e o **LED RGB acende em Roxo/Magenta** (falha física).<br>**Ao soltar:** o alerta é removido e o LCD volta a exibir a tela de monitoramento no ciclo seguinte; as leituras e a gravação no CSV não são interrompidas. | `RF039`, `RN23`, `RNF03`, `RNF06` |
| **CT31** | **Desconexão e recuperação do display LCD no barramento I²C** | Protótipo em operação normal com o Monitor Serial aberto (`115200 baud`). | 1. Remover o jumper de dados `SDA` (`GPIO 21`) do LCD.<br>2. Aguardar 5 segundos observando o Monitor Serial.<br>3. Recolocar o jumper. | **Com o jumper solto:** o Serial imprime a cada segundo `[ERRO I2C LCD] Falha no GPIO 21 (SDA) / GPIO 22 (SCL)!`; o ESP32 **não trava nem reinicia** e o LED RGB e a telemetria seguem atualizando.<br>**Ao recolocar:** o Serial imprime `[RECUPERACAO I2C LCD] Display LCD reconectado e reinicializado com sucesso!` e o LCD volta a exibir a tela atual. | `RF039`, `RNF03`, `RNF06` |
| **CT32** | **Cabeçalho e identificação das linhas no arquivo CSV** | `CT28` executado (arquivo `/dados_sensores.csv` com ao menos 60 linhas); computador com leitor de cartão MicroSD. | 1. Desligar o protótipo e retirar o cartão.<br>2. Abrir `/dados_sensores.csv` no computador (editor de texto ou planilha).<br>3. Conferir a primeira linha e as colunas `amostra`, `device_id`, `origem` e `uptime_s`. | **Cabeçalho:** primeira linha com as 15 colunas na ordem `amostra,device_id,origem,uptime_s,...,wifi_status,wifi_rssi_dbm`.<br>**Linhas de dados:** `device_id` igual a `ESP32-T26-G05` e `origem` preenchida em todas as linhas (`bancada_fisica`, conforme a RN22); `amostra` começa em 1 e cresce de 1 em 1, sem saltos nem repetições; `uptime_s` cresce monotonicamente. | `RF002`, `RF040`, `RN02`, `RN22`, `RNF27` |
| **CT33** | **Perda e retorno da rede Wi-Fi durante a operação** | Firmware configurado com o SSID e a senha de um roteador/hotspot de celular próximo; protótipo na Tela 0 (Wi-Fi) exibindo `WiFi Conectado`. | 1. Desligar o roteador/hotspot.<br>2. Aguardar 10 segundos observando o LCD e o Serial.<br>3. Religar o roteador/hotspot e aguardar até 30 segundos. | **Sem rede:** o LCD exibe `WiFi Desconect.` / `Configurar SSID!` e o CSV passa a gravar `wifi_status = Desconectado`; leituras de água e energia e a gravação no SD continuam normalmente (operação offline).<br>**Ao religar:** o ESP32 reconecta automaticamente e o LCD volta a exibir `WiFi Conectado` com a classificação e o RSSI em dBm. | `RF004`, `RF041`, `RN24`, `RNF06` |
| **CT34** | **Preservação dos totais acumulados ao navegar entre telas** | `CT22` e `CT24` executados (volume de água e consumo de energia acumulados maiores que zero); protótipo na Tela 1 (Água). | 1. Anotar o volume acumulado (`C:`) da Tela 1.<br>2. Pressionar o botão até a Tela 2 (Energia) e anotar o consumo em Wh.<br>3. Percorrer as 4 telas duas vezes sem fluxo de água nem carga.<br>4. Voltar às Telas 1 e 2 e comparar os valores. | **LCD 16x2:** os totais de volume (L) e de consumo (Wh) exibidos são iguais aos anotados, sem zerar nem diminuir com a troca de telas.<br>**CSV:** as colunas `volume_acumulado_l` e `consumo_acumulado_wh` permanecem constantes nas linhas gravadas durante a navegação. | `RF016`, `RF039`, `RN03`, `RNF03` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; Legenda de status do Quadro 41: **Aprovado** indica ensaio com evidência registrada (`CT20` a `CT24`: vídeo do teste integrado, Quadro 45, registrado em 05/11/2026; `CT28` e `CT29`: ensaio de 04/11/2026, Quadro 48, que prevalece sobre o resultado previsto neste quadro). **Previsto** indica resultado esperado conforme o firmware, sem evidência registrada na Sprint 2 (`CT25` a `CT27` e `CT30` a `CT34`), com ensaio previsto para as próximas sprints.

&ensp;&ensp;&ensp; O trecho de log abaixo, capturado diretamente do Monitor Serial (`115200 baud`) do protótipo físico na bancada, evidencia a execução sequencial do auto-diagnóstico de boot, a amostragem Welford a 1.000 Hz e a gravação das linhas de dados:

```text
[BOOT 1/6] Ola, Tecnico! (LED Verde OK - Aguardando clique no botao P32)
[BOOT 2/6] Cartao MicroSD: OK! (Barramento VSPI a 4 MHz inicializado)
[BOOT 3/6] Sensor de Agua YF-S201: OK! (Interrupcao no GPIO 25 pronta)
[BOOT 4/6] Energia AC: OK! SCT(P34)=1648 mV | LM358(P35)=1651 mV (Offsets DC validos)
[BOOT 5/6] Modulo Wi-Fi: OK! Conectado a 'Inteli-COLLEGE' (-55 dBm - Estavel)
[SISTEMA PRONTO] Operacao offline iniciada. Pressione o botao no GPIO 32 para alternar os modos.
n=1000 | fs=1000 Hz | SCT(P34): media=1648mV AC=0.38mV | LM358(P35): media=1651mV AC=0.32mV | V=220.0V | I=0.012A | P=2.6W [PARADO]
  [CSV #001 | t=001s] Tela=0 | Agua: 0.00L/m (0.00L) [NORMAL] | Energia: 220.0V 0.012A 2.6W [PARADO] | WiFi: -55 dBm | SD: OK
[BOTAO MODO] Interrupcao FALLING no GPIO 32. Tela comutada para Modo 1 (Agua).
n=1000 | fs=1000 Hz | YF-S201: 48 pulsos/s -> Vazao = 6.40 L/min | Volume = 0.11 L [NORMAL - LED Verde]
  [CSV #002 | t=002s] Tela=1 | Agua: 6.40L/m (0.11L) [NORMAL] | Energia: 220.0V 0.012A 2.6W [PARADO] | WiFi: -55 dBm | SD: OK
[BOTAO MODO] Interrupcao FALLING no GPIO 32. Tela comutada para Modo 2 (Energia).
n=1000 | fs=1000 Hz | SCT(P34): media=1649mV AC=48.2mV -> I=1.450 A | LM358(P35): V=220.0 V | Potencia=319.0 W [NORMAL]
  [CSV #003 | t=003s] Tela=2 | Agua: 6.40L/m (0.22L) [NORMAL] | Energia: 220.0V 1.450A 319.0W [NORMAL] | WiFi: -55 dBm | SD: OK
```

#### Casos de teste não funcionais (CT35 a CT61)

&ensp;&ensp;&ensp; Os casos de teste anteriores verificam *o que* o nó faz. Os casos de teste não funcionais verificam *o quão bem* ele faz, e transformam cada requisito não funcional da Seção 3.3.3 em um ensaio com pré-condição, procedimento e **critério de aprovação numérico**. Dando continuidade à numeração (`CT01` a `CT34`), foram especificados **27 casos de teste, de `CT35` a `CT61`, um para cada RNF (`RNF01` a `RNF27`)**. O critério de aprovação de cada caso é a métrica do RNF correspondente nos Quadros 10 a 17; por isso, ele herda a condição de estimativa inicial descrita na Seção 3.3.3.9, e qualquer meta ajustada lá deve ser refletida aqui.

&ensp;&ensp;&ensp; A coluna **Status** indica o que pode ser ensaiado hoje. *Executável* significa que o ensaio completo cabe no protótipo físico offline desta sprint. *Parcial* significa que parte do critério depende de funções que ainda não existem no protótipo (reenvio por MQTT, painel de configuração, banco de dados), e essa parte fica para as próximas sprints. *Planejado* significa que o teste depende da plataforma (dashboard, broker, banco), que será construída depois da Sprint 2. O Quadro 42 reúne os 15 casos que já podem ser ensaiados na bancada (8 executáveis e 7 parciais), e o Quadro 43 reúne os 12 casos planejados.

<div align="center">
<sup>Quadro 42 - Casos de teste não funcionais ensaiáveis no protótipo físico offline (Sprint 2)</sup>
</div>

| CT# | Descrição do teste | Pré-condição | Procedimento | Critério de aprovação (numérico) | Requisitos | Status |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| **CT35** | **Legibilidade do display local e da sinalização por LED** | Protótipo com o firmware físico, checklist de boot concluído. | 1. Percorrer as 4 telas com o botão do `GPIO 32`.<br>2. Contar os caracteres de cada linha do LCD em cada tela.<br>3. Provocar os níveis normal, atenção e crítico (por exemplo, água parada, lenta e acima de 18 L/min) e fotografar o LED RGB. | 4 telas exibidas (Wi-Fi, Água, Energia e SD); **no máximo 16 caracteres por linha em 100 %** das telas; LED com cor distinta para os 3 níveis (verde, amarelo e laranja-avermelhado). | `RNF03`, `RF001`, `RF004` | Executável |
| **CT36** | **Reconexão automática após perda de Wi-Fi** | SSID e senha de um roteador ou hotspot de teste configurados localmente no firmware (sem versionar); nó na Tela 0 com `WiFi Conectado` e sinal de pelo menos −85 dBm. | 1. Desligar o ponto de acesso por 60 s.<br>2. Religá-lo e cronometrar o tempo até o LCD voltar a exibir `WiFi Conectado`.<br>3. Conferir no Monitor Serial que não houve novo checklist `[SETUP n/5]`.<br>4. Repetir 10 vezes. | Reconexão **sem reinício manual em até 2 min** após o sinal voltar, em **pelo menos 9 das 10 quedas** (90 %). A reconexão ao broker MQTT será verificada na Sprint 3. | `RNF04`, `RF004`, `RF006`, `RN17` | Parcial |
| **CT37** | **Preservação das leituras durante queda de rede de 30 min** | Cartão MicroSD em FAT32 com CSV recriado; nó gravando a 1 linha por segundo; Wi-Fi conectado. | 1. Desligar o ponto de acesso e manter o nó operando por 30 min (1.800 s).<br>2. Desligar o nó, retirar o cartão e contar as linhas do `/dados_sensores.csv`.<br>3. Conferir `amostra` e `uptime_s` sem repetição. | **Pelo menos 99 % das linhas esperadas** (≥ 1.782 de 1.800) gravadas no SD, sem repetição de `amostra`. O reenvio com data e hora originais e a marcação de reenviada serão verificados na Sprint 3. | `RNF05`, `RF024`, `RN12`, `RN17` | Parcial |
| **CT38** | **Falha de sensor sem parar o nó e sem valor falso** | Nó operando, cartão gravando, Monitor Serial aberto e registro de reinícios ativo. | 1. Desconectar o jumper de sinal do `GPIO 34` (`SCT-013`).<br>2. Manter o nó ligado por **48 h** seguidas.<br>3. Contar os reinícios no Serial e conferir no CSV os campos de corrente e potência.<br>4. Retirar o cartão por 10 s e reinseri-lo. | **0 travamentos e 0 reinícios em 48 h**; **100 % das linhas com o sensor ausente têm corrente e potência vazias** (nenhuma com valor `0`); as leituras de água e de Wi-Fi seguem gravadas. | `RNF06`, `RF001`, `RF003`, `RN10`, `RN12` | Executável |
| **CT39** | **Estabilidade dos intervalos de leitura e de gravação** | Cartão com CSV recriado; Monitor Serial com marcação de horário ativa; cronômetro. | 1. Operar o nó por 10 min contínuos.<br>2. Desligar e contar as linhas do CSV.<br>3. Medir, em 20 ciclos, o intervalo entre duas linhas `[TELEMETRIA #n]` consecutivas no Serial. | CSV com **1 linha por segundo (± 10 %), ou seja, de 540 a 660 linhas em 600 s**; ciclo de leitura, LCD e LED de **350 ms (± 10 %)**, conforme o Quadro 12. A publicação a cada 5 s será verificada na Sprint 3. | `RNF09`, `RF001`, `RF030` | Parcial |
| **CT40** | **Tempo de resposta do alerta local, sem rede** | Wi-Fi desligado; nó na Tela 1 (Água); celular filmando o LED, o LCD e o Monitor Serial com horário no mesmo quadro. | 1. Aplicar fluxo acima de 18 L/min no `YF-S201`.<br>2. Medir o tempo entre o fim da janela de amostragem em que a condição foi detectada (linha `[TELEMETRIA #n]`) e a mudança do LED e do LCD.<br>3. Repetir 10 vezes. | LED e LCD em alerta **em até 1 s após a leitura**, em **10 das 10 repetições**, com a rede desligada. A notificação à equipe (p95 < 30 s) será verificada com a plataforma. | `RNF10`, `RF020`, `RF022`, `RN07`, `RN08`, `RN09` | Parcial |
| **CT41** | **Credenciais fora do código e configuração sem recompilar** | Repositório clonado; firmware com os valores padrão. | 1. Buscar credenciais no código versionado (por exemplo, `git grep -n -i "senha"` e conferência de `WIFI_SSID` e `WIFI_PASSWORD`).<br>2. Tentar alterar o intervalo de leitura e a rede por arquivo ou painel de configuração, sem regravar o firmware. | **0 credenciais reais no código versionado** (SSID e senha apenas como placeholder); intervalo e rede alterados **sem novo envio do firmware**. A segunda condição depende do mecanismo de configuração previsto para as próximas sprints. | `RNF12`, `RF004`, `RF006`, `RF030`, `RN11` | Parcial |
| **CT42** | **Modularidade e documentação do firmware** | Firmware físico e RTM (Seção 3.3.4) da versão a ser avaliada. | 1. Listar as funções do firmware e conferir se cada uma tem comentário descritivo.<br>2. Conferir se cada função tem uma única responsabilidade.<br>3. Contar os requisitos funcionais que têm caso de teste previsto na RTM. | **100 % das funções comentadas**; **100 % dos 43 RFs (RF001 a RF043) com caso de teste previsto na RTM**; firmware dividido em unidades de responsabilidade única. | `RNF13` | Executável |
| **CT43** | **Capacidade do cartão e do arquivo de registro local** | Cartão MicroSD em FAT32 com capacidade nominal anotada; CSV recriado. | 1. Conferir no computador a capacidade e o sistema de arquivos do cartão.<br>2. Operar por 30 min e anotar o tamanho do CSV (campo `KB` do LCD, Tela 3, e propriedades do arquivo).<br>3. Calcular o tamanho por linha e projetar 1 linha por segundo durante 6 meses (86.400 linhas por dia × 180 dias). | Cartão de **pelo menos 4 GB** em FAT32; os **30 min (≥ 1.782 linhas) cabem integralmente** no cartão; a projeção de 6 meses fica abaixo do espaço livre e abaixo do limite de **4 GB por arquivo** do FAT32. A consulta de 6 meses na plataforma será verificada na Sprint 3. | `RNF19`, `RF009`, `RF024`, `RF026`, `RF027` | Parcial |
| **CT44** | **Tensão máxima nos pinos de entrada do ESP32** | Protótipo energizado; multímetro; água ou ar passando pelo `YF-S201`. | 1. Medir a tensão de nível alto do pulso no `GPIO 25` com fluxo.<br>2. Medir `GPIO 34`, `GPIO 35` e `GPIO 32` em repouso e em operação.<br>3. Conferir no circuito o divisor resistivo do sensor de vazão e o conversor de nível lógico do LCD (Quadro 36). | **Nenhum pino de entrada acima de 3,6 V**; nível alto do `GPIO 25` medido em no máximo 3,3 V. | `RNF21`, `RF001` | Executável |
| **CT45** | **Sinal Wi-Fi no ponto de instalação** | SSID e senha da rede do local configurados localmente (para o RSSI ser o da rede conectada); nó na Tela 0 no ponto previsto. | 1. Anotar o RSSI exibido em 10 leituras espaçadas de 10 s.<br>2. Calcular a média e registrar em planilha ou no checklist de instalação.<br>3. Repetir em cada ponto candidato. | **RSSI médio de pelo menos −85 dBm** em cada ponto; abaixo disso, o ponto é reprovado e exige ponto de acesso ou repetidor. | `RNF22`, `RF004`, `RF006` | Executável |
| **CT46** | **Consumo elétrico do nó** | Alimentação por fonte USB de 5 V / 1 A ou cabo USB; medidor USB em série. | 1. Operar o nó por 10 min com Wi-Fi, SD, LCD e LED ativos.<br>2. Registrar a corrente média e a máxima exibidas no medidor, incluindo os picos de envio por Wi-Fi. | **Corrente máxima de no máximo 500 mA** e alimentação por fonte de 5 V / 1 A ou cabo USB sem queda de tensão que reinicie o nó. | `RNF24`, `RF001` | Executável |
| **CT47** | **Fluxo de versionamento do grupo** | Histórico do repositório e merge requests do GitLab da sprint. | 1. Listar os commits da sprint, excluídos os de merge automático, e conferir o padrão Conventional Commits.<br>2. Conferir se cada alteração entrou por branch própria, com revisão e aprovação antes do merge na `develop`. | **100 % das alterações em branch própria com revisão e aprovação** antes do merge; **100 % dos commits no padrão Conventional Commits**. | `RNF25` | Executável |
| **CT48** | **Padrão e revisão da documentação** | Documento da entrega e lista de conferência do projeto. | 1. Contar quadros e figuras sem legenda ou sem fonte.<br>2. Conferir a numeração das referências entre colchetes.<br>3. Conferir o registro de uma revisão dos requisitos, regras e arquitetura na sprint. | **100 % dos quadros e figuras com legenda e fonte**; referências numeradas entre colchetes; **1 revisão por sprint** registrada. | `RNF26`, RTM | Executável |
| **CT49** | **Marcação de origem dos dados de bancada** | CSV gerado em ensaio de bancada. | 1. Selecionar 50 linhas consecutivas do `/dados_sensores.csv`.<br>2. Conferir o valor da coluna `origem` em cada linha.<br>3. Revisar com a JLL a lista de funções do MVP e conferir que nenhuma função fora dele foi incluída sem validação. | **100 % das 50 leituras de bancada com a origem prevista pela RN22 (`bancada_fisica`)**; **0 funções fora do MVP** sem validação da JLL. A conferência no banco de dados será feita na Sprint 3. | `RNF27`, `RN22` | Parcial |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; Alguns casos do Quadro 42 pedem atenção na execução. Primeiro, o ciclo do firmware físico é de cerca de 1 s (janela de amostragem de 1 s), e as metas de 350 ms do `CT39` e de resposta em 1 s do `CT40` vêm do protótipo do simulador; o resultado medido deve ser registrado como está e, se divergir da meta, a meta deve ser revista na Seção 3.3.3.9. Segundo, o `CT42` usa a modularidade por funções no firmware físico, enquanto o firmware do simulador usa classes (Quadro 30). Terceiro, o `CT49` confere a coluna `origem` contra a RN22, e o valor gravado pelo firmware físico deve ser comparado com o previsto na regra. Por fim, os casos `CT36` e `CT45` exigem uma rede real configurada apenas na máquina de teste, sem versionar credenciais.

<div align="center">
<sup>Quadro 43 - Casos de teste não funcionais planejados, dependentes da plataforma (após a Sprint 2)</sup>
</div>

| CT# | Descrição do teste | Pré-condição | Procedimento | Critério de aprovação (numérico) | Requisitos | Status |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| **CT50** | **Dashboard e interface móvel sem rolagem horizontal** | Dashboard e interface móvel publicados; usuário com perfil técnico. | 1. Abrir a tela de login e a lista de alertas ativos no navegador em modo dispositivo, nas larguras de 360 px, 768 px e 1920 px.<br>2. Contar os toques ou cliques do login até a lista de alertas. | **0 telas com rolagem horizontal** nas 3 larguras; **no máximo 2 toques ou cliques** do login até a lista de alertas ativos. | `RNF01`, `RF014`, `RF018`, `RF021` | Planejado |
| **CT51** | **Severidade reconhecível sem depender só da cor** | Ativos com estado normal, de atenção e crítico no dashboard. | 1. Abrir o estado de um ativo em cada nível e conferir cor, texto e ícone.<br>2. Medir o contraste dos textos com um verificador WCAG 2.1, nível AA. | **3 de 3 níveis** com cor, texto e ícone; **contraste de pelo menos 4,5:1 em 100 %** dos textos. | `RNF02`, `RF019`, `RF020`, `RF021` | Planejado |
| **CT52** | **Cobertura de dados dos nós em local de baixo sinal** | Nó publicando para a plataforma por 24 h com RSSI entre −67 e −85 dBm. | 1. Calcular a cobertura diária de cada nó: leituras válidas recebidas ÷ leituras esperadas × 100 (RN13).<br>2. Repetir por 3 dias. | **Cobertura de pelo menos 95 % por dia e por nó.** | `RNF07`, `RF016`, `RN12`, `RN13` | Planejado |
| **CT53** | **Latência da leitura até o dashboard** | Nó publicando por MQTT; dashboard aberto; relógios do nó e da plataforma sincronizados. | 1. Comparar a hora da leitura (no nó) com a hora de exibição no dashboard em 100 mensagens por faixa de sinal.<br>2. Calcular o percentil 95 de cada faixa. | **p95 < 15 s** com RSSI ≥ −67 dBm e **p95 < 60 s** com RSSI entre −68 e −85 dBm. | `RNF08`, `RF006`, `RF007`, `RF014` | Planejado |
| **CT54** | **Tempo de carregamento do gráfico** | Dashboard com 24 h de leituras de um sensor. | 1. Abrir o gráfico de 24 h 20 vezes.<br>2. Medir o tempo de carregamento nas ferramentas do navegador e calcular o p95. | **p95 < 5 s** no carregamento do gráfico de 24 h. | `RNF11`, `RF015`, `RF016` | Planejado |
| **CT55** | **Cadastro de um novo nó sem alterar o código** | Plataforma com o cadastro de dispositivos e sensores disponível; avaliador que não participou do desenvolvimento. | 1. Cadastrar um nó novo (dispositivo e sensores) pelo dashboard.<br>2. Cronometrar do início do cadastro até o nó aparecer no dashboard. | Cadastro concluído **em até 10 min**, **sem nova versão do sistema**. | `RNF14`, `RF010`, `RF011` | Planejado |
| **CT56** | **Comunicação criptografada** | Broker MQTT e dashboard publicados; analisador de pacotes instalado. | 1. Tentar conectar ao broker sem TLS.<br>2. Capturar o tráfego de uma sessão normal do nó e do dashboard e inspecionar a versão do TLS. | **0 conexões em texto puro aceitas**; **TLS 1.2 ou superior em 100 %** das sessões capturadas; dashboard em HTTPS. | `RNF15`, `RF006`, `RF007`, `RN19` | Planejado |
| **CT57** | **Autenticação, perfil e escopo de acesso** | Usuários de teste dos 3 perfis; acesso ao banco para conferência. | 1. Tentar abrir telas e dados fora do perfil e do escopo com cada usuário.<br>2. Conferir no banco o armazenamento das senhas.<br>3. Manter uma sessão sem uso por 30 min. | **100 % das tentativas fora do escopo negadas e registradas**; **0 senhas em texto aberto** (hash com sal); **sessão expirada após 30 min** sem uso. | `RNF16`, `RF012`, `RF013`, `RF023`, `RN18`, `RN19` | Planejado |
| **CT58** | **Dados pessoais e revogação de acesso (LGPD)** | Usuário de teste ativo; Seção 3.1.6 como referência. | 1. Comparar os campos do cadastro com os dados previstos na Seção 3.1.6.<br>2. Desativar o usuário e cronometrar o tempo até o acesso ser bloqueado. | **Só os dados da Seção 3.1.6 coletados**; acesso **revogado em até 1 min** após a desativação. | `RNF17`, `RF029` | Planejado |
| **CT59** | **Volume de leituras do MVP** | Broker e banco publicados; 20 publicadores simulados. | 1. Simular 20 nós com 5 sensores cada, 1 leitura a cada 5 s (20 mensagens por segundo), por 10 min.<br>2. Comparar o total de mensagens enviadas com o total gravado. | **0 mensagens perdidas** (enviadas = gravadas) com 20 mensagens por segundo. | `RNF18`, `RF007`, `RF009` | Planejado |
| **CT60** | **Dashboard com vários usuários simultâneos** | Dashboard publicado; 10 sessões de teste. | 1. Abrir o gráfico de 24 h em 10 sessões simultâneas.<br>2. Medir o tempo de carregamento e calcular o p95. | **p95 < 5 s** com **10 usuários simultâneos**, mantendo a meta do `CT54`. | `RNF20`, `RF013`, `RF014` | Planejado |
| **CT61** | **Mensagens em JSON enviadas por MQTT** | Nó publicando em um broker MQTT; script de validação. | 1. Capturar 100 mensagens publicadas no broker.<br>2. Validar cada uma contra os campos obrigatórios da RN04 (`device_id`, `sensor_id`, `grandeza`, `valor`, `unidade`, `timestamp` e `qualidade`). | **100 % das 100 mensagens** em JSON válido com os campos mínimos da RN04, enviadas por Wi-Fi a um broker MQTT. | `RNF23`, `RF005`, `RF006`, `RN04` | Planejado |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Limitações conhecidas do protótipo físico offline e estratégias de mitigação

&ensp;&ensp;&ensp; Em conformidade com as boas práticas de engenharia e os critérios de avaliação da Sprint 2, o Quadro 44 relaciona de forma transparente as limitações técnicas identificadas na Prova de Conceito física offline, detalhando a causa raiz de cada restrição, as mitigações implementadas no firmware atual e as soluções programadas para as próximas sprints.

<div align="center">
<sup>Quadro 44 - Limitações técnicas conhecidas do protótipo físico offline e estratégias de mitigação</sup>
</div>

| Limitação técnica identificada | Impacto no nó de monitoramento | Causa de engenharia / Restrição física | Estratégia de mitigação implementada na Sprint 2 | Solução definitiva programada para a Sprint 3 |
| :--- | :--- | :--- | :--- | :--- |
| **1. Não linearidade intrínseca do conversor ADC do ESP32** | Erros de quantização analógica em tensões muito baixas (&lt; 150 mV) ou muito altas (&gt; 3.100 mV) | Característica do conversor SAR ADC de 12 bits do chip ESP32 (curva de transferência com compressão nas extremidades)<sup>[45](#ref45)</sup> | Os circuitos de condicionamento foram dimensionados para posicionar o ponto quieto (*bias*) em **`1,65 V`** (metade da escala), mantendo a excursão senoidal restrita à faixa perfeitamente linear do conversor (`0,3 V a 2,9 V`). | Implementação de curva de calibração por interpolação polinomial nos canais `ADC1_CH6` e `ADC1_CH7` no firmware. |
| **2. Medição de tensão AC com borne de alta tensão desenergizado na bancada** | Impossibilidade de submeter a bancada acadêmica diretamente à rede elétrica predial viva de 220 V | Protocolos rígidos de segurança elétrica e prevenção de acidentes em laboratório estudantil | O firmware valida eletricamente a presença física do módulo `LM358_V3` aferindo a tensão contínua de `1,65 V` no pino `GPIO 35`, aplicando uma constante calibrada de `220,0 V` de referência para cálculo da potência real (P = V × I). | Conexão do sensor `LM358_V3` a uma bancada didática isolada com transformador variável (Variac) de baixa tensão (12 V AC) para teste sob carga viva. |
| **3. Ausência física momentânea do módulo MicroSD na bancada** | Indisponibilidade de gravação física em cartão de memória durante os primeiros testes de montagem | Quantidade contada de jumpers Macho-Fêmea disponíveis no laboratório durante a montagem das etapas 1 a 7 | **Tolerância ativa a falhas (`RNF06`):** o firmware detecta a ausência do leitor SPI sem travar o processamento, passa a contar em RAM as leituras não gravadas (sem armazená-las) e emite aviso no LCD. | Integração física final do chicote de 6 condutores Macho-Fêmea interligando os pinos SPI (`P5, P18, P19, P23, 3V3, GND`) ao slot MicroSD na bancada definitiva. |
| **4. Referência temporal relativa (timestamp em milissegundos)** | Ausência de data/hora de calendário gregoriano absoluto (`YYYY-MM-DD HH:MM:SS`) nos registros locais | Operação estritamente offline na Sprint 2, sem acesso a servidores NTP externos de sincronismo de relógio de tempo real (RTC) | O firmware registra a contagem monotônica contínua de milissegundos (`timestamp_ms`) e o número sequencial do ciclo (`reg_id`), garantindo ordenação estrita e cálculo exato de intervalo temporal (Δ t). | Sincronização horária automática via protocolo NTP assim que a conexão Wi-Fi for estabelecida na integração MQTT da Sprint 3. |
| **5. Operação em malha aberta local sem publicação telemétrica** | As métricas ficam restritas ao display LCD e ao cartão MicroSD local, sem envio ao dashboard web | Escopo delimitado da Sprint 2 focado exclusivamente na validação da eletrônica de bancada e firmware offline | Interface local completa no display LCD 16x2 com 4 telas de visualização estáticas e sinalização colorida imediata por LED RGB difuso. | Implementação da pilha de comunicação MQTT sobre TLS 1.2 com publicação em tópicos estruturados em formato JSON na Seção 3.4.3 (Sprint 3). |
| **6. Sensores de temperatura e umidade (`BME280`) e de vibração (`GY-521`) fora da montagem** | O `RF001` fica coberto só para água, corrente e tensão, sem leitura de temperatura, umidade e vibração | Escopo da Sprint 2 limitado aos sensores de água e de energia e às interfaces locais | O firmware lê e classifica apenas os sensores montados, e o `RF001` consta como parcial | Integração e teste dos sensores `BME280` e `GY-521` previstos para as próximas sprints. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Teste integrado do protótipo físico

&ensp;&ensp;&ensp; Foi realizada a evidência do protótipo funcional completo em vídeo (`prototipo-evidencia.mov`, 2 min 24 s), disponível na pasta `Evidencia-prototipo` do [Drive de evidências](https://drive.google.com/drive/folders/1JZkeBRcvHObOzgsOFlkvMokVjDRtuzO8?usp=sharing). O nó opera na protoboard, alimentado por USB, com todos os subsistemas na mesma gravação (firmware anterior à otimização de memória). O Quadro 45 indica o que aparece em cada trecho do vídeo e os casos de teste que detalham o resultado de cada subsistema.

<div align="center">
<sup>Quadro 45 - Roteiro do vídeo do teste integrado do protótipo físico (<code>prototipo-evidencia.mov</code>)</sup>
</div>

| Trecho | Subsistema | O que é apresentado | Casos de teste de referência |
| :---: | :--- | :--- | :---: |
| **00:00 a 00:40** | Diagnóstico inicial | Auto-diagnóstico de inicialização do nó, com o resultado de cada item no LCD e no LED RGB. | `CT20` |
| **00:40 a 01:06** | Energia | Medição de energia na tela de Energia do LCD, com carga elétrica aplicada. | `CT24` |
| **01:06 a 01:47** | Cartão MicroSD | Gravação em operação normal, retirada do cartão com o erro sinalizado no LCD e retorno do cartão com a gravação retomada. | `CT28`, `CT29` |
| **01:47 a 01:52** | Wi-Fi | Conexão à rede e RSSI na tela de Wi-Fi do LCD. | `CT20` |
| **01:52 a 02:24** | Vazão de água | Teste de vazão com o sensor `YF-S201`, com o resultado no LCD e no LED RGB. | `CT21`, `CT22`, `CT23` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Protocolos de ensaio experimental de bancada e divisão operacional de testes (50/50)

&ensp;&ensp;&ensp; Para viabilizar a execução dos testes práticos de validação física do protótipo no laboratório durante o período de desenvolvimento da equipe, foram definidos protocolos operacionais claros de ensaio de campo utilizando recursos compartilhados e cargas reais de teste, acompanhados de uma divisão estrita de responsabilidades 50/50 entre os membros designados para testes:

##### 1. Protocolo de ensaio prático de vazão hídrica com tubulação real (`YF-S201`)
- **Arranjo experimental:** Em vez de restringir a validação a fluxos puramente manuais, o teste do subsistema de água utiliza um **segmento de tubulação física de PVC rígido com engates rápidos e roscas padrão de 1/2 polegada disponibilizado em parceria com o Grupo 01**. O sensor `YF-S201` é acoplado em linha ao segmento de cano, garantindo que o fluido escoe sem vazamento periférico e com fluxo laminar através da câmara interna da turbina.
- **Procedimento de validação:** São ensaiados três regimes operacionais:
  1. *Regime de repouso:* tubulação preenchida sem fluxo de líquido (0 L/min), confirmando vazão nula com `Agua:PARADO` no LCD e LED RGB em Vermelho de repouso (ou Verde, se houver carga elétrica ativa) (`CT21`).
  2. *Regime de fluxo lento / vazamento contínuo:* passagem controlada de filete de líquido ou fluxo aerodinâmico suave gerando entre 0,2 e 2,9 L/min, verificando a comutação imediata do LCD para `Agua:LENTO` e o acendimento do LED RGB em Amarelo de Alerta em menos de 1 segundo (`CT21`, `RN08`, `RNF10`).
  3. *Regime de consumo normal e extrapolação:* fluxo hídrico contínuo na faixa operacional de 3,0 a 18,0 L/min (`CT22`) e posterior aumento forçado acima de 18,0 L/min para disparar o estado `Agua:LIMITE_EXC` com LED RGB Laranja-avermelhado fixo de alerta crítico (`CT23`).
- **Comprovação elétrica:** Monitoramento no osciloscópio / multímetro da tensão nos terminais do divisor resistivo, comprovando que os pulsos de 5 V gerados pelo sensor chegam rigorosamente limitados a 3,3 V no pino `GPIO 25` (`RNF21`).

##### 2. Protocolo de ensaio prático de corrente e tensão com condutor segregado (`SCT-013` e `LM358_V3`)
- **Arranjo experimental:** Um erro clássico de ensaio com transformadores de corrente bipartidos consiste em abraçar o cabo de alimentação bipolar completo (que contém Fase e Neutro juntos dentro da mesma capa), o que resulta em anulação mútua dos campos magnéticos e leitura zero. Para assegurar medição real de corrente, o protocolo utiliza uma **extensão elétrica de potência com o condutor Fase exposto e segregado disponibilizada pelo colega Eduardo (Grupo 04)**.
- **Procedimento de validação:**
  1. A garra do sensor **SCT-013-030** abraça unicamente o condutor Fase segregado, mantendo o condutor Neutro passando por fora da janela magnética.
  2. Conectam-se cargas elétricas resistivas reais de potência conhecida à tomada da extensão: inicialmente um ferro de solda de bancada de 30 W / 60 W e, na sequência, a fonte de alimentação chaveada de um computador portátil (consumo típico entre 0,2 A e 1,8 A em 220 V).
  3. O módulo de potencial **`AC_Voltage_LM358_V3`** afere simultaneamente a forma de onda da rede, fornecendo o sinal senoidal centralizado em `1,65 V` ao pino `GPIO 35`.
  4. O firmware processa as 1.000 amostras/s via algoritmo de Welford, extrai a corrente eficaz (I<sub>RMS</sub>), a tensão eficaz (V<sub>RMS</sub>), calcula a potência ativa instantânea (P = V × I, em watts) e integra monotonicamente o consumo acumulado em Watt-hora (Wh), exibindo o conjunto completo de métricas na tela unificada de Energia do display LCD (`CT24`, `RN09`).

##### 3. Divisão de responsabilidade 50/50 na execução dos casos de teste
&ensp;&ensp;&ensp; Para garantir equilíbrio rigoroso de carga horária e foco técnico, o plano de testes do projeto foi dividido igualmente (50% para cada executor) entre **André Fischer (`@andre.fischer`)** e **Lucas Cunha (`@lucas.cunha`)**, com **Guilherme Munhoz (`@guilherme.munhoz`)** responsável pela especificação técnica de arquitetura dos CTs e validação de conformidade com o protótipo físico (Task `T26`). O Quadro 46 consolida a distribuição operacional das 6 tarefas de casos de teste e testes práticos do nó IoT.

<div align="center">
<sup>Quadro 46 - Matriz de divisão de execução dos casos de teste teóricos e práticos (50/50 André Fischer e Lucas Cunha)</sup>
</div>

| Membro responsável | Tarefa no plano (Issue) | Domínio técnico de atribuição | Casos de teste cobertos | Entregáveis práticos e evidências esperadas | Revisor designado |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **André Fischer** (`@andre.fischer`) | **`T11` (`#47`)** - Finalizar CTs funcionais | Especificação teórica dos CTs funcionais cobrindo os requisitos `RF001` a `RF043` na Seção 3.4.1 | `CT01` a `CT17` e novos CTs de software | Tabela completa de CTs funcionais com pré-condições, passos e critérios numéricos | `@matheus.martiniuk` |
| **André Fischer** (`@andre.fischer`) | **`T15` (`#51`)** - Validar CTs no protótipo (Sensores) | Execução prática na bancada dos ensaios com sensor de água `YF-S201` (cano do Grupo 01) e sensor de corrente `SCT-013` (chicote do Grupo 04) | `CT21`, `CT22`, `CT23`, `CT24`, `CT25`, `CT26` | Fotos em alta resolução e vídeos curtos demonstrando a reação do LED RGB, vazão e potência no LCD sob carga real | `@pedro.melo` |
| **André Fischer** (`@andre.fischer`) | **`T16` (`#52`)** - Validar CTs no protótipo (LCD / Wi-Fi) | Execução prática da navegação estática de telas no display LCD 16x2 via botão no `GPIO 32` e medição de sinal Wi-Fi (RSSI) | `CT20`, `CT27` | Registros em vídeo da alternância estática dos 4 modos sem temporizador e teste de alcance do sinal RSSI | `@matheus.martiniuk` |
| **Lucas Cunha** (`@lucas.cunha`) | **`T12` (`#48`)** - Finalizar CTs não funcionais | Especificação teórica dos CTs não funcionais cobrindo métricas quantitativas de `RNF01` a `RNF27` | Casos de teste de latência, tolerância e precisão | Tabela de CTs não funcionais com limites mensuráveis (latência < 1 s, RSSI em dBm, perda < 1%) | `@arthur.ventura` |
| **Lucas Cunha** (`@lucas.cunha`) | **`T05` (`#43`)** - Teste integrado do protótipo e evidências | Execução do ensaio integrado contínuo do nó físico offline operando todos os subsistemas simultaneamente | Ensaio ponta a ponta dos modos 0, 1, 2 e 3 | Conjunto consolidado de evidências visuais e log serial contínuo da operação integrada na bancada | `@arthur.ventura` |
| **Lucas Cunha** (`@lucas.cunha`) | **`T17` (`#53`)** - Validar CTs no protótipo (SD / Relatório) | Execução prática da persistência no cartão MicroSD SPI, teste de ejeção do cartão (buffer RAM) e consolidação do relatório de testes | `CT28`, `CT29` | Arquivo `/dados_sensores.csv` real extraído do cartão com linhas contínuas e redação do Relatório Consolidado de Validação | `@arthur.ventura` |
| **Guilherme Munhoz** (`@guilherme.munhoz`) | **`T26` (`#70`)** - Ajustar CTs e alinhar escopo da PoC | Arquitetura técnica dos casos de teste, calibração dos limiares com o firmware físico e auditoria de rastreabilidade | `CT01` a `CT29` | Seção 3.4.1/3.4.2 alinhada ao hardware real, documentação da divisão 50/50 e matriz de rastreabilidade | `@arthur.ventura` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

##### 4. Rastreabilidade bidirecional dos testes práticos com requisitos e regras de negócio
&ensp;&ensp;&ensp; O Quadro 47 formaliza a matriz de rastreabilidade cruzada entre cada caso de teste executado no protótipo físico na bancada (`CT20` a `CT34`) e os requisitos funcionais, regras de negócio e requisitos não funcionais correspondentes.

<div align="center">
<sup>Quadro 47 - Matriz de rastreabilidade cruzada dos casos de teste de bancada física (CT20 a CT34)</sup>
</div>

| Caso de Teste (CT#) | Subsistema ensaiado | Requisitos Funcionais (RF) | Regras de Negócio (RN) | Requisitos Não Funcionais (RNF) | Responsável pela execução prática |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **CT20** | Checklist de auto-diagnóstico de boot e aferição de rádio Wi-Fi | `RF004`, `RF030`, `RF041`, `RF042` | `RN01`, `RN02`, `RN24`, `RN25` | `RNF03`, `RNF04`, `RNF21`, `RNF22`, `RNF24` | André Fischer (`T16`) |
| **CT21** | Detecção de fluxo lento contínuo / suspeita de vazamento hídrico | `RF001`, `RF014`, `RF020`, `RF036`, `RF037` | `RN03`, `RN07`, `RN08`, `RN23` | `RNF02`, `RNF03`, `RNF10`, `RNF21` | André Fischer (`T15`) |
| **CT22** | Medição de água em regime de consumo normal e integração de volume | `RF001`, `RF014`, `RF016`, `RF036` | `RN03`, `RN08` | `RNF03`, `RNF09`, `RNF21` | André Fischer (`T15`) |
| **CT23** | Extrapolação de vazão hídrica crítica (rompimento de tubulação) | `RF001`, `RF020`, `RF037`, `RF038` | `RN07`, `RN08`, `RN23` | `RNF02`, `RNF10` | André Fischer (`T15`) |
| **CT24** | Fusão sensorial de corrente e tensão AC (`SCT-013` + `LM358_V3`) | `RF001`, `RF014`, `RF016`, `RF036`, `RF037` | `RN03`, `RN09`, `RN23` | `RNF03`, `RNF21`, `RNF24` | André Fischer (`T15`) |
| **CT25** | Alerta de sobrecarga elétrica predial (> 80% do disjuntor de 20 A) | `RF001`, `RF020`, `RF037`, `RF038` | `RN07`, `RN09`, `RN23` | `RNF02`, `RNF10`, `RNF24` | André Fischer (`T15`) |
| **CT26** | Tolerância à desconexão de sensor analógico (lacuna no CSV) | `RF001`, `RF003`, `RF023`, `RF040` | `RN10`, `RN12` | `RNF06` | André Fischer (`T15`) |
| **CT27** | Navegação estática pelas 4 telas do LCD via botão no `GPIO 32` | `RF014`, `RF039` | `RN23` | `RNF01`, `RNF03` | André Fischer (`T16`) |
| **CT28** | Persistência autônoma contínua em arquivo CSV no cartão MicroSD | `RF002`, `RF009`, `RF024`, `RF040` | `RN01`, `RN02`, `RN17`, `RN22`, `RN26` | `RNF05`, `RNF09`, `RNF19` | Lucas Cunha (`T17`) |
| **CT29** | Tolerância à ausência/ejeção do cartão MicroSD (buffer RAM) | `RF024`, `RF040` | `RN17`, `RN26` | `RNF05`, `RNF06`, `RNF19` | Lucas Cunha (`T17`) |
| **CT30** | Detecção de botão preso no `GPIO 32` (curto com GND) | `RF039` | `RN23` | `RNF03`, `RNF06` | Previsto (próximas sprints) |
| **CT31** | Desconexão e recuperação do LCD no barramento I²C | `RF039` | - | `RNF03`, `RNF06` | Previsto (próximas sprints) |
| **CT32** | Cabeçalho e identificação das linhas no arquivo CSV | `RF002`, `RF040` | `RN02`, `RN22` | `RNF27` | Previsto (próximas sprints) |
| **CT33** | Perda e retorno da rede Wi-Fi durante a operação | `RF004`, `RF041` | `RN24` | `RNF06` | Previsto (próximas sprints) |
| **CT34** | Preservação dos totais acumulados ao navegar entre telas | `RF016`, `RF039` | `RN03` | `RNF03` | Previsto (próximas sprints) |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Validação dos casos de teste de persistência em cartão MicroSD (`CT28`, `CT29` e `CT62`)

&ensp;&ensp;&ensp; Esta subseção registra a validação prática da persistência em cartão MicroSD (`RF040`) na bancada, em **04/11/2026**, com um cartão SanDisk Ultra de 64 GB no protótipo do Quadro 36. Foram ensaiados a gravação contínua (`CT28`), a retirada e o retorno do cartão durante a operação (`CT29`) e a inicialização sem cartão (`CT62`, caso novo). O firmware usado é a versão anterior à otimização de memória, cujas mensagens do LCD diferem em parte das da versão versionada, mas com o mesmo comportamento de gravação e de nova tentativa de montagem. Os vídeos estão na [pasta de evidências do Drive](https://drive.google.com/drive/folders/1JZkeBRcvHObOzgsOFlkvMokVjDRtuzO8?usp=sharing).

<div align="center">
<sup>Quadro 48 - Resultados da validação dos casos de teste de persistência em cartão MicroSD no protótipo físico (04/11/2026)</sup>
</div>

| CT# | Situação ensaiada e pré-condição | Resultado esperado | Resultado observado | Status | Requisitos | Evidências |
| :---: | :--- | :--- | :--- | :---: | :--- | :--- |
| **CT28** | **Gravação contínua com o cartão presente.** Cartão inserido antes de ligar, LCD no Modo 3. | **LCD:** `SD:OK Gravando1s` com o contador crescendo.<br>**Sensores:** água `PARADO` e energia `NORMAL`. **LED RGB:** Verde.<br>**CSV:** uma linha por segundo, sem saltos. | **Boot:** `1/5 Cartao SD` / `Status: OK!`.<br>**Operação:** `SD:OK Gravando1s` / `Reg:#010  1.2KB`, contador crescendo a cada segundo.<br>**Sensores:** água `PARADO` e energia `NORMAL` (cerca de 26 W), LED Verde.<br>**CSV:** `amostra` e `uptime_s` crescem de 1 em 1. | **Aprovado.** | `RF040`, `RN17`, `RN26`, `RNF05`, `RNF19` | Imagens 21, 22 e 26, vídeo no Drive |
| **CT29** | **Retirada e retorno do cartão durante a operação.** Nó gravando normalmente, LCD no Modo 3. | **Sem cartão:** o nó não trava, sinaliza no LCD e segue medindo.<br>**Com o cartão de volta:** remonta o SD sozinho e retoma a gravação.<br>**LED RGB:** segue o estado dos sensores. | **Sem cartão:** `SD:NAO DETECTADO` / `RAM Buffer:#0030`, com orientação de pinos em outra tela, LED Verde.<br>**Retorno:** LCD volta a `SD:OK Gravando1s` e o contador segue de onde parou.<br>**CSV:** `amostra` vai de 16 a 17, mas `uptime_s` salta de 35 para 67, as 31 leituras do intervalo não foram gravadas. | **Parcial.** Remontou, mas não recuperou as leituras. | `RF040`, `RN17`, `RN26`, `RNF05`, `RNF06` | Imagens 23, 24 e 26, vídeo no Drive |
| **CT62** | **Inicialização sem o cartão.** Nó ligado sem cartão, cartão inserido depois. | **Boot:** item `1/5 Cartao SD` com erro e LED Vermelho, o nó segue para a operação.<br>**Cartão inserido:** monta o SD sozinho e grava. | **Boot:** `1/5 Cartao SD` / `ERRO: Sem Cabos!`, LED Vermelho.<br>**Cartão inserido:** gravação iniciada sem religar o nó, primeira linha do CSV com `uptime_s = 20` (nova tentativa a cada 10 s). | **Aprovado.** | `RF040`, `RF042`, `RN25`, `RNF06` | Imagens 25 e 26, vídeo no Drive |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

<div align="center">

**Imagem 21 - Inicialização do nó com o cartão MicroSD reconhecido**

<img src="../assets/evidencias/sd-inicializacao-ok.jpg" alt="Fotografia do protótipo com o LCD exibindo 1/5 Cartao SD, Status: OK! e o LED RGB verde" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 22 - Display LCD no Modo 3 com a gravação em curso no cartão MicroSD**

<img src="../assets/evidencias/sd-funcionamento-ok.jpg" alt="Fotografia do protótipo com o LCD exibindo SD:OK Gravando1s e o contador de registros em 10" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 23 - Display LCD com o cartão MicroSD retirado durante a operação**

<img src="../assets/evidencias/sd-funcionamento-erro2.jpg" alt="Fotografia do protótipo com o cartão fora do módulo e o LCD exibindo SD:NAO DETECTADO e RAM Buffer:#0030" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 24 - Tela de orientação do display LCD sem o cartão MicroSD**

<img src="../assets/evidencias/sd-funcionamento-erro1.jpg" alt="Fotografia do protótipo com o cartão fora do módulo e o LCD exibindo a orientação para conferir os pinos P5, 18 e 19" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 25 - Inicialização do nó sem o cartão MicroSD, com o LED RGB em Vermelho**

<img src="../assets/evidencias/sd-inicializacao-erro.jpg" alt="Fotografia do protótipo com o cartão fora do módulo, o LCD exibindo ERRO: Sem Cabos! e o LED RGB vermelho" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 26 - Arquivo `/dados_sensores.csv` aberto no computador, com o salto de `uptime_s` após a retirada do cartão**

<img src="../assets/evidencias/sd-csv-ct29.png" alt="Captura do arquivo CSV com 30 linhas de dados, em que o campo uptime_s vai de 35 para 67 entre as amostras 16 e 17" width="95%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

&ensp;&ensp;&ensp; O trecho abaixo reproduz o cabeçalho e as linhas do arquivo ao redor do ponto em que o cartão foi retirado (`amostra` 16 e 17):

```text
amostra,device_id,origem,uptime_s,vazao_l_min,volume_acumulado_l,estado_agua,offset_sct_v,corrente_rms_a,tensao_ac_v,potencia_ativa_w,consumo_acumulado_wh,estado_energia,wifi_status,wifi_rssi_dbm
1,ESP32-T26-G05,bancada_fisica,20,0.00,0.000,PARADO,1.633,0.114,220.0,25.0,0.1700,NORMAL,Estavel,-66
2,ESP32-T26-G05,bancada_fisica,21,0.00,0.000,PARADO,1.639,0.117,220.0,25.8,0.1800,NORMAL,Estavel,-66
...
15,ESP32-T26-G05,bancada_fisica,34,0.00,0.000,PARADO,1.640,0.128,220.0,28.2,0.2923,NORMAL,Estavel,-66
16,ESP32-T26-G05,bancada_fisica,35,0.00,0.000,PARADO,1.640,0.120,220.0,26.4,0.3006,NORMAL,Estavel,-66
17,ESP32-T26-G05,bancada_fisica,67,0.00,0.000,PARADO,1.640,0.130,220.0,28.7,0.6778,NORMAL,Estavel,-66
18,ESP32-T26-G05,bancada_fisica,68,0.00,0.000,PARADO,1.640,0.128,220.0,28.2,0.6872,NORMAL,Estavel,-66
```

&ensp;&ensp;&ensp; Observações do ensaio. Nos três casos o nó não travou nem reiniciou, e o cartão voltou a ser montado sem religar o protótipo, o que atende a parte de tolerância de `RF040` e `RNF06`. O contador `RAM Buffer` do LCD indica apenas quantas leituras ocorreram sem o cartão, o CSV mostra que essas leituras não foram guardadas e gravadas depois, e por isso o `CT29` fica como **Parcial**. A falha aparece no arquivo como um salto de `uptime_s` (35 para 67), enquanto `amostra` segue contínua, já que só avança nas gravações bem-sucedidas. O `CT28` e o `CT29` do Quadro 41 registram o resultado previsto antes da bancada, os resultados observados neste ensaio, no Quadro 48, prevalecem. A primeira linha do CSV só aparece em `uptime_s = 20` porque o cartão foi inserido depois da inicialização (`CT62`).

&ensp;&ensp;&ensp; Com essa implementação e documentação, o protótipo físico fecha a Sprint 2 com a montagem, o firmware e os casos de teste documentados, e com evidência registrada para `CT20` a `CT24`, `CT28`, `CT29` (parcial) e `CT62`. Os casos `CT25` a `CT27` e `CT30` a `CT34`, a recuperação das leituras ocorridas sem o cartão (`CT29`) e os ensaios dependentes da plataforma ficam previstos para as próximas sprints, sobre a base de hardware montada nesta sprint.

### 3.4.3. Protótipo do Projeto com MQTT e I2C (sprint 3)	

&ensp;&ensp;&ensp; Nesta sprint, o protótipo físico da Seção 3.4.2 passou a se comunicar com a nuvem. O nó `ESP32-T26-G05` mantém o LCD 16x2 por I²C (endereço `0x27`) e o LED RGB e passa a **publicar** as leituras e a **assinar** um tópico de comandos no broker MQTT EMQX Cloud, sempre sobre TLS. Para acompanhar o nó a distância foi criado um painel web (`src/dashboard/index.html`, removido na Sprint 5), que se conecta ao mesmo broker por WebSocket seguro, mostra as leituras e o estado do nó e envia comandos.

&ensp;&ensp;&ensp; Em relação à montagem e ao firmware da Seção 3.4.2, a Sprint 3 trouxe três mudanças na interface local. A primeira é um **segundo LED**, vermelho, no `GPIO 26` (com resistor de 220 Ω), dedicado à conectividade: apagado sem Wi-Fi, piscando a 2 Hz com Wi-Fi e sem broker e aceso com a sessão MQTT aberta, enquanto o LED RGB continua mostrando só a severidade das medições. O pisca é gerado por um temporizador de hardware (`Ticker`), e não por `delay()`, porque o `loop()` passa cerca de 1 s na janela de amostragem de energia e um pisca controlado por ele ficaria irregular. A segunda é o ***debounce* por hardware** do botão do `GPIO 32`: um resistor de *pull-up* de 10 kΩ ligado ao 3,3 V e um capacitor de 2,2 µF ligado ao GND formam um filtro RC passa-baixas com constante de tempo τ = R · C = 10 kΩ × 2,2 µF = 22 ms<sup>[59](#ref59)</sup>. Ao soltar o botão, o capacitor se carrega por V(t) = 3,3 (1 - e<sup>-t/τ</sup>), e o pino só é lido como nível alto quando passa de 75 % de 3,3 V<sup>[45](#ref45)</sup>, isto é, após t = τ ln 4 ≈ 30 ms, tempo maior que o repique típico de um contato mecânico (de 5 a 10 ms) e menor que o atraso perceptível pelo usuário. Por isso o *pull-up* interno do ESP32 foi desligado (em paralelo com os 10 kΩ, ele reduziria τ para cerca de 18 ms) e o filtro por software na interrupção caiu de 260 ms para 50 ms, só como proteção contra bordas espúrias na subida lenta do RC. A terceira é o **retorno local dos comandos MQTT**: quando uma ciência de alerta é aceita, o LCD mostra `CIENCIA ALERTA` com o `user_id` por 3 s e o LED RGB fica branco por um ciclo, sem apagar o alerta.

&ensp;&ensp;&ensp; O nó publica cada grandeza em `jll/prop-01/ESP32-T26-G05/<grandeza>`, em JSON com `device_id`, `sensor_id`, `grandeza`, `valor`, `unidade`, `timestamp`, `ts_confiavel`, `qualidade`, `origem` e `reenviada` (`RF005`, `RNF23`). O estado de conexão vai para `.../status`: `online` é publicado como mensagem retida ao conectar, e `offline` é registrado como *Last Will*, que o broker publica quando o nó para de responder. O nó assina `.../cmd` e aceita dois comandos: `intervalo_publicacao`, que muda a cadência de publicação de 1 a 60 s (`RF030`), e `ciencia_alerta` (`RF031`). Qualquer outra mensagem é rejeitada sem alterar o estado do nó. As leituras periódicas são publicadas em QoS 0, porque a biblioteca `PubSubClient` só publica nesse nível<sup>[56](#ref56)</sup>; a cópia local gravada a 1 Hz no cartão MicroSD (`RN26`) compensa a eventual perda de uma mensagem. O *Last Will* usa QoS 1 com *retain*, e a assinatura de `.../cmd` usa QoS 1, conforme a Seção 3.3.5. Duas mensagens reais, registradas pelo painel durante o `CT65` (Imagem 28), mostram uma leitura válida e uma indisponível, publicada com `valor: null` (`RN12`):

```json
{"device_id":"ESP32-T26-G05","sensor_id":"S2","grandeza":"corrente","valor":0.235,"unidade":"A","timestamp":"2026-11-19T19:18:16Z","ts_confiavel":true,"qualidade":"valida","origem":"bancada_fisica","reenviada":false}
{"device_id":"ESP32-T26-G05","sensor_id":"S5","grandeza":"tensao","valor":null,"unidade":"V","timestamp":"2026-11-19T19:18:16Z","ts_confiavel":true,"qualidade":"indisponivel","origem":"bancada_fisica","reenviada":false}
```

&ensp;&ensp;&ensp; Continuando a numeração da Seção 3.4.2 (`CT01` a `CT62`), foram executados **19 casos de teste (`CT63` a `CT81`)**, todos aprovados em 19/11/2026. Eles cobrem situações de sucesso e de falha: queda de internet, queda de Wi-Fi, falta de energia, credenciais erradas, sensor desconectado e comandos inválidos. O Quadro 49 descreve o ambiente de teste, e os Quadros 50 e 51 trazem os casos de teste. Para cobrir os elementos de interface local alterados nesta sprint, foram especificados mais cinco casos (`CT82` a `CT86`), apresentados no Quadro 52, e o Quadro 53 relaciona cada elemento exigido do protótipo à sua implementação no firmware e aos casos de teste que o verificam.

<div align="center">
<sup>Quadro 49 - Ambiente de teste do protótipo com MQTT e I²C</sup>
</div>

| Item | Configuração |
| :--- | :--- |
| Nó IoT | `ESP32-WROOM-32U` na protoboard (montagem da Seção 3.4.2), com LCD 16x2 I²C no endereço `0x27` (`GPIO 21` e `GPIO 22`, via conversor `LS1`), LED RGB (`GPIO 4`, `16` e `17`), LED de conectividade (`GPIO 26`, resistor de 220 Ω), botão no `GPIO 32` com filtro RC de *debounce* (10 kΩ ao 3,3 V e 2,2 µF ao GND), módulo MicroSD SPI (`GPIO 5`, `18`, `19` e `23`), `YF-S201` (`GPIO 25`), `SCT-013-030` (`GPIO 34`) e `ZMPT101B` + `LM358` (`GPIO 35`) |
| Firmware | [`teste_agua_lcd_rgb.ino`](../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino), gravado pelo Arduino IDE com o pacote ESP32 para Arduino (compilação verificada na versão 3.3.12) e as bibliotecas LiquidCrystal I2C 1.1.2 e PubSubClient 2.8; rede e broker no `secrets.h`, criado a partir do [`secrets.example.h`](../src/firmware/teste_agua_lcd_rgb/secrets.example.h) |
| Broker | EMQX Cloud (plano *Serverless*): MQTT sobre TLS na porta 8883 para o nó e WebSocket TLS (`wss`) na porta 8084 para o painel, com validação do certificado da CA (`RNF15`) |
| Tópicos | Publicação: `jll/prop-01/ESP32-T26-G05/<grandeza>` (7 grandezas, QoS 0, a cada 5 s por padrão) e `.../status` (`online` retido ao conectar; `offline` como *Last Will*, QoS 1 com *retain*). Assinatura: `.../cmd` (QoS 1), com os comandos `intervalo_publicacao` e `ciencia_alerta` |
| Credenciais | Usuário próprio do nó (`esp32-g5`) e usuário próprio do painel (`painel-g5`), cadastrados no EMQX (`RN19`); as credenciais do nó ficam em `secrets.h`, fora do repositório (`RNF12`) |
| Rede | Wi-Fi 2,4 GHz; nos testes de falha, hotspot de celular, para desligar a internet ou o Wi-Fi sem mexer no nó |
| Painel | `src/dashboard/index.html` (removido na Sprint 5) aberto no navegador, assinando `jll/prop-01/ESP32-T26-G05/#` |
| Ferramentas | Monitor Serial do Arduino IDE (115200 baud), console do EMQX (lista de clientes) e MQTT Explorer (envio de comandos inválidos) |
| Pré-condição comum | Firmware gravado, as 5 telas de inicialização confirmadas pelo botão no `GPIO 32` e o LCD na tela indicada em cada caso |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

<div align="center">
<sup>Quadro 50 - Casos de teste de publicação, conexão e falhas (Sprint 3)</sup>
</div>

| CT# | Configuração do ambiente | Ação do usuário | Resposta esperada do sistema | Resultado | Requisitos |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **CT63** | Nó com `secrets.h` preenchido (endereço do EMQX, usuário, senha e certificado da CA); console do EMQX aberto em *Clients*. | Ligar o nó e passar pelas telas de inicialização. | O Serial mostra a conexão TLS e `Conectado!`; o EMQX lista o cliente `ESP32-T26-G05-XXXXXX` como *Connected* com o usuário `esp32-g5`, separado do cliente do painel (`painel-g5`). | Aprovado (Imagem 27) | `RF006`, `RN19`, `RNF12`, `RNF15` |
| **CT64** | Nó conectado e publicando; painel desconectado. | Conectar o painel ao broker. | O status `online` aparece no painel na hora, sem esperar uma nova publicação, porque é mensagem retida. | Aprovado | `RF006`, `RF014` |
| **CT65** | Nó e painel conectados; intervalo padrão de 5 s. | Observar o painel por 1 minuto. | As 7 grandezas (vazão, volume, corrente, tensão, potência aparente, consumo e RSSI) chegam juntas a cada 5 s, em JSON com todos os campos obrigatórios e `origem: "bancada_fisica"`. | Aprovado (Imagem 28) | `RF005`, `RF006`, `RN04`, `RN22`, `RNF09`, `RNF23` |
| **CT66** | Nó conectado à internet (NTP disponível). | Conferir a data e a hora das leituras no painel. | As leituras trazem `timestamp` em UTC com `ts_confiavel: true`, e o painel mostra a hora local. | Aprovado | `RF002`, `RN02` |
| **CT67** | Nó conectado; LCD na tela Água; `YF-S201` em repouso. | Aplicar fluxo lento (0,2 a 2,9 L/min) no sensor. | O cartão Vazão do painel fica amarelo (atenção) e o LCD mostra `Agua:LENTO` com a vazão e o volume. Sem fluxo, o cartão volta a verde. | Aprovado (Imagens 29 e 30) | `RF014`, `RF037`, `RF039`, `RN08` |
| **CT68** | Nó conectado; garra do `SCT-013` no condutor fase de uma carga; sensor de tensão sem rede AC aplicada. | Ligar a carga. | Corrente, potência aparente e consumo acumulado aparecem com valor. A tensão é publicada com `valor: null` e `qualidade: "indisponivel"`, nunca 0. | Aprovado | `RF003`, `RF036`, `RN03`, `RN12` |
| **CT69** | Nó e painel conectados; RSSI ≥ −67 dBm. | Comparar, em 10 leituras, o `timestamp` da leitura com o horário de chegada ao painel. | Latência menor que 15 s em todas as amostras. | Aprovado (menor que 10 s) | `RNF08` |
| **CT70** | Nó conectado; LCD na tela Wi-Fi. | Comparar o RSSI do painel com o do LCD. | Os valores são próximos; diferenças pequenas são esperadas, porque o LCD e a publicação leem o sinal em instantes diferentes. | Aprovado (−76/−75 dBm e −72/−68 dBm) | `RF041`, `RN24` |
| **CT71** | Nó conectado pelo hotspot; painel em outra rede. | Desligar os dados móveis do hotspot por 2 minutos, mantendo o Wi-Fi, e depois religar. | O Serial mostra as falhas de conexão com espera crescente entre as tentativas, e LCD, LED e cartão SD seguem funcionando. Após 3 intervalos sem leitura, o painel mostra "sem dados recentes". Com a internet de volta, o nó reconecta sozinho. | Aprovado (Imagem 31) | `RF004`, `RF006`, `RN11`, `RNF04` |
| **CT72** | Nó conectado pelo hotspot; painel em outra rede. | Desligar o hotspot e depois religar. | O broker publica o *Last Will* e o painel mostra o nó `offline`. Com o Wi-Fi de volta, o nó reconecta e o status volta a `online`. | Aprovado (Imagem 32) | `RF006`, `RF014`, `RNF04` |
| **CT73** | Nó e painel conectados. | Desconectar a alimentação do nó. | O painel mostra `offline` em até cerca de 22 s (1,5 × *keepalive* de 15 s). | Aprovado (20 s) | `RF014`, `RN11` |
| **CT74** | Nó com uma senha MQTT errada em `secrets.h`. | Ligar o nó. | O Serial mostra `Falha na conexao (estado=4: usuario ou senha invalidos)` e tenta de novo depois de uma espera; leituras, LCD e cartão SD seguem normais. | Aprovado | `RF006`, `RN19`, `RNF06` |
| **CT75** | Nó com `secrets.h` copiado do modelo (`secrets.example.h`), sem preencher. | Ligar o nó. | O nó identifica o broker como não configurado, não tenta conectar e continua operando localmente. | Aprovado | `RNF12` |
| **CT76** | Nó publicando. | Conectar o painel com a senha errada. | O broker recusa a conexão, o painel mostra "Sem conexão" e não recebe leituras. | Aprovado | `RF012`, `RN19` |
| **CT77** | Nó conectado; LCD na tela Energia. | Soltar o jumper de sinal do `GPIO 34` (`SCT-013`) e depois reconectar. | Corrente e potência aparente passam a `null` com `qualidade: "invalida"`, nunca 0; as outras grandezas seguem válidas. O LCD mostra `ERRO P34` com a tensão lida. Ao reconectar, as leituras voltam. | Aprovado (Imagens 33 e 34) | `RF003`, `RN10`, `RN12`, `RNF06` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; Os casos de comando (Quadro 51) foram executados com o firmware da *issue* #91, que acrescenta a assinatura e o tratamento do tópico `.../cmd`, e o mesmo `secrets.h` dos testes anteriores.

<div align="center">
<sup>Quadro 51 - Casos de teste de assinatura e comandos MQTT (Sprint 3)</sup>
</div>

| CT# | Configuração do ambiente | Ação do usuário | Resposta esperada do sistema | Resultado | Requisitos |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **CT78** | Nó com o firmware de comandos; Monitor Serial aberto. | Ligar o nó e aguardar a conexão. | Logo após conectar, o Serial mostra `Assinatura de comandos em jll/prop-01/ESP32-T26-G05/cmd (QoS 1): pedido enviado`, e a publicação segue normal (7/7 leituras por ciclo). | Aprovado (Imagem 35) | `RF006`, `RF030` |
| **CT79** | Nó publicando a cada 5 s; painel conectado. | No painel, enviar intervalo de publicação de 10 s. | O Serial mostra `[CMD OK] intervalo_publicacao: publicacao a cada 10 s (antes: 5 s), sem reiniciar.` e as leituras passam a chegar a cada 10 s, sem reiniciar o nó. | Aprovado (Imagem 36) | `RF030`, `RNF12` |
| **CT80** | Nó publicando a cada 10 s; MQTT Explorer conectado ao broker. | Publicar em `.../cmd`, uma por vez: `{"comando":"intervalo_publicacao","valor":99}`, `{"comando":"intervalo_publicacao"}` e `{"comando":"x"`. | Cada mensagem gera `[CMD REJEITADO]` com o motivo no Serial; o contador de rejeitados aumenta e o intervalo continua em 10 s. | Aprovado (Imagem 37) | `RF030`, `RNF06` |
| **CT81** | Nó conectado pelo hotspot, com comandos funcionando. | Desligar o hotspot por cerca de 30 s e religar. | Ao reconectar, o nó assina `.../cmd` de novo (a linha de assinatura reaparece no Serial) e volta a aceitar comandos. | Aprovado | `RF006`, `RNF04` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; O Quadro 52 reúne os casos complementares da Sprint 3, que verificam os dois LEDs, o botão com *debounce* por hardware, a ciência de alerta (`RF031`) e a remoção do cartão MicroSD com a telemetria ativa. O LED RGB já teve as cores de vazão verificadas na Seção 3.4.2 (`CT21` a `CT23`), e sua lógica não mudou nesta sprint. Os três estados do LED de conectividade foram conferidos durante o desenvolvimento do firmware (*issue* #97); os cinco casos têm execução formal prevista, com registro de evidência, antes do fechamento da sprint.

<div align="center">
<sup>Quadro 52 - Casos de teste complementares dos LEDs, do botão, da ciência de alerta e do cartão MicroSD (Sprint 3)</sup>
</div>

| CT# | Configuração do ambiente | Ação do usuário | Resposta esperada do sistema | Resultado | Requisitos |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **CT82** | Nó conectado ao broker pelo hotspot de celular, com o LED do `GPIO 26` aceso; Monitor Serial aberto. | Desligar os dados móveis do hotspot, mantendo o Wi-Fi; depois desligar o hotspot; por fim, religar o hotspot e os dados móveis. | Com a sessão MQTT aberta, o LED fica aceso fixo. Sem internet, a sessão cai em até cerca de 30 s (dois períodos de *keepalive* de 15 s) e o LED passa a piscar a 2 Hz (250 ms aceso e 250 ms apagado). Sem Wi-Fi, o LED apaga. Na volta da rede, o LED pisca enquanto só há Wi-Fi e fica aceso ao reconectar ao broker. Cada mudança gera no Serial a linha `[LED P26] Conectividade: ...` com o novo estado, e o LED RGB não muda de cor por causa da rede. | A executar | `RF041`, `RNF02`, `RNF03`, `RNF04` |
| **CT83** | Nó em operação, sessão MQTT estável e LCD na tela Wi-Fi; Monitor Serial aberto. | Pressionar e soltar o botão do `GPIO 32` oito vezes, com intervalos irregulares entre 0,3 s e 2 s. | Cada toque avança exatamente uma tela, na ordem Wi-Fi → Água → Energia → SD → Wi-Fi, completando duas voltas, sem telas puladas nem repetidas; o Serial registra uma linha `[BOTAO GPIO 32] Modo alterado manualmente para Tela N` por toque. | A executar | `RF039`, `RNF03` |
| **CT84** | Nó conectado; painel conectado; LCD na tela Água; fluxo lento contínuo (0,2 a 2,9 L/min) no `YF-S201`, com `Agua:LENTO` no LCD e LED RGB amarelo. | No painel, com o `user_id` `hank.almeida`, clicar em "Registrar ciência do alerta"; depois interromper o fluxo de água. | O Serial mostra `[CMD OK] ciencia_alerta por 'hank.almeida' em <data e hora UTC> \| alertas ativos: agua=LENTO energia=-`. O LCD exibe `CIENCIA ALERTA` / `por hank.almeida` por 3 s e volta à tela Água com `Agua:LENTO*`. O LED RGB fica branco por cerca de 1 s e volta ao amarelo, porque a ciência não apaga o alerta (`RN16`). Após 3 ciclos seguidos sem alerta, o `*` desaparece e o Serial registra `[CIENCIA] Encerrada`. | A executar | `RF031`, `RF039`, `RN16` |
| **CT85** | Nó conectado, sem alerta ativo (`Agua:PARADO` e corrente até 16 A); MQTT Explorer conectado ao broker. | Publicar em `.../cmd`, um por vez: `{"comando":"ciencia_alerta","user_id":"hank.almeida"}` e `{"comando":"ciencia_alerta","user_id":"Hank Almeida"}`. | O Serial mostra `[CMD REJEITADO] nao ha alerta ativo para dar ciencia` para o primeiro e `[CMD REJEITADO] valor fora da faixa ou invalido` para o segundo (`user_id` com maiúsculas e espaço); o contador de rejeitados da linha `[COMANDOS]` aumenta em 2, e o LCD e os LEDs não mudam. | A executar | `RF031`, `RN16`, `RNF06` |
| **CT86** | Nó conectado e publicando; painel conectado; LCD na tela SD com `SD:OK Gravando1s`. | Retirar o cartão MicroSD por 30 s e reinseri-lo. | Sem o cartão, o LCD mostra `SD:ERRO SemCabo!` / `RAM:#NNN P5..P23`, com o contador subindo uma unidade por segundo, e as 7 grandezas continuam chegando ao painel a cada 5 s. Ao reinserir, o firmware remonta o cartão em até 10 s e o LCD volta a `SD:OK Gravando1s`. | A executar | `RF040`, `RN26`, `RNF06` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; O Quadro 53 relaciona os elementos exigidos do protótipo com MQTT e I²C à montagem, às funções do firmware que os implementam e aos casos de teste que os verificam.

<div align="center">
<sup>Quadro 53 - Elementos do protótipo com MQTT e I²C, implementação no firmware e casos de teste</sup>
</div>

| Elemento | Implementação no protótipo | Funções e constantes do firmware | Casos de teste |
| :--- | :--- | :--- | :--- |
| ESP32 na protoboard com fios organizados | `ESP32-WROOM-32U` em protoboard de 830 pontos, com mapa furo a furo e código de cores dos condutores (Quadros 36 e 37 e Imagens 14 a 20) | Constantes `PIN_*` da seção 2 do firmware, com a coluna da protoboard de cada pino | `CT20` a `CT24` |
| Duas saídas informacionais em LEDs | LED RGB (`GPIO 4`, `16` e `17`) para a severidade das medições e LED de conectividade (`GPIO 26`) para o estado do Wi-Fi e do broker | `updateWaterAndStatusLed()`, `setRgbColorPwm()`, `updateConnectivityLed()`, `toggleConnectivityLed()` e `CONN_LED_BLINK_HALF_PERIOD_MS` | `CT21` a `CT23`, `CT82` e `CT84` |
| Entrada booleana por botão com *debounce* por hardware | Botão no `GPIO 32` com filtro RC de 10 kΩ e 2,2 µF (τ = 22 ms), lido sem *pull-up* interno | `onModeButtonISR()`, `BUTTON_ISR_DEBOUNCE_MS` e `pinMode(PIN_BTN_MODE, INPUT)` | `CT20` e `CT83` |
| Display com comunicação I²C | LCD 16x2 com módulo PCF8574 no endereço `0x27` (`GPIO 21` e `GPIO 22`), por meio do conversor de nível `LS1` | `detectLcdAddress()`, `checkLcdI2cHealth()` e `renderCurrentLcdScreen()` | `CT67`, `CT77` e `CT84` |
| Assinatura de tópico MQTT | `jll/prop-01/ESP32-T26-G05/cmd` em QoS 1, refeita a cada conexão, com validação de formato, tipo e faixa | `connectToMqttBroker()`, `onMqttMessageReceived()`, `parseCommandPayload()` e `executeCommand()` | `CT78` a `CT81`, `CT84` e `CT85` |
| Publicação em tópico MQTT | 7 grandezas em `jll/prop-01/ESP32-T26-G05/<grandeza>` e status em `.../status`, com *Last Will* | `publishReadingsIfDue()`, `collectSensorReadings()` e `buildReadingJson()` | `CT63` a `CT68` |
| Código com nomes descritivos, funções encapsuladas e comentários | Funções de responsabilidade única com cabeçalho `@brief`, constantes nomeadas para pinos, limites, tempos e tamanhos de *buffer*, e callback MQTT curto e sem `delay()`; compilação verificada com o pacote ESP32 3.3.12, sem avisos no código do projeto | Seções 1 a 13 do firmware | Revisão de código (`RNF13`) |
| Casos de teste objetivos de sucesso e de falha | 24 casos (`CT63` a `CT86`) com configuração do ambiente, ação do usuário, resposta esperada verificável e requisitos | - | Quadros 50, 51 e 52 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Evidências dos testes

&ensp;&ensp;&ensp; As Imagens 27 a 37 registram os testes com evidência visual. Para não repetir imagens equivalentes, o grupo registrou uma ou duas imagens por caso (painel, LCD ou Monitor Serial); os demais resultados foram conferidos durante a execução e estão descritos nos Quadros 50 e 51.

<div align="center">

**Imagem 27 - Nó e painel conectados ao EMQX Cloud com usuários distintos (`CT63`)**

<img src="../assets/evidencias/conexao-com-broker.png" alt="Lista de clientes do console do EMQX com o cliente ESP32-T26-G05 usando o usuário esp32-g5 e o cliente do painel usando o usuário painel-g5, ambos conectados" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 28 - Painel com as 7 leituras publicadas pelo nó e o registro das mensagens JSON (`CT65`)**

<img src="../assets/evidencias/publicacao-das-leituras.png" alt="Painel com os cartões de vazão, volume, corrente, tensão, potência aparente, consumo e RSSI e o registro de mensagens com o JSON de cada leitura" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 29 - Vazão lenta destacada em amarelo no painel (`CT67`)**

<img src="../assets/evidencias/fluxo-de-vazao-painel.png" alt="Painel com o cartão de vazão em 2,31 L/min destacado em amarelo e o nó online" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 30 - LCD indicando fluxo lento de água (`CT67`)**

<img src="../assets/evidencias/lcd-agua-lento.png" alt="LCD 16x2 exibindo Agua:LENTO e V: 0.6L/m C:0.1L" width="60%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 31 - Painel indicando ausência de dados recentes durante a queda de internet do nó (`CT71`)**

<img src="../assets/evidencias/painel-sem-dados.png" alt="Painel conectado ao broker exibindo sem dados recentes há 23 segundos" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 32 - Painel exibindo o nó `offline` pelo *Last Will* após a queda do Wi-Fi (`CT72`)**

<img src="../assets/evidencias/painel-offline.png" alt="Painel conectado ao broker com o status do nó offline e sem dados recentes há 31 segundos" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 33 - Corrente e potência marcadas como inválidas com o sensor desconectado (`CT77`)**

<img src="../assets/evidencias/painel-sem-sensor.png" alt="Painel com os cartões de corrente e potência aparente sem valor e qualidade invalida, e as demais grandezas válidas" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 34 - LCD indicando falha no sensor de corrente do `GPIO 34` (`CT77`)**

<img src="../assets/evidencias/lcd-erro-p34.png" alt="LCD 16x2 exibindo ERRO P34:0.55V e Ajustar 2x 10k" width="60%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 35 - Monitor Serial com a assinatura do tópico de comandos ao conectar (`CT78`)**

<img src="../assets/evidencias/ct78-serial-assinatura.png" alt="Monitor Serial com a linha de assinatura do tópico de comandos, a conexão ao broker e as 7 leituras publicadas" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 36 - Comando de intervalo aceito pelo nó sem reinício (`CT79`)**

<img src="../assets/evidencias/ct79-serial-cmd-ok.png" alt="Monitor Serial com a linha CMD OK alterando a publicação de 5 para 10 segundos" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 37 - Comando inválido rejeitado pelo nó, com o motivo da rejeição (`CT80`)**

<img src="../assets/evidencias/ct80-serial-rejeitados.png" alt="Monitor Serial com a linha CMD REJEITADO por JSON inválido e o nó seguindo com as publicações" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Observações da execução

&ensp;&ensp;&ensp; O tempo de 20 s até o `offline` (`CT73`) é coerente com o *keepalive* de 15 s do nó, já que o broker considera o cliente desconectado depois de 1,5 × *keepalive* sem resposta. Nos casos `CT63` a `CT77` a tensão saiu como `null` e `indisponivel`, o comportamento previsto quando o sensor de tensão está sem rede AC aplicada (`RN12`); nos casos de comando o sensor estava energizado e a tensão foi publicada com valor. O RSSI ficou entre −65 e −76 dBm, parte do tempo na faixa de atenção (`RN24`), sem afetar a publicação. No `CT72` o painel precisa estar em outra rede, senão cai junto com o nó. Enquanto o sensor de tensão está sem rede AC aplicada, a potência aparente e o consumo são calculados com a tensão nominal de referência de 220 V (Quadro 44) e a tensão é publicada como `indisponivel`, como mostra a Imagem 28.

&ensp;&ensp;&ensp; Das soluções que o Quadro 44 (Seção 3.4.2) programou para a Sprint 3, duas foram concluídas: a sincronização do relógio por NTP, que substituiu o tempo relativo nas mensagens publicadas (`CT66`), e a pilha MQTT sobre TLS com mensagens JSON (`CT63` a `CT65`). A curva de calibração própria do ADC continua pendente; até lá, o firmware usa `analogReadMilliVolts()`, que aplica a calibração de fábrica gravada no chip. O ensaio do sensor de tensão sob carga, previsto com transformador variável, ainda não tem registro formal, e a integração do BME280 e do GY-521 segue prevista para as próximas sprints.

&ensp;&ensp;&ensp; Com esses resultados, o protótipo fecha a Sprint 3 publicando as leituras e recebendo comandos pelo broker MQTT com TLS e credenciais próprias, mantendo o LCD I²C e o LED RGB da sprint anterior, agora acompanhados do LED de conectividade e do botão com *debounce* por hardware. Ele também se recupera sozinho de quedas de internet e de Wi-Fi e trata credenciais erradas, sensores desconectados e comandos inválidos sem travar.

### 3.4.4. Protótipo Físico do Projeto (online) (sprint 4)	

#### Diagramas de sequência UML dos fluxos do protótipo online

&ensp;&ensp;&ensp; Os fluxos de teste do protótipo online são descritos por diagramas de sequência da UML 2.5.1<sup>[61](#ref61)</sup>, que mostram, na ordem em que acontecem, as mensagens trocadas entre o usuário, o nó `ESP32-T26-G05`, o broker EMQX Cloud, o backend com o banco de dados e as interfaces web. As Figuras 5 a 8 cobrem os quatro fluxos principais: a telemetria periódica, a conexão com queda e reconexão, os comandos remotos válidos e a rejeição de comandos inválidos. Os diagramas seguem o comportamento do firmware [`teste_agua_lcd_rgb.ino`](../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino), do painel de bancada `src/dashboard/index.html` (removido na Sprint 5), do backend [`src/backend`](../src/backend) e do frontend [`src/frontend`](../src/frontend), usam os mesmos nomes de blocos das Figuras 2 e 3 (Seção 3.3.6) e têm os trechos do nó e do painel verificados em bancada nos casos de teste da Seção 3.4.3.

&ensp;&ensp;&ensp; Convenções usadas: o boneco representa um ator humano e cada caixa é uma linha de vida (*lifeline*); a seta cheia (`->>`) é uma mensagem síncrona; a seta aberta (`-)`) é uma mensagem assíncrona, típica do MQTT, em que quem publica não espera o assinante; a seta tracejada (`-->>`) é o retorno ou a confirmação (`CONNACK`, `SUBACK`, `PUBACK`); e a seta com `x` indica uma tentativa que falhou. Os fragmentos combinados `loop` (repetição), `alt`/`else` (alternativas mutuamente exclusivas), `opt` (trecho que só ocorre se a condição for verdadeira) e `par`/`and` (trechos que ocorrem em paralelo) delimitam as condições de cada trecho, e os números indicam a ordem das mensagens.

<div align="center">
<sup>Figura 5 - Diagrama de sequência da telemetria periódica do nó às interfaces web</sup>
</div>

<div align="center">
<img src="../assets/uml/uml_seq_01_telemetria.svg" alt="Diagrama de sequência UML da telemetria periódica: o ESP32 lê os sensores, atualiza LCD, LED e cartão SD, publica 9 grandezas no EMQX Cloud, e o broker entrega em paralelo ao painel de bancada e ao backend, que valida, grava no SQLite e envia ao frontend" width="100%">
</div>

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026). Fonte editável em <a href="outros/uml_seq_01_telemetria.mmd"><code>document/outros/uml_seq_01_telemetria.mmd</code></a>.</sup>
</div>

&ensp;&ensp;&ensp; Na Figura 5, o nó lê os cinco sensores a cada ciclo do `loop()`: água e energia por pulsos e ADC, temperatura (e umidade, no `BME280`) por I²C e vibração por interrupção no `GPIO 27`. Em seguida, classifica a qualidade de cada leitura (`RF003`) e atualiza o LCD (incluindo a tela Ambiente), o LED RGB e o cartão MicroSD sem depender da rede. Um sensor solto gera leitura `invalida` (ou `indisponivel`, no caso do sensor de temperatura), nunca 0 (`RN12`). A cada intervalo de publicação, e só com a sessão MQTT ativa, o nó publica 9 grandezas em JSON com QoS 0 (`RF005`, `RF006`): vazão, volume, corrente, tensão, potência, consumo, RSSI, temperatura (°C) e vibração (taxa de disparos em pulsos/s). A umidade não é publicada, porque o BMP280 da bancada não a mede. O broker entrega as leituras em paralelo (`par`) ao painel de bancada e ao backend, que assina `jll/#` com credencial própria (`RN19`), confere formato e cadastro (`RN01`, `RN04`), grava a leitura no SQLite (`RF007`, `RF009`), avalia as regras de alerta (`RF020`, `RN07`) e entrega leituras e alertas ao frontend por HTTP/JSON ou SSE. Mensagens fora do contrato são registradas com o motivo, sem interromper as demais (`RF008`). Os trechos do nó e do painel correspondem aos `CT65` a `CT70` e ao `CT77`, e o fluxo até o backend corresponde aos `CT87` a `CT91`, `CT95` a `CT97` e `CT103`.

<div align="center">
<sup>Figura 6 - Diagrama de sequência da conexão ao broker, queda do Wi-Fi e reconexão</sup>
</div>

<div align="center">
<img src="../assets/uml/uml_seq_02_conexao_falha.svg" alt="Diagrama de sequência UML da conexão TLS ao broker com Last Will, queda do Wi-Fi com publicação do status offline e alerta do watchdog, e reconexão automática com espera crescente" width="100%">
</div>

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026). Fonte editável em <a href="outros/uml_seq_02_conexao_falha.mmd"><code>document/outros/uml_seq_02_conexao_falha.mmd</code></a>.</sup>
</div>

&ensp;&ensp;&ensp; Na Figura 6, o nó abre a sessão por TLS com usuário próprio (`RN19`, `RNF15`) e registra o *Last Will* `offline` já no `CONNECT`. Em seguida, assina o tópico de comandos e publica `online` como mensagem retida. Quando o Wi-Fi cai, o nó encerra a sessão sem `DISCONNECT`, justamente para que o broker publique o *Last Will* após 1,5 × o *keepalive* de 15 s, e continua lendo, exibindo e gravando localmente (`RNF06`). O status `online` e o *Last Will* `offline` chegam ao painel e ao backend, que atualiza a situação do dispositivo no banco. Se o nó passa mais de 3 intervalos sem enviar leituras, o *watchdog* do backend abre um alerta de falta de comunicação (`RN11`), encerrado quando as leituras voltam. A reconexão é automática (`RNF04`): primeiro o Wi-Fi, depois o broker, com espera que dobra a cada falha até 60 s e nova assinatura de `.../cmd` a cada sessão. Os fluxos verificados correspondem aos `CT63`, `CT64`, `CT71` a `CT75`, `CT78` e `CT81` e, do lado do backend, aos `CT92` e `CT100` a `CT102`. A queda do hotspot descrita no `CT82` da Sprint 3 foi executada nesta sprint pelo `CT92`.

<div align="center">
<sup>Figura 7 - Diagrama de sequência dos comandos remotos de intervalo e de ciência do alerta</sup>
</div>

<div align="center">
<img src="../assets/uml/uml_seq_03_comando_remoto.svg" alt="Diagrama de sequência UML dos comandos remotos: intervalo de publicação e ciência do alerta enviados pelo painel ou pelo frontend, publicados em cmd com QoS 1 e aplicados ou rejeitados pelo nó" width="100%">
</div>

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026). Fonte editável em <a href="outros/uml_seq_03_comando_remoto.mmd"><code>document/outros/uml_seq_03_comando_remoto.mmd</code></a>.</sup>
</div>

&ensp;&ensp;&ensp; Na Figura 7, o usuário envia o comando por um de dois caminhos. Pelo painel de bancada, o próprio painel valida o valor e publica em `.../cmd`. Pelo frontend, o intervalo é enviado pela tela Comandos (`POST /api/devices/ESP32-T26-G05/commands`) e a ciência pelo botão "Registrar ciência" do chamado (`POST /api/alerts/{id}/ack`). O backend confere a sessão, o perfil e o escopo do usuário (`RF012`, `RF013`), valida o comando, grava-o no SQLite e só então o publica no broker; na ciência, o `user_id` publicado é o do token, e não um valor digitado (`RN18`). Nos dois casos a publicação usa QoS 1 e sem *retain*, e o QoS 1 obriga a confirmação (`PUBACK`) nos dois trechos, de quem publica ao broker e do broker ao nó. O comando `intervalo_publicacao` altera a cadência sem reiniciar o nó (`RF030`). O comando `ciencia_alerta` só é aceito com alerta ativo e ainda sem ciência, e dá retorno local no LCD e no LED sem apagar o alerta (`RF031`, `RN16`). O fluxo de intervalo corresponde aos `CT79`, `CT93`, `CT98` e `CT99`, e a ciência aceita aos `CT94` e `CT99`. A ciência com vazão lenta descrita no `CT84` da Sprint 3 foi executada pelo `CT94`, e a recusa por falta de alerta prevista no `CT85` foi observada na repetição do `CT94`.

<div align="center">
<sup>Figura 8 - Diagrama de sequência da rejeição de comandos inválidos</sup>
</div>

<div align="center">
<img src="../assets/uml/uml_seq_04_comando_invalido.svg" alt="Diagrama de sequência UML da rejeição de comandos inválidos pelo firmware: payload vazio ou grande, JSON incompleto, campo ausente, valor fora da faixa, user_id inválido e comando desconhecido" width="100%">
</div>

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026). Fonte editável em <a href="outros/uml_seq_04_comando_invalido.mmd"><code>document/outros/uml_seq_04_comando_invalido.mmd</code></a>.</sup>
</div>

&ensp;&ensp;&ensp; Na Figura 8, um cliente MQTT externo publica mensagens fora do contrato, que o painel e o backend não deixariam enviar. O nó confirma o recebimento (`PUBACK`), mas o analisador próprio do firmware rejeita a mensagem e registra o motivo no Serial, sem alterar o intervalo, a ciência ou a publicação (`RNF06`). Esse fluxo corresponde ao `CT80`; o envio com `user_id` fora do formato está descrito no `CT85` da Sprint 3. A validação equivalente feita pelo backend antes de publicar é verificada nos `CT93` e `CT98`.

#### Montagem usada nos testes do protótipo online

&ensp;&ensp;&ensp; Os testes desta seção usaram a mesma bancada da Sprint 3, com o ESP32 na protoboard e os fios organizados por função, como mostra o esquema de ligações da Seção 3.3.6. Na Sprint 4, entraram o BMP280, no mesmo barramento I²C do LCD 16x2, e o HW-072, no `GPIO 27`. O nó publica as 9 grandezas nos tópicos `jll/prop-01/ESP32-T26-G05/<grandeza>` e assina `jll/prop-01/ESP32-T26-G05/cmd`, por onde recebe os comandos de intervalo e de ciência.

&ensp;&ensp;&ensp; O técnico interage com o nó pelo botão do `GPIO 32`, que tem duas funções diferentes. Na inicialização, o nó para em cada etapa (boas-vindas, cartão SD, água, energia e Wi-Fi) e só avança quando o técnico aperta o botão, o que permite conferir cada etapa antes de o nó começar a publicar. Depois da inicialização, o mesmo botão troca a tela do LCD entre as cinco telas (Wi-Fi, Água, Energia, SD e Ambiente); as telas nunca mudam sozinhas. Além do toque curto, o botão aceita um toque longo: segurar entre 3 s e 5 s e soltar liga ou desliga a luz de fundo do LCD, sem trocar a tela. O firmware mede o tempo entre apertar e soltar para separar os dois gestos. O firmware também detecta o botão preso em nível baixo por mais de 5 s e mostra `Botao Preso GND!` no LCD. As saídas são o LCD, o LED RGB, que mostra o estado da água e as falhas, e o LED vermelho do `GPIO 26`, que mostra a conexão.

#### Casos de teste do protótipo online

&ensp;&ensp;&ensp; Continuando a numeração da Seção 3.4.3 (`CT63` a `CT86`), esta seção define **17 casos de teste, de `CT87` a `CT103`**, divididos em dois grupos.

- **Casos de bancada (`CT87` a `CT94`, Quadro 55):** verificam o fluxo real nó → EMQX Cloud → backend → frontend, com os sensores de temperatura e vibração da Sprint 4.
- **Casos automatizados do backend (`CT95` a `CT103`, Quadro 56):** executam a suíte de testes de `src/backend/tests`, que sobe um broker MQTT 3.1.1 local e um banco SQLite próprio para provocar as situações de falha difíceis de reproduzir em bancada, como payloads malformados, queda do broker e certificado TLS.

&ensp;&ensp;&ensp; Os dois grupos cobrem sucesso e falha nos quatro pontos críticos do protótipo online: sensor desconectado, payload inválido, perda de conexão e comando remoto. O Quadro 54 descreve o ambiente, e o Quadro 57 liga cada ponto aos casos e aos diagramas de sequência das Figuras 5 a 8.

<div align="center">
<sup>Quadro 54 - Ambiente de teste do protótipo online</sup>
</div>

| Item | Configuração |
| :--- | :--- |
| Nó IoT | Montagem do Quadro 49 (Seção 3.4.3), mais o sensor de temperatura no barramento I²C do LCD (`GPIO 21` e `GPIO 22`, endereço `0x76`; na bancada, o módulo é um BMP280, Chip ID `0x58`) e o sensor de vibração HW-072 com a saída digital no `GPIO 27` |
| Firmware | [`teste_agua_lcd_rgb.ino`](../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino) com as entregas das *issues* #159 e #164: identifica BME280 ou BMP280 pelo Chip ID e publica **9 grandezas** por ciclo. Às 7 da Sprint 3 somam-se `temperatura` (°C, sensor `S1`) e `vibracao` (taxa de disparos em pulsos/s, sensor `S4`). Rede e broker vão no `secrets.h`, fora do repositório (`RNF12`). |
| Broker | EMQX Cloud (plano *Serverless*), com MQTT sobre TLS na porta 8883 para o nó e o backend e WebSocket TLS na porta 8084 para o painel (`RNF15`). Há três usuários distintos: `esp32-g5` (nó), `painel-g5` (painel) e `backend-g5` (backend) (`RN19`). |
| Backend | [`src/backend`](../src/backend) iniciado com `npm start` na porta 3001. O `.env` é criado a partir do [`.env.example`](../src/backend/.env.example), com `MQTT_BROKER_URL` em `mqtts://`, assinatura de `jll/#` em QoS 1, validação estrita do certificado (`MQTT_REJECT_UNAUTHORIZED=true`) e banco SQLite em modo WAL em `data/iot_jll.sqlite` |
| Frontend | [`src/frontend`](../src/frontend) iniciado com `npm run dev` e `VITE_API_URL` apontando para o backend, para que use a API real em vez dos dados simulados |
| Testes automatizados | `node --test --test-reporter=spec tests/*.test.js` (equivalente a `npm test`), executado em 02/12/2026 com Node.js 24.13.0 no Windows 11. Os testes sobem um broker MQTT 3.1.1 local em memória, por TCP e por TLS com certificado temporário, e um banco SQLite em memória ou em arquivo temporário, sem acessar o EMQX Cloud. |
| Ferramentas | Monitor Serial do Arduino IDE (115200 baud), console do EMQX (lista de clientes), MQTT Explorer (assinatura de `jll/prop-01/ESP32-T26-G05/#` e envio de mensagens fora do contrato) e requisições à API com `Invoke-RestMethod` no PowerShell, autenticadas com o token de `POST /api/auth/login` |
| Pré-condição comum | Backend conectado ao broker (`GET /health` com `mqtt.connected` e `mqtt.subscribed` iguais a `true`); nó ligado, com as telas de inicialização confirmadas pelo botão do `GPIO 32` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

<div align="center">
<sup>Quadro 55 - Casos de teste de bancada do protótipo online (Sprint 4)</sup>
</div>

| CT# | Pré-condições | Passos | Resultado esperado | Resultado obtido | Fluxo UML | Requisitos |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **CT87** | Nó em bancada com o BMP280 e o HW-072 ligados; Monitor Serial aberto. | 1. Ligar o nó. 2. Aguardar o primeiro relatório `[TELEMETRIA]` no Serial. | O Serial identifica o sensor (`[AMBIENTE] BMP280 inicializado no endereco I2C 0x76`) e mostra temperatura `valida`, umidade `indisponivel (BMP280)` e vibração `valida`, com status `NORMAL` e taxa em pulsos/s. | Aprovado em 02/12/2026: temperatura de 27,6 °C `valida`, umidade `indisponivel` e vibração `valida`, `NORMAL`, 0,8 pulsos/s (Imagem 38) | Figura 5 | `RF001`, `RF003`, `RN12` |
| **CT88** | Nó em operação; LCD na tela Ambiente (Modo 4). | 1. Deixar o HW-072 em repouso por 10 s. 2. Dar toques leves e espaçados na protoboard por 10 s. 3. Agitar o módulo continuamente por 10 s. | O LCD mostra `T:` com a temperatura e `U:--.-%`. Na linha de vibração aparece `Vib:NORM`, depois `Vib:LEVE` (de 1 a 4 pulsos/s) e por fim `Vib:ALTA` (5 pulsos/s ou mais), com a taxa em Hz. O Serial acompanha com `NORMAL`, `VIBRACAO_LEVE` e `VIBRACAO_ALTA`. | Aprovado em 03/12/2026: ao agitar o módulo, o LCD mostrou `T:27.1C U:--.-%` e `Vib:ALTA 87.0Hz` (Imagem 40); em repouso, o Serial registrou `Status: NORMAL` com 0,0 pulsos/s (Imagem 41) | Figura 5 | `RF001`, `RF037`, `RF039` |
| **CT89** | Nó desligado; Monitor Serial aberto; backend conectado ao broker. | 1. Soltar o jumper de SDA do módulo BMP280, mantendo o LCD no barramento. 2. Ligar o nó e observar dois ciclos de publicação. 3. Desligar o nó, reconectar o jumper e ligá-lo de novo. | Na inicialização, o Serial mostra `[ERRO I2C AMBIENTE] Sensor desconectado! Leituras marcadas como indisponivel.` A mensagem `.../temperatura` sai com `valor: null` e `qualidade: "indisponivel"`, nunca 0, e as outras 8 grandezas seguem publicadas. Com o sensor reconectado, a temperatura volta a `valida`. | Aprovado em 03/12/2026: o Serial mostrou `[ERRO I2C AMBIENTE] Sensor desconectado! Leituras marcadas como indisponivel.` e `Temp = indisponivel`, com as demais leituras normais (Imagem 41). A temperatura foi publicada com `"valor":null` (Imagem 42) e gravada no backend como `null` e `indisponivel`. Com o sensor reconectado, o LCD voltou a mostrar a temperatura (Imagem 40) | Figura 5 | `RF001`, `RF003`, `RN12`, `RNF06` |
| **CT90** | Nó conectado ao broker com intervalo padrão de 5 s; MQTT Explorer assinando `jll/prop-01/ESP32-T26-G05/#`. | 1. Observar a publicação por 1 minuto. 2. Abrir as mensagens de `.../temperatura` e `.../vibracao`. | O Serial mostra `[MQTT] 9/9 leituras publicadas neste ciclo.` a cada 5 s. As 9 grandezas chegam ao broker em JSON com os campos obrigatórios (`device_id`, `sensor_id`, `grandeza`, `valor`, `unidade`, `timestamp`, `qualidade`), com `unidade: "°C"` em `S1` e `unidade: "pulsos/s"` em `S4`. | Aprovado em 03/12/2026: `[MQTT] 9/9 leituras publicadas neste ciclo.`, com `.../temperatura` em `°C` e `.../vibracao` em `pulsos/s` e o broker `CONECTADO` (Imagem 42) | Figura 5 | `RF005`, `RF006`, `RN04`, `RNF23` |
| **CT91** | Pré-condição comum; nó publicando há pelo menos 1 minuto. | 1. Autenticar como `beatriz.nogueira`. 2. Consultar `GET /api/devices/ESP32-T26-G05/latest`. 3. Repetir a consulta 10 s depois. 4. Consultar `GET /api/devices/ESP32-T26-G05/readings?grandeza=temperatura&limit=10`. | O retorno traz as 9 grandezas, incluindo `temperatura` e `vibracao`, com o mesmo `valor`, `qualidade` e `timestamp` do JSON publicado. Os `timestamp`s avançam entre as duas consultas, e o histórico de temperatura lista as leituras gravadas no SQLite em ordem cronológica. | Aprovado em 03/12/2026: a API retornou as 9 grandezas, com unidade e qualidade, incluindo `temperatura` e `vibracao` (Imagem 43). O avanço das leituras foi conferido no SQLite, em `timestamp_coleta` (03:00:01, 03:00:10 e 03:00:16 UTC) | Figura 5 | `RF007`, `RF009`, `RF015`, `RN04` |
| **CT92** | Pré-condição comum; nó conectado pelo hotspot de celular; backend e frontend em outra rede. | 1. Desligar o hotspot. 2. Aguardar 60 s. 3. Religar o hotspot. 4. Consultar `GET /api/devices/ESP32-T26-G05` e `GET /api/alerts?deviceId=ESP32-T26-G05`. | Em até cerca de 22 s o broker publica o *Last Will* e o dispositivo passa a `offline`. Depois de 3 intervalos sem leitura (15 s no intervalo padrão), o *watchdog* abre um único alerta de falta de comunicação. Com a rede de volta, o nó reconecta, o status volta a `online`, as leituras voltam a ser gravadas e o alerta é encerrado. | Aprovado em 03/12/2026: o *watchdog* abriu um único alerta `sem_comunicacao` (id 46) às 23:49:43 e o encerrou às 23:53:55, quando o nó voltou; o dispositivo voltou a `online` (Imagens 44 a 46). O estado `offline` intermediário não foi registrado em imagem | Figura 6 | `RF006`, `RF014`, `RF043`, `RN11`, `RNF04` |
| **CT93** | Pré-condição comum; Monitor Serial aberto; nó publicando a cada 5 s. | 1. Autenticar como `beatriz.nogueira`. 2. Enviar `POST /api/devices/ESP32-T26-G05/commands` com `{"comando":"intervalo_publicacao","valor":10}`. 3. Enviar o mesmo comando com `"valor":90`. | O primeiro envio retorna `201`, com o comando no estado `publicado`; o Serial mostra `[CMD OK] intervalo_publicacao: publicacao a cada 10 s (antes: 5 s)` e os `timestamp`s gravados no backend passam a avançar de 10 em 10 s. O segundo envio retorna `422`, nada é publicado em `.../cmd` e o intervalo continua em 10 s. | Aprovado em 03/12/2026: o primeiro envio retornou o comando `publicado`, e o de 90 s retornou `HTTP 422` (Imagem 47). O Serial mostrou `[CMD OK] intervalo_publicacao: publicacao a cada 10 s (antes: 5 s), sem reiniciar.` e `Aceitos: 1` (Imagem 48). Em 04/12/2026, o mesmo comando foi enviado pela tela Comandos do frontend, que o listou como `Enviado ao nó` e passou a mostrar o intervalo vigente de 10 s (Imagem 49) | Figura 7 | `RF030`, `RF013`, `RNF12` |
| **CT94** | Pré-condição comum; LCD na tela Água; fluxo lento contínuo (0,2 a 2,9 L/min) no `YF-S201` por pelo menos 3 leituras, com `Agua:LENTO` no LCD, LED RGB amarelo e alerta de atenção de vazão aberto no backend. | 1. No frontend, entrar como `hank.almeida`. 2. Abrir o alerta de vazão e registrar a ciência. 3. Consultar `GET /api/alerts?deviceId=ESP32-T26-G05`. | O alerta passa a `ciente`, com `hank.almeida` e o horário registrados, e o backend publica `{"comando":"ciencia_alerta","user_id":"hank.almeida"}` em `.../cmd`. O nó mostra `CIENCIA ALERTA` / `por hank.almeida` por 3 s e volta à tela com `*`; o LED RGB continua na cor do alerta, porque a ciência não encerra o alerta. | Aprovado em 03/12/2026: o alerta de vazão (id 43, 2,96 L/min, `atencao`) recebeu a ciência de `hank.almeida` às 23:47:32, e o backend publicou `ciencia_alerta` no mesmo segundo (Imagem 46). Em 04/12/2026 o caso foi repetido para registrar o LCD, que mostrou `CIENCIA ALERTA` / `por hank.almeida` (Imagem 50), e o chamado passou a `Ciente: hank.almeida` no frontend, com o aviso de envio ao nó (Imagem 51) | Figura 7 | `RF021`, `RF031`, `RN16`, `RN18` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; Os casos do Quadro 56 correspondem a testes da suíte automatizada do backend. O nome de cada teste aparece entre aspas na coluna Passos, como mostra a Imagem 39. Cada teste monta o próprio cenário (broker local, banco e usuários de *seed*), executa as requisições e confere o resultado com asserções, de modo que o resultado esperado de cada caso é exatamente o que o teste verifica.

<div align="center">
<sup>Quadro 56 - Casos de teste automatizados do backend do protótipo online (Sprint 4)</sup>
</div>

| CT# | Pré-condições | Passos | Resultado esperado | Resultado obtido | Fluxo UML | Requisitos |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **CT95** | Broker MQTT local exigindo o usuário `backend-g5`; banco com o dispositivo `ESP32-T26-G05` cadastrado. | Teste "integração completa MQTT <-> Backend <-> SQLite <-> SSE": publicar no broker `temperatura` (27,6 °C), `vibracao` (3,2 pulsos/s) e `vazao` (22,5 L/min) no formato do firmware. | O backend conecta com credencial própria e assina `jll/#` em QoS 1; `/health` informa `connected` e `subscribed` sem expor a senha. As três leituras são gravadas com valor e unidade corretos, o status `online` chega ao frontend pelo SSE, a vazão acima de 18 L/min abre um alerta e o *Last Will* `offline` muda a situação do dispositivo no banco. | Aprovado em 02/12/2026 (Imagem 39) | Figura 5 | `RF007`, `RF009`, `RF014`, `RF020`, `RN19` |
| **CT96** | Banco com *seed*; ponte MQTT ativa. | Testes "MQTT audita payloads malformados/divergentes" e "rejeita e audita mensagens malformadas e dispositivos não cadastrados": enviar JSON quebrado, JSON com a `grandeza` diferente do tópico e leitura de um `device_id` não cadastrado. | Nenhuma das três leituras é gravada. Cada uma fica em `mensagens_rejeitadas` com o motivo (`invalid_json`, `topic_payload_mismatch` e `RN01`) e gera um evento `mensagem_rejeitada`. Mensagens do próprio tópico `.../cmd` são ignoradas pela ingestão. | Aprovado em 02/12/2026 (Imagem 39) | Figura 5 | `RF008`, `RN01`, `RN04` |
| **CT97** | Banco com *seed*. | Teste "preserva valor null em leituras indisponíveis (RN12) e rejeita zero falso": gravar tensão `indisponivel` com `valor: null` e depois com `valor: 0`. | A leitura com `null` é aceita e guardada como `null`. A leitura `indisponivel` com valor 0 é rejeitada com o motivo `RN12`, sem substituir a anterior. | Aprovado em 02/12/2026 (Imagem 39) | Figura 5 | `RF003`, `RF009`, `RN12` |
| **CT98** | Servidor HTTP com o despachante de comandos; usuários `beatriz.nogueira` (gestora) e `hank.almeida` (técnico). | Teste "POST/GET /api/devices/:id/commands e PATCH /status validam faixa (1..60 s), RBAC, persistem e disparam dispatcher": enviar intervalo de 90 s, depois de 15 s e, por fim, a ciência de um alerta crítico. | O intervalo de 90 s retorna `422` e não é despachado. O de 15 s retorna `201`, com o estado `publicado`, payload `{"comando":"intervalo_publicacao","valor":15}` e o novo intervalo gravado no dispositivo. A ciência retorna `201`, e os dois comandos ficam no histórico. | Aprovado em 02/12/2026 (Imagem 39) | Figuras 7 e 8 | `RF030`, `RF031` |
| **CT99** | Broker local; dois usuários autenticados; alerta de vazão ativo. | No mesmo teste do `CT95`, enviar `intervalo_publicacao` pela API e registrar a ciência do alerta por `POST /api/alerts/:id/ack`. | O broker recebe os dois comandos em `jll/prop-01/ESP32-T26-G05/cmd` com QoS 1: `{"comando":"intervalo_publicacao","valor":15}` e `{"comando":"ciencia_alerta","user_id":"hank.almeida"}`, este com o usuário do token, e não um valor digitado. | Aprovado em 02/12/2026 (Imagem 39) | Figura 7 | `RF030`, `RF031`, `RN16`, `RN18` |
| **CT100** | Ponte MQTT conectada a um broker local com reconexão rápida. | Teste "MQTT audita payloads malformados/divergentes, aplica anti-flood por dispositivo e reconecta automaticamente após queda": derrubar todas as conexões do broker. | O backend detecta a queda, reconecta sozinho e assina `jll/#` de novo, sem reiniciar. No mesmo teste, a quarta mensagem do mesmo dispositivo dentro de 1 s é descartada pelo limite anti-*flood*. | Aprovado em 02/12/2026 (Imagem 39) | Figura 6 | `RF006`, `RNF04` |
| **CT101** | Banco com o dispositivo publicando a cada 5 s; relógio simulado. | Teste "watchdog ativo detecta sem_comunicacao (> 3x intervalo)": avançar o relógio além de 3 intervalos sem leitura e depois enviar uma nova leitura. | Com 10 s sem leitura, nada muda. Com 20 s (mais que 3 × 5 s), o dispositivo passa a `sem_comunicacao` e um alerta é aberto; uma nova verificação não abre outro. Com a nova leitura, o alerta é encerrado e fica no histórico. | Aprovado em 02/12/2026 (Imagem 39) | Figura 6 | `RF043`, `RN11`, `RN15` |
| **CT102** | Broker local TLS com certificado temporário gerado pelo OpenSSL. | Teste "cliente MQTT suporta transporte criptografado TLS 1.2+ (mqtts://) com validação estrita de CA": conectar com `rejectUnauthorized: true` e a CA do certificado. | A sessão é aberta em `mqtts`, a assinatura é confirmada e um comando QoS 1 é publicado e recebido pelo broker. | Aprovado em 02/12/2026 (Imagem 39) | Figura 6 | `RF006`, `RNF15` |
| **CT103** | Banco SQLite em arquivo. | Testes "valida 100% do banco SQLite em disco", "valida constraints diretas no nível SQL" e "valida durabilidade em disco após fechar/reabrir". | O banco abre em modo WAL, com chaves estrangeiras ativas e integridade `ok`. As restrições recusam sensor de dispositivo inexistente, valor 0 em leitura `indisponivel`, intervalo fora de 1 a 60 s e leitura duplicada no mesmo `timestamp`. A leitura gravada continua no banco depois de fechá-lo e reabri-lo, e um segundo leitor consegue consultá-la enquanto o banco está aberto. | Aprovado em 02/12/2026 (Imagem 39) | Figura 5 | `RF009`, `RN01`, `RN12`, `RN17`, `RNF18` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;&ensp;&ensp; O Quadro 57 confere a cobertura dos quatro pontos críticos do protótipo online, em sucesso e em falha, juntando os casos desta seção aos da Seção 3.4.3, que continuam válidos para o firmware atual.

<div align="center">
<sup>Quadro 57 - Cobertura dos casos de teste do protótipo online por situação de sucesso e de falha</sup>
</div>

| Situação | Sucesso | Falha | Fluxo UML |
| :--- | :--- | :--- | :---: |
| Leitura de temperatura e vibração | `CT87` e `CT88` (leitura local); `CT90` e `CT91` (publicação e gravação) | `CT89` (sensor de temperatura desconectado) | Figura 5 |
| Sensor desconectado | `CT89` (reconexão do sensor de temperatura) | `CT89`; `CT77` (sensor de corrente, Sprint 3) | Figura 5 |
| Publicação e ingestão no backend | `CT90`, `CT91` e `CT95` | `CT96` (JSON inválido, tópico divergente e dispositivo não cadastrado); `CT97` (zero falso em leitura indisponível) | Figura 5 |
| Persistência | `CT91`, `CT95` e `CT103` | `CT97` e `CT103` (restrições do banco) | Figura 5 |
| Perda de conexão | `CT92` e `CT100` (reconexão automática do nó e do backend) | `CT92` (*Last Will* e alerta de falta de comunicação); `CT101` (*watchdog*); `CT71` a `CT73` (Sprint 3) | Figura 6 |
| Segurança da comunicação | `CT95` e `CT102` (credencial própria e TLS) | `CT74` e `CT76` (senha errada, Sprint 3) | Figura 6 |
| Comando remoto | `CT93`, `CT94`, `CT98` e `CT99` | `CT93` e `CT98` (intervalo de 90 s recusado pela API); `CT80` (comandos inválidos recusados pelo nó, Sprint 3) | Figuras 7 e 8 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Situações de uso por perfil

&ensp;&ensp;&ensp; O Quadro 58 traduz os casos de teste em situações de uso das personas da Seção 3.2: o técnico Hank Almeida, a gestora Beatriz Nogueira e a analista de sustentabilidade Alice Fritz. Cada linha mostra a ação do usuário ou o evento no prédio, a resposta do sistema e se a situação é de sucesso ou de falha tratada.

<div align="center">
<sup>Quadro 58 - Situações de uso do protótipo online por perfil, com ação do usuário e resposta do sistema</sup>
</div>

| Perfil | Situação | Ação do usuário ou evento | Resposta do sistema | Tipo | Casos e evidências |
| :--- | :--- | :--- | :--- | :---: | :--- |
| Hank (técnico) | Vazamento lento em um ponto de água | Fluxo contínuo abaixo de 3 L/min no `YF-S201` | O LCD mostra `LENTO` e o LED RGB fica amarelo; depois de 3 leituras, o backend abre um alerta de atenção (`RN08`), que aparece em Chamados | Sucesso | `CT94`; Imagem 51 |
| Hank (técnico) | Registro de que o alerta foi visto | Clicar em "Registrar ciência" no chamado | O chamado passa a `Ciente: hank.almeida`; o backend publica `ciencia_alerta` em `.../cmd`, e o nó mostra `CIENCIA ALERTA` / `por hank.almeida` e pisca o LED RGB em branco, sem apagar o alerta (`RN16`) | Sucesso | `CT94`; Imagens 46, 50 e 51 |
| Hank (técnico) | Ciência enviada quando a condição já passou | A vazão cai para menos de 0,2 L/min antes de o comando chegar ao nó | O nó recusa com `nao ha alerta ativo para dar ciencia` e mantém o estado; o registro da plataforma continua | Falha tratada | `CT94` (observações; caso previsto no `CT85` da Sprint 3) |
| Beatriz (gestora) | Acompanhamento do prédio | Abrir a tela Início do Prédio Paulista | A tela mostra o nó `Online`, as grandezas válidas, os alertas ativos e a última leitura; sensores sem leitura válida aparecem em cinza, como `Indisponível` | Sucesso | `CT91`; Imagem 52 |
| Beatriz (gestora) | Ajuste da cadência de envio | Aplicar o intervalo de 10 s na tela Comandos | O backend valida e publica o comando; o nó aplica sem reiniciar, e a lista de últimos comandos registra quem enviou e quando | Sucesso | `CT93`; Imagens 48 e 49 |
| Beatriz (gestora) | Intervalo fora da faixa | Enviar intervalo de 90 s | A API recusa com `HTTP 422` e nada é publicado; o nó mantém o intervalo anterior | Falha tratada | `CT93` e `CT98`; Imagem 47 |
| Hank e Beatriz | Queda da internet da bancada | O hotspot do nó é desligado por 60 s | O *watchdog* abre um alerta de falta de comunicação (`RN11`); com a rede de volta, o nó reconecta e o alerta é encerrado | Falha tratada | `CT92` e `CT101`; Imagens 44 a 46 |
| Hank e Beatriz | Sensor de temperatura desconectado | O BMP280 é solto do barramento I²C | O nó publica a temperatura como `null` e `indisponivel`, nunca 0 (`RN12`), e as outras grandezas seguem normais | Falha tratada | `CT89` e `CT97`; Imagens 41 e 42 |
| Alice (sustentabilidade) | Relatório ESG/LEED do prédio | Escolher o prédio e o período e exportar o CSV | A tela mostra consumo de energia e água, EUI, WUI, cobertura de leitura e a comparação entre prédios | Demonstração (dados simulados) | Imagem 53 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

#### Evidências dos testes do protótipo online

<div align="center">

**Imagem 38 - Monitor Serial com a leitura de temperatura do BMP280 e de vibração do HW-072 (`CT87`)**

<img src="../assets/evidencias/i2c-bmp280-hw072-serial.jpg" alt="Monitor Serial com o relatório de telemetria: BMP280 no endereço I2C 0x76 com temperatura de 27,6 °C válida e umidade indisponível, e HW-072 no GPIO 27 com qualidade válida, status NORMAL e taxa de 0,8 pulsos por segundo" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 39 - Execução da suíte de testes automatizados do backend, com 29 testes aprovados (`CT95` a `CT103`)**

<img src="../assets/evidencias/ct-backend-testes-automatizados.png" alt="Terminal do PowerShell com o Node.js 24.13.0 executando node --test na pasta src/backend: 29 testes aprovados, nenhuma falha e nenhum ignorado, incluindo a integração MQTT com o SQLite, a rejeição de payloads malformados, a reconexão após queda do broker, o watchdog de falta de comunicação e o TLS com validação de CA" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 40 - LCD na tela Ambiente com a temperatura do BMP280 e vibração alta no HW-072 (`CT88`)**

<img src="../assets/evidencias/ct88-lcd-vibracao-alta.jpg" alt="LCD 16x2 exibindo T:27.1C U:--.-% na primeira linha e Vib:ALTA 87.0Hz na segunda" width="60%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 41 - Monitor Serial com o sensor de temperatura desconectado do barramento I²C (`CT89`)**

<img src="../assets/evidencias/ct89-serial-sensor-desconectado.png" alt="Monitor Serial com as linhas ERRO I2C AMBIENTE Sensor desconectado e Nenhum dispositivo respondeu em 0x76 ou 0x77, e o relatório de telemetria com temperatura indisponível e as demais leituras normais" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 42 - Monitor Serial com as 9 grandezas publicadas no ciclo, incluindo temperatura e vibração (`CT89` e `CT90`)**

<img src="../assets/evidencias/ct90-serial-9-grandezas.png" alt="Monitor Serial com as mensagens MQTT PUB de consumo, RSSI, temperatura com valor null e vibração em pulsos por segundo, a linha 9/9 leituras publicadas neste ciclo e o broker conectado" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 43 - Últimas leituras do nó gravadas no backend, consultadas pela API (`CT91`)**

<img src="../assets/evidencias/ct91-api-latest.png" alt="PowerShell com a consulta GET /api/devices/ESP32-T26-G05/latest listando as 9 grandezas com valor, unidade e qualidade, incluindo temperatura em graus Celsius e vibração em pulsos por segundo" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 44 - Alerta de falta de comunicação ativo durante a queda do hotspot (`CT92`)**

<img src="../assets/evidencias/ct92-alertas-sem-comunicacao-ativo.png" alt="PowerShell com a lista de alertas do dispositivo, com os alertas 46 e 45 ativos" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 45 - Alertas encerrados após a reconexão do nó (`CT92`)**

<img src="../assets/evidencias/ct92-alertas-encerrados.png" alt="PowerShell com a lista de alertas do dispositivo, com o alerta 46 e os anteriores encerrados" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 46 - Registro no banco do backend do alerta de falta de comunicação e da ciência do alerta de vazão (`CT92` e `CT94`)**

<img src="../assets/evidencias/ct92-ct94-banco-alertas-ciencia.png" alt="Consulta ao SQLite do backend mostrando o alerta 43 de vazão com ciência de hank.almeida, o alerta 46 de sem_comunicacao aberto e encerrado, e o comando ciencia_alerta publicado" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 47 - Comando de intervalo aceito (estado `publicado`) e intervalo de 90 s recusado com `HTTP 422` (`CT93`)**

<img src="../assets/evidencias/ct93-api-comando-201-422.png" alt="PowerShell com a resposta do POST de comandos com status publicado e payload intervalo_publicacao 10, seguida do envio com valor 90 retornando HTTP 422" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 48 - Monitor Serial com o comando de intervalo aplicado pelo nó sem reiniciar (`CT93`)**

<img src="../assets/evidencias/ct93-serial-cmd-ok.png" alt="Monitor Serial com a linha CMD OK intervalo_publicacao publicacao a cada 10 s antes 5 s sem reiniciar e o contador de comandos aceitos igual a 1" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 49 - Tela Comandos do frontend com o intervalo de 10 s enviado pela gestora e o histórico de comandos do nó (`CT93`)**

<img src="../assets/evidencias/ct93-frontend-comando-intervalo.png" alt="Tela Comandos do frontend logada como beatriz.nogueira, com o nó ESP32-T26-G05 online, intervalo vigente de 10 s, o aviso de comando enviado às 10:43:05 e a lista de últimos comandos com o intervalo de 10 s e as ciências de alerta de hank.almeida enviadas ao nó" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 50 - LCD com o retorno da ciência do alerta registrada pelo técnico (`CT94`)**

<img src="../assets/evidencias/ct94-lcd-ciencia-alerta.jpg" alt="LCD 16x2 mostrando CIENCIA ALERTA na primeira linha e por hank.almeida na segunda" width="60%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 51 - Tela Chamados do técnico com a ciência do alerta de vazão registrada e enviada ao nó (`CT94`)**

<img src="../assets/evidencias/ct94-frontend-chamados-ciencia.png" alt="Tela Chamados do frontend logada como hank.almeida, com o alerta de atenção de vazão em 0,57 L/min do Prédio Paulista marcado como Ciente: hank.almeida e o aviso Ciência enviada ao nó: o LED RGB pisca em branco; acima e abaixo, chamados simulados do Prédio Berrini e um alerta de RSSI encerrado" width="100%">

<sup>Fonte: Material produzido pelos autores (2026). Os chamados do Prédio Berrini são simulados, porque esse prédio não tem nó físico.</sup>

</div>

<div align="center">

**Imagem 52 - Tela Início da gestora com o estado do nó e o mapa dos sensores do prédio**

<img src="../assets/evidencias/frontend-inicio-gestor.png" alt="Tela Início do frontend logada como beatriz.nogueira no Prédio Paulista, com o nó online, 7 de 10 grandezas válidas, nenhum alerta ativo, última leitura às 10:43:56 e o mapa do prédio com os sensores de vazão, corrente e vibração em verde e os de temperatura e tensão em cinza, indisponíveis" width="100%">

<sup>Fonte: Material produzido pelos autores (2026). O estado do nó, as grandezas e a última leitura vêm do backend; o desenho do prédio usa o perfil simulado.</sup>

</div>

<div align="center">

**Imagem 53 - Tela Sustentabilidade da analista com o relatório ESG/LEED e a comparação entre prédios**

<img src="../assets/evidencias/frontend-sustentabilidade-relatorio-leed.png" alt="Tela Sustentabilidade do frontend logada como alice.fritz no Prédio Paulista, com consumo de energia e água nos últimos 30 dias, EUI, WUI, cobertura e leitura automática, gráficos diários de energia e água, botão Exportar CSV e a tabela de comparação com o Prédio Jardins" width="100%">

<sup>Fonte: Material produzido pelos autores (2026). Dados simulados no frontend; a tela demonstra a interface prevista para o perfil.</sup>

</div>

#### Observações da execução

&ensp;&ensp;&ensp; A suíte do backend (Imagem 39) executou 29 testes em cerca de 2 s, com 29 aprovados, nenhuma falha e nenhum ignorado. Os nove casos do Quadro 56 usam 11 desses testes; os demais cobrem autenticação, perfis, limite de requisições e relatórios, que pertencem a outras seções. Como os testes automatizados usam um broker local e não o EMQX Cloud, eles comprovam a lógica do backend, mas não substituem os casos de bancada, que exercitam a rede, o certificado real do broker e o firmware. A execução usou o Node.js 24.13.0, compatível com o mínimo declarado no `package.json` (22.5.0). Nessa versão o `node:sqlite` ainda emite um aviso de recurso experimental, sem efeito nos resultados.

&ensp;&ensp;&ensp; Os casos de bancada (`CT88` a `CT94`) foram executados em 03/12/2026, com o backend conectado ao EMQX Cloud e o frontend ligado à API (Imagens 40 a 51). Os horários dos registros do banco estão em UTC, e os do texto, em horário de Brasília. Durante a execução, o RSSI do nó oscilou entre −68 e −92 dBm, e o backend abriu e encerrou alertas de sinal Wi-Fi a cada oscilação, como prevê a `RN24`. Como o nó não trata o RSSI como alerta local, a ciência do `CT94` foi registrada no alerta de vazão, e não nos de sinal. O retorno da ciência no LCD (`CIENCIA ALERTA` / `por hank.almeida`) dura 3 s e foi fotografado em uma repetição do caso em 04/12/2026 (Imagem 50). Nessa repetição, uma primeira tentativa foi recusada pelo nó com `nao ha alerta ativo para dar ciencia`, porque a vazão caiu para 0,12 L/min (`PARADO`) antes de o comando chegar. Isso confirma que o nó avalia o alerta no momento do comando, e não pelo alerta aberto no backend.

&ensp;&ensp;&ensp; Na bancada, o módulo de temperatura é um BMP280, que não mede umidade. Por isso o `CT87` registra a umidade como `indisponivel` e o firmware não publica essa grandeza, como prevê a Seção 3.3.6. O `CT93` foi executado primeiro direto pela API, em 03/12/2026, e repetido pela tela Comandos do frontend em 04/12/2026, depois da integração dessa tela ao backend (*issue* #169). Os dois caminhos usam a mesma rota, `POST /api/devices/ESP32-T26-G05/commands`.

&ensp;&ensp;&ensp; No frontend, a telemetria, o histórico, os alertas, a ciência e os comandos vêm do backend real. O perfil do prédio (o mapa de andares da Imagem 52), o relatório de sustentabilidade (Imagem 53), os comentários e o chat ainda usam dados simulados, assim como os prédios Berrini e Jardins, que não têm nó físico. Por isso o Quadro 58 trata essas telas como demonstração da interface e não as usa como evidência de caso de teste.

#### Conclusões preliminares

&ensp;&ensp;&ensp; Os 17 casos de teste foram aprovados. Eles mostram que o protótipo online funciona de ponta a ponta em rede real: o nó lê os 5 sensores, publica as 9 grandezas no EMQX Cloud por MQTT sobre TLS, e o backend valida, grava e exibe as leituras no frontend de cada perfil. O caminho inverso também funciona, porque os comandos enviados pela plataforma chegam ao nó e mudam o seu comportamento sem reiniciá-lo.

&ensp;&ensp;&ensp; O sistema tratou as falhas de forma previsível. O sensor desconectado gera `null` e `indisponivel`, e não um zero falso. Os payloads fora do contrato são recusados e registrados com o motivo. A queda de rede abre e encerra sozinha o alerta de falta de comunicação, e o valor de comando fora da faixa é recusado antes de chegar ao broker. As regras de negócio das Seções 3.1 e 3.3.4 aparecem no comportamento observado: o vazamento lento vira alerta de atenção (`RN08`), a ausência de dados vira alerta de comunicação (`RN11`) e a ciência do técnico fica registrada sem apagar o alerta (`RN16`).

&ensp;&ensp;&ensp; A execução também mostrou que o nó e a plataforma conferem a mesma regra de forma independente. A ciência só é aceita pelo nó se a condição de alerta ainda existir no momento do comando, mesmo que o alerta continue aberto no backend. Isso evita que o LCD indique uma ciência para uma condição que já terminou.

&ensp;&ensp;&ensp; Os resultados têm limites conhecidos. O BMP280 da bancada não mede umidade. O sinal Wi-Fi instável da bancada gerou alertas de RSSI repetidos. O estado `offline` intermediário do `CT92` foi observado, mas não fotografado. Os testes automatizados usam um broker local, e não o EMQX Cloud. As telas de sustentabilidade e de perfil do prédio ainda usam dados simulados.

### 3.4.5. Protótipo Final do Projeto (sprint 5)	

&ensp;&ensp;&ensp; Esta seção registra a versão final do protótipo: o nó físico na bancada e a plataforma web (*backend*, banco de dados e *frontend*). Ela parte da versão online da Seção 3.4.4 e da avaliação que os professores fizeram dessa versão. A seção traz cinco partes. A primeira responde, ponto a ponto, aos apontamentos da avaliação. As outras quatro descrevem a montagem final, as telas finais da plataforma, os diagramas de sequência e os casos de teste da versão final, com as respectivas evidências.

&ensp;&ensp;&ensp; A situação de cada ponto foi conferida no código da *branch* `develop` em 14/12/2026 e é atualizada a cada *merge* que entrega uma correção. Um caso de teste só passa a "Aprovado" com a evidência correspondente registrada nesta seção.

#### Respostas aos apontamentos da avaliação da Sprint 4

&ensp;&ensp;&ensp; O Quadro 59 reúne os apontamentos da avaliação da Sprint 4, agrupados pela parte da entrega a que se referem: protótipo físico, *firmware*, *backend* e *frontend*. Para cada ponto, o quadro mostra a correção prevista, a situação no código e o caso de teste ou a evidência que comprova a correção.

<div align="center">
<sup>Quadro 59 - Apontamentos da avaliação da Sprint 4, correção prevista e situação na versão final</sup>
</div>

| # | Parte | Apontamento | Correção prevista | Situação | Verificação |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | Protótipo físico | O estado `offline` intermediário do `CT92` foi observado, mas não foi registrado em imagem. | Repetir a queda de rede e registrar o estado `offline` no console do EMQX Cloud e no *frontend*. | ✅ Corrigido: em 17/12/2026, na queda do *hotspot* com o nó no EMQX Cloud TLS 8883, o console mostrou o cliente como `Disconnected` e o painel React mostrou o nó como `Offline`, pelo *Last Will* (Imagem 59). | `CT105`; Imagem 59 |
| 2 | Protótipo físico | A tela Sustentabilidade (EUI e WUI) e o mapa de andares da tela Início usam dados simulados. | Ligar as duas telas aos dados gravados no SQLite pelo nó físico. | ✅ Corrigido (`#227` / `!100` e `#209` / `!116`): a tela Sustentabilidade (incluindo exportação CSV, EUI, WUI, métricas por ocupante e CO2e) e o perfil/mapa de andares do Prédio Paulista na tela Início leem os dados reais persistidos pela API em SQLite. Os prédios `Prédio Berrini` e `Prédio Jardins` permanecem rotulados como `(demonstrativo)`. | `CT111`, `CT112`; Imagens 56 e 57 |
| 3 | Protótipo físico | O BMP280 da bancada não mede umidade. | Trocar o módulo pelo BME280 previsto na lista de materiais (Seção 3.1.7) e incluir a umidade nas grandezas publicadas. O *firmware* já identifica o BME280 pelo Chip ID e mostra a umidade no LCD e no CSV. | Fora de escopo (`#199`): por decisão oficial do grupo, a bancada final fica com o BMP280 (Chip ID `0x58`), e o BME280 passa a ser o próximo passo. A umidade sai como `null`, com qualidade `indisponivel` (`RN12`), implementado em `#223` / `!115`. | `CT104` |
| 4 | Protótipo físico | A comunicação entre o *frontend* e o *backend* não usa HTTPS. | Servir a API e o *frontend* por HTTPS (TLS), como já ocorre entre o nó, o broker e o *backend* (`RNF15`). | ⚠️ Parcial (`#228` / `!109`): o *backend* aceita certificado TLS via `HTTPS_KEY_PATH` e `HTTPS_CERT_PATH` (validado em `TLSv1.3` no `CT109`). Em bancada local, o *frontend* segue em HTTP; o uso de HTTPS no *frontend* depende de *proxy* reverso (Caddy/Nginx) em implantação, conforme o Manual. | `CT109` |
| 5 | Protótipo físico | A Seção 4 não tem as conclusões finais do projeto. | Redigir a Seção 4 com os resultados desta seção. | ✅ Corrigido: a Seção 4 traz os resultados, os limites dos testes e as recomendações à JLL. | Seção 4 |
| 6 | *Firmware* | O *firmware* tem cerca de 2.600 linhas e 80 variáveis globais em um único arquivo, sem classes. | Separar o código em arquivos `.h` e `.cpp`, com as classes do diagrama de classes e do Wokwi (`WaterFlowSensor`, `EnergySensor`, `WifiMonitor`, `SdLogger` e `StatusLed`). | ✅ Corrigido (`#224` / `!118`): o [`teste_agua_lcd_rgb.ino`](../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino) ficou com 161 linhas (`setup()` e `loop()`), e cada parte do nó virou uma classe com seu par `.h` e `.cpp` na mesma pasta, com os nomes do diagrama de classes e mais `AssetMonitor`, `EnvironmentVibrationSensor`, `LcdDashboard`, `ModeButton`, `MqttLink`, `NetworkCredentials`, `SystemHealth` e `BootSequence`. As regras sem dependência do Arduino ficaram em `Classifications.h`, `CommandParser.h`, `OfflineTelemetryQueue.h` e `WelfordStats.h`. Compilado sem erros no `CT114`. | Revisão do código; `CT114` |
| 7 | *Firmware* | A inicialização espera o botão do `GPIO 32` em cinco etapas, e o nó fica parado depois de uma queda de energia. | Tornar o roteiro opcional (botão pressionado ao ligar) ou dar um tempo limite a cada etapa. | ✅ Corrigido no código (`#222` / `!108`): `BootSequence` avança automaticamente cada tela em 2 s (`BOOT_STEP_AUTO_ADVANCE_MS`, com o clique adiantando) e entra em modo diagnóstico só quando solicitado ao ligar, com limite de 60 s por etapa (`BOOT_STEP_DIAGNOSTIC_MAX_MS`) alimentando o *watchdog*. Validado na placa física em 17/12/2026: as 5 etapas avançaram sozinhas até `[SISTEMA PRONTO]` sem tocar no botão, mantendo 188 s contínuos sem reinício (`CT106`). Há *brownout* ao ligar o Wi-Fi após corte de alimentação, ainda a resolver. Na rodada no EMQX Cloud TLS, com o nó já ligado, não houve *brownout* nem *reset*. | `CT106` |
| 8 | *Firmware* | O *firmware* não usa *watchdog*. | Ativar o *watchdog* de tarefas do ESP32. | ✅ Corrigido no código (`#222` / `!108`): `SystemHealth` ativa o *watchdog* de tarefas do ESP32 (`esp_task_wdt`, `WATCHDOG_TIMEOUT_S = 30 s`), alimentado no início do `loop()`, no *boot* e na leitura do cartão SD. Validado na placa física em 17/12/2026 (`[WATCHDOG] Ligado: reinicia o ESP32 se o loop travar por 30 s.`, 188 s sem reinício e *heap* estável em `170.968 B`). | `CT106` |
| 9 | *Firmware* | O `loop()` fica cerca de 1 s parado em `captureEnergyWindow()`, atualizando o LCD no meio da amostragem, e a conexão MQTT trava o `loop()` por alguns segundos. | Passar a amostragem de energia para uma tarefa do FreeRTOS ou para um *timer*, separada do LCD, da rede e do cartão SD. | ⚠️ Parcialmente corrigido (`#222` / `!108`): a conexão MQTT passou para a tarefa dedicada `mqttConnect` do FreeRTOS (`MqttLink`, `MQTT_SOCKET_TIMEOUT_S = 2 s`), sem travar o `loop()`, e as chamadas de LCD/I²C saíram de dentro de `EnergySensor::captureWindow()`. A janela de amostragem de 1 s (`SAMPLE_WINDOW_US = 1.000.000 us`), porém, permanece síncrona no `loop()` (sem tarefa ou *timer* dedicado). | Revisão do código |
| 10 | *Firmware* | A interrupção do botão chama `digitalRead`, que não fica na IRAM, e usa `noInterrupts()`, que só bloqueia o núcleo atual. | Na interrupção, só registrar o evento; a leitura do pino passa para o `loop()`, e a variável compartilhada é protegida por *spinlock*. | ✅ Corrigido no código (`#222` / `!108`): `ModeButton` substituiu `digitalRead()` e `noInterrupts()` por `gpio_ll_get_level()` (*inline* em IRAM), `TickType_t` do FreeRTOS e seção crítica com *spinlock* `portMUX_TYPE` (`portENTER_CRITICAL_ISR` / `portENTER_CRITICAL`). | Revisão do código |
| 11 | *Firmware* | O "Buffer RAM" só conta as leituras perdidas, e a publicação usa QoS 0, sem fila de reenvio. | Criar uma fila real, em RAM ou no cartão SD, que reenvia as leituras depois da reconexão (`RF024`). | ✅ Corrigido no código (`#223` / `!115`): `OfflineTelemetryQueue.h` implementa fila circular estática em RAM (sem alocação dinâmica) de 60 entradas (6 ciclos completos de 10 grandezas), drenagem limitada a 5 mensagens por ciclo (`OFFLINE_MQTT_DRAIN_PER_CYCLE`, rajada máxima de 15 msgs frente ao teto de 30/s do *bridge*) e marcação `reenviada: true` (deduplicada por `RN17`). Fila circular validada no ESP32 em 17/12/2026 (`10/60` → `60/60`, `descartadas=320` aos 185 s); reenvio pós-reconexão validado em 17/12/2026 no EMQX Cloud TLS 8883: na queda de cerca de 3 min, 60 leituras retidas foram gravadas com `reenviada = 1` (60 de 60, até `18:19:13Z`) e 220 foram descartadas, porque quedas longas ainda excedem a fila (`CT107`). | `CT107`; `CT114` |
| 12 | *Firmware* | `RESET_CSV_ON_BOOT = true` apaga o histórico do cartão SD a cada reinício. | Desligar a opção e manter o CSV entre reinícios. | ✅ Corrigido no código (`#223` / `!115`): `RESET_CSV_ON_BOOT = false` em `config.h`, preservando o histórico CSV no cartão SD entre reinícios (contagem de linhas em blocos de 64 B com limite de tempo e *reset* do *watchdog*). Validado no teste unitário (`CT114`); no ensaio físico de 17/12/2026 o módulo MicroSD reportou `AUSENTE` no SPI (`FilaSD=16/16`), faltando validar a persistência com cartão reconhecido (`CT107`). | `CT107`; `CT114` |
| 13 | *Firmware* | Sem rede AC, `evaluateMainsVoltage` devolve 220 V nominais, e a potência e o consumo saem como válidos. | Publicar a potência como `null`, com qualidade `indisponivel`, e não somar consumo quando a tensão não for medida (`RN12`). | ✅ Corrigido no código (`#223` / `!115`): sem rede AC, `EnergySensor` mantém `mainsVoltageV` e `activePowerW` como `NAN` (publicados como `null` com qualidade `indisponivel`) e não integra `totalEnergyWh` (`RN12`). Nos ciclos sem sinal plausível na placa (`17/12/2026`), exibiu `--- V` / `--- W` e congelou `Consumo Acumulado`. Desvio encontrado com ZMPT101B desconectado: `GPIO 35` flutuante (`0,14–0,21 V` DC) capta picos até `3,155 V` porque `evaluateMainsVoltage` verifica só o teto `<= 3.050 mV` (`CT108`). | `CT108`; `CT114` |
| 14 | *Firmware* | Não há testes unitários das funções puras nem *sketches* de bancada para cada componente. | Criar testes unitários no computador (leitura de comandos, classificações e Welford) e um *sketch* para cada sensor e saída. | ✅ Corrigido: 7 *sketches* individuais de bancada adicionados em [`src/firmware/testes_bancada/`](../src/firmware/testes_bancada/) (`#225` / `!103`), e suíte unitária em C++17 no PC adicionada em [`src/firmware/tests/`](../src/firmware/tests/) (`#226` / `!122`) importando diretamente os *headers* puros de produção (6/6 grupos, 150 asserções aprovadas). | `CT114` |
| 15 | *Backend* | O [`router.js`](../src/backend/src/http/router.js) tem cerca de 1.400 linhas em uma só cadeia de condicionais. | Dividir as rotas em módulos por recurso, com uma tabela de rotas. | ✅ Corrigido (`#227` / `!100`): [`router.js`](../src/backend/src/http/router.js) caiu de 1.404 para 205 linhas com tabela declarativa e seis módulos por recurso em `src/backend/src/http/routes/` (`alertRoutes`, `authRoutes`, `deviceRoutes`, `propertyRoutes`, `streamRoutes` e `systemRoutes`). | `CT114` |
| 16 | *Backend* | A senha padrão anteriormente escrita no código era usada pelo *seed*. | Exigir que a senha inicial venha do `.env` e recusar a inicialização sem ela. | ✅ Corrigido (`#228` / `!109`): não há mais senha padrão, e a criação do banco falha sem a `SEED_DEFAULT_PASSWORD` no `.env`. | `CT114` |
| 17 | *Backend* | O CORS padrão aceita qualquer origem (`*`). | Aceitar só a origem do *frontend*, definida no `.env`. | ✅ Corrigido (`#228` / `!109`): por padrão, a API aceita só `http://localhost:5173`, e outros endereços são definidos em `CORS_ORIGIN`, no `.env`. Validado no `CT109`. | `CT109` |
| 18 | *Frontend* | O *build* de produção carrega logins simulados com a senha fixa `1234`. | Tirar os logins simulados do *build* de produção. | ✅ Corrigido (`#229` / `!117`): o *login* simulado só existe no `npm run dev`, e o *build* sem `VITE_API_URL` mostra uma tela pedindo a configuração. Validado no `CT110`. | `CT110` |
| 19 | *Frontend* | O painel de bancada (`src/dashboard/index.html`) é um segundo painel, que fala com o broker fora do *frontend* em React. | Juntar os dois painéis em uma única interface oficial em React. | ✅ Corrigido (`#229` / `!117`): a pasta `src/dashboard` foi removida, e o *frontend* em React é a única interface. | Revisão do código |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), a partir da avaliação da Sprint 4.</sup>
</div>

&ensp;&ensp;&ensp; A avaliação também destacou pontos fortes, que a versão final mantém:

- no *firmware*: os *buffers* fixos sem a classe `String`, a leitura restritiva dos comandos MQTT, a amostragem de energia por Welford, a publicação de leituras inválidas como `null`, o *backoff* exponencial, o *Last Will* e o TLS com certificado da CA;
- no *backend*: a separação em repositórios e serviços, as senhas guardadas com `scrypt`, as sessões com *token* guardado só como *hash*, o controle de acesso por perfil e escopo e a auditoria;
- no *frontend*: a camada única de acesso aos dados e as funções utilitárias com testes de unidade.

&ensp;&ensp;&ensp; As correções do Quadro 59 não podem desfazer esses pontos. Por isso, a suíte automatizada do *backend* é executada de novo depois de cada correção (`CT114`).

#### Montagem final do protótipo físico

&ensp;&ensp;&ensp; A montagem final mantém a bancada da Seção 3.4.4 e a pinagem do Manual de Instalação, Operação e Manutenção. O nó usa um ESP32-WROOM-32U na protoboard, ligado aos seguintes componentes:

- sensor de vazão YF-S201 no `GPIO 25`, por um divisor de tensão;
- sensor de corrente SCT-013-030 no `GPIO 34`;
- sensor de tensão ZMPT101B no `GPIO 35`;
- sensor de temperatura no barramento I²C do LCD 16x2 (`GPIO 21` e `GPIO 22`);
- sensor de vibração HW-072 no `GPIO 27`;
- LED RGB nos `GPIO 4`, `16` e `17` e LED de conectividade no `GPIO 26`;
- botão no `GPIO 32`, com *debounce* RC;
- módulo MicroSD no barramento SPI (`GPIO 5`, `18`, `19` e `23`).

&ensp;&ensp;&ensp; Para o vídeo de demonstração, o medidor ultrassônico azul TUF-2000M (*Ultrasonic Flow/Heat Meter*, *clamp-on*) foi acrescentado à bancada, com alimentação própria, em paralelo ao YF-S201. Nesta versão, ele não é lido pelo *firmware* oficial: sua medição aparece no próprio visor. Fora ele, não entrou nenhum sensor novo. Por decisão do grupo, a bancada final da POC fica com o BMP280, que mede só a temperatura. A medição física de umidade com o BME280 ficou fora do escopo desta entrega e é o próximo passo do projeto (ponto 3 do Quadro 59). O *firmware* continua preparado para ela: sem o sensor de umidade, a grandeza sai como `null`, com qualidade `indisponivel` (`RN12`). Para o transporte e a entrega no laboratório, a protoboard e os módulos ficam apoiados sobre uma caixa organizadora de plástico, e o ESP32 leva a etiqueta `T26-G5`. As Imagens 54 e 55 registram a bancada em 16/12/2026.

<div align="center">

**Imagem 54 - Vista geral da bancada final do protótipo físico**

<img src="../assets/evidencias/final-bancada-vista-geral.jpg" alt="Vista geral da bancada final dentro da caixa organizadora, com o ESP32 na protoboard, o LCD 16x2 e o SCT-013 azul no alto, o sensor de vazão YF-S201 à esquerda, os módulos de tensão e de vibração HW-072 embaixo e o cabo USB de alimentação" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 55 - Detalhe dos sensores e das saídas na bancada final**

<img src="../assets/evidencias/final-bancada-detalhe-sensores.jpg" alt="Vista de cima da protoboard da bancada final, com o ESP32 etiquetado T26-G5 no centro, o BMP280 roxo encaixado abaixo dele, o LED RGB e seus resistores à esquerda, e à direita o LED vermelho de conectividade, o botão de troca de tela e os capacitores do filtro RC" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

&ensp;&ensp;&ensp; A conferência elétrica da bancada foi feita em 15/12/2026 pelas leituras do próprio ESP32 no Monitor Serial, porque não havia multímetro disponível. Pela montagem do Manual de Instalação, Operação e Manutenção, nenhum pino do ESP32 recebe mais de 3,3 V: os sensores de temperatura, vibração e tensão e o MicroSD são alimentados pela linha de 3,3 V, o pulso do YF-S201, que funciona em 5 V, passa pelo divisor de tensão, e o barramento I²C do LCD passa pelo conversor de nível lógico (`RNF21`). O ponto médio do SCT-013 ficou em 1,65 V, a metade dos 3,3 V, como esperado. A medição com multímetro prevista para a `RNF21` continua pendente.

&ensp;&ensp;&ensp; A conferência encontrou dois problemas. O primeiro é o módulo ZMPT101B: com ele ligado, a linha de 3,3 V caía para cerca de 2,9 V e a saída do módulo ficava entre 2,9 V e 3,15 V, quando o esperado é perto de 1,65 V. Sem o módulo, a linha voltou ao normal, o que indica defeito no próprio módulo, que precisa ser trocado antes dos casos de teste de tensão. O segundo é a alimentação: pela porta USB do *notebook*, a placa reiniciou por queda de tensão (*brownout*) no momento em que o Wi-Fi era ligado. Por isso, os testes da versão final devem usar a fonte de 5 V / 2 A da lista de materiais, como prevê a `RNF24`.

#### Versão final da plataforma web

&ensp;&ensp;&ensp; A versão final da plataforma mantém as telas da Seção 3.4.4 (Início, Tempo real, Histórico, Alertas, Chamados, Comandos, Prédio, Sustentabilidade e Manual) e acrescenta três itens pedidos para a Sprint 5:

- os indicadores por ocupante (`kWh/pessoa·dia` e `L/pessoa·dia`, `RF017`), integrados à tela Sustentabilidade em *"Ver mais indicadores"* e na tabela comparativa entre prédios (sem rota `/pessoa` separada);
- o indicador de emissões em CO2e, calculado a partir do consumo de energia, para a análise de sustentabilidade da persona Alice Fritz;
- as notificações ativas, que destacam os novos alertas na interface dos responsáveis, de acordo com o perfil e o escopo de cada usuário (`RF022`, `RN15`).

&ensp;&ensp;&ensp; As Imagens 56 a 58 registram essas telas, e os casos `CT111` a `CT113` verificam o seu funcionamento.

<div align="center">

**Imagem 56 - Indicadores de consumo por ocupante e tabela comparativa na tela Sustentabilidade (`CT111`)**

<img src="../assets/evidencias/final-frontend-pessoa.png" alt="Tela Sustentabilidade do frontend logado como beatriz.nogueira com o bloco Ver mais indicadores expandido (energia e água por ocupante) e a tabela comparativa entre o Prédio Paulista (dados reais) e os prédios demonstrativos" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 57 - Indicador de emissões em CO2e na tela Sustentabilidade (`CT112`)**

<img src="../assets/evidencias/final-frontend-co2e.png" alt="Tela Sustentabilidade do frontend logado como alice.fritz no Prédio Paulista com origem em dados reais persistidos pela API, aviso de cobertura parcial, indicador de emissões em CO2e, fator de emissão SIN 2023 e gráficos diários" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 58 - Notificação ativa de alerta via SSE na interface do técnico (`CT113`)**

<img src="../assets/evidencias/final-frontend-notificacoes.png" alt="Frontend logado como hank.almeida com notificações ligadas, alerta crítico de vazão em 22,5 L/min no Prédio Paulista e aviso em destaque no canto inferior direito com botão Ver" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Diagramas de sequência da versão final

&ensp;&ensp;&ensp; Os fluxos das Figuras 5 a 8 (Seção 3.4.4) continuam válidos para a versão final:

- a telemetria, a conexão com queda e reconexão, os comandos remotos e a rejeição de comandos inválidos não mudaram no *firmware* nem no *backend*;
- as notificações ativas usam o caminho que a Figura 5 já mostra: o *backend* avalia as regras de alerta e entrega o alerta ao *frontend* pelo SSE.

&ensp;&ensp;&ensp; Na entrega final da POC, os arquivos SVG das Figuras 5 a 8 permanecem os da Sprint 4. O fluxo revisado (*watchdog*, *Last Will* e HTTPS) está nas Figuras 9 e 10 (Seção 3.3.7). A atualização dos diagramas de sequência, com HTTPS nas Figuras 5 e 7 e o reenvio da fila na Figura 6, fica como próximo passo.

#### Casos de teste da versão final

&ensp;&ensp;&ensp; Os casos da versão final continuam a numeração da Seção 3.4.4 (`CT87` a `CT103`): são **11 casos, de `CT104` a `CT114`**. Cada caso verifica uma correção do Quadro 59 ou um item novo da plataforma. O ambiente é o do Quadro 54, mantendo o BMP280 (Chip ID `0x58`, somente temperatura) conforme a decisão de escopo do ponto 3 do Quadro 59 (`#199`); o BME280 fica como próximo passo. Em 17/12/2026, houve uma rodada inicial no plano B (Mosquitto local sem TLS, que não atende à `RNF15`) e a rodada final de confirmação no EMQX Cloud Serverless, com TLS na porta 8883, que atende à `RNF15`. Nessa rodada final, o *backend* de teste usou a credencial do dispositivo com `client_id` separado (`RN19`), porque o `.env` local, não versionado, estava com uma credencial não autorizada para a implantação. Os casos das Seções 3.4.3 e 3.4.4 continuam valendo como regressão.

<div align="center">
<sup>Quadro 60 - Casos de teste da versão final do protótipo (Sprint 5)</sup>
</div>

| CT# | Pré-condições | Passos | Resultado esperado | Resultado obtido | Fluxo UML | Requisitos |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **CT104** | BMP280 (Chip ID `0x58`) consolidado na bancada (`#199`); Monitor Serial aberto; nó conectado ao broker. | 1. Ligar o nó. 2. Aguardar dois ciclos de publicação. 3. Consultar `GET /api/devices/ESP32-T26-G05/latest`. | O Serial identifica o BMP280 (Chip ID `0x58`), mostra a temperatura como `valida` e a umidade como `indisponivel (BMP280)`. O LCD mostra `U:--.-%`. O nó publica 10 grandezas por ciclo, incluindo `.../umidade` com valor `null` e qualidade `indisponivel` (`RN12`, nunca `0`). | ⚠️ Parcial (17/12/2026): no EMQX Cloud TLS 8883, `GET /api/devices/ESP32-T26-G05/latest` retornou às `18:06:38Z` as 10/10 grandezas do dia, com `temperatura` `22,6 °C` (`valida`) e `umidade` `null` (`indisponivel`). No ensaio anterior (plano B), o Serial identificou o `BMP280` (`Chip ID=0x58`). Falta só conferir `U:--.-%` no LCD: o botão do `GPIO 32` não trocou de tela. | Figura 5 | `RF001`, `RF003`, `RF005`, `RN03`, `RN12` |
| **CT105** | Pré-condição comum; nó conectado pelo *hotspot*; console do EMQX Cloud e *frontend* abertos. | 1. Desligar o *hotspot*. 2. Registrar o console do EMQX e o *frontend* durante a queda. 3. Religar o *hotspot* após 60 s. | Em até cerca de 22 s, o broker publica o *Last Will*, o nó some da lista de clientes do EMQX e o *frontend* mostra o nó `offline` (`Sem comunicação`). O *watchdog* abre o alerta de falta de comunicação. Com a rede de volta, o nó volta a `online` e o alerta é encerrado. | ✅ Aprovado (17/12/2026, EMQX Cloud TLS 8883): o *hotspot* foi desligado por volta de `18:15:00Z` (última leitura às `18:14:57Z`). O *watchdog* abriu o alerta `sem_comunicacao` às `18:15:14Z`, e o *Last Will* `offline` chegou às `18:15:21Z` (prazo aproximado de 22 s, porque o desligamento não foi cronometrado). O console do EMQX mostrou o cliente `Disconnected`, e o painel, o nó `Offline` (Imagem 59). O nó voltou a `online` às `18:17:58Z`, e o alerta foi encerrado às `18:18:02Z`. | Figura 6 | `RF014`, `RF043`, `RN11`, `RNF04` |
| **CT106** | Nó em operação, publicando. | 1. Cortar a alimentação do nó e religá-la sem tocar no botão. 2. Aguardar 2 min. | O nó termina a inicialização sozinho, sem esperar o botão, e volta a publicar. O *watchdog* fica ativo, e o Serial registra a inicialização sem bloqueio. | ⚠️ Parcial (17/12/2026): após *reset*, sem tocar no botão, o nó concluiu a inicialização, ligou o *watchdog*, conectou ao Wi-Fi e ao broker e publicou 10/10 leituras, com um reinício por *brownout* no caminho. No corte real de alimentação (USB), entrou em reinícios sucessivos por *brownout* ao ligar o Wi-Fi; após a troca do cabo, ainda houve um *brownout* e o *boot* seguinte concluiu e voltou a publicar. Em ensaio anterior, sem rede, o nó rodou 188 s sem reinício. Na rodada no EMQX Cloud TLS não houve *brownout* nem *reset*, mas o corte de alimentação não foi repetido. A aprovação depende de repetir o corte com uma fonte de 5 V / 2 A. | Figura 6 | `RF042`, `RNF04`, `RNF06` |
| **CT107** | Cartão SD com leituras gravadas; nó conectado ao broker. | 1. Desligar o *hotspot* por 60 s. 2. Religar o *hotspot*. 3. Reiniciar o nó. 4. Abrir o CSV do cartão. | As leituras feitas durante a queda são reenviadas depois da reconexão e gravadas no *backend*, sem lacuna no histórico. O CSV mantém as linhas anteriores ao reinício. | ⚠️ Parcial (17/12/2026, EMQX Cloud TLS 8883): na queda de cerca de 3 min, a fila RAM reteve 60 leituras e descartou 220. Após a reconexão, 60 de 60 foram gravadas com `reenviada = 1` na cópia do SQLite (reenvio concluído às `18:19:13Z`). Há lacuna no histórico, porque a queda excede a capacidade da fila (cerca de 30 s). O CSV não foi testado: o cartão MicroSD está `AUSENTE`. | Figura 6 | `RF024`, `RF040`, `RNF06` |
| **CT108** | Nó em operação sem rede AC no ZMPT101B; corrente circulando no SCT-013. | 1. Aguardar dois ciclos de publicação. 2. Abrir as mensagens de `.../tensao`, `.../potencia_aparente` e `.../consumo_acumulado`. | A tensão sai como `null` e `indisponivel`. A potência aparente também sai como `null` e `indisponivel`, sem o valor nominal de 220 V, e o consumo acumulado não aumenta. | ⚠️ Parcial (17/12/2026): nos ciclos abaixo de `80 V` equivalentes (ex.: `0,00 mV RMS` e `113,16 mV RMS`), a placa exibiu `--- V (indisponivel)`, `--- W (indisponivel)` e manteve `Consumo Acumulado` inalterado (`0,0190 Wh` e `0,5912 Wh`). Com o ZMPT101B desconectado por defeito, porém, o `GPIO 35` flutuante (`Nivel DC = 0,14–0,21 V`) captou picos até `3,155 V` (`250–342 mV RMS`) e registrou `82,9–150,5 V`, pois `evaluateMainsVoltage` verifica apenas `<= 3.050 mV` (sem piso mínimo de *bias* DC). | Figura 5 | `RF003`, `RF036`, `RN12` |
| **CT109** | *Backend* e *frontend* configurados com certificado; `CORS_ORIGIN` igual à origem do *frontend*. | 1. Abrir o *frontend* pelo endereço `https://`. 2. Fazer *login*. 3. Enviar uma requisição à API a partir de outra origem. | O navegador mostra a conexão segura, e as requisições à API usam HTTPS. A requisição vinda da outra origem é bloqueada pelo CORS. | ⚠️ Parcial (17/12/2026): *backend* executado com certificado autoassinado em `TLSv1.3` (`HTTP 200`), `Access-Control-Allow-Origin` liberado apenas para `http://localhost:5173` e omitido (`null`) para origem externa (`Vary: Origin`). O *frontend* em HTTPS depende de *proxy* reverso externo em implantação. | Figuras 5 e 7 | `RNF15`, `RF013` |
| **CT110** | *Build* de produção do *frontend* (`npm run build`). | 1. Tentar o *login* com um usuário simulado e a senha `1234`. 2. Procurar os usuários simulados nos arquivos do *build*. | O *login* é recusado, porque só a API autentica. Os usuários simulados não aparecem no *build*. | ✅ Aprovado (17/12/2026): *builds* de produção gerados com e sem `VITE_API_URL` (`0` ocorrências de `1234`, `mockLogin`, `loginMock`, `SENHA_SIMULADA` ou `USUARIOS_SIMULADOS`); `src/dashboard/` removida (`!117`); `POST /api/auth/login` com `hank.almeida` e senha `1234` recusado com `HTTP 401`. | Não se aplica | `RF012`, `RF013` |
| **CT111** | Pré-condição comum; prédio com área e número de ocupantes cadastrados. | 1. Entrar como `beatriz.nogueira`. 2. Abrir a aba Sustentabilidade, expandir *"Ver mais indicadores"* e a tabela comparativa e escolher o período. | A tela mostra o consumo de água e de energia por ocupante, calculado com os dados gravados no banco para o período escolhido, com a unidade de cada grandeza. | ⚠️ Parcial (17/12/2026): a tela carregou os 1.154 registros reais de bancada (03/12/2026, 120 ocupantes, 2.500 m²) como `beatriz.nogueira` com `kWh/pessoa·dia`, `L/pessoa·dia` e comparativo (Imagem 56). Como o consumo real da bancada nesse dia foi próximo de zero (`0,0002 kWh` e `0 L`), os cartões arredondam para zero e não demonstram visualmente o cálculo não nulo na captura (a fórmula é coberta pelos testes unitários do `CT114`). | Não se aplica | `RF016`, `RF017` |
| **CT112** | Pré-condição comum; nó com leituras gravadas no banco. | 1. Entrar como `alice.fritz`. 2. Abrir a tela Sustentabilidade do Prédio Paulista. | O consumo, o EUI, o WUI e o CO2e vêm do banco, e não de dados simulados. O CO2e é o consumo de energia do período multiplicado pelo fator de emissão informado na tela. | ⚠️ Parcial (17/12/2026): validado como `alice.fritz` no Prédio Paulista com `origem: dados reais persistidos pela API`, aviso de cobertura parcial (`RN13`, 1 de 30 dias = `3%`, `100%` leitura automática) e fórmula `CO2e = energia (kWh) × 0,0385 kg CO2e/kWh` (SIN 2023/MCTI) exibida na tela (Imagem 57). Como o delta real da bancada em 03/12/2026 foi `0,0002 kWh` e `0 L`, os indicadores exibem `0 kWh` e `0 kg CO2e` na captura, sem demonstrar visualmente um valor não nulo (o cálculo é validado nos testes unitários do `CT114`). | Não se aplica | `RF016`, `RF028`, `RF035` |
| **CT113** | Pré-condição comum; `hank.almeida` e `beatriz.nogueira` conectados em sessões SSE distintas. | 1. Provocar um alerta de atenção (3 leituras consecutivas de vazão lenta). 2. Provocar um alerta crítico (vazão acima de 18 L/min). | O técnico recebe as duas notificações, e a gestora, só a do alerta crítico. Cada notificação aparece sem recarregar a página e leva ao chamado. | ⚠️ Parcial (17/12/2026): via ingestão `POST /api/telemetry` (3× `vazao = 1,0 L/min` para `atencao` e 1× `22,5 L/min` para `critico`), `hank.almeida` recebeu ambos os eventos SSE e exibiu o aviso ativo em tela sem recarregar a página, com botão `Ver` (Imagem 58). Desvio observado frente à `RN15`: `beatriz.nogueira` (e `alice.fritz`) também receberam o evento SSE `atencao`, porque `canViewAlert` filtra por escopo fixo da propriedade e `deveNotificar` não filtra por perfil/severidade. | Figura 5 | `RF021`, `RF022`, `RN15` |
| **CT114** | Código com as correções do Quadro 59. | 1. Executar `npm test` em `src/backend` e em `src/frontend`. 2. Executar os testes unitários do *firmware* no computador. | Todos os testes são aprovados, sem falhas e sem testes ignorados. A divisão do `router.js` e a remoção da senha padrão não quebram nenhum teste da Sprint 4. | ✅ Aprovado (17/12/2026): *backend* `38/38` testes aprovados; *frontend* `72/72` testes aprovados, `eslint .` sem erros e `vite build` concluído; *firmware* no PC (`#226`) `6/6` grupos / `150` asserções aprovadas sob `g++ -std=c++17 -Wall -Wextra -Werror -O2`; compilação ESP32 (`esp32:esp32:esp32`, sem `secrets.h`) concluída com `0` erros (`1.139.512 B` = `86%` Flash, `83.524 B` = `25%` SRAM). | Não se aplica | `RF010`, `RF019`, `RF027`, `RF029`, `RNF18` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

<div align="center">

**Imagem 59 - Console do EMQX Cloud (`Client Details`) com o cliente desconectado e painel React com o nó `Offline` durante a queda do *hotspot* (`CT105`)**

<img src="../assets/evidencias/ct105-offline-broker-frontend.png" alt="Na parte superior, página Client Details do console EMQX Cloud com o cliente ESP32-T26-G05-F720C0 como Disconnected; na parte inferior, painel React logado como beatriz.nogueira com o nó Offline, 7 de 10 grandezas válidas, 2 alertas ativos e última leitura às 15:14:57" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Vídeo de demonstração da prova de conceito

&ensp;&ensp;&ensp; O vídeo de demonstração (1 min 32 s) percorre o protótipo físico e a plataforma web. Na bancada, aparecem o medidor ultrassônico TUF-2000M, com os transdutores presos por fora do cano (sem cortar a tubulação), o sensor de vazão YF-S201 alimentando o reservatório e o sensor de corrente SCT-013. O LCD do nó mostra o estado da água com o aviso de limite excedido e, na tela de energia, a tensão, a corrente, a potência e o consumo acumulado. No painel, aparecem as leituras da aba Tempo real (vazão, volume acumulado, corrente, tensão, potência e consumo), o Histórico de corrente, volume acumulado e vazão, os chamados de alerta com o registro de ciência pelo técnico, a aba Comandos do gestor e a aba Sustentabilidade do analista.

- **Link do vídeo de demonstração da POC (Google Drive):** [Vídeo de demonstração - Prova de Conceito do nó IoT](https://drive.google.com/drive/folders/1B_8HQLUltgX1YdOceoZorwpd91Q1HM4v?usp=sharing)

&ensp;&ensp;&ensp; No vídeo, o TUF-2000M (*Ultrasonic Flow/Heat Meter*, *clamp-on*) é mostrado como medidor independente, com a leitura no próprio visor (estado `*R`, sinal normal). **Nota de esclarecimento sobre a narração:** embora o aparelho apareça integrado visualmente à bancada e seja citado junto ao conjunto do protótipo, nesta versão ele **não** é lido pelo ESP32 nem pelo *firmware* oficial; a vazão publicada no painel vem exclusivamente do YF-S201. A ligação da saída de pulsos do TUF-2000M ao ESP32 e a sua calibração por medição volumétrica são o próximo passo para usar a medição não invasiva no painel. O sistema não envia SMS nem e-mail: os alertas aparecem no painel, como notificação do navegador e na tela de chamados, e no visor do nó.

#### Situação da versão final

&ensp;&ensp;&ensp; Em 17/12/2026, dos 19 pontos do Quadro 59, 16 estão corrigidos, 2 estão parcialmente corrigidos (pontos 4 e 9) e 1 foi formalizado como fora de escopo para a POC (ponto 3, BMP280/BME280); nenhum está pendente. Entre os corrigidos, os pontos 11, 12 e 13 mantêm limites de bancada: perda em quedas longas, cartão SD ausente e pino flutuante sem o módulo de tensão. No Quadro 60, os 11 casos foram executados: 3 estão aprovados (`CT105`, `CT110` e `CT114`) e 8 estão parciais (`CT104`, `CT106` a `CT109` e `CT111` a `CT113`), com as pendências registradas em cada caso. A rodada final foi concluída no EMQX Cloud, com TLS na porta 8883. As Imagens 54 e 55 (bancada) foram registradas em 16/12/2026, e as Imagens 56 a 59, em 17/12/2026.

&ensp;&ensp;&ensp; A Sprint 5 encerra-se em 17/12/2026 com essa situação. Os limites que permanecem e os próximos passos estão na Seção 4.

## <a name="c4"></a>4. Conclusões e Recomendações

&ensp;Esta seção corresponde às conclusões do template do projeto; a Seção 5 traz as referências. Ela responde a duas perguntas: como o protótipo atende aos objetivos do projeto e quais melhorias os testes das Seções 3.4.4 e 3.4.5 recomendam à JLL. A Seção 4.1 trata só do que foi validado na prova de conceito (POC), a 4.2 mostra os limites dos testes, e a 4.3 traz o roteiro para a implantação.

### 4.1. Como o protótipo atende aos objetivos do projeto

&ensp;O objetivo geral da JLL é integrar manutenção, consumo de água e energia e sustentabilidade, hoje acompanhados de forma manual e separada (Seção 1.1). Na escala da POC, com um nó e um prédio, o protótipo faz essa integração: o mesmo nó mede a condição do ativo e o consumo, e a mesma plataforma mostra as leituras, os alertas e os indicadores de sustentabilidade, sem digitação manual. O Quadro 73 liga cada objetivo ao que foi validado.

<div align="center">
<sup>Quadro 73 - Objetivos do projeto, o que a POC validou e a evidência</sup>
</div>

| Objetivo da JLL (Seção 1.1) | O que a POC validou | Evidência |
| :--- | :--- | :--- |
| Reduzir corretivas e agir pela condição real do ativo | O nó mede vazão, corrente, temperatura e vibração e sinaliza o problema no local. A plataforma abre o alerta, e o técnico registra a ciência. O alerta mostra a situação atual e não prevê falhas | `CT88`, `CT94`, `CT95` |
| Dar visibilidade para decidir mais rápido | As leituras chegam ao painel sem recarregar a página, e cada perfil vê as telas do seu trabalho. Sem leituras por mais de 15 s, a plataforma avisa que o nó perdeu a comunicação | `CT91`, `CT92`, `CT113` |
| Comparar edifícios e identificar desperdícios | A tela Sustentabilidade compara os prédios por EUI, WUI e consumo por ocupante, no mesmo período e nas mesmas unidades. O fluxo lento contínuo, sinal de vazamento, gera alerta de atenção | `CT94`, `CT111` |
| Alinhar os edifícios a critérios ESG e LEED | Consumo, EUI, WUI e CO2e são calculados com dados reais do banco (1.154 leituras da bancada), e a tela informa a cobertura | `CT112` |
| Controlar as contas de água e energia | O consumo fica gravado com data e origem e pode ser exportado em CSV para conferência com a fatura. A análise de tarifas não faz parte da POC | `CT103`, `CT114` |
| Depender menos de terceiros e crescer aos poucos | Firmware, backend e frontend são próprios, divididos em módulos e com testes automatizados. A comunicação usa um padrão aberto (MQTT), e só o broker é um serviço contratado | `CT90`, `CT114` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;Para a proposta de valor da JLL (Seção 3.1.4), dois resultados pesam mais. O primeiro é a confiança no dado: um sensor desconectado é gravado como `null` e `indisponivel`, e não como zero (`CT89`, `CT97`), e um total com dias sem leitura aparece como parcial (`CT112`). O segundo é o ciclo completo do alerta: ele nasce da leitura, chega ao técnico, e a ciência volta ao display do nó (`CT94`).

&ensp;No fechamento da Sprint 5, dos 43 requisitos funcionais, 24 estão implementados, 14 parciais e 5 planejados (Quadro 20). Os 17 casos de teste da Seção 3.4.4 foram aprovados. Dos 11 da Seção 3.4.5, 3 foram aprovados (`CT105`, `CT110` e `CT114`) e 8 ficaram parciais.

### 4.2. Limites do que foi testado

&ensp;A POC comprova que a solução funciona, e não quanto ela economiza em um prédio em operação. Os limites abaixo devem ser considerados antes de uma decisão de investimento:

- **Escala:** há um nó físico em um prédio. Os prédios Berrini e Jardins são demonstrativos, e a comparação completa depende de instalar mais nós (`RF017`).
- **Consumo medido:** as leituras reais cobrem 1 de 30 dias (3 %) e somam 0,0002 kWh e 0 L. O `CT112` confirma a origem real dos dados e a cobertura parcial, e os testes unitários (`CT114`) cobrem o cálculo; nenhum dos dois mede o desempenho de um edifício. Com consumo tão baixo, a tela mostra `0 kWh` e `0 kg CO2e`.
- **Queda de rede:** a fila do nó guarda 60 leituras, cerca de 30 s, e a meta da `RNF05` é de 30 min. No `CT107`, na queda de cerca de 3 min com o EMQX Cloud TLS, a fila reteve 60 leituras e descartou 220, o que deixa lacuna no histórico. Com a rede de volta, as 60 foram gravadas com `reenviada = 1`. No mesmo ensaio (`CT105`), o *Last Will* `offline` chegou às `18:15:21Z`, e o nó reconectou às `18:17:58Z`. Além disso, as leituras saem em QoS 0, sem confirmação do broker, porque a biblioteca `PubSubClient` não publica em QoS 1.
- **Energia:** o módulo de tensão `ZMPT101B` apresentou defeito. Com ele desconectado, a entrada solta do ESP32 gerou tensões falsas de 82,9 a 150,5 V (`CT108`). Na alimentação pela USB, a placa reiniciou por *brownout* ao ligar o Wi-Fi depois de um corte de energia (`CT106`).
- **Água:** na inicialização, a tela da água mostra sempre `Pino 25: OK!`, porque o `YF-S201` não gera pulsos com a água parada. Um cabo solto só é percebido com a água passando.
- **Umidade:** o `BMP280` mede só a temperatura. A umidade é publicada como `null` e `indisponivel` (`RN12`, `CT104`).
- **Alertas e segurança:** a gestora também recebeu o alerta de atenção, que a `RN15` reserva aos técnicos (`CT113`). O backend aceita HTTPS, mas o frontend da bancada usa HTTP (`CT109`).
- **Critérios de sucesso (Quadro 1):** a coleta automática foi atendida, com 100 % das leituras vindas de sensor. Os alertas e a comparação entre propriedades foram atendidos em parte. Ainda não foram medidos a exibição em até 5 s (o `CT69` registrou menos de 10 s), o teste contínuo de 8 h e a aprovação dos usuários da JLL com o questionário SUS.

### 4.3. Recomendações à JLL

&ensp;O Quadro 74 traz o roteiro recomendado, em três etapas. São passos ainda não validados na POC: cada um responde a um limite encontrado, e a última coluna mostra como confirmar que ele foi resolvido.

<div align="center">
<sup>Quadro 74 - Roteiro de implantação recomendado à JLL</sup>
</div>

| Etapa | Recomendação | Motivo | Como confirmar |
| :--- | :--- | :--- | :--- |
| 1. Antes do piloto | Medir a energia com o `PZEM-004T V4.0`, no lugar do `SCT-013` e do `ZMPT101B` | Entrega tensão, corrente, potência e energia já calibradas. Elimina a entrada que gerou tensões falsas e a amostragem que ainda ocupa o `loop()` por cerca de 1 s | Repetir o `CT108` e comparar com um medidor de referência |
| 1. Antes do piloto | Ampliar a fila do nó para 30 min (360 ciclos, Seção 3.3.7) e publicar em QoS 1, com outra biblioteca MQTT | A fila atual enche em cerca de 30 s | `CT107` e `CT37`, com 99 % das leituras reenviadas |
| 1. Antes do piloto | Trocar o `BMP280` pelo `BME280` | Acrescenta a umidade sem mudar o código, porque o firmware já reconhece o sensor e a grandeza já é publicada | `CT104` com a umidade `valida` |
| 1. Antes do piloto | Servir o sistema por HTTPS, com certificado gerenciado em um proxy reverso | O login e os dados passam pela rede do prédio | `CT109` e `CT56` pelo endereço `https://` |
| 1. Antes do piloto | Enviar ao gestor só os alertas críticos | Corrige o desvio da `RN15` | Repetir o `CT113` |
| 2. Piloto (20 nós) | Montar o nó em placa dedicada (PCB) e caixa IP54, com fonte de 5 V / 2 A e instalação por eletricista | A protoboard fica exposta e tem mau contato, e a placa reiniciou quando alimentada pela USB do notebook | `CT38`, com 48 h sem reinício |
| 2. Piloto (20 nós) | Medir a água com hidrômetro com selo do Inmetro e saída de pulsos. Onde o cano não puder ser cortado, avaliar o ultrassônico `TUF-2000M` | O `YF-S201` é um sensor de bancada, sem certificação | Comparar com um volume conhecido |
| 2. Piloto (20 nós) | Medir o sinal Wi-Fi de cada ponto antes de instalar o nó | Na bancada, o sinal oscilou entre −68 e −92 dBm e gerou alertas repetidos | `CT45` (mínimo de −85 dBm) e `CT52` (cobertura de 95 %) |
| 2. Piloto (20 nós) | Migrar o banco do SQLite para o PostgreSQL com TimescaleDB | A POC gravou os dados de um nó; o piloto grava os de 20 nós por 6 meses | `CT59`, sem perda a 20 mensagens por segundo |
| 3. Expansão | Enviar os alertas por notificação push e SMS | Hoje, o aviso só aparece no nó e com o painel aberto | Parte remota do `CT40` |
| 3. Expansão | Instalar nós em outros prédios e criar as telas de cadastro e de regras de alerta | Só um prédio tem dados reais, e os cadastros novos dependem da carga inicial ou da API | `CT111` com dois prédios reais e `CT55` |
| 3. Expansão | Criar as funções planejadas: visão que cruza manutenção e consumo, comparação entre períodos, leitura manual, importação de CSV e impressão de alerta | Completam o `RF025`, o `RF026` e do `RF032` ao `RF034` | Verificações descritas no Quadro 20 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;O piloto de 20 nós está estimado em R$ 13.133,07 de investimento e R$ 178,94 por mês de operação (Seção 3.1.8). O `PZEM-004T`, o hidrômetro, a placa dedicada e a migração do banco não entram nessa conta.

&ensp;**Testes a fazer no piloto.** Ficaram sem resultado registrado os casos `CT01` a `CT19` (simulador, conferidos só com o código), `CT25` a `CT27` e `CT30` a `CT34` (bancada) e `CT82` a `CT86` (comandos e sinalização no nó). Parte desses comportamentos apareceu em outros casos: sensor desconectado (`CT77`), queda da internet (`CT71`) e ciência do alerta (`CT94`). Entre os não funcionais, têm prioridade o `CT36` (dez quedas de rede), o `CT38` (48 h de operação), o `CT44` (tensão nos pinos) e o `CT59` (carga de 20 nós). No Quadro 18, 14 das 20 metas ainda são estimativas. Elas devem ser revistas com a JLL a partir dessas medições.

&ensp;Em resumo, a POC mostra que a solução funciona do sensor ao painel e de volta ao nó, e serve de base para um piloto. Ela ainda não permite dizer quanto a JLL economizaria. O piloto deve responder a isso ao comparar o EUI, o WUI e as manutenções corretivas de cada prédio antes e depois da instalação. A referência é de cerca de R$ 6.525 por ano: se os 20 nós evitarem mais do que isso em desperdícios e falhas, o investimento se paga (Seção 3.1.8.4).

## <a name="c5"></a>5. Referências

<a name="ref1"></a>1. JLL. **Projeto Parceiro 1AMD4**: solução para IoT: plataforma IoT para gestão de facilities. São Paulo: Inteli, 2026. Termo de Abertura de Projeto (TAPI). Documento interno, não publicado.

<a name="ref2"></a>2. INTERNATIONAL ORGANIZATION FOR STANDARDIZATION; INTERNATIONAL ELECTROTECHNICAL COMMISSION. **ISO/IEC 10746-1:1998**: information technology: open distributed processing: reference model: overview. Genebra: ISO/IEC, 1998. Equivalente à Recomendação ITU-T X.901.

<a name="ref3"></a>3. INTERNATIONAL ORGANIZATION FOR STANDARDIZATION; INTERNATIONAL ELECTROTECHNICAL COMMISSION. **ISO/IEC 10746-3:2009**: information technology: open distributed processing: reference model: architecture. Genebra: ISO/IEC, 2009.

<a name="ref4"></a>4. INTERNATIONAL TELECOMMUNICATION UNION. **ITU-T Recommendations X.901 a X.904**: information technology: open distributed processing: reference model. Genebra: ITU-T, 1997-2009.

<a name="ref5"></a>5. LININGTON, Peter F.; MILOSEVIC, Zoran; TANAKA, Akira; VALLECILLO, Antonio. **Building enterprise systems with ODP**: an introduction to open distributed processing. Boca Raton: CRC Press, 2011.

<a name="ref6"></a>6. LININGTON, Peter F. RM-ODP: the architecture. In: RAYMOND, Kerry; ARMSTRONG, Liz (ed.). **Open distributed processing**: experiences with distributed environments. Londres: Chapman & Hall, 1995. p. 15-33.

<a name="ref7"></a>7. PORTER, Michael E. The five competitive forces that shape strategy. **Harvard Business Review**, Boston, v. 86, n. 1, p. 78-93, jan. 2008.

<a name="ref8"></a>8. KOTLER, Philip; KELLER, Kevin Lane. **Administração de marketing**. 15. ed. São Paulo: Pearson Education do Brasil, 2018.

<a name="ref9"></a>9. OSTERWALDER, Alexander; PIGNEUR, Yves; BERNARDA, Gregory; SMITH, Alan. **Value proposition design**: how to create products and services customers want. Hoboken: Wiley, 2014.

<a name="ref10"></a>10. PROJECT MANAGEMENT INSTITUTE. **Um guia do conhecimento em gerenciamento de projetos (Guia PMBOK)**. 6. ed. Newtown Square: PMI, 2017.

<a name="ref11"></a>11. BRASIL. Lei nº 13.709, de 14 de agosto de 2018. Lei Geral de Proteção de Dados Pessoais (LGPD). **Diário Oficial da União**: seção 1, Brasília, DF, 15 ago. 2018. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm. Acesso em: 20 out. 2026.

<a name="ref12"></a>12. COOPER, Alan; REIMANN, Robert; CRONIN, David; NOESSEL, Christopher. **About face**: the essentials of interaction design. 4. ed. Indianapolis: Wiley, 2014.

<a name="ref13"></a>13. DAM, Rikke Friis; SIANG, Teo Yu. **Personas**: a simple introduction. [S. l.]: Interaction Design Foundation, 2025. Disponível em: https://ixdf.org/literature/article/personas-why-and-how-you-should-use-them. Acesso em: 20 out. 2026.

<a name="ref14"></a>14. GOTHELF, Jeff; SEIDEN, Josh. **Lean UX**: designing great products with agile teams. 2. ed. Sebastopol: O'Reilly Media, 2016.

<a name="ref15"></a>15. GIBBONS, Sarah. **Journey mapping 101**. [*S. l.*]: Nielsen Norman Group, 9 dez. 2018. Disponível em: https://www.nngroup.com/articles/journey-mapping-101/. Acesso em: 28 out. 2026.

<a name="ref16"></a>16. KRAUSE, Rachel. **Storyboards help visualize UX ideas**. [*S. l.*]: Nielsen Norman Group, 15 jul. 2018. Disponível em: https://www.nngroup.com/articles/storyboards-visualize-ideas/. Acesso em: 31 out. 2026.

<a name="ref17"></a>17. SOMMERVILLE, Ian. **Engenharia de software**. 10. ed. São Paulo: Pearson Education do Brasil, 2018.

<a name="ref18"></a>18. OASIS. **MQTT version 3.1.1**. [*S. l.*]: OASIS, 2014. Disponível em: https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/mqtt-v3.1.1.html. Acesso em: 26 out. 2026.

<a name="ref19"></a>19. IEEE. **IEEE Std 828-2012**: IEEE standard for configuration management in systems and software engineering. Piscataway: IEEE, 2012.

<a name="ref20"></a>20. IPC. **IPC-2581C**: generic requirements for printed board assembly products manufacturing description data and transfer methodology. Bannockburn: IPC, 2020. Disponível em: https://www.ipc.org/TOC/IPC-2581C-toc.pdf. Acesso em: 23 out. 2026.

<a name="ref21"></a>21. INTERNATIONAL ORGANIZATION FOR STANDARDIZATION; INTERNATIONAL ELECTROTECHNICAL COMMISSION. **ISO/IEC 25010:2023**: systems and software engineering: systems and software quality requirements and evaluation (SQuaRE): product quality model. Genebra: ISO/IEC, 2023.

<a name="ref22"></a>22. JLL. **JLL reports financial results for second-quarter 2026**. Chicago, 30 jul. 2026. Disponível em: https://www.jll.com/en-us/newsroom/jll-reports-financial-results-for-second-quarter-2026. Acesso em: 19 out. 2026.

<a name="ref23"></a>23. MARKETSCREENER. **Jones Lang LaSalle Incorporated**: news. [*S. l.*], 2026. Disponível em: https://ch.marketscreener.com/kurs/aktie/JONES-LANG-LASALLE-INCORP-13180/news-andere-sprachen/. Acesso em: 19 out. 2026.

<a name="ref24"></a>24. MARKETBEAT. **Jones Lang LaSalle Q2 earnings call highlights**. [*S. l.*], 31 jul. 2026. Disponível em: https://www.marketbeat.com/instant-alerts/jones-lang-lasalle-q2-earnings-call-highlights-2026-07-31/. Acesso em: 19 out. 2026.

<a name="ref25"></a>25. JLL. **About JLL**. Chicago, [2026]. Disponível em: https://www.jll.com/en-us/about-jll. Acesso em: 19 out. 2026.

<a name="ref26"></a>26. THE MOTLEY FOOL. **JLL (JLL) Q2 2026 earnings call transcript**. [*S. l.*], 2026. Disponível em: https://www.webull.com/news/15319458574574592. Acesso em: 19 out. 2026.

<a name="ref27"></a>27. JLL. **JLL reports 2025 financial results for fourth quarter and full year**. Chicago, 18 fev. 2026. Disponível em: https://www.jll.com/en-ch/newsroom/jll-reports-2025-financial-results-for-fourth-quarter-and-full-year. Acesso em: 19 out. 2026.

<a name="ref28"></a>28. JLL. **JLL introduces Accelerate 2030 Strategy and long-term financial targets**. Chicago, 12 mar. 2026. Disponível em: https://www.jll.com/en-us/newsroom/jll-introduces-accelerate-2030-strategy-and-long-term-financial-targets. Acesso em: 19 out. 2026.

<a name="ref29"></a>29. ALPHAQUERY. **Jones Lang LaSalle Incorporated (JLL) earnings history**. [*S. l.*], 2026. Disponível em: https://www.alphaquery.com/stock/JLL/earnings-history. Acesso em: 19 out. 2026.

<a name="ref30"></a>30. CBRE. **CBRE Group, Inc. reports financial results for Q2 2026**. Dallas, 29 jul. 2026. Disponível em: https://www.cbre.com/press-releases/cbre-q2-2026-earnings. Acesso em: 19 out. 2026.

<a name="ref31"></a>31. BISNOW. **LaSalle Investment Management**. [*S. l.*], 2026. Disponível em: https://www.bisnow.com/sponsor/lasalle-investment-management-54446. Acesso em: 19 out. 2026.

<a name="ref32"></a>32. LASALLE INVESTMENT MANAGEMENT. **LaSalle announces $230 million expansion of joint venture with UDR, Inc**. Chicago, 18 dez. 2025. Disponível em: https://finviz.com/news/257944/lasalle-announces-230-million-expansion-of-joint-venture-with-udr-inc. Acesso em: 19 out. 2026.

<a name="ref33"></a>33. DATACENTERDYNAMICS. **JLL: data center demand exceeds expectations, doubles year-over-year**. Londres, 2026. Disponível em: https://www.datacenterdynamics.com/en/news/jll-data-center-demand-exceeds-expectations-doubles-year-over-year. Acesso em: 19 out. 2026.

<a name="ref34"></a>34. FACILITIES DIVE. **JLL gains from integrated services, Class A office demand**. Washington, 2026. Disponível em: https://www.facilitiesdive.com/news/jll-gains-from-integrated-services-class-a-office-demand/826599/. Acesso em: 19 out. 2026.

<a name="ref35"></a>35. JLL. **AI redesigns jobs, not cuts them**: JLL study reveals business leaders expect workforce growth ahead. Chicago, 14 jul. 2026. Disponível em: https://www.jll.com/en-jp/newsroom/ai-redesigns-jobs-not-cuts-them. Acesso em: 19 out. 2026.

<a name="ref36"></a>36. CARNM – COMMERCIAL ASSOCIATION OF REALTORS NEW MEXICO. **Here's what to expect for commercial real estate in 2026**. [*S. l.*], 30 dez. 2025. Disponível em: https://carnm.realtor/?p=28984. Acesso em: 19 out. 2026.

<a name="ref37"></a>37. FEDERAL RESERVE. **Federal Reserve issues FOMC statement**. Washington, 16 set. 2026. Disponível em: https://federalreserve.gov/newsevents/pressreleases/monetary20260916a.htm. Acesso em: 19 out. 2026.

<a name="ref38"></a>38. COMMERCIAL OBSERVER. **As Fed hikes rates for first time since 2023, commercial real estate comes to terms**. Nova York, set. 2026. Disponível em: https://commercialobserver.com/?p=579709. Acesso em: 19 out. 2026.

<a name="ref39"></a>39. MARCUS & MILLICHAP. **Fed raises the overnight rate, reinforcing a high-cost CRE environment**. Calabasas, set. 2026. Disponível em: https://www.marcusmillichap.com/research/research-brief/2026/09/research-brief-september-financial-markets. Acesso em: 19 out. 2026.

<a name="ref40"></a>40. FARAUDO, Franco. Ring's surveillance backlash is a warning shot for commercial real estate. **Propmodo Technology**, [*S. l.*], 18 fev. 2026. Disponível em: https://technology.propmodo.com/p/ring-s-surveillance-backlash-is-a-warning-shot-for-commercial-real-estate. Acesso em: 19 out. 2026.

<a name="ref41"></a>41. CUSHMAN & WAKEFIELD. **Cushman & Wakefield forecasts U.S. CRE market shift from resilience to optimism in 2026**. Nova York, 4 dez. 2025. Disponível em: https://www.cushmanwakefield.com/en/united-states/news/2026/01/forecasts-us-cre-market-shift-from-resilience-to-optimism-in-2026. Acesso em: 19 out. 2026.

<a name="ref42"></a>42. KUWAIT TIMES. **Fed raises rates to tackle 'too high' inflation, irking Trump**. Cidade do Kuwait, set. 2026. Disponível em: https://kuwaittimes.com/article/49973/business/fed-raises-rates-to-tackle-too-high-inflation-irking-trump/. Acesso em: 19 out. 2026.

<a name="ref43"></a>43. NUVEMSHOP. **Gerador de política de privacidade**. [*S. l.*], [2026]. Disponível em: https://www.nuvemshop.com.br/ferramentas/gerador-politica-de-privacidade. Acesso em: 20 out. 2026.

<a name="ref44"></a>44. BRASIL. Lei nº 12.965, de 23 de abril de 2014. Estabelece princípios, garantias, direitos e deveres para o uso da Internet no Brasil. **Diário Oficial da União**: seção 1, Brasília, DF, 24 abr. 2014. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm. Acesso em: 20 out. 2026.

<a name="ref45"></a>45. ESPRESSIF SYSTEMS. **ESP32-WROOM-32**: datasheet, versão 3.8. Xangai: Espressif Systems, 2026. Disponível em: https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32_datasheet_en.pdf. Acesso em: 23 out. 2026.

<a name="ref46"></a>46. BOSCH SENSORTEC. **BME280**: combined humidity and pressure sensor: data sheet. Documento BST-BME280-DS002-24. Reutlingen: Bosch Sensortec, 2024. Disponível em: https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf. Acesso em: 23 out. 2026.

<a name="ref47"></a>47. YHDC. **SCT013-030**: current transformer: product specification. [*S. l.*]: YHDC, 7 ago. 2015. Disponível em: https://cdn.eicom.ru/media/PDF/5605856.pdf. Acesso em: 16 dez. 2026.

<a name="ref48"></a>48. PHIPPS ELECTRONICS. **YF-S201**: water flow sensor: datasheet. [*S. l.*]: Phipps Electronics, 2024. Disponível em: https://www.phippselectronics.com/wp-content/uploads/2024/04/YF-S201-Datasheet.pdf. Acesso em: 23 out. 2026.

<a name="ref49"></a>49. INVENSENSE. **MPU-6000 and MPU-6050**: product specification, revision 3.4. Documento PS-MPU-6000A-00. Sunnyvale: InvenSense, 2013. Disponível em: https://cdn.shopify.com/s/files/1/0019/9213/0669/files/MPU-6050_DataSheet_V3_4.pdf. Acesso em: 23 out. 2026.

<a name="ref50"></a>50. ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 5410**: instalações elétricas de baixa tensão. Rio de Janeiro: ABNT, 2004.

<a name="ref51"></a>51. VUORIKARI, Riina; KLUZER, Stefano; PUNIE, Yves. **DigComp 2.2**: the digital competence framework for citizens: with new examples of knowledge, skills and attitudes. Luxembourg: Publications Office of the European Union, 2022. Disponível em: https://publications.jrc.ec.europa.eu/repository/handle/JRC128415. Acesso em: 20 out. 2026.

<a name="ref52"></a>52. WORLD WIDE WEB CONSORTIUM. **Web Content Accessibility Guidelines (WCAG) 2.1**. [*S. l.*]: W3C, 2018. Disponível em: https://www.w3.org/TR/WCAG21/. Acesso em: 26 out. 2026.

<a name="ref53"></a>53. INTERNET ENGINEERING TASK FORCE. **RFC 5246**: the Transport Layer Security (TLS) protocol version 1.2. [*S. l.*]: IETF, 2008. Disponível em: https://www.rfc-editor.org/rfc/rfc5246. Acesso em: 26 out. 2026.

<a name="ref54"></a>54. CONVENTIONAL COMMITS. **Conventional Commits 1.0.0**. [*S. l.*], 2019. Disponível em: https://www.conventionalcommits.org/pt-br/v1.0.0/. Acesso em: 26 out. 2026.

<a name="ref55"></a>55. EMQ TECHNOLOGIES. **EMQX Cloud documentation**: Serverless deployment. [*S. l.*]: EMQ Technologies, [2026]. Disponível em: https://docs.emqx.com/en/cloud/latest/create/serverless.html. Acesso em: 19 nov. 2026.

<a name="ref56"></a>56. O'LEARY, Nick. **PubSubClient**: a client library for the Arduino Ethernet Shield that provides support for MQTT. Versão 2.8. [*S. l.*]: GitHub, 2020. Disponível em: https://github.com/knolleary/pubsubclient. Acesso em: 19 nov. 2026.

<a name="ref57"></a>57. INTERNET ENGINEERING TASK FORCE. **RFC 6455**: the WebSocket protocol. [*S. l.*]: IETF, 2011. Disponível em: https://www.rfc-editor.org/rfc/rfc6455. Acesso em: 10 nov. 2026.

<a name="ref58"></a>58. INTERNET ENGINEERING TASK FORCE. **RFC 5905**: Network Time Protocol version 4: protocol and algorithms specification. [*S. l.*]: IETF, 2010. Disponível em: https://www.rfc-editor.org/rfc/rfc5905. Acesso em: 10 nov. 2026.

<a name="ref59"></a>59. HALLIDAY, David; RESNICK, Robert; WALKER, Jearl. **Fundamentos de física**: eletromagnetismo. 10. ed. Rio de Janeiro: LTC, 2016. v. 3.

<a name="ref60"></a>60. MINIPA DO BRASIL. **ET-1002**: multímetro digital, ficha técnica. São Paulo: Minipa do Brasil, [2022?]. Disponível em: https://global.cdn.magazord.com.br/casadainstrumentacao/img/2022/11/produto/180/et-1002-minipa-proposta-tecnica.pdf. Acesso em: 17 nov. 2026.

<a name="ref61"></a>61. OBJECT MANAGEMENT GROUP. **OMG Unified Modeling Language (OMG UML)**: version 2.5.1. Needham: OMG, 2017. Disponível em: https://www.omg.org/spec/UML/2.5.1/PDF. Acesso em: 24 nov. 2026.

<a name="ref62"></a>62. BOSCH SENSORTEC. **BMP280**: digital pressure sensor: data sheet. Documento BST-BMP280-DS001. Reutlingen: Bosch Sensortec, [2021?]. Disponível em: https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bmp280-ds001.pdf. Acesso em: 2 dez. 2026.

<a name="ref63"></a>63. EMQ TECHNOLOGIES. **EMQX Cloud documentation**: pricing and billing. [*S. l.*]: EMQ Technologies, [2026]. Disponível em: https://docs.emqx.com/en/cloud/latest/price/pricing.html. Acesso em: 2 dez. 2026.

<a name="ref64"></a>64. HIVEMQ. **HiveMQ Cloud pricing**: fully managed MQTT platform. Landshut: HiveMQ, [2026]. Disponível em: https://www.hivemq.com/pricing/fully-managed/. Acesso em: 2 dez. 2026.

<a name="ref65"></a>65. ECLIPSE FOUNDATION. **Eclipse Mosquitto**: an open source MQTT broker. [*S. l.*]: Eclipse Foundation, [2026]. Disponível em: https://mosquitto.org/. Acesso em: 2 dez. 2026.

<a name="ref66"></a>66. AMAZON WEB SERVICES. **AWS IoT Core pricing**. Seattle: Amazon Web Services, [2026]. Disponível em: https://aws.amazon.com/iot-core/pricing/. Acesso em: 2 dez. 2026.

<a name="ref67"></a>67. OPENJS FOUNDATION. **Node.js v22 documentation**: SQLite. [*S. l.*]: OpenJS Foundation, [2026]. Disponível em: https://nodejs.org/docs/latest-v22.x/api/sqlite.html. Acesso em: 2 dez. 2026.

<a name="ref68"></a>68. SQLITE. **SQLite copyright**. [*S. l.*]: SQLite, [2026]. Disponível em: https://www.sqlite.org/copyright.html. Acesso em: 2 dez. 2026.

<a name="ref69"></a>69. META OPEN SOURCE. **React**: the library for web and native user interfaces. [*S. l.*]: Meta, [2026]. Disponível em: https://react.dev/. Acesso em: 2 dez. 2026.

<a name="ref70"></a>70. VOIDZERO. **Vite**: next generation frontend tooling. [*S. l.*]: VoidZero, [2026]. Disponível em: https://vite.dev/. Acesso em: 2 dez. 2026.

<a name="ref71"></a>71. RECHARTS GROUP. **Recharts**: a composable charting library built on React components. [*S. l.*]: Recharts, [2026]. Disponível em: https://recharts.org/. Acesso em: 2 dez. 2026.

<a name="ref72"></a>72. MQTT.JS. **MQTT.js**: the MQTT client for Node.js and the browser. [*S. l.*]: GitHub, [2026]. Disponível em: https://github.com/mqttjs/MQTT.js. Acesso em: 2 dez. 2026.

<a name="ref73"></a>73. TIGER DATA. **TimescaleDB editions**. New York: Tiger Data, [2026]. Disponível em: https://docs.timescale.com/about/latest/timescaledb-editions. Acesso em: 2 dez. 2026.

<a name="ref74"></a>74. INFLUXDATA. **InfluxDB OSS v2 documentation**. San Francisco: InfluxData, [2026]. Disponível em: https://docs.influxdata.com/influxdb/v2/. Acesso em: 2 dez. 2026.

<a name="ref75"></a>75. MONGODB. **Server Side Public License (SSPL)**. New York: MongoDB, [2026]. Disponível em: https://www.mongodb.com/legal/licensing/server-side-public-license. Acesso em: 2 dez. 2026.

<a name="ref76"></a>76. GRAFANA LABS. **Licensing**. New York: Grafana Labs, [2026]. Disponível em: https://grafana.com/licensing/. Acesso em: 2 dez. 2026.

<a name="ref77"></a>77. OPENJS FOUNDATION. **Node-RED**: low-code programming for event-driven applications. [*S. l.*]: OpenJS Foundation, [2026]. Disponível em: https://nodered.org/. Acesso em: 2 dez. 2026.

<a name="ref78"></a>78. ESPRESSIF SYSTEMS. **ESP32-S3 series**: datasheet. Xangai: Espressif Systems, [2025?]. Disponível em: https://www.espressif.com/sites/default/files/documentation/esp32-s3_datasheet_en.pdf. Acesso em: 2 dez. 2026.

<a name="ref79"></a>79. ESPRESSIF SYSTEMS. **ESP8266EX**: datasheet. Xangai: Espressif Systems, [2023?]. Disponível em: https://www.espressif.com/sites/default/files/documentation/0a-esp8266ex_datasheet_en.pdf. Acesso em: 2 dez. 2026.

<a name="ref80"></a>80. AOSONG ELECTRONICS. **Digital-output relative humidity & temperature sensor/module AM2302**: data sheet. Guangzhou: Aosong Electronics, [2010?]. Disponível em: https://cdn-shop.adafruit.com/datasheets/Digital+humidity+and+temperature+sensor+AM2302.pdf. Acesso em: 2 dez. 2026.

<a name="ref81"></a>81. AMAZON WEB SERVICES. **AWS Free Tier now offers $200 in credits and 6-month free plan to explore AWS at no cost**. Seattle: Amazon Web Services, 16 jul. 2025. Disponível em: https://aws.amazon.com/about-aws/whats-new/2025/07/aws-free-tier-credits-month-free-plan/. Acesso em: 2 dez. 2026.

<a name="ref82"></a>82. ESPRESSIF SYSTEMS. **ESP-IDF programming guide**: ESP-MQTT. Xangai: Espressif Systems, [2026]. Disponível em: https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/protocols/mqtt.html. Acesso em: 2 dez. 2026.

<a name="ref83"></a>83. ORÇAMENTOR. **SINAPI 88264**: eletricista com encargos complementares. Referência 10/2026, custo não desonerado, média nacional. [*S. l.*], 2026. Disponível em: https://orcamentor.com/composicao/88264/. Acesso em: 2 dez. 2026.

<a name="ref84"></a>84. ORÇAMENTOR. **SINAPI 88267**: encanador ou bombeiro hidráulico com encargos complementares. Referência 10/2026, custo não desonerado, média nacional. [*S. l.*], 2026. Disponível em: https://orcamentor.com/composicao/88267/. Acesso em: 2 dez. 2026.

<a name="ref85"></a>85. HOSTINGER. **Servidor VPS**: planos KVM 1, KVM 2, KVM 4 e KVM 8. [*S. l.*]: Hostinger, 2026. Disponível em: https://www.hostinger.com/br/servidor-vps. Acesso em: 2 dez. 2026.

<a name="ref86"></a>86. BANCO CENTRAL DO BRASIL. **Cotação do dólar PTAX**: taxa de venda de 02/12/2026. Brasília: BCB, 2026. Disponível em: https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/aplicacao. Acesso em: 2 dez. 2026.

<a name="ref87"></a>87. CALCULADORA DO MUNDO. **Enel SP 2026**: tarifa e valor do kWh em São Paulo. Tarifas homologadas pela Resolução Homologatória ANEEL nº 3.596/2026, vigentes de 04/07/2026 a 03/07/2027. [*S. l.*], 2026. Disponível em: https://www.calculadoradomundo.com.br/energia/tarifa-energia-por-distribuidora/enel-sp. Acesso em: 2 dez. 2026.

<a name="ref88"></a>88. BAI LING ELECTRONICS. **Vibration sensor switch SW-18015P/20P**: product details specification. Dongguan: Bai Ling Electronics, 2011. Disponível em: https://cdn.shopify.com/s/files/1/0672/9409/files/vibratio-sensor-datasheet.pdf. Acesso em: 2 dez. 2026.

<a name="ref89"></a>89. AÇÃO EDUCATIVA; CONHECIMENTO SOCIAL. **Relatório Inaf Brasil 2024**: alfabetismo: do analógico ao digital. São Paulo: Ação Educativa, 2025. Disponível em: https://alfabetismofuncional.org.br/wp-content/uploads/2026/04/relatorio-inaf-digital.pdf. Acesso em: 15 dez. 2026.


## <a name="c6"></a>6. Anexos

### 6.1 Relatório Técnico-Experimental de Física: Circuito RC

&ensp;Este anexo reúne o relatório técnico-experimental da disciplina de Física sobre a carga de um capacitor em um circuito RC série alimentado por fonte de tensão contínua. O objetivo é projetar um circuito com constante de tempo próxima de **60 s**, usando o resistor atribuído ao Grupo 5 e um resistor comercial escolhido pelo grupo, e depois comparar o comportamento teórico com as medições em bancada.

#### 6.1.1 Fundamentação Teórica

&ensp;Um capacitor é formado por duas placas condutoras separadas por um material isolante (dielétrico). Quando ele é ligado em série com uma resistência a uma fonte de tensão contínua V<sub>0</sub> = 5 V, a fonte passa a retirar elétrons de uma placa e a depositá-los na outra. As placas acumulam cargas de mesmo módulo e sinais opostos, e surge entre elas uma tensão V<sub>C</sub> = Q/C, proporcional à carga armazenada Q.

&ensp;No instante em que a chave é fechada (t = 0), o capacitor está descarregado (V<sub>C</sub> = 0). Toda a tensão da fonte fica sobre o resistor e a corrente é máxima, I<sub>0</sub> = V<sub>0</sub>/R<sub>eq</sub>. À medida que a carga se acumula, V<sub>C</sub> cresce e se opõe à fonte: sobra cada vez menos tensão sobre o resistor (V<sub>R</sub> = V<sub>0</sub> - V<sub>C</sub>), e a corrente diminui. Quanto menor a corrente, mais devagar o capacitor ganha carga. Por isso a carga não é linear: é rápida no início e cada vez mais lenta perto do fim.

&ensp;Aplicando a Lei das Malhas de Kirchhoff ao circuito série, com i = dQ/dt:

<div align="center"><img src="../assets/fisica_rc/eq_rc_01.svg" alt="Equação: V0 = Req i(t) + Q(t)/C ⟹ Req C dVC/dt + VC = V0"></div>

&ensp;Resolvendo essa equação diferencial de primeira ordem com a condição inicial V<sub>C</sub>(0) = 0, obtém-se a equação teórica da tensão no capacitor durante a carga<sup>[59](#ref59)</sup>:

<div align="center"><img src="../assets/fisica_rc/eq_rc_02.svg" alt="Equação: VC(t) = V0 · (1 - e-t/τ)"></div>

&ensp;A corrente no circuito decai exponencialmente no mesmo ritmo:

<div align="center"><img src="../assets/fisica_rc/eq_rc_03.svg" alt="Equação: i(t) = V0/Req · e-t/τ"></div>

&ensp;O parâmetro τ é a **constante de tempo** do circuito, definida pelo produto da resistência equivalente pela capacitância<sup>[59](#ref59)</sup>:

<div align="center"><img src="../assets/fisica_rc/eq_rc_04.svg" alt="Equação: τ = Req · C [Ω · F = s]"></div>

&ensp;A constante de tempo mede a **velocidade de carregamento**. Uma resistência maior limita mais a corrente, e uma capacitância maior exige mais carga para atingir a mesma tensão; nos dois casos a carga fica mais lenta e τ aumenta. Como τ aparece dividindo o tempo no expoente, a fração carregada depende só de quantas constantes de tempo se passaram, e não dos valores isolados de R e C. Substituindo t = nτ na equação de carga, obtém-se V<sub>C</sub>/V<sub>0</sub> = 1 - e<sup>-n</sup>, e a Tabela 6.1 apresenta essa fração para n = 1 a 5:

<div align="center">

<sup>Tabela 6.1 - Fração da tensão da fonte atingida pelo capacitor em múltiplos de τ</sup>

| Instante | V<sub>C</sub> / V<sub>0</sub> = 1 - e<sup>-n</sup> | V<sub>C</sub> para V<sub>0</sub> = 5 V | Interpretação |
|:---:|:---:|:---:|:---|
| t = 1τ | 63,2 % | 3,16 V | Definição prática de τ: tempo para atingir 63,2 % da tensão da fonte |
| t = 2τ | 86,5 % | 4,32 V | A carga já passou de quatro quintos do total |
| t = 3τ | 95,0 % | 4,75 V | Falta apenas 5 % para a tensão final |
| t = 4τ | 98,2 % | 4,91 V | Variação residual pequena |
| t ≈ 5τ | 99,3 % | 4,97 V | **Regime permanente**: o capacitor é considerado totalmente carregado |

<sup>Fonte: elaborado pelos autores (2026), a partir de V<sub>C</sub>(t) = V<sub>0</sub>(1 − e<sup>−t/τ</sup>).</sup>

</div>

&ensp;Matematicamente, V<sub>C</sub> só chegaria a V<sub>0</sub> com tempo infinito. Na prática, a partir de cerca de 5τ a diferença (0,7 %, ou 0,03 V) é maior que a resolução do multímetro usado (0,01 V, o menor passo do visor), mas menor que a exatidão dele (± 0,09 V, o quanto a leitura pode se afastar do valor real, seção 6.1.3). A corrente é praticamente nula e o capacitor se comporta como um circuito aberto em corrente contínua. Nesse ponto considera-se que o circuito atingiu o regime permanente.

#### 6.1.2 Projeto e Cálculo

&ensp;O projeto parte de três dados fixados pelo roteiro: a constante de tempo desejada τ ≈ 60 s, o capacitor C = 2200 µF = 0,0022 F e o resistor atribuído ao Grupo 5 na Tabela 1 do roteiro, R<sub>1</sub> = 160 kΩ. Com esse resistor sozinho, a constante de tempo seria τ = 160 000 · 0,0022 = 352 s, quase seis vezes maior que a desejada. Por isso associa-se um segundo resistor R<sub>2</sub> **em paralelo** com R<sub>1</sub>, o que reduz a resistência total. O conjunto R<sub>1</sub> ∥ R<sub>2</sub> fica **em série** com o capacitor e a fonte.

&ensp;A Imagem 60 apresenta o esquemático elétrico do circuito, com os nós A (saída de 5 V e entrada dos dois resistores) e B (saída dos resistores, terminal positivo do capacitor e leitura em A0).

<div align="center">

**Imagem 60 - Esquemático elétrico do circuito RC: R₁ em paralelo com R₂, em série com o capacitor C**

<img src="../assets/fisica_rc/rc_esquematico.png" alt="Esquemático com a fonte de 5 V, R1 de 160 kΩ em paralelo com R2 de 33 kΩ, capacitor de 2200 µF em série e leitura de Vc no pino A0" width="85%">

<sup>Fonte: Elaborado pelos autores (2026).</sup>

</div>

**Passo 1:** Resistência equivalente ideal. Isolando R<sub>eq</sub> na definição de constante de tempo:

<div align="center"><img src="../assets/fisica_rc/eq_rc_05.svg" alt="Equação: τ = Req · C ⟹ Req,ideal = τ/C = (60 s)/(0,0022 F) ≈ 27 272,73 Ω"></div>

**Passo 2:** Equação da associação em paralelo. Para dois resistores em paralelo:

<div align="center"><img src="../assets/fisica_rc/eq_rc_06.svg" alt="Equação: 1/Req = 1/R1 + 1/R2 ⟹ Req = (R1 · R2)/(R1 + R2)"></div>

**Passo 3:** Isolando R₂. Multiplicando os dois lados por (R<sub>1</sub> + R<sub>2</sub>) e reagrupando os termos em R<sub>2</sub>:

<div align="center"><img src="../assets/fisica_rc/eq_rc_07.svg" alt="Equação: Req (R1 + R2) = R1 R2 ⟹ Req R1 = R2 (R1 - Req) ⟹ R2 = (R1 · Req)/(R1 - Req)"></div>

**Passo 4:** Valor calculado de R₂. Substituindo R<sub>1</sub> = 160 000 Ω e R<sub>eq,ideal</sub> = 27 272,73 Ω:

<div align="center"><img src="../assets/fisica_rc/eq_rc_08.svg" alt="Equação: R2,calculado = (160 000 · 27 272,73)/(160 000 - 27 272,73) = (4,3636 × 10^9)/(132 727,27) ≈ 32 876,71 Ω ≈ 32,88 kΩ"></div>

**Passo 5:** Comparação com os resistores comerciais. O valor de 32,88 kΩ não existe comercialmente. A Tabela 6.2 compara os resistores disponíveis na Tabela 2 do roteiro, calculando para cada um a resistência equivalente R<sub>eq</sub> = R<sub>1</sub> R<sub>2</sub>/(R<sub>1</sub> + R<sub>2</sub>) e a constante de tempo τ = R<sub>eq</sub> · C resultantes.

<div align="center">

<sup>Tabela 6.2 - Comparação entre os resistores comerciais candidatos para R₂</sup>

| R₂ comercial | Desvio em relação a R₂ calculado | R<sub>eq</sub> resultante | τ resultante | Desvio em relação a 60 s |
|:---:|:---:|:---:|:---:|:---:|
| **33 kΩ** | **+0,37 %** | **27 357,51 Ω** | **60,19 s** | **+0,31 %** |
| 39 kΩ | +18,63 % | 31 356,78 Ω | 68,98 s | +14,97 % |
| 43 kΩ | +30,79 % | 33 891,63 Ω | 74,56 s | +24,27 % |
| 47 kΩ | +42,96 % | 36 328,50 Ω | 79,92 s | +33,20 % |

<sup>Fonte: elaborado pelos autores (2026).</sup>

</div>

**Passo 6:** Justificativa da escolha. O roteiro pede τ ≈ 60 s com margem de ± 10 s, isto é, entre 50 s e 70 s, e manda escolher na Tabela 2 o valor mais próximo do R<sub>2</sub> calculado. O resistor de 33 kΩ é o mais próximo (diferença de 0,12 kΩ) e resulta em τ = 60,19 s, desvio de 0,31 %. O de 39 kΩ (τ = 68,98 s) também ficaria dentro da faixa, mas com pouca folga em relação ao limite de 70 s, o que seria arriscado diante da tolerância dos componentes (±5 % nos resistores de filme de carbono e até ±20 % no capacitor eletrolítico). Os de 43 kΩ (74,56 s) e 47 kΩ (79,92 s) já saem da faixa. Por isso o grupo adotou R<sub>2</sub> = 33 kΩ: o desvio de 0,31 % introduzido pela escolha comercial é desprezível frente à incerteza dos próprios componentes.

**Passo 7:** Valores teóricos finais do circuito. Com R<sub>1</sub> = 160 kΩ e R<sub>2</sub> = 33 kΩ:

<div align="center"><img src="../assets/fisica_rc/eq_rc_09.svg" alt="Equação: Req,real = (160 000 · 33 000)/(160 000 + 33 000) = (5,28 × 10^9)/(193 000) ≈ 27 357,51 Ω"></div>

<div align="center"><img src="../assets/fisica_rc/eq_rc_10.svg" alt="Equação: τteórico = Req,real · C = 27 357,51 · 0,0022 ≈ 60,19 s"></div>

<div align="center"><img src="../assets/fisica_rc/eq_rc_11.svg" alt="Equação: I0 = V0/Req,real = (5 V)/(27 357,51 Ω) ≈ 182,8 µA"></div>

&ensp;Os cálculos intermediários foram mantidos com mais casas decimais para não acumular erro de arredondamento. Como a meta de 60 s e a capacitância têm de 2 a 3 algarismos significativos e os resistores têm tolerância de ±5 %, o resultado deve ser lido como τ ≈ 60 s (60,2 s com três algarismos). O valor 60,19 s é usado apenas como parâmetro da curva teórica.

&ensp;Substituindo V<sub>0</sub> = 5,00 V e τ<sub>teórico</sub> = 60,19 s na equação de carga, obtém-se a **equação teórica final do circuito**, com t em segundos e V<sub>C</sub> em volts. Essa é a função usada na seção 6.1.6 (Análise Comparativa) para traçar a curva teórica:

<div align="center"><img src="../assets/fisica_rc/eq_rc_12.svg" alt="Equação: VC(t) = 5,00 · (1 - e-t/60,19)"></div>

&ensp;Assim, o circuito projetado tem R<sub>eq,real</sub> ≈ 27 357,51 Ω e τ<sub>teórico</sub> ≈ 60,19 s. Pela Tabela 6.1, o capacitor deve chegar a 3,16 V (63,2 %) em 60,19 s, a 4,75 V (95 %) em cerca de 181 s e ao regime permanente (5τ) em cerca de 301 s, o que justifica coletar os dados até 300 s.

#### 6.1.3 Montagem do Protótipo

&ensp;O circuito foi montado em protoboard com um **Arduino Uno** como fonte de 5 V e como sistema de aquisição (pino analógico A0, ADC de 10 bits de 0 V a 5 V) e com um **multímetro digital Minipa ET-1002**, usado para aferir os componentes e medir V<sub>C</sub> diretamente nos terminais do capacitor. O Arduino Uno foi preferido ao ESP32 do kit porque o ADC do ESP32 é limitado a 3,3 V e exigiria um divisor de tensão em paralelo com o capacitor, o que alteraria R<sub>eq</sub> e τ.

&ensp;Segundo a ficha técnica, a exatidão do multímetro é de ±(0,8 % + 5 dígitos) em tensão DC (faixa de 20 V) e em resistência (faixa de 200 kΩ)<sup>[60](#ref60)</sup>. Antes da energização, foram medidos a tensão entre os pinos 5V e GND (Arduino alimentado por USB) e os dois resistores. A tensão variou de 4,98 V a 5,00 V, dentro da exatidão do instrumento (± 0,09 V). Na escala de 200 kΩ, R<sub>1</sub> (nominal 160 kΩ, faixas marrom, azul, amarelo e dourado) mediu 158,2 kΩ (-1,1 %; ± 1,8 kΩ) e R<sub>2</sub> (nominal 33 kΩ, faixas laranja, laranja, laranja e dourado) mediu 32,0 kΩ (-3,0 %; ± 0,8 kΩ), ambos dentro da tolerância de ±5 %. Com os valores medidos:

<div align="center"><img src="../assets/fisica_rc/eq_rc_13.svg" alt="Equação: Req,medida = (158 200 · 32 000)/(158 200 + 32 000) ≈ 26 616 Ω τteórico,corrigido = Req,medida · C = 26 616 · 0,0022 ≈ 58,56 s"></div>

&ensp;Propagando as incertezas dos resistores, R<sub>eq,medida</sub> = 26,6 ± 0,6 kΩ e τ<sub>teórico,corrigido</sub> = 58,6 ± 1,3 s, valor 2,7 % menor que o nominal (60,19 s) e ainda próximo da meta de 60 s.

&ensp;As ligações seguem o esquemático da Imagem 60:

- pino 5V do Arduino Uno ao nó A (jumper branco), onde entram os terminais de um dos lados de R<sub>1</sub> e R<sub>2</sub>;
- terminais do outro lado de R<sub>1</sub> e R<sub>2</sub> unidos no nó B, onde se mede V<sub>C</sub>;
- nó B ao terminal positivo (ânodo) do capacitor eletrolítico EPCOS de 2200 µF (10 V, 85 °C) e ao pino A0 (jumper verde), que apenas lê a tensão;
- terminal negativo (cátodo, indicado pela faixa lateral) do capacitor ao GND do Arduino Uno (jumper azul);
- multímetro em paralelo com o capacitor (ponta positiva no nó B, negativa no GND), somente na coleta da Tabela 6.3; ele não aparece na Imagem 60.

&ensp;A Imagem 61 mostra a visão geral da montagem, a Imagem 62 detalha os resistores e o capacitor na protoboard e a Imagem 63 marca o pino de cada jumper no Arduino Uno.

<div align="center">

**Imagem 61 - Visão geral do protótipo RC montado em protoboard e conectado ao Arduino Uno**

<img src="../assets/fisica_rc/rc_prototipo_completo.jpeg" alt="Visão geral do circuito RC montado na protoboard conectado aos pinos 5V, GND e A0 do Arduino Uno" width="75%">

<sup>Fonte: Elaborado pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 62 - Detalhe da associação em paralelo de R₁ (160 kΩ) e R₂ (33 kΩ) com o capacitor de 2200 µF na protoboard**

<img src="../assets/fisica_rc/rc_protoboard_detalhe.jpeg" alt="Vista aproximada dos resistores de 160 kΩ e 33 kΩ em paralelo, do jumper verde de leitura em A0 e do capacitor eletrolítico EPCOS na protoboard" width="75%">

<sup>Fonte: Elaborado pelos autores (2026).</sup>

</div>

<div align="center">

**Imagem 63 - Jumpers conectados aos pinos do Arduino Uno: 5V (branco), GND (azul) e A0 (verde)**

<img src="../assets/fisica_rc/rc_pinos_arduino.jpeg" alt="Detalhe dos jumpers conectados aos pinos 5V (branco), GND (azul) e A0 (verde) do Arduino Uno" width="75%">

<sup>Fonte: Elaborado pelos autores (2026).</sup>

</div>

#### 6.1.4 Coleta de Dados Experimentais

&ensp;Para priorizar o início da carga, quando dV<sub>C</sub>/dt é maior, foram coletados **51 pontos** de t = 0 s a t = 300 s (5 min), em três faixas:

1. **0 s a 60 s:** 21 pontos, a cada 3 s (inclui t = 0 e 20 leituras de 3 s a 60 s);
2. **66 s a 180 s:** 20 pontos, a cada 6 s;
3. **192 s a 300 s:** 10 pontos, a cada 12 s.

&ensp;Os 51 instantes foram levantados por **dois métodos**, ambos precedidos pela descarga completa do capacitor, por curto-circuito entre seus terminais, até 0,00 V:

1. **Multímetro Digital (referência principal, Tabela 6.3):** o Minipa ET-1002 (escala de 20 V DC, resolução de 0,01 V) ficou ligado aos terminais do capacitor durante os 300 s, e o visor foi gravado em vídeo, de onde os valores foram lidos quadro a quadro ([dados_rc_multimetro.csv](../assets/fisica_rc/dados_rc_multimetro.csv)). O [vídeo da coleta](https://drive.google.com/file/d/1qL6s9AId_Dtu85U3PUe6YPNCi4kNSdU-/view?usp=sharing), gravado sem áudio de propósito porque mostra só o visor, serve de prova: cada valor da tabela pode ser conferido no instante da coluna "Timestamp no vídeo". É a referência principal por ser uma leitura independente da referência de 5 V do ADC; em contrapartida, a entrada do instrumento (≥ 1 MΩ<sup>[60](#ref60)</sup>) fica em paralelo com o capacitor, efeito discutido na seção 6.1.7.
2. **Monitor Serial do Arduino Uno (coleta complementar, Tabela 6.4):** o firmware [coleta_rc_uno.ino](../src/firmware/coleta_rc_uno/coleta_rc_uno.ino) lê o pino A0 (Monitor Serial a 9600 baud) com V<sub>0</sub> = 5,00 V como fundo de escala do ADC (cerca de 4,9 mV por nível). Foram feitas três repetições de 300 s ([dados_rc_repeticoes.csv](../assets/fisica_rc/dados_rc_repeticoes.csv)), e a Tabela 6.4 traz a média ([dados_rc.csv](../assets/fisica_rc/dados_rc.csv)).

&ensp;**Multímetro:** o instante t = 0 s corresponde ao tempo de vídeo t<sub>0</sub> = 00:00,9, primeiro quadro em que o visor saiu de 0,00 V e marcou 0,01 V ao ser conectado o jumper de 5 V. Os demais pontos foram lidos em t<sub>vídeo</sub> = t<sub>0</sub> + t, sem nenhum valor estimado pela equação teórica. Em quatro pontos (2, 4, 29 e 47, indicados nas notas da Tabela 6.3) usou-se o quadro vizinho (de -0,2 s a +0,3 s) por reflexo na tela ou troca de dígito no visor.

<div align="center">

<sup>Tabela 6.3 - Dados experimentais da tensão V<sub>C</sub> no capacitor medidos com Multímetro Digital (referência principal, 0 s a 300 s)</sup>

| Ponto | Tempo t (s) | Timestamp no vídeo | Tensão V<sub>C</sub> (V) | Ponto | Tempo t (s) | Timestamp no vídeo | Tensão V<sub>C</sub> (V) |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | 0 | 00:00.9<sup>(a)</sup> | 0,01 | 27 | 96 | 01:36.9 | 3,47 |
| 2 | 3 | 00:03.9<sup>(b)</sup> | 0,21 | 28 | 102 | 01:42.9 | 3,56 |
| 3 | 6 | 00:06.9 | 0,43 | 29 | 108 | 01:48.9<sup>(d)</sup> | 3,64 |
| 4 | 9 | 00:09.9<sup>(c)</sup> | 0,63 | 30 | 114 | 01:54.9 | 3,72 |
| 5 | 12 | 00:12.9 | 0,79 | 31 | 120 | 02:00.9 | 3,78 |
| 6 | 15 | 00:15.9 | 0,95 | 32 | 126 | 02:06.9 | 3,84 |
| 7 | 18 | 00:18.9 | 1,12 | 33 | 132 | 02:12.9 | 3,89 |
| 8 | 21 | 00:21.9 | 1,26 | 34 | 138 | 02:18.9 | 3,94 |
| 9 | 24 | 00:24.9 | 1,42 | 35 | 144 | 02:24.9 | 3,99 |
| 10 | 27 | 00:27.9 | 1,55 | 36 | 150 | 02:30.9 | 4,04 |
| 11 | 30 | 00:30.9 | 1,69 | 37 | 156 | 02:36.9 | 4,08 |
| 12 | 33 | 00:33.9 | 1,82 | 38 | 162 | 02:42.9 | 4,12 |
| 13 | 36 | 00:36.9 | 1,93 | 39 | 168 | 02:48.9 | 4,16 |
| 14 | 39 | 00:39.9 | 2,06 | 40 | 174 | 02:54.9 | 4,20 |
| 15 | 42 | 00:42.9 | 2,16 | 41 | 180 | 03:00.9 | 4,23 |
| 16 | 45 | 00:45.9 | 2,27 | 42 | 192 | 03:12.9 | 4,29 |
| 17 | 48 | 00:48.9 | 2,36 | 43 | 204 | 03:24.9 | 4,35 |
| 18 | 51 | 00:51.9 | 2,46 | 44 | 216 | 03:36.9 | 4,40 |
| 19 | 54 | 00:54.9 | 2,55 | 45 | 228 | 03:48.9 | 4,45 |
| 20 | 57 | 00:57.9 | 2,64 | 46 | 240 | 04:00.9 | 4,49 |
| 21 | 60 | 01:00.9 | 2,73 | 47 | 252 | 04:12.9<sup>(e)</sup> | 4,53 |
| 22 | 66 | 01:06.9 | 2,88 | 48 | 264 | 04:24.9 | 4,57 |
| 23 | 72 | 01:12.9 | 3,02 | 49 | 276 | 04:36.9 | 4,60 |
| 24 | 78 | 01:18.9 | 3,15 | 50 | 288 | 04:48.9 | 4,62 |
| 25 | 84 | 01:24.9 | 3,27 | 51 | 300 | 05:00.9 | 4,65 |
| 26 | 90 | 01:30.9 | 3,38 | - | - | - | - |

<sup>Notas de leitura de quadro no vídeo (t<sub>vídeo</sub> = t<sub>0</sub> + t): (a) Ponto 1: primeira indicação não nula (anteriormente 0,00 V); (b) Ponto 2: lido no quadro 00:03.7 (−0,2 s devido a reflexo/movimento); (c) Ponto 4: lido no quadro 00:10.1 (+0,2 s devido a movimento/enquadramento); (d) Ponto 29: lido no quadro 01:48.8 (−0,1 s devido a transição de dígito); (e) Ponto 47: lido no quadro 04:13.2 (+0,3 s devido a reflexo). Fonte: elaborado pelos autores (2026).</sup>

</div>

&ensp;**Monitor Serial:** o cronômetro do firmware dispara quando A0 passa de cerca de 0,03 V (leitura 6 no ADC), e o primeiro registro (t = 0, 0,00 V) é uma convenção do firmware nesse instante. Como a tensão sobe a cerca de 0,07 V/s, o disparo fica cerca de 0,4 s atrasado em relação ao contato do jumper, o que deslocaria a série um pouco para a direita no gráfico. As três repetições concordaram bem: em t = 60 s, entre 2,74 V e 2,76 V, e em t = 300 s, entre 4,78 V e 4,84 V. Na 3ª repetição o primeiro incremento (0,00 V a 0,18 V) foi menor que na 1ª e na 2ª (0,23 V e 0,22 V), possivelmente por mau contato ao encostar o jumper de 5 V (**hipótese**); a média das três atenua esse efeito.

<div align="center">

<sup>Tabela 6.4 - Dados experimentais médios da tensão V<sub>C</sub> no capacitor coletados via Monitor Serial do Arduino Uno (coleta complementar, 0 s a 300 s)</sup>

| Ponto | Tempo t (s) | Tensão V<sub>C</sub> (V) | Ponto | Tempo t (s) | Tensão V<sub>C</sub> (V) |
|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | 0 | 0,00 | 27 | 96 | 3,55 |
| 2 | 3 | 0,21 | 28 | 102 | 3,65 |
| 3 | 6 | 0,41 | 29 | 108 | 3,74 |
| 4 | 9 | 0,61 | 30 | 114 | 3,83 |
| 5 | 12 | 0,78 | 31 | 120 | 3,91 |
| 6 | 15 | 0,95 | 32 | 126 | 3,99 |
| 7 | 18 | 1,11 | 33 | 132 | 4,06 |
| 8 | 21 | 1,27 | 34 | 138 | 4,12 |
| 9 | 24 | 1,41 | 35 | 144 | 4,18 |
| 10 | 27 | 1,55 | 36 | 150 | 4,23 |
| 11 | 30 | 1,68 | 37 | 156 | 4,28 |
| 12 | 33 | 1,81 | 38 | 162 | 4,33 |
| 13 | 36 | 1,94 | 39 | 168 | 4,37 |
| 14 | 39 | 2,05 | 40 | 174 | 4,41 |
| 15 | 42 | 2,16 | 41 | 180 | 4,45 |
| 16 | 45 | 2,27 | 42 | 192 | 4,52 |
| 17 | 48 | 2,38 | 43 | 204 | 4,57 |
| 18 | 51 | 2,47 | 44 | 216 | 4,62 |
| 19 | 54 | 2,57 | 45 | 228 | 4,66 |
| 20 | 57 | 2,65 | 46 | 240 | 4,70 |
| 21 | 60 | 2,75 | 47 | 252 | 4,73 |
| 22 | 66 | 2,91 | 48 | 264 | 4,76 |
| 23 | 72 | 3,06 | 49 | 276 | 4,78 |
| 24 | 78 | 3,20 | 50 | 288 | 4,80 |
| 25 | 84 | 3,32 | 51 | 300 | 4,81 |
| 26 | 90 | 3,45 | - | - | - |

<sup>Fonte: elaborado pelos autores (2026), a partir da média de três coletas experimentais em bancada com Arduino Uno.</sup>

</div>

#### 6.1.5 Gráfico Experimental

&ensp;Os 51 pontos das Tabelas 6.3 (multímetro, em azul) e 6.4 (serial, em laranja) foram plotados em um gráfico de dispersão (Imagem 64), com t no eixo horizontal e V<sub>C</sub> no vertical.

<div align="center">

**Imagem 64 - Gráfico de dispersão experimental da carga do capacitor C (0 s a 300 s)**

<img src="../assets/fisica_rc/rc_grafico_experimental.png" alt="Gráfico de dispersão dos 51 pontos experimentais da tensão no capacitor em função do tempo para o Multímetro Digital e para o Monitor Serial do Arduino Uno" width="88%">

<sup>Fonte: Elaborado pelos autores (2026), a partir dos dados das Tabelas 6.3 e 6.4.</sup>

</div>

&ensp;O gráfico mostra a carga exponencial e justifica a amostragem mais densa no início:

- **0 s a 60 s:** a curva é mais inclinada, porque a diferença entre a fonte e o capacitor ainda é grande e a corrente é maior. O multímetro sobe de 0,01 V a 2,73 V (2,75 V no serial), mais da metade da excursão;
- **66 s a 180 s:** V<sub>C</sub> passa de 3,16 V (63,2 % de V<sub>0</sub>, linha tracejada) e a inclinação cai, chegando a 4,23 V (multímetro) e 4,45 V (serial) em 180 s;
- **192 s a 300 s:** a subida é pequena (de 4,23 V a 4,65 V no multímetro e de 4,45 V a 4,81 V no serial), perto do regime permanente.

#### 6.1.6 Análise Comparativa

&ensp;A Imagem 65 sobrepõe aos mesmos pontos a curva teórica do projeto, V<sub>C</sub>(t) = 5,00 (1 - e<sup>-t/60,19</sup>), em verde. As linhas verticais tracejadas marcam o τ teórico (60,19 s) e os τ experimentais (seção 6.1.7).

<div align="center">

**Imagem 65 - Análise comparativa entre os dados experimentais (Multímetro e Monitor Serial) e a curva teórica V<sub>C</sub>(t)**

<img src="../assets/fisica_rc/rc_grafico_comparativo.png" alt="Gráfico comparativo sobrepondo a curva teórica contínua Vc(t) para tau igual a 60,19 s aos 51 pontos experimentais medidos no Multímetro Digital e no Monitor Serial" width="88%">

<sup>Fonte: Elaborado pelos autores (2026).</sup>

</div>

&ensp;As duas séries reproduzem a forma da curva teórica, sem saltos nem inversões de concavidade, mas ficam abaixo dela desde os primeiros segundos. Em t = 60,19 s, quando a teoria cruza 3,16 V (63,2 % de V<sub>0</sub>), o multímetro marca cerca de 2,73 V e o serial 2,75 V: o circuito real carregou mais devagar que o previsto.

#### 6.1.7 Interpretação e Conclusão

**1. Ajuste à curva teórica:**
&ensp;Os pontos seguem a forma exponencial esperada, e nos primeiros 60 s o multímetro e o serial coincidem dentro de 0,02 V. Em valores, porém, ficam abaixo da curva de τ = 60,19 s desde o início (seção 6.1.6) e chegam a 4,65 V e 4,81 V em 300 s, contra 4,97 V previstos. O desvio quadrático médio é de 0,42 V (multímetro) e 0,32 V (serial). São duas diferenças: a subida inicial é mais lenta (0,070 e 0,068 V/s contra 0,083 V/s da teoria, 16 % e 18 % menos) e a tensão tende a um patamar abaixo de 5 V.

**2. Constante de tempo experimental (τ<sub>exp</sub>):**
&ensp;Pela seção 6.1.1, τ é o instante em que V<sub>C</sub> chega a 63,2 % de V<sub>0</sub> (3,16 V), método sugerido pelo roteiro. Por interpolação linear:

- **Multímetro (Tabela 6.3)**, entre os Pontos 24 (78 s, 3,15 V) e 25 (84 s, 3,27 V):

<div align="center"><img src="../assets/fisica_rc/eq_rc_14.svg" alt="Equação: τexp,multímetro = 78 + (3,16 - 3,15)/(3,27 - 3,15) · (84 - 78) = 78,5 s"></div>

- **Serial (Tabela 6.4)**, entre os Pontos 23 (72 s, 3,06 V) e 24 (78 s, 3,20 V):

<div align="center"><img src="../assets/fisica_rc/eq_rc_15.svg" alt="Equação: τexp,serial = 72 + (3,16 - 3,06)/(3,20 - 3,06) · (78 - 72) ≈ 76,3 s"></div>

&ensp;A exatidão do multímetro em 3,16 V (± 0,075 V) equivale a cerca de ± 4 s nesse instante. Esse critério supõe um patamar de 5 V e, como o patamar ficou mais baixo, superestima o τ do início da carga. Por isso foram calculados mais dois valores: (a) τ<sub>ini</sub> = V<sub>0</sub> / (dV<sub>C</sub>/dt)<sub>t=0</sub>, pelos pontos de 0 s e 6 s, que depende só de R<sub>eq</sub> e C; e (b) o τ do ajuste de V<sub>C</sub>(t) = V<sub>∞</sub> (1 - e<sup>-t/τ</sup>) com V<sub>∞</sub> livre (Imagem 66). A Tabela 6.5 reúne os resultados.

<div align="center">

<sup>Tabela 6.5 - Comparação entre as constantes de tempo teóricas e experimentais do circuito RC</sup>

| Método | τ (s) | Desvio frente a τ<sub>teórico</sub> (60,19 s) | Desvio frente a τ<sub>teórico,corrigido</sub> (58,56 s) |
|:---|:---:|:---:|:---:|
| **τ<sub>teórico</sub> nominal (seção 6.1.2)** | 60,19 | Referência | +2,8 % |
| **τ<sub>teórico,corrigido</sub> (seção 6.1.3)** | 58,56 | -2,7 % | Referência |
| **τ<sub>exp</sub> multímetro (63,2 % de V<sub>0</sub>)** | **78,5 ± 4** | **+30,4 %** | **+34,0 %** |
| **τ<sub>exp</sub> serial (63,2 % de V<sub>0</sub>)** | **76,3** | **+26,8 %** | **+30,3 %** |
| τ<sub>ini</sub> multímetro (inclinação de 0 s a 6 s) | 71,4 | +18,6 % | +21,9 % |
| τ<sub>ini</sub> serial (inclinação de 0 s a 6 s) | 73,2 | +21,6 % | +25,0 % |
| τ do ajuste, multímetro (V<sub>∞</sub> = 4,59 V) | 67,2 ± 0,6 | +11,6 % | +14,8 % |
| τ do ajuste, serial (V<sub>∞</sub> = 4,86 V) | 72,0 ± 0,3 | +19,6 % | +23,0 % |

<sup>Os τ teóricos vêm dos valores dos componentes; os demais são calculados a partir das tensões medidas. Fonte: elaborado pelos autores (2026).</sup>

</div>

&ensp;Resposta à pergunta do roteiro: pelo critério de 63,2 % de V<sub>0</sub>, τ<sub>exp</sub> ficou entre 76,3 s e 78,5 s, de 27 % a 30 % acima dos 60,19 s projetados; considerando só o início da curva, entre 71 s e 73 s (de 19 % a 22 % acima). O circuito carregou mais devagar que o previsto em todos os métodos. Pelo critério de 63,2 % e pela inclinação inicial, o valor fica fora da faixa de 50 s a 70 s do projeto, que vale para o dimensionamento e não para a medição.

**3. Ajuste com patamar livre:**
&ensp;A Imagem 66 mostra o ajuste aos dois conjuntos: para o multímetro, V<sub>∞</sub> = 4,59 ± 0,02 V e τ = 67,2 ± 0,6 s (R<sup>2</sup> = 0,999); para o serial, V<sub>∞</sub> = 4,86 ± 0,01 V e τ = 72,0 ± 0,3 s (R<sup>2</sup> = 0,9998). O desvio quadrático médio cai de 0,42 V e 0,32 V (curva nominal) para 0,043 V e 0,023 V: a forma exponencial descreve bem a carga quando se aceita um patamar abaixo de 5 V. Os resíduos não são aleatórios (chegam a 0,11 V no multímetro perto de 300 s), possivelmente porque a fuga de um eletrolítico não se comporta como um resistor ideal (**hipótese**).

<div align="center">

**Imagem 66 - Ajuste do modelo com patamar V<sub>∞</sub> livre aos dados do Multímetro e do Monitor Serial, com os resíduos**

<img src="../assets/fisica_rc/rc_grafico_ajuste.png" alt="Gráfico com os pontos experimentais, a curva teórica nominal e as curvas ajustadas com patamar livre, e abaixo os resíduos dos ajustes" width="88%">

<sup>Fonte: Elaborado pelos autores (2026), a partir dos dados das Tabelas 6.3 e 6.4.</sup>

</div>

**4. Fontes potenciais de erro:**

1. **Capacitância acima da nominal.** A inclinação inicial depende só de R<sub>eq</sub> e C. Com R<sub>eq,medida</sub> = 26,62 kΩ, τ<sub>ini</sub> = 71,4 s e 73,2 s correspondem a C ≈ 2680 µF e 2750 µF (de +22 % a +25 % sobre 2200 µF), e o ajuste leva a valores semelhantes (cerca de 2750 µF e 2790 µF). A incerteza dessa estimativa é da ordem de 5 % (100 a 130 µF). O valor fica no limite da tolerância usual de ±20 % dos eletrolíticos (2640 µF); com resistores de ±5 % e capacitor de ±20 %, o τ esperado vai de 45,7 s a 75,8 s (de 46,8 s a 70,3 s com a resistência medida). Essa é a principal **hipótese** para a subida inicial mais lenta; não foi confirmada porque C não foi medido com capacímetro.
2. **Corrente de fuga e carga do multímetro.** No regime permanente, a corrente que ainda atravessa R<sub>eq</sub>, I = (V<sub>0</sub> - V<sub>∞</sub>)/R<sub>eq</sub>, seria a que escapa em paralelo com o capacitor: cerca de 15 µA no ensaio do multímetro e 5 µA no serial, o equivalente a resistências de cerca de 300 kΩ e 890 kΩ. Do total do multímetro, até 4,6 µA (30 %) vão para o próprio instrumento (entrada de pelo menos 1 MΩ<sup>[60](#ref60)</sup>); os 11 µA restantes, o dobro do ensaio serial, seriam fuga do capacitor. Com a fuga do ensaio serial, o multímetro baixaria o patamar só até 4,73 V, e não até 4,59 V; os 0,14 V que sobram são comparáveis à exatidão do instrumento (± 0,09 V) e podem vir de uma fuga maior nessa coleta. Nas repetições seriais o valor em 300 s subiu a cada rodada (4,78 V, 4,82 V e 4,84 V), compatível com a fuga do eletrolítico caindo a cada carga (**hipótese**; testá-la exigiria repetir o ensaio com o multímetro depois de várias cargas). A fuga explicaria o patamar baixo, mas não a subida inicial lenta: em paralelo com o capacitor, ela até encurta a constante de tempo efetiva, τ' = (R<sub>eq</sub> ∥ R<sub>fuga</sub>) C; o cruzamento de 3,16 V só atrasaria porque a curva tende a um patamar mais baixo. A corrente de fuga não foi medida diretamente, e os valores deste item são calculados a partir do patamar do ajuste.
3. **Tolerância dos resistores.** A resistência equivalente medida é menor que a nominal (26,6 kΩ contra 27,4 kΩ), o que tenderia a acelerar a carga. Logo, os resistores não explicam o τ maior.
4. **Leitura e tempo.** O ADC de 10 bits tem passos de 4,88 mV e usa a linha de 5 V da USB como referência; o multímetro tem exatidão de cerca de ± 0,09 V perto de 4,6 V, e a diferença de 0,16 V entre as coletas em 300 s é cerca do dobro disso. Quatro leituras do vídeo exigiram deslocamento de quadro, o disparo do serial atrasa cerca de 0,4 s (seção 6.1.4), o que aumenta um pouco o τ do serial, e a fonte (4,98 V a 5,00 V) foi tomada como 5,00 V, com efeito de até 0,4 %. São efeitos menores que os dos itens 1 e 2.

**5. Conclusão:**
&ensp;O experimento reproduziu a forma exponencial da carga, mas não o valor de τ projetado. A conclusão separa o que foi medido, o que foi calculado e o que é hipótese:

- **Medido:** em 300 s, a tensão chegou a 4,65 V (multímetro) e 4,81 V (serial), abaixo dos 4,97 V previstos. Os resistores medidos têm valor menor que o nominal e, por isso, não explicam a carga mais lenta.
- **Calculado a partir das medidas:** a constante de tempo ficou entre 76,3 s e 78,5 s pelo critério de 63,2 % de V<sub>0</sub> e entre 71 s e 73 s pela inclinação inicial, contra 60,19 s do projeto.
- **Hipóteses:** capacitância real acima da nominal, para a subida inicial lenta, e corrente de fuga somada à carga do multímetro, para o patamar abaixo de 5 V. Nenhuma foi confirmada, porque a capacitância e a corrente de fuga não foram medidas.
- **Limite da comparação:** a coleta do multímetro foi única e teve o instrumento em paralelo com o capacitor; a serial é a média de três repetições sem ele. Como as condições foram diferentes, não é possível dizer quanto cada fator pesou na diferença de 0,16 V entre as duas.

&ensp;O projeto cumpriu seu papel: o paralelo de R<sub>1</sub> com R<sub>2</sub> reduziu τ de 352 s para a faixa de 60 s. A tolerância do eletrolítico, porém, basta para tirar τ da faixa de ±10 s mesmo com os resistores medidos, e a Tabela 2 não oferece R<sub>2</sub> menor que 33 kΩ para compensar. Como melhoria, recomenda-se medir a capacitância com capacímetro e a corrente de fuga diretamente, repetir o ensaio com outro capacitor e fazer as duas coletas nas mesmas condições, com o mesmo número de repetições.

#### 6.1.8 Vídeo Demonstrativo

&ensp;O vídeo narrado de até 5 minutos apresentando o projeto e o memorial de cálculo, a montagem experimental na protoboard com o Arduino Uno e o multímetro digital, o procedimento de coleta nas duas tabelas, os gráficos experimental e comparativo e a interpretação das fontes de erro encontra-se disponível no link a seguir:

- **Link do vídeo demonstrativo (Google Drive):** [vídeo narrado do circuito RC](https://drive.google.com/file/d/1pjUWlH-PTS8RZTq0biGv9sOrlvMycodt/view?usp=sharing)