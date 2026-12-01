/* BrightSmile Dental CRM — Patients section with live search. */

function patientStatusChip(status) {
  if (status === "Confirmed") return '<span class="chip chip-blue">Confirmed</span>';
  if (status === "Due for recall") return '<span class="chip chip-amber">Due for recall</span>';
  if (status === "New") return '<span class="chip chip-green">New</span>';
  return '<span class="chip chip-grey">' + status + '</span>';
}

function renderPatients() {
  const page = document.getElementById("page-patients");
  page.innerHTML = `
    <div class="list-card">
      <div class="list-toolbar">
        <h2>Patients</h2>
        <span class="toolbar-note">${Store.state.patients.length} shown · ${Store.state.stats.patientsTotal} on the books</span>
        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
          <input id="patientSearch" type="search" placeholder="Search name or phone" aria-label="Search patients">
        </div>
      </div>
      <div id="patientRows"></div>
    </div>`;

  const input = page.querySelector("#patientSearch");
  input.addEventListener("input", () => drawPatientRows(input.value));
  drawPatientRows("");
}

function drawPatientRows(query) {
  const q = (query || "").trim().toLowerCase();
  const digits = q.replace(/\D/g, "");
  const rows = Store.state.patients.filter(p =>
    !q || p.name.toLowerCase().includes(q) || (digits.length > 0 && p.phone.replace(/\D/g, "").includes(digits))
  );
  const host = document.getElementById("patientRows");
  if (!rows.length) {
    host.innerHTML = '<p class="empty-note">No patients match that search.</p>';
    return;
  }
  host.innerHTML = rows.map(p => `
    <div class="row-item">
      <span class="avatar">${initials(p.name)}</span>
      <div class="row-main">
        <p class="row-name">${p.name}</p>
        <p class="row-sub">${p.phone}</p>
      </div>
      <span class="row-mid">${p.treatment}</span>
      <span class="row-mid" style="min-width:96px">Last visit · ${p.last}</span>
      ${patientStatusChip(p.status)}
    </div>`).join("");
}
