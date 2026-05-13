let productos = [];
let categorias = [];
let carrito = [];
let productoActual = null;

document.addEventListener("DOMContentLoaded", () => {
    cargarDatos();
    cargarCategorias();
    mostrarProductos();
    actualizarCarritoUI();
});

// Carga datos desde LocalStorage
function cargarDatos() {
    productos = JSON.parse(localStorage.getItem("productos")) || [];
    categorias = JSON.parse(localStorage.getItem("categorias")) || [];
}

function cargarCategorias() {
    const cont = document.getElementById("categoryFilters");
    if (!cont) return;

    cont.innerHTML = `<button class="btn btn-sm active" data-cat="all">🍽️ Todos</button>`;

    categorias.forEach(c => {
        cont.innerHTML += `
            <button class="btn btn-sm" data-cat="${c.id}" style="background:${c.color}22; border: 1px solid ${c.color}">
                ${c.nombre}
            </button>`;
    });

    document.querySelectorAll("#categoryFilters .btn").forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll("#categoryFilters .btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            mostrarProductos(btn.dataset.cat);
        };
    });
}

function mostrarProductos(filtro = "all") {
    const grid = document.getElementById("productsGrid");
    const empty = document.getElementById("emptyProducts");

    let lista = filtro === "all" ? productos : productos.filter(p => p.categoria == filtro);

    if (lista.length === 0) {
        grid.innerHTML = "";
        empty.classList.remove("d-none");
        return;
    }

    empty.classList.add("d-none");
    grid.innerHTML = "";

    lista.forEach(p => {
        let categoria = categorias.find(c => c.id == p.categoria);
        const sinStock = p.stock <= 0;

        grid.innerHTML += `
            <div class="product-card ${sinStock ? 'opacity-75' : ''}" onclick="${sinStock ? '' : `abrirModal(${p.id})`}">
                <button class="add-cart-btn" onclick="agregarDesdeCard(event, ${p.id})" ${sinStock ? 'disabled' : ''}>
                    <i class="bi ${sinStock ? 'bi-slash-circle' : 'bi-cart-plus'}"></i>
                </button>

                <img src="${p.imagen || '/VistaUsuario/img/noimage.png'}" alt="${p.nombre}">
                
                <div class="card-body">
                    <h6>${p.nombre}</h6>
                    <span class="badge mb-2" style="background:${categoria?.color || "#999"}">
                        ${categoria?.nombre || "General"}
                    </span>
                    <p class="price">S/ ${p.precio.toFixed(2)}</p>
                    <p class="stock-text ${sinStock ? 'text-danger fw-bold' : 'text-muted'}">
                        ${sinStock ? 'AGOTADO' : `Stock: ${p.stock}`}
                    </p>
                </div>
            </div>`;
    });
}

function abrirModal(id) {
    productoActual = productos.find(x => x.id == id);
    if (!productoActual) return;

    document.getElementById("modalImg").src = productoActual.imagen || '/VistaUsuario/img/noimage.png';
    document.getElementById("modalNombre").textContent = productoActual.nombre;

    let cat = categorias.find(c => c.id == productoActual.categoria);
    document.getElementById("modalCategoria").textContent = cat?.nombre || "General";

    document.getElementById("modalDescripcion").textContent = productoActual.descripcion || "Sin descripción disponible.";
    document.getElementById("modalPrecio").textContent = "S/ " + productoActual.precio.toFixed(2);

    const modal = new bootstrap.Modal(document.getElementById("modalProducto"));
    modal.show();
}

function agregarAlCarrito() {
    if (validarStock(productoActual)) {
        insertarAlCarrito(productoActual);
        bootstrap.Modal.getInstance(document.getElementById("modalProducto")).hide();
    }
}

function agregarDesdeCard(e, id) {
    e.stopPropagation();
    const prod = productos.find(p => p.id == id);
    if (validarStock(prod)) {
        insertarAlCarrito(prod);
    }
}

