function autenticar(auth) {
    return (req, res, next) => {
        const token = req.headers["authorization"] || req.query.token;
        const usuario = auth.validar(token);
        if (!usuario) return res.status(401).json({ erro: "Nao autenticado" });
        req.usuario = usuario;
        next();
    };
}

module.exports = autenticar;
