import { useState } from "react";

const COLORS = {
  tasks:    { bg: "#FFF3E0", accent: "#FF6D00", light: "#FFE0B2" },
  meetings: { bg: "#E8F5E9", accent: "#2E7D32", light: "#C8E6C9" },
  water:    { bg: "#E3F2FD", accent: "#1565C0", light: "#BBDEFB" },
  meals:    { bg: "#FCE4EC", accent: "#C62828", light: "#FFCDD2" },
  expenses: { bg: "#F3E5F5", accent: "#6A1B9A", light: "#E1BEE7" },
  goals:    { bg: "#FFFDE7", accent: "#F57F17", light: "#FFF9C4" },
};

const PRIORITY_COLORS = { high: "#FF6D00", medium: "#FFA000", low: "#388E3C" };

const today = new Date();
const dateStr = today.toLocaleDateString("en-US", {
  weekday: "long", year: "numeric", month: "long", day: "numeric",
});
const todayKey = today.toISOString().split("T")[0];

function load(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch { return fallback; }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

export default function DailyPlanner() {
  const [tasks, setTasksRaw] = useState(() => load(`tasks-${todayKey}`, [
    { id: 1, text: "Review project proposal", done: false, priority: "high" },
    { id: 2, text: "Reply to emails", done: false, priority: "medium" },
  ]));
  const [meetings, setMeetingsRaw] = useState(() => load(`meetings-${todayKey}`, [
    { id: 1, time: "10:00", title: "Team standup", color: "#2E7D32" },
    { id: 2, time: "14:00", title: "Client call",  color: "#1565C0" },
  ]));
  const [water,    setWaterRaw]    = useState(() => load(`water-${todayKey}`,    3));
  const [meals,    setMealsRaw]    = useState(() => load(`meals-${todayKey}`,    { breakfast: "", lunch: "", dinner: "", snacks: "" }));
  const [expenses, setExpensesRaw] = useState(() => load(`expenses-${todayKey}`, [{ id: 1, label: "Coffee", amount: 3.5 }]));
  const [goals,    setGoalsRaw]    = useState(() => load(`goals-${todayKey}`,    ["", "", ""]));
  const [note,     setNoteRaw]     = useState(() => load(`note-${todayKey}`,     ""));

  const setTasks    = v => { setTasksRaw(v);    save(`tasks-${todayKey}`, v); };
  const setMeetings = v => { setMeetingsRaw(v); save(`meetings-${todayKey}`, v); };
  const setWater    = v => { setWaterRaw(v);    save(`water-${todayKey}`, v); };
  const setMeals    = v => { setMealsRaw(v);    save(`meals-${todayKey}`, v); };
  const setExpenses = v => { setExpensesRaw(v); save(`expenses-${todayKey}`, v); };
  const setGoals    = v => { setGoalsRaw(v);    save(`goals-${todayKey}`, v); };
  const setNote     = v => { setNoteRaw(v);     save(`note-${todayKey}`, v); };

  const [newTask,         setNewTask]         = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("medium");
  const [newMeeting,      setNewMeeting]      = useState({ time: "", title: "" });
  const [newExpense,      setNewExpense]      = useState({ label: "", amount: "" });
  const [activeSection,   setActiveSection]   = useState("goals");

  const waterGoal     = 8;
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);

  const toggleTask  = id => setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask  = id => setTasks(tasks.filter(t => t.id !== id));
  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTask, done: false, priority: newTaskPriority }]);
    setNewTask("");
  };
  const addMeeting = () => {
    if (!newMeeting.title.trim() || !newMeeting.time) return;
    const palette = ["#2E7D32","#1565C0","#6A1B9A","#C62828","#E65100"];
    setMeetings([...meetings, { id: Date.now(), ...newMeeting, color: palette[meetings.length % palette.length] }]);
    setNewMeeting({ time: "", title: "" });
  };
  const addExpense = () => {
    if (!newExpense.label.trim() || !newExpense.amount) return;
    setExpenses([...expenses, { id: Date.now(), ...newExpense }]);
    setNewExpense({ label: "", amount: "" });
  };

  const inputStyle = accent => ({
    width: "100%", padding: "8px 12px", borderRadius: 10,
    border: `2px solid ${accent}44`, background: "#fff",
    fontFamily: "'Nunito', sans-serif", fontSize: 14,
    outline: "none", color: "#333", boxSizing: "border-box",
  });
  const btnStyle = accent => ({
    background: accent, color: "#fff", border: "none", borderRadius: 10,
    padding: "8px 16px", cursor: "pointer",
    fontFamily: "'Nunito', sans-serif", fontWeight: 700, fontSize: 14,
  });

  const SectionCard = ({ id, title, emoji, color, children }) => {
    const c    = COLORS[color];
    const open = activeSection === id;
    return (
      <div style={{ background: c.bg, borderRadius: 20, border: `2px solid ${c.light}`, overflow: "hidden", transition: "all 0.3s", boxShadow: open ? `0 8px 32px ${c.accent}22` : "0 2px 8px #0001" }}>
        <button onClick={() => setActiveSection(open ? null : id)}
          style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: "16px 20px", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>{emoji}</span>
          <span style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: 16, color: c.accent, flex: 1, textAlign: "left" }}>{title}</span>
          <span style={{ fontSize: 18, color: c.accent, transform: open ? "rotate(180deg)" : "none", transition: "0.3s" }}>▾</span>
        </button>
        {open && <div style={{ padding: "0 20px 20px" }}>{children}</div>}
      </div>
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#fff9f0 0%,#f0f7ff 50%,#f9f0ff 100%)", fontFamily: "'Nunito', sans-serif", padding: "0 0 60px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Righteous&display=swap');
        * { box-sizing: border-box; }
        button:hover { opacity: 0.85; }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#FF6D00,#FF8F00,#FFD600)", padding: "32px 24px 24px", borderRadius: "0 0 32px 32px", marginBottom: 24, boxShadow: "0 8px 32px #FF6D0044" }}>
        <div style={{ fontFamily: "'Righteous', cursive", fontSize: 30, color: "#fff", letterSpacing: 1 }}>🗓 My Daily Planner</div>
        <div style={{ color: "#fff9", fontSize: 14, marginTop: 4 }}>{dateStr}</div>
        <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
          {[
            { label: `${tasks.filter(t => !t.done).length} tasks left`, emoji: "✅" },
            { label: `${meetings.length} meetings`,                      emoji: "📅" },
            { label: `$${totalExpenses.toFixed(2)} spent`,               emoji: "💸" },
          ].map(b => (
            <div key={b.label} style={{ background: "#fff3", borderRadius: 20, padding: "5px 14px", color: "#fff", fontSize: 13, fontWeight: 700 }}>
              {b.emoji} {b.label}
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 540, margin: "0 auto", padding: "0 16px", display: "flex", flexDirection: "column", gap: 14 }}>

        {/* Goals */}
        <SectionCard id="goals" title="Today's Goals" emoji="🎯" color="goals">
          {goals.map((g, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontWeight: 900, color: COLORS.goals.accent, fontSize: 16 }}>#{i + 1}</span>
              <input value={g} onChange={e => { const arr = [...goals]; arr[i] = e.target.value; setGoals(arr); }}
                placeholder={`Goal ${i + 1}...`} style={inputStyle(COLORS.goals.accent)} />
            </div>
          ))}
          <div style={{ color: COLORS.goals.accent, fontSize: 13, fontWeight: 600, marginTop: 4 }}>💡 Set up to 3 intentions for the day</div>
        </SectionCard>

        {/* Tasks */}
        <SectionCard id="tasks" title="Tasks & To-dos" emoji="✅" color="tasks">
          {tasks.map(t => (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, background: "#fff", borderRadius: 12, padding: "8px 12px", border: `2px solid ${COLORS.tasks.light}` }}>
              <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} style={{ width: 18, height: 18, accentColor: COLORS.tasks.accent, cursor: "pointer" }} />
              <span style={{ flex: 1, textDecoration: t.done ? "line-through" : "none", color: t.done ? "#aaa" : "#333", fontSize: 14, fontWeight: 600 }}>{t.text}</span>
              <span style={{ background: PRIORITY_COLORS[t.priority], color: "#fff", borderRadius: 8, padding: "2px 8px", fontSize: 11, fontWeight: 700 }}>{t.priority}</span>
              <button onClick={() => deleteTask(t.id)} style={{ background: "none", border: "none", color: "#ccc", cursor: "pointer", fontSize: 16 }}>✕</button>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
            <input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()}
              placeholder="Add a task..." style={{ ...inputStyle(COLORS.tasks.accent), flex: 1, minWidth: 140 }} />
            <select value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value)} style={{ ...inputStyle(COLORS.tasks.accent), width: 110 }}>
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
            <button onClick={addTask} style={btnStyle(COLORS.tasks.accent)}>+ Add</button>
          </div>
        </SectionCard>

        {/* Meetings */}
        <SectionCard id="meetings" title="Meetings & Events" emoji="📅" color="meetings">
          {[...meetings].sort((a, b) => a.time > b.time ? 1 : -1).map(m => (
            <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, background: "#fff", borderRadius: 12, padding: "8px 14px", border: `2px solid ${COLORS.meetings.light}` }}>
              <div style={{ background: m.color, borderRadius: 8, padding: "3px 10px", color: "#fff", fontSize: 12, fontWeight: 800, whiteSpace: "nowrap" }}>{m.time}</div>
              <span style={{ flex: 1, fontWeight: 700, color: "#333", fontSize: 14 }}>{m.title}</span>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
            <input type="time" value={newMeeting.time} onChange={e => setNewMeeting({ ...newMeeting, time: e.target.value })}
              style={{ ...inputStyle(COLORS.meetings.accent), width: 120 }} />
            <input value={newMeeting.title} onChange={e => setNewMeeting({ ...newMeeting, title: e.target.value })}
              onKeyDown={e => e.key === "Enter" && addMeeting()} placeholder="Event title..."
              style={{ ...inputStyle(COLORS.meetings.accent), flex: 1, minWidth: 120 }} />
            <button onClick={addMeeting} style={btnStyle(COLORS.meetings.accent)}>+ Add</button>
          </div>
        </SectionCard>

        {/* Water */}
        <SectionCard id="water" title="Hydration Tracker" emoji="💧" color="water">
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: "'Righteous', cursive", fontSize: 36, color: COLORS.water.accent }}>{water}</span>
            <span style={{ color: "#aaa", fontSize: 18 }}> / {waterGoal} glasses</span>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            {Array.from({ length: waterGoal }).map((_, i) => (
              <button key={i} onClick={() => setWater(i + 1)}
                style={{ fontSize: 22, background: "none", border: "none", cursor: "pointer", opacity: i < water ? 1 : 0.25 }}>💧</button>
            ))}
          </div>
          <div style={{ background: COLORS.water.light, borderRadius: 20, height: 10, overflow: "hidden" }}>
            <div style={{ background: `linear-gradient(90deg,${COLORS.water.accent},#42A5F5)`, width: `${(water / waterGoal) * 100}%`, height: "100%", borderRadius: 20, transition: "width 0.4s" }} />
          </div>
          <div style={{ textAlign: "center", marginTop: 6, color: COLORS.water.accent, fontWeight: 700, fontSize: 13 }}>
            {water >= waterGoal ? "🎉 Daily goal reached!" : `${waterGoal - water} more to go!`}
          </div>
        </SectionCard>

        {/* Meals */}
        <SectionCard id="meals" title="Meals" emoji="🍽️" color="meals">
          {[["breakfast","🌅 Breakfast"],["lunch","☀️ Lunch"],["dinner","🌙 Dinner"],["snacks","🍎 Snacks"]].map(([key, label]) => (
            <div key={key} style={{ marginBottom: 10 }}>
              <div style={{ fontWeight: 800, color: COLORS.meals.accent, fontSize: 13, marginBottom: 4 }}>{label}</div>
              <input value={meals[key]} onChange={e => setMeals({ ...meals, [key]: e.target.value })}
                placeholder="What did you eat?" style={inputStyle(COLORS.meals.accent)} />
            </div>
          ))}
        </SectionCard>

        {/* Expenses */}
        <SectionCard id="expenses" title="Expenses" emoji="💸" color="expenses">
          {expenses.map(e => (
            <div key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7, background: "#fff", borderRadius: 10, padding: "7px 12px", border: `2px solid ${COLORS.expenses.light}` }}>
              <span style={{ fontWeight: 700, color: "#555", fontSize: 14 }}>{e.label}</span>
              <span style={{ fontWeight: 900, color: COLORS.expenses.accent, fontSize: 15 }}>${Number(e.amount).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
            <input value={newExpense.label} onChange={e => setNewExpense({ ...newExpense, label: e.target.value })}
              onKeyDown={e => e.key === "Enter" && addExpense()} placeholder="Item..."
              style={{ ...inputStyle(COLORS.expenses.accent), flex: 1, minWidth: 110 }} />
            <input type="number" value={newExpense.amount} onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })}
              placeholder="$0.00" style={{ ...inputStyle(COLORS.expenses.accent), width: 90 }} />
            <button onClick={addExpense} style={btnStyle(COLORS.expenses.accent)}>+ Add</button>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", background: COLORS.expenses.light, borderRadius: 12, padding: "10px 16px" }}>
            <span style={{ fontWeight: 800, color: COLORS.expenses.accent }}>Total Spent</span>
            <span style={{ fontWeight: 900, fontSize: 18, color: COLORS.expenses.accent }}>${totalExpenses.toFixed(2)}</span>
          </div>
        </SectionCard>

        {/* Notes */}
        <div style={{ background: "#FAFAFA", borderRadius: 20, border: "2px solid #eee", padding: 20 }}>
          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 10, color: "#555" }}>📝 Quick Notes</div>
          <textarea value={note} onChange={e => setNote(e.target.value)}
            placeholder="Jot down anything on your mind..." rows={4}
            style={{ ...inputStyle("#999"), resize: "vertical", lineHeight: 1.6, width: "100%" }} />
        </div>

      </div>
    </div>
  );
}
