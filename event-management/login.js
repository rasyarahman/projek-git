const nama = document.getElementById("username");
const pass = document.getElementById("password");
const errname = document.getElementById("errUser");
const errpass = document.getElementById("errPass");
const form = document.getElementById("loginForm");

const defaultUsers = [
  {
    username: "Admin",
    password: "anakBasis123",
  },
  {
    username: "user",
    password: "userBasis123",
  },
];

if (!localStorage.getItem("user")) {
  localStorage.setItem("user", JSON.stringify(defaultUsers));
}

nama.addEventListener("input", (e) => {
  nama.classList.remove("is-invalid");
  errname.textContent = "";
});
pass.addEventListener("input", (e) => {
  pass.classList.remove("is-invalid");
  errpass.textContent = "";
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  errname.textContent = "";
  errpass.textContent = "";
  nama.classList.remove("is-invalid");
  pass.classList.remove("is-invalid");

  const namaval = nama.value.trim();
  const passval = pass.value;

  if (namaval === "") {
    nama.classList.add("is-invalid");
    errname.textContent = "Username tidak boleh kosong!";
  }
  if (passval === "") {
    pass.classList.add("is-invalid");
    errpass.textContent = "Password tidak boleh kosong!";
  }

  if (!namaval || !passval) return;

  const users = JSON.parse(localStorage.getItem("user") || "[]");
  const found = users.find(
    (u) => u.username === namaval && u.password === passval,
  );

  if (!found) {
    nama.classList.add("is-invalid");
    pass.classList.add("is-invalid");
    errname.textContent = "Username atau password salah!";
    errpass.textContent = "Username atau password salah!";
    return;
  }

  window.location.href = "index.html";
});
