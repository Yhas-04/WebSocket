# TechCorp — Sistema Empresarial com WebSocket

## Como rodar

npm install
node server.js

Abre o navegador em http://localhost:3000

Usuários: user1, user2, user3 — senha: 123

---

## O que o sistema faz

Simula o sistema interno de uma empresa com:
- Kanban de tarefas
- Chamados de TI
- Pedidos
- Chat interno
- Dashboard de vendas ao vivo

---

## Estratégia escolhida: WebSocket

Escolhi WebSocket porque o sistema precisa atualizar todos os usuários ao mesmo tempo, em tempo real.
Quando alguém move uma tarefa ou manda uma mensagem no chat, todo mundo vê na hora.

Com polling normal o cliente ficaria perguntando ao servidor toda hora mesmo sem novidade, o que
desperdiça rede. Com WebSocket o servidor avisa os clientes quando tem algo novo.

---

## Diferença entre as três estratégias

- HTTP Polling: cliente consulta o servidor a cada X segundos com setInterval(). Fácil de fazer
  mas gasta rede à toa.

- Long Polling: servidor segura a requisição aberta até ter novidade, aí responde e o cliente
  reconecta. Melhor que o polling mas mais chato de implementar.

- WebSocket: conexão persistente dos dois lados. Servidor manda dado quando quiser, cliente também.
  Ideal para tempo real de verdade.

---

## Vantagens do WebSocket

- Atualização instantânea para todos os clientes conectados
- Menos requisições, menos gasto de rede
- Broadcast simples: wss.clients.forEach para mandar para todo mundo

## Desvantagens

- Se a conexão cair, precisa reconectar manualmente (o projeto faz isso automático)
- Mais difícil de escalar horizontalmente do que uma API REST simples

---

## Quando NÃO usaria WebSocket

- Quando os dados não precisam de tempo real (ex: relatório gerado uma vez por dia)
- Em APIs simples onde uma chamada REST já resolve
- Em redes que bloqueiam conexões longas

---

## Extras implementados (bônus)

- Autenticação com token
- Logs de conexão e ações
- Múltiplos usuários simultâneos
- Indicador visual de status da conexão (bolinha verde/vermelha)
- Reconexão automática
