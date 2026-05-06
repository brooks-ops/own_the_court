import { Lightbulb, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function CourtCard({ court, selected = false, onSelect }) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-white">{court.name}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-zinc-400">
            <MapPin size={15} className="text-gold" /> {court.city}
          </p>
        </div>
        <span className="rounded bg-gold px-2 py-1 text-xs font-black uppercase text-black">
          {court.active_checkins_count} in
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-300">
        <span className="rounded border border-zinc-700 px-2 py-1">{court.indoor_outdoor}</span>
        <span className="rounded border border-zinc-700 px-2 py-1">{court.surface_type}</span>
        <span className="flex items-center gap-1 rounded border border-zinc-700 px-2 py-1">
          <Lightbulb size={13} /> {court.lights_available ? "Lights" : "No lights"}
        </span>
      </div>
    </>
  );

  const className = `professional-card block w-full p-4 text-left transition ${
    selected ? "border-gold/70 bg-zinc-950" : "hover:border-gold/40"
  }`;

  if (onSelect) {
    return (
      <button type="button" className={className} onClick={() => onSelect(court.id)}>
        {content}
      </button>
    );
  }

  return (
    <Link to={`/courts/${court.id}`} className={className}>
      {content}
    </Link>
  );
}
