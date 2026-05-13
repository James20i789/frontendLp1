const ROLES = {
    admin: { 
        redirect: '/VistaUsuario/VistaAdministrador/VistaAgregarProducto.html'
    },
    cliente: { 
        redirect: '/VistaUsuario/VistaCliente/VistasHtml/VistaCliente.html'
    },
    mozo: { 
        redirect: '/VistaUsuario/VistaAdministrador/VistaMozo/VistaMozo.html'
    }
    ,
    cocina: { 
        redirect: '/VistaUsuario/VistaAdministrador/vistamcocina/vistacocina.html'
    },
    delivery: { 
        redirect: '/VistaUsuario/VistaAdministrador/vistadelivery/vistadelivery.html'
    }
};

const USUARIOS_SISTEMA = [
    {
        id: 1,
        nombre: 'Sergio Guerrero Ríos',
        correo: '1994.2026@elBatan',        
        password: 'admin.Elbatan.26',
        direccion: 'Sede Central',
        rol: 'admin',
        fecha: new Date().toISOString(),
        esSistema: true  
    },
    {
        id: 2,
        nombre: 'Gabriel Gómez', 
        correo: 'Gabo@Elbatan.com',
        password: 'GaboG.Elbatan.26',
        direccion: 'Mostrador Principal',
        rol: 'cajero',
        fecha: new Date().toISOString(),
        esSistema: true
    },
    {
        id: 3,
        nombre: 'Jeyner Fernández', 
        correo: 'jeyner@Elbatan.com',
        password: 'jeyner.Elbatan.26',
        direccion: 'Mostrador Principal',
        rol: 'mozo',
        fecha: new Date().toISOString(),
        esSistema: true
    }
    ,
    {
        id: 4,
        nombre: 'Angel Valderrama', 
        correo: 'angel@Elbatan.com',
        password: 'angel.Elbatan.26',
        direccion: 'Mostrador Principal',
        rol: 'cocina',
        fecha: new Date().toISOString(),
        esSistema: true
    },
    {
        id: 5,
        nombre: 'Carlos Sandoval', 
        correo: 'carlos@Elbatan.com',
        password: 'carlos.Elbatan.26',
        direccion: 'Mostrador Principal',
        rol: 'delivery',
        fecha: new Date().toISOString(),
        esSistema: true
    }
];

function asegurarUsuariosSistema() {
    let usuarios = JSON.parse(localStorage.getItem('usuarios_batan') || '[]');
    
    USUARIOS_SISTEMA.forEach(usuarioSistema => {
        const existe = usuarios.some(u => 
            u.correo.toLowerCase() === usuarioSistema.correo.toLowerCase()
        );
        
        if(!existe) {
            usuarios.push(usuarioSistema);
            console.log(`✅ Usuario sistema agregado: ${usuarioSistema.correo}`);
        }
    });
    
    localStorage.setItem('usuarios_batan', JSON.stringify(usuarios));
    return usuarios;
}

function validarLogin(identificador, password) {
    const usuarios = asegurarUsuariosSistema();
    const busqueda = identificador.toLowerCase().trim();

    const usuario = usuarios.find(u => {
        // 🔹 LOGIN NORMAL (clientes)
        const matchCorreo = u.correo.toLowerCase() === busqueda;

        const matchNombre = u.esSistema && u.nombre.toLowerCase().includes(busqueda);
        const matchRol = u.esSistema && u.rol.toLowerCase() === busqueda;
        const matchId = u.esSistema && u.id.toString() === busqueda;

        return (matchCorreo || matchNombre || matchRol || matchId) 
               && u.password === password;
    });

    return usuario || null;
}

function guardarSesion(usuario) {
    const sesion = {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
        login: new Date().toISOString()
    };
    localStorage.setItem('sesion_batan', JSON.stringify(sesion));
}

function redirigirPorRol(rol) {
    const destino = ROLES[rol]?.redirect || ROLES.cliente.redirect;
    console.log(`🔄 Redirigiendo a ${rol}: ${destino}`);
    window.location.href = destino;
}

