const crypto = require("crypto");

class Auth {
    constructor() {
        this.usuarios = {
            user1: { senha: "123", nome: "Usuario 1", cargo: "Gerente" },
            user2: { senha: "123", nome: "Usuario 2", cargo: "Analista" },
            user3: { senha: "123", nome: "Usuario 3", cargo: "Suporte" },
        };
        this.sessoes = {};
    }

    login(login, senha) {
        const u = this.usuarios[login];
        if (!u || u.senha !== senha) return null;
        const token = crypto.randomBytes(16).toString("hex");
        this.sessoes[token] = { login, nome: u.nome, cargo: u.cargo };
        return token;
    }

    logout(token) { delete this.sessoes[token]; }

    validar(token) {
        if (this.sessoes[token]) return this.sessoes[token];
        return null;
    }

    listarUsuarios() {
        return Object.entries(this.usuarios).map(([login, u]) => ({
            login, nome: u.nome, cargo: u.cargo
        }));
    }
}

module.exports = Auth;
