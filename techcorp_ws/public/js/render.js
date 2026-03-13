function renderTarefasPainel(tarefas) {
    const cols = { todo:[], doing:[], done:[] };
    (tarefas||[]).forEach(t => cols[t.coluna]?.push(t));
    const nomes = { todo:"A Fazer", doing:"Em Andamento", done:"Concluido" };
    return Object.entries(cols).map(([col, lista]) => `
        <div style="margin-bottom:10px">
            <div style="font-size:11px;color:#555;text-transform:uppercase;margin-bottom:6px">${nomes[col]} (${lista.length})</div>
            ${lista.length === 0
                ? `<div style="font-size:12px;color:#333">vazio</div>`
                : lista.map(t => `
                    <div style="background:#161616;border:1px solid #2a2a2a;border-radius:3px;padding:6px 9px;margin-bottom:4px;font-size:12px">
                        <span style="color:#ccc">${t.titulo}</span>
                        <span class="badge b-${t.prioridade}" style="margin-left:6px">${t.prioridade}</span>
                        <span style="color:#444;font-size:11px;margin-left:6px">${t.responsavel}</span>
                    </div>`).join("")}
        </div>`).join("");
}

function renderPedidosPainel(pedidos) {
    if (!pedidos?.length) return `<span style="font-size:12px;color:#333">nenhum pedido</span>`;
    return `<table>
        <thead><tr><th>ID</th><th>Cliente</th><th>Produto</th><th>Status</th></tr></thead>
        <tbody>${(pedidos||[]).map(p => `
            <tr>
                <td style="color:#7c9efc">${p.id}</td>
                <td>${p.cliente}</td>
                <td>${p.produto}</td>
                <td><span class="badge b-${p.status}">${p.status}</span></td>
            </tr>`).join("")}
        </tbody>
    </table>`;
}

function setStatus(txt, state) {
    document.getElementById("status-txt").textContent = txt;
    const dot = document.getElementById("dot");
    dot.className = "dot" + (state === "on" ? " on" : state === "warn" ? " warn" : "");
}

function setTimestamp() {
    document.getElementById("ultima-att").textContent = new Date().toLocaleTimeString("pt-BR");
}

function aplicarDados(dados) {
    document.getElementById("d-tarefas").innerHTML = renderTarefasPainel(dados.tarefas);
    document.getElementById("d-pedidos").innerHTML = renderPedidosPainel(dados.pedidos);
    document.getElementById("d-chamados").innerHTML = renderChamadosPainel(dados.chamados);
    setTimestamp();
}

function renderChamadosPainel(chamados) {
    if (!chamados?.length) return `<span style="font-size:12px;color:#333">nenhum chamado</span>`;
    return `<table>
        <thead><tr><th>#</th><th>Titulo</th><th>Prioridade</th><th>Status</th></tr></thead>
        <tbody>${(chamados||[]).map(c => `
            <tr>
                <td style="color:#7c9efc">#${c.id}</td>
                <td>${c.titulo}</td>
                <td><span class="badge b-${c.prioridade}">${c.prioridade}</span></td>
                <td><span class="badge b-${c.status}">${c.status}</span></td>
            </tr>`).join("")}
        </tbody>
    </table>`;
}
