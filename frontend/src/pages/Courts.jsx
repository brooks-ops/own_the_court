import { Crosshair, MapPinned } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import CourtCard from "../components/CourtCard.jsx";
import CourtMap from "../components/CourtMap.jsx";
import { ErrorBlock, LoadingBlock } from "../components/StateBlocks.jsx";

export default function Courts() {
  const [courts, setCourts] = useState([]);
  const [games, setGames] = useState([]);
  const [selectedCourtId, setSelectedCourtId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const [nextCourts, nextGames] = await Promise.all([api.getCourts(), api.getGames()]);
      setCourts(nextCourts);
      setGames(nextGames);
      setSelectedCourtId(nextCourts[0]?.id || null);
    }
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const selectedCourt = courts.find((court) => court.id === Number(selectedCourtId));
  const openRunsAtSelected = games.filter(
    (game) => game.court_id === Number(selectedCourtId) && game.status !== "completed"
  );

  return (
    <div className="space-y-5">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Court Finder</p>
          <h1 className="page-title">Find runs on the map</h1>
        </div>
        <div className="hidden rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-400 md:block">
          <span className="font-black text-gold">{games.filter((game) => game.status !== "completed").length}</span> open runs
        </div>
      </div>
      {loading && <LoadingBlock />}
      {error && <ErrorBlock message={error} />}
      {!loading && (
        <>
          <CourtMap
            courts={courts}
            games={games}
            selectedCourtId={selectedCourtId}
            onSelectCourt={setSelectedCourtId}
          />

          {selectedCourt && (
            <section className="professional-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow">Selected Court</p>
                  <h2 className="mt-1 text-2xl font-black text-white">{selectedCourt.name}</h2>
                  <p className="mt-1 text-sm text-zinc-400">{selectedCourt.address}, {selectedCourt.city}</p>
                </div>
                <span className="rounded bg-gold px-3 py-2 text-sm font-black text-black">
                  {openRunsAtSelected.length} open
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
                <MiniStat label="Checked in" value={selectedCourt.active_checkins_count} />
                <MiniStat label="Court" value={selectedCourt.indoor_outdoor} />
                <MiniStat label="Surface" value={selectedCourt.surface_type} />
                <MiniStat label="Lights" value={selectedCourt.lights_available ? "Yes" : "No"} />
              </div>
              <div className="mt-4 grid gap-2">
                {openRunsAtSelected.length === 0 ? (
                  <p className="rounded border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-400">
                    No open runs posted here yet.
                  </p>
                ) : (
                  openRunsAtSelected.map((game) => (
                    <p key={game.id} className="rounded border border-zinc-800 bg-zinc-950 p-3 text-sm">
                      <span className="flex items-center gap-2 font-bold text-white">
                        <Crosshair size={15} className="text-gold" /> {game.title}
                      </span>
                      <span className="block text-zinc-400">{game.game_type} - {new Date(game.scheduled_time).toLocaleString()}</span>
                    </p>
                  ))
                )}
              </div>
            </section>
          )}

          <section>
            <div className="section-heading">
              <h2 className="flex items-center gap-2"><MapPinned size={19} className="text-gold" /> All Courts</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {courts.map((court) => (
                <CourtCard
                  key={court.id}
                  court={court}
                  selected={court.id === Number(selectedCourtId)}
                  onSelect={setSelectedCourtId}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-black/60 p-3">
      <p className="text-[11px] uppercase text-zinc-500">{label}</p>
      <p className="mt-1 truncate font-black text-white">{value}</p>
    </div>
  );
}
