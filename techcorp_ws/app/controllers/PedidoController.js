class PedidoController {
    constructor(empresa, notificador, log) { this.empresa = empresa; this.notificador = notificador; this.log = log; }

    obter(req, res) { res.json(this.empresa.obterPedidos()); }

    criar(req, res) {
        const { cliente, produto, qtd, valor } = req.body;
        if (!cliente || !produto) return res.status(400).json({ erro: "Cliente e produto obrigatorios" });
        const p = this.empresa.criarPedido(cliente, produto, qtd || 1, valor || 0);
        this.log.add("acao", `Pedido ${p.id}: ${p.produto}`, req.usuario.login);
        this.notificador.notificar(this.empresa.obterTudo());
        res.json(p);
    }

    atualizarStatus(req, res) {
        if (!this.empresa.atualizarPedido(req.params.id, req.body.status))
            return res.status(404).json({ erro: "Nao encontrado" });
        this.log.add("acao", `Pedido ${req.params.id} -> ${req.body.status}`, req.usuario.login);
        this.notificador.notificar(this.empresa.obterTudo());
        res.json({ ok: true });
    }
}

module.exports = PedidoController;
