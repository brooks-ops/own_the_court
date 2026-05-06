import { Flame, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "../components/StateBlocks.jsx";

export default function Leaderboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getLeaderboard()
      .then(setRows)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Leaderboard</p>
          <h1 className="page-title">OTC points race</h1>
        </div>
      </div>
      {loading && <LoadingBlock />}
      {error && <ErrorBlock message={error} />}
      {!loading && rows.length === 0 && <EmptyBlock message="No winners reported yet." />}
      <div className="grid gap-3">
        {rows.map((row) => (
          <article key={row.user_id} className="professional-card grid gap-3 p-4 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gold font-black text-black">
                {row.rank}
              </div>
              <div className="min-w-0 md:hidden">
                <p className="truncate font-black text-white">{row.name}</p>
                <p className="truncate text-sm text-zinc-400">{row.handle}</p>
              </div>
            </div>
            <div className="hidden min-w-0 flex-1 md:block">
              <p className="font-black text-white">{row.name}</p>
              <p className="text-sm text-zinc-400">{row.handle}</p>
            </div>
            <div className="md:col-start-2 md:row-start-2 md:hidden">
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
                <Mini label="Wins" value={row.wins} />
                <Mini label="Runs" value={row.runs_played} />
                <Mini label="Current" value={row.current_win_streak} />
                <Mini label="Longest" value={row.longest_win_streak} />
              </div>
            </div>
            <div className="hidden md:col-start-2 md:row-start-2 md:grid md:grid-cols-4 md:gap-2 md:text-sm">
              <Mini label="Wins" value={row.wins} />
              <Mini label="Runs" value={row.runs_played} />
              <Mini label="Current" value={row.current_win_streak} />
              <Mini label="Longest" value={row.longest_win_streak} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-black/55 px-4 py-3 md:col-start-3 md:row-span-2 md:row-start-1 md:block md:min-w-32 md:text-right">
              <Trophy className="text-gold md:ml-auto" />
              <p className="text-2xl font-black text-white">{row.total_points}</p>
              <p className="text-xs uppercase text-zinc-500">OTC points</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <span className="flex min-w-0 items-center gap-1 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-zinc-300">
      <Flame size={13} className="shrink-0 text-gold" />
      <span className="truncate">{label}:</span>
      <strong className="text-white">{value}</strong>
    </span>
  );
}
