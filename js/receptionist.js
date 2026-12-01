/* BrightSmile Dental CRM — AI receptionist chat (public landing).
   Answers common questions and books appointments step by step:
   service -> day -> time -> name -> phone -> confirm.
   A confirmed booking is saved and appears in the owner dashboard. */

const Receptionist = {
  step: "idle",
  draft: {},
  body: null,
  chips: null,
  input: null,

  mount() {
    const host = document.getElementById("receptionistMount");
    host.innerHTML = `
      <div class="chat-card">
        <div class="chat-head">
          <span class="avatar">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.5c-1.2-1.5-3-2.3-4.9-2C4.6 3.8 3 5.6 3 8.2c0 1.9.8 3.3 1.4 5 .5 1.5.8 3.4 1.1 5.2.2 1.3.6 2.6 1.7 2.6 1.4 0 1.3-2.1 2-3.7.3-.7.8-1.1 1.8-1.1s1.5.4 1.8 1.1c.7 1.6.6 3.7 2 3.7 1.1 0 1.5-1.3 1.7-2.6.3-1.8.6-3.7 1.1-5.2.6-1.7 1.4-3.1 1.4-5 0-2.6-1.6-4.4-4.1-4.7-1.9-.3-3.7.5-4.9 2z"/></svg>
          </span>
          <div>
            <p class="chat-head-name">BrightSmile receptionist <span class="status-dot"></span></p>
            <p class="chat-head-sub">Answers right away · books appointments 24/7</p>
          </div>
        </div>
        <div class="chat-body" id="chatBody"></div>
        <div class="chat-chips" id="chatChips"></div>
        <form class="chat-compose" id="chatForm">
          <input id="chatInput" type="text" placeholder="Type a message" autocomplete="off" aria-label="Type a message">
          <button class="chat-send" type="submit" aria-label="Send message">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
          </button>
        </form>
        <div class="chat-foot">
          <span>Prefer to talk? Call (512) 555-0142</span>
          <span>Mon–Sat · 9 AM – 6 PM</span>
        </div>
      </div>`;

    this.body = host.querySelector("#chatBody");
    this.chips = host.querySelector("#chatChips");
    this.input = host.querySelector("#chatInput");

    host.querySelector("#chatForm").addEventListener("submit", e => {
      e.preventDefault();
      const text = this.input.value.trim();
      if (!text) return;
      this.input.value = "";
      this.userSays(text);
      this.handleText(text);
    });

    this.botSay("Hello, welcome to BrightSmile Dental. I can answer questions about treatments, prices and hours — or book you an appointment in under a minute. How can I help?");
    this.showIdleChips();
  },

  scroll() { this.body.scrollTop = this.body.scrollHeight; },

  botSay(html) {
    const el = document.createElement("div");
    el.className = "msg msg-bot";
    el.innerHTML = html;
    this.body.appendChild(el);
    this.scroll();
  },

  userSays(text) {
    const el = document.createElement("div");
    el.className = "msg msg-user";
    el.textContent = text;
    this.body.appendChild(el);
    this.scroll();
    this.setChips([]);
  },

  setChips(list) {
    this.chips.innerHTML = "";
    list.forEach(c => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-chip";
      btn.textContent = c.label;
      if (c.disabled) btn.disabled = true;
      btn.addEventListener("click", () => {
        if (c.disabled) return;
        this.userSays(c.label);
        c.action();
      });
      this.chips.appendChild(btn);
    });
  },

  showIdleChips() {
    this.setChips([
      { label: "Book an appointment", action: () => this.startBooking() },
      { label: "Prices", action: () => this.answerPrices() },
      { label: "Opening hours", action: () => this.answerHours() },
      { label: "Where are you?", action: () => this.answerAddress() }
    ]);
  },

  reply(fn) { setTimeout(fn, 420); },

  /* ---------- free-text questions ---------- */
  answerHours() {
    this.reply(() => {
      this.botSay("We are open <strong>Monday to Saturday, 9:00 AM – 6:00 PM</strong>. We are closed on Sundays. The receptionist (me) can still book you in any time, day or night.");
      this.showIdleChips();
    });
  },

  answerPrices() {
    this.reply(() => {
      const items = SERVICES.map(s => `<li>${s.label} — ${s.price}</li>`).join("");
      this.botSay(`Here are our common treatments:<ul class="msg-list">${items}</ul>`);
      this.setChips([
        { label: "Book an appointment", action: () => this.startBooking() },
        { label: "Opening hours", action: () => this.answerHours() }
      ]);
    });
  },

  answerAddress() {
    this.reply(() => {
      this.botSay("You will find us at <strong>2410 South Congress Ave, Suite B, Austin, TX 78704</strong>. There is free parking behind the building — come in through the Annie Street entrance.");
      this.showIdleChips();
    });
  },

  /* Human courtesy, same as the voice receptionist: greetings are
     answered warmly, in kind — then the booking question comes back. */
  matchSocial(t) {
    if (/(how are you|how's it going|how is it going|how do you do)/.test(t)) return "howareyou";
    if (/(thank you|thanks a lot|thanks)/.test(t)) return "thanks";
    if (/(your name|who are you)/.test(t)) return "who";
    if (/(\bhello\b|\bhi\b|\bhey\b|good morning|good afternoon|good evening)/.test(t)) return "greeting";
    return null;
  },

  answerSocial(kind, rawText) {
    const lines = {
      howareyou: "I'm very well, thank you so much for asking — I hope you're doing well too.",
      thanks: "You're most welcome — it's always a pleasure to help.",
      who: "I'm the BrightSmile receptionist — I look after the appointments here, and I can book yours in under a minute.",
      greeting: "Hello! A very warm welcome to BrightSmile Dental."
    };
    let line = lines[kind] || lines.greeting;
    const step = this.step;
    this.reply(() => {
      if (step === "service") {
        this.botSay(line + " Tell me — what treatment do you need?");
        this.setChips(SERVICES.map(s => ({ label: s.name, action: () => this.pickService(s.name) })));
      } else if (step === "day" || step === "time") {
        this.botSay(line + " Tap one of the options above and we will keep going.");
      } else if (step === "name") {
        this.botSay(line + " May I have your full name, please?");
      } else if (step === "phone") {
        this.botSay(line + " And the best phone number for your reminder?");
      } else if (step === "confirm") {
        this.botSay(line + " Shall I confirm that booking? Tap “Confirm booking” above, or “Start over” to change anything.");
      } else {
        this.botSay(line + " Would you like to book an appointment, or ask about prices and hours first?");
        this.showIdleChips();
      }
    });
  },

  handleText(text) {
    const t = text.toLowerCase();

    const soc = this.matchSocial(t);
    if (soc && !/(price|cost|hour|open|close|address|where|insurance|doctor|dentist)/.test(t)) {
      const dataStep = this.step === "name" || this.step === "phone";
      if (!dataStep || text.trim().split(/\s+/).length <= 5) { this.answerSocial(soc, text); return; }
    }

    if (this.step === "name") {
      this.draft.name = text.trim();
      this.step = "phone";
      this.reply(() => {
        this.botSay(`Thanks, ${this.escape(this.draft.name.split(" ")[0])}. And the best phone number for your reminder?`);
      });
      return;
    }
    if (this.step === "phone") {
      const digits = text.replace(/\D/g, "");
      if (digits.length < 7) {
        this.reply(() => this.botSay("That number looks a little short — could you check it and send it again?"));
        return;
      }
      this.draft.phone = this.formatPhone(digits);
      this.step = "confirm";
      this.reply(() => this.showConfirm());
      return;
    }
    const isQ = /\?/.test(t) || /^(what|why|how|when|where|who|whom|whose|which|can|could|do|does|did|is|are|was|were|will|would|should|tell me)\b/.test(t.trim());
    const boundary = "I'm sorry — I can only answer questions about the clinic: appointments, treatments, prices and our timings. For anything else, I won't be able to help, I'm afraid. ";
    if (this.step === "service") {
      const svc = SERVICES.find(s => t.includes(s.name.toLowerCase().split(" ")[0]));
      if (svc) { this.pickService(svc.name); return; }
      this.reply(() => this.botSay(isQ
        ? boundary + "Just tap one of the treatments above and we will go from there."
        : "No problem — just tap one of the treatments above and we will go from there."));
      return;
    }
    if (this.step === "day" || this.step === "time") {
      this.reply(() => this.botSay(isQ
        ? boundary + "Tap one of the options above and we will keep going."
        : "Tap one of the options above and we will keep going."));
      return;
    }
    if (this.step === "confirm") {
      if (t.includes("confirm") || t.includes("yes")) { this.confirmBooking(); return; }
      if (t.includes("start over") || t.includes("cancel")) { this.resetFlow(); return; }
      this.reply(() => this.botSay("Shall I confirm that booking? Tap “Confirm booking” above, or “Start over” to change anything."));
      return;
    }

    /* idle questions */
    if (/(book|appointment|schedule|visit)/.test(t)) { this.startBooking(); return; }
    if (/(hour|open|close|sunday|saturday)/.test(t)) { this.answerHours(); return; }
    if (/(price|cost|much|charge|fee)/.test(t)) { this.answerPrices(); return; }
    if (/(where|address|located|parking|directions)/.test(t)) { this.answerAddress(); return; }
    if (/(insurance|insure)/.test(t)) {
      this.reply(() => {
        this.botSay("We work with most major dental insurance plans. Bring your card to your first visit and we will check your cover before any treatment starts — no surprises.");
        this.showIdleChips();
      });
      return;
    }
    if (/(human|person|call|phone|talk)/.test(t)) {
      this.reply(() => {
        this.botSay("Of course — you can reach the clinic on <strong>(512) 555-0142</strong>, Monday to Saturday, 9 AM – 6 PM. Or I can book you in right here if that is easier.");
        this.showIdleChips();
      });
      return;
    }
    if (/(hi|hello|hey)\b/.test(t)) {
      this.reply(() => {
        this.botSay("Hello. Would you like to book an appointment, or ask about prices and hours first?");
        this.showIdleChips();
      });
      return;
    }
    this.reply(() => {
      this.botSay("I can help with bookings, prices, opening hours and directions. For anything medical, Dr. Ruiz's team is best placed — call (512) 555-0142. Shall I book you an appointment?");
      this.showIdleChips();
    });
  },

  /* ---------- booking flow ---------- */
  startBooking() {
    this.draft = {};
    this.step = "service";
    this.reply(() => {
      this.botSay("Happy to book you in. What treatment do you need?");
      this.setChips(SERVICES.map(s => ({
        label: s.name,
        action: () => this.pickService(s.name)
      })));
    });
  },

  pickService(name) {
    this.draft.treatment = name;
    this.step = "day";
    const days = this.openDays();
    this.reply(() => {
      this.botSay(`A ${name.toLowerCase()} — noted. Which day suits you? We are closed on Sundays.`);
      this.setChips(days.map(d => ({
        label: d.label,
        action: () => this.pickDay(d.iso, d.label)
      })));
    });
  },

  openDays() {
    const out = [];
    for (let offset = 0; offset < 9 && out.length < 5; offset++) {
      const iso = dateFromOffset(offset);
      const d = new Date(iso + "T12:00:00");
      if (d.getDay() === 0) continue; /* Sunday closed */
      out.push({ iso: iso, label: dayLabel(iso) });
    }
    return out;
  },

  pickDay(iso, label) {
    this.draft.date = iso;
    this.draft.dayLabel = label;
    this.step = "time";
    const isToday = iso === dateFromOffset(0);
    this.reply(() => {
      this.botSay(`And what time on ${label.toLowerCase().startsWith("today") || label.toLowerCase().startsWith("tomorrow") ? label : fmtDateLong(iso)}?`);
      this.setChips(TIME_SLOTS.map((slot, i) => ({
        label: isToday && i === 1 ? slot + " · booked" : slot,
        disabled: isToday && i === 1,
        action: () => this.pickTime(slot)
      })));
    });
  },

  pickTime(slot) {
    this.draft.time = slot;
    this.step = "name";
    this.reply(() => {
      this.botSay(`${slot} it is. What is your full name, please?`);
    });
  },

  showConfirm() {
    const d = this.draft;
    this.botSay(
      `Here is your booking:<ul class="msg-list">` +
      `<li><strong>${d.treatment}</strong></li>` +
      `<li>${fmtDateLong(d.date)} at ${d.time}</li>` +
      `<li>${this.escape(d.name)} · ${d.phone}</li></ul>` +
      `Shall I confirm it? You will get a reminder the day before.`
    );
    this.setChips([
      { label: "Confirm booking", action: () => this.confirmBooking() },
      { label: "Start over", action: () => this.resetFlow() }
    ]);
  },

  confirmBooking() {
    const d = this.draft;
    Store.addBooking({
      date: d.date, time: d.time, name: d.name,
      phone: d.phone, treatment: d.treatment
    });
    this.step = "done";
    this.reply(() => {
      this.botSay(`All booked, ${this.escape(d.name.split(" ")[0])}. Your ${d.treatment.toLowerCase()} is on <strong>${fmtDateLong(d.date)} at ${d.time}</strong>. We will text a reminder to ${d.phone} the day before. Anything else I can help with?`);
      this.setChips([
        { label: "Book another appointment", action: () => this.startBooking() },
        { label: "Opening hours", action: () => this.answerHours() }
      ]);
    });
    if (typeof refreshDashboard === "function") refreshDashboard();
  },

  resetFlow() {
    this.draft = {};
    this.step = "idle";
    this.reply(() => {
      this.botSay("No problem, I have cleared that. What would you like to do instead?");
      this.showIdleChips();
    });
  },

  formatPhone(digits) {
    if (digits.length === 11 && digits[0] === "1") digits = digits.slice(1);
    if (digits.length === 10) {
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    return digits;
  },

  escape(s) {
    return s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
};
