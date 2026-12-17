# Rastreabilidade dos Apontamentos das Avaliações (Sprints 1 a 4)

**Projeto:** Plataforma IoT para Gestão de Facilities (JLL x Inteli - Grupo 05)  
**Base:** devolutivas dos artefatos 1 a 15; [`documentacao.md`](../documentacao.md); [`TemplateManual.md`](../TemplateManual.md); código em [`src`](../../src)  
**Uso:** conferência das correções da versão final e base para a Seção 4 e para a matriz da Seção 3.3.4

---

## 1. Objetivo e escopo

&ensp;Este documento reúne, em uma única tabela, os 82 apontamentos recebidos nas avaliações das Sprints 1 a 4. Para cada um, a tabela mostra onde a correção entra, qual card responde por ela e em que situação ela está.

&ensp;Entram todos os pontos fracos, descontos e pedidos de melhoria dos 15 artefatos. Quando a devolutiva repete o mesmo ponto na crítica e na recomendação, ele aparece uma vez só. Elogios e sugestões de estudo ficam de fora, porque não pedem correção.

&ensp;A situação foi conferida na `develop` no fechamento da Sprint 5, em 17/12/2026, após os merges de `#199`, `#203`, `#204`, `#205`, `#207`, `#211`, `#217`, `#218`, `#224`, `#226`, `#229`, `#230` e `#235` e na revisão final `#240`.

---

## 2. Como ler a tabela

- **Apontamento:** trecho da devolutiva, com as palavras do avaliador. O sinal [...] marca um corte.
- **Seção destino:** seção da documentação ou do Manual em que a correção aparece.
- **Card:** card da Sprint 5 que responde pela correção. *Sprint anterior* indica um ponto corrigido antes da Sprint 5.
- **Tratamento:**
  - **Integral:** o ponto é corrigido por completo na versão final.
  - **Parcial:** uma parte é corrigida, e a última coluna explica o restante.
  - **Roadmap:** o ponto fica para depois da prova de conceito, com o motivo na última coluna.
- **Status:**
  - **✅ Resolvido:** a correção prevista já está na `develop`.
  - **🔄 Em andamento:** a correção, inteira ou em parte, está em uma branch ainda sem merge.
  - **⏳ Pendente:** a correção ainda não foi entregue por completo; a última coluna diz o que falta.

&ensp;O status muda quando o merge da correção entra na `develop`.

---

## 3. Resumo

<div align="center">
<sup>Quadro 1 - Situação dos apontamentos por sprint</sup>
</div>

| Sprint | Artefatos | ✅ Resolvido | 🔄 Em andamento | ⏳ Pendente | Total |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | 1 a 4 | 15 | 0 | 0 | 15 |
| 2 | 5 a 7 | 8 | 0 | 1 | 9 |
| 3 | 8 a 11 | 15 | 0 | 1 | 16 |
| 4 | 12 a 15 | 42 | 0 | 0 | 42 |
| **Total** | **1 a 15** | **80** | **0** | **2** | **82** |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;Quanto ao tratamento, 64 pontos são integrais, 17 são parciais e 1 fica como roadmap: a medição de umidade (ponto 12.5).

---

## 4. Tabela mestra

<div align="center">
<sup>Quadro 2 - Apontamentos das avaliações, destino, card, tratamento e status</sup>
</div>

