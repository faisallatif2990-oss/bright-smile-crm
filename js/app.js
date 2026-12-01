/* BrightSmile Dental CRM — app shell: sign-in gate, navigation, counts. */

const OWNER_CODE = "1234";
const PAGE_TITLES = {
  overview: "Overview",
  patients: "Patients",
  appointments: "Appointments",
  calls: "AI Call Logs",
  whatsapp: "WhatsApp Chats"
};

function updateNavCounts() {
  const s = Store.state;
  const el = id => document.getElementById(id);
  if (el("countPatients")) el("countPatients").textContent = s.stats.patientsTotal;
  if (el("countAppointments")) el("countAppointments").textContent = Store.upcoming().all.length;
  if (el("countCalls")) el("countCalls").textContent = s.stats.callsTotal;
  if (el("countChats")) el("countChats").textContent = s.chats.length;
}

function renderAllSections() {
  renderOverview();
  renderPatients();
  renderAppointments();
  renderCalls();
  renderWhatsApp();
  updateNavCounts();
}

/* Called by the receptionist after a booking so an open dashboard
   reflects the new appointment and updated counters right away. */
function refreshDashboard() {
  renderAllSections();
}

function showSection(name) {
  document.querySelectorAll("#sideNav .nav-item").forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.section === name);
  });
  document.querySelectorAll(".page").forEach(pg => pg.classList.remove("is-active"));
  document.getElementById("page-" + name).classList.add("is-active");
  document.getElementById("pageTitle").textContent = PAGE_TITLES[name];
  window.scrollTo({ top: 0 });
}

function enterDashboard() {
  document.getElementById("landingView").hidden = true;
  document.getElementById("dashView").hidden = false;
  renderAllSections();
  showSection("overview");
}

function leaveDashboard() {
  Store.setOwner(false);
  document.getElementById("dashView").hidden = true;
  document.getElementById("landingView").hidden = false;
  document.getElementById("ownerCode").value = "";
  window.scrollTo({ top: 0 });
}

document.addEventListener("DOMContentLoaded", () => {
  Store.load();
  Receptionist.mount();
  CallDemo.mount();

  document.getElementById("callFromLanding").addEventListener("click", () => CallDemo.open("landing"));

  document.getElementById("signInForm").addEventListener("submit", e => {
    e.preventDefault();
    const code = document.getElementById("ownerCode").value.trim();
    const err = document.getElementById("signInError");
    if (code === OWNER_CODE) {
      err.hidden = true;
      Store.setOwner(true);
      enterDashboard();
    } else {
      err.hidden = false;
    }
  });

  document.getElementById("signOutBtn").addEventListener("click", leaveDashboard);
  document.getElementById("backBtn").addEventListener("click", leaveDashboard);

  document.querySelectorAll("#sideNav .nav-item").forEach(btn => {
    btn.addEventListener("click", () => showSection(btn.dataset.section));
  });

  if (Store.isOwner()) enterDashboard();
});
