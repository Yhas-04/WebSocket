const WebSocket = require("ws");

class Notificador {
    constructor(wss) {
        this.wss     = wss;
        this.handler = null;
    }

    setHandler(handler) {
        this.handler = handler;
    }

    notificar(dados) {
        const payload = { tipo: "update", dados };
        if (this.handler) {
            this.handler.broadcast(payload);
        } else {
            this.wss.clients.forEach(c => {
                if (c.readyState === WebSocket.OPEN)
                    c.send(JSON.stringify(payload));
            });
        }
    }

    totalOnline() {
        let autenticados = 0;
        this.wss.clients.forEach(c => { if (c._usuario) autenticados++; });
        return { total: this.wss.clients.size, autenticados };
    }
}

module.exports = Notificador;
