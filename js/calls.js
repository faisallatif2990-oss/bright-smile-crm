/* BrightSmile Dental CRM — AI Call Logs section with outcome filter. */

let callFilter = "All";
const CALL_FILTERS = ["All", "Booked", "Inquiry follow-up", "Reminder", "No answer"];

function outcomeChip(outcome) {
  if (outcome === "Booked") return '<span class="chip chip-green">Booked</span>';
  if (outcome === "Inquiry follow-up") return '<span class="chip chip-blue">Inquiry follow-up</span>';
  if (outcome === "Reminder") return '<span class="chip chip-amber">Reminder</span>';
  if (outcome === "No answer") return '<span class="chip chip-red">No answer</span>';
  return '<span class="chip chip-grey">' + outcome + '</span>';
}

function renderCalls() {
  const page = document.getElementById("page-calls");
  const s = Store.state;
  const chips = CALL_FILTERS.map(f =>
    `<button class="filter-chip ${callFilter === f ? "is-active" : ""}" data-filter="${f}">${f}</button>`
  ).join("");

  page.innerHTML = `
    <div class="list-card">
      <div class="list-toolbar">
        <h2>AI call logs</h2>
        <span class="toolbar-note">Every call placed by the AI receptionist</span>
        <button type="button" class="btn btn-accent btn-small" id="demoCallBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.5 2.9.7a2 2 0 0 1 1.6 2z"/></svg>
          Play a demo call
        </button>
      </div>
      <div class="summary-line">
        <span><strong>${s.stats.callsTotal}</strong> total calls</span>
        <span><strong>${s.stats.callsBooked}</strong> ended in a booking</span>
        <span><strong>${s.stats.callsAnsweredPct}%</strong> answered</span>
      </div>
      <div class="list-toolbar" style="border-bottom:1px solid var(--line-soft)">
        <div class="filter-chips">${chips}</div>
      </div>
      <div id="callRows"></div>
    </div>`;

  page.querySelectorAll(".filter-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      callFilter = btn.dataset.filter;
      renderCalls();
    });
  });

  const demoBtn = page.querySelector("#demoCallBtn");
  if (demoBtn) demoBtn.addEventListener("click", () => CallDemo.open("dashboard"));

  const rows = s.calls.filter(c => callFilter === "All" || c.outcome === callFilter);
  const host = page.querySelector("#callRows");
  if (!rows.length) {
    host.innerHTML = '<p class="empty-note">No calls with this outcome yet.</p>';
    return;
  }
  host.innerHTML = rows.map(c => `
    <div class="row-item">
      <span class="row-time">${c.time}<small>${c.day}</small></span>
      <span class="avatar">${initials(c.name)}</span>
      <div class="row-main">
        <p class="row-name">${c.name}</p>
        <p class="row-sub">${c.note}</p>
      </div>
      ${outcomeChip(c.outcome)}
    </div>`).join("");
}
