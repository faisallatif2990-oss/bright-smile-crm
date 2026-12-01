/* BrightSmile Dental CRM — Appointments section with tabs. */

let apptTab = "today";

function reminderChip(reminder) {
  if (reminder === "Reminder sent") return '<span class="chip chip-green">Reminder sent</span>';
  return '<span class="chip chip-grey">Reminder pending</span>';
}

function renderAppointments() {
  const page = document.getElementById("page-appointments");
  const up = Store.upcoming();
  page.innerHTML = `
    <div class="list-card">
      <div class="list-toolbar">
        <h2>Appointments</h2>
        <div class="tabs" role="tablist">
          <button class="tab ${apptTab === "today" ? "is-active" : ""}" data-tab="today">Today · ${up.today.length}</button>
          <button class="tab ${apptTab === "week" ? "is-active" : ""}" data-tab="week">Next 7 days · ${up.week.length}</button>
          <button class="tab ${apptTab === "all" ? "is-active" : ""}" data-tab="all">All upcoming · ${up.all.length}</button>
        </div>
      </div>
      <div id="apptRows"></div>
    </div>`;

  page.querySelectorAll(".tab").forEach(btn => {
    btn.addEventListener("click", () => {
      apptTab = btn.dataset.tab;
      renderAppointments();
    });
  });

  const list = up[apptTab];
  const host = page.querySelector("#apptRows");
  if (!list.length) {
    host.innerHTML = '<p class="empty-note">No appointments in this view.</p>';
    return;
  }
  host.innerHTML = list.map(a => `
    <div class="row-item">
      <span class="row-time">${a.time}<small>${dayLabel(a.date)}</small></span>
      <span class="avatar">${initials(a.name)}</span>
      <div class="row-main">
        <p class="row-name">${a.name}</p>
        <p class="row-sub">Booked via ${a.source}</p>
      </div>
      <span class="row-mid">${a.treatment}</span>
      ${reminderChip(a.reminder)}
    </div>`).join("");
}
