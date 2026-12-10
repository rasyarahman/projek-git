const STORAGE_KEY = "eventify_events";
const THEME_KEY = "eventify_theme";
const EVENTS_PER_PAGE = 6;

let events = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentPage = 1;

function darkMode(theme) {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";

    const icon = document.getElementById("themeicon");
    const label = document.getElementById("themelabel");
    const toggle = document.getElementById("themetoggle");

    if (icon) icon.textContent = isDark ? "☀️" : "🌙";
    if (label) label.textContent = isDark ? "Light" : "Dark";
    if (toggle) {
        toggle.setAttribute(
            "aria-label",
            isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"
        );
        toggle.title = isDark ? "Mode terang" : "Mode gelap";
    }
}

const savedTheme = localStorage.getItem(THEME_KEY);
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
darkMode(savedTheme || preferredTheme);

document.getElementById("themetoggle").addEventListener("click", () => {
    const currentTheme = document.documentElement.dataset.theme;
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, nextTheme);
    darkMode(nextTheme);
});

const eventModal = document.getElementById("eventModal");
const participantModal = document.getElementById("participantModal");
const eventForm = document.getElementById("eventForm");
const participantForm = document.getElementById("participantForm");

const eventList = document.getElementById("eventList");
const eventPagination = document.getElementById("eventPagination");
const darkModeToggle = document.getElementById("darkModeToggle");
const EVENTS_PER_PAGE = 4;
let currentPage = 1;

const DARK_MODE_KEY = "eventify_dark_mode";
const darkModeEnabled = localStorage.getItem(DARK_MODE_KEY) === "true";

function applyDarkMode(enabled) {
    document.body.classList.toggle("dark-mode", enabled);
    darkModeToggle.setAttribute("aria-pressed", String(enabled));
    darkModeToggle.textContent = enabled ? "☀️ " : "🌙 ";
}

applyDarkMode(darkModeEnabled);

darkModeToggle.addEventListener("click", () => {
    const enabled = document.body.classList.toggle("dark-mode");
    localStorage.setItem(DARK_MODE_KEY, String(enabled));
    applyDarkMode(enabled);
});

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[char],
  );
}

function getEventStatus(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const eventDate = new Date(date + "T00:00:00");

  if (eventDate > today) return "upcoming";
  if (eventDate < today) return "completed";
  return "ongoing";
}

function getStatusLabel(status) {
  const labels = {
    upcoming: "Mendatang",
    ongoing: "Berlangsung",
    completed: "Selesai",
  };

  return labels[status];
}

function formatDate(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function updateDashboard() {
  const totalParticipants = events.reduce(
    (total, event) => total + (event.participants || []).length,
    0,
  );

  document.getElementById("totalEvents").textContent = events.length;

  document.getElementById("upcomingEvents").textContent = events.filter(
    (event) => getEventStatus(event.date) === "upcoming",
  ).length;

  document.getElementById("completedEvents").textContent = events.filter(
    (event) => getEventStatus(event.date) === "completed",
  ).length;

  document.getElementById("totalParticipants").textContent = totalParticipants;
}

function renderEvents() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const status = document.getElementById("statusFilter").value;

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.name.toLowerCase().includes(search);
    const matchesCategory = !category || event.category === category;
    const matchesStatus = !status || getEventStatus(event.date) === status;

    return matchesSearch && matchesCategory && matchesStatus;
  });

    const totalPages = Math.ceil(filteredEvents.length / EVENTS_PER_PAGE);

    if (totalPages > 0 && currentPage > totalPages) {
        currentPage = totalPages;
    }

    const pageCount = Math.max(1, Math.ceil(filteredEvents.length / EVENTS_PER_PAGE));
    currentPage = Math.min(currentPage, pageCount);
    eventPagination.hidden = false;
    eventPagination.innerHTML = `
        <button class="pagination-btn" data-page="${currentPage - 1}"
            ${currentPage === 1 ? "disabled" : ""} aria-label="Halaman sebelumnya">
            Sebelumnya
        </button>
        ${Array.from({ length: pageCount }, (_, index) => {
            const page = index + 1;
            return `
                <button class="pagination-btn${page === currentPage ? " active" : ""}"
                    data-page="${page}" aria-label="Halaman ${page}"
                    ${page === currentPage ? 'aria-current="page"' : ""}>
                    ${page}
                </button>
            `;
        }).join("")}
        <button class="pagination-btn" data-page="${currentPage + 1}"
            ${currentPage === pageCount ? "disabled" : ""} aria-label="Halaman berikutnya">
            Berikutnya
        </button>
    `;

    if (filteredEvents.length === 0) {
        currentPage = 1;
        eventList.innerHTML = `
            <div class="empty-state">
                <h3>Belum ada acara ditemukan</h3>
                <p>Tambahkan acara baru atau ubah filter pencarian.</p>
            </div>
        `;
        renderPagination(0);
        updateDashboard();
        return;
    }

    const startIndex = (currentPage - 1) * EVENTS_PER_PAGE;
    const pageEvents = filteredEvents.slice(startIndex, startIndex + EVENTS_PER_PAGE);

    eventList.innerHTML = pageEvents.map(event => {
        const eventStatus = getEventStatus(event.date);
        const participants = event.participants || [];
        const capacity = Number(event.capacity);
        const percentage = capacity > 0
            ? Math.min((participants.length / capacity) * 100, 100)
            : 0;

        return `
            <article class="event-card">
                <span class="category-badge">
                    ${escapeHTML(event.category)}
                </span>

                <span class="status-badge status-${eventStatus}">
                    ${getStatusLabel(eventStatus)}
                </span>

                <h3>${escapeHTML(event.name)}</h3>

                <p>📅 ${formatDate(event.date)} · ${escapeHTML(event.time)}</p>
                <p>📍 ${escapeHTML(event.location)}</p>
                <p>👥 ${participants.length} / ${capacity} peserta</p>
                <p>${escapeHTML(event.description || "Tidak ada deskripsi.")}</p>

                <div class="event-progress">
                    <div style="width: ${percentage}%"></div>
                </div>

                <small>${Math.round(percentage)}% kapasitas terisi</small>

                <div class="event-actions">
                    <button class="action-btn"
                        data-action="participants" data-id="${event.id}">
                        Peserta
                    </button>

                    <button class="action-btn"
                        data-action="edit" data-id="${event.id}">
                        Edit
                    </button>

                    <button class="action-btn delete"
                        data-action="delete" data-id="${event.id}">
                        Hapus
                    </button>
                </div>
            </article>
        `;
    })
    .join("");

    renderPagination(totalPages);
    updateDashboard();
}

