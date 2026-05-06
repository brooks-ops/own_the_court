import { LocateFixed, MapPin, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { ErrorBlock } from "./StateBlocks.jsx";

function getEmptyForm() {
  return {
    name: "",
    venue_type: "Park",
    address: "Current location",
    city: "Nearby",
    sport_type: "Basketball",
    indoor_outdoor: "Outdoor",
    lights_available: true,
    surface_type: "Asphalt",
    hours: "Open run",
    notes: "",
    latitude: "",
    longitude: "",
    manual_coordinates: false,
    title: "",
    game_type: "pickup",
    scheduled_time: new Date(Date.now() + 30 * 60 * 1000).toISOString().slice(0, 16),
  };
}

export default function CreateCourtModal({ open, onClose }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(getEmptyForm);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && !form.latitude && !form.longitude) {
      useCurrentLocation();
    }
  }, [open]);

  if (!open) return null;

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function useCurrentLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Browser location is not available here.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((current) => ({
          ...current,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));
        setLocating(false);
      },
      () => {
        setError("Location permission was denied or unavailable.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (!form.latitude || !form.longitude) {
        throw new Error("Use your location or enter latitude and longitude before posting the run.");
      }

      const createdCourt = await api.createCourt({
        name: form.name.trim(),
        address: form.address.trim() || "Current location",
        city: form.city.trim() || "Nearby",
        sport_type: form.sport_type,
        indoor_outdoor: form.indoor_outdoor,
        lights_available: form.lights_available,
        surface_type: form.surface_type,
        hours: form.hours.trim() || "Open run",
        notes: buildNotes(form),
        latitude: form.latitude.trim(),
        longitude: form.longitude.trim(),
      });
      await api.createGame({
        court_id: createdCourt.id,
        title: form.title.trim(),
        game_type: form.game_type,
        scheduled_time: new Date(form.scheduled_time).toISOString(),
      });
      setForm(getEmptyForm());
      onClose();
      navigate("/king");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/70 p-0 backdrop-blur-sm md:place-items-center md:p-4">
      <div className="modal-sheet">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Post Run Here</p>
            <h2 className="text-2xl font-black leading-tight text-white">Create this spot and start a run</h2>
            <p className="mt-1 text-sm text-zinc-400">Works at a park, gym, church, driveway, or wherever a hoop is up.</p>
          </div>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Close add court">
            <X size={20} />
          </button>
        </div>

        {error && <div className="mb-3"><ErrorBlock message={error} /></div>}

        <form onSubmit={submit} className="grid gap-3">
          <div className="rounded-lg border border-gold/25 bg-black/55 p-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <MapPin size={17} className="text-gold" />
              {form.latitude && form.longitude ? `${form.latitude}, ${form.longitude}` : "Location needed"}
            </div>
            <button className="mt-3 btn-secondary inline-flex w-full items-center justify-center gap-2 sm:w-auto" type="button" onClick={useCurrentLocation} disabled={locating || busy}>
              <LocateFixed size={17} /> {locating ? "Finding location..." : "Use where I am"}
            </button>
            <button
              className="mt-2 w-full text-left text-xs font-bold uppercase text-zinc-500 sm:w-auto"
              type="button"
              onClick={() => updateField("manual_coordinates", !form.manual_coordinates)}
            >
              {form.manual_coordinates ? "Hide manual coordinates" : "Enter coordinates manually"}
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <label className="field">
              <span>Spot name</span>
              <input required placeholder="Northside Church Gym" value={form.name} onChange={(e) => updateField("name", e.target.value)} />
            </label>
            <label className="field">
              <span>Spot type</span>
              <select value={form.venue_type} onChange={(e) => updateField("venue_type", e.target.value)}>
                <option>Park</option>
                <option>Gym</option>
                <option>Church</option>
                <option>School</option>
                <option>Driveway</option>
                <option>Other</option>
              </select>
            </label>
            <label className="field md:col-span-2">
              <span>Run title</span>
              <input required placeholder="Open run right now" value={form.title} onChange={(e) => updateField("title", e.target.value)} />
            </label>
            <label className="field">
              <span>Game type</span>
              <select value={form.game_type} onChange={(e) => updateField("game_type", e.target.value)}>
                {["pickup", "1v1", "2v2", "3v3", "5v5"].map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Start time</span>
              <input type="datetime-local" required value={form.scheduled_time} onChange={(e) => updateField("scheduled_time", e.target.value)} />
            </label>
            <label className="field">
              <span>Court type</span>
              <select value={form.indoor_outdoor} onChange={(e) => updateField("indoor_outdoor", e.target.value)}>
                <option>Outdoor</option>
                <option>Indoor</option>
              </select>
            </label>
            <label className="field">
              <span>Surface</span>
              <select value={form.surface_type} onChange={(e) => updateField("surface_type", e.target.value)}>
                <option>Asphalt</option>
                <option>Concrete</option>
                <option>Hardwood</option>
                <option>Rubber</option>
                <option>Sport Court</option>
              </select>
            </label>
            <label className="field">
              <span>Lights</span>
              <select
                value={form.lights_available ? "yes" : "no"}
                onChange={(e) => updateField("lights_available", e.target.value === "yes")}
              >
                <option value="yes">Available</option>
                <option value="no">Not available</option>
              </select>
            </label>
            {form.manual_coordinates && (
              <>
                <label className="field">
                  <span>Latitude</span>
                  <input required inputMode="decimal" value={form.latitude} onChange={(e) => updateField("latitude", e.target.value)} />
                </label>
                <label className="field">
                  <span>Longitude</span>
                  <input required inputMode="decimal" value={form.longitude} onChange={(e) => updateField("longitude", e.target.value)} />
                </label>
              </>
            )}
            <label className="field md:col-span-2">
              <span>Notes</span>
              <textarea rows="3" value={form.notes} onChange={(e) => updateField("notes", e.target.value)} />
            </label>
          </div>

          <div className="flex flex-col gap-2 pt-2 sm:flex-row">
            <button className="btn-primary flex-1" disabled={busy}>
              {busy ? "Posting run..." : "Create spot and post run"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function buildNotes(form) {
  const notes = form.notes.trim();
  const venue = `${form.venue_type} spot created from current location.`;
  return notes ? `${venue} ${notes}` : venue;
}
