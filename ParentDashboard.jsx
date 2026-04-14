import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────
   MOCK DATA
───────────────────────────────────────────── */
const STUDENT = {
  name: "Aria Patel",
  class: "Grade 9 · Section B",
  photo: "https://api.dicebear.com/7.x/adventurer/svg?seed=Aria&backgroundColor=b6e3f4",
  grade: "A–",
  gpa: 3.7,
  rank: "4th / 38",
  school: "Greenwood International",
};

const ATTENDANCE = { percent: 82, total: 120, present: 98 };

const SUBJECTS = [
  { name: "Mathematics",   score: 74, max: 100, icon: "📐", color: "#f97316" },
  { name: "Physics",       score: 88, max: 100, icon: "⚛️", color: "#06b6d4" },
  { name: "English",       score: 91, max: 100, icon: "📖", color: "#10b981" },
  { name: "Chemistry",     score: 61, max: 100, icon: "🧪", color: "#ef4444" },
  { name: "History",       score: 79, max: 100, icon: "🏛️", color: "#a78bfa" },
  { name: "Computer Sci.", score: 95, max: 100, icon: "💻", color: "#38bdf8" },
];

const PASSING = 65;

const INSIGHTS = {
  strengths: ["Computer Science", "English", "Physics"],
  weak: ["Chemistry (below benchmark)", "Mathematics (borderline)"],
  trend: "improving",
};

const RECOMMENDATIONS = [
  { subject: "Chemistry",   icon: "🧪", tip: "Schedule 3 extra practice sessions before mid-term. Focus on organic reactions and periodic trends.", priority: "high",   color: "#ef4444" },
  { subject: "Mathematics", icon: "📐", tip: "Work through algebra problem sets daily. Khan Academy Unit 4 is highly recommended.", priority: "medium", color: "#f59e0b" },
  { subject: "Physics",     icon: "⚛️", tip: "Keep the momentum! Consider joining the Science Olympiad club to deepen concepts.", priority: "low",    color: "#10b981" },
];

const NOTIFICATIONS = [
  { id: 1, type: "warning", text: "Chemistry test score posted: 61/100",             time: "2h ago", icon: "⚠️", dot: "#f59e0b" },
  { id: 2, type: "info",    text: "Parent–teacher meeting confirmed for Apr 26",      time: "5h ago", icon: "📅", dot: "#38bdf8" },
  { id: 3, type: "success", text: "Computer Science project awarded 'Best in Class'", time: "1d ago", icon: "🏆", dot: "#10b981" },
  { id: 4, type: "info",    text: "Term 2 timetable has been published",              time: "2d ago", icon: "📋", dot: "#38bdf8" },
  { id: 5, type: "warning", text: "Attendance dropped below 85% threshold",           time: "3d ago", icon: "🔔", dot: "#f59e0b" },
];

/* ─────────────────────────────────────────────
   UTILS
───────────────────────────────────────────── */
function getNextLastSaturday() {
  const now = new Date();
  const year = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  const month = (now.getMonth() + 1) % 12;
  const lastDay = new Date(year, month + 1, 0);
  const offset = (lastDay.getDay() + 1) % 7;
  lastDay.setDate(lastDay.getDate() - offset);
  return lastDay;
}

function formatDate(d) {
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

/* ─────────────────────────────────────────────
   ANIMATED NUMBER
───────────────────────────────────────────── */
function AnimatedNumber({ value, duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = value / (duration / 16);
    const id = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(id); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(id);
  }, [value, duration]);
  return <>{display}</>;
}