eventPagination.addEventListener("click", event => {
    const button = event.target.closest("[data-page]");
    if (!button || button.disabled) return;

    currentPage = Number(button.dataset.page);
    renderEvents();
});

function openEventModal(event = null) {
    eventForm.reset();
    document.getElementById("eventId").value = event ? event.id : "";
    document.getElementById("modalTitle").textContent =
        event ? "Edit Acara" : "Tambah Acara";

    if (event) {
        document.getElementById("eventName").value = event.name;
        document.getElementById("eventCategory").value = event.category;
        document.getElementById("eventDate").value = event.date;
        document.getElementById("eventTime").value = event.time;
        document.getElementById("eventLocation").value = event.location;
        document.getElementById("eventCapacity").value = event.capacity;
        document.getElementById("eventDescription").value =
            event.description || "";
    }

    const pages = [];
    pages.push(`
        <button class="pagination-btn" type="button"
            data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}
            aria-label="Halaman sebelumnya">
            &laquo;
        </button>
    `);

    for (let page = 1; page <= totalPages; page++) {
        pages.push(`
            <button class="pagination-btn ${page === currentPage ? "active" : ""}"
                type="button" data-page="${page}"
                ${page === currentPage ? 'aria-current="page"' : ""}
                aria-label="Halaman ${page}">
                ${page}
            </button>
        `);
    }

    pages.push(`
        <button class="pagination-btn" type="button"
            data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}
            aria-label="Halaman berikutnya">
            &raquo;
        </button>
    `);

    pagination.innerHTML = pages.join("");
}

function openEventModal(event = null) {
  eventForm.reset();
  document.getElementById("eventId").value = event ? event.id : "";
  document.getElementById("modalTitle").textContent = event
    ? "Edit Acara"
    : "Tambah Acara";

  if (event) {
    document.getElementById("eventName").value = event.name;
    document.getElementById("eventCategory").value = event.category;
    document.getElementById("eventDate").value = event.date;
    document.getElementById("eventTime").value = event.time;
    document.getElementById("eventLocation").value = event.location;
    document.getElementById("eventCapacity").value = event.capacity;
    document.getElementById("eventDescription").value = event.description || "";
  }

  eventModal.classList.add("show");
}

function closeEventModal() {
  eventModal.classList.remove("show");
}

document.getElementById("openModalBtn").addEventListener("click", () => {
  openEventModal();
});

document
  .getElementById("closeModalBtn")
  .addEventListener("click", closeEventModal);

eventForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const id = document.getElementById("eventId").value;
  const capacity = Number(document.getElementById("eventCapacity").value);

  const existingEvent = events.find((event) => event.id === id);

  if (existingEvent && capacity < (existingEvent.participants || []).length) {
    alert("Kapasitas tidak boleh lebih kecil dari jumlah peserta terdaftar.");
    return;
  }

  const eventData = {
    id: id || Date.now().toString(),
    name: document.getElementById("eventName").value.trim(),
    category: document.getElementById("eventCategory").value,
    date: document.getElementById("eventDate").value,
    time: document.getElementById("eventTime").value,
    location: document.getElementById("eventLocation").value.trim(),
    capacity,
    description: document.getElementById("eventDescription").value.trim(),
    participants: existingEvent ? existingEvent.participants : [],
  };

  if (existingEvent) {
    events = events.map((event) => (event.id === id ? eventData : event));
  } else {
    events.push(eventData);
  }

  saveData();
  renderEvents();
  closeEventModal();
  alert("Acara berhasil disimpan!");
});

