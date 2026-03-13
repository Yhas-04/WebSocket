const fs = require("fs");

class Empresa {
    constructor(filePath = "dados.json") {
        this.filePath  = filePath;
        this.carregar();
        this.tarefaId  = this._maxId("tarefas") + 1;
        this.chamadoId = this._maxId("chamados") + 1;
        this.pedidoSeq = this._maxPedSeq() + 1;
        this.msgId     = this._maxId("mensagens") + 1;
        this.vendaId   = this._maxId("vendas") + 1;
        if (!this.dados.vendas) this.dados.vendas = [];
    }

    carregar() {
        try { this.dados = JSON.parse(fs.readFileSync(this.filePath, "utf-8")); }
        catch { this.dados = { tarefas:[], chamados:[], pedidos:[], mensagens:[], vendas:[] }; }
    }

    salvar() {
        try { fs.writeFileSync(this.filePath, JSON.stringify(this.dados, null, 2)); }
        catch (e) { console.error("Erro ao salvar:", e.message); }
    }

    obterTudo() {
        return {
            tarefas:  this.dados.tarefas,
            chamados: this.dados.chamados,
            pedidos:  this.dados.pedidos,
            vendas:   this.dados.vendas || [],
        };
    }

    obterTarefas() { return this.dados.tarefas || []; }
    criarTarefa(titulo, resp, prio) {
        const t = { id: this.tarefaId++, titulo, responsavel: resp, prioridade: prio, coluna: "todo" };
        this.dados.tarefas.push(t); this.salvar(); return t;
    }
    moverTarefa(id, coluna) {
        const t = this.dados.tarefas.find(x => x.id === id);
        if (!t) return false; t.coluna = coluna; this.salvar(); return true;
    }
    deletarTarefa(id) {
        const i = this.dados.tarefas.findIndex(x => x.id === id);
        if (i === -1) return false; this.dados.tarefas.splice(i, 1); this.salvar(); return true;
    }

    obterChamados() { return this.dados.chamados || []; }
    criarChamado(titulo, descricao, prioridade, solicitante) {
        const c = { id: this.chamadoId++, titulo, descricao, prioridade, solicitante, atendente: null, status: "aberto" };
        this.dados.chamados.push(c); this.salvar(); return c;
    }
    atualizarChamado(id, campos) {
        const c = this.dados.chamados.find(x => x.id === id);
        if (!c) return false; Object.assign(c, campos); this.salvar(); return true;
    }

    obterPedidos() { return this.dados.pedidos || []; }
    criarPedido(cliente, produto, qtd, valor) {
        const id = "PED-" + String(this.pedidoSeq++).padStart(3, "0");
        const p  = { id, cliente, produto, qtd, valor, status: "recebido" };
        this.dados.pedidos.push(p); this.salvar(); return p;
    }
    atualizarPedido(id, status) {
        const p = this.dados.pedidos.find(x => x.id === id);
        if (!p) return false; p.status = status; this.salvar(); return true;
    }

    obterMensagens(sala) {
        return (this.dados.mensagens || []).filter(m => m.sala === sala).slice(-50);
    }
    adicionarMensagem(de, texto, sala) {
        const m = { id: this.msgId++, de, texto, sala, hora: new Date().toISOString() };
        this.dados.mensagens.push(m);
        if (this.dados.mensagens.length > 500) this.dados.mensagens.shift();
        this.salvar(); return m;
    }

    obterVendas() { return this.dados.vendas || []; }
    adicionarVenda(descricao, valor, responsavel) {
        const v = {
            id:          this.vendaId++,
            descricao,
            valor:       Number(valor),
            responsavel,
            hora:        new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
            data:        new Date().toLocaleDateString("pt-BR"),
        };
        this.dados.vendas.push(v); this.salvar(); return v;
    }
    removerVenda(id) {
        const i = this.dados.vendas.findIndex(v => v.id === id);
        if (i === -1) return false;
        this.dados.vendas.splice(i, 1); this.salvar(); return true;
    }

    _maxId(k)    { return (this.dados[k] || []).reduce((m, x) => Math.max(m, x.id || 0), 0); }
    _maxPedSeq() { return (this.dados.pedidos || []).reduce((m, p) => Math.max(m, parseInt((p.id || "").replace("PED-", "")) || 0), 0); }
}

module.exports = Empresa;
