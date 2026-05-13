let ventas = [];
document.addEventListener("DOMContentLoaded", () => {
    cargarPedidos();
    mostrarPedidos();
});

function cargarPedidos() {
    ventas = JSON.parse(localStorage.getItem("ventas")) || [];
}

// Mostrar pedidos NUEVOS
function mostrarPedidos() {
    const cont = document.getElementById("listaPedidos");
    const vacio = document.getElementById("vacio");

    cont.innerHTML = "";

    const pedidos = ventas.filter(v => v.estado === "nuevo");

    if (pedidos.length === 0) {
        vacio.classList.remove("d-none");
        return;
    }

    vacio.classList.add("d-none");

    pedidos.forEach(p => {
        cont.innerHTML += `
        <div class="col-md-4">
            <div class="card card-pedido estado-nuevo shadow-sm p-3">

                <h5 class="fw-bold">${p.cliente}</h5>
                <small class="text-muted">${p.fecha}</small>

                <hr>

                <p>${p.detalles}</p>

                <h6 class="text-primary fw-bold">S/ ${p.total.toFixed(2)}</h6>

                <div class="d-flex justify-content-between mt-3">
                    
                    <button class="btn btn-success btn-accion"
                        onclick="aceptar(${p.id})">
                        ✅ Aceptar
                    </button>

                    <button class="btn btn-danger btn-accion"
                        onclick="rechazar(${p.id})">
                        ❌ Rechazar
                    </button>

                </div>

            </div>
        </div>`;
    });
}

function aceptar(id) { 
    ventas = ventas.map(v => {
        if (v.id === id) {
            v.estado = "pendiente"; 
        }
        return v;
    });

    localStorage.setItem("ventas", JSON.stringify(ventas));

    Swal.fire("Pedido enviado a cocina", "", "success");

    mostrarPedidos();
}

function rechazar(id) {
    Swal.fire({
        title: "¿Rechazar pedido?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, rechazar"
    }).then(res => {
        if (res.isConfirmed) {
            ventas = ventas.map(v => {
                if (v.id === id) {
                    v.estado = "rechazado";
                }
                return v;
            });

            localStorage.setItem("ventas", JSON.stringify(ventas));
            mostrarPedidos();
        }
    });
}