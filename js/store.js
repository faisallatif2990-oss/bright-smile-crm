/* BrightSmile Dental CRM — state store (localStorage, per device). */

const STORE_KEY = "brightSmileCRM.v1";
const OWNER_KEY = "brightSmileCRM.owner";

const Store = {
  state: null,

  load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        this.state = JSON.parse(raw);
        return;
      }
    } catch (e) { /* fall through to seed */ }
    this.state = seedState();
    this.save();
  },

  save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(this.state)); } catch (e) {}
  },

  isOwner() {
    try { return localStorage.getItem(OWNER_KEY) === "1"; } catch (e) { return false; }
  },

  setOwner(on) {
    try {
      if (on) localStorage.setItem(OWNER_KEY, "1");
      else localStorage.removeItem(OWNER_KEY);
    } catch (e) {}
  },

  /* Add a booking made through the receptionist chat.
     Updates appointments, patient list and the overview counters. */
  addBooking(booking) {
    const s = this.state;
    s.appointments.push({
      date: booking.date,
      time: booking.time,
      name: booking.name,
      treatment: booking.treatment,
      reminder: "Pending",
      source: booking.source || "AI chat"
    });

    const known = s.patients.some(p =>
      p.name.toLowerCase() === booking.name.toLowerCase() ||
      (booking.phone && p.phone === booking.phone)
    );
    if (!known) {
      s.patients.unshift({
        name: booking.name,
        phone: booking.phone || "—",
        treatment: booking.treatment,
        status: "New",
        last: "—"
      });
      s.stats.patientsTotal += 1;
    }
    s.stats.aiBookedMonth += 1;
    this.save();
  },

  /* Add a call-log entry (e.g. from the live call demo).
     Newest first, stamped with the current time. */
  addCallLog(entry) {
    const s = this.state;
    const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    s.calls.unshift({
      day: "Today",
      time: time,
      name: entry.name || "Caller",
      outcome: entry.outcome,
      note: entry.note || "",
      source: entry.source || "AI"
    });
    s.stats.callsTotal += 1;
    if (entry.outcome === "Booked") s.stats.callsBooked += 1;
    this.save();
  },

  todayCount() {
    const today = dateFromOffset(0);
    return this.state.appointments.filter(a => a.date === today).length;
  },

  upcoming() {
    const today = dateFromOffset(0);
    const week = dateFromOffset(7);
    const sorted = this.state.appointments
      .filter(a => a.date >= today)
      .slice()
      .sort((a, b) => (a.date + a.time) < (b.date + b.time) ? -1 : 1);
    return {
      today: sorted.filter(a => a.date === today),
      week: sorted.filter(a => a.date < week),
      all: sorted
    };
  }
};
