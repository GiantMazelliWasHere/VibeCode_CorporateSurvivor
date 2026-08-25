# Decisões

> Versão em português brasileiro. Original em inglês: [decisions.md](decisions.md).

Este documento registra as primeiras decisões de arquitetura do Corporate Survivor. Atualize-o sempre que uma decisão mudar a forma como o projeto é construído ou estendido.

## 1. Usar frontend e backend separados

**Decisão:** usar `frontend/` para React + Vite e `backend/` para Node.js + Express.

**Razão:** o jogo precisa de um backend real, persistência em SQLite, autosave, ranking e uma engine de jogo que não deve morar na interface.

**Consequência:** frontend e backend se comunicam por contratos REST documentados em `docs/api.pt-br.md`.

## 2. Manter a lógica do jogo fora da UI

**Decisão:** o React renderiza o estado de jogo retornado pela API e nunca é dono da seleção de eventos, da pontuação, da resolução de finais ou das regras de desbloqueio.

**Razão:** o jogo deve reagir a estado persistente e permitir adicionar eventos sem alterar vários arquivos de UI.

**Consequência:** conteúdo de eventos, condições, efeitos, flags, pontuação e finais pertencem à camada de jogo do backend.

## 3. Armazenar eventos como configuração

**Decisão:** os eventos da história principal são carregados de um arquivo de configuração no backend, inicialmente `backend/src/game/events.json`.

**Razão:** adicionar um novo evento deve ser uma operação de conteúdo, não reescrever a aplicação.

**Consequência:** as definições de evento precisam de um schema estável com `id`, `day`, `slot`, `description`, `options`, `conditions` e `effects`.

## 4. Usar uma engine genérica

**Decisão:** a engine avalia tipos genéricos de condição e efeito em vez de código customizado por evento.

**Razão:** o projeto deve suportar modos e histórias futuros.

**Consequência:** se um novo evento precisar de comportamento não suportado pelo schema, primeiro adicione uma capacidade reutilizável na engine e documente em `docs/game-rules.pt-br.md`.

## 5. Persistir cada decisão

**Decisão:** cada escolha selecionada é salva com id do evento, id da escolha, efeitos, flags e atributos antes/depois.

**Razão:** salvar/continuar, depuração, resumos finais e ranking dependem de um histórico de estado confiável.

**Consequência:** o endpoint de escolha deve ser transacional: aplicar o resultado da engine e as gravações no banco juntos.

## 6. SQLite é a fonte da verdade

**Decisão:** o SQLite armazena jogadores, partidas, decisões, finais e pontuações.

**Razão:** o estado do navegador não basta para um ranking global nem para um “continuar partida” confiável.

**Consequência:** o armazenamento local só pode fazer cache de dados pequenos de conveniência, como o último id do jogador, e não deve ser tratado como estado de jogo autoritativo.

## 7. Regras do Cursor divididas por área

**Decisão:** usar regras separadas para frontend, backend e engine do jogo em vez de uma regra ampla.

**Razão:** cada área tem restrições diferentes, e a estrutura solicitada do projeto inclui explicitamente arquivos de regra dedicados.

**Consequência:** agentes futuros devem consultar a regra relevante antes de alterar código naquela área.

## Evolução futura

A arquitetura deve suportar:

- Novos pacotes de história carregando arquivos de configuração de eventos diferentes.
- Novos modos com metadados de modo e estado inicial alternativo.
- Novos finais por meio de regras de finais ou configuração de finais.
- Novos temas de frontend sem alterar a lógica do backend.
- Analytics ou conquistas consumindo o histórico de decisões.
