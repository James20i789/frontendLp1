let productos = JSON.parse(localStorage.getItem("productos")) || [];
let categorias = JSON.parse(localStorage.getItem("categorias")) || [];

const modalProducto = new bootstrap.Modal(document.getElementById("modalProducto"));
const modalCategoria = new bootstrap.Modal(document.getElementById("modalCategoria"));

document.addEventListener("DOMContentLoaded", () => {
    cargarUsuario();
    cargarCategoriasSelect();
    renderCategorias();
    renderProductos();
    renderVentas(); 
    actualizarEstadisticas();

    document.getElementById("searchProduct").addEventListener("input", renderProductos);
    document.getElementById("filterCategory").addEventListener("change", renderProductos);
    document.getElementById("sortProducts").addEventListener("change", renderProductos);

    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = "section-" + link.getAttribute('data-section');
            
            document.querySelectorAll('.content-section').forEach(section => {
                section.classList.add('d-none');
            });
            
            document.querySelectorAll('.sidebar .nav-link').forEach(l => l.classList.remove('active'));
            
            document.getElementById(sectionId).classList.remove('d-none');
            link.classList.add('active');
        });
    });
});


function cargarUsuario() {
    document.getElementById("userName").textContent = "Administrador";
}

function cerrarSesion() {
    window.location.href = "/VistaUsuario/login.html";
}

function archivoABase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });
}


function guardarCategoria() {
    const id = document.getElementById("categoriaId").value;
    const nombre = document.getElementById("catNombre").value.trim();
    const color = document.getElementById("catColor").value;

    if (!nombre) {
        Swal.fire("Error", "El nombre es obligatorio", "error");
        return;
    }

    if (id) {
        const c = categorias.find((c) => c.id == id);
        c.nombre = nombre;
        c.color = color;
    } else {
        categorias.push({ id: Date.now(), nombre, color });
    }

    localStorage.setItem("categorias", JSON.stringify(categorias));
    modalCategoria.hide();
    renderCategorias();
    cargarCategoriasSelect();
    renderProductos();
    actualizarEstadisticas();
    Swal.fire("Correcto", "Categoría guardada", "success");
}

function editarCategoria(id) {
    const c = categorias.find((x) => x.id == id);
    document.getElementById("categoriaId").value = c.id;
    document.getElementById("catNombre").value = c.nombre;
    document.getElementById("catColor").value = c.color;
    document.getElementById("modalCategoriaTitle").textContent = "Editar Categoría";
    modalCategoria.show();
}

function eliminarCategoria(id) {
    Swal.fire({
        icon: "warning",
        title: "¿Eliminar categoría?",
        text: "Los productos vinculados quedarán como 'Sin categoría'.",
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: "Sí, eliminar"
    }).then((res) => {
        if (res.isConfirmed) {
            categorias = categorias.filter((c) => c.id != id);
            productos = productos.map((p) => {
                if (p.categoria == id) p.categoria = "";
                return p;
            });

            localStorage.setItem("categorias", JSON.stringify(categorias));
            localStorage.setItem("productos", JSON.stringify(productos));
            
            cargarCategoriasSelect();
            renderCategorias();
            renderProductos();
            actualizarEstadisticas();
            Swal.fire("Eliminada", "Categoría eliminada", "success");
        }
    });
}

