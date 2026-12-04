const nama = document.getElementById("username");
const pass = document.getElementById("password");
const errname = document.getElementById("errUser");
const errpass = document.getElementById("errPass");
const form = document.getElementById("loginForm");

const user = [
  {
    username: "Admin",
    password: "anakBasis123",
  },
];

const userJson = localStorage.setItem("user", JSON.stringify(user));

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

  
});
