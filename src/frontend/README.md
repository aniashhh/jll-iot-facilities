# Frontend - Painel de Facilities (G05)

Painel web em React (Vite) para acompanhar o nó IoT da bancada. Seções:

- **Tempo real:** status de conectividade e última leitura de cada grandeza, sem recarregar a página (RF014).
- **Histórico:** gráfico de série temporal por grandeza (15 min, 1 h ou 6 h), limitado a 300 pontos; lacunas aparecem como buraco, nunca como zero (RF015, RNF11, RN12).
- **Alertas:** lista de alertas ativos e encerrados com registro de ciência; a ciência não encerra o alerta (RF031, RN16).
- **Comandos:** alteração do intervalo de publicação do nó (1 a 60 s), liberada só com o nó online e confirmada pela nova cadência das leituras (RF030).

## Como rodar (localhost)

Requer Node.js 20 ou superior.

```bash
cd src/frontend
npm install
npm run dev      # http://localhost:5173
npm test         # regras de exibição e validações (RN11, RN12, RF030)
```

Sem `VITE_API_URL`, o `npm run dev` usa **dados simulados**: entre com `arthur.gestor`, `arthur.analista` ou `arthur.tecnico`
e a senha `1234`, e aparece a etiqueta "dados simulados" no topo. Esse login de demonstração só existe no modo de desenvolvimento:
o *build* de produção (`npm run build`) sem `VITE_API_URL` mostra apenas uma tela pedindo a configuração.
Para demonstrar os estados do nó, use os cenários na URL:

| URL | Estado exibido |
|-----|----------------|
| `http://localhost:5173/` | Online, leituras válidas, vibração às vezes inválida |
| `http://localhost:5173/?cenario=offline` | Nó offline (Last Will), valores marcados como desatualizados e comandos recusados |
| `http://localhost:5173/?cenario=sem-comunicacao` | Nó online, mas sem leitura nos últimos 3 intervalos (RN11) |

## Integração com a API

Todo acesso a dados passa por `src/services/api.js`, que converte as respostas do backend para o formato dos componentes.
Para usar o backend (`src/backend`), suba a API, copie `.env.example` para `.env` e preencha `VITE_API_URL=http://127.0.0.1:3001`.
Entre com um usuário do seed (`hank.almeida`, `beatriz.nogueira` ou `alice.fritz`) e a senha `SEED_DEFAULT_PASSWORD` do `.env` do backend.

| Função do painel | Com a API ligada |
|------------------|------------------|
| Tempo real e status do nó | `GET /api/devices/{id}/latest` + SSE `/api/stream` (eventos `telemetry` e `device_status`) |
| Histórico | `GET /api/devices/{id}/readings`; períodos sem leitura aparecem como lacuna |
| Alertas e chamados | `GET /api/alerts` + SSE (evento `alert`); ciência por `POST /api/alerts/{id}/ack`, só técnico (RN18), que o backend também publica no nó |
| Comandos | `POST` e `GET /api/devices/{id}/commands` + SSE (evento `command`); só gestor (RN18) |
| Sessão | token Bearer em todas as chamadas; token recusado (30 min sem uso) volta ao login |
| Perfil do prédio | `GET` e `PUT /api/properties/{id}/profile` |
| Sustentabilidade | `GET /api/properties/{id}/sustainability` e `GET /api/properties/{id}/export.csv` |
| Comentários e chat | sem rota no backend: ficam salvos só no navegador, com aviso na tela |

Os prédios Berrini e Jardins não têm nó no backend e usam dados demonstrativos, com a etiqueta "dados simulados", também no
*build* de produção, para o comparativo da Sustentabilidade. Esses dados ficam em arquivos separados, baixados só quando um desses
prédios é aberto.

## Stack completa (nó → broker → backend → painel)

Para ver o protótipo físico no painel e mandar comandos a ele, suba as quatro partes nesta ordem
(detalhes nas Seções 4.2 a 4.6 do manual, `document/TemplateManual.md`):

1. **Broker:** EMQX Cloud com um usuário para o nó e outro para o *backend* (RN19).
2. **Nó:** `secrets.h` com o Wi-Fi e o usuário do nó, firmware gravado e `MQTT:OK` na tela de Wi-Fi do LCD.
3. ***Backend*:** no `.env`, `MQTT_BROKER_URL=mqtts://<endereço>:8883`, `MQTT_USERNAME` e `MQTT_PASSWORD` do usuário do *backend*;
   depois `npm run db:init` (só na primeira vez) e `npm start`. O `/health` deve mostrar `"mqtt":{..."connected":true}`.
4. **Painel:** `.env` com `VITE_API_URL=http://127.0.0.1:3001` e `npm run dev`.

Conferência rápida do ciclo completo:

| Teste | Quem | O que fazer | Resultado esperado |
|-------|------|-------------|--------------------|
| Telemetria | qualquer perfil | Abrir **Tempo real** | Nó online e cartões mudando sem recarregar a página |
| Comando | `beatriz.nogueira` | Em **Comandos**, aplicar 10 s | "Confirmado: o nó passou a publicar a cada 10 s"; no nó, o contador `Pub` do LCD vai até 10 s |
| Ciência | `hank.almeida` | Provocar vazão lenta (0,2 a 3 L/min) por 3 leituras e, em **Chamados**, registrar ciência | "Ciência enviada ao nó"; no nó, o LED RGB pisca em branco e o LCD mostra `*` |
| Queda | — | Desligar o nó e religar | Painel indica offline e bloqueia os comandos; ao religar, volta a online |

O nó só aceita ciência com alerta local ativo (vazão lenta ou alta, ou corrente acima de 16 A); nos demais alertas,
a ciência fica registrada só no sistema.

## Estrutura

```
src/
├── config/grandezas.js        # grandezas, unidades e faixas de severidade (RN08, RN09, RN24)
├── services/api.js            # camada única de dados (API real ou mock) e conexão SSE
├── services/mockLogin.js      # login de demonstração, só no npm run dev
├── services/mockTelemetria.js # dados simulados (npm run dev e prédios demonstrativos)
├── services/mockSustentabilidade.js # relatório de sustentabilidade dos prédios demonstrativos
├── services/mockColaboracao.js # comentários e chat salvos no navegador
├── hooks/useTelemetria.js     # leituras pelo SSE, com consulta periódica de reserva
├── utils/conversoesApi.js     # conversão das respostas do backend para o formato do painel
├── utils/comandos.js          # status, bloqueio e confirmação dos comandos remotos (RF030)
├── utils/telemetria.js        # regras de exibição: nunca mostrar 0 falso (RN12), sem comunicação (RN11)
├── utils/validacao.js         # validação de intervalo e usuário, redução de pontos do gráfico
└── components/                # Header, NodeStatus, ReadingCard, HistoricoSection, AlertasSection, ComandosSection
```
