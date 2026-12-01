/* BrightSmile Dental CRM — WhatsApp Chats section.
   Chat list on the left, conversation pane on the right.
   The owner can reply; the patient answers with a short auto-reply. */

let activeChatId = "maria";

function renderWhatsApp() {
  const page = document.getElementById("page-whatsapp");
  const chats = Store.state.chats;
  const active = chats.find(c => c.id === activeChatId) || chats[0];

  const list = chats.map(c => `
    <button class="wa-chat-item ${c.id === active.id ? "is-active" : ""}" data-chat="${c.id}">
      <span class="avatar">${initials(c.name)}</span>
      <span class="wa-chat-main">
        <span class="wa-chat-top">
          <span class="wa-chat-name">${c.name}</span>
          <span class="wa-chat-time">${c.time}</span>
        </span>
        <span class="wa-chat-preview">${c.preview}</span>
      </span>
      ${c.unread ? '<span class="wa-unread" aria-label="Unread"></span>' : ""}
    </button>`).join("");

  const thread = active.messages.map(m => `
    ${m.day ? `<span class="wa-day">${m.day}</span>` : ""}
    <div class="bubble ${m.from === "clinic" ? "bubble-out" : "bubble-in"}">
      ${m.text}
      <span class="bubble-time">${m.time}</span>
    </div>`).join("");

  page.innerHTML = `
    <div class="wa-shell">
      <div class="wa-list">
        <div class="wa-list-head">
          <h2>WhatsApp chats</h2>
          <p>Handled by the AI receptionist</p>
        </div>
        ${list}
      </div>
      <div class="wa-pane">
        <div class="wa-pane-head">
          <span class="avatar">${initials(active.name)}</span>
          <div class="row-main">
            <p class="row-name">${active.name}</p>
            <p class="row-sub">${active.phone}</p>
          </div>
          <span class="chip chip-green">Receptionist active</span>
        </div>
        <div class="wa-thread" id="waThread">${thread}</div>
        <form class="wa-compose" id="waCompose">
          <input id="waInput" type="text" placeholder="Reply as the clinic" aria-label="Reply as the clinic" autocomplete="off">
          <button class="wa-send" type="submit" aria-label="Send reply">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
          </button>
        </form>
      </div>
    </div>`;

  page.querySelectorAll(".wa-chat-item").forEach(btn => {
    btn.addEventListener("click", () => {
      activeChatId = btn.dataset.chat;
      const chat = Store.state.chats.find(c => c.id === activeChatId);
      if (chat) { chat.unread = false; Store.save(); }
      renderWhatsApp();
      updateNavCounts();
    });
  });

  const threadEl = page.querySelector("#waThread");
  threadEl.scrollTop = threadEl.scrollHeight;

  page.querySelector("#waCompose").addEventListener("submit", e => {
    e.preventDefault();
    const input = page.querySelector("#waInput");
    const text = input.value.trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    active.messages.push({ from: "clinic", text: text, time: now });
    active.preview = text;
    active.time = "Now";
    Store.save();
    renderWhatsApp();
    setTimeout(() => {
      active.messages.push({ from: "patient", text: "Thank you, that works for me.", time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) });
      Store.save();
      if (activeChatId === active.id) renderWhatsApp();
    }, 1400);
  });
}