| # | Origem | Apontamento | Seção destino | Card | Tratamento | Status | Situação e evidência |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| 1.1 | Sprint 1, Art. 1: Fundamentos de negócio | "A matriz de riscos não numera os eventos" | 3.1.5 | #235 | Integral | ✅ Resolvido | A #235 numera os eventos na Imagem 4 e no texto: ameaças A1 a A4 e oportunidades O1 a O5. |
| 1.2 | Sprint 1, Art. 1: Fundamentos de negócio | "deixa algumas probabilidades sem justificativa suficiente, como os 50% atribuídos à integração com sistemas BMS" | 3.1.5 | #235 | Integral | ✅ Resolvido | A #235 explica os 50 %: os edifícios podem já ter um BMS, mas o acesso depende do cliente e do protocolo de cada fornecedor. |
| 1.3 | Sprint 1, Art. 1: Fundamentos de negócio | "a documentação não explica como a leitura de corrente será convertida em uma estimativa de consumo elétrico" | 3.3.5 e 3.4.2 | Sprint anterior | Integral | ✅ Resolvido | A Seção 3.3.5 descreve o cálculo: a cada janela de 1 s, o nó multiplica a tensão pela corrente e soma o consumo em Wh. O `CT24` mostra o cálculo na bancada. |
| 1.4 | Sprint 1, Art. 1: Fundamentos de negócio | "Definir se o protótipo medirá tensão, receberá dados de um medidor externo ou estimará o consumo com premissas declaradas. Atualizar o BOM conforme a opção escolhida." | 3.1.7 | Sprint anterior | Integral | ✅ Resolvido | O protótipo mede a tensão. O módulo ZMPT101B + LM358 é o item S5 da lista de materiais. |
| 2.1 | Sprint 1, Art. 2: Personas | "a persona Alice não traz o que precisa ser validado com o parceiro" | 3.2.1 | Sprint anterior | Integral | ✅ Resolvido | A ficha da Alice tem o quadro "A validar com a JLL", como as outras duas. |
| 2.2 | Sprint 1, Art. 2: Personas | "o grupo usa o DigComp, quadro europeu, sem justificar a escolha nem mencionar equivalentes brasileiros" | 3.2.1 | #235 | Integral | ✅ Resolvido | A #235 justifica o DigComp e cita o Inaf como o equivalente brasileiro mais próximo. |
| 3.1 | Sprint 1, Art. 3: Protótipo no Wokwi | "o código utiliza uma abordagem totalmente procedural, sem implementar classes próprias cujas instâncias sejam utilizadas no `setup()` ou no `loop()`" | 3.4.1 | Sprint anterior | Integral | ✅ Resolvido | O [`simulacao_wokwi.ino`](../../src/firmware/simulacao_wokwi/simulacao_wokwi.ino) tem as nove classes do Quadro 30, usadas no `setup()` e no `loop()`. |
| 3.2 | Sprint 1, Art. 3: Protótipo no Wokwi | "O LED RGB considera apenas o estado do sensor de água, ignorando os alertas de energia e Wi-Fi previstos no relatório" | 3.4.1 | Sprint anterior | Parcial | ✅ Resolvido | No simulador, o LED mostra a pior severidade entre água, energia e Wi-Fi (`worstOf()`). No protótipo físico, ele mostra água e falhas de sensor; a sobrecarga de energia aparece no LCD e no painel, e a conexão tem um LED próprio. |
| 3.3 | Sprint 1, Art. 3: Protótipo no Wokwi | "não possui a função de piscar" | 3.4.1 | Sprint anterior | Integral | ✅ Resolvido | `StatusLed::update()` faz o vermelho piscar a cada 400 ms na falha crítica. |
| 3.4 | Sprint 1, Art. 3: Protótipo no Wokwi | "o código acende o LED vermelho quando a vazão é zero, enquanto a documentação especifica a cor verde" | 3.4.1 | Sprint anterior | Integral | ✅ Resolvido | `classifyWater()` trata vazão zero como estado normal, com LED verde, como pede o `CT04`. |
| 3.5 | Sprint 1, Art. 3: Protótipo no Wokwi | "as verificações iniciais dos sensores de água e energia sempre retornam verdadeiro, mascarando possíveis falhas de conexão" | 3.4.1, 3.4.2 e 4 | #207 | Parcial | ✅ Resolvido | No protótipo físico, a etapa de energia confere a tensão de repouso dos dois sensores. A etapa da água mostra sempre `Pino 25: OK!`, porque o YF-S201 não gera pulsos com a água parada. O código do simulador não mudou. O limite está registrado na Seção 4.2. |
| 3.6 | Sprint 1, Art. 3: Protótipo no Wokwi | "Se um sensor for desconectado durante a execução, o sistema não identifica corretamente o problema nem alerta o usuário" | 3.4.3 e 3.4.4 | Sprint anterior | Integral | ✅ Resolvido | No protótipo físico, a desconexão aparece no LCD ou no Serial, e a leitura sai como `null`: `CT77` (corrente) e `CT89` (temperatura), aprovados. |
| 3.7 | Sprint 1, Art. 3: Protótipo no Wokwi | "todos os casos de teste devem ser executados no Wokwi antes da entrega" | 3.4.1 e 4 | #207 | Parcial | ✅ Resolvido | Os casos `CT01` a `CT19` foram conferidos com o código, mas não têm resultado de execução registrado. Parte dos equivalentes de bancada (Quadro 34) tem evidência: `CT20` a `CT24`, `CT28` e `CT29`. Os demais estão na Seção 4.3 como teste recomendado. |
| 4.1 | Sprint 1, Art. 4: Requisitos e matriz | "Dos 35 requisitos funcionais, 26 não possuem testes associados" | 3.3.4 | #207 | Integral | ✅ Resolvido | Os requisitos implementados e parciais têm caso de teste. Os 5 planejados (`RF025`, `RF026` e `RF032` a `RF034`) trazem a verificação a fazer quando a função for criada. |
| 4.2 | Sprint 1, Art. 4: Requisitos e matriz | "vinculá-los aos procedimentos de verificação da seção 3.4" | 3.3.4 | #207 | Integral | ✅ Resolvido | A matriz aponta para os casos `CT01` a `CT114`, todos descritos nos quadros da Seção 3.4. |
| 5.1 | Sprint 2, Art. 5: Protótipo offline | "falta de execução e ausência de evidências práticas para casos de teste centrais de bancada (CT26 de desconexão de transdutor e CT27 de navegação por botão)" | 3.4.2 | #203 | Integral | ⏳ Pendente | A desconexão do `CT26` foi comprovada no `CT77`, mas a navegação do `CT27` (e do `CT83`) não tem resultado registrado. Está na Seção 4.3 como teste recomendado. |
| 5.2 | Sprint 2, Art. 5: Protótipo offline | "a perda de conexão do cartão descartou 31 leituras em vez de retê-las na memória RAM" | 3.4.5 | #223 | Parcial | ✅ Resolvido | Sem cartão, o firmware guarda as últimas 16 linhas em RAM (cerca de 16 s) e as grava quando o cartão volta. Em falhas mais longas, as linhas mais antigas se perdem no cartão, mas as leituras continuam indo pela rede. |
| 5.3 | Sprint 2, Art. 5: Protótipo offline | "montagem física incompleta na bancada, que deixou de fora os sensores BME280 e GY-521" | 3.4.4 | Sprint anterior | Parcial | ✅ Resolvido | O BMP280 (temperatura) e o HW-072 (vibração, no lugar do GY-521) foram montados e aprovados nos casos `CT87` a `CT90`. A umidade é tratada no ponto 12.5. |
| 5.4 | Sprint 2, Art. 5: Protótipo offline | "execute todos os testes de estresse e injeção de falhas na bancada física, registrando fotos das medições anômalas e capturas do monitor serial" | 3.4.2, 3.4.5 e 4 | #203, #207 | Parcial | ✅ Resolvido | Há evidência de sensor desconectado e de queda de rede (`CT71`, `CT72`, `CT77`, `CT89` e `CT92`). Os casos `CT25` a `CT27` e `CT30` a `CT34` não foram executados e estão na Seção 4.3 como teste recomendado. |
| 6.1 | Sprint 2, Art. 6: Requisitos não funcionais | "foi utilizada para enquadrar regras de processo e fluxo de trabalho do grupo, como padronização de commits no Git (RNF25) e periodicidade de revisão documental (RNF26)" | 3.3.3.10 | #235 | Integral | ✅ Resolvido | A #235 tirou o `RNF25` e o `RNF26` do mapeamento do Quadro 19, por serem regras de processo do grupo. |
| 6.2 | Sprint 2, Art. 6: Requisitos não funcionais | "uso excessivo de estimativas teóricas e metas hipotéticas nos critérios de teste" | 3.3.3.9 e 4 | #207 | Parcial | ✅ Resolvido | O Quadro 18 mantém 14 das 20 metas como estimativa. A Seção 4.3 recomenda revê-las com a JLL a partir das medições do piloto. |
| 6.3 | Sprint 2, Art. 6: Requisitos não funcionais | "assegure que todo requisito funcional aponte primariamente para casos de teste funcionais" | 3.3.4 | #207 | Integral | ✅ Resolvido | Os 8 requisitos que tinham só casos não funcionais passaram a apontar primeiro para um caso funcional ou para a verificação a fazer com a função (`RF026`). |
| 7.1 | Sprint 2, Art. 7: Jornada e storyboard | "Houve ausência de escala numérica de sentimentos fase a fase" | 3.2.2 | #235 | Integral | ✅ Resolvido | A #235 dá uma nota de 1 a 5 ao sentimento de cada fase, nos quatro mapas. |
| 7.2 | Sprint 2, Art. 7: Jornada e storyboard | "com nível de detalhamento analítico abaixo do que os outros grupos demonstraram" | 3.2.2 | #235 | Parcial | ✅ Resolvido | A #235 compara passado e futuro pelas notas e pela média de cada mapa. As notas são hipóteses do grupo, porque não houve pesquisa de campo. |
| 8.1 | Sprint 3, Art. 8: Protótipo com MQTT e I²C | "um bloco de testes complementares da Sprint 3 (CT82 ao CT86) consta na documentação como "A executar"" | 3.4.3 | #203 | Integral | ⏳ Pendente | Os casos `CT82` a `CT86` seguem sem resultado registrado e estão na Seção 4.3 como teste recomendado. A ciência do alerta no nó foi comprovada no `CT94`. |
| 8.2 | Sprint 3, Art. 8: Protótipo com MQTT e I²C | "Caso um teste não possa ser executado no ciclo atual, avalie a necessidade de mantê-lo na documentação do momento" | 3.4.2, 3.4.3, 3.4.5 e 4 | #203, #207 | Integral | ✅ Resolvido | Os casos do Quadro 60 foram executados. Os que ficaram sem execução nos Quadros 41 e 52 estão na Seção 4.3 como teste recomendado. |
| 9.1 | Sprint 3, Art. 9: Manual v1 | "O texto contém jargões voltados a quem desenvolveu a solução" | Manual, 1, 2 e 6 | Sprint anterior | Parcial | ✅ Resolvido | O termo simples vem primeiro, e a Tabela 1.4 explica os nomes técnicos. Eles continuam entre parênteses porque o técnico precisa conferi-los na placa. |
| 9.2 | Sprint 3, Art. 9: Manual v1 | "limite a descrição aos conectores, à forma física das peças, aos seus respectivos cabos e à ação prática que o usuário deve realizar" | Manual, 2 | Sprint anterior | Parcial | ✅ Resolvido | A Seção 2 descreve a montagem por peça, furo e fio. Os pinos ficam na Tabela 1.3 e na Tabela 2.2, para consulta. |
| 10.1 | Sprint 3, Art. 10: Metodologia e arquitetura | "Simplifiquem a figura para que ela mostre a estrutura da solução, não toda a especificação" | 3.3.7 | #231 | Integral | ✅ Resolvido | A Figura 9 mostra só blocos, funções e protocolos. Os detalhes passaram para os Quadros 62 a 64. |
| 10.2 | Sprint 3, Art. 10: Metodologia e arquitetura | "Desenvolvam a explicação escrita da §3.3.5. [...] expliquem o papel dos componentes e interfaces na visão computacional e a distribuição, os canais e as conexões na visão de engenharia do RM-ODP" | 3.3.5 e 3.3.7 | #210, #240 | Integral | ✅ Resolvido | A revisão final (`#240`) adicionou dois parágrafos explícitos em *Detalhes de apoio aos diagramas* (Seção 3.3.7) separando a visão computacional e a visão de engenharia do RM-ODP, ligados à Figura 9 e aos Quadros 62 a 64 (ponto 29 do Quadro 72). |
| 10.3 | Sprint 3, Art. 10: Metodologia e arquitetura | "Mantenham explícita a diferença entre QoS 1 previsto na arquitetura e QoS 0 usado no protótipo" | 3.3.7 | #231 | Integral | ✅ Resolvido | Os Quadros 64 e 65 separam o QoS previsto do usado e explicam o motivo. |
| 10.4 | Sprint 3, Art. 10: Metodologia e arquitetura | "uma alternativa sem TLS para bancada não comprova atendimento à RNF15" | 3.3.7 | #210 | Integral | ✅ Resolvido | A Seção 3.3.7 declara que o Mosquitto sem TLS não atende à `RNF15`, e o Quadro 70 marca o requisito como parcial. |
| 10.5 | Sprint 3, Art. 10: Metodologia e arquitetura | "Ao apresentar requisitos como atendidos pela arquitetura, indiquem o bloco, o mecanismo e a evidência correspondente" | 3.3.7 e 3.3.4 | #210, #207 | Integral | ✅ Resolvido | O Quadro 62 liga cada bloco aos requisitos, os Quadros 69 e 70 trazem o mecanismo e a situação, e a matriz da Seção 3.3.4 traz a evidência e a situação de cada requisito. |
| 10.6 | Sprint 3, Art. 10: Metodologia e arquitetura | "Sensores marcados como planejados não devem ser descritos como implementados ou validados" | 3.3.7 | #231 | Integral | ✅ Resolvido | O Quadro 65 separa o que está implementado do que está pendente. A vibração está implementada; a umidade, não. |
| 10.7 | Sprint 3, Art. 10: Metodologia e arquitetura | "A mesma imagem carregada aparece no documento e no vídeo, mantendo o problema nas duas mídias" | 3.3.5 e 3.3.7 | #210, #240 | Parcial | ✅ Resolvido | O documento ganhou as Figuras 9 e 10, e a Seção 3.3.7 (`#240`, ponto 30 do Quadro 72) registra explicitamente que o vídeo da Seção 3.3.5 foi mantido como registro histórico da Sprint 3 e não foi regravado na POC. |
| 11.1 | Sprint 3, Art. 11: Circuito RC | "comandos LaTeX não renderizados e expressões parcialmente ocultas em caixas com rolagem horizontal" | Anexo 6.1 | Sprint anterior | Integral | ✅ Resolvido | As equações passaram a ser imagens SVG, e não há mais código LaTeX no anexo. |
| 11.2 | Sprint 3, Art. 11: Circuito RC | "a confusão entre resolução e exatidão do multímetro" | Anexo 6.1.1 | #235 | Integral | ✅ Resolvido | A #235 separa a resolução do multímetro (0,01 V) da exatidão dele (± 0,09 V). |
| 11.3 | Sprint 3, Art. 11: Circuito RC | "interpretações que atribuem discrepâncias à corrente de fuga e à capacitância sem medições suficientes para confirmar essas causas" | Anexo 6.1.7 | #235 | Integral | ✅ Resolvido | A #235 apresenta a capacitância e a corrente de fuga só como hipóteses, porque não foram medidas. |
| 11.4 | Sprint 3, Art. 11: Circuito RC | "As medições com multímetro e Arduino ocorreram em condições distintas, impedindo determinar a contribuição de cada fator" | Anexo 6.1.7 | #235 | Parcial | ✅ Resolvido | A #235 declara esse limite na conclusão. Repetir o ensaio nas mesmas condições fica como recomendação. |
| 11.5 | Sprint 3, Art. 11: Circuito RC | "distinguir resultados medidos, valores calculados e hipóteses explicativas" | Anexo 6.1.7 | #235 | Integral | ✅ Resolvido | A #235 divide a conclusão em medido, calculado e hipóteses. |
| 12.1 | Sprint 4, Art. 12: Protótipo online | "no caso de teste CT92, o estado intermediário offline do dispositivo durante a queda de rede foi observado, mas não foi registrado em imagem" | 3.4.5 | #203, #206 | Integral | ✅ Resolvido | `CT105` aprovado no EMQX Cloud TLS (#203): a Imagem 59 mostra o cliente desconectado no console e o nó `Offline` no painel. |
| 12.2 | Sprint 4, Art. 12: Protótipo online | "a tela de Sustentabilidade com os indicadores EUI e WUI [...] ainda opera com dados simulados no frontend" | 3.4.5 | #209 | Integral | ✅ Resolvido | No Prédio Paulista, a tela busca os indicadores na API. Os outros dois prédios não têm nó e aparecem como demonstrativos. Verificação no `CT112`. |
| 12.3 | Sprint 4, Art. 12: Protótipo online | "o mapa de andares da tela Início) ainda opera com dados simulados no frontend" | 3.4.5 | #209 | Integral | ✅ Resolvido | No Prédio Paulista, a tela Início carrega os andares e os sensores do perfil salvo no banco, e a aba Prédio grava as alterações nele. |
| 12.4 | Sprint 4, Art. 12: Protótipo online | "integrar os módulos de sustentabilidade e comparação entre propriedades aos dados reais do banco de dados" | 3.4.5 e 4 | #209, #207 | Parcial | ✅ Resolvido | A comparação usa dados reais no Prédio Paulista e marca os outros dois como demonstrativos, porque só um prédio tem nó físico. A Seção 4.2 registra que a comparação completa depende de instalar mais nós. |
| 12.5 | Sprint 4, Art. 12: Protótipo online | "o sensor de temperatura utilizado na bancada (BMP280) não realiza leitura de umidade, mantendo essa grandeza como indisponível nos testes realizados" | 4 e Manual, 1.1 | #199, #223, #230, #207 | Roadmap | ✅ Resolvido | A prova de conceito fica com o BMP280, e o firmware publica a umidade como `null` e `indisponivel` (#223). O Manual foi ajustado (#230), e o BME280 está no roteiro da Seção 4.3. |
| 12.6 | Sprint 4, Art. 12: Protótipo online | "a comunicação entre o frontend e o backend na bancada ainda ocorre sem criptografia HTTPS" | 3.4.5 e Manual, 4.6.5 | #228 | Parcial | ✅ Resolvido | A API aceita HTTPS (#228), verificado no `CT109`. O frontend da bancada segue em HTTP e depende de proxy reverso. |
| 12.7 | Sprint 4, Art. 12: Protótipo online | "consolidando também a seção 4 com as conclusões finais do projeto" | 4 | #207 | Integral | ✅ Resolvido | A Seção 4 traz os resultados, os limites dos testes e as recomendações à JLL. |
| 12.8 | Sprint 4, Art. 12: Protótipo online | "o firmware oficial concentra quase 2.600 linhas e cerca de oitenta variáveis globais em um único arquivo sem classes" | 3.4.5 e 3.3.7 | #224 | Integral | ✅ Resolvido | A #224 dividiu o [firmware](../../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino) em classes `.h` e `.cpp`; o `.ino` ficou com `setup()` e `loop()`. |
| 12.9 | Sprint 4, Art. 12: Protótipo online | "o boot bloqueia indefinidamente esperando o pressionamento do GPIO 32 em cinco etapas" | 3.4.5 | #222 | Integral | ✅ Resolvido | Cada tela da inicialização avança sozinha em 2 s, e o clique só adianta. Verificação no `CT106`. |
| 12.10 | Sprint 4, Art. 12: Protótipo online | "não há watchdog" | 3.4.5 | #222 | Integral | ✅ Resolvido | O firmware ativa o watchdog do ESP32, com limite de 30 s. Verificação no `CT106`. |
| 12.11 | Sprint 4, Art. 12: Protótipo online | "o loop() fica em espera ativa por cerca de 1 segundo dentro de captureEnergyWindow() chamando o LCD I2C no meio da amostragem" | 3.4.5 | #222, #224 | Parcial | ✅ Resolvido | O LCD saiu da amostragem (#222), mas o `loop()` ainda espera cerca de 1 s em `captureEnergyWindow()`. A tarefa própria do FreeRTOS fica como próximo passo. |
| 12.12 | Sprint 4, Art. 12: Protótipo online | "tentativas de conexão MQTT travam o loop por segundos" | 3.4.5 | #222 | Integral | ✅ Resolvido | A conexão MQTT roda em uma tarefa própria do FreeRTOS, fora do `loop()`. |
| 12.13 | Sprint 4, Art. 12: Protótipo online | "a ISR do botão marcada com IRAM_ATTR chama digitalRead (que não está em IRAM) usando noInterrupts(), que mascara apenas o núcleo atual" | 3.4.5 | #222 | Integral | ✅ Resolvido | A interrupção lê o botão direto do registrador, e um *spinlock* protege as variáveis usadas pelos dois núcleos. |
| 12.14 | Sprint 4, Art. 12: Protótipo online | "o "Buffer RAM" apenas incrementa o contador ramBufferedRows perdendo leituras quando não há cartão" | 3.4.5 | #223 | Parcial | ✅ Resolvido | O contador deu lugar a uma fila real de 16 linhas em RAM, gravada quando o cartão volta. O limite é o mesmo do ponto 5.2. |
| 12.15 | Sprint 4, Art. 12: Protótipo online | "RESET_CSV_ON_BOOT = true apaga o histórico a cada reinício" | 3.4.5 | #223 | Integral | ✅ Resolvido | A constante passou a `false`: o arquivo CSV é mantido, e a numeração continua depois do reinício. Verificação no `CT107`. |
| 12.16 | Sprint 4, Art. 12: Protótipo online | "a publicação usa QoS 0 sem fila de reenvio offline" | 3.4.5 e 4 | #223, #207 | Parcial | ✅ Resolvido | O firmware guarda até 60 mensagens, cerca de 30 s no intervalo padrão, e as reenvia quando a conexão volta. O QoS 0 permanece, porque a biblioteca `PubSubClient` não publica em QoS 1. Os dois limites estão na Seção 4.2. |
| 12.17 | Sprint 4, Art. 12: Protótipo online | "a função evaluateMainsVoltage inventa valores quando não há rede AC" | 3.4.5 | #223 | Integral | ✅ Resolvido | Sem rede elétrica, a tensão e a potência saem como `null` e `indisponivel`, o consumo não soma e o LCD mostra `---V`. Verificação no `CT108`. |
| 12.18 | Sprint 4, Art. 12: Protótipo online | "ausência de testes unitários automatizados para as funções puras (parser, classificações e Welford)" | 3.4.5 | #226 | Integral | ✅ Resolvido | A #226 criou os testes em C++ no PC ([`src/firmware/tests`](../../src/firmware/tests)): 6/6 grupos aprovados (`CT114`). |
| 12.19 | Sprint 4, Art. 12: Protótipo online | "falta de sketches individuais de bancada para cada sensor e atuador" | 3.4.5 | #225 | Integral | ✅ Resolvido | A pasta [`testes_bancada`](../../src/firmware/testes_bancada) tem sete sketches, que cobrem os sensores, o LCD, os LEDs, o botão e o cartão. |
| 12.20 | Sprint 4, Art. 12: Protótipo online | "O arquivo router.js concentra cerca de 1.400 linhas em uma única cadeia extensa de condicionais if por rota" | 3.4.5 | #227 | Integral | ✅ Resolvido | O [`router.js`](../../src/backend/src/http/router.js) tem 205 linhas e uma tabela de rotas, com seis arquivos por recurso em `http/routes`. |
| 12.21 | Sprint 4, Art. 12: Protótipo online | "a senha padrão do seed [...] está escrita diretamente em dois pontos do código e aplicada a todos os usuários iniciais" | 3.4.5 e Manual, 4.6.2 | #228 | Integral | ✅ Resolvido | O código não tem mais senha padrão, e a criação do banco falha sem a `SEED_DEFAULT_PASSWORD` no `.env`. |
| 12.22 | Sprint 4, Art. 12: Protótipo online | "o CORS padrão estar aberto como \*" | 3.4.5 e Manual, 4.6.2 | #228 | Integral | ✅ Resolvido | Por padrão, a API aceita só a origem do frontend (`http://localhost:5173`). Verificação no `CT109`. |
| 12.23 | Sprint 4, Art. 12: Protótipo online | "O bundle da aplicação carrega logins simulados com a senha fixa 1234" | 3.4.5 | #229 | Integral | ✅ Resolvido | A #229 tirou os logins simulados do build de produção. Verificação no `CT110`. |
| 12.24 | Sprint 4, Art. 12: Protótipo online | "existe um segundo dashboard paralelo (src/dashboard/index.html) que se comunica diretamente com o broker MQTT fora da aplicação React principal" | 3.4.5 e 3.3.7 | #229 | Integral | ✅ Resolvido | A #229 removeu o painel de bancada (`src/dashboard`) do repositório. |
| 13.1 | Sprint 4, Art. 13: Manual v2 | "O manual não indica se a umidade passa a ser enviada quando o BME280 é instalado." | Manual, 1.1, 1.2.4 e 5.2.7 | #230 | Integral | ✅ Resolvido | A #230 corrigiu o texto: `umidade` é publicada como `null` e `indisponivel` (Manual, 1.1, 1.2.4 e 5.2.7). |
| 13.2 | Sprint 4, Art. 13: Manual v2 | "o manual não indica como diferenciar, no LCD, essa referência da tensão medida" | Manual, 2.4, 5.1 e Tabela 3.3 | #230 | Integral | ✅ Resolvido | A #230 explica `---V` e `---W` sem referência de 220 V (Manual, 2.4, Tabelas 3.3 e 5.2). |
| 13.3 | Sprint 4, Art. 13: Manual v2 | "As duas instruções são incompatíveis para a mesma tela" | Manual, Tabela 3.3 e 5.1.1 | #230 | Integral | ✅ Resolvido | A #230 unificou a instrução para `4.WiFi: SEM REDE` (Manual, Tabela 3.3 e 5.1.1). |
| 13.4 | Sprint 4, Art. 13: Manual v2 | "atualizem o manual com os sensores novos, ajustem o texto onde for necessário" | Manual, 1, 2 e 5 | #212 | Integral | ✅ Resolvido | O BMP280 e o HW-072 estão nos componentes, na montagem, na operação e no descarte. |
| 13.5 | Sprint 4, Art. 13: Manual v2 | "deixem evidente o que foi atualizado na versão 2, registrando cada mudança no histórico de revisões" | Manual, Histórico de Revisões | #212 | Integral | ✅ Resolvido | A versão 2.0 está no histórico e tem a tabela "Alterações da versão 2.0 e feedbacks atendidos". |
| 14.1 | Sprint 4, Art. 14: Arquitetura do protótipo | "os diagramas acumulam texto demais nos blocos, o que dificulta compreender a estrutura e os fluxos de forma rápida" | 3.3.7 | #231 | Integral | ✅ Resolvido | As Figuras 9 e 10 têm só blocos, funções, setas e protocolos. Os detalhes estão nos Quadros 61 a 64. |
| 14.2 | Sprint 4, Art. 14: Arquitetura do protótipo | "RF003 trata da qualidade das leituras. A identificação de dados simulados está relacionada à RN22 e aos requisitos associados." | 3.3.7 | #210 | Integral | ✅ Resolvido | O Quadro 71 separa a qualidade da leitura (`RF003`) da origem dos dados (`RN22`). |
| 14.3 | Sprint 4, Art. 14: Arquitetura do protótipo | "RF019 trata da configuração de regras de alerta, não das credenciais MQTT por dispositivo." | 3.3.7 | #210 | Integral | ✅ Resolvido | Os Quadros 62 e 71 ligam as credenciais do broker à `RN19` e a conexão ao `RF006`. |
| 14.4 | Sprint 4, Art. 14: Arquitetura do protótipo | "Credenciais no .env do backend não demonstram, por si só, esse requisito para o ESP32." | 3.3.5 e 3.3.7 | #210 | Integral | ✅ Resolvido | Os Quadros 70 e 71 marcam o `RNF12` como parcial no ESP32, porque mudar a rede ou o broker exige recompilar. |
| 14.5 | Sprint 4, Art. 14: Arquitetura do protótipo | "Como a documentação informa que o intervalo de leitura ainda é fixo, identifiquem o atendimento como parcial." | 3.3.1 e 3.3.7 | #210 | Integral | ✅ Resolvido | A Seção 3.3.1 marca o `RF030` como parcial: a publicação é ajustável, e o ciclo de leitura é fixo. |
| 14.6 | Sprint 4, Art. 14: Arquitetura do protótipo | "esclareçam a diferença entre o LWT em cerca de 45 segundos e o critério de falta de comunicação após três intervalos de publicação" | 3.3.7 | #231, #210 | Integral | ✅ Resolvido | A Figura 10 e o Quadro 61 mostram os dois mecanismos e os tempos, e as Seções 3.3.1 e 3.3.5 foram corrigidas. |
| 14.7 | Sprint 4, Art. 14: Arquitetura do protótipo | "A contingência Mosquitto sem TLS está delimitada à bancada, mas não atende à RNF15 enquanto estiver ativa." | 3.3.7 e Manual, 1.2.4 | #212, #210 | Integral | ✅ Resolvido | O Manual e a Seção 3.3.7 limitam o Mosquitto sem TLS à bancada e dizem que ele não atende à `RNF15`. |
| 14.8 | Sprint 4, Art. 14: Arquitetura do protótipo | "deixem inequívoco o que está implementado, parcial ou planejado" | 3.3.7 | #210 | Integral | ✅ Resolvido | O Quadro 68 dá uma única marcação a cada item, com a situação de 15/12/2026. As entregas posteriores estão nos pontos 12.2 a 12.22 desta tabela. |
| 15.1 | Sprint 4, Art. 15: Descarte | "especialmente a referência do SCT-013-000 para o modelo SCT-013-030, garantindo que os dados citados sejam aplicáveis ao componente do protótipo" | Manual, 6 e levantamento de descarte | #230 | Integral | ✅ Resolvido | A #230 trocou a referência do SCT-013-000 pela do SCT-013-030 no Manual e no levantamento. |
| 15.2 | Sprint 4, Art. 15: Descarte | "explicitar as limitações decorrentes da ausência de dados do fabricante e as condições necessárias para validar os valores" | Manual, 6.3 e levantamento de descarte | #230 | Integral | ✅ Resolvido | A #230 declara os limites das estimativas e o que falta para validá-las. |
| 15.3 | Sprint 4, Art. 15: Descarte | "incluindo o apagamento da memória flash do ESP32 e a revogação das credenciais de Wi-Fi e broker antes da reutilização ou destinação do controlador" | Manual, 6.1 e levantamento de descarte | #230 | Integral | ✅ Resolvido | A #230 inclui apagar a memória flash do ESP32 e revogar as credenciais (Manual, 6.1). |
| 15.4 | Sprint 4, Art. 15: Descarte | "recomendar a confirmação prévia de aceitação pelo recebedor" | Manual, 6.3 e levantamento de descarte | #230 | Integral | ✅ Resolvido | A #230 pede a confirmação prévia de aceitação pelo recebedor. |
| 15.5 | Sprint 4, Art. 15: Descarte | "diferenciar os componentes físicos efetivamente analisados dos itens de software excluídos do escopo" | Levantamento de descarte, 6 | #230 | Integral | ✅ Resolvido | A #230 separa no levantamento os componentes físicos analisados dos itens de software excluídos. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), a partir das devolutivas das Sprints 1 a 4.</sup>
</div>

---

## 5. Correções reunidas no card #235

&ensp;Os 10 pontos abaixo não cabiam nos outros cards da Sprint 5 e foram reunidos no card #235. Todos pedem ajuste na `documentacao.md`.

<div align="center">
<sup>Quadro 3 - Pontos do card #235 e correção necessária</sup>
</div>

| Parte | Pontos | Seção | Correção |
| :--- | :--- | :--- | :--- |
| Matriz de riscos | 1.1, 1.2 | 3.1.5 | Numerar os eventos e justificar a probabilidade de 50 % da integração com BMS |
| Personas | 2.2 | 3.2.1 | Justificar o uso do DigComp e citar um equivalente brasileiro |
| Requisitos não funcionais | 6.1 | 3.3.3.10 | Separar o `RNF25` e o `RNF26` da ISO/IEC 25010, por serem regras de processo |
| Jornadas | 7.1, 7.2 | 3.2.2 | Dar uma nota ao sentimento em cada fase e comparar passado e futuro com ela |
| Circuito RC | 11.2, 11.3, 11.4, 11.5 | Anexos 6.1.1 e 6.1.7 | Distinguir resolução de exatidão, tratar as causas como hipótese e declarar o limite da comparação entre os dois ensaios |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>
