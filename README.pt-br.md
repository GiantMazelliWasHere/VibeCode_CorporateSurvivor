# Corporate Survivor

> Versão em português brasileiro. Original em inglês: [README.md](README.md).

Corporate Survivor é um RPG full-stack pequeno sobre sobreviver à primeira semana como Trainee. O frontend é React + Vite, o backend é Node + Express + SQLite, e a história é guiada por eventos JSON carregados pela engine do jogo.

## Início rápido

Pré-requisitos: Node.js 20, 22, 24 ou 26 (LTS / atual)—alinhado às releases do `better-sqlite3` que publicam binários pré-compilados oficiais. Ao trocar de versão do Node, rode `npm install` novamente para baixar o binding nativo correspondente.

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173` (o dev server do Vite faz proxy de `/api` para o backend)
- API do backend: `http://localhost:3001`

## Scripts

| Comando        | Descrição                                          |
| -------------- | -------------------------------------------------- |
| `npm run dev`  | Executa backend + frontend juntos                  |
| `npm run build`| Typecheck/build do backend + build do frontend     |
| `npm start`    | Executa o backend compilado (`backend/dist`)       |

## Estrutura do projeto

```text
frontend/        UI React
backend/         API Express + SQLite + engine do jogo
docs/            Arquitetura + contratos + decisões
.cursor/rules/   Orientações do Cursor
```

## Contrato de gameplay (resumo)

- O jogador registra um nome e começa como **Trainee** no **dia 1**.
- A semana tem **5 dias** com **3 eventos principais por dia** (mínimo de 15 eventos principais).
- Cada evento é selecionado pelo backend com base em **dia/slot**, **condições** e **flags**.
- As escolhas aplicam **efeitos** em `energy`, `reputation`, `networking`, `anxiety`, `productivity` e `learning`.
- O banco SQLite faz **autosave** após cada escolha (`games` + `decisions`).
- Ao completar a semana (ou ao disparar um final antecipado), registram-se **pontuação + final** para o **ranking global**.

## Configuração

| Variável                      | Finalidade                               |
| ----------------------------- | ---------------------------------------- |
| `PORT`                        | Porta do backend (padrão `3001`)         |
| `CORPORATE_SURVIVOR_DB_PATH`  | Caminho do arquivo SQLite (override)      |
| `CORPORATE_SURVIVOR_EVENTS_PATH` | Caminho do JSON de eventos (override) |

Observações:

- Por padrão o backend carrega eventos de `backend/src/game/events.json` (resolvido em relação à pasta do backend). Se você entregar só `backend/dist`, inclua `backend/src/game/events.json` no layout de deploy ou defina `CORPORATE_SURVIVOR_EVENTS_PATH` para um JSON empacotado.

## Documentação

- [Arquitetura](docs/architecture.pt-br.md)
- [Regras do jogo](docs/game-rules.pt-br.md)
- [API](docs/api.pt-br.md)
- [Decisões](docs/decisions.pt-br.md)

## Adicionar eventos (fluxo esperado)

1. Edite o JSON da história ativa (`backend/src/game/events.json` por padrão).
2. Mantenha um evento de **fallback incondicional** para cada `(day, slot)` da história principal.
3. Reinicie o backend para recarregar o conteúdo.

Se precisar de uma **nova mecânica genérica** (novo tipo de condição/efeito), estenda a engine uma vez e documente em `docs/game-rules.pt-br.md`.
