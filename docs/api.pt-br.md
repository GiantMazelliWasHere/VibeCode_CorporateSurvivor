# API

> Versão em português brasileiro. Original em inglês: [api.md](api.md).

O backend expõe uma API REST consumida pelo frontend React. A API é dona da persistência, da progressão do jogo, do cálculo da pontuação e do ranking.

Rota base:

```text
/api
```

## Formatos de dados

### Atributos

```json
{
  "energy": 6,
  "reputation": 5,
  "networking": 3,
  "anxiety": 3,
  "productivity": 4,
  "learning": 2
}
```

### Evento público

O frontend recebe apenas dados do evento voltados ao jogador.

```json
{
  "id": "day1-evening-manager-message",
  "day": 1,
  "slot": 3,
  "title": "Rapidinho antes de sair",
  "description": "Seu gestor manda mensagem as 18h...",
  "options": [
    {
      "id": "accept-now",
      "label": "Claro, pode deixar comigo."
    }
  ]
}
```

A API não deve expor condições ocultas, eventos futuros ou escolhas indisponíveis.

### Estado da partida (`GameState`)

```json
{
  "gameId": "game_123",
  "player": {
    "id": "player_123",
    "name": "Ana"
  },
  "status": "active",
  "day": 1,
  "slot": 3,
  "role": "Trainee",
  "attributes": {
    "energy": 6,
    "reputation": 5,
    "networking": 3,
    "anxiety": 3,
    "productivity": 4,
    "learning": 2
  },
  "currentEvent": {
    "id": "day1-evening-manager-message",
    "day": 1,
    "slot": 3,
    "title": "Rapidinho antes de sair",
    "description": "Seu gestor manda mensagem as 18h...",
    "options": []
  },
  "lastDecision": null,
  "ending": null,
  "score": null
}
```

## Endpoints

### Criar jogador

```http
POST /api/players
```

Requisição:

```json
{
  "name": "Ana"
}
```

Resposta:

```json
{
  "id": "player_123",
  "name": "Ana"
}
```

### Iniciar ou reiniciar partida

```http
POST /api/games
```

Requisição:

```json
{
  "playerId": "player_123",
  "mode": "main",
  "restart": true
}
```

Resposta: `GameState`

Comportamento:

- Se `restart` for `true`, concluir ou arquivar a partida ativa anterior e criar uma nova.
- Se `restart` for `false` e existir partida ativa, retornar a partida ativa.
- Se não existir partida ativa, criar uma nova.

### Continuar partida ativa

```http
GET /api/games/active/:playerId
```

Resposta:

- `200` com `GameState` quando existir partida ativa salva.
- `404` quando não existir partida ativa.

### Ler estado da partida

```http
GET /api/games/:gameId/state
```

Resposta: `GameState`

### Enviar escolha

```http
POST /api/games/:gameId/choices
```

Requisição:

```json
{
  "eventId": "day1-evening-manager-message",
  "choiceId": "accept-now"
}
```

Resposta:

```json
{
  "decision": {
    "eventId": "day1-evening-manager-message",
    "choiceId": "accept-now",
    "effects": {
      "productivity": 2,
      "energy": -2,
      "anxiety": 1
    },
    "attributesBefore": {
      "energy": 6,
      "reputation": 5,
      "networking": 3,
      "anxiety": 3,
      "productivity": 4,
      "learning": 2
    },
    "attributesAfter": {
      "energy": 4,
      "reputation": 5,
      "networking": 3,
      "anxiety": 4,
      "productivity": 6,
      "learning": 2
    },
    "flagsAfter": ["after-hours-hero"]
  },
  "nextState": {}
}
```

Comportamento:

- Validar se o evento enviado é o evento atual desbloqueado.
- Validar se a escolha existe e está disponível.
- Aplicar efeitos pela engine do jogo.
- Salvar a decisão e o estado atualizado no SQLite.
- Retornar o próximo estado ou o resultado final.

### Ranking

```http
GET /api/ranking
```

Resposta:

```json
[
  {
    "playerName": "Ana",
    "score": 132,
    "ending": "Promessa Corporativa",
    "completedAt": "2026-05-14T15:00:00.000Z"
  }
]
```

O ranking deve incluir apenas partidas concluídas e ser ordenado por pontuação descendente.

## Formato de erro

Use um formato de erro consistente:

```json
{
  "error": {
    "code": "INVALID_CHOICE",
    "message": "A escolha não está disponível para o evento atual."
  }
}
```

Códigos de status recomendados:

- `400`: payload inválido.
- `404`: jogador ou partida não encontrados.
- `409`: evento obsoleto, transição de estado inválida ou partida já concluída.
- `500`: erro inesperado no servidor.
