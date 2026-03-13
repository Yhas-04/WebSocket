const express   = require("express");
const http      = require("http");
const WebSocket = require("ws");

const Auth              = require("./app/models/Auth");
const Log               = require("./app/models/Log");
const Empresa           = require("./app/models/Empresa");
const Notificador       = require("./app/utils/Notificador");
const WebSocketHandler  = require("./app/utils/WebSocketHandler");
const AuthController    = require("./app/controllers/AuthController");
const TarefaController  = require("./app/controllers/TarefaController");
const ChamadoController = require("./app/controllers/ChamadoController");
const PedidoController  = require("./app/controllers/PedidoController");
const VendaController   = require("./app/controllers/VendaController");
const LogController     = require("./app/controllers/LogController");
const configurarRotas   = require("./app/routes/routes");

const app    = express();
const server = http.createServer(app);
const wss    = new WebSocket.Server({ server });
const PORT   = process.env.PORT || 3000;

app._wss = wss;
app.use(express.json());
app.use(express.static("public"));

const auth        = new Auth();
const log         = new Log();
const empresa     = new Empresa("dados.json");
const notificador = new Notificador(wss);

new WebSocketHandler(wss, empresa, auth, log, notificador);

const authCtrl    = new AuthController(auth, log);
const tarefaCtrl  = new TarefaController(empresa, notificador, log);
const chamadoCtrl = new ChamadoController(empresa, notificador, log);
const pedidoCtrl  = new PedidoController(empresa, notificador, log);
const logCtrl     = new LogController(log, notificador);
const vendaCtrl   = new VendaController(empresa, notificador, log);

app.use(configurarRotas(app, {
    auth, authCtrl, tarefaCtrl, chamadoCtrl, pedidoCtrl, logCtrl, vendaCtrl
}));

server.listen(PORT, () => {
    console.log(`\nEmpresa_WebSocket → http://localhost:${PORT}`);
    console.log("Logins: user1 / user2 / user3  |  senha: 123");
    console.log(`Status WS: http://localhost:${PORT}/api/ws/status\n`);
});
