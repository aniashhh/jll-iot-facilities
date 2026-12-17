# Painel da bancada (MQTT via EMQX Cloud)

Página única (`index.html`) para acompanhar o nó IoT remotamente pelo broker MQTT, sem servidor.
Conecta ao EMQX Cloud por WebSocket seguro (`wss`, porta 8084, caminho `/mqtt`), como na Aula 5.

## O que mostra

- Status do nó no broker (`online` / `offline`, pelo Last Will do firmware).
- Idade dos dados: "sem dados recentes" depois de 3 intervalos sem leitura (RN11).
- Um cartão por grandeza publicada em `jll/<propriedade>/<device_id>/<grandeza>`: valor, unidade, qualidade,
  hora da leitura e um minigráfico das últimas 40 leituras. As cores seguem os limites padrão das regras de negócio RN08 (água), RN09 (energia) e RN24 (Wi-Fi).
- Registro das mensagens recebidas.
- Botões para os comandos da #91 (`intervalo_publicacao` e `ciencia_alerta`), publicados em `.../cmd` com QoS 1 e sem retain.
  Só têm efeito com o firmware que inclui a #91.

## Como usar

1. No EMQX Cloud, em Access Control, crie um **usuário só para o painel** (não use o do ESP32 — RN19).
2. Abra `index.html` no navegador (duplo clique; precisa de internet para carregar a biblioteca MQTT.js).
3. Preencha o Address do deployment, a porta `8084`, o caminho `/mqtt`, o usuário e a senha do painel.
   Propriedade e device ID já vêm com `prop-01` e `ESP32-T26-G05`.
4. Clique em **Conectar**.

O navegador lembra endereço, usuário, propriedade e device ID. A senha nunca é gravada.

## Segurança

- Nenhuma credencial fica no código. Toda mensagem recebida é exibida só como texto.
- Quem tiver o usuário do painel pode enviar comandos ao nó. Se quiser restringir, configure no EMQX
  (Access Control) as permissões de cada usuário por tópico.
