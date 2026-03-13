const TOKEN   = localStorage.getItem("token");
const USUARIO = JSON.parse(localStorage.getItem("usuario") || "null");
if (!TOKEN || !USUARIO) location.href = "/";

let ws   = null;
let dados = { tarefas:[], chamados:[], pedidos:[], vendas:[] };
let logs  = [];

document.getElementById("sf-nome").textContent  = USUARIO.nome;
document.getElementById("sf-cargo").textContent = USUARIO.cargo;

const ABAS = ["kanban","chamados","pedidos","chat","vendas","logs"];
function aba(nome) {
    ABAS.forEach(a => {
        document.getElementById("aba-" + a).style.display = a === nome ? "" : "none";
        document.getElementById("nav-" + a).classList.toggle("active", a === nome);
    });
    const titulos = { kanban:"Kanban", chamados:"Chamados TI", pedidos:"Pedidos", chat:"Chat", vendas:"Vendas", logs:"Logs" };
    document.getElementById("topbar-titulo").textContent = titulos[nome];
    if (nome === "logs") renderLogs();
}

function conectar() {
    const proto = location.protocol === "https:" ? "wss" : "ws";
    ws = new WebSocket(proto + "://" + location.host);

    ws.onopen = function() {
        setDot(true);
        ws.send(JSON.stringify({ acao: "auth", dados: { token: TOKEN } }));
    };

    ws.onmessage = function(event) {
        var msg = JSON.parse(event.data);

        if (msg.tipo === "authFail") {
            localStorage.clear();
            location.href = "/";
            return;
        }

        if (msg.tipo === "authOk") {
            dados = msg.dados.empresa;
            logs  = msg.dados.logs || [];
            renderTudo();
            document.getElementById("sf-online").innerHTML =
                '<span class="online-badge">' + msg.dados.online.autenticados + ' online</span>';
            return;
        }

        if (msg.tipo === "update") {
            dados = msg.dados;
            renderTudo();
            return;
        }

        if (msg.tipo === "chat:historico") {
            var box = document.getElementById("chat-msgs");
            box.innerHTML = "";
            msg.dados.forEach(function(m) { adicionarMsgChat(m); });
            return;
        }

        if (msg.tipo === "chat") {
            adicionarMsgChat(msg.dados);
            return;
        }

        if (msg.tipo === "online") {
            document.getElementById("sf-online").innerHTML =
                '<span class="online-badge">' + msg.dados.autenticados + ' online</span>';
            return;
        }
    };

    ws.onclose = function() {
        setDot(false);
        setTimeout(conectar, 2500);
    };

    ws.onerror = function() {
        setDot(false);
    };
}

function adicionarMsgChat(m) {
    var box = document.getElementById("chat-msgs");
    if (!box) return;
    var div = document.createElement("div");
    div.style.padding    = "6px 10px";
    div.style.borderBottom = "1px solid #1e1e1e";
    div.style.fontSize   = "13px";
    var hora = "";
    if (m.hora) {
        var d = new Date(m.hora);
        hora = d.getHours().toString().padStart(2,"0") + ":" + d.getMinutes().toString().padStart(2,"0");
    }
    var cor = m.de === USUARIO.login ? "#7c9efc" : "#aaa";
    div.innerHTML = '<span style="color:' + cor + ';font-weight:bold">' + m.de + '</span>'
                  + '<span style="color:#444;font-size:11px;margin:0 6px">' + hora + '</span>'
                  + '<span>' + m.texto + '</span>';
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
}

function enviarMsg() {
    var input = document.getElementById("chat-txt");
    var txt = input.value.trim();
    if (!txt) return;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
        alert("WebSocket desconectado. Aguarde reconexão.");
        return;
    }
    ws.send(JSON.stringify({ acao: "chat:msg", dados: { texto: txt } }));
    input.value = "";
}

function setDot(on) {
    document.getElementById("ws-dot").className = "dot" + (on ? " on" : "");
    document.getElementById("ws-txt").textContent = on ? "conectado" : "reconectando...";
}

