import { Activity, BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "../components/StateBlocks.jsx";

const categories = ["Shooting", "Ball Handling", "Defense", "Conditioning", "Finishing"];

export default function Skills() {
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    skill_category: "Shooting",
    drill_name: "",
    minutes: 20,
    notes: "",
    date: new Date().toISOString().slice(0, 10),
  });

  async function load() {
    const [nextLogs, nextSummary] = await Promise.all([api.getSkillLogs(), api.getSkillSummary()]);
    setLogs(nextLogs);
    setSummary(nextSummary);
  }

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.createSkillLog({ ...form, minutes: Number(form.minutes) });
      setForm({ ...form, drill_name: "", notes: "" });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Own Your Skills</p>
          <h1 className="page-title">Track the work</h1>
        </div>
        <div className="hidden rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-400 md:block">
          <span className="font-black text-gold">{logs.reduce((sum, log) => sum + log.minutes, 0)}</span> total minutes
        </div>
      </div>
      {error && <ErrorBlock message={error} />}
      {loading ? (
        <LoadingBlock />
      ) : (
        <>
          <section className="grid gap-3 md:grid-cols-5">
            {categories.map((category) => {
              const item = summary.find((row) => row.skill_category === category);
              return (
                <div key={category} className="professional-card p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-white">{category}</p>
                    <BarChart3 size={16} className="text-gold" />
                  </div>
                  <p className="mt-2 text-2xl font-black text-gold">{item?.total_minutes || 0}m</p>
                  <p className="text-xs text-zinc-500">{item?.log_count || 0} logs</p>
                </div>
              );
            })}
          </section>

          <form onSubmit={submit} className="professional-card p-4 md:p-5">
            <h2 className="mb-4 flex items-center gap-2 font-black text-white">
              <Activity size={18} className="text-gold" /> Log a workout
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="field">
                <span>Category</span>
                <select value={form.skill_category} onChange={(e) => setForm({ ...form, skill_category: e.target.value })}>
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Drill name</span>
                <input required value={form.drill_name} onChange={(e) => setForm({ ...form, drill_name: e.target.value })} />
              </label>
              <label className="field">
                <span>Minutes</span>
                <input type="number" min="1" max="480" required value={form.minutes} onChange={(e) => setForm({ ...form, minutes: e.target.value })} />
              </label>
              <label className="field">
                <span>Date</span>
                <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </label>
              <label className="field md:col-span-2">
                <span>Notes</span>
                <textarea rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </label>
            </div>
            <button className="btn-primary mt-4 w-full md:w-auto" disabled={busy}>
              {busy ? "Saving..." : "Log drill"}
            </button>
          </form>

          <section>
            <div className="section-heading">
              <h2>Recent Skill Logs</h2>
            </div>
            {logs.length === 0 && <EmptyBlock message="No skill logs yet." />}
            <div className="grid gap-3">
              {logs.slice(0, 8).map((log) => (
                <article key={log.id} className="professional-card bg-zinc-950 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-black text-white">{log.drill_name}</p>
                      <p className="text-sm text-zinc-400">{log.skill_category} - {log.date}</p>
                    </div>
                    <span className="text-lg font-black text-gold">{log.minutes}m</span>
                  </div>
                  {log.notes && <p className="mt-2 text-sm text-zinc-300">{log.notes}</p>}
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
