const API_URL = "/api/reservations";

// ================= LOGIN DOM ELEMENTS (NEW) =================
const loginPage = document.getElementById("loginPage");
const mainApp = document.getElementById("mainApp");
const loginForm = document.getElementById("loginForm");

const navButtons = document.querySelectorAll(".step");
const sideCards = document.querySelectorAll(".side-card");

const dashboardPanel = document.getElementById("dashboardPanel");
const addPanel = document.getElementById("addPanel");
const listPanel = document.getElementById("listPanel");

const reservationForm = document.getElementById("reservationForm");
const reservationTable = document.getElementById("reservationTable");
const searchInput = document.getElementById("searchInput");

let reservations = [];

// ================= LOGIN CONTROLLER (NEW) =================
loginForm.addEventListener("submit", event => {
  event.preventDefault();
  
  const userField = document.getElementById("username").value.trim();
  const passField = document.getElementById("password").value;

  // Babe, kani ang credentials. Pwede nimo usbon kung unsa inyong gusto sa team ha!
  if (userField === "admin" && passField === "admin123") {
    loginPage.style.display = "none";
    mainApp.style.display = "block";
    
    // I-load dayon ang data gikan sa imong backend inig sulod
    loadReservations();
  } else {
    alert("Invalid username or password! Try admin/admin123");
  }
});

function showPanel(panelName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  navButtons.forEach(button => {
    button.classList.remove("active");
  });

  if (panelName === "dashboard") {
    dashboardPanel.classList.add("active");
    updateDashboard(); // Siguraduhon nga updated ang counters
  }

  if (panelName === "add") {
    addPanel.classList.add("active");
  }

  if (panelName === "list") {
    listPanel.classList.add("active");
    loadReservations();
  }

  document
    .querySelector(`.step[data-panel="${panelName}"]`)
    .classList.add("active");
}

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    showPanel(button.dataset.panel);
  });
});

sideCards.forEach(card => {
  card.addEventListener("click", () => {
    showPanel(card.dataset.panel);
  });
});

async function loadReservations() {
  try {
    const response = await fetch(API_URL);
    reservations = await response.json();

    if (!Array.isArray(reservations)) {
      reservations = [];
    }

    updateDashboard();
    renderReservations(reservations);
  } catch (error) {
    console.error("Error loading reservations:", error);
    reservationTable.innerHTML = `
      <tr>
        <td colspan="8" class="empty-row">
          Unable to load reservations. Please check your backend/database connection.
        </td>
      </tr>
    `;
  }
}

reservationForm.addEventListener("submit", async event => {
  event.preventDefault();

  const reservationData = {
    user_id: document.getElementById("user_id").value,
    room_id: document.getElementById("room_id").value,
    reservation_date: document.getElementById("reservation_date").value,
    start_time: document.getElementById("start_time").value,
    end_time: document.getElementById("end_time").value,
    purpose: document.getElementById("purpose").value.trim()
  };

  if (
    !reservationData.user_id ||
    !reservationData.room_id ||
    !reservationData.reservation_date ||
    !reservationData.start_time ||
    !reservationData.end_time ||
    !reservationData.purpose
  ) {
    alert("Please fill in all fields.");
    return;
  }

  if (reservationData.start_time >= reservationData.end_time) {
    alert("End time must be later than start time.");
    return;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(reservationData)
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.message || result.error || "Failed to add reservation.");
      return;
    }

    alert(result.message || "Reservation successfully added!");
    reservationForm.reset();

    await loadReservations();
    showPanel("list");
  } catch (error) {
    console.error("Error adding reservation:", error);
    alert("Unable to connect to the server.");
  }
});

function renderReservations(data) {
  reservationTable.innerHTML = "";

  if (data.length === 0) {
    reservationTable.innerHTML = `
      <tr>
        <td colspan="8" class="empty-row">No reservation records found.</td>
      </tr>
    `;
    return;
  }

  data.forEach(reservation => {
    const status = reservation.status || "Pending";
    const statusClass = status.toLowerCase();

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${reservation.user_name || "N/A"}</td>
      <td>${reservation.room_number || "N/A"}</td>
      <td>${reservation.room_type || "N/A"}</td>
      <td>${formatDate(reservation.reservation_date)}</td>
      <td>${formatTime(reservation.start_time)} - ${formatTime(reservation.end_time)}</td>
      <td>${reservation.purpose || "N/A"}</td>
      <td><span class="status ${statusClass}">${status}</span></td>
      <td>
        <button class="action-btn approve" onclick="updateStatus(${reservation.id}, 'Approved')">
          Approve
        </button>
        <button class="action-btn reject" onclick="updateStatus(${reservation.id}, 'Rejected')">
          Reject
        </button>
        <button class="action-btn delete" onclick="deleteReservation(${reservation.id})">
          Delete
        </button>
      </td>
    `;

    reservationTable.appendChild(row);
  });
}

async function updateStatus(id, status) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status })
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.error || "Failed to update status.");
      return;
    }

    await loadReservations();
  } catch (error) {
    console.error("Error updating status:", error);
    alert("Unable to update reservation status.");
  }
}

async function deleteReservation(id) {
  const confirmDelete = confirm("Are you sure you want to delete this reservation?");

  if (!confirmDelete) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.error || "Failed to delete reservation.");
      return;
    }

    await loadReservations();
  } catch (error) {
    console.error("Error deleting reservation:", error);
    alert("Unable to delete reservation.");
  }
}

function updateDashboard() {
  const total = reservations.length;
  const pending = reservations.filter(r => String(r.status).toLowerCase() === "pending").length;
  const approved = reservations.filter(r => String(r.status).toLowerCase() === "approved").length;
  const rejected = reservations.filter(r => String(r.status).toLowerCase() === "rejected").length;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("approvedCount").textContent = approved;
  document.getElementById("rejectedCount").textContent = rejected;
}

searchInput.addEventListener("input", () => {
  const keyword = searchInput.value.toLowerCase();

  const filtered = reservations.filter(reservation => {
    return (
      String(reservation.user_name || "").toLowerCase().includes(keyword) ||
      String(reservation.room_number || "").toLowerCase().includes(keyword) ||
      String(reservation.room_type || "").toLowerCase().includes(keyword) ||
      String(reservation.reservation_date || "").toLowerCase().includes(keyword) ||
      String(reservation.purpose || "").toLowerCase().includes(keyword) ||
      String(reservation.status || "").toLowerCase().includes(keyword)
    );
  });

  renderReservations(filtered);
});

function formatDate(dateValue) {
  if (!dateValue) return "N/A";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "2-digit"
  });
}

function formatTime(timeValue) {
  if (!timeValue) return "N/A";
  return String(timeValue).slice(0, 5);
}

