const WebSocket = require("ws");

class WebSocketHandler {
    constructor(wss, empresa, auth, log, notificador) {
        this.wss         = wss;
        this.empresa     = empresa;
        this.auth        = auth;
        this.log         = log;
        this.notificador = notificador;
        this.notificador.setHandler(this);
        this._iniciarHeartbeat();
        this.wss.on("connection", (ws, req) => this._conectar(ws, req));
        console.log("[WS] pronto");
    }

    _iniciarHeartbeat() {
        setInterval(() => {
            this.wss.clients.forEach(ws => {
                if (!ws._vivo) return ws.terminate();
                ws._vivo = false;
                ws.ping();
            });
        }, 30000);
    }

    _conectar(ws, req) {
        ws._vivo    = true;
        ws._usuario = null;
        ws.on("pong",    ()    => { ws._vivo = true; });
        ws.on("error",   err  => console.error("[WS] erro:", err.message));
        ws.on("close",   ()   => {
            console.log("[WS] desconectou:", ws._usuario?.login || "anonimo");
            this.broadcast({ tipo: "online", dados: this._online() });
        });
        ws.on("message", raw => {
            let p;
            try { p = JSON.parse(raw); } catch { return; }
            console.log("[WS] recebeu acao:", p.acao, "de:", ws._usuario?.login || "anonimo");
            this._processar(ws, p.acao, p.dados || {});
        });
        this._send(ws, { tipo: "init", dados: this.empresa.obterTudo() });
        console.log("[WS] nova conexao, total:", this.wss.clients.size);
    }

    _processar(ws, acao, dados) {
        if (acao === "auth") {
            const u = this.auth.validar(dados.token);
            if (!u) {
                console.log("[WS] auth falhou");
                return this._send(ws, { tipo: "authFail" });
            }
            ws._usuario = u;
            console.log("[WS] auth ok:", u.login);
            this._send(ws, {
                tipo: "authOk",
                dados: {
                    usuario: u,
                    empresa: this.empresa.obterTudo(),
                    logs:    this.log.obter(30),
                    online:  this._online(),
                }
            });
            this.broadcast({ tipo: "online", dados: this._online() });
            const hist = this.empresa.obterMensagens("geral");
            this._send(ws, { tipo: "chat:historico", dados: hist });
            return;
        }

        if (!ws._usuario) {
            return this._send(ws, { tipo: "erro", dados: "nao autenticado" });
        }

        if (acao === "chat:msg") {
            const texto = (dados.texto || "").trim();
            if (!texto) return;
            const msg = this.empresa.adicionarMensagem(ws._usuario.login, texto, "geral");
            console.log("[WS] chat msg:", ws._usuario.login, "->", texto);
            const payload = { tipo: "chat", dados: msg };
            let n = 0;
            this.wss.clients.forEach(c => {
                if (c.readyState === WebSocket.OPEN && c._usuario) {
                    this._send(c, payload);
                    n++;
                }
            });
            console.log("[WS] entregue para", n, "clientes");
            return;
        }
    }

    _send(ws, payload) {
        if (ws.readyState === WebSocket.OPEN)
            ws.send(JSON.stringify(payload));
    }

    broadcast(payload) {
        this.wss.clients.forEach(ws => {
            if (ws.readyState === WebSocket.OPEN)
                ws.send(JSON.stringify(payload));
        });
    }

    _online() {
        let auth = 0;
        this.wss.clients.forEach(c => { if (c._usuario) auth++; });
        return { total: this.wss.clients.size, autenticados: auth };
    }
}

module.exports = WebSocketHandler;