function mostrarMensaje(mensaje, tipo = 'info') {
    const status = document.getElementById('statusMessage');
    if(!status) {
        console.log(`[${tipo.toUpperCase()}] ${mensaje}`);
        return;
    }
    
    const iconos = { 
        success: 'bi-check-circle', 
        error: 'bi-exclamation-triangle', 
        warning: 'bi-exclamation-circle', 
        info: 'bi-info-circle' 
    };
    const colores = { 
        success: 'success', 
        error: 'danger', 
        warning: 'warning', 
        info: 'info' 
    };
    
    status.innerHTML = `
        <div class="alert alert-${colores[tipo]} alert-dismissible fade show" role="alert">
            <i class="bi ${iconos[tipo]} me-2"></i>${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`;
    
    if(tipo !== 'error') {
        setTimeout(() => {
            const alertEl = status.querySelector('.alert');
            if(alertEl) alertEl.remove();
        }, 4000);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    asegurarUsuariosSistema();
    
    const usuariosCargados = JSON.parse(localStorage.getItem('usuarios_batan') || '[]');
    console.log('🔐 Usuarios en sistema:', usuariosCargados.map(u => ({
        correo: u.correo,
        rol: u.rol,
        password: '***'
    })));
    
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const usernameInput = document.getElementById('username');
    
    if(togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function() {
            const isPass = passwordInput.type === 'password';
            passwordInput.type = isPass ? 'text' : 'password';
            this.innerHTML = `<i class="bi bi-${isPass ? 'eye-slash' : 'eye'}"></i>`;
        });
    }
    
    if(loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const identificador = usernameInput.value.trim();
            const password = passwordInput.value;
            
            if(!identificador) {
                mostrarMensaje('⚠️ Ingresa tu usuario, correo o rol', 'warning');
                usernameInput?.focus();
                return;
            }
            if(!password || password.length < 4) {
                mostrarMensaje('⚠️ Contraseña inválida (mín. 4 caracteres)', 'warning');
                passwordInput?.focus();
                return;
            }
            
            loginBtn.classList.add('loading');
            loginBtn.disabled = true;
            document.getElementById('statusMessage').innerHTML = '';
            
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const usuario = validarLogin(identificador, password);
            
            if(usuario) {
                guardarSesion(usuario);
                mostrarMensaje(`¡Bienvenido, ${usuario.nombre.split(' ')[0]}! 👋`, 'success');
                
                setTimeout(() => {
                    redirigirPorRol(usuario.rol);
                }, 1200);
                
            } else {
                console.log('❌ Login fallido:', { identificador, password: '***' });
                mostrarMensaje('❌ Credenciales incorrectas', 'error');
                
                const usuariosSistema = USUARIOS_SISTEMA.map(u => 
                    `${u.rol}: "${u.correo}" / "${u.password}"`
                ).join('\n');
                
                console.log('🔑 Usuarios sistema disponibles:\n' + usuariosSistema);
                
                loginBtn.classList.remove('loading');
                loginBtn.disabled = false;
                
                usernameInput?.classList.add('is-invalid');
                passwordInput?.classList.add('is-invalid');
                
                setTimeout(() => {
                    usernameInput?.classList.remove('is-invalid');
                    passwordInput?.classList.remove('is-invalid');
                }, 2000);
            }
        });
    }
    
    const recoverForm = document.getElementById('recoverForm');
    if(recoverForm) {
        recoverForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('recoverEmail').value.trim();
            
            if(!email || !email.includes('@')) {
                Swal.fire({
                    icon: 'error',
                    title: '❌ Formato inválido',
                    text: 'Ingresa un identificador válido',
                    confirmButtonColor: '#e67e22'
                });
                return;
            }
            
            const usuarios = asegurarUsuariosSistema();
            const existe = usuarios.some(u => u.correo.toLowerCase() === email.toLowerCase());
            
            if(existe) {
                Swal.fire({
                    icon: 'success',
                    title: '✅ Instrucciones enviadas',
                    text: 'Revisa tu bandeja (modo demo)',
                    confirmButtonColor: '#e67e22'
                });
            } else {
                Swal.fire({
                    icon: 'warning',
                    title: '⚠️ No encontrado',
                    text: 'Verifica el identificador o contacta al admin',
                    confirmButtonColor: '#e67e22'
                });
            }
            
            bootstrap.Modal.getInstance(document.getElementById('recoverModal'))?.hide();
            recoverForm.reset();
        });
    }
    
    const inputs = loginForm?.querySelectorAll('input[required]') || [];
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            if(this.classList.contains('is-invalid') && this.value.trim()) {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            }
        });
    });
});

function verificarSesion() {
    const sesion = JSON.parse(localStorage.getItem('sesion_batan') || 'null');
    if(!sesion) {
        window.location.href = 'index.html';
        return null;
    }
    return sesion;
}

function cerrarSesion() {
    localStorage.removeItem('sesion_batan');
    window.location.href = 'index.html';
}

function resetearSistema() {
    if(confirm('⚠️ ¿Eliminar datos y restaurar usuarios sistema?')) {
        localStorage.removeItem('usuarios_batan');
        localStorage.removeItem('sesion_batan');
        asegurarUsuariosSistema();
        alert('✅ Sistema reiniciado. Usa:\n\nAdmin: 1994.2026@elBatan / admin.Elbatan.26\nCajero: Gabo@Elbatan.com / GaboG.Elbatan.26');
        location.reload();
    }
}