let productos = [];
let categorias = [];
let comanda = [];

document.addEventListener("DOMContentLoaded", () => {
    cargarDatos();
    cargarCategorias();
    mostrarProductos();
});

function cargarDatos() {
    productos = JSON.parse(localStorage.getItem("productos")) || [];
    categorias = JSON.parse(localStorage.getItem("categorias")) || [];
}

function cargarCategorias() {
    const select = document.getElementById("filtroCategoria");
    if (!select) return;

    select.innerHTML = `<option value="all">Todas</option>`;

    categorias.forEach(c => {
        select.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
    });

    select.addEventListener("change", mostrarProductos);

    document.getElementById("buscarProducto")
        ?.addEventListener("input", mostrarProductos);
}

function mostrarProductos() {
    const cont = document.getElementById("listaProductos");
    const filtro = document.getElementById("filtroCategoria").value;
    const texto = document.getElementById("buscarProducto").value.toLowerCase();

    let lista = productos.filter(p => {
        const catOK = (filtro === "all" || String(p.categoria) === String(filtro));
        const textOK = (p.nombre || "").toLowerCase().includes(texto);
        return catOK && textOK;
    });

    cont.innerHTML = "";

    if (lista.length === 0) {
        cont.innerHTML = `<div class="col-12 text-center text-muted">No hay productos</div>`;
        return;
    }

    lista.forEach(p => {
        const cat = categorias.find(c => String(c.id) === String(p.categoria));
        const sinStock = p.stock <= 0;

        cont.innerHTML += `
        <div class="col-6 col-md-4 col-lg-3">
            <div class="card h-100 shadow-sm ${sinStock ? 'opacity-50' : ''}" 
                onclick="${sinStock ? '' : `agregar(${p.id})`}">

                <span class="badge position-absolute top-0 end-0 m-2"
                    style="background:${cat?.color || '#999'}">
                    ${cat?.nombre || 'General'}
                </span>

                <img src="${p.imagen || '/VistaUsuario/img/noimage.png'}"
                    class="card-img-top"
                    style="height:120px;object-fit:cover;">

                <div class="card-body p-2 text-center">
                    <h6 class="small mb-1">${p.nombre}</h6>
                    <p class="fw-bold text-primary mb-0">S/ ${p.precio.toFixed(2)}</p>
                    <small class="${sinStock ? 'text-danger fw-bold' : 'text-muted'}">
                        ${sinStock ? 'AGOTADO' : 'Stock: ' + p.stock}
                    </small>
                </div>
            </div>
        </div>`;
    });
}

function agregar(id) {
    const prod = productos.find(p => p.id == id);
    const item = comanda.find(i => i.id == id);

    const cantidadActual = item ? item.cantidad : 0;

    if (cantidadActual >= prod.stock) {
        Swal.fire("Stock límite", "No hay más unidades.", "warning");
        return;
    }

    if (item) {
        item.cantidad++;
    } else {
        comanda.push({ ...prod, cantidad: 1 });
    }

    actualizarComanda();
}

function actualizarComanda() {
    const cont = document.getElementById("listaComanda");
    const totalLabel = document.getElementById("totalPedido");
    const count = document.getElementById("itemCount");

    cont.innerHTML = "";
    let total = 0;
    let items = 0;

    comanda.forEach(i => {
        const subtotal = i.precio * i.cantidad;
        total += subtotal;
        items += i.cantidad;

        cont.innerHTML += `
        <tr>
            <td>
                <strong>${i.nombre}</strong><br>
                <small>${i.cantidad} x S/ ${i.precio}</small>
            </td>
            <td class="text-end">
                S/ ${subtotal.toFixed(2)}
                <br>
                <button class="btn btn-sm btn-danger" onclick="eliminar(${i.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>`;
    });

    totalLabel.textContent = "S/ " + total.toFixed(2);
    count.textContent = items + " items";
}

function eliminar(id) {
    comanda = comanda.filter(i => i.id !== id);
    actualizarComanda();
}

function finalizarPedido() {
    const mesa = document.getElementById("mesa").value.trim();
    const tipo = document.getElementById("tipoPedido").value;
    const notas = document.getElementById("notas").value;
    const pago = document.querySelector('input[name="pago"]:checked')?.value;

    if (comanda.length === 0) {
        Swal.fire("Vacío", "Agrega productos", "warning");
        return;
    }

    if (!mesa) {
        Swal.fire("Falta mesa", "Ingresa mesa o cliente", "warning");
        return;
    }

    const total = comanda.reduce((acc, i) => acc + (i.precio * i.cantidad), 0);

    let productosDB = JSON.parse(localStorage.getItem("productos")) || [];

    productosDB = productosDB.map(p => {
        const item = comanda.find(i => i.id === p.id);
        if (item) p.stock -= item.cantidad;
        return p;
    });

    const ventas = JSON.parse(localStorage.getItem("ventas")) || [];

    ventas.push({
        id: Date.now(),
        mesa: mesa,
        tipoServicio: tipo,
        estado: "pendiente", 
        detalles: comanda.map(i => `${i.cantidad}x ${i.nombre}`).join(", "),
        total: total,
        metodo: pago,
        fecha: new Date().toLocaleString(),
        hora: new Date().toLocaleTimeString(),
        notas: notas
    });

    localStorage.setItem("productos", JSON.stringify(productosDB));
    localStorage.setItem("ventas", JSON.stringify(ventas));

    Swal.fire("✅ Pedido enviado a cocina", "", "success")
        .then(() => location.reload());
}