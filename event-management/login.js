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
  {
    username: "user",
    password: "userBasis123",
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

  let isValid = true;

  if (namaval === "") {
    nama.classList.add("is-invalid");
    errname.textContent = "Username tidak boleh kosong!";
    isValid = false;
  }
  if (passval === "") {
    pass.classList.add("is-invalid");
    errpass.textContent = "Password tidak boleh kosong!";
    isValid = false;
  }

  if (namaval) {
    const found = user.find((u) => u.username === namaval);
    if (!found) {
      nama.classList.add("is-invalid");
      errname.textContent = "Username tidak terdaftar!";
      isValid = false;
    }
  }

  if (passval) {
    const found = user.find((u) => u.password === passval);
    if (!found) {
      pass.classList.add("is-invalid");
      errpass.textContent = "Password salah!";
      isValid = false;
    }
  }

  if (isValid) {
    const users = JSON.parse(localStorage.getItem("user")) || user;
    const found = users.find(
      (u) => u.username === namaval && u.password === passval,
    );

    if (!found) {
      nama.classList.add("is-invalid");
      pass.classList.add("is-invalid");
      errname.textContent = "Username atau password salah!";
    } else {
      window.location.href = "index.html"; // Perhatikan penggunaan tanda kutip
    }
  }
});
