import { Crown, Dumbbell, Flame, MapPin, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import CourtCard from "../components/CourtCard.jsx";
import CourtMap from "../components/CourtMap.jsx";
import { ErrorBlock, LoadingBlock } from "../components/StateBlocks.jsx";

export default function Home() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [courts, games, summary, leaderboard] = await Promise.all([
          api.getCourts(),
          api.getGames(),
          api.getSkillSummary(),
          api.getLeaderboard(),
        ]);
        setData({ courts, games, summary, leaderboard });
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  if (error) return <ErrorBlock message={error} />;
  if (!data) return <LoadingBlock label="Loading the court..." />;

  const openGames = data.games.filter((game) => game.status !== "completed").slice(0, 2);
  const totalMinutes = data.summary.reduce((sum, item) => sum + item.total_minutes, 0);
  const topPlayer = data.leaderboard[0];

  return (
    <div className="space-y-7">
      <section className="hero-panel">
        <div className="court-lines absolute inset-0 opacity-20" />
        <div className="relative grid gap-6 md:grid-cols-[1.15fr_0.85fr] md:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-gold">OTC MVP</p>
            <h1 className="mt-3 max-w-xl text-5xl font-black leading-none text-white md:text-6xl">Own The Court</h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-zinc-300">
              Find live runs, put in skill work, and climb the local crown count.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/courts" className="btn-primary inline-flex items-center gap-2">
                <MapPin size={17} /> Find Runs
              </Link>
              <Link to="/king" className="btn-secondary inline-flex items-center gap-2">
                <Plus size={17} /> Post Game
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Courts" value={data.courts.length} />
            <Stat label="Open Runs" value={openGames.length} />
            <Stat label="Minutes" value={totalMinutes} />
          </div>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="md:col-span-2">
          <div className="section-heading">
            <h2>Run Map</h2>
            <Link to="/courts">Open finder</Link>
          </div>
          <CourtMap courts={data.courts} games={data.games} />
        </div>
        <div className="grid gap-3">
          <DashboardPanel icon={Flame} title="Today's Open Runs" action="/king">
            {openGames.map((game) => (
              <p key={game.id} className="border-b border-zinc-800 py-2 text-sm last:border-0">
                <span className="font-bold text-white">{game.title}</span>
                <span className="block text-zinc-400">{game.court_name}</span>
              </p>
            ))}
          </DashboardPanel>
          <DashboardPanel icon={Crown} title="Current King" action="/leaderboard">
            <p className="text-2xl font-black text-white">{topPlayer?.name || "No crown yet"}</p>
            <p className="mt-1 text-sm text-zinc-400">{topPlayer ? `${topPlayer.total_points} OTC points` : "Earn points to start"}</p>
          </DashboardPanel>
        </div>
      </section>

      <section>
        <div className="section-heading">
          <h2>Nearby Courts</h2>
          <Link to="/courts">View all</Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {data.courts.slice(0, 2).map((court) => (
            <CourtCard court={court} key={court.id} />
          ))}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <DashboardPanel icon={Dumbbell} title="Skill Snapshot" action="/skills">
          {data.summary.slice(0, 3).map((item) => (
            <p key={item.skill_category} className="flex justify-between py-2 text-sm">
              <span>{item.skill_category}</span>
              <span className="font-bold text-gold">{item.total_minutes}m</span>
            </p>
          ))}
        </DashboardPanel>
        <DashboardPanel icon={MapPin} title="Check-In Heat" action="/courts">
          {data.courts.slice(0, 3).map((court) => (
            <p key={court.id} className="flex justify-between py-2 text-sm">
              <span>{court.name}</span>
              <span className="font-bold text-gold">{court.active_checkins_count}</span>
            </p>
          ))}
        </DashboardPanel>
      </section>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-black/65 p-4">
      <p className="text-2xl font-black text-gold">{value}</p>
      <p className="text-xs text-zinc-400">{label}</p>
    </div>
  );
}

function DashboardPanel({ icon: Icon, title, action, children }) {
  return (
    <Link to={action} className="professional-card block p-4 transition hover:border-gold/40">
      <div className="mb-3 flex items-center gap-2">
        <Icon className="text-gold" size={18} />
        <h2 className="font-black">{title}</h2>
      </div>
      {children}
    </Link>
  );
}
