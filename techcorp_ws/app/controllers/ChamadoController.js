class ChamadoController {
    constructor(empresa, notificador, log) { this.empresa = empresa; this.notificador = notificador; this.log = log; }

    obter(req, res) { res.json(this.empresa.obterChamados()); }

    criar(req, res) {
        const { titulo, descricao, prioridade } = req.body;
        if (!titulo) return res.status(400).json({ erro: "Titulo obrigatorio" });
        const c = this.empresa.criarChamado(titulo, descricao || "", prioridade || "media", req.usuario.login);
        this.log.add("acao", `Chamado aberto: "${c.titulo}"`, req.usuario.login);
        this.notificador.notificar(this.empresa.obterTudo());
        res.json(c);
    }

    atualizar(req, res) {
        const id = parseInt(req.params.id);
        if (!this.empresa.atualizarChamado(id, req.body))
            return res.status(404).json({ erro: "Nao encontrado" });
        this.log.add("acao", `Chamado #${id} atualizado`, req.usuario.login);
        this.notificador.notificar(this.empresa.obterTudo());
        res.json({ ok: true });
    }
}

module.exports = ChamadoController;
