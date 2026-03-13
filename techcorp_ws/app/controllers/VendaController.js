class VendaController {
    constructor(empresa, notificador, log) {
        this.empresa     = empresa;
        this.notificador = notificador;
        this.log         = log;
    }

    obter(req, res) {
        res.json(this.empresa.obterVendas());
    }

    criar(req, res) {
        const { descricao, valor } = req.body;
        if (!descricao || valor === undefined)
            return res.status(400).json({ erro: "Descricao e valor obrigatorios" });
        const v = this.empresa.adicionarVenda(descricao, valor, req.usuario.login);
        this.log.add("acao", `Venda adicionada: ${v.descricao} R$ ${v.valor}`, req.usuario.login);
        this.notificador.notificar(this.empresa.obterTudo());
        res.json(v);
    }

    remover(req, res) {
        const id = parseInt(req.params.id);
        if (!this.empresa.removerVenda(id))
            return res.status(404).json({ erro: "Venda nao encontrada" });
        this.log.add("acao", `Venda ${id} removida`, req.usuario.login);
        this.notificador.notificar(this.empresa.obterTudo());
        res.json({ ok: true });
    }
}

module.exports = VendaController;
