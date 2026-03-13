(function () {
    const DELAY_BASE = 1_000;
    const DELAY_MAX  = 30_000;
    let ws = null, tentativas = 0, pingTimer = null;

    function conectar() {
        const proto = location.protocol === "https:" ? "wss" : "ws";
        ws = new WebSocket(`${proto}://${location.host}`);
        ws.onopen = () => { tentativas = 0; setStatus("conectado", "on"); _iniciarPing(); };
        ws.onmessage = ({ data }) => { try { _processar(JSON.parse(data)); } catch(e) {} };
        ws.onclose   = () => { setStatus("desconectado", "off"); _pararPing(); _reconectar(); };
        ws.onerror   = () => setStatus("erro de conexão", "off");
    }

    function _processar(msg) {
        if (msg.tipo === "init" || msg.tipo === "update") {
            aplicarDados(msg.dados);
            const n = (msg.dados.tarefas?.length||0)+(msg.dados.chamados?.length||0)+(msg.dados.pedidos?.length||0);
            const el = document.getElementById("total-items");
            if (el) el.textContent = n + " registros";
            const att = document.getElementById("ultima-att");
            if (att) att.textContent = "atualizado às " + new Date().toLocaleTimeString("pt-BR");
        }
        if (msg.tipo === "online") {
            const el = document.getElementById("online-count");
            if (el) el.textContent = msg.dados.autenticados + " online";
        }
    }

    function _reconectar() {
        const delay = Math.min(DELAY_BASE * Math.pow(2, tentativas), DELAY_MAX);
        tentativas++;
        setStatus(`reconectando em ${(delay/1000).toFixed(0)}s... (tentativa ${tentativas})`, "off");
        setTimeout(conectar, delay);
    }

    function _iniciarPing() {
        _pararPing();
        pingTimer = setInterval(() => {
            if (ws && ws.readyState === WebSocket.OPEN)
                ws.send(JSON.stringify({ acao: "ping" }));
        }, 25_000);
    }

    function _pararPing() { if (pingTimer) { clearInterval(pingTimer); pingTimer = null; } }

    conectar();
})();
