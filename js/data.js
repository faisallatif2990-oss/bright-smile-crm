/* BrightSmile Dental CRM — sample data.
   Dates are stored as day offsets from "today" and converted to real
   dates when the app loads, so Today / Next 7 days always make sense. */

const CLINIC = {
  name: "BrightSmile Dental",
  doctor: "Dr. Elena Ruiz, DDS",
  address: "2410 South Congress Ave, Suite B, Austin, TX 78704",
  phone: "(512) 555-0142",
  hours: "Mon–Sat 9:00 AM – 6:00 PM · Closed Sunday"
};

const SERVICES = [
  { name: "Cleaning", label: "Cleaning & check-up", price: "$89" },
  { name: "Filling", label: "Filling", price: "from $140" },
  { name: "Whitening", label: "Teeth whitening", price: "$249" },
  { name: "Root Canal", label: "Root canal", price: "from $650" },
  { name: "Implant consult", label: "Implant consult", price: "Free" },
  { name: "Braces consult", label: "Braces consult", price: "Free" }
];

const TIME_SLOTS = ["9:00 AM", "10:30 AM", "12:00 PM", "2:00 PM", "3:30 PM", "5:00 PM"];

function dateFromOffset(offset) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

function fmtDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function fmtDateLong(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

function dayLabel(iso) {
  const today = dateFromOffset(0);
  const tomorrow = dateFromOffset(1);
  if (iso === today) return "Today";
  if (iso === tomorrow) return "Tomorrow";
  return fmtDate(iso);
}

function initials(name) {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
}

function seedState() {
  const patients = [
    { name: "Sarah Mitchell",  phone: "(512) 555-0148", treatment: "Cleaning",       status: "Confirmed",     last: "Sep 12, 2026" },
    { name: "James Carter",    phone: "(512) 555-0119", treatment: "Implant",        status: "Confirmed",     last: "Oct 3, 2026" },
    { name: "Maria Gonzalez",  phone: "(512) 555-0173", treatment: "Whitening",      status: "New",           last: "—" },
    { name: "David Nguyen",    phone: "(512) 555-0126", treatment: "Root Canal",     status: "Confirmed",     last: "Nov 18, 2026" },
    { name: "Emily Thompson",  phone: "(512) 555-0155", treatment: "Filling",        status: "Due for recall", last: "May 30, 2026" },
    { name: "Michael Brooks",  phone: "(512) 555-0108", treatment: "Braces consult", status: "New",           last: "—" },
    { name: "Jessica Ramirez", phone: "(512) 555-0191", treatment: "Cleaning",       status: "Due for recall", last: "May 22, 2026" },
    { name: "Robert Hayes",    phone: "(512) 555-0134", treatment: "Filling",        status: "Confirmed",     last: "Oct 27, 2026" },
    { name: "Amanda Cole",     phone: "(512) 555-0162", treatment: "Whitening",      status: "Confirmed",     last: "Nov 9, 2026" },
    { name: "Daniel Wright",   phone: "(512) 555-0187", treatment: "Root Canal",     status: "Due for recall", last: "Apr 15, 2026" },
    { name: "Laura Bennett",   phone: "(512) 555-0111", treatment: "Cleaning",       status: "New",           last: "—" },
    { name: "Kevin Foster",    phone: "(512) 555-0141", treatment: "Implant",        status: "Confirmed",     last: "Nov 21, 2026" },
    { name: "Rachel Kim",      phone: "(512) 555-0179", treatment: "Filling",        status: "Due for recall", last: "Jun 2, 2026" },
    { name: "Tom Alvarez",     phone: "(512) 555-0123", treatment: "Braces consult", status: "Confirmed",     last: "Oct 19, 2026" }
  ];

  const appt = (offset, time, name, treatment, reminder, source) => ({
    date: dateFromOffset(offset), time, name, treatment, reminder, source: source || "front desk"
  });

  const appointments = [
    appt(0, "9:00 AM",  "Sarah Mitchell",  "Cleaning",       "Reminder sent", "AI"),
    appt(0, "10:30 AM", "James Carter",    "Implant",        "Reminder sent", "front desk"),
    appt(0, "12:00 PM", "David Nguyen",    "Root Canal",     "Reminder sent", "AI"),
    appt(0, "2:30 PM",  "Emily Thompson",  "Filling",        "Pending",       "front desk"),
    appt(0, "4:00 PM",  "Amanda Cole",     "Whitening",      "Pending",       "AI"),
    appt(1, "9:30 AM",  "Maria Gonzalez",  "Whitening",      "Reminder sent", "WhatsApp"),
    appt(1, "11:00 AM", "Michael Brooks",  "Braces consult", "Pending",       "AI"),
    appt(1, "3:00 PM",  "Jessica Ramirez", "Cleaning",       "Pending",       "front desk"),
    appt(2, "10:00 AM", "Robert Hayes",    "Filling",        "Pending",       "AI"),
    appt(2, "1:30 PM",  "Kevin Foster",    "Implant",        "Pending",       "front desk"),
    appt(4, "9:00 AM",  "Laura Bennett",   "Cleaning",       "Pending",       "WhatsApp"),
    appt(6, "11:30 AM", "Rachel Kim",      "Filling",        "Pending",       "AI")
  ];

  const call = (day, time, name, outcome, note) => ({ day, time, name, outcome, note });
  const calls = [
    call("Today",     "11:42 AM", "Sarah Mitchell",  "Reminder",         "Confirmed today's 9:00 AM cleaning"),
    call("Today",     "11:15 AM", "Mark Delgado",    "Booked",           "Booked a filling for Thursday 2:00 PM"),
    call("Today",     "10:03 AM", "Emily Thompson",  "Inquiry follow-up","Asked about filling cost, will call back"),
    call("Today",     "9:18 AM",  "Daniel Wright",   "No answer",        "Recall call — no answer, text sent"),
    call("Yesterday", "4:52 PM",  "Jessica Ramirez", "Booked",           "Booked a cleaning for tomorrow 3:00 PM"),
    call("Yesterday", "3:30 PM",  "Tom Alvarez",     "Reminder",         "Confirmed braces consult next week"),
    call("Yesterday", "2:14 PM",  "Laura Bennett",   "Inquiry follow-up","New patient — asked about parking and hours"),
    call("Yesterday", "12:05 PM", "Kevin Foster",    "No answer",        "Implant follow-up — left a voicemail"),
    call("Yesterday", "10:41 AM", "Amanda Cole",     "Booked",           "Booked whitening for today 4:00 PM"),
    call("Yesterday", "9:02 AM",  "Robert Hayes",    "Reminder",         "Confirmed filling appointment Wednesday")
  ];

  const chats = [
    {
      id: "maria", name: "Maria Gonzalez", phone: "(512) 555-0173", time: "10:24 AM", unread: true,
      preview: "See you Saturday at 10:00 AM",
      messages: [
        { from: "patient", text: "Hi, do you have any openings for a cleaning this week?", time: "10:12 AM", day: "Today" },
        { from: "clinic",  text: "Hi Maria, this is the BrightSmile receptionist. A cleaning is $89 and takes about 45 minutes. I have Friday 3:30 PM or Saturday 10:00 AM open — which suits you?", time: "10:13 AM" },
        { from: "patient", text: "Saturday 10 works for me", time: "10:19 AM" },
        { from: "clinic",  text: "Booked — cleaning with Dr. Ruiz on Saturday at 10:00 AM. I will send a reminder the day before. Please bring your insurance card if you have one.", time: "10:20 AM" },
        { from: "patient", text: "Perfect, thank you!", time: "10:24 AM" },
        { from: "clinic",  text: "See you Saturday at 10:00 AM", time: "10:24 AM" }
      ]
    },
    {
      id: "james", name: "James Carter", phone: "(512) 555-0119", time: "9:05 AM", unread: false,
      preview: "Yes, healing looks on track",
      messages: [
        { from: "patient", text: "Morning — quick question, is some swelling normal 3 days after the implant?", time: "8:57 AM", day: "Today" },
        { from: "clinic",  text: "Good morning James. Mild swelling for 3–4 days is normal. Use the cold pack and the rinse Dr. Ruiz gave you. If pain gets worse instead of better, call us straight away on (512) 555-0142.", time: "9:01 AM" },
        { from: "patient", text: "Ok thanks, it is getting better actually", time: "9:04 AM" },
        { from: "clinic",  text: "That is good to hear. We will check everything at your visit today, 10:30 AM.", time: "9:05 AM" },
        { from: "patient", text: "See you then", time: "9:05 AM" }
      ]
    },
    {
      id: "emily", name: "Emily Thompson", phone: "(512) 555-0155", time: "Yesterday", unread: false,
      preview: "2:30 PM works, thank you",
      messages: [
        { from: "clinic",  text: "Hi Emily, a friendly reminder that you are due for a filling check. Would you like to book this week?", time: "11:02 AM", day: "Yesterday" },
        { from: "patient", text: "Hi yes please — but can I come after 2? I work mornings", time: "11:40 AM" },
        { from: "clinic",  text: "Of course. Today I have 2:30 PM or 4:30 PM open for a filling. Which do you prefer?", time: "11:41 AM" },
        { from: "patient", text: "2:30 PM works, thank you", time: "11:47 AM" },
        { from: "clinic",  text: "Done — filling today at 2:30 PM with Dr. Ruiz. A reminder will go out an hour before.", time: "11:48 AM" }
      ]
    },
    {
      id: "david", name: "David Nguyen", phone: "(512) 555-0126", time: "Yesterday", unread: false,
      preview: "Monday 9 AM then, thanks",
      messages: [
        { from: "patient", text: "Are you open on Sunday? My tooth is hurting", time: "6:15 PM", day: "Yesterday" },
        { from: "clinic",  text: "I am sorry you are in pain, David. We are closed on Sundays. The soonest I can offer is Monday 9:00 AM, and for severe pain tonight the ER can help. Shall I book Monday 9:00 AM for you?", time: "6:16 PM" },
        { from: "patient", text: "Monday 9 AM then, thanks", time: "6:20 PM" },
        { from: "clinic",  text: "Booked — root canal review Monday 9:00 AM. If the pain spikes tonight, please do not wait, go to urgent care.", time: "6:21 PM" }
      ]
    },
    {
      id: "rachel", name: "Rachel Kim", phone: "(512) 555-0179", time: "Mon", unread: false,
      preview: "Yes please, book me in",
      messages: [
        { from: "clinic",  text: "Hi Rachel, it has been six months since your last visit — time for a check-up and clean. Shall I book you in?", time: "10:00 AM", day: "Monday" },
        { from: "patient", text: "Yes please, book me in", time: "10:32 AM" },
        { from: "clinic",  text: "Lovely — I have put you down for a filling review at 11:30 AM. You will get a reminder the day before.", time: "10:33 AM" }
      ]
    }
  ];

  return {
    stats: {
      patientsTotal: 49,
      callsTotal: 32,
      callsAnsweredPct: 81,
      callsBooked: 6,
      aiBookedMonth: 18
    },
    funnel: [
      { stage: "Enquiries", value: 86 },
      { stage: "Contacted", value: 74 },
      { stage: "Booked", value: 41 },
      { stage: "Treated", value: 35 },
      { stage: "Review due", value: 12 }
    ],
    revenue: { total: 18420, changeNote: "+8% vs the previous 30 days", bars: [34, 42, 38, 47, 44, 52, 49, 57, 54, 61, 58, 66] },
    patients: patients,
    appointments: appointments,
    calls: calls,
    chats: chats
  };
}
