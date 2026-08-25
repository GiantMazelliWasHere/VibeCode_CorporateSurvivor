# Arquitetura

> Versão em português brasileiro. Original em inglês: [architecture.md](architecture.md).

Corporate Survivor é dividido em frontend, backend, documentação e regras do Cursor. O principal objetivo de design é manter as regras do jogo e o conteúdo independentes da interface para que o projeto possa evoluir com novas histórias, modos ou balanceamentos sem reescrever telas.

## Limites das pastas

```text
frontend/
  Aplicação React, telas, componentes, hooks, cliente da API, estilos.

backend/
  API Express, persistência SQLite, engine do jogo, configuração de eventos.

docs/
  Arquitetura, regras do jogo, contratos da API e decisões.

.cursor/rules/
  Regras específicas do projeto usadas pelos agentes do Cursor.
```

Subestrutura recomendada do backend:

```text
backend/src/
  server.ts
  routes/
  db/
    connection.ts
    schema.sql
    repositories/
  game/
    engine.ts
    event-loader.ts
    score.ts
    endings.ts
    events.json
    types.ts
```

Subestrutura recomendada do frontend:

```text
frontend/src/
  main.tsx
  App.tsx
  api/
  components/
  pages/
  hooks/
  styles/
```

## Fluxo em tempo de execução

```mermaid
flowchart LR
  Player[Jogador] --> Frontend[React Vite]
  Frontend --> Api[API Express]
  Api --> GameEngine[Engine do jogo]
  GameEngine --> EventsConfig[events.json]
  Api --> Database[(SQLite)]
  Database --> Saves[Jogos salvos]
  Database --> Ranking[Ranking global]
```

## Responsabilidades

### Frontend

- Renderizar a tela inicial, a tela de jogo, a tela de final e o ranking global.
- Consultar o backend sobre o estado atual e as escolhas disponíveis.
- Enviar a escolha selecionada ao backend.
- Exibir atributos, progresso do dia, feedback, pontuação final e ranking.
- Não embutir eventos, efeitos, finais ou regras de progressão.

### API do backend

- Validar requests e responses.
- Persistir jogadores, estado de jogo, decisões, pontuações finais e finais.
- Chamar a engine do jogo para determinar o evento atual, aplicar escolhas e resolver finais.
- Expor dados de ranking a partir do SQLite.

### Engine do jogo

- Carregar definições de eventos a partir da configuração.
- Selecionar o próximo evento desbloqueado com base em dia, slot, atributos, flags e histórico.
- Aplicar efeitos das escolhas aos atributos e às flags.
- Detectar condições de fim.
- Calcular pontuação final e o final.

### SQLite

- Armazenar jogadores.
- Armazenar jogos ativos e concluídos.
- Armazenar cada decisão aplicada durante uma partida.
- Permitir restaurar um jogo ativo após recarregar a página ou reiniciar o navegador.

## Regras de extensibilidade

- Adicionar um novo evento deve exigir alterar apenas o arquivo de configuração de eventos da história ativa.
- Adicionar uma nova história deve exigir um novo arquivo de configuração e metadados opcionais, não reescrever a engine.
- Adicionar um novo modo deve ser modelado como uma configuração de jogo diferente carregada pela mesma engine.
- Adicionar um novo final deve ser feito no módulo de regras de finais ou na configuração de finais, sem mudanças de UI além de renderizar o resultado retornado.
- Componentes de UI devem renderizar dados genéricos de evento e escolha retornados pela API.

## Modelo de persistência

O backend deve salvar após cada transição relevante:

1. Criação do jogador.
2. Início ou reinício da partida.
3. Seleção de escolha.
4. Atualização de atributos e flags.
5. Avanço de evento.
6. Final da partida e cálculo da pontuação.

Esse modelo de salvamento automático faz de “continuar partida” uma leitura normal da API em vez de um recurso só no navegador.
