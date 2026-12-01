/* BrightSmile Dental CRM — Overview section. */

function renderOverview() {
  const s = Store.state;
  const today = Store.todayCount();
  const max = Math.max.apply(null, s.funnel.map(f => f.value));
  const bars = s.revenue.bars.map(h => `<span style="height:${h}%"></span>`).join("");
  const funnelRows = s.funnel.map((f, i) => `
    <div class="funnel-row">
      <span class="funnel-name">${f.stage}</span>
      <span class="funnel-track"><span class="funnel-bar b${i + 1}" style="display:block;width:${Math.round(f.value / max * 100)}%"></span></span>
      <span class="funnel-num">${f.value}</span>
    </div>`).join("");

  document.getElementById("page-overview").innerHTML = `
    <div class="stat-grid">
      <div class="stat-card">
        <p class="stat-label">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>
          Total patients
        </p>
        <p class="stat-value">${s.stats.patientsTotal}</p>
        <p class="stat-note">On the books at BrightSmile</p>
      </div>
      <div class="stat-card">
        <p class="stat-label">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          Today's appointments
        </p>
        <p class="stat-value">${today}</p>
        <p class="stat-note">${fmtDateLong(dateFromOffset(0))}</p>
      </div>
      <div class="stat-card">
        <p class="stat-label">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.5 2.9.7a2 2 0 0 1 1.6 2z"/></svg>
          AI calls made
        </p>
        <p class="stat-value">${s.stats.callsTotal}</p>
        <p class="stat-note"><strong>${s.stats.callsAnsweredPct}% answered</strong> by patients</p>
      </div>
      <div class="stat-card">
        <p class="stat-label">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>
          Booked by AI
        </p>
        <p class="stat-value">${s.stats.aiBookedMonth}</p>
        <p class="stat-note">Appointments this month</p>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h2>Patient funnel</h2>
        <p>How enquiries become treated patients</p>
      </div>
      <div class="funnel">${funnelRows}</div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h2>Revenue — last 30 days</h2>
        <p>Daily takings, most recent on the right</p>
      </div>
      <div class="revenue-row">
        <div>
          <p class="revenue-total">$${s.revenue.total.toLocaleString("en-US")}</p>
          <p class="revenue-note"><strong>${s.revenue.changeNote.split(" ")[0]}</strong> ${s.revenue.changeNote.split(" ").slice(1).join(" ")}</p>
        </div>
        <div class="revenue-bars" aria-hidden="true">${bars}</div>
      </div>
    </div>`;
}
