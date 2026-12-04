const form = document.getElementById("registerForm");
const username = document.getElementById("username");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const formMessage = document.getElementById("formMessage");

const fields = [username, password, confirmPassword];

function setFieldError(field, message) {
  field.classList.add("is-invalid");
  document.getElementById(`${field.id}Error`).textContent = message;
}

function clearFieldError(field) {
  field.classList.remove("is-invalid");
  document.getElementById(`${field.id}Error`).textContent = "";
}

fields.forEach((field) => {
  field.addEventListener("input", () => {
    clearFieldError(field);
    formMessage.classList.add("d-none");

    if (field === password && confirmPassword.value) {
      clearFieldError(confirmPassword);
    }
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.classList.add("d-none");
  fields.forEach(clearFieldError);

  const usernameValue = username.value.trim();
  const passwordValue = password.value;
  const confirmPasswordValue = confirmPassword.value;
  let isValid = true;

  if (!usernameValue) {
    setFieldError(username, "Username wajib diisi.");
    isValid = false;
  }

  if (passwordValue.length < 8) {
    setFieldError(password, "Password harus memiliki minimal 8 karakter.");
    isValid = false;
  }

  if (!confirmPasswordValue || confirmPasswordValue !== passwordValue) {
    setFieldError(confirmPassword, "Konfirmasi password tidak cocok.");
    isValid = false;
  }

  if (!isValid) return;

  const users = JSON.parse(localStorage.getItem("user") || "[]");
  const usernameExists = users.some(
    (user) => user.username.toLowerCase() === usernameValue.toLowerCase(),
  );

  if (usernameExists) {
    setFieldError(username, "Username sudah digunakan.");
    return;
  }

  users.push({
    username: usernameValue,
    password: passwordValue,
  });
  localStorage.setItem("user", JSON.stringify(users));

  formMessage.className = "alert alert-success";
  formMessage.textContent =
    "Pendaftaran berhasil! Mengalihkan ke halaman login...";
  formMessage.classList.remove("d-none");
  form.reset();

  setTimeout(() => {
    window.location.href = "login.html";
  }, 3000);
});
