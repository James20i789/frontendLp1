function correoExiste(email) {
  const usuarios = JSON.parse(localStorage.getItem("usuarios_batan") || "[]");
  return usuarios.some((u) => u.correo.toLowerCase() === email.toLowerCase());
}

function guardarUsuario(data) {
  const usuarios = JSON.parse(localStorage.getItem("usuarios_batan") || "[]");

  if (correoExiste(data.correo)) {
    return { success: false, message: "Este correo ya está registrado" };
  }

  usuarios.push({
    ...data,
    id: Date.now(),
    rol: "cliente",
    fecha: new Date().toISOString(),
  });

  localStorage.setItem("usuarios_batan", JSON.stringify(usuarios));
  return { success: true, message: "Registro exitoso" };
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registerForm");
  const btn = document.getElementById("btnRegister");
  const toggle = document.getElementById("togglePass");
  const pass = document.getElementById("password");
  const correoInput = document.getElementById("correo");

  if (toggle && pass) {
    toggle.onclick = () => {
      const isPass = pass.type === "password";
      pass.type = isPass ? "text" : "password";
      toggle.innerHTML = `<i class="bi bi-${isPass ? "eye-slash" : "eye"}"></i>`;
    };
  }

  if (correoInput) {
    correoInput.addEventListener("blur", async function () {
      const email = this.value.trim().toLowerCase();
      if (email && /^\S+@\S+\.\S+$/.test(email) && correoExiste(email)) {
        Swal.fire({
          icon: "warning",
          title: "⚠️ Correo ya registrado",
          text: "¿Olvidaste tu contraseña? Usa la recuperación",
          confirmButtonColor: "#e67e22",
          showCancelButton: true,
          cancelButtonText: "Seguir",
          confirmButtonText: "Ir a login",
        }).then((result) => {
          if (result.isConfirmed) window.location.href = "../index.html";
        });
        this.classList.add("is-invalid");
      }
    });
  }

  if (form) {
    form.onsubmit = async (e) => {
      e.preventDefault();

      const data = {
        nombre: document.getElementById("nombre").value.trim(),
        correo: correoInput.value.trim().toLowerCase(),
        password: pass.value,
        direccion: document.getElementById("direccion").value.trim(),
      };

      if (data.nombre.length < 3) {
        Swal.fire({
          icon: "warning",
          title: "Nombre inválido",
          text: "Mínimo 3 caracteres",
          confirmButtonColor: "#e67e22",
        });
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(data.correo)) {
        Swal.fire({
          icon: "warning",
          title: "Correo inválido",
          confirmButtonColor: "#e67e22",
        });
        return;
      }
      if (data.password.length < 6) {
        Swal.fire({
          icon: "warning",
          title: "Contraseña débil",
          text: "Mínimo 6 caracteres",
          confirmButtonColor: "#e67e22",
        });
        return;
      }
      if (data.direccion.length < 10) {
        Swal.fire({
          icon: "warning",
          title: "Dirección inválida",
          text: "Mínimo 10 caracteres",
          confirmButtonColor: "#e67e22",
        });
        return;
      }
      if (correoExiste(data.correo)) {
        Swal.fire({
          icon: "error",
          title: "❌ Correo duplicado",
          text: "Ya existe una cuenta con este correo",
          confirmButtonColor: "#e67e22",
        });
        return;
      }

      btn.disabled = true;
      btn.querySelector(".btn-text").classList.add("d-none");
      btn.querySelector(".btn-loader").classList.remove("d-none");

      await new Promise((r) => setTimeout(r, 1200));

      const resultado = guardarUsuario(data);

      if (resultado.success) {
        Swal.fire({
          icon: "success",
          title: "Registro completo 🎉",
          text: "Tu cuenta ha sido creada con éxito.",
          confirmButtonColor: "#e67e22",
        }).then(() => {
          window.location.href = "../index.html";
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error al registrar",
          text: resultado.message || "Ocurrió un problema, intenta nuevamente.",
          confirmButtonColor: "#e67e22",
        });
      }

      if (resultado.success) {
        Swal.fire({
          icon: "success",
          title: "¡Registro exitoso! 🎉",
          text: `Bienvenido, ${data.nombre.split(" ")[0]}! Tu rol: Cliente`,
          confirmButtonColor: "#e67e22",
          timer: 2500,
          timerProgressBar: true,
        }).then(() => {
          window.location.href = "../index.html";
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: resultado.message,
          confirmButtonColor: "#e67e22",
        });
      }

      form.reset();
      btn.disabled = false;
      btn.querySelector(".btn-text").classList.remove("d-none");
      btn.querySelector(".btn-loader").classList.add("d-none");
    };
  }
  6;
});
