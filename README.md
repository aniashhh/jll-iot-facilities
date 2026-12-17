# Inteli - Instituto de Tecnologia e Liderança

<p align="center">
<a href= "https://www.inteli.edu.br/"><img src="assets/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" border="0" width=40% height=40%></a>
</p>

<br>

# Plataforma IoT para Gestão de Facilities

## The Velops

## 👨‍🎓 Integrantes:
- <a href="https://www.linkedin.com/in/andr%C3%A9-fischer-de-carvalho-5588443b0/">André Fischer de Carvalho</a>
- <a href="https://www.linkedin.com/in/arthur1110/">Arthur Souza Ventura</a>
- <a href="https://www.linkedin.com/in/enzo-santos-bezerra-1904403bb/">Enzo Santos Bezerra</a>
- <a href="https://www.linkedin.com/in/guilherme-beltrame-18b1b429b/">Guilherme Beltrame Munhoz</a>
- <a href="https://www.linkedin.com/in/lucasvcerdeira/">Lucas Vinicius Cerdeira da Cunha</a>
- <a href="https://www.linkedin.com/in/matheus-martiniuk-879298401/">Matheus Sedlacek Moana Martiniuk</a>
- <a href="https://www.linkedin.com/in/pedro-lucas-melo10/">Pedro Lucas Lopes Cavalcante Melo</a>

## 👩‍🏫 Professores:
### Orientador(a)
- <a href="https://www.linkedin.com/in/juliastateri/">Julia Stateri</a>
### Instrutores
- <a href="https://www.linkedin.com/in/heloisacandello/">Heloisa Candello</a>
- <a href="https://www.linkedin.com/in/henrique-mohallem-paiva-6854b460/">Henrique Paiva</a>
- <a href="https://www.linkedin.com/in/laizaribeiro/">Laíza Ribeiro Silva</a>
- <a href="https://www.linkedin.com/in/marcelodesterro/">Marcelo Desterro</a>
- <a href="https://www.linkedin.com/in/roberto-c%C3%A2ndido-450582a0/">Roberto Cândido</a>

## 📜 Descrição

Nos edifícios que a JLL administra, o acompanhamento dos equipamentos e do consumo de água e energia ainda é, em grande parte, manual e feito em fontes separadas. A manutenção segue calendários fixos que não refletem o uso real, o que gera intervenções desnecessárias, falhas percebidas tarde e dificuldade para comparar edifícios e acompanhar metas de sustentabilidade.

A Plataforma IoT para Gestão de Facilities reúne em um só lugar o estado dos equipamentos e o consumo de cada edifício. Um nó com ESP32, instalado junto aos ativos, mede vazão de água, corrente, tensão e potência elétrica, temperatura e vibração. O nó mostra as leituras em um visor LCD e em LEDs, grava uma cópia em cartão MicroSD e publica os dados a cada poucos segundos, por MQTT com TLS, no broker EMQX Cloud.

O *backend* (Node.js e SQLite) recebe as leituras, guarda o histórico e compara cada valor com as regras de negócio. Quando uma leitura passa do limite, como uma vazão alta que indica rompimento ou uma vazão baixa contínua que indica vazamento, a plataforma abre um alerta. O painel web (React) mostra os dados em tempo real, com uma visão para cada perfil:

- **Técnico de manutenção:** recebe os chamados, sabe onde agir e registra a ciência do alerta, que também aparece no visor do nó.
- **Gestor de facilities:** acompanha os prédios, os alertas e o histórico, e altera remotamente o intervalo de publicação do nó.
- **Analista de sustentabilidade:** consulta o consumo de água e energia, os indicadores por área e por ocupante e exporta os dados em CSV.

Falhas de leitura nunca viram consumo zero: ficam como lacunas no histórico, o que evita conclusões erradas em comparações e relatórios.

O projeto é um protótipo funcional, montado em bancada, desenvolvido no Módulo 4 do Inteli em parceria com a JLL.

