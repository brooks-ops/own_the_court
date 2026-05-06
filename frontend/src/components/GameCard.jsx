import { CalendarClock, Users } from "lucide-react";

export default function GameCard({ game, onJoin, onReportWinner, busy }) {
  return (
    <article className="professional-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-black text-white">{game.title}</h3>
          <p className="mt-1 text-sm text-zinc-400">{game.court_name}</p>
        </div>
        <span className="rounded bg-zinc-900 px-2 py-1 text-xs font-bold uppercase text-gold">
          {game.status}
        </span>
      </div>
      <div className="mt-4 grid gap-2 text-sm text-zinc-300">
        <p className="flex items-center gap-2">
          <CalendarClock size={16} className="text-gold" />
          {new Date(game.scheduled_time).toLocaleString()}
        </p>
        <p className="flex items-center gap-2">
          <Users size={16} className="text-gold" />
          {game.game_type} - {game.players.length} player{game.players.length === 1 ? "" : "s"}
        </p>
        {game.winner_name && <p className="text-gold">Winner: {game.winner_name}</p>}
      </div>
      <div className="mt-4 flex gap-2">
        {game.status !== "completed" && (
          <button className="btn-secondary flex-1" onClick={() => onJoin(game.id)} disabled={busy}>
            Join
          </button>
        )}
        {game.status !== "completed" && (
          <button className="btn-primary flex-1" onClick={() => onReportWinner(game.id)} disabled={busy}>
            Report Winner
          </button>
        )}
      </div>
    </article>
  );
}
