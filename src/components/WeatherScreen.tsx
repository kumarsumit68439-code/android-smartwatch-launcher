"use client";

import { useEffect, useState } from "react";
import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

type Wx = { temp: number; feels: number; humidity: number; wind: number; code: number; city: string };

const CODE_ICON: Record<number, string> = {
  0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️", 45: "🌫️", 48: "🌫️",
  51: "🌦️", 53: "🌦️", 55: "🌧️", 61: "🌧️", 63: "🌧️", 65: "⛈️",
  71: "🌨️", 73: "🌨️", 75: "❄️", 80: "🌦️", 81: "🌧️", 82: "⛈️",
  95: "⛈️", 96: "⛈️", 99: "⛈️",
};

function iconFor(code: number) {
  return CODE_ICON[code] || "🌡️";
}

export default function WeatherScreen({ onBack }: Props) {
  const [wx, setWx] = useState<Wx | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = (lat: number, lon: number, city: string) => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        const c = d.current;
        setWx({
          temp: Math.round(c.temperature_2m),
          feels: Math.round(c.apparent_temperature),
          humidity: c.relative_humidity_2m,
          wind: Math.round(c.wind_speed_10m),
          code: c.weather_code,
          city,
        });
      })
      .catch(() => setErr("Weather fetch failed"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      load(28.61, 77.21, "Delhi");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`, { headers: { "Accept-Language": "en" } })
          .then((r) => r.json())
          .then((j) => {
            const city = j.address?.city || j.address?.town || j.address?.village || j.address?.state || "Your location";
            load(latitude, longitude, city);
          })
          .catch(() => load(latitude, longitude, "Your location"));
      },
      () => {
        setErr("Location denied — showing Delhi");
        load(28.61, 77.21, "Delhi");
      },
      { timeout: 8000 }
    );
  }, []);

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#000", color: "#fff", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 8px" }}>
        <button type="button" onClick={onBack} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.7)", fontSize: 14, cursor: "pointer" }}>←</button>
        <span style={{ fontSize: 11, fontWeight: 600 }}>Weather</span>
        <div style={{ width: 24 }} />
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 12, minHeight: 0 }}>
        {loading && <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>Detecting location…</div>}
        {err && !wx && <div style={{ fontSize: 10, color: "#f87171", textAlign: "center" }}>{err}</div>}
        {wx && (
          <>
            <div style={{ fontSize: 42, lineHeight: 1 }}>{iconFor(wx.code)}</div>
            <div style={{ fontSize: 36, fontWeight: 200, marginTop: 4 }}>{wx.temp}°</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 2 }}>{wx.city}</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", marginTop: 8 }}>Feels {wx.feels}° · 💧 {wx.humidity}% · 💨 {wx.wind} km/h</div>
            <div style={{ marginTop: 12, width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {[["🌡️ Temp", `${wx.temp}°C`], ["🔥 Feels", `${wx.feels}°C`], ["💧 Humidity", `${wx.humidity}%`], ["💨 Wind", `${wx.wind} km/h`]].map(([k, v]) => (
                <div key={k} style={{ background: "rgba(255,255,255,0.06)", borderRadius: 10, padding: "8px 6px", textAlign: "center" }}>
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,0.45)" }}>{k}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
