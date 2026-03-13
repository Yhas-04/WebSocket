class AuthController {
    constructor(auth, log) { this.auth = auth; this.log = log; }

    login(req, res) {
        const { login, senha } = req.body;
        const token = this.auth.login(login, senha);
        if (!token) {
            this.log.add("auth", `Login falhou: ${login}`);
            return res.status(401).json({ erro: "Usuario ou senha invalidos" });
        }
        const usuario = this.auth.validar(token);
        this.log.add("auth", `Login: ${usuario.nome}`, login);
        res.json({ token, usuario });
    }

    logout(req, res) {
        const token = req.headers["authorization"];
        const u = this.auth.validar(token);
        if (u) { this.log.add("auth", `Logout: ${u.nome}`, u.login); this.auth.logout(token); }
        res.json({ ok: true });
    }
}

module.exports = AuthController;
