"use client";

import { useEffect, useState } from "react";
import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

export default function MapsScreen({ onBack }: Props) {
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [label, setLabel] = useState("Locating…");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!navigator.geolocation) {
      setErr("Geolocation not supported");
      setCoords({ lat: 28.6139, lon: 77.209 });
      setLabel("Delhi (default)");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCoords({ lat, lon });
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, { headers: { "Accept-Language": "en" } })
          .then((r) => r.json())
          .then((j) => setLabel(j.display_name?.split(",").slice(0, 3).join(",") || "You are here"))
          .catch(() => setLabel(`${lat.toFixed(4)}, ${lon.toFixed(4)}`));
      },
      () => {
        setErr("Allow location for live map");
        setCoords({ lat: 28.6139, lon: 77.209 });
        setLabel("Delhi (default)");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const delta = 0.01;
  const mapSrc = coords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lon - delta}%2C${coords.lat - delta}%2C${coords.lon + delta}%2C${coords.lat + delta}&layer=mapnik&marker=${coords.lat}%2C${coords.lon}`
    : null;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#000", color: "#fff", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 8px", flexShrink: 0 }}>
        <button type="button" onClick={onBack} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.7)", fontSize: 14, cursor: "pointer" }}>←</button>
        <span style={{ fontSize: 11, fontWeight: 600 }}>Maps</span>
        <div style={{ width: 24 }} />
      </div>
      <div style={{ padding: "0 8px 6px", fontSize: 9, color: "rgba(255,255,255,0.55)", flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>📍 {label}</div>
      {err && <div style={{ fontSize: 9, color: "#fbbf24", padding: "0 8px 4px" }}>{err}</div>}
      <div style={{ flex: 1, minHeight: 0, background: "#111", position: "relative" }}>
        {mapSrc ? (
          <iframe title="map" src={mapSrc} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} loading="lazy" />
        ) : (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 11, color: "rgba(255,255,255,0.4)" }}>Getting GPS…</div>
        )}
      </div>
    </div>
  );
}