function renderTudo() {
    renderKanban(dados.tarefas || []);
    renderChamados(dados.chamados || []);
    renderPedidos(dados.pedidos || []);
    renderVendas(dados.vendas || []);
}

const PROX = { todo:"doing", doing:"done" };
const PREV = { doing:"todo", done:"doing" };
function renderKanban(tarefas) {
    var cols = { todo:[], doing:[], done:[] };
    tarefas.forEach(function(t) { if (cols[t.coluna]) cols[t.coluna].push(t); });
    ["todo","doing","done"].forEach(function(col) {
        document.getElementById("cnt-" + col).textContent = cols[col].length;
        document.getElementById("col-" + col).innerHTML = cols[col].map(function(t) {
            return '<div class="task-card">'
                + '<div class="task-title">' + t.titulo + '</div>'
                + '<div class="task-meta">' + t.responsavel + ' &nbsp;<span class="badge b-' + t.prioridade + '">' + t.prioridade + '</span></div>'
                + '<div class="task-btns">'
                + (PROX[t.coluna] ? '<button class="btn btn-sm" onclick="moverTarefa(' + t.id + ',\'' + PROX[t.coluna] + '\')">avancar</button>' : "")
                + (PREV[t.coluna] ? '<button class="btn btn-sm" onclick="moverTarefa(' + t.id + ',\'' + PREV[t.coluna] + '\')">voltar</button>' : "")
                + '<button class="btn btn-sm btn-danger" onclick="deletarTarefa(' + t.id + ')">remover</button>'
                + '</div></div>';
        }).join("");
    });
}

function renderChamados(chamados) {
    document.getElementById("tbody-chamados").innerHTML = chamados.map(function(c) {
        return '<tr>'
            + '<td style="color:#7c9efc">#' + c.id + '</td>'
            + '<td>' + c.titulo + '</td>'
            + '<td><span class="badge b-' + c.prioridade + '">' + c.prioridade + '</span></td>'
            + '<td><span class="badge b-' + c.status + '">' + c.status + '</span></td>'
            + '<td>' + c.solicitante + '</td>'
            + '<td style="display:flex;gap:4px">'
            + (c.status === "aberto" ? '<button class="btn btn-sm btn-success" onclick="atualizarChamado(' + c.id + ',{status:\'em_atendimento\',atendente:\'' + USUARIO.login + '\'})">assumir</button>' : "")
            + (c.status === "em_atendimento" ? '<button class="btn btn-sm btn-primary" onclick="atualizarChamado(' + c.id + ',{status:\'resolvido\'})">resolver</button>' : "")
            + '</td></tr>';
    }).join("");
}

const PROX_PED = { recebido:"processando", processando:"enviado", enviado:"entregue" };
function renderPedidos(pedidos) {
    document.getElementById("tbody-pedidos").innerHTML = pedidos.map(function(p) {
        return '<tr>'
            + '<td style="color:#7c9efc">' + p.id + '</td>'
            + '<td>' + p.cliente + '</td>'
            + '<td>' + p.produto + '</td>'
            + '<td>' + p.qtd + '</td>'
            + '<td>R$ ' + p.valor + '</td>'
            + '<td><span class="badge b-' + p.status + '">' + p.status + '</span></td>'
            + '<td style="display:flex;gap:4px">'
            + (PROX_PED[p.status] ? '<button class="btn btn-sm" onclick="atualizarPedido(\'' + p.id + '\',\'' + PROX_PED[p.status] + '\')">'+PROX_PED[p.status]+'</button>' : "")
            + (p.status !== "cancelado" && p.status !== "entregue" ? '<button class="btn btn-sm btn-danger" onclick="atualizarPedido(\'' + p.id + '\',\'cancelado\')">cancelar</button>' : "")
            + '</td></tr>';
    }).join("");
}