function renderCategorias() {
    const cont = document.getElementById("categoriesList");
    const empty = document.getElementById("emptyCategories");
    if (!cont) return;
    cont.innerHTML = "";

    if (categorias.length === 0) {
        if (empty) empty.classList.remove("d-none");
        return;
    }

    if (empty) empty.classList.add("d-none");

    categorias.forEach((c) => {
        cont.innerHTML += `
            <div class="col-md-4 col-lg-3">
                <div class="card h-100 border-0 shadow-sm" style="border-left: 5px solid ${c.color} !important;">
                    <div class="card-body d-flex justify-content-between align-items-center p-3">
                        <span class="fw-medium">${c.nombre}</span>
                        <div class="btn-group">
                            <button onclick="editarCategoria(${c.id})" class="btn btn-sm btn-light">
                                <i class="bi bi-pencil text-primary"></i>
                            </button>
                            <button onclick="eliminarCategoria(${c.id})" class="btn btn-sm btn-light">
                                <i class="bi bi-trash text-danger"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;
    });
}

function cargarCategoriasSelect() {
    const selectProd = document.getElementById("prodCategoria");
    const filterCat = document.getElementById("filterCategory");
    if (!selectProd || !filterCat) return;

    selectProd.innerHTML = `<option value="">Seleccionar...</option>`;
    filterCat.innerHTML = `<option value="">Todas las categorías</option>`;

    categorias.forEach((c) => {
        selectProd.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
        filterCat.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
    });
}


async function guardarProducto() {
    const id = document.getElementById("productId").value;
    const nombre = document.getElementById("prodNombre").value.trim();
    const categoria = document.getElementById("prodCategoria").value;
    const precio = parseFloat(document.getElementById("prodPrecio").value);
    const stock = parseInt(document.getElementById("prodStock").value);
    const descripcion = document.getElementById("prodDescripcion").value;
    const imagenURL = document.getElementById("prodImagen").value;

    if (!nombre || !categoria || isNaN(precio) || isNaN(stock)) {
        Swal.fire("Error", "Completa todos los campos obligatorios", "error");
        return;
    }

    let imagenFinal = imagenURL;
    const archivoInput = document.getElementById("prodImagenFile");

    if (archivoInput.files.length > 0) {
        imagenFinal = await archivoABase64(archivoInput.files[0]);
    }

    if (id) {
        const p = productos.find((x) => x.id == id);
        Object.assign(p, { nombre, categoria, precio, stock, descripcion, imagen: imagenFinal });
    } else {
        productos.push({ id: Date.now(), nombre, categoria, precio, stock, descripcion, imagen: imagenFinal });
    }

    localStorage.setItem("productos", JSON.stringify(productos));
    modalProducto.hide();
    renderProductos();
    actualizarEstadisticas();
    Swal.fire("Correcto", "Producto guardado", "success");
}

function nuevoProducto() {
    document.getElementById("formProducto").reset();
    document.getElementById("productId").value = "";
    document.getElementById("imagePreview").classList.add("d-none");
    document.getElementById("modalProductoTitle").textContent = "Nuevo Producto";
    modalProducto.show();
}

function editarProducto(id) {
    const p = productos.find((x) => x.id == id);
    document.getElementById("productId").value = p.id;
    document.getElementById("prodNombre").value = p.nombre;
    document.getElementById("prodCategoria").value = p.categoria;
    document.getElementById("prodPrecio").value = p.precio;
    document.getElementById("prodStock").value = p.stock || 0;
    document.getElementById("prodDescripcion").value = p.descripcion;
    document.getElementById("prodImagen").value = p.imagen.startsWith('data:') ? "" : p.imagen;

    if (p.imagen) {
        document.getElementById("previewImg").src = p.imagen;
        document.getElementById("imagePreview").classList.remove("d-none");
    }

    document.getElementById("modalProductoTitle").textContent = "Editar Producto";
    modalProducto.show();
}

function eliminarProducto(id) {
    Swal.fire({
        icon: "warning",
        title: "¿Eliminar producto?",
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar"
    }).then((res) => {
        if (res.isConfirmed) {
            productos = productos.filter((p) => p.id != id);
            localStorage.setItem("productos", JSON.stringify(productos));
            renderProductos();
            actualizarEstadisticas();
            Swal.fire("Eliminado", "Producto eliminado", "success");
        }
    });
}

function renderProductos() {
    const cont = document.getElementById("productsList");
    const empty = document.getElementById("emptyProducts");
    if (!cont) return;
    let lista = [...productos];

    const q = document.getElementById("searchProduct").value.toLowerCase();
    lista = lista.filter((p) => p.nombre.toLowerCase().includes(q));

    const cat = document.getElementById("filterCategory").value;
    if (cat) lista = lista.filter((p) => p.categoria == cat);

    const order = document.getElementById("sortProducts").value;
    if (order === "precio-asc") lista.sort((a, b) => a.precio - b.precio);
    if (order === "precio-desc") lista.sort((a, b) => b.precio - a.precio);
    if (order === "nombre") lista.sort((a, b) => a.nombre.localeCompare(b.nombre));

    cont.innerHTML = "";
    if (lista.length === 0) {
        empty.classList.remove("d-none");
        return;
    }
    empty.classList.add("d-none");

    lista.forEach((p) => {
        const categoria = categorias.find((c) => c.id == p.categoria);
        cont.innerHTML += `
            <div class="product-card shadow-sm">
                <img src="${p.imagen || "/VistaUsuario/img/noimage.png"}" class="product-img">
                <div class="product-info">
                    <h6>${p.nombre}</h6>
                    <span class="badge" style="background:${categoria?.color || "#999"}">${categoria?.nombre || "Sin categoría"}</span>
                    <p class="price">S/ ${p.precio.toFixed(2)}</p>
                    <p class="stock">Stock: ${p.stock}</p>
                </div>
                <div class="product-actions">
                    <button class="btn btn-warning btn-sm" onclick="editarProducto(${p.id})"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="eliminarProducto(${p.id})"><i class="bi bi-trash"></i></button>
                </div>
            </div>`;
    });
}


function renderVentas() {
    const tablaVentas = document.getElementById("ventasList"); 
    if (!tablaVentas) return;

    const ventas = JSON.parse(localStorage.getItem("ventas")) || [];
    tablaVentas.innerHTML = "";

    ventas.reverse().forEach(v => {
        tablaVentas.innerHTML += `
            <tr>
                <td><small>${v.fecha}</small></td>
                <td><strong>${v.cliente}</strong></td>
                <td><span class="text-muted">${v.detalles}</span></td>
                <td class="fw-bold text-success">S/ ${v.total.toFixed(2)}</td>
            </tr>
        `;
    });
}


function actualizarEstadisticas() {
    // Productos y Categorías
    document.getElementById("statProductos").textContent = productos.length;
    document.getElementById("statCategorias").textContent = categorias.length;
    
    const totalInventario = productos.reduce((sum, p) => sum + (p.precio * (p.stock || 0)), 0);
    document.getElementById("statValor").textContent = "S/ " + totalInventario.toFixed(2);

    // Ingresos por Ventas (NUEVO)
    const ventas = JSON.parse(localStorage.getItem("ventas")) || [];
    const totalVentas = ventas.reduce((sum, v) => sum + v.total, 0);
    const statVentas = document.getElementById("statIngresosVentas");
    if (statVentas) statVentas.textContent = "S/ " + totalVentas.toFixed(2);
}

function resetearSistema() {
    Swal.fire({
        icon: "warning",
        title: "¿Resetear sistema?",
        text: "Se perderán todos los productos, categorías e historial de ventas.",
        showCancelButton: true,
        confirmButtonText: "Sí, resetear"
    }).then((res) => {
        if (res.isConfirmed) {
            localStorage.clear();
            location.reload();
        }
    });
}