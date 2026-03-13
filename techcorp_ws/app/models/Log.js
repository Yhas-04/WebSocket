class Log {
    constructor() { this.registros = []; }

    add(tipo, msg, usuario) {
        const entry = {
            hora:    new Date().toLocaleTimeString("pt-BR"),
            tipo,
            msg,
            usuario: usuario || "sistema",
        };
        this.registros.unshift(entry);
        if (this.registros.length > 100) this.registros.pop();
        console.log(`[${tipo.toUpperCase()}] ${msg}${usuario ? " @" + usuario : ""}`);
        return entry;
    }

    obter(n = 50) { return this.registros.slice(0, n); }
}

module.exports = Log;