function renderVendas(vendas) {
    var total = vendas.reduce(function(s, v) { return s + Number(v.valor); }, 0);
    var totEl = document.getElementById("vendas-total");
    if (totEl) totEl.textContent = vendas.length + " venda(s)  —  Total: R$ " + total.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
    var tbody = document.getElementById("tbody-vendas");
    if (!tbody) return;
    tbody.innerHTML = vendas.slice().reverse().map(function(v) {
        return '<tr>'
            + '<td style="color:#7c9efc">' + v.id + '</td>'
            + '<td>' + v.descricao + '</td>'
            + '<td style="color:#27ae60">R$ ' + Number(v.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) + '</td>'
            + '<td>' + v.responsavel + '</td>'
            + '<td>' + v.data + '</td>'
            + '<td>' + v.hora + '</td>'
            + '<td><button class="btn btn-sm btn-danger" onclick="removerVenda(' + v.id + ')">remover</button></td>'
            + '</tr>';
    }).join("");
}

function renderLogs() {
    fetch("/api/logs", { headers: { authorization: TOKEN } })
        .then(function(r) { return r.json(); })
        .then(function(list) {
            document.getElementById("log-list").innerHTML = list.map(function(l) {
                return '<div class="log-entry">'
                    + '<span class="log-hora">' + l.hora + '</span>'
                    + '<span class="log-tipo ' + l.tipo + '">' + l.tipo + '</span>'
                    + '<span class="log-msg">' + l.msg + '</span>'
                    + '<span class="log-user">' + l.usuario + '</span>'
                    + '</div>';
            }).join("");
        });
}

const H = { "Content-Type": "application/json", authorization: TOKEN };

async function criarTarefa() {
    var titulo = document.getElementById("t-titulo").value.trim();
    if (!titulo) return;
    await fetch("/api/tarefas", { method:"POST", headers:H,
        body: JSON.stringify({ titulo, responsavel: document.getElementById("t-resp").value || USUARIO.login,
            prioridade: document.getElementById("t-prio").value }) });
    document.getElementById("t-titulo").value = "";
    document.getElementById("t-resp").value   = "";
}

async function moverTarefa(id, coluna) {
    await fetch("/api/tarefas/" + id + "/mover", { method:"PUT", headers:H, body: JSON.stringify({ coluna }) });
}

async function deletarTarefa(id) {
    await fetch("/api/tarefas/" + id, { method:"DELETE", headers:H });
}

async function criarChamado() {
    var titulo = document.getElementById("c-titulo").value.trim();
    if (!titulo) return;
    await fetch("/api/chamados", { method:"POST", headers:H,
        body: JSON.stringify({ titulo, descricao: document.getElementById("c-desc").value,
            prioridade: document.getElementById("c-prio").value }) });
    document.getElementById("c-titulo").value = "";
    document.getElementById("c-desc").value   = "";
}

async function atualizarChamado(id, campos) {
    await fetch("/api/chamados/" + id, { method:"PUT", headers:H, body: JSON.stringify(campos) });
}

async function criarPedido() {
    var cliente = document.getElementById("p-cliente").value.trim();
    var produto = document.getElementById("p-produto").value.trim();
    if (!cliente || !produto) return;
    await fetch("/api/pedidos", { method:"POST", headers:H,
        body: JSON.stringify({ cliente, produto,
            qtd:   parseInt(document.getElementById("p-qtd").value) || 1,
            valor: parseFloat(document.getElementById("p-valor").value) || 0 }) });
    ["p-cliente","p-produto","p-valor"].forEach(function(id) { document.getElementById(id).value = ""; });
    document.getElementById("p-qtd").value = "1";
}

async function atualizarPedido(id, status) {
    await fetch("/api/pedidos/" + id + "/status", { method:"PUT", headers:H, body: JSON.stringify({ status }) });
}

async function adicionarVenda() {
    var descricao = document.getElementById("v-desc").value.trim();
    var valor     = parseFloat(document.getElementById("v-valor").value);
    if (!descricao || isNaN(valor) || valor <= 0) return;
    await fetch("/api/vendas", { method:"POST", headers:H, body: JSON.stringify({ descricao, valor }) });
    document.getElementById("v-desc").value  = "";
    document.getElementById("v-valor").value = "";
}

async function removerVenda(id) {
    await fetch("/api/vendas/" + id, { method:"DELETE", headers:H });
}

async function sair() {
    await fetch("/api/logout", { method:"POST", headers:H });
    localStorage.clear();
    location.href = "/";
}

conectar();
