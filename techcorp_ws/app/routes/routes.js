const express    = require("express");
const path       = require("path");
const autenticar = require("../middleware/autenticar");

function configurarRotas(app, { auth, authCtrl, tarefaCtrl, chamadoCtrl, pedidoCtrl, logCtrl, vendaCtrl }) {
    const router = express.Router();
    const guard  = autenticar(auth);

    router.get("/",    (_, res) => res.sendFile(path.join(__dirname, "../../public/login.html")));
    router.get("/app", (_, res) => res.sendFile(path.join(__dirname, "../../public/app.html")));

    router.post("/api/login",  (req, res) => authCtrl.login(req, res));
    router.post("/api/logout", (req, res) => authCtrl.logout(req, res));

    router.get("/api/tarefas",           guard, (req, res) => tarefaCtrl.obter(req, res));
    router.post("/api/tarefas",          guard, (req, res) => tarefaCtrl.criar(req, res));
    router.put("/api/tarefas/:id/mover", guard, (req, res) => tarefaCtrl.mover(req, res));
    router.delete("/api/tarefas/:id",    guard, (req, res) => tarefaCtrl.deletar(req, res));

    router.get("/api/chamados",     guard, (req, res) => chamadoCtrl.obter(req, res));
    router.post("/api/chamados",    guard, (req, res) => chamadoCtrl.criar(req, res));
    router.put("/api/chamados/:id", guard, (req, res) => chamadoCtrl.atualizar(req, res));

    router.get("/api/pedidos",            guard, (req, res) => pedidoCtrl.obter(req, res));
    router.post("/api/pedidos",           guard, (req, res) => pedidoCtrl.criar(req, res));
    router.put("/api/pedidos/:id/status", guard, (req, res) => pedidoCtrl.atualizarStatus(req, res));

    router.get("/api/logs", guard, (req, res) => logCtrl.obter(req, res));

    router.get("/api/vendas",        guard, (req, res) => vendaCtrl.obter(req, res));
    router.post("/api/vendas",       guard, (req, res) => vendaCtrl.criar(req, res));
    router.delete("/api/vendas/:id", guard, (req, res) => vendaCtrl.remover(req, res));

    router.get("/api/ws/status", (req, res) => {
        const wss = app._wss;
        if (!wss) return res.json({ total: 0, autenticados: 0 });
        let autenticados = 0;
        wss.clients.forEach(c => { if (c._usuario) autenticados++; });
        res.json({ total: wss.clients.size, autenticados });
    });

    return router;
}

module.exports = configurarRotas;
