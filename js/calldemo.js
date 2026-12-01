/* BrightSmile Dental CRM — live call demo.
   The visitor plays the patient on a phone call with the AI receptionist:
   the AI speaks (speechSynthesis) and listens (SpeechRecognition) using the
   browser's built-in Web Speech APIs — free, no keys, no backend.
   Where speech recognition is unavailable or the mic is blocked, the call
   carries on with tap-chips and a text box, exactly like the chat flow.
   A confirmed booking is saved for real and the call is written to the
   AI call logs, just like the chat receptionist does. */

const CallDemo = {
  active: false,
  returnTo: "landing",
  step: "idle",
  draft: {},
  seconds: 0,
  timerId: null,
  bookedDone: false,
  logged: false,
  listening: false,
  recog: null,
  fallback: false,
  ttsReady: false,
  speaking: false,

  els: {},

  /* ---------- open / close ---------- */
  open(from) {
    this.returnTo = from || "landing";
    this.els.overlay = document.getElementById("callOverlay");
    this.els.transcript = document.getElementById("callTranscript");
    this.els.timer = document.getElementById("callTimer");
    this.els.status = document.getElementById("callStatus");
    this.els.chips = document.getElementById("callChips");
    this.els.note = document.getElementById("callNote");
    this.els.input = document.getElementById("callInput");
    this.els.mic = document.getElementById("callMic");

    this.step = "service";
    this.draft = {};
    this.seconds = 0;
    this.bookedDone = false;
    this.logged = false;
    this.listening = false;
    this.fallback = !this.srSupported();
    this.els.transcript.innerHTML = "";
    this.els.chips.innerHTML = "";
    this.els.input.value = "";
    this.els.timer.textContent = "00:00";
    this.setStatus("Connecting…");

    if (this.fallback) {
      this.showNote("Voice input is not available in this browser, so tap an option or type below instead — the receptionist will still speak its replies.");
      this.els.mic.classList.add("is-off");
    } else {
      this.els.note.hidden = true;
      this.els.mic.classList.remove("is-off");
    }

    this.prepareTts();
    this.els.overlay.hidden = false;
    document.body.style.overflow = "hidden";
    this.active = true;

    this.timerId = setInterval(() => {
      this.seconds += 1;
      this.els.timer.textContent = this.fmtDuration(this.seconds);
    }, 1000);

    /* Voices can arrive a moment after the call opens on a real phone —
       give them a brief chance so the greeting is spoken, not skipped. */
    let started = false;
    const start = () => {
      if (started || !this.active) return;
      started = true;
      this.speak(
        "Hello, thank you for calling BrightSmile Dental. I am the AI receptionist, and I can book your appointment in under a minute. What treatment do you need?",
        () => this.showServiceChips()
      );
    };
    if (this.ttsReady || !("speechSynthesis" in window)) {
      start();
    } else {
      const iv = setInterval(() => { if (this.ttsReady) { clearInterval(iv); start(); } }, 100);
      setTimeout(() => { clearInterval(iv); start(); }, 900);
    }
  },

  endCall() {
    if (!this.active) return;
    this.active = false;
    if (this.timerId) { clearInterval(this.timerId); this.timerId = null; }
    this.stopListening();
    if ("speechSynthesis" in window) { try { speechSynthesis.cancel(); } catch (e) {} }
    this.speaking = false;

    if (!this.logged) {
      Store.addCallLog({
        name: this.draft.name || "Demo caller",
        outcome: "Demo call — no booking",
        note: `Live call demo — ended after ${this.fmtDuration(this.seconds)}, no booking made`,
        source: "Live call demo"
      });
      this.logged = true;
    }

    this.els.overlay.hidden = true;
    document.body.style.overflow = "";
    if (typeof refreshDashboard === "function") refreshDashboard();
  },

  /* ---------- speech out (AI voice) ---------- */
  srSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  },

  prepareTts() {
    this.ttsReady = false;
    if (!("speechSynthesis" in window)) return;
    const check = () => {
      const vs = speechSynthesis.getVoices();
      if (vs && vs.length) this.ttsReady = true;
    };
    check();
    if (!this.ttsReady && speechSynthesis.addEventListener) {
      speechSynthesis.addEventListener("voiceschanged", check, { once: true });
    }
  },

  pickVoice() {
    try {
      const vs = speechSynthesis.getVoices();
      return vs.find(v => /^en[-_]US$/i.test(v.lang)) ||
             vs.find(v => /^en[-_]US/i.test(v.lang)) ||
             vs.find(v => /^en/i.test(v.lang)) || null;
    } catch (e) { return null; }
  },

  /* Show the AI line, speak it, then run `after` (chips + listening). */
  speak(text, after) {
    this.addLine("ai", text);
    this.setStatus("Speaking…");
    if (!("speechSynthesis" in window)) {
      this.setStatus(this.fallback ? "Type or tap below" : "On call");
      if (after) setTimeout(after, 400);
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      this.speaking = false;
      if (this.active && after) after();
      else if (this.active) this.beginListening();
    };
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = this.pickVoice();
      if (v) u.voice = v;
      u.lang = "en-US";
      u.rate = 1;
      u.onend = finish;
      u.onerror = finish;
      this.speaking = true;
      speechSynthesis.speak(u);
      /* Backstop: if no voice is installed (e.g. headless), onend may never
         fire — carry the call on with the transcript instead of hanging. */
      const wait = this.ttsReady ? Math.min(12000, 1500 + text.length * 95) : 2600;
      setTimeout(finish, wait);
    } catch (e) {
      this.speaking = false;
      if (after) setTimeout(after, 400);
    }
  },

  /* ---------- speech in (caller voice) ---------- */
  beginListening() {
    if (!this.active || this.fallback || this.listening) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { this.enableFallback(""); return; }
    let rec;
    try {
      rec = new SR();
    } catch (e) { this.enableFallback(""); return; }
    this.recog = rec;
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = ev => {
      const text = ev.results[0][0].transcript.trim();
      this.listening = false;
      this.els.mic.classList.remove("is-listening");
      if (text) this.handleInput(text);
    };
    rec.onerror = ev => {
      this.listening = false;
      this.els.mic.classList.remove("is-listening");
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        this.enableFallback("The microphone is blocked, so tap an option or type below instead — the call can carry on.");
      } else if (this.active) {
        this.setStatus("Tap the microphone and speak, or use the options below");
      }
    };
    rec.onend = () => {
      this.listening = false;
      this.els.mic.classList.remove("is-listening");
    };
    try {
      rec.start();
      this.listening = true;
      this.els.mic.classList.add("is-listening");
      this.setStatus("Listening… speak now");
    } catch (e) { /* already running — ignore */ }
  },

  stopListening() {
    if (this.recog) {
      try { this.recog.abort(); } catch (e) {}
      this.recog = null;
    }
    this.listening = false;
    if (this.els.mic) this.els.mic.classList.remove("is-listening");
  },

  enableFallback(msg) {
    this.fallback = true;
    this.stopListening();
    if (msg) this.showNote(msg);
    if (this.els.mic) this.els.mic.classList.add("is-off");
    this.setStatus("Type or tap below");
  },

  onMic() {
    if (!this.active) return;
    if (this.fallback || !this.srSupported()) {
      this.els.input.focus();
      return;
    }
    if (this.listening) { this.stopListening(); this.setStatus("On call"); return; }
    if (this.speaking && "speechSynthesis" in window) {
      try { speechSynthesis.cancel(); } catch (e) {}
      this.speaking = false;
    }
    this.beginListening();
  },

  /* ---------- transcript / chips ---------- */
  addLine(who, text) {
    const wrap = document.createElement("div");
    wrap.className = "call-line " + (who === "ai" ? "call-line-ai" : "call-line-caller");
    const label = document.createElement("span");
    label.className = "call-who";
    label.textContent = who === "ai" ? "Receptionist" : "You";
    const p = document.createElement("p");
    p.textContent = text;
    wrap.appendChild(label);
    wrap.appendChild(p);
    this.els.transcript.appendChild(wrap);
    this.els.transcript.scrollTop = this.els.transcript.scrollHeight;
  },

  callerSays(text) {
    this.stopListening();
    this.addLine("caller", text);
    this.setChips([]);
  },

  setChips(list) {
    this.els.chips.innerHTML = "";
    list.forEach(c => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-chip";
      btn.textContent = c.label;
      if (c.disabled) btn.disabled = true;
      btn.addEventListener("click", () => {
        if (c.disabled || !this.active) return;
        this.callerSays(c.label);
        c.action();
      });
      this.els.chips.appendChild(btn);
    });
    if (!this.fallback) this.beginListeningSoon();
  },

  /* After chips are shown following an AI line, start listening shortly. */
  beginListeningSoon() {
    if (this.fallback || !this.active) return;
    setTimeout(() => { if (this.active && !this.speaking) this.beginListening(); }, 250);
  },

  setStatus(text) { if (this.els.status) this.els.status.textContent = text; },

  showNote(text) {
    this.els.note.textContent = text;
    this.els.note.hidden = false;
  },

  /* ---------- the booking conversation ---------- */
  showServiceChips() {
    this.setChips(SERVICES.map(s => ({
      label: s.name,
      action: () => this.pickService(s.name)
    })));
  },

  pickService(name) {
    this.draft.treatment = name;
    this.step = "day";
    this.speak(`A ${name.toLowerCase()} — noted. Which day suits you? We are closed on Sundays.`, () => {
      this.setChips(Receptionist.openDays().map(d => ({
        label: d.label,
        action: () => this.pickDay(d.iso, d.label)
      })));
    });
  },

  pickDay(iso, label) {
    this.draft.date = iso;
    this.draft.dayLabel = label;
    this.step = "time";
    const when = (label.toLowerCase().startsWith("today") || label.toLowerCase().startsWith("tomorrow"))
      ? label : fmtDateLong(iso);
    this.speak(`And what time on ${when}?`, () => this.showTimeChips());
  },

  showTimeChips() {
    const isToday = this.draft.date === dateFromOffset(0);
    this.setChips(TIME_SLOTS.map((slot, i) => ({
      label: isToday && i === 1 ? slot + " · booked" : slot,
      disabled: isToday && i === 1,
      action: () => this.pickTime(slot)
    })));
  },

  pickTime(slot) {
    const isToday = this.draft.date === dateFromOffset(0);
    if (isToday && slot === TIME_SLOTS[1]) {
      this.speak(`I'm sorry, ${slot} is already taken today. I still have ${this.otherSlots(slot)} open.`, () => this.showTimeChips());
      return;
    }
    this.draft.time = slot;
    this.step = "name";
    this.speak(`${slot} — lovely. What is your full name, please?`, () => this.setChips([]));
  },

  otherSlots(except) {
    const list = TIME_SLOTS.filter(s => s !== except);
    return list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
  },

  pickName(raw) {
    const name = this.cleanName(raw);
    if (name.length < 2) {
      this.speak("Sorry, I didn't catch your name. Could you say it once more?", () => this.setChips([]));
      return;
    }
    this.draft.name = name;
    this.step = "phone";
    this.speak(`Thanks, ${name.split(" ")[0]}. And the best phone number for your reminder?`, () => this.setChips([]));
  },

  pickPhone(raw) {
    const digits = this.extractDigits(raw);
    if (digits.length < 7) {
      this.speak("That number looks a little short — could you say it once more?", () => this.setChips([]));
      return;
    }
    this.draft.phone = Receptionist.formatPhone(digits);
    this.step = "confirm";
    const d = this.draft;
    this.speak(
      `Let me check I have this right. A ${d.treatment.toLowerCase()} on ${fmtDateLong(d.date)} at ${d.time}, for ${d.name}, phone ${d.phone}. Shall I book it?`,
      () => this.setChips([
        { label: "Confirm booking", action: () => this.confirmBooking() },
        { label: "Start over", action: () => this.startOver() }
      ])
    );
  },

  confirmBooking() {
    const d = this.draft;
    Store.addBooking({
      date: d.date, time: d.time, name: d.name,
      phone: d.phone, treatment: d.treatment, source: "Live call"
    });
    Store.addCallLog({
      name: d.name,
      outcome: "Booked",
      note: `Live call demo — booked a ${d.treatment.toLowerCase()} for ${dayLabel(d.date)} at ${d.time}`,
      source: "Live call demo"
    });
    this.logged = true;
    this.bookedDone = true;
    this.step = "done";
    if (typeof refreshDashboard === "function") refreshDashboard();
    this.speak(
      `All booked, ${d.name.split(" ")[0]}. Your ${d.treatment.toLowerCase()} is on ${fmtDateLong(d.date)} at ${d.time}. We will text a reminder to ${d.phone} the day before. Thank you for calling BrightSmile Dental. Goodbye.`,
      () => { this.setChips([]); setTimeout(() => this.endCall(), 900); }
    );
  },

  startOver() {
    this.draft = {};
    this.step = "service";
    this.speak("No problem — let's start again. What treatment do you need?", () => this.showServiceChips());
  },

  /* ---------- spoken / typed input parsing ---------- */
  handleInput(text) {
    if (!this.active) return;
    this.callerSays(text);
    const t = text.toLowerCase().trim();

    if (/(goodbye|bye|hang up|end (the )?call|that'?s all|nothing else)/.test(t) && this.step !== "confirm") {
      this.step = "done";
      this.speak("Thank you for calling BrightSmile Dental. Goodbye.", () => {
        this.setChips([]);
        setTimeout(() => this.endCall(), 900);
      });
      return;
    }

    if (this.step === "service") {
      const svc = this.parseService(t);
      if (svc) { this.pickService(svc); return; }
      if (/(hour|open|close|sunday)/.test(t)) {
        this.speak("We are open Monday to Saturday, 9 AM to 6 PM, and closed on Sundays. Now, what treatment do you need?", () => this.showServiceChips());
        return;
      }
      if (/(price|cost|much|charge)/.test(t)) {
        const items = SERVICES.map(s => `${s.label}, ${s.price}`).join("; ");
        this.speak(`Our prices are: ${items}. Which treatment would you like to book?`, () => this.showServiceChips());
        return;
      }
      if (/(book|appointment|schedule|visit)/.test(t)) {
        this.speak("Of course. What treatment do you need?", () => this.showServiceChips());
        return;
      }
      this.speak("Sorry, I didn't catch that. You can say cleaning, filling, whitening, root canal, implant consult or braces consult.", () => this.showServiceChips());
      return;
    }

    if (this.step === "day") {
      if (/\bsunday\b/.test(t)) {
        this.speak("We are closed on Sundays, I'm afraid. We are open Monday to Saturday — which day suits you?", () => {
          this.setChips(Receptionist.openDays().map(d => ({
            label: d.label,
            action: () => this.pickDay(d.iso, d.label)
          })));
        });
        return;
      }
      const day = this.parseDay(t);
      if (day) { this.pickDay(day.iso, day.label); return; }
      this.speak("Sorry — you can say today, tomorrow, or a day like Friday.", () => {
        this.setChips(Receptionist.openDays().map(d => ({
          label: d.label,
          action: () => this.pickDay(d.iso, d.label)
        })));
      });
      return;
    }

    if (this.step === "time") {
      const slot = this.parseTime(t);
      if (slot) { this.pickTime(slot); return; }
      this.speak("Sorry — what time suits you? For example, ten thirty AM, or two PM.", () => this.showTimeChips());
      return;
    }

    if (this.step === "name") { this.pickName(text); return; }
    if (this.step === "phone") { this.pickPhone(text); return; }

    if (this.step === "confirm") {
      if (/(start over|cancel|change|no\b|nope|wrong)/.test(t)) { this.startOver(); return; }
      if (/(yes|yeah|yep|confirm|sure|ok|okay|book it|go ahead|correct|right)/.test(t)) { this.confirmBooking(); return; }
      this.speak("Shall I book it? Just say yes, or start over.", () => this.setChips([
        { label: "Confirm booking", action: () => this.confirmBooking() },
        { label: "Start over", action: () => this.startOver() }
      ]));
      return;
    }
  },

  parseService(t) {
    if (/(clean|check)/.test(t)) return "Cleaning";
    if (/(fill)/.test(t)) return "Filling";
    if (/(whiten|white)/.test(t)) return "Whitening";
    if (/(root|canal)/.test(t)) return "Root Canal";
    if (/(implant)/.test(t)) return "Implant consult";
    if (/(brace|orthodont)/.test(t)) return "Braces consult";
    const svc = SERVICES.find(s => t.includes(s.name.toLowerCase().split(" ")[0]));
    return svc ? svc.name : null;
  },

  parseDay(t) {
    const days = Receptionist.openDays();
    if (/\btoday\b/.test(t)) {
      const hit = days.find(d => d.iso === dateFromOffset(0));
      if (hit) return hit;
      return { iso: dateFromOffset(0), label: "Today" };
    }
    if (/\btomorrow\b/.test(t)) {
      const hit = days.find(d => d.iso === dateFromOffset(1));
      if (hit) return hit;
      return { iso: dateFromOffset(1), label: "Tomorrow" };
    }
    const names = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    for (let w = 0; w < 7; w++) {
      if (new RegExp("\\b" + names[w] + "\\b").test(t)) {
        if (w === 0) return null; /* Sunday handled by caller */
        const todayDow = new Date(dateFromOffset(0) + "T12:00:00").getDay();
        let delta = (w - todayDow + 7) % 7;
        if (delta === 0 && /\bnext\b/.test(t)) delta = 7;
        const iso = dateFromOffset(delta);
        const hit = days.find(d => d.iso === iso);
        return hit || { iso: iso, label: dayLabel(iso) };
      }
    }
    const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
    const m = t.match(new RegExp("\\b(" + months.join("|") + ")\\s+(\\d{1,2})"));
    if (m) {
      const month = months.indexOf(m[1]);
      const now = new Date();
      let d = new Date(now.getFullYear(), month, parseInt(m[2], 10));
      if (d < new Date(dateFromOffset(0) + "T12:00:00")) d.setFullYear(now.getFullYear() + 1);
      if (d.getDay() !== 0) {
        const iso = d.toISOString().slice(0, 10);
        return { iso: iso, label: dayLabel(iso) };
      }
    }
    for (const d of days) {
      if (t.includes(d.label.toLowerCase())) return d;
    }
    return null;
  },

  parseTime(t) {
    const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
    let hour = null, minute = 0, ampm = null;

    if (/\bnoon\b/.test(t)) return "12:00 PM";
    if (/(a\.?m\.?|p\.?m\.?)\b/.test(t)) ampm = /p/.test(t.match(/(a\.?m\.?|p\.?m\.?)\b/)[0]) ? "PM" : "AM";

    const digital = t.match(/(\d{1,2})(?::(\d{2}))?/);
    if (digital) {
      hour = parseInt(digital[1], 10);
      if (digital[2]) minute = parseInt(digital[2], 10);
    } else {
      const half = t.match(/half past (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)/);
      if (half) { hour = NUM[half[1]]; minute = 30; }
      else {
        for (const w of Object.keys(NUM)) {
          if (new RegExp("\\b" + w + "\\b").test(t)) { hour = NUM[w]; break; }
        }
        if (/\bthirty\b/.test(t)) minute = 30;
        if (/\bfifteen\b/.test(t)) minute = 15;
      }
    }
    if (hour === null || hour < 1 || hour > 12) return null;

    const wanted = TIME_SLOTS.filter(slot => {
      const m = slot.match(/(\d{1,2}):(\d{2}) (AM|PM)/);
      const sh = parseInt(m[1], 10), sm = parseInt(m[2], 10), sap = m[3];
      if (sm !== minute || sh !== hour) return false;
      if (ampm && sap !== ampm) return false;
      return true;
    });
    return wanted.length ? wanted[0] : null;
  },

  cleanName(raw) {
    let name = raw.replace(/[.!?]+$/g, "").trim();
    name = name.replace(/^(my name is|this is|i am|i'm|it is|it's|name is|the name is)\s+/i, "");
    name = name.replace(/\s+/g, " ").trim();
    return name.split(" ").map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(" ");
  },

  extractDigits(raw) {
    const WORDS = { zero: "0", oh: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9" };
    const tokens = raw.toLowerCase().split(/[\s,.-]+/).filter(Boolean);
    let out = "";
    tokens.forEach(tok => {
      if (/^\d+$/.test(tok)) out += tok;
      else if (WORDS[tok] !== undefined) out += WORDS[tok];
    });
    if (out.length >= 7) return out;
    return raw.replace(/\D/g, "");
  },

  fmtDuration(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  },

  /* ---------- wiring ---------- */
  mount() {
    const form = document.getElementById("callForm");
    if (form) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        const input = document.getElementById("callInput");
        const text = input.value.trim();
        if (!text) return;
        input.value = "";
        this.handleInput(text);
      });
    }
    const mic = document.getElementById("callMic");
    if (mic) mic.addEventListener("click", () => this.onMic());
    const end = document.getElementById("callEnd");
    if (end) end.addEventListener("click", () => this.endCall());
  }
};
