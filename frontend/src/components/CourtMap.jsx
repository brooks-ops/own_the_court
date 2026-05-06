import "maplibre-gl/dist/maplibre-gl.css";

import maplibregl from "maplibre-gl";
import { useEffect, useMemo, useRef } from "react";

const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

export default function CourtMap({ courts, games = [], selectedCourtId, onSelectCourt }) {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  const center = useMemo(() => {
    const selected = courts.find((court) => court.id === Number(selectedCourtId));
    const court = selected || courts[0];
    if (!court) return [-87.6298, 41.8781];
    return [Number(court.longitude), Number(court.latitude)];
  }, [courts, selectedCourtId]);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    mapRef.current = new maplibregl.Map({
      container: mapContainer.current,
      style: OPENFREEMAP_STYLE,
      center,
      zoom: courts.length > 1 ? 3.5 : 12,
      attributionControl: false,
    });

    mapRef.current.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    mapRef.current.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

    mapRef.current.on("load", () => {
      mapRef.current.setPaintProperty("background", "background-color", "#090909");
      tintMapLayers(mapRef.current);
    });

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || courts.length === 0) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = courts.map((court) => {
      const openRuns = games.filter((game) => game.court_id === court.id && game.status !== "completed").length;
      const markerNode = document.createElement("button");
      markerNode.className = `court-marker ${Number(selectedCourtId) === court.id ? "is-selected" : ""}`;
      markerNode.type = "button";
      markerNode.innerHTML = `<span>${openRuns || court.active_checkins_count || 0}</span>`;
      markerNode.setAttribute("aria-label", `Select ${court.name}`);
      markerNode.addEventListener("click", () => onSelectCourt?.(court.id));

      const marker = new maplibregl.Marker({ element: markerNode, anchor: "bottom" })
        .setLngLat([Number(court.longitude), Number(court.latitude)])
        .setPopup(
          new maplibregl.Popup({ offset: 28, closeButton: false }).setHTML(
            `<strong>${court.name}</strong><br/>${openRuns} open run${openRuns === 1 ? "" : "s"}`
          )
        )
        .addTo(map);
      return marker;
    });

    if (courts.length > 1) {
      const bounds = new maplibregl.LngLatBounds();
      courts.forEach((court) => bounds.extend([Number(court.longitude), Number(court.latitude)]));
      map.fitBounds(bounds, { padding: 60, maxZoom: 11, duration: 700 });
    } else {
      map.easeTo({ center, zoom: 12 });
    }
  }, [center, courts, games, onSelectCourt, selectedCourtId]);

  useEffect(() => {
    const map = mapRef.current;
    const selected = courts.find((court) => court.id === Number(selectedCourtId));
    if (!map || !selected) return;
    map.easeTo({
      center: [Number(selected.longitude), Number(selected.latitude)],
      zoom: 12,
      duration: 550,
    });
  }, [courts, selectedCourtId]);

  return (
    <div className="map-shell">
      <div ref={mapContainer} className="h-full min-h-[340px] w-full" />
      <div className="map-badge">
        <span>OpenFreeMap</span>
        <strong>Find Runs</strong>
      </div>
    </div>
  );
}

function tintMapLayers(map) {
  const layers = map.getStyle().layers || [];
  layers.forEach((layer) => {
    try {
      if (layer.type === "water") return;
      if (layer.type === "background") {
        map.setPaintProperty(layer.id, "background-color", "#090909");
      }
      if (layer.type === "fill") {
        map.setPaintProperty(layer.id, "fill-color", "#151515");
        map.setPaintProperty(layer.id, "fill-opacity", 0.82);
      }
      if (layer.type === "line") {
        map.setPaintProperty(layer.id, "line-color", "#3f3f46");
        map.setPaintProperty(layer.id, "line-opacity", 0.55);
      }
      if (layer.type === "symbol") {
        map.setPaintProperty(layer.id, "text-color", "#e4e4e7");
        map.setPaintProperty(layer.id, "text-halo-color", "#090909");
      }
    } catch {
      // Some OpenFreeMap layers do not expose every paint property.
    }
  });
}
