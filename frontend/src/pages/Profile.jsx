import { Activity, Crown, Dumbbell, Flame, MapPin, Timer, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { ErrorBlock, LoadingBlock } from "../components/StateBlocks.jsx";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const [nextProfile, nextLedger] = await Promise.all([
        api.getProfile(),
        api.getPointsLedger("demo_user"),
      ]);
      setProfile(nextProfile);
      setLedger(nextLedger);
    }
    load().catch((err) => setError(err.message));
  }, []);

  if (error) return <ErrorBlock message={error} />;
  if (!profile) return <LoadingBlock />;

  return (
    <div className="space-y-4">
      <section className="hero-panel">
        <p className="eyebrow">Player Profile</p>
        <h1 className="page-title">{profile.name}</h1>
        <p className="mt-1 text-gold">{profile.handle}</p>
        <div className="mt-5 rounded-lg border border-gold/25 bg-black/55 p-4">
          <p className="text-sm uppercase text-zinc-500">Total OTC Points</p>
          <p className="text-4xl font-black text-gold">{profile.total_points}</p>
        </div>
      </section>
      <section className="grid gap-3 md:grid-cols-3">
        <ProfileStat icon={Timer} label="Skill minutes" value={profile.skill_minutes} />
        <ProfileStat icon={MapPin} label="Runs played" value={profile.runs_played} />
        <ProfileStat icon={Crown} label="Wins" value={profile.wins} />
      </section>
      <section className="grid gap-3 md:grid-cols-4">
        <ProfileStat icon={Dumbbell} label="Training Points" value={profile.points_breakdown.training_log || 0} />
        <ProfileStat icon={Activity} label="Run Points" value={profile.points_breakdown.run_participation || 0} />
        <ProfileStat icon={Trophy} label="Win Points" value={profile.points_breakdown.confirmed_win || 0} />
        <ProfileStat icon={Flame} label="Streak Bonus" value={profile.points_breakdown.streak_bonus || 0} />
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        <ProfileStat icon={Flame} label="Current Win Streak" value={profile.current_win_streak} />
        <ProfileStat icon={Crown} label="Longest Win Streak" value={profile.longest_win_streak} />
      </section>
      <section className="professional-card p-4">
        <h2 className="font-black text-white">Recent Points Activity</h2>
        <div className="mt-3 grid gap-2">
          {ledger.slice(0, 8).map((entry) => (
            <article key={entry.id} className="flex items-start justify-between gap-3 rounded-lg border border-zinc-800 bg-black/45 p-3">
              <div className="min-w-0">
                <p className="font-bold text-white">{entry.description}</p>
                <p className="text-xs uppercase text-zinc-500">{entry.event_type.replace("_", " ")}</p>
              </div>
              <span className="shrink-0 font-black text-gold">+{entry.points}</span>
            </article>
          ))}
        </div>
      </section>
      <section className="professional-card bg-zinc-950 p-4">
        <h2 className="font-black text-white">MVP Account Mode</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Local mock user is active for this first version. Full auth is intentionally left out.
        </p>
      </section>
    </div>
  );
}

function ProfileStat({ icon: Icon, label, value }) {
  return (
    <div className="professional-card p-4">
      <Icon className="text-gold" size={20} />
      <p className="mt-3 text-3xl font-black text-white">{value}</p>
      <p className="text-sm text-zinc-400">{label}</p>
    </div>
  );
}