**Vídeo de demonstração:** [assista ao vídeo da solução no Google Drive](https://drive.google.com/drive/folders/1B_8HQLUltgX1YdOceoZorwpd91Q1HM4v?usp=sharing). *Nota:* o medidor ultrassônico azul TUF-2000M (*Ultrasonic Flow/Heat Meter*) exibido no vídeo opera de forma independente apenas no próprio visor e não é lido pelo ESP32; a vazão exibida no painel vem do sensor YF-S201.

## 📁 Estrutura de pastas

Dentre os arquivos e pastas presentes na raiz do projeto, definem-se:

- <b>assets</b>: imagens usadas na documentação e no manual, como diagramas de arquitetura, personas, jornadas, fotos da montagem e evidências dos testes. As subpastas <b>evidencias</b>, <b>manual</b>, <b>uml</b> e <b>fisica_rc</b> agrupam as imagens de cada tema.

- <b>document</b>: a documentação do projeto (<b>documentacao.md</b>) e o manual de instruções (<b>TemplateManual.md</b>). A pasta <b>outros</b> reúne documentos complementares, como o guia da API, o esquema de pinagem e os diagramas em Mermaid.

- <b>src</b>: todo o código-fonte do projeto, separado por componente da arquitetura:
  - <b>backend</b>: API REST, SSE, ponte MQTT, regras de alerta e banco SQLite (Node.js);
  - <b>frontend</b>: painel web com as visões por perfil (React e Vite);
  - <b>firmware</b>: código Arduino/C++, com o nó ESP32 (<b>teste_agua_lcd_rgb</b>), os testes de bancada de cada sensor (<b>testes_bancada</b>), a simulação no Wokwi (<b>simulacao_wokwi</b>), os testes unitários em C++17 no PC para os <i>headers</i> puros (<b>tests</b>) e a coleta do experimento RC no Arduino Uno (<b>coleta_rc_uno</b>).

- <b>README.md</b>: arquivo que serve como guia e explicação geral sobre o projeto (o mesmo que você está lendo agora).

## 🔧 Execução dos projetos

O passo a passo completo, com montagem, instalação e configuração do nó, está no [Manual de Instruções](document/TemplateManual.md).

### Pré-requisitos

- [Node.js](https://nodejs.org/) 22.13 ou superior (o banco usa o módulo nativo `node:sqlite`);
- [Arduino IDE](https://www.arduino.cc/en/software) 2.x com o pacote de placas **esp32** (Espressif Systems), para gravar o firmware;
- uma conta no [EMQX Cloud](https://www.emqx.com/en/cloud) com um usuário para o nó e outro para o *backend*, para a telemetria do nó físico.

### 1. Backend

```bash
cd src/backend
cp .env.example .env
```

No `.env`, defina `SEED_DEFAULT_PASSWORD` (senha inicial dos usuários de teste, com 6 caracteres ou mais) e, para receber os dados do nó, `MQTT_BROKER_URL`, `MQTT_USERNAME` e `MQTT_PASSWORD` do broker. Depois:

```bash
npm run db:init   # cria o banco SQLite com os dados iniciais (só na primeira vez)
npm start         # API em http://127.0.0.1:3001
```

Abra http://127.0.0.1:3001/health para conferir se a API está no ar.

### 2. Frontend

Em outro terminal:

```bash
cd src/frontend
cp .env.example .env
```

No `.env`, preencha `VITE_API_URL=http://127.0.0.1:3001`. Depois:

```bash
npm install
npm run dev       # painel em http://localhost:5173
```

Entre com um dos usuários de teste, usando a senha definida em `SEED_DEFAULT_PASSWORD`:

| Usuário | Perfil |
|---------|--------|
| `hank.almeida` | Técnico de manutenção |
| `beatriz.nogueira` | Gestora de facilities |
| `alice.fritz` | Analista de sustentabilidade |

### 3. Firmware

1. Na Arduino IDE, instale as bibliotecas **LiquidCrystal I2C**, **PubSubClient**, **Adafruit BMP280 Library**, **Adafruit BME280 Library** e **Adafruit Unified Sensor**.
2. Em `src/firmware/teste_agua_lcd_rgb/`, copie `secrets.example.h` para `secrets.h` e preencha a rede Wi-Fi e o usuário do nó no broker.
3. Abra `teste_agua_lcd_rgb.ino`, selecione a placa **ESP32 Dev Module** e a porta USB e clique em **Upload**.

Os detalhes de cada parâmetro estão na Seção 4 do [Manual de Instruções](document/TemplateManual.md).

### 4. Testes automatizados

Na raiz do repositório:

```bash
npm --prefix src/backend test
npm --prefix src/frontend test
npm --prefix src/frontend run lint
npm --prefix src/frontend run build
make -C src/firmware/tests test   # opcional, requer g++
```

## 🗃 Histórico de lançamentos

* 0.5.0 - 18/12/2026
    * *Firmware* do nó dividido em classes, com *watchdog*, fila de reenvio das leituras feitas sem rede e compilação sem `secrets.h`, além de *sketches* de bancada para cada sensor e atuador e testes unitários no PC (`src/firmware/tests/`).
    * *Backend* com rotas separadas por recurso, perfil do prédio salvo no banco, sem senha padrão no código, com CORS restrito e suporte opcional a HTTPS.
    * Painel web com a Sustentabilidade ligada à API, notificações de alerta e tutorial, sem login simulado no *build* de produção; o painel de bancada (`src/dashboard`) foi removido.
    * README completo com o vídeo da POC, arquitetura refinada, versão final do protótipo na documentação e manual de instruções revisado.
* 0.4.0 - 04/12/2026
    * Novos sensores de temperatura (BMP280) e vibração (HW-072) no nó físico.
    * *Backend* com banco SQLite, ponte MQTT, regras de alerta, API REST e atualização em tempo real (SSE).
    * Painel web integrado ao *backend*, com visões de técnico, gestor e analista de sustentabilidade, comandos remotos e ciência de alerta.
    * Manual de instruções v2 (montagem, instalação, configuração, operação e descarte), arquitetura com as tecnologias e casos de teste em diagramas de sequência UML.
* 0.3.0 - 19/11/2026
    * Telemetria do nó físico por MQTT com TLS no broker EMQX Cloud, com mensagem de status (Last Will) e tópico de comandos.
    * *Debounce* por hardware no botão e LED de conectividade.
    * Manual de instruções v1, metodologia RM-ODP, arquitetura da solução e relatório do circuito RC.
* 0.2.0 - 06/11/2026
    * Protótipo físico offline com ESP32, sensores de vazão, corrente e tensão, visor LCD, LED RGB e gravação em MicroSD, com casos de teste.
    * Requisitos não funcionais (ISO/IEC 25010) e atualização dos requisitos funcionais, das regras de negócio e da matriz de rastreabilidade.
    * Jornadas do usuário (atual e futura) e storyboards das personas.
* 0.1.0 - 23/10/2026
    * Entendimento do negócio da JLL: objetivos, análise do setor, SWOT, proposta de valor, matriz de riscos, política de privacidade e BOM.
    * Personas, requisitos funcionais, regras de negócio e matriz de rastreabilidade preliminares.
    * Protótipo simulado no Wokwi com LEDs e botões.

## 📋 Licença/License

<p xmlns:cc="http://creativecommons.org/ns#" xmlns:dct="http://purl.org/dc/terms/"><a property="dct:title" rel="cc:attributionURL" href="https://git.inteli.edu.br/graduacao/2026-2b/t26/g05">Plataforma IoT para Gestão de Facilities</a> by <span property="cc:attributionName">Inteli, André Fischer de Carvalho, Arthur Souza Ventura, Enzo Santos Bezerra, Guilherme Beltrame Munhoz, Lucas Vinicius Cerdeira da Cunha, Matheus Sedlacek Moana Martiniuk e Pedro Lucas Lopes Cavalcante Melo (The Velops)</span> is licensed under <a href="https://creativecommons.org/licenses/by/4.0/?ref=chooser-v1" target="_blank" rel="license noopener noreferrer" style="display:inline-block;">Creative Commons Attribution 4.0 International<img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/cc.svg?ref=chooser-v1" alt=""><img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/by.svg?ref=chooser-v1" alt=""></a></p>