function validarStock(prod) {
    const itemEnCarrito = carrito.find(item => item.id === prod.id);
    const cantidadActual = itemEnCarrito ? itemEnCarrito.cantidad : 0;

    if (prod.stock <= 0) {
        Swal.fire("Agotado", "Este producto no tiene stock disponible.", "error");
        return false;
    }
    if (cantidadActual >= prod.stock) {
        Swal.fire("Límite alcanzado", "No puedes agregar más de lo que hay en stock.", "warning");
        return false;
    }
    return true;
}

function insertarAlCarrito(prod) {
    const itemEnCarrito = carrito.find(item => item.id === prod.id);

    if (itemEnCarrito) {
        itemEnCarrito.cantidad++;
    } else {
        carrito.push({ ...prod, cantidad: 1 });
    }

    actualizarCarritoUI();
    
    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
    });
    Toast.fire({
        icon: 'success',
        title: `${prod.nombre} agregado`
    });
}

function actualizarCarritoUI() {
    const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    document.getElementById("cartItems").textContent = totalItems;
}

async function finalizarPedido() {
    if (carrito.length === 0) {
        Swal.fire("Carrito vacío", "Agrega algunos productos para continuar.", "info");
        return;
    }

    const totalCompra = carrito.reduce((acc, p) => acc + (p.precio * p.cantidad), 0);

    let detalleHtml = `
        <div class="text-start">
            ${carrito.map(p => `
                <div class="d-flex justify-content-between border-bottom py-1">
                    <span>${p.cantidad}x ${p.nombre}</span>
                    <span>S/ ${(p.precio * p.cantidad).toFixed(2)}</span>
                </div>
            `).join("")}
            <div class="d-flex justify-content-between fw-bold mt-2 fs-5 text-primary">
                <span>TOTAL</span>
                <span>S/ ${totalCompra.toFixed(2)}</span>
            </div>
        </div>
    `;

    const { value: nombreCliente } = await Swal.fire({
        title: "🛒 Confirmar Pedido",
        html: detalleHtml,
        input: 'text',
        inputLabel: 'Ingresa tu nombre para el pedido',
        inputPlaceholder: 'Ej: Juan Pérez',
        showCancelButton: true,
        confirmButtonText: 'Confirmar Compra 🍗',
        cancelButtonText: 'Seguir comprando',
        inputValidator: (value) => {
            if (!value) return '¡El nombre es obligatorio para el registro!';
        }
    });

    if (nombreCliente) {
        procesarVenta(nombreCliente, totalCompra);
    }
}

function procesarVenta(nombreCliente, total) {
    let productosDB = JSON.parse(localStorage.getItem("productos")) || [];

    productosDB = productosDB.map(p => {
        const comprado = carrito.find(item => item.id === p.id);
        if (comprado) {
            p.stock -= comprado.cantidad;
        }
        return p;
    });

    productos = productosDB;

   const nuevaVenta = {
    id: Date.now(),
    cliente: nombreCliente,
    fecha: new Date().toLocaleString(),
    detalles: carrito.map(p => `${p.cantidad}x ${p.nombre}`).join(", "),
    total: total,
    estado: "nuevo",
    tipo: "cliente"
};

    const ventasExistentes = JSON.parse(localStorage.getItem("ventas")) || [];
    ventasExistentes.push(nuevaVenta);

    localStorage.setItem("productos", JSON.stringify(productosDB));
    localStorage.setItem("ventas", JSON.stringify(ventasExistentes));

    carrito = [];
    actualizarCarritoUI();
    mostrarProductos();

    Swal.fire({
        title: "¡Pedido Realizado!",
        text: `Gracias ${nombreCliente}, tu pedido está en camino.`,
        icon: "success",
        confirmButtonColor: "#1b5e20"
    });
}

function mostrarCarrito() {
    finalizarPedido();
}