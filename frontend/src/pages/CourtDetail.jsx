import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client.js";
import { ErrorBlock, LoadingBlock } from "../components/StateBlocks.jsx";

export default function CourtDetail() {
  const { id } = useParams();
  const [court, setCourt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadCourt() {
    const nextCourt = await api.getCourt(id);
    setCourt(nextCourt);
  }

  useEffect(() => {
    loadCourt()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function checkIn() {
    setBusy(true);
    setError("");
    try {
      await api.checkIn(id);
      await loadCourt();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingBlock />;
  if (!court) return <ErrorBlock message={error || "Court not found"} />;

  return (
    <div className="space-y-4">
      {error && <ErrorBlock message={error} />}
      <section className="hero-panel">
        <p className="eyebrow">Court Detail</p>
        <h1 className="page-title">{court.name}</h1>
        <p className="mt-2 flex items-center gap-2 text-zinc-300">
          <MapPin size={17} className="text-gold" />
          {court.address}, {court.city}
        </p>
        <button className="btn-primary mt-5 w-full" onClick={checkIn} disabled={busy}>
          {busy ? "Checking in..." : "Check in at this court"}
        </button>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <Info label="Active check-ins" value={court.active_checkins_count} />
        <Info label="Sport" value={court.sport_type} />
        <Info label="Court type" value={court.indoor_outdoor} />
        <Info label="Lights" value={court.lights_available ? "Available" : "Not available"} />
        <Info label="Surface" value={court.surface_type} />
        <Info label="Hours" value={court.hours} />
        <Info label="Latitude" value={court.latitude} />
        <Info label="Longitude" value={court.longitude} />
      </section>
      <section className="professional-card p-4">
        <h2 className="font-black text-white">Court Notes</h2>
        <p className="mt-2 text-zinc-300">{court.notes}</p>
      </section>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="professional-card bg-zinc-950 p-4">
      <p className="text-xs uppercase text-zinc-500">{label}</p>
      <p className="mt-1 font-bold text-white">{value}</p>
    </div>
  );
}
