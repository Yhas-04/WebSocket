class TarefaController {
    constructor(empresa, notificador, log) { this.empresa = empresa; this.notificador = notificador; this.log = log; }

    obter(req, res) { res.json(this.empresa.obterTarefas()); }

    criar(req, res) {
        const { titulo, responsavel, prioridade } = req.body;
        if (!titulo) return res.status(400).json({ erro: "Titulo obrigatorio" });
        const t = this.empresa.criarTarefa(titulo, responsavel || req.usuario.login, prioridade || "media");
        this.log.add("acao", `Tarefa criada: "${t.titulo}"`, req.usuario.login);
        this.notificador.notificar(this.empresa.obterTudo());
        res.json(t);
    }

    mover(req, res) {
        const id = parseInt(req.params.id);
        if (!this.empresa.moverTarefa(id, req.body.coluna))
            return res.status(404).json({ erro: "Nao encontrada" });
        this.log.add("acao", `Tarefa #${id} -> ${req.body.coluna}`, req.usuario.login);
        this.notificador.notificar(this.empresa.obterTudo());
        res.json({ ok: true });
    }

    deletar(req, res) {
        const id = parseInt(req.params.id);
        if (!this.empresa.deletarTarefa(id))
            return res.status(404).json({ erro: "Nao encontrada" });
        this.log.add("acao", `Tarefa #${id} deletada`, req.usuario.login);
        this.notificador.notificar(this.empresa.obterTudo());
        res.json({ ok: true });
    }
}

module.exports = TarefaController;
