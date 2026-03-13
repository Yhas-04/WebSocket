# TechCorp — Sistema Empresarial

Aplicacao empresarial completa com MVC, autenticacao, logs, chat e 3 estrategias de tempo real.

## Como executar

```bash
npm install
node server.js
# http://localhost:3000
```

## Usuarios

| Login | Senha | Cargo    |
|-------|-------|----------|
| user1 | 123   | Gerente  |
| user2 | 123   | Analista |
| user3 | 123   | Suporte  |

## Paginas

| Rota              | Descricao                          |
|-------------------|------------------------------------|
| `/`               | Login                              |
| `/app`            | App principal (todos os modulos)   |
| `/painel-polling` | Painel somente-leitura — Polling   |
| `/painel-long`    | Painel somente-leitura — Long Poll |
| `/painel-ws`      | Painel somente-leitura — WebSocket |
| `/comparar`       | Comparacao de desempenho           |

## Modulos

- Kanban (tarefas em 3 colunas)
- Chamados TI
- Pedidos
- Chat interno (salas: geral, ti, vendas, diretoria)
- Dashboard de vendas ao vivo
- Logs de conexao e acoes

## Bonus

- Autenticacao com token (login/logout)
- Logs de conexao, auth e acoes
- Multiplos usuarios simultaneos
- Indicador visual de status WS
- Reconexao automatica
- Comparacao de desempenho Polling vs Long Polling

## Estrutura MVC

```
tc/
├── server.js
├── dados.json
├── app/
│   ├── controllers/
│   │   ├── AuthController.js
│   │   ├── TarefaController.js
│   │   ├── ChamadoController.js
│   │   ├── PedidoController.js
│   │   └── LogController.js
│   ├── models/
│   │   ├── Auth.js
│   │   ├── Empresa.js
│   │   └── Log.js
│   ├── middleware/
│   │   └── autenticar.js
│   ├── routes/
│   │   └── routes.js
│   └── utils/
│       ├── Notificador.js
│       └── WebSocketHandler.js
└── public/
    ├── login.html
    ├── app.html
    ├── painel-polling.html
    ├── painel-long.html
    ├── painel-ws.html
    ├── comparar.html
    ├── css/style.css
    └── js/
        ├── app.js
        ├── render.js
        ├── painel-polling.js
        ├── painel-long.js
        ├── painel-ws.js
        └── comparar.js
```