/* ─────────────────────────────────────────────
   CIRCLE PROGRESS
───────────────────────────────────────────── */
function CircleProgress({ percent }) {
  const r = 52, cx = 64, cy = 64;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  const color = percent > 85 ? "#10b981" : percent >= 70 ? "#f59e0b" : "#ef4444";
  const label = percent > 85 ? "Excellent" : percent >= 70 ? "At Risk" : "Critical";

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: 128, height: 128 }}>
        <svg width="128" height="128" viewBox="0 0 128 128"
          style={{ filter: `drop-shadow(0 0 16px ${color}44)` }}>
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={color} stopOpacity="0.5" />
            </linearGradient>
          </defs>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
          <circle cx={cx} cy={cy} r={r} fill="none"
            stroke="url(#ringGrad)" strokeWidth="10"
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round" transform="rotate(-90 64 64)"
            style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black" style={{ color }}>{percent}%</span>
          <span className="text-[10px] font-bold uppercase tracking-widest mt-0.5"
            style={{ color: "rgba(255,255,255,0.3)" }}>{label}</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   SUBJECT BAR
───────────────────────────────────────────── */
function SubjectBar({ name, score, max, icon, color, benchmark, index }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setW((score / max) * 100), 100 + index * 80);
    return () => clearTimeout(t);
  }, [score, max, index]);
  const bpct = (benchmark / max) * 100;
  const below = score < benchmark;

  return (
    <div className="group flex items-center gap-3 py-2 px-3 rounded-2xl transition-all duration-200 hover:bg-white/5 cursor-default">
      <span className="text-xl w-8 text-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-semibold truncate" style={{ color: "rgba(255,255,255,0.65)" }}>{name}</span>
          <span className="text-sm font-black ml-2 flex-shrink-0" style={{ color: below ? "#ef4444" : color }}>{score}</span>
        </div>
        <div className="relative h-2 rounded-full overflow-visible" style={{ background: "rgba(255,255,255,0.07)" }}>
          <div className="absolute top-0 left-0 h-full rounded-full"
            style={{
              width: `${w}%`,
              background: below
                ? "linear-gradient(90deg,#ef444488,#ef4444)"
                : `linear-gradient(90deg,${color}88,${color})`,
              transition: "width 0.9s cubic-bezier(.4,0,.2,1)",
              boxShadow: `0 0 8px ${color}55`,
            }} />
          <div className="absolute top-[-4px] bottom-[-4px] w-0.5 rounded-full z-10"
            style={{ left: `${bpct}%`, background: "rgba(251,191,36,0.85)", boxShadow: "0 0 6px #fbbf2466" }} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   TREND BADGE
───────────────────────────────────────────── */
function TrendBadge({ trend }) {
  const map = {
    improving: { label: "↑ Improving", bg: "rgba(16,185,129,0.15)", color: "#10b981", border: "rgba(16,185,129,0.3)" },
    stable:    { label: "→ Stable",    bg: "rgba(56,189,248,0.15)", color: "#38bdf8", border: "rgba(56,189,248,0.3)" },
    declining: { label: "↓ Declining", bg: "rgba(239,68,68,0.15)",  color: "#ef4444", border: "rgba(239,68,68,0.3)" },
  };
  const s = map[trend] || map.stable;
  return (
    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border"
      style={{ background: s.bg, color: s.color, borderColor: s.border }}>
      {s.label}
    </span>
  );
}

/* ─────────────────────────────────────────────
   PRIORITY BADGE
───────────────────────────────────────────── */
function PriorityBadge({ priority }) {
  const map = {
    high:   { bg: "rgba(239,68,68,0.15)",  color: "#ef4444", border: "rgba(239,68,68,0.3)" },
    medium: { bg: "rgba(245,158,11,0.15)", color: "#f59e0b", border: "rgba(245,158,11,0.3)" },
    low:    { bg: "rgba(16,185,129,0.15)", color: "#10b981", border: "rgba(16,185,129,0.3)" },
  };
  const s = map[priority];
  return (
    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
      style={{ background: s.bg, color: s.color, borderColor: s.border }}>
      {priority}
    </span>
  );
}

/* ─────────────────────────────────────────────
   STAT CARD
───────────────────────────────────────────── */
function StatCard({ label, value, icon, color }) {
  return (
    <div className="glass-card rounded-2xl p-4 flex items-center gap-3">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: `${color}18`, border: `1px solid ${color}33` }}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>{label}</p>
        <p className="text-lg font-black mt-0.5 text-white">{value}</p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   SECTION HEADER
───────────────────────────────────────────── */
function SectionHeader({ icon, title, right }) {
  return (
    <div className="flex items-center justify-between mb-1">
      <div className="flex items-center gap-2">
        <span className="text-base">{icon}</span>
        <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">{title}</h2>
      </div>
      {right && <div>{right}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────
   STAT PILL
───────────────────────────────────────────── */
function StatPill({ icon, label }) {
  return (
    <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
      style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.65)", border: "1px solid rgba(255,255,255,0.1)" }}>
      {icon} {label}
    </span>
  );
}

/* ─────────────────────────────────────────────
   MEETING MODAL
───────────────────────────────────────────── */
function MeetingModal({ onClose }) {
  const meetingDate = getNextLastSaturday();
  const [confirmed, setConfirmed] = useState(false);
  const [time, setTime] = useState("10:00");
  const [mode, setMode] = useState("in-person");

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(12px)" }}>
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden modal-enter"
        style={{
          background: "linear-gradient(145deg,#111827,#0a0f1e)",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(99,102,241,0.1)",
        }}>
        {/* Drag pill */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.2)" }} />
        </div>

        {/* Modal header */}
        <div className="px-6 pt-5 pb-5 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg,rgba(99,102,241,0.25),rgba(139,92,246,0.15))", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-20"
            style={{ background: "radial-gradient(circle,#8b5cf6,transparent)", transform: "translate(30%,-30%)" }} />
          <div className="relative flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: "#a5b4fc" }}>Monthly Recurring</p>
              <h2 className="text-2xl font-black text-white leading-tight">Parent–Teacher<br/>Meeting</h2>
            </div>
            <button onClick={onClose}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:bg-white/10"
              style={{ color: "rgba(255,255,255,0.4)" }}>✕</button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Date block */}
          <div className="rounded-2xl p-4 flex items-start gap-3"
            style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.22)" }}>
            <span className="text-2xl mt-0.5">📅</span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "#a5b4fc" }}>Scheduled Date</p>
              <p className="font-bold text-white text-sm leading-snug">{formatDate(meetingDate)}</p>
              <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>Recurs every last Saturday</p>
            </div>
          </div>

          {/* Mode */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.35)" }}>Meeting Mode</p>
            <div className="grid grid-cols-2 gap-2">
              {["in-person", "virtual"].map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className="py-3 rounded-xl text-xs font-bold capitalize transition-all"
                  style={{
                    background: mode === m ? "rgba(99,102,241,0.25)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${mode === m ? "rgba(99,102,241,0.5)" : "rgba(255,255,255,0.08)"}`,
                    color: mode === m ? "#a5b4fc" : "rgba(255,255,255,0.4)",
                    boxShadow: mode === m ? "0 4px 16px rgba(99,102,241,0.2)" : "none",
                  }}>
                  {m === "in-person" ? "🏫 In-Person" : "💻 Virtual"}
                </button>
              ))}
            </div>
          </div>

          {/* Time */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.35)" }}>Preferred Time</p>
            <input type="time" value={time} onChange={e => setTime(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm font-bold outline-none transition-all"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "white",
                colorScheme: "dark",
              }} />
          </div>

          {/* Teacher */}
          <div className="flex items-center gap-3 p-3 rounded-2xl"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{ background: "rgba(99,102,241,0.18)" }}>👩‍🏫</div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>Class Teacher</p>
              <p className="text-sm font-bold text-white mt-0.5">Ms. Rekha Sharma</p>
            </div>
          </div>

          {/* CTA */}
          {!confirmed ? (
            <button onClick={() => setConfirmed(true)}
              className="w-full py-4 rounded-2xl font-black text-white text-sm transition-all active:scale-95 hover:opacity-90"
              style={{
                background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                boxShadow: "0 8px 24px rgba(99,102,241,0.45)",
              }}>
              Confirm Meeting
            </button>
          ) : (
            <div className="p-4 rounded-2xl flex items-center gap-3"
              style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)" }}>
              <span className="text-2xl">✅</span>
              <div>
                <p className="font-bold text-sm" style={{ color: "#10b981" }}>Meeting Confirmed!</p>
                <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>
                  {formatDate(meetingDate)} at {time} · {mode === "in-person" ? "Room 204" : "Zoom link sent to email"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN DASHBOARD
───────────────────────────────────────────── */
export default function ParentDashboard() {
  const [showMeeting, setShowMeeting] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [hasNew, setHasNew] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [mounted, setMounted] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    const handler = e => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => { clearTimeout(t); document.removeEventListener("mousedown", handler); };
  }, []);

  const meetingDate = getNextLastSaturday();
  const daysUntil = Math.ceil((meetingDate - new Date()) / 86400000);

  const tabs = [
    { id: "overview",    label: "Overview",    icon: "⚡" },
    { id: "performance", label: "Performance", icon: "📊" },
    { id: "insights",    label: "Insights",    icon: "🧠" },
    { id: "updates",     label: "Updates",     icon: "🔔" },
  ];

  const show = id => ["overview", id].includes(activeTab);

  return (
    <div className="min-h-screen" style={{ background: "#07090f", fontFamily: "'Plus Jakarta Sans', 'DM Sans', sans-serif" }}>

      {/* ── Ambient Background ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div style={{ position: "absolute", top: -200, left: -100, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(99,102,241,0.18),transparent 70%)", filter: "blur(40px)", animation: "orb1 14s ease-in-out infinite" }} />
        <div style={{ position: "absolute", top: "35%", right: -150, width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle,rgba(139,92,246,0.14),transparent 70%)", filter: "blur(40px)", animation: "orb2 18s ease-in-out infinite" }} />
        <div style={{ position: "absolute", bottom: -100, left: "35%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle,rgba(236,72,153,0.1),transparent 70%)", filter: "blur(40px)", animation: "orb3 22s ease-in-out infinite" }} />
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "radial-gradient(circle at 1px 1px,rgba(255,255,255,0.025) 1px,transparent 0)",
          backgroundSize: "40px 40px",
        }} />
      </div>

      {/* ── Sticky Nav ── */}
      <nav className="sticky top-0 z-40" style={{
        background: "rgba(7,9,15,0.88)",
        backdropFilter: "blur(24px) saturate(180%)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        boxShadow: "0 1px 0 rgba(255,255,255,0.04)",
      }}>
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-white text-sm flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", boxShadow: "0 4px 14px rgba(99,102,241,0.5)" }}>E</div>
            <div className="flex items-baseline gap-2">
              <span className="font-black text-white text-sm tracking-tight">EduConnect</span>
              <span className="hidden sm:block text-xs font-medium" style={{ color: "rgba(255,255,255,0.28)" }}>Parent Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Meeting chip */}
            <button onClick={() => setShowMeeting(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95"
              style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.28)", color: "#a5b4fc" }}>
              <span>📅</span><span>Meet in {daysUntil}d</span>
            </button>

            {/* Bell */}
            <div className="relative" ref={notifRef}>
              <button onClick={() => { setNotifOpen(o => !o); setHasNew(false); }}
                className="relative w-10 h-10 flex items-center justify-center rounded-xl transition-all hover:scale-105 active:scale-95"
                style={{
                  background: notifOpen ? "rgba(99,102,241,0.18)" : "rgba(255,255,255,0.055)",
                  border: `1px solid ${notifOpen ? "rgba(99,102,241,0.35)" : "rgba(255,255,255,0.09)"}`,
                }}>
                <span className="text-base">🔔</span>
                {hasNew && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full border-2"
                  style={{ background: "#ef4444", borderColor: "#07090f" }} />}
              </button>

              {notifOpen && (
                <div className="absolute right-0 w-80 rounded-2xl overflow-hidden notif-enter"
                  style={{ top: "3.25rem", background: "rgba(12,17,30,0.98)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 24px 56px rgba(0,0,0,0.7)" }}>
                  <div className="px-4 py-3 flex justify-between items-center" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    <span className="font-bold text-white text-sm">Notifications</span>
                    <span className="text-xs font-semibold cursor-pointer hover:text-white/70 transition-colors" style={{ color: "#a5b4fc" }}>Mark all read</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                    {NOTIFICATIONS.map(n => (
                      <div key={n.id} className="px-4 py-3 flex gap-3 cursor-pointer hover:bg-white/[0.03] transition-colors">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0 mt-0.5"
                          style={{ background: `${n.dot}18`, border: `1px solid ${n.dot}33` }}>{n.icon}</div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold leading-snug" style={{ color: "rgba(255,255,255,0.75)" }}>{n.text}</p>
                          <p className="text-[10px] mt-1 font-medium" style={{ color: "rgba(255,255,255,0.3)" }}>{n.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Avatar */}
            <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 cursor-pointer hover:scale-105 transition-transform"
              style={{ border: "2px solid rgba(99,102,241,0.45)", boxShadow: "0 0 16px rgba(99,102,241,0.3)" }}>
              <img src={STUDENT.photo} alt={STUDENT.name} className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </nav>

      {/* ── Page Content ── */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-6 space-y-4">

        {/* ── HERO ── */}
        <div className={`glass-card rounded-3xl overflow-hidden transition-all duration-500 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
          {/* Top accent bar */}
          <div className="h-px w-full" style={{ background: "linear-gradient(90deg,transparent,rgba(99,102,241,0.6),rgba(139,92,246,0.6),rgba(236,72,153,0.4),transparent)" }} />

          {/* Decorative glow */}
          <div className="absolute top-0 right-0 w-72 h-72 pointer-events-none"
            style={{ background: "radial-gradient(circle at top right,rgba(99,102,241,0.12),transparent 60%)" }} />

          <div className="relative px-6 py-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl overflow-hidden"
                style={{ border: "2px solid rgba(255,255,255,0.12)", boxShadow: "0 16px 40px rgba(0,0,0,0.5), 0 0 0 4px rgba(99,102,241,0.15)" }}>
                <img src={STUDENT.photo} alt={STUDENT.name} className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-2 -right-2 px-2.5 py-1 rounded-xl font-black text-sm text-white"
                style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", boxShadow: "0 4px 14px rgba(99,102,241,0.55)" }}>
                {STUDENT.grade}
              </div>
            </div>

            {/* Name & info */}
            <div className="flex-1 text-center sm:text-left">
              <p className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color: "#a5b4fc" }}>{STUDENT.school}</p>
              <h1 className="text-3xl sm:text-4xl font-black text-white leading-none tracking-tight">{STUDENT.name}</h1>
              <p className="text-sm font-medium mt-1.5" style={{ color: "rgba(255,255,255,0.4)" }}>{STUDENT.class}</p>
              <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
                <StatPill icon="⭐" label={`GPA ${STUDENT.gpa}`} />
                <StatPill icon="🏅" label={`Rank ${STUDENT.rank}`} />
                <StatPill icon="📚" label="Term 2 · 2025–26" />
                <button onClick={() => setShowMeeting(true)}
                  className="sm:hidden flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-all active:scale-95"
                  style={{ background: "rgba(99,102,241,0.2)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.3)" }}>
                  📅 Schedule Meet
                </button>
              </div>
            </div>

            {/* Meeting countdown */}
            <button onClick={() => setShowMeeting(true)}
              className="hidden sm:flex flex-col items-center gap-2 px-5 py-4 rounded-2xl transition-all hover:scale-105 active:scale-95 flex-shrink-0"
              style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.3)", backdropFilter: "blur(8px)" }}>
              <span className="text-3xl">📅</span>
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#a5b4fc" }}>Next Meet</p>
                <p className="text-3xl font-black text-white mt-0.5"><AnimatedNumber value={daysUntil} /></p>
                <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>days away</p>
              </div>
            </button>
          </div>
        </div>

        {/* ── QUICK STATS ── */}
        <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 transition-all duration-500 delay-75 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
          <StatCard label="Overall Grade"   value={STUDENT.grade}            icon="🎓" color="#a78bfa" />
          <StatCard label="Class Rank"      value={STUDENT.rank}             icon="🏅" color="#38bdf8" />
          <StatCard label="GPA Score"       value={STUDENT.gpa}              icon="⭐" color="#f59e0b" />
          <StatCard label="Attendance"      value={`${ATTENDANCE.percent}%`} icon="📍" color={ATTENDANCE.percent > 85 ? "#10b981" : ATTENDANCE.percent >= 70 ? "#f59e0b" : "#ef4444"} />
        </div>

        {/* ── TABS ── */}
        <div className={`transition-all duration-500 delay-100 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
          <div className="flex gap-1 p-1 rounded-2xl overflow-x-auto"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className="flex-1 min-w-max flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-200"
                style={{
                  background: activeTab === tab.id ? "rgba(99,102,241,0.25)" : "transparent",
                  color: activeTab === tab.id ? "#c7d2fe" : "rgba(255,255,255,0.35)",
                  border: `1px solid ${activeTab === tab.id ? "rgba(99,102,241,0.4)" : "transparent"}`,
                  boxShadow: activeTab === tab.id ? "0 4px 16px rgba(99,102,241,0.2)" : "none",
                }}>
                <span>{tab.icon}</span>
                <span className="hidden xs:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── CONTENT GRID ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          {/* ATTENDANCE CARD */}
          {(activeTab === "overview" || activeTab === "performance") && (
            <div className={`glass-card rounded-3xl p-6 flex flex-col items-center transition-all duration-500 delay-150 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
              <SectionHeader icon="📍" title="Attendance" right={
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                  style={{
                    background: ATTENDANCE.percent > 85 ? "rgba(16,185,129,0.15)" : ATTENDANCE.percent >= 70 ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                    color: ATTENDANCE.percent > 85 ? "#10b981" : ATTENDANCE.percent >= 70 ? "#f59e0b" : "#ef4444",
                    border: `1px solid ${ATTENDANCE.percent > 85 ? "rgba(16,185,129,0.3)" : ATTENDANCE.percent >= 70 ? "rgba(245,158,11,0.3)" : "rgba(239,68,68,0.3)"}`,
                  }}>
                  {ATTENDANCE.percent > 85 ? "✓ Good" : ATTENDANCE.percent >= 70 ? "⚠ At Risk" : "✗ Critical"}
                </span>
              } />
              <div className="my-4"><CircleProgress percent={ATTENDANCE.percent} /></div>
              <div className="w-full grid grid-cols-3 gap-2 text-center">
                {[
                  { label: "Present", val: ATTENDANCE.present,                    color: "#10b981" },
                  { label: "Absent",  val: ATTENDANCE.total - ATTENDANCE.present, color: "#ef4444" },
                  { label: "Total",   val: ATTENDANCE.total,                      color: "#a5b4fc" },
                ].map(s => (
                  <div key={s.label} className="rounded-2xl py-3 px-2"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <p className="text-xl font-black" style={{ color: s.color }}>{s.val}</p>
                    <p className="text-[9px] font-bold uppercase tracking-wider mt-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUBJECT PERFORMANCE */}
          {(activeTab === "overview" || activeTab === "performance") && (
            <div className={`glass-card rounded-3xl p-6 lg:col-span-2 transition-all duration-500 delay-200 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
              <SectionHeader icon="📊" title="Subject Scores" right={
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 rounded-full" style={{ background: "rgba(251,191,36,0.85)" }} />
                  <span className="text-[10px] font-semibold" style={{ color: "rgba(255,255,255,0.35)" }}>Pass mark: {PASSING}</span>
                </div>
              } />
              <div className="mt-3 space-y-0.5">
                {SUBJECTS.map((s, i) => <SubjectBar key={s.name} {...s} benchmark={PASSING} index={i} />)}
              </div>
            </div>
          )}

          {/* AI INSIGHTS */}
          {(activeTab === "overview" || activeTab === "insights") && (
            <div className={`glass-card rounded-3xl p-6 transition-all duration-500 delay-150 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
              <SectionHeader icon="🧠" title="AI Insights" right={<TrendBadge trend={INSIGHTS.trend} />} />
              <div className="mt-5 space-y-5">
                <div>
                  <p className="section-label mb-2.5">✨ Strengths</p>
                  <div className="flex flex-wrap gap-2">
                    {INSIGHTS.strengths.map(s => (
                      <span key={s} className="text-xs font-semibold px-3 py-1.5 rounded-full"
                        style={{ background: "rgba(16,185,129,0.1)", color: "#10b981", border: "1px solid rgba(16,185,129,0.22)" }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="section-label mb-2.5">⚠️ Needs Attention</p>
                  <div className="space-y-2">
                    {INSIGHTS.weak.map(w => (
                      <div key={w} className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl"
                        style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.18)" }}>
                        <span className="mt-0.5 text-xs flex-shrink-0" style={{ color: "#ef4444" }}>●</span>
                        <span className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.6)" }}>{w}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-4 rounded-2xl"
                  style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.18)" }}>
                  <p className="text-xs font-medium leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
                    💡 Aria's overall performance is trending upward. Targeted chemistry revision could push her into the A band this term.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* RECOMMENDATIONS */}
          {(activeTab === "overview" || activeTab === "insights") && (
            <div className={`glass-card rounded-3xl p-6 md:col-span-2 transition-all duration-500 delay-200 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
              <SectionHeader icon="📌" title="Recommendations" />
              <div className="mt-4 space-y-3">
                {RECOMMENDATIONS.map((r, i) => (
                  <div key={i}
                    className="group flex gap-4 p-4 rounded-2xl transition-all duration-200 cursor-pointer"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
                    onMouseEnter={e => { e.currentTarget.style.background = `${r.color}09`; e.currentTarget.style.borderColor = `${r.color}28`; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}>
                    <div className="w-12 h-12 flex items-center justify-center rounded-2xl text-2xl flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                      style={{ background: `${r.color}15`, border: `1px solid ${r.color}2a` }}>
                      {r.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-sm font-bold text-white">{r.subject}</span>
                        <PriorityBadge priority={r.priority} />
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{r.tip}</p>
                    </div>
                    <span className="self-center flex-shrink-0 text-sm transition-transform duration-200 group-hover:translate-x-1"
                      style={{ color: "rgba(255,255,255,0.15)" }}>›</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS FEED */}
          {(activeTab === "overview" || activeTab === "updates") && (
            <div className={`glass-card rounded-3xl p-6 lg:col-span-2 transition-all duration-500 delay-150 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
              <SectionHeader icon="🔔" title="Recent Updates" right={
                <span className="text-xs font-semibold cursor-pointer hover:text-white/60 transition-colors" style={{ color: "#a5b4fc" }}>View all →</span>
              } />
              <div className="mt-4 space-y-2">
                {NOTIFICATIONS.map(n => (
                  <div key={n.id}
                    className="group flex gap-3 p-3.5 rounded-2xl transition-all duration-200 cursor-pointer"
                    style={{ border: "1px solid rgba(255,255,255,0.05)" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor = `${n.dot}33`; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0"
                      style={{ background: `${n.dot}15`, border: `1px solid ${n.dot}2a` }}>
                      {n.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-snug" style={{ color: "rgba(255,255,255,0.75)" }}>{n.text}</p>
                      <p className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.28)" }}>{n.time}</p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: n.dot, boxShadow: `0 0 6px ${n.dot}` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MEETING CARD */}
          {(activeTab === "overview" || activeTab === "updates") && (
            <div
              className={`glass-card rounded-3xl overflow-hidden cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.99] delay-200 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}
              onClick={() => setShowMeeting(true)}
              style={{ border: "1px solid rgba(99,102,241,0.28)" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(99,102,241,0.5)"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(99,102,241,0.28)"}>
              {/* Top accent */}
              <div className="h-1.5" style={{ background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)" }} />
              <div className="p-6">
                {/* Icon + label */}
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                    style={{ background: "rgba(99,102,241,0.18)", border: "1px solid rgba(99,102,241,0.3)" }}>📅</div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#a5b4fc" }}>Monthly Recurring</p>
                    <p className="font-black text-white text-sm">Parent–Teacher Meeting</p>
                  </div>
                </div>

                <p className="text-base font-bold text-white mb-0.5">{formatDate(meetingDate)}</p>
                <p className="text-xs mb-5" style={{ color: "rgba(255,255,255,0.35)" }}>Ms. Rekha Sharma · Room 204 · Last Saturday Monthly</p>

                {/* Countdown */}
                <div className="flex items-center justify-between p-4 rounded-2xl"
                  style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-bold mb-1" style={{ color: "#a5b4fc" }}>Countdown</p>
                    <p className="text-3xl font-black text-white leading-none">
                      <AnimatedNumber value={daysUntil} />
                      <span className="text-sm font-medium ml-1" style={{ color: "rgba(255,255,255,0.35)" }}>days</span>
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="px-4 py-2.5 rounded-xl font-bold text-white text-xs transition-all"
                      style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", boxShadow: "0 4px 14px rgba(99,102,241,0.4)" }}>
                      Schedule →
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center pb-8 pt-2">
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.18)" }}>
            EduConnect Parent Portal · Synced 2h ago ·{" "}
            <span className="cursor-pointer transition-colors hover:text-white/40" style={{ color: "#a5b4fc" }}>Support</span>
          </p>
        </div>
      </div>

      {/* Meeting Modal */}
      {showMeeting && <MeetingModal onClose={() => setShowMeeting(false)} />}

      {/* ── Global Styles ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

        * { box-sizing: border-box; }

        .glass-card {
          background: rgba(255,255,255,0.032);
          border: 1px solid rgba(255,255,255,0.075);
          backdrop-filter: blur(16px) saturate(160%);
          box-shadow: 0 8px 40px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.055);
          position: relative;
          overflow: hidden;
          transition: all 0.2s ease;
        }
        .glass-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
          pointer-events: none;
        }

        .section-label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: rgba(255,255,255,0.3);
        }

        @keyframes orb1 {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(40px,-30px) scale(1.08); }
        }
        @keyframes orb2 {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(-30px,40px) scale(0.92); }
        }
        @keyframes orb3 {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(20px,-20px) scale(1.05); }
        }

        @keyframes modalIn {
          from { opacity:0; transform: translateY(32px) scale(0.96); }
          to   { opacity:1; transform: translateY(0) scale(1); }
        }
        .modal-enter { animation: modalIn 0.28s cubic-bezier(.34,1.2,.64,1) both; }

        @keyframes notifIn {
          from { opacity:0; transform: translateY(-10px) scale(0.97); }
          to   { opacity:1; transform: translateY(0) scale(1); }
        }
        .notif-enter { animation: notifIn 0.2s cubic-bezier(.4,0,.2,1) both; }

        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 999px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.18); }

        @media (max-width:400px) {
          .xs\\:inline { display: inline !important; }
        }
      `}</style>
    </div>
  );
}
