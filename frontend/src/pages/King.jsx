import { PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import GameCard from "../components/GameCard.jsx";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "../components/StateBlocks.jsx";

export default function King() {
  const [courts, setCourts] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    court_id: "",
    title: "",
    game_type: "pickup",
    scheduled_time: new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16),
  });

  async function load() {
    const [nextCourts, nextGames] = await Promise.all([api.getCourts(), api.getGames()]);
    setCourts(nextCourts);
    setGames(nextGames);
    if (!form.court_id && nextCourts[0]) {
      setForm((current) => ({ ...current, court_id: nextCourts[0].id }));
    }
  }

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function createGame(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.createGame({
        ...form,
        court_id: Number(form.court_id),
        scheduled_time: new Date(form.scheduled_time).toISOString(),
      });
      setForm({ ...form, title: "" });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function joinGame(gameId) {
    setBusy(true);
    setError("");
    try {
      await api.joinGame(gameId);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function reportWinner(gameId) {
    const winnerName = window.prompt("Winner name");
    if (!winnerName) return;
    setBusy(true);
    setError("");
    try {
      await api.reportWinner(gameId, winnerName);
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
          <p className="eyebrow">King of the Court</p>
          <h1 className="page-title">Create or claim a run</h1>
        </div>
        <div className="hidden rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-400 md:block">
          <span className="font-black text-gold">{games.filter((game) => game.status === "open").length}</span> open
        </div>
      </div>
      {error && <ErrorBlock message={error} />}
      {loading ? (
        <LoadingBlock />
      ) : (
        <>
          <form onSubmit={createGame} className="professional-card p-4 md:p-5">
            <h2 className="mb-4 flex items-center gap-2 font-black text-white">
              <PlusCircle size={18} className="text-gold" /> Create pickup game
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="field">
                <span>Court</span>
                <select value={form.court_id} onChange={(e) => setForm({ ...form, court_id: e.target.value })}>
                  {courts.map((court) => (
                    <option key={court.id} value={court.id}>{court.name}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Game type</span>
                <select value={form.game_type} onChange={(e) => setForm({ ...form, game_type: e.target.value })}>
                  {["pickup", "1v1", "2v2", "3v3", "5v5"].map((type) => <option key={type}>{type}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Title</span>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </label>
              <label className="field">
                <span>Scheduled time</span>
                <input type="datetime-local" required value={form.scheduled_time} onChange={(e) => setForm({ ...form, scheduled_time: e.target.value })} />
              </label>
            </div>
            <button className="btn-primary mt-4 w-full md:w-auto" disabled={busy}>
              {busy ? "Creating..." : "Create game"}
            </button>
          </form>

          {games.length === 0 && <EmptyBlock message="No runs posted yet." />}
          <div className="grid gap-3 md:grid-cols-2">
            {games.map((game) => (
              <GameCard key={game.id} game={game} onJoin={joinGame} onReportWinner={reportWinner} busy={busy} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