function deleteEvent(id) {
  const confirmed = confirm("Yakin ingin menghapus acara ini?");

  if (!confirmed) return;

  events = events.filter((event) => event.id !== id);
  saveData();
  renderEvents();
}

function openParticipantModal(id) {
  const event = events.find((event) => event.id === id);
  if (!event) return;

  document.getElementById("participantEventId").value = id;
  document.getElementById("participantTitle").textContent =
    "Peserta - " + event.name;

  participantForm.reset();
  renderParticipants(event);
  participantModal.classList.add("show");
}

function closeParticipantModal() {
  participantModal.classList.remove("show");
}

document
  .getElementById("closeParticipantBtn")
  .addEventListener("click", closeParticipantModal);

function renderParticipants(event) {
  const list = document.getElementById("participantList");
  const participants = event.participants || [];

  if (participants.length === 0) {
    list.innerHTML = "<p>Belum ada peserta terdaftar.</p>";
    return;
  }

  list.innerHTML = participants
    .map(
      (participant) => `
        <div class="participant-item">
            <div>
                <strong>${escapeHTML(participant.name)}</strong><br>
                <small>${escapeHTML(participant.email)}</small>
            </div>

            <button class="remove-participant"
                data-remove="${participant.id}">
                Hapus
            </button>
        </div>
    `,
    )
    .join("");
}

participantForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const id = document.getElementById("participantEventId").value;
  const event = events.find((event) => event.id === id);

  if (!event) return;

  const name = document.getElementById("participantName").value.trim();
  const email = document.getElementById("participantEmail").value.trim();

  if (event.participants.length >= Number(event.capacity)) {
    alert("Maaf, kapasitas peserta sudah penuh.");
    return;
  }

  const duplicate = event.participants.some(
    (participant) => participant.email.toLowerCase() === email.toLowerCase(),
  );

  if (duplicate) {
    alert("Email tersebut sudah terdaftar di acara ini.");
    return;
  }

  event.participants.push({
    id: Date.now().toString(),
    name,
    email,
  });

  saveData();
  renderParticipants(event);
  renderEvents();
  participantForm.reset();

  alert("Peserta berhasil didaftarkan!");
});

document
  .getElementById("participantList")
  .addEventListener("click", function (e) {
    const button = e.target.closest("[data-remove]");
    if (!button) return;

    const eventId = document.getElementById("participantEventId").value;
    const event = events.find((event) => event.id === eventId);

    if (!event) return;

    const participantId = button.dataset.remove;

    if (!confirm("Hapus peserta ini?")) return;

    event.participants = event.participants.filter(
      (participant) => participant.id !== participantId,
    );

    saveData();
    renderParticipants(event);
    renderEvents();
  });

eventList.addEventListener("click", function (e) {
  const button = e.target.closest("[data-action]");
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;
  const event = events.find((event) => event.id === id);

  if (action === "edit" && event) {
    openEventModal(event);
  }

  if (action === "delete") {
    deleteEvent(id);
  }

  if (action === "participants") {
    openParticipantModal(id);
  }
});

function resetPagination() {
    currentPage = 1;
    renderEvents();
}

document.getElementById("searchInput").addEventListener("input", resetPagination);
document.getElementById("categoryFilter").addEventListener("change", resetPagination);
document.getElementById("statusFilter").addEventListener("change", resetPagination);

eventModal.addEventListener("click", e => {
    if (e.target === eventModal) closeEventModal();
});

participantModal.addEventListener("click", (e) => {
  if (e.target === participantModal) closeParticipantModal();
});
// EXPORT DATA PESERTA
document
  .getElementById("exportParticipantsBtn")
  .addEventListener("click", function () {
    const participants = events.flatMap((event) =>
      (event.participants || []).map((participant) => [
        participant.id,
        participant.name,
        participant.email,
        event.name,
        event.date,
        getStatusLabel(getEventStatus(event.date)),
        event.category,
        event.time,
        event.location,
      ]),
    );

    if (participants.length === 0) {
      alert("Belum ada data peserta untuk diekspor!");
      return;
    }

    const headers = [
      "ID Peserta",
      "Nama Peserta",
      "Email",
      "Nama Acara",
      "Tanggal Acara",
      "Status Acara",
      "Kategori Acara",
      "Waktu Acara",
      "Lokasi Acara",
    ];
    const csvContent = [headers, ...participants]
      .map((row) =>
        row
          .map((value) => {
            const text = String(value ?? "");

            const safeText = /^[\u0000-\u0020]*[=+\-@]/.test(text)
              ? "'" + text
              : text;

            return `"${safeText.replace(/"/g, '""')}"`;
          })
          .join(","),
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "data-peserta.csv";
    link.click();

    URL.revokeObjectURL(url);

    alert("Data peserta berhasil diekspor!");
  });
renderEvents();
