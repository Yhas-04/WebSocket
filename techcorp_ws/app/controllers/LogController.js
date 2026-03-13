class LogController {
    constructor(log, notificador) { this.log = log; this.notificador = notificador; }
    obter(req, res) { res.json(this.log.obter()); }
}
module.exports = LogController;
