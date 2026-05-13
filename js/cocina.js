document.addEventListener("DOMContentLoaded", () => {
    renderCocina();
    setInterval(renderCocina, 2000);
});

function getPedidos() {
    let pedidos = JSON.parse(localStorage.getItem("ventas")) || [];

    pedidos = pedidos.map(normalizar);

    pedidos = pedidos.map(p => {
        if (!p.estado) p.estado = "pendiente";
        return p;
    });

    pedidos.sort((a, b) => a.id - b.id);

    return pedidos;
}

function normalizar(p) {
    return {
        id: p.id,
        mesa: extraerMesa(p),
        tipo: p.tipoServicio || "mesa",
        estado: p.estado || "pendiente",
        detalles: p.detalles || "Sin detalle",
        total: p.total || 0,
        metodo: p.metodo || "No definido",
        hora: p.hora || p.fecha || "Sin hora"
    };
}

function formatearMesa(valor) {
    if (!valor) return "Mesa sin asignar";

    if (typeof valor === "string" && valor.toLowerCase().includes("mesa")) {
        return valor;
    }

    const num = String(valor).match(/\d+/);

    if (num) return "Mesa " + num[0];

    return "Mesa " + valor;
}



function renderCocina() {
    const pedidos = getPedidos();

    pintar("colPendientes", pedidos.filter(p => p.estado === "pendiente"));
    pintar("colPreparacion", pedidos.filter(p => p.estado === "preparando"));
    pintar("colListos", pedidos.filter(p => p.estado === "listo"));
}

function pintar(id, lista) {
    const cont = document.getElementById(id);
    cont.innerHTML = "";

    if (lista.length === 0) {
        cont.innerHTML = `<p style="text-align:center;color:#9ca3af">Sin pedidos</p>`;
        return;
    }

    lista.forEach(p => {
        cont.innerHTML += `
        <div class="card big-card">
            <div class="top">
                <strong>🪑 ${p.mesa}</strong>
                <span>${p.hora}</span>
            </div>

            <div class="body">
                🍽️ ${p.detalles}
            </div>

            <div class="bottom">
                <span class="total">S/ ${Number(p.total).toFixed(2)}</span>
                ${botones(p)}
            </div>
        </div>`;
    });
}


function botones(p) {

    if (p.estado === "pendiente") {
        return `<button class="btn-prep" onclick="cambiar(${p.id}, 'preparando')">Preparación</button>`;
    }

    if (p.estado === "preparando") {
        return `
        <button class="btn-ok" onclick="cambiar(${p.id}, 'listo')">Listo</button>
        <button class="btn-cancel" onclick="cambiar(${p.id}, 'pendiente')">Cancelar</button>`;
    }

    if (p.estado === "listo") {
        return `<button class="btn-cancel" onclick="cambiar(${p.id}, 'preparando')">Volver</button>`;
    }

    return "";
}

function cambiar(id, estado) {
    let pedidos = JSON.parse(localStorage.getItem("ventas")) || [];

    pedidos = pedidos.map(p => {
        if (p.id === id) p.estado = estado;
        return p;
    });

    localStorage.setItem("ventas", JSON.stringify(pedidos));
    renderCocina();
}

function pintar(id, lista) {
    const cont = document.getElementById(id);
    cont.innerHTML = "";

    if (lista.length === 0) {
        cont.innerHTML = `<p style="text-align:center;color:#9ca3af">Sin pedidos</p>`;
        return;
    }

    lista.forEach(p => {
        cont.innerHTML += `
        <div class="card big-card">

            <!-- HEADER -->
            <div class="top">
                <strong>🪑 Mesa: ${p.mesa}</strong>
                <span>⏰ ${p.hora}</span>
            </div>

            <!-- INFO -->
            <div class="body">
                🍽️ <b>Pedido:</b> ${p.detalles} <br>
                📦 <b>Tipo:</b> ${p.tipo} <br>
                💳 <b>Método:</b> ${p.metodo} <br>
                💰 <b>Total:</b> S/ ${Number(p.total).toFixed(2)}
            </div>

            <!-- BOTONES -->
            <div class="bottom">

                <div>
                    ${botones(p)}
                </div>

                <button onclick="imprimir(${p.id})" class="btn-print">
                    🧾 Imprimir
                </button>

            </div>
        </div>`;
    });
}

function imprimir(id) {
    const pedidos = getPedidos();
    const p = pedidos.find(x => x.id === id);

    if (!p) return;

    const ventana = window.open("", "", "width=400,height=600");

    ventana.document.write(`
        <h2>🍽️ Pedido Cocina</h2>
        <hr>
        <p><b>Mesa:</b> ${p.mesa}</p>
        <p><b>Tipo:</b> ${p.tipo}</p>
        <p><b>Detalle:</b> ${p.detalles}</p>
        <p><b>Método:</b> ${p.metodo}</p>
        <p><b>Total:</b> S/ ${p.total}</p>
        <p><b>Hora:</b> ${p.hora}</p>
        <hr>
        <script>
            window.print();
        </script>
    `);

    ventana.document.close();
}
function salir() {
    window.location.href = "/VistaUsuario/index.html"; 
}
function extraerMesa(p) {

    if (p.mesa) return "Mesa " + limpiarNumero(p.mesa);

    if (p.cliente && p.cliente.toLowerCase().includes("mesa")) {
        return p.cliente;
    }

    const match = String(p.cliente || "").match(/\d+/);

    if (match) return "Mesa " + match[0];

    if (p.tipoServicio === "Delivery") return "Delivery";
    if (p.tipoServicio === "Para Llevar") return "Mostrador";

    return "Mesa sin asignar";
}
function limpiarNumero(valor) {
    const num = String(valor).match(/\d+/);
    return num ? num[0] : valor;
}